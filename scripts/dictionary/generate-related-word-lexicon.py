#!/usr/bin/env python3
# U3.5 related-word generator: per-gloss translation and duplicate-output quality gates.
import json, os, re, subprocess, unicodedata
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[2]
CEDICT=Path(os.environ.get("CC_CEDICT_PATH","tmp/cedict.txt"))
OUT=ROOT/"data/chinese-dictionary-u3-5-related-lexicon.js"
FILES=[ROOT/"data/languages/chinese-dictionary.js",ROOT/"data/chinese-characters.js",ROOT/"data/chinese-dictionary-u3-5.js"]+[ROOT/f"data/chinese-dictionary-u3-5-tranche{i}.js" for i in range(6,14)]+[ROOT/"data/chinese-dictionary-u3-5-details.js"]
SOURCE="cc-cedict-2026-11-20"
def clean(x): return " ".join(str(x or "").split()).strip()
def clean_gloss(x):
    x=re.sub(r"\bCL\s*:\s*[^;]*","",str(x or ""),flags=re.I)
    x=re.sub(r"\[[^\]]*\]","",x)
    x=re.sub(r"\b(?:sb|sth)(?:'s)?\b","",x,flags=re.I)
    x=re.sub(r"\bpr\.\s*","",x,flags=re.I)
    x=re.sub(r"\((?:Tw|dialect|idiom|colloquial|literary)\)","",x,flags=re.I)
    x=re.sub(r"^\s*\((?:math|pron|med|physics|chem|biol|ling)\.\)\s*","",x,flags=re.I)
    # Drop long editorial parentheticals that offline MT handles poorly.
    x=re.sub(r"\((?:chiefly|often|usually|mainly|mostly|typically|used|in compounds|in the sense|as a|etc\.).*?\)","",x,flags=re.I)
    x=re.sub(r"\s+"," ",x)
    return x.strip(" ;")

def source_numbers(gloss):
    numbers=set(re.findall(r"\d+",gloss))
    words={"zero":"0","one":"1","two":"2","three":"3","four":"4","five":"5","six":"6","seven":"7","eight":"8","nine":"9","ten":"10","first":"1","second":"2","third":"3","fourth":"4","fifth":"5","sixth":"6","seventh":"7","eighth":"8","ninth":"9","tenth":"10","quarter":"15"}
    for word,number in words.items():
        if re.search(r"\b"+word+r"\b",gloss,re.I): numbers.add(number)
    if re.search(r"\b(noon|midday)\b",gloss,re.I): numbers.add("12")
    return numbers
def remove_adjacent_duplicates(value):
    value=re.sub(r"([\u3400-\u9fff]{2,})(?:\s+\1)+",r"\1",str(value or ""))
    value=re.sub(r"([A-Za-zÀ-žüÜ]+)(?:\s+\1)+",r"\1",value,flags=re.I)
    return value

def normalize_malay_translation(value):
    value=remove_adjacent_duplicates(value)
    # Argos occasionally fuses the preceding noun with the following adjective:
    # "Bukuno kuno" is an invalid fusion; the intended phrase is "Buku kuno".
    return re.sub(r"\bBukuno\b","Buku",value,flags=re.I)

def clean_translation(x):
    parts=[]
    for part in str(x or "").split(";"):
        part=clean(part)
        if part and part.casefold() not in {v.casefold() for v in parts}: parts.append(part)
    return "; ".join(parts)
def normalize_pinyin(value):
    value=str(value or "").lower().replace("u:","ü").replace("v","ü")
    value=unicodedata.normalize("NFD",value).replace("ü","ü")
    return "".join(ch for ch in value if unicodedata.category(ch)!="Mn" and ch in "abcdefghijklmnopqrstuvwxyzü")

def tone_mark(token):
    token=token.lower().replace("u:","ü").replace("v","ü")
    match=re.match(r"^(.*?)([1-5])$",token)
    tone=int(match.group(2)) if match else 5
    base=match.group(1) if match else token
    if tone==5: return base
    index=base.find("a")
    if index<0: index=base.find("e")
    if index<0 and "ou" in base: index=base.find("ou")
    if index<0:
        vowels=[i for i,ch in enumerate(base) if ch in "aeiouü"]
        if not vowels: return base
        index=vowels[-1]
    base=base[:index]+base[index]+{1:"\u0304",2:"\u0301",3:"\u030c",4:"\u0300"}[tone]+base[index+1:]
    for vowel,marks in {"a":"āáǎà","e":"ēéěè","i":"īíǐì","o":"ōóǒò","u":"ūúǔù","ü":"ǖǘǚǜ"}.items():
        for mark,char in zip(("\u0304","\u0301","\u030c","\u0300"),marks):
            base=base.replace(vowel+mark,char)
    return base

def main():
    js="const fs=require('fs'),vm=require('vm'),w={SWIFT_CHINESE_WORDS:[]};const files=JSON.parse(process.argv[1]);for(const f of files.slice(0,2))vm.runInNewContext(fs.readFileSync(f,'utf8'),{window:w});const base=w.SWIFT_CHINESE_BASE_DICTIONARY||[];const legacy=w.SWIFT_CHINESE_WORDS;w.SWIFT_CHINESE_WORDS=[];for(const f of files.slice(2))vm.runInNewContext(fs.readFileSync(f,'utf8'),{window:w});process.stdout.write(JSON.stringify({words:[...base,...legacy,...w.SWIFT_CHINESE_WORDS],details:w.SWIFT_CHINESE_DETAIL_U35||{}}));"
    data=json.loads(subprocess.run(["node","-e",js,json.dumps([str(x) for x in FILES])],cwd=ROOT,check=True,capture_output=True,text=True).stdout)
    known=set()
    for d in data["details"].values():
        for k in ("relatedWords","commonContexts"): known.update(clean(x.get("word") or x.get("chinese")) for x in d.get(k,[]))
    terms={}
    for e in data["words"]:
        for part in re.split(r"[；;]",str(e.get("related") or "")):
            m=re.match(r"^([\u3400-\u9fff]+)\s*(.*)$",part.strip())
            if m and m.group(1) not in known: terms.setdefault(m.group(1),m.group(2).strip())
    # Prefer a complete, already-curated SwiftDictionary entry when the exact
    # related-word headword exists in the catalogue. This avoids re-translating
    # established meanings with a weaker offline MT model.
    dictionary_entries={}
    for entry in data["words"]:
        word=clean(entry.get("word"))
        translations={"en":clean(entry.get("definition")),"zh":clean(entry.get("definitionZh")),"ms":clean(entry.get("definitionMs"))}
        if word and entry.get("phonetic") and all(translations.values()):
            dictionary_entries.setdefault(word,{"pinyin":entry.get("phonetic"),"translations":translations})
    ced={}
    for line in CEDICT.read_text(encoding="utf-8").splitlines():
        m=re.match(r"^\S+\s+(\S+)\s+\[([^\]]+)\]\s+/(.*)/$",line)
        if m and re.search(r"[\u3400-\u9fff]",m.group(1)):
            ced.setdefault(m.group(1),[]).append((m.group(2).split(),[clean(x) for x in m.group(3).split("/") if clean(x)]))
    import argostranslate.package as pkg, argostranslate.translate as tr
    pkg.update_package_index()
    for a,b in [("en","zh"),("en","ms")]:
        ls=tr.get_installed_languages();src=next((x for x in ls if x.code==a),None);dst=next((x for x in ls if x.code==b),None)
        try:
            if src and dst: src.get_translation(dst); continue
        except Exception: pass
        p=next((x for x in pkg.get_available_packages() if x.from_code==a and x.to_code==b),None)
        if not p: raise RuntimeError("Missing Argos model "+a+"->"+b)
        pkg.install_from_path(p.download())
    ls={x.code:x for x in tr.get_installed_languages()}; zh=ls["en"].get_translation(ls["zh"]);ms=ls["en"].get_translation(ls["ms"])
    records={}; skipped=[]; translation_cache={}
    for word,hint in sorted(terms.items()):
        choices=ced.get(word)
        if not choices: skipped.append({"word":word,"reason":"no exact CC-CEDICT match"});continue
        reading,meanings=choices[0]
        matching_choices=choices
        if not hint:
            signatures={tuple(normalize_pinyin(x) for x in option[0]) for option in choices}
            if len(signatures)>1:
                skipped.append({"word":word,"reason":"ambiguous CC-CEDICT readings without contextual pinyin"})
                continue
            selected_signature=next(iter(signatures))
            matching_choices=[option for option in choices if tuple(normalize_pinyin(x) for x in option[0])==selected_signature]
        if hint:
            target=normalize_pinyin(hint)
            matching_choices=[]
            for r,g in choices:
                source="".join(normalize_pinyin(x) for x in r)
                if target and target==source: matching_choices.append((r,g))
            if not matching_choices:
                skipped.append({"word":word,"reason":"legacy pinyin does not match an exact CC-CEDICT reading"})
                continue
        reading=matching_choices[0][0]
        # Keep all glosses belonging to the selected reading; CC-CEDICT can
        # contain multiple senses under one simplified headword.
        meanings=list(dict.fromkeys(gloss for _,glosses in matching_choices for gloss in glosses))
        pinyin=" ".join(tone_mark(x) for x in reading)
        curated=dictionary_entries.get(word)
        if curated and "".join(normalize_pinyin(x) for x in re.split(r"[ /]+",curated["pinyin"]))=="".join(normalize_pinyin(x) for x in reading):
            records[word]={"word":word,"pinyin":pinyin,"translations":curated["translations"],"contentStatus":"approved","reviewBasis":"ai_assisted_owner_approved_for_live_review","provenance":{"contentOrigin":"swift_dictionary_existing_record","translationMethod":"existing curated dictionary translations","sourceId":SOURCE,"translationSourceId":"swift-dictionary-existing-record","licence":"CC BY-SA 4.0","note":"Pinyin cross-checked against pinned CC-CEDICT; translations reused from an existing owner-approved SwiftDictionary dictionary record."}}
            continue
        cleaned=[clean_gloss(value) for value in meanings]
        cleaned=list(dict.fromkeys(value for value in cleaned if value))[:4]
        def repeated_words(value):
            tokens=[token.casefold() for token in re.split(r"[\s;；,，、]+",str(value or "")) if token]
            return any(left==right for left,right in zip(tokens,tokens[1:]))
        # Cache translations by gloss because many headwords reuse the same meanings.
        # Retain valid gloss pairs instead of discarding a whole word for one bad gloss.
        translated=[]
        for source_gloss in cleaned:
            cache_key=source_gloss.casefold()
            if cache_key not in translation_cache:
                translation_cache[cache_key]=(clean_translation(remove_adjacent_duplicates(zh.translate(source_gloss))),clean_translation(normalize_malay_translation(ms.translate(source_gloss))))
            z_part,m_part=translation_cache[cache_key]
            han_part=len(re.findall(r"[\u3400-\u9fff]",z_part))
            latin_part=len(re.findall(r"[A-Za-z]",z_part))
            numbers_part=set(re.findall(r"\d+",z_part))
            untranslated_phrase=len(source_gloss.split())>1 and source_gloss.casefold()==m_part.casefold()
            valid_pair=bool(z_part and m_part and han_part>0 and latin_part==0 and
                numbers_part.issubset(source_numbers(source_gloss)) and
                not re.search(r"[\u3400-\u9fff]",m_part) and
                not any(unicodedata.category(ch).startswith("S") for ch in z_part+m_part) and
                not repeated_words(z_part) and not repeated_words(m_part) and
                not untranslated_phrase)
            if valid_pair:
                translated.append((source_gloss,z_part,m_part))
        if not translated:
            skipped.append({"word":word,"reason":"no gloss passed paired translation validation"});continue
        gloss="; ".join(source for source,_,_ in translated)
        z=clean_translation("; ".join(dict.fromkeys(z_part for _,z_part,_ in translated)))
        m=clean_translation("; ".join(dict.fromkeys(m_part for _,_,m_part in translated)))
        han=len(re.findall(r"[\u3400-\u9fff]",z));latin=len(re.findall(r"[A-Za-z]",z))
        output_numbers=set(re.findall(r"\d+",z))
        bad_quality=repeated_words(z) or repeated_words(m)
        if not pinyin or not gloss or not z or han<1 or latin>0 or not output_numbers.issubset(source_numbers(gloss)) or not m or re.search(r"[\u3400-\u9fff]",m) or any(unicodedata.category(ch).startswith("S") for ch in z+m) or bad_quality:
            skipped.append({"word":word,"reason":"translation validation failed"});continue
        records[word]={"word":word,"pinyin":pinyin,"translations":{"en":gloss,"zh":z,"ms":m},"contentStatus":"approved","reviewBasis":"ai_assisted_owner_approved_for_live_review","provenance":{"contentOrigin":"cc_cedict_adapted","translationMethod":"Argos offline en-zh/en-ms","sourceId":SOURCE,"licence":"CC BY-SA 4.0","note":"Adapted from pinned CC-CEDICT gloss; translations are machine-assisted, not independently human-reviewed."}}
    payload={"schemaVersion":1,"sourceSnapshot":SOURCE,"generatedAt":datetime.now(timezone.utc).isoformat(),"records":records,"audit":{"candidateUniqueTerms":len(terms),"enriched":len(records),"skipped":skipped}}
    OUT.write_text("/* Generated CC-CEDICT-derived Related Words lexicon; lazy-loaded. */\nwindow.SWIFT_CHINESE_RELATED_LEXICON_U35 = "+json.dumps(payload,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    print(json.dumps({"candidateUniqueTerms":len(terms),"enriched":len(records),"skipped":len(skipped),"bytes":OUT.stat().st_size}))
    if len(records)<2000: raise RuntimeError("Enrichment below 2,000-record acceptance floor; do not publish partial output")
if __name__=="__main__":main()
