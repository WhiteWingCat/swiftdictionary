#!/usr/bin/env python3
"""U3.11 offline translation worker. No inference API is called."""
from __future__ import annotations
import argparse, copy, json, os, re, sys, urllib.parse, urllib.request, urllib.error, uuid
from typing import Any

TRANSLATOR = "facebook/m2m100_418M"
TRANSLATOR_REV = "55c2e61bbf05dfb8d7abccdc3fae6fc8512fd636"
EMBEDDER = "sentence-transformers/LaBSE"
EMBEDDER_REV = "836121a0533e5664b21c7aacc5d22951f2b8b25b"
QA_VERSION = "u3.11-local-structural-labse-1"
PROFILE = f"translator={TRANSLATOR}@{TRANSLATOR_REV}|semantic_similarity={EMBEDDER}@{EMBEDDER_REV}|runtime=github-actions-cpu"
LANGS = {"en", "zh", "ms", "ja"}
PLACEHOLDER = re.compile(r"\{\{[^}]+\}\}|\{[A-Za-z0-9_.-]+\}|%[sd]|<\/?[A-Za-z][^>]*>")
NUMBER = re.compile(r"\d+(?:[.,]\d+)?")
LATIN = re.compile(r"[A-Za-z]")
CJK = re.compile(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]")
KANA = re.compile(r"[\u3040-\u30ff]")
MAX_BYTES, MAX_TOKENS, BATCH = 65536, 512, 8
IMMUTABLE = {"id","code","question_type","difficulty","correct_option_id","expected_boolean","accepted_answers","answer","answer_index","answerIndex","order","level","topicId","topic_id","learning_objective_id","source_lesson_id"}
DAILY_TEXT = {"title","body","example","definition","tip","category","examples","questions","explanation","q","instruction","summary","prompt","applicationExamples"}
FLASH_TEXT = {"definition","example","examples"}
QUIZ_TEXT = {"prompt","explanation"}
TILE_TEXT = {"prompt","hint","explanation"}

def immutable(content_type, path, key):
    if key in IMMUTABLE or key.endswith(("_id","_code","_revision")): return True
    if content_type == "lesson":
        return key in {"word","headword","term","targetWord","phrase","pinyin","reading","furigana","pronunciation","phonetic","audio","image","url"}
    if content_type == "daily_learning_item":
        if key in {"word","headword","term","targetWord","phrase","part","phonetic","pinyin","reading","furigana","pronunciation","audio","image","url","options"}: return True
        if key == "category" and path != ("text","category"): return True
    if content_type == "flashcard_item":
        return key in {"word","pinyin","part","hskLevel","difficulty","availableModes","cardKind"}
    if content_type in {"quiz_question","educationtile_question"} and key == "options":
        return True
    return False

def allowed(content_type, path, key):
    if content_type == "dictionary_entry":
        if not path: return key in {"headword","part_of_speech","definition","examples","senses","tip","breakdown"}
        if path == ("senses",): return key in {"id","part","definition","examples"}
        if len(path) == 2 and path[0] == "senses": return key in {"id","part","definition","examples"}
        return True
    if content_type == "daily_learning_item": return (not path and key == "text") or (bool(path) and key in DAILY_TEXT)
    if content_type == "flashcard_item": return (not path and key == "text") or (bool(path) and key in FLASH_TEXT)
    if content_type == "quiz_question": return key in QUIZ_TEXT
    if content_type == "educationtile_question": return key in TILE_TEXT
    if content_type == "lesson": return True
    raise ValueError("Unsupported content type: " + str(content_type))

def paths_for(obj, content_type):
    result=[]
    def walk(v, path=()):
        if isinstance(v,str):
            if v.strip(): result.append(path)
        elif isinstance(v,list):
            for i,x in enumerate(v): walk(x,path+(i,))
        elif isinstance(v,dict):
            for k,x in v.items():
                if not immutable(content_type,path+(k,),k) and allowed(content_type,path,k): walk(x,path+(k,))
    walk(obj)
    return result

def get_path(obj,path):
    for key in path: obj=obj[key]
    return obj

def set_path(obj,path,value):
    for key in path[:-1]: obj=obj[key]
    obj[path[-1]]=value

def structural_errors(source, translated, source_lang, target_lang, content_type):
    errors=[]
    def walk(a,b,path=()):
        key=str(path[-1]) if path else ""
        label=".".join(map(str,path)) or "payload"
        if immutable(content_type,path,key):
            if a != b: errors.append(label+" is immutable")
            return
        if isinstance(a,dict):
            if not isinstance(b,dict) or set(a)!=set(b): errors.append(label+" must preserve exact object keys"); return
            for k in a: walk(a[k],b[k],path+(k,))
        elif isinstance(a,list):
            if not isinstance(b,list) or len(a)!=len(b): errors.append(label+" must preserve array length"); return
            for i,(x,y) in enumerate(zip(a,b)): walk(x,y,path+(i,))
        elif isinstance(a,str):
            if not isinstance(b,str) or (a.strip() and not b.strip()): errors.append(label+" must be non-empty text"); return
            if sorted(PLACEHOLDER.findall(a)) != sorted(PLACEHOLDER.findall(b)): errors.append(label+" changed placeholders/markup")
            if sorted(NUMBER.findall(a)) != sorted(NUMBER.findall(b)): errors.append(label+" changed numeric values")
        elif type(a) is not type(b) or a != b: errors.append(label+" changed non-text value")
    walk(source,translated)
    src=" ".join(get_path(source,p) for p in paths_for(source,content_type))
    dst=" ".join(get_path(translated,p) for p in paths_for(source,content_type))
    if not dst.strip(): errors.append("No translated natural-language text")
    if target_lang in {"ja","zh"} and LATIN.search(src) and not CJK.search(dst): errors.append("Expected CJK output is missing")
    if target_lang in {"en","ms"} and re.search(r"[\u3400-\u9fff]",src) and not LATIN.search(dst): errors.append("Expected Latin output is missing")
    return errors

class Translator:
    def __init__(self):
        import torch
        from huggingface_hub import snapshot_download
        from transformers import M2M100ForConditionalGeneration, M2M100Tokenizer
        torch.set_num_threads(min(4,os.cpu_count() or 4))
        path=snapshot_download(repo_id=TRANSLATOR,revision=TRANSLATOR_REV,allow_patterns=["config.json","generation_config.json","pytorch_model.bin","sentencepiece.bpe.model","special_tokens_map.json","tokenizer_config.json","vocab.json"])
        self.torch=torch
        self.tokenizer=M2M100Tokenizer.from_pretrained(path,local_files_only=True)
        self.model=M2M100ForConditionalGeneration.from_pretrained(path,local_files_only=True,use_safetensors=False).to("cpu").eval()
        self.opencc=None
    def translate(self,texts,source,target):
        if source not in LANGS or target not in LANGS or source==target: raise ValueError("Invalid language pair")
        self.tokenizer.src_lang=source
        output=[]
        for offset in range(0,len(texts),BATCH):
            batch=texts[offset:offset+BATCH]
            lengths=[len(self.tokenizer.encode(x,add_special_tokens=True)) for x in batch]
            if any(n>MAX_TOKENS for n in lengths): raise ValueError("Text exceeds 512 tokens")
            inputs=self.tokenizer(batch,return_tensors="pt",padding=True,truncation=False)
            with self.torch.inference_mode():
                generated=self.model.generate(**inputs,forced_bos_token_id=self.tokenizer.get_lang_id(target),num_beams=4,max_new_tokens=min(256,max(48,int(max(lengths)*1.8))),no_repeat_ngram_size=3,early_stopping=True)
            output.extend(self.tokenizer.batch_decode(generated,skip_special_tokens=True))
        if target=="zh":
            if self.opencc is None:
                from opencc import OpenCC
                self.opencc=OpenCC("t2s")
            output=[self.opencc.convert(x) for x in output]
        return [x.strip() for x in output]

class SimilarityGate:
    def __init__(self):
        from huggingface_hub import snapshot_download
        from sentence_transformers import SentenceTransformer
        path=snapshot_download(repo_id=EMBEDDER,revision=EMBEDDER_REV,allow_patterns=["config.json","config_sentence_transformers.json","modules.json","sentence_bert_config.json","tokenizer.json","tokenizer_config.json","special_tokens_map.json","vocab.txt","1_Pooling/config.json","2_Dense/config.json","2_Dense/model.safetensors","model.safetensors"])
        self.model=SentenceTransformer(path,device="cpu",local_files_only=True)
        self.model.max_seq_length=256
    def score(self,source,target):
        if not source.strip() or not target.strip(): return 0.0
        vectors=self.model.encode([source[:4000],target[:4000]],normalize_embeddings=True,convert_to_numpy=True,show_progress_bar=False)
        return float((vectors[0]*vectors[1]).sum())

def translate_payload(payload,kind,source,target,translator):
    import copy
    if len(json.dumps(payload,ensure_ascii=False).encode())>MAX_BYTES: raise ValueError("Source payload exceeds 64 KB")
    result=copy.deepcopy(payload); paths=paths_for(payload,kind)
    values=[get_path(payload,p) for p in paths]
    translated=translator.translate(values,source,target)
    if len(translated)!=len(paths): raise ValueError("Model returned wrong field count")
    for path,value in zip(paths,translated): set_path(result,path,value)
    return result,values,translated

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--smoke-test",action="store_true")
    parser.add_argument("--limit",type=int,default=4)
    args=parser.parse_args()
    if not 1<=args.limit<=4: parser.error("--limit must be 1..4")
    translator=Translator(); gate=SimilarityGate()
    if args.smoke_test:
        samples=[("en","zh","The weather is nice today."),("zh","en","今天天气很好。"),("en","ms","The weather is nice today."),("ms","en","Cuaca hari ini baik."),("en","ja","The weather is nice today."),("ja","en","今日は天気がいいです。"),("zh","ms","今天天气很好。"),("ms","zh","Cuaca hari ini baik."),("zh","ja","今天天气很好。"),("ja","zh","今日は天気がいいです。"),("ms","ja","Cuaca hari ini baik."),("ja","ms","今日は天気がいいです。")]
        for src,dst,text in samples:
            out=translator.translate([text],src,dst)[0]; score=gate.score(text,out)
            print(json.dumps({"pair":src+"->"+dst,"output":out,"similarity":round(score,4)},ensure_ascii=False))
            if not out.strip() or score<0.30: raise RuntimeError("Smoke test failed for "+src+"->"+dst)
        return
    print("Offline model smoke test only; bridge execution is intentionally not enabled in this commit.")
    raise SystemExit(2)

if __name__=="__main__": main()
