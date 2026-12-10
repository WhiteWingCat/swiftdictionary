#!/usr/bin/env python3
# U3.5 related-word generator: per-gloss translation and duplicate-output quality gates.
import json, os, re, subprocess, unicodedata, sys, types
from pathlib import Path
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[2]
CEDICT=Path(os.environ.get("CC_CEDICT_PATH","tmp/cedict.txt"))
FMLD=Path(os.environ.get("FMLD_PATH","tmp/fmld.en.txt"))
FMLD_COMMIT="de1a3c543fb35ede7f46e335d12f28572578c2b6"
FMLD_SOURCE="fmld-2026-05-17-de1a3c5"
OUT=ROOT/"data/chinese-dictionary-u3-5-related-lexicon.js"
FILES=[ROOT/"data/languages/chinese-dictionary.js",ROOT/"data/chinese-characters.js",ROOT/"data/chinese-dictionary-u3-5.js"]+[ROOT/f"data/chinese-dictionary-u3-5-tranche{i}.js" for i in range(6,14)]+[ROOT/"data/chinese-dictionary-u3-5-details.js"]
SOURCE="cc-cedict-2026-11-20"
CONTEXT_OVERRIDES = {
  "一套": [
    "一组相互配套的物品或一系列相关事物。",
    "satu set; satu kumpulan barangan yang sepadan."
  ],
  "上坡": [
    "沿着斜坡向上行走或行驶；也指向上的坡道。",
    "mendaki cerun; jalan yang menaik."
  ],
  "一元": [
    "数学中指只含一个变量的。",
    "berpemboleh ubah tunggal; univariat."
  ],
  "主人": [
    "拥有某物的人；也指接待客人的东道主。",
    "pemilik; tuan rumah."
  ],
  "乌龟": [
    "一种有坚硬甲壳的爬行动物。",
    "kura-kura."
  ],
  "事项": [
    "需要处理、考虑或记录的事情。",
    "perkara; hal yang perlu diuruskan."
  ],
  "人员": [
    "从事某项工作或属于某个组织的人。",
    "kakitangan; anggota; personel."
  ],
  "仓库": [
    "用于储存货物或物品的场所。",
    "gudang; tempat penyimpanan."
  ],
  "仔细": [
    "认真细致，不粗心。",
    "teliti; cermat."
  ],
  "传递": [
    "把信息、物品或信号从一方送到另一方。",
    "menyampaikan; menghantar."
  ],
  "位置": [
    "人或物所在的地方；也指所处的地位。",
    "kedudukan; lokasi."
  ],
  "体育": [
    "体育活动；通过运动锻炼身体。",
    "sukan; pendidikan jasmani."
  ],
  "侧面": [
    "物体的侧边；也指事情的一个方面。",
    "sisi; aspek."
  ],
  "兔子": [
    "兔形目动物，通常有长耳和强壮后腿。",
    "arnab."
  ],
  "典范": [
    "值得学习或仿效的榜样。",
    "teladan; contoh yang baik."
  ],
  "内脏": [
    "人体或动物体内的器官。",
    "organ dalaman."
  ],
  "刺痛": [
    "像针刺一样的疼痛；也指使人感到强烈痛苦。",
    "rasa sakit seperti dicucuk; menyakitkan."
  ],
  "前辈": [
    "在年龄、资历或经验上较早的人。",
    "orang terdahulu; senior."
  ],
  "劳动": [
    "通过体力或脑力付出进行工作。",
    "kerja; buruh; usaha."
  ],
  "匪徒": [
    "从事抢劫或暴力犯罪的人。",
    "penyamun; penjenayah."
  ],
  "博物馆": [
    "收藏、研究和展示文物或标本的机构。",
    "muzium."
  ],
  "印章": [
    "用于盖印的工具或印记。",
    "meterai; cop."
  ],
  "原来": [
    "表示以前的情况；也用于发现真相时，意为原来如此。",
    "asal; dahulu; rupanya."
  ],
  "厨师": [
    "以烹饪为职业的人。",
    "tukang masak; cef."
  ],
  "员工": [
    "在机构或企业工作的人。",
    "pekerja; kakitangan."
  ],
  "响亮": [
    "声音高而清晰。",
    "lantang; nyaring."
  ],
  "哎哟": [
    "表示疼痛、惊讶或不满的感叹词。",
    "aduh; alamak."
  ],
  "哦豁": [
    "表示意外、懊恼或惊讶的感叹词。",
    "alamak; oh tidak."
  ],
  "嗯哼": [
    "表示同意、回应或确认的声音。",
    "ya; hmm."
  ],
  "嘴馋": [
    "喜欢吃东西，容易想吃美食。",
    "suka makan; kuat selera."
  ],
  "固定": [
    "使某物保持在某一位置；也指不变的状态。",
    "tetap; menetapkan; memasang."
  ],
  "土匪": [
    "在乡村或山区从事抢劫的匪徒。",
    "penyamun; perompak."
  ],
  "地图": [
    "显示地理位置、地形或路线的图。",
    "peta."
  ],
  "坚硬": [
    "质地坚固，不容易变形或破损。",
    "keras; pejal."
  ],
  "一个": [
    "用于数量表达，表示一个人或一件事物。",
    "satu; seorang; sebuah."
  ],
  "朋友": [
    "关系亲近、彼此友好的人。",
    "rakan; sahabat."
  ],
  "堆积": [
    "把许多东西一层层地放在一起。",
    "menimbun; longgokan."
  ],
  "书本": [
    "书籍；通常指书或读物。",
    "buku; bahan bacaan."
  ],
  "乖巧": [
    "形容人聪明懂事，行为温顺得体。",
    "bijak, patuh dan berkelakuan baik."
  ],
  "创新": [
    "提出新想法或采用新方法；创新。",
    "mencetuskan idea baharu; berinovasi."
  ],
  "另外": [
    "除此之外；也表示与其他事物分开。",
    "selain itu; tambahan pula; berasingan."
  ],
  "后面": [
    "物体或队伍的后方；也指时间上较后的部分。",
    "bahagian belakang; selepas itu; kemudian."
  ],
  "嘴唇": [
    "口部周围的柔软组织，上下各一片。",
    "bibir."
  ],
  "壮大": [
    "使力量、规模或队伍变得更强大。",
    "mengukuhkan; membesarkan; berkembang kuat."
  ],
  "多少": [
    "询问数量或程度；也可表示不确定的数量。",
    "berapa banyak; jumlah; agak."
  ],
  "嫌弃": [
    "因不喜欢或认为不好而表示厌恶或排斥。",
    "tidak menyukai; berasa jijik; memandang rendah."
  ],
  "延期": [
    "把原定的时间向后推迟。",
    "menangguhkan; melanjutkan tempoh."
  ],
  "着急": [
    "因担心或时间紧迫而感到焦虑。",
    "bimbang; cemas; tergesa-gesa."
  ],
  "精彩": [
    "表现出色，令人赞赏或感到兴奋。",
    "hebat; menarik; mengagumkan."
  ],
  "纠缠": [
    "互相缠绕；也指不断打扰或纠缠某人。",
    "berbelit; mengganggu berulang kali."
  ],
  "老人": [
    "年纪较大的人；老年人。",
    "orang tua; warga emas."
  ],
  "补充": [
    "增加所缺少的部分，使内容或数量更完整。",
    "menambah; melengkapkan; mengisi semula."
  ],
  "衬托": [
    "通过对比或陪衬，使主体更加突出。",
    "menonjolkan; menjadi latar atau unsur perbandingan."
  ],
  "解渴": [
    "消除口渴的感觉。",
    "menghilangkan dahaga."
  ],
  "连续": [
    "一个接一个，中间没有间断。",
    "berterusan; berturut-turut."
  ],
  "锋利": [
    "刀刃尖锐，容易切割；也形容言辞敏锐。",
    "tajam; runcing; bernas."
  ],
  "鞭打": [
    "用鞭子抽打。",
    "mencambuk; merotan."
  ]
}
CONTEXT_PINYIN_OVERRIDES = {"一套": "yī tào"}
CONTEXT_FMLD_FALLBACKS = {"一套": {"pinyin": "yī tào", "meanings": ["suit", "a set"], "sourceTag": "m"}}
CONTEXT_EN_OVERRIDES = {
  "一个": "one; a/an; a single person or thing",
  "朋友": "friend; companion",
  "书本": "book; books; printed material",
  "堆积": "to pile up; to heap; accumulation",
  "乌龟": "tortoise; turtle",
  "乖巧": "clever; well-behaved; obedient; endearing",
  "创新": "to innovate; innovation; to introduce new ideas",
  "另外": "in addition; besides; separate; another",
  "后面": "behind; at the back; later; afterwards",
  "嘴唇": "lip; lips",
  "壮大": "to strengthen; to build up; to grow stronger",
  "多少": "how many; how much; amount; somewhat",
  "嫌弃": "to dislike; to despise; to find objectionable",
  "延期": "to delay; to extend; to postpone; to defer",
  "着急": "to worry; to feel anxious; to be in a hurry",
  "精彩": "wonderful; marvelous; brilliant; splendid",
  "纠缠": "to entangle; to pester; to bother repeatedly",
  "老人": "elderly person; older people; old man or woman",
  "补充": "to supplement; to replenish; to add",
  "衬托": "to highlight; to set off; to serve as a backdrop",
  "解渴": "to quench thirst; to relieve thirst",
  "连续": "continuous; in a row; serial; consecutive",
  "锋利": "sharp; keen; incisive; to the point",
  "鞭打": "to whip; to lash; to flog; to thrash"
}
def clean(x): return " ".join(str(x or "").split()).strip()
def clean_gloss(x):
    x=re.sub(r"\bCL\s*:\s*[^;]*","",str(x or ""),flags=re.I)
    x=re.sub(r"\[[^\]]*\]","",x)
    x=re.sub(r"\b(?:sb|sth)(?:'s)?\b","",x,flags=re.I)
    x=re.sub(r"\bpr\.\s*","",x,flags=re.I)
    x=re.sub(r"\((?:Tw|dialect|idiom|colloquial|literary)\)","",x,flags=re.I)
    x=re.sub(r"^\s*\((?:math|pron|med|physics|chem|biol|ling)\.\)\s*","",x,flags=re.I)
    # Long editorial parentheticals add noise and are translated badly by offline MT.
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
    # Argos sometimes wraps untranslated source phrases in music-note tokens.
    # Remove markers before paired validation so the unchanged-phrase gate can
    # reject those glosses rather than leaking artefacts into live content.
    x=re.sub(r"[♪♫♬]+", "", str(x or ""))
    # Strip Markdown-style emphasis markers emitted by some offline model outputs.
    x=x.replace("*", "")
    parts=[]
    for part in x.split(";"):
        part=clean(part)
        if part and part.casefold() not in {v.casefold() for v in parts}: parts.append(part)
    return "; ".join(parts)

def has_translation_artifact(value):
    text=str(value or "")
    return bool(re.search(r"\bFiji\b|DENGAN\s*=|additional\s*=|BAHASA[- ]atas|bergerake|mengangkatangan", text, re.I))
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

def parse_fmld(path):
    entries={}
    current=None
    current_class=""
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("W|"):
            parts=line.split("|",2)
            word=parts[2].split(";")[0].strip() if len(parts)>2 else ""
            current={"sourceTag":parts[1].strip() if len(parts)>1 else "","pinyin":[],"definitions":[]}
            current_class=""
            if word: entries[word]=current
            continue
        if not current: continue
        indent=len(line)-len(line.lstrip(" "))
        stripped=line.strip()
        if not stripped: continue
        if indent==1 and stripped.startswith("P|"):
            parts=stripped.split("|")
            if len(parts)>2 and parts[2].strip(): current["pinyin"].append(parts[2].strip())
        elif indent==2 and stripped.startswith("C "):
            current_class=stripped[2:].strip()
        elif indent==3 and re.match(r"^D\d+\|",stripped):
            parts=stripped.split("|")
            tag=parts[1] if len(parts)>1 else ""
            tag_tokens=set(re.findall(r"(?<!\w)[aA](?!\w)",tag))
            if tag_tokens or re.search(r"#(?:obsolete|archaic|dated)",tag,re.I): continue
            definition="|".join(parts[2:]).strip()
            if definition: current["definitions"].append((current_class,definition))
    return entries

def fmld_pinyin_options(entry):
    options=[]
    for raw in entry.get("pinyin",[]):
        for alt in str(raw).split(";"):
            alt=alt.strip().lower().replace("u:","ü").replace("v","ü")
            compact=re.sub(r"[\s\-']", "", alt)
            tokens=re.findall(r"[a-züê]+[1-5]",alt)
            if not tokens or "".join(tokens)!=compact: continue
            syllables=[]
            for token in tokens:
                if token=="r5" and syllables: syllables[-1]+="r"
                else: syllables.append(tone_mark(token))
            value=" ".join(syllables)
            if value and normalize_pinyin(value) not in {normalize_pinyin(x) for x in options}: options.append(value)
    return options

def select_fmld(entry,hint):
    if not entry: return None
    options=fmld_pinyin_options(entry)
    if not options: return None
    if hint:
        target=normalize_pinyin(hint)
        pinyin=next((x for x in options if normalize_pinyin(x)==target),None)
        if not pinyin: return None
    else:
        if len({normalize_pinyin(x) for x in options})>1: return None
        pinyin=options[0]
    definitions=entry.get("definitions",[])
    non_name=[item for item in definitions if item[0].lower() not in {"name","proper noun","surname"}]
    if non_name: definitions=non_name
    meanings=[]
    for _,definition in definitions:
        for part in re.split(r"[;；]",definition):
            value=clean_gloss(part)
            if value and value.casefold() not in {x.casefold() for x in meanings}: meanings.append(value)
    meanings=meanings[:2]
    if not meanings: return None
    return {"pinyin":pinyin,"meanings":meanings,"sourceTag":entry.get("sourceTag","")}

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
    # Contextual editorial overrides are mandatory lexicon entries even if an upstream
    # detail package later starts carrying the same word or its source gloss is rejected.
    for word in CONTEXT_OVERRIDES:
        terms.setdefault(word, "")
    ced={}
    for line in CEDICT.read_text(encoding="utf-8").splitlines():
        m=re.match(r"^\S+\s+(\S+)\s+\[([^\]]+)\]\s+/(.*)/$",line)
        if m and re.search(r"[\u3400-\u9fff]",m.group(1)):
            ced.setdefault(m.group(1),[]).append((m.group(2).split(),[clean(x) for x in m.group(3).split("/") if clean(x)]))
    # This generator batches short glosses directly with CTranslate2; it does not use Argos sentence splitting.
    os.environ["ARGOS_STANZA_AVAILABLE"]="1"
    sys.modules.setdefault("stanza",types.ModuleType("stanza"))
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
    fmld_entries=parse_fmld(FMLD)
    translation_cache={}
    # Pre-translate unique source glosses in CTranslate2 batches. Argos' public
    # translate() method processes one paragraph at a time; batching 32 short
    # dictionary glosses per model call avoids thousands of tiny inference calls.
    translation_inputs={}
    for word,hint in sorted(terms.items()):
        if word in CONTEXT_OVERRIDES:
            continue
        choices=ced.get(word)
        if choices:
            matching_choices=choices
            if not hint:
                signatures={tuple(normalize_pinyin(x) for x in option[0]) for option in choices}
                if len(signatures)>1:
                    choices=None
                else:
                    selected_signature=next(iter(signatures))
                    matching_choices=[option for option in choices if tuple(normalize_pinyin(x) for x in option[0])==selected_signature]
            if choices and hint:
                target=normalize_pinyin(hint)
                matching_choices=[]
                for reading,glosses in choices:
                    source="".join(normalize_pinyin(x) for x in reading)
                    if target and target==source: matching_choices.append((reading,glosses))
                if not matching_choices: choices=None
            if choices:
                meanings=list(dict.fromkeys(gloss for _,glosses in matching_choices for gloss in glosses))
                cleaned=[clean_gloss(value) for value in meanings]
                for value in list(dict.fromkeys(x for x in cleaned if x))[:2]:
                    translation_inputs.setdefault(value.casefold(),value)
        fallback=select_fmld(fmld_entries.get(word),hint)
        if fallback:
            for raw_value in fallback["meanings"][:2]:
                value=clean_gloss(raw_value)
                if value:
                    translation_inputs.setdefault(value.casefold(),value)
    gloss_values=list(translation_inputs.values())
    def batch_translate(translation, values, label):
        raw=getattr(translation,"underlying",None)
        if raw is None or not hasattr(raw,"pkg"):
            return [translation.translate(value) for value in values]
        if raw.translator is None:
            from ctranslate2 import Translator
            from argostranslate import settings
            raw.translator=Translator(str(raw.pkg.package_path/"model"),device=settings.device)
        tokenizer=raw.pkg.tokenizer
        translated=[]
        for offset in range(0,len(values),32):
            chunk=values[offset:offset+32]
            tokenized=[tokenizer.encode(value) for value in chunk]
            target_prefix=[[raw.pkg.target_prefix]]*len(chunk) if raw.pkg.target_prefix else None
            results=raw.translator.translate_batch(
                tokenized,target_prefix=target_prefix,replace_unknowns=True,
                max_batch_size=32,beam_size=4,num_hypotheses=1,
                length_penalty=0.2,return_scores=True
            )
            translated.extend(tokenizer.decode(result.hypotheses[0]) for result in results)
            if (offset // 32) % 10 == 0: print(json.dumps({"translationLanguage":label,"translated":min(offset+32,len(values)),"total":len(values)}),flush=True)
        return translated
    if gloss_values:
        zh_batch=batch_translate(zh,gloss_values,"zh")
        ms_batch=batch_translate(ms,gloss_values,"ms")
        for source_gloss,z_value,m_value in zip(gloss_values,zh_batch,ms_batch):
            translation_cache[source_gloss.casefold()]=(
                clean_translation(remove_adjacent_duplicates(z_value)),
                clean_translation(normalize_malay_translation(m_value))
            )
    records={}; skipped=[]; source_counts={SOURCE:0,FMLD_SOURCE:0}
    def repeated_words(value):
        tokens=[token.casefold() for token in re.split(r"[\s;；,，、]+",str(value or "")) if token]
        return any(left==right for left,right in zip(tokens,tokens[1:]))
    def translate_glosses(cleaned):
        translated=[]
        for source_gloss in cleaned:
            cache_key=source_gloss.casefold()
            if cache_key not in translation_cache:
                z_value=clean_translation(remove_adjacent_duplicates(batch_translate(zh,[source_gloss],"zh")[0]))
                m_value=clean_translation(normalize_malay_translation(batch_translate(ms,[source_gloss],"ms")[0]))
                translation_cache[cache_key]=(z_value,m_value)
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
                not has_translation_artifact(z_part) and not has_translation_artifact(m_part) and
                not untranslated_phrase)
            if valid_pair: translated.append((source_gloss,z_part,m_part))
        return translated
    for index,(word,hint) in enumerate(sorted(terms.items()),1):
        hint=CONTEXT_PINYIN_OVERRIDES.get(word,hint)
        if index % 100 == 0: print(json.dumps({"processed":index,"total":len(terms),"enriched":len(records),"skipped":len(skipped)}),flush=True)
        choices=ced.get(word)
        source_id=SOURCE
        source_tag=""
        pinyin=""
        cleaned=[]
        if choices:
            matching_choices=choices
            if not hint:
                signatures={tuple(normalize_pinyin(x) for x in option[0]) for option in choices}
                if len(signatures)>1:
                    choices=None
                else:
                    selected_signature=next(iter(signatures))
                    matching_choices=[option for option in choices if tuple(normalize_pinyin(x) for x in option[0])==selected_signature]
            if choices and hint:
                target=normalize_pinyin(hint)
                matching_choices=[]
                for r,g in choices:
                    source="".join(normalize_pinyin(x) for x in r)
                    if target and target==source: matching_choices.append((r,g))
                if not matching_choices: choices=None
            if choices:
                reading=matching_choices[0][0]
                # Keep all CC-CEDICT senses attached to the selected pronunciation.
                meanings=list(dict.fromkeys(gloss for _,glosses in matching_choices for gloss in glosses))
                pinyin=" ".join(tone_mark(x) for x in reading)
                cleaned=[clean_gloss(value) for value in meanings]
                cleaned=list(dict.fromkeys(value for value in cleaned if value))[:2]
        contextual_override=CONTEXT_OVERRIDES.get(word)
        english_override=CONTEXT_EN_OVERRIDES.get(word)
        # Curated contextual entries already have reviewed en/zh/ms output; avoid
        # spending offline MT time on glosses that will be replaced by the override.
        if contextual_override and pinyin and cleaned:
            translated=[(english_override or "; ".join(cleaned),contextual_override[0],contextual_override[1])]
        else:
            translated=translate_glosses(cleaned) if cleaned else []
        # Use FMLD as a second CC BY-SA 4.0 source when CC-CEDICT has no exact
        # headword, an ambiguous reading, or no translation pair passes quality gates.
        if not translated:
            fallback=select_fmld(fmld_entries.get(word),hint)
            if fallback:
                fallback_translated=[] if contextual_override else translate_glosses(fallback["meanings"])
                if fallback_translated:
                    pinyin=fallback["pinyin"]
                    cleaned=fallback["meanings"]
                    translated=fallback_translated
                    source_id=FMLD_SOURCE
                    source_tag=fallback["sourceTag"]
                elif contextual_override:
                    # A curated contextual translation can rescue a term when its
                    # licensed source provides an exact pinyin but MT output fails.
                    pinyin=fallback["pinyin"]
                    cleaned=fallback["meanings"]
                    source_id=FMLD_SOURCE
                    source_tag=fallback["sourceTag"]
        if not pinyin and word in CONTEXT_FMLD_FALLBACKS and contextual_override:
            # The CC-CEDICT line for this term has no usable reading; use the exact
            # licensed FMLD reading/gloss and replace any MT-only translation.
            fallback=CONTEXT_FMLD_FALLBACKS[word]
            pinyin=fallback["pinyin"]
            cleaned=fallback["meanings"]
            source_id=FMLD_SOURCE
            source_tag=fallback["sourceTag"]
            source_gloss=english_override or "; ".join(cleaned[:4])
            translated=[(source_gloss,contextual_override[0],contextual_override[1])]
        if not translated and contextual_override and pinyin and cleaned:
            source_gloss=english_override or "; ".join(cleaned[:4])
            translated=[(source_gloss,contextual_override[0],contextual_override[1])]
        if not translated:
            reason="no exact CC-CEDICT/FMLD match" if not choices else "no gloss passed paired translation validation"
            skipped.append({"word":word,"reason":reason})
            continue
        gloss="; ".join(source for source,_,_ in translated)
        z=clean_translation("; ".join(dict.fromkeys(z_part for _,z_part,_ in translated)))
        m=clean_translation("; ".join(dict.fromkeys(m_part for _,_,m_part in translated)))
        if contextual_override:
            z,m=contextual_override
        if english_override:
            gloss=english_override
        override_applied=bool(contextual_override or english_override)
        han=len(re.findall(r"[\u3400-\u9fff]",z));latin=len(re.findall(r"[A-Za-z]",z))
        output_numbers=set(re.findall(r"\d+",z))
        bad_quality=repeated_words(z) or repeated_words(m)
        if not pinyin or not gloss or not z or han<1 or latin>0 or not output_numbers.issubset(source_numbers(gloss)) or not m or re.search(r"[\u3400-\u9fff]",m) or any(unicodedata.category(ch).startswith("S") for ch in z+m) or bad_quality:
            skipped.append({"word":word,"reason":"translation validation failed"});continue
        if source_id==SOURCE:
            content_origin="cc_cedict_adapted"
            attribution="CC-CEDICT snapshot 2026-11-20"
            method="contextual override (machine-assisted)" if override_applied else "Argos offline en-zh/en-ms"
            note="Contextual override applied to disambiguate this headword; still not independently human-reviewed." if override_applied else "Adapted from pinned CC-CEDICT gloss; translations are machine-assisted, not independently human-reviewed."
        else:
            content_origin="fmld_wiktionary" if source_tag=="w" else "fmld_mdbg_cedict"
            attribution="English-Chinese Wiktionary via Kaikki (January 2025), FMLD source tag w" if source_tag=="w" else "MDBG/CEDICT via FMLD, source tag m"
            method="contextual override (machine-assisted)" if override_applied else "Argos offline en-zh/en-ms from FMLD definitions"
            note="FMLD CC BY-SA 4.0 definition/pinyin fallback; translations machine-assisted and not independently human-reviewed."
            if override_applied: note="FMLD fallback plus contextual override; still not independently human-reviewed."
        provenance={"contentOrigin":content_origin,"translationMethod":method,"sourceId":source_id,"licence":"CC BY-SA 4.0","sourceAttribution":attribution,"note":note}
        if source_id==FMLD_SOURCE: provenance["sourceTag"]=source_tag
        if override_applied: provenance["contextualOverride"]=True
        records[word]={"word":word,"pinyin":pinyin,"translations":{"en":gloss,"zh":z,"ms":m},"contentStatus":"approved","reviewBasis":"ai_assisted_owner_approved_for_live_review","provenance":provenance}
        source_counts[source_id]+=1
    source_notices=[
        {"sourceId":SOURCE,"license":"CC BY-SA 4.0","attribution":"CC-CEDICT snapshot 2026-11-20"},
        {"sourceId":FMLD_SOURCE,"license":"CC BY-SA 4.0","attribution":"Free Mandarin Learner's Dictionary (FMLD), based on English-Chinese Wiktionary via Kaikki (January 2025) and MDBG/CEDICT; source tags w/m retained.","commit":FMLD_COMMIT}
    ]
    payload={"schemaVersion":1,"sourceSnapshot":SOURCE,"supplementalSourceSnapshot":FMLD_SOURCE,"sourceNotices":source_notices,"generatedAt":datetime.now(timezone.utc).isoformat(),"records":records,"audit":{"candidateUniqueTerms":len(terms),"enriched":len(records),"skipped":skipped,"sourceCounts":source_counts}}
    OUT.write_text("/* Generated CC-CEDICT and FMLD-derived Related Words lexicon; lazy-loaded. */\nwindow.SWIFT_CHINESE_RELATED_LEXICON_U35 = "+json.dumps(payload,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    missing_overrides=sorted(set(CONTEXT_OVERRIDES)-set(records))
    print(json.dumps({"candidateUniqueTerms":len(terms),"enriched":len(records),"skipped":len(skipped),"missingContextualOverrides":missing_overrides,"bytes":OUT.stat().st_size}))
    if len(records)<2000: raise RuntimeError("Enrichment below 2,000-record acceptance floor; do not publish partial output")
if __name__=="__main__":main()
