/* U3.7 Malay Dictionary — derivational word-family detail renderer. */
(() => {
  "use strict";
  let stylePromise=null;
  function ensureStyles(){
    if(stylePromise)return stylePromise;
    stylePromise=new Promise(resolve=>{
      if(document.querySelector('link[data-swift-malay-family="u37"]'))return resolve();
      const link=document.createElement("link");
      link.rel="stylesheet";link.href="data/english-dictionary-detail.css?v=3.6.0-wf10";
      link.dataset.swiftMalayFamily="u37";link.onload=resolve;link.onerror=resolve;
      document.head.appendChild(link);
    });
    return stylePromise;
  }
  function definitionFor(entry,language){
    if(language==="zh")return entry.definitionZh||entry.definition||"";
    if(language==="en")return entry.definitionEn||entry.definition||"";
    return entry.definition||"";
  }
  const LABELS={
    en:{title:"Word Family",base:"Base word",derived:"Derived word",process:"Derivational process"},
    zh:{title:"Word Family · 词族",base:"词根",derived:"派生词",process:"构词方式"},
    ms:{title:"Keluarga Kata",base:"Kata dasar",derived:"Kata terbitan",process:"Proses pembentukan"}
  };
  function relationLabel(relation,language,labels){
    if(language==="ms")return relation;
    const value=String(relation||"").toLocaleLowerCase("ms-MY");
    if(value.includes("kata dasar"))return labels.base;
    if(value.includes("kata adjektif")&&value.includes("kata nama"))return language==="en"?"Adjective / noun":"形容词 / 名词";
    if(value.includes("pelaku"))return language==="en"?"Agent noun":"施事名词";
    if(value.includes("proses"))return language==="en"?"Process noun":"过程名词";
    if(value.includes("alat"))return language==="en"?"Instrument noun":"工具名词";
    if(value.includes("hasil"))return language==="en"?"Result noun":"结果名词";
    if(value.includes("kata kerja"))return language==="en"?"Verb":"动词";
    if(value.includes("kata nama"))return language==="en"?"Noun":"名词";
    if(value.includes("kata adjektif"))return language==="en"?"Adjective":"形容词";
    if(value.includes("kata adverba"))return language==="en"?"Adverb":"副词";
    if(value.includes("kata bilangan"))return language==="en"?"Numeral":"数词";
    if(value.includes("kata bantu"))return language==="en"?"Auxiliary":"助动词";
    if(value.includes("kata sendi"))return language==="en"?"Preposition":"介词";
    if(value.includes("kata hubung"))return language==="en"?"Conjunction":"连词";
    if(value.includes("kata ganti"))return language==="en"?"Pronoun":"代词";
    if(value.includes("kata seru"))return language==="en"?"Interjection":"感叹词";
    return labels.derived;
  }
  function morphemeLabel(morpheme,language){
    if(language==="ms"||!morpheme)return morpheme||"";
    const value=String(morpheme);
    const open=value.indexOf("("),close=value.indexOf(")",open+1);
    const pattern=(open<0?value:value.slice(0,open)).trim();
    const detail=open>=0&&close>open?value.slice(open+1,close).split(";")[0].trim():"";
    return [pattern,detail&&!detail.includes(" ")?detail:""].filter(Boolean).join(" / ");
  }
  async function render({item,entries,translationLanguage="en",onSelectWord}={}){
    if(!item||!Array.isArray(entries))return;
    await ensureStyles();
    const section=document.getElementById("malayWordFamilySection");
    const host=document.getElementById("modalMalayWordFamily");
    if(!section||!host)return;
    const language=LABELS[translationLanguage]?translationLanguage:"en";
    const labels=LABELS[language],data=window.SWIFT_MALAY_WORD_FAMILIES_U37;
    const index=new Map(entries.map(entry=>[String(entry?.word||"").toLocaleLowerCase("ms-MY"),entry]));
    const groups=(data?.families||[]).filter(group=>(group.members||[]).some(member=>member[0].toLocaleLowerCase("ms-MY")===item.word.toLocaleLowerCase("ms-MY")));
    host.replaceChildren();
    if(!groups.length){section.hidden=true;return;}
    section.hidden=false;
    section.querySelector("h3").textContent=labels.title;
    for(const family of groups){
      const group=document.createElement("section");group.className="english-word-family-group";
      const heading=document.createElement("h4");heading.className="english-word-family-heading";
      heading.textContent=language==="ms"?family.title:labels.title+": "+family.id;
      group.appendChild(heading);
      const description=document.createElement("p");description.className="english-word-family-description";
      description.textContent=language==="ms"?family.description:(language==="en"?"Related forms built from the base word "+family.id+".":"由词根“"+family.id+"”构成的相关词形。");
      group.appendChild(description);
      const list=document.createElement("div");list.className="english-word-family-members";
      for(const [word,relation,morpheme] of family.members){
        const entry=index.get(word.toLocaleLowerCase("ms-MY"));if(!entry)continue;
        const button=document.createElement("button");button.type="button";button.className="english-word-family-member";
        const meaning=definitionFor(entry,language);
        button.setAttribute("aria-label",[word,relation,morpheme,meaning].filter(Boolean).join(" — "));
        const name=document.createElement("strong");name.textContent=word;
        const meta=document.createElement("small");meta.className="english-word-family-relation";
        meta.textContent=[relationLabel(relation,language,labels),morpheme?labels.process+": "+morphemeLabel(morpheme,language):""].filter(Boolean).join(" · ");
        const definition=document.createElement("span");definition.className="english-word-family-meaning";definition.textContent=meaning;
        button.append(name,meta,definition);
        button.addEventListener("click",()=>onSelectWord?.(entry));
        list.appendChild(button);
      }
      group.appendChild(list);host.appendChild(group);
    }
    if(!host.childElementCount)section.hidden=true;
  }
  window.SwiftMalayDictionaryDetail=Object.freeze({render});
})();
