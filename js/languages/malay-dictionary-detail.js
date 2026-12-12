/* U3.7 Malay Dictionary — derivational word-family detail renderer. */
(() => {
  "use strict";
  let stylePromise=null;
  function ensureStyles(){
    if(stylePromise)return stylePromise;
    stylePromise=new Promise(resolve=>{
      if(document.querySelector('link[data-swift-malay-family="u37"]'))return resolve();
      const link=document.createElement("link");
      link.rel="stylesheet";link.href="data/malay-dictionary-detail.css?v=3.7.0-wf1";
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
      const group=document.createElement("section");group.className="malay-word-family-group";
      const heading=document.createElement("h4");heading.className="malay-word-family-heading";heading.textContent=family.title;group.appendChild(heading);
      const description=document.createElement("p");description.className="malay-word-family-description";description.textContent=family.description;group.appendChild(description);
      const list=document.createElement("div");list.className="malay-word-family-members";
      for(const [word,relation,morpheme] of family.members){
        const entry=index.get(word.toLocaleLowerCase("ms-MY"));if(!entry)continue;
        const button=document.createElement("button");button.type="button";button.className="malay-word-family-member";
        const meaning=definitionFor(entry,language);
        button.setAttribute("aria-label",[word,relation,morpheme,meaning].filter(Boolean).join(" — "));
        const name=document.createElement("strong");name.textContent=word;
        const meta=document.createElement("small");meta.className="malay-word-family-relation";
        meta.textContent=[relation,morpheme?labels.process+": "+morpheme:""].filter(Boolean).join(" · ");
        const definition=document.createElement("span");definition.className="malay-word-family-meaning";definition.textContent=meaning;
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
