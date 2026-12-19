/* SwiftDictionary Update 2.5.0 — Flashcards UI and Flash Recall runtime. */
(() => {
  "use strict";
  const root = document.getElementById("flashcardsPage");
  if (!root) return;
  const $ = (selector, scope=null) => {
    if(scope)return scope.querySelector(selector);
    const app=document.getElementById("flashcardsApp");
    if(selector==="#flashcardsApp")return app;
    return app?.querySelector(selector)||root.querySelector(selector);
  };
  const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
  const adapterFor = code => window.SWIFT_LANGUAGE_ADAPTERS?.get(code) || null;
  const isChineseLanguage = code => adapterFor(code)?.gridMode === "single-han";
  let overlayRoot=document.getElementById("flashOverlayRoot");
  if(!overlayRoot){overlayRoot=document.createElement("div");overlayRoot.id="flashOverlayRoot";}
  overlayRoot.classList.add("flash-overlay-root");
  document.body.appendChild(overlayRoot);
  const FLASH_MODAL_FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  let activeFlashModal = null;
  let flashModalReturnFocus = null;
  function findActiveFlashModal(){
    if(!overlayRoot || overlayRoot.hidden)return null;
    return [...overlayRoot.querySelectorAll('[role="dialog"][aria-modal="true"],[role="alertdialog"][aria-modal="true"]')]
      .find(dialog=>dialog.getClientRects().length>0)||null;
  }
  function syncFlashModalFocus(){
    const next=findActiveFlashModal();
    if(next===activeFlashModal)return;
    if(next){
      if(!activeFlashModal)flashModalReturnFocus=document.activeElement;
      activeFlashModal=next;
      const first=[...next.querySelectorAll(FLASH_MODAL_FOCUSABLE)].find(node=>node.getClientRects().length>0);
      if(first)first.focus({preventScroll:true});
      else{next.setAttribute("tabindex","-1");next.focus({preventScroll:true});}
      return;
    }
    if(activeFlashModal){
      activeFlashModal=null;
      const target=flashModalReturnFocus;
      flashModalReturnFocus=null;
      if(target?.isConnected&&!target.closest("[hidden]"))target.focus({preventScroll:true});
    }
  }
  const flashModalObserver=new MutationObserver(syncFlashModalFocus);
  flashModalObserver.observe(overlayRoot,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
  document.addEventListener("keydown",event=>{
    const dialog=activeFlashModal;
    if(!dialog?.isConnected)return;
    if(event.key==="Escape"){
      const close=dialog.querySelector('[data-action="close-overlay"],[data-action="close-review"],[data-action="close-result"]');
      if(close){event.preventDefault();close.click();}
      return;
    }
    if(event.key!=="Tab")return;
    const nodes=[...dialog.querySelectorAll(FLASH_MODAL_FOCUSABLE)].filter(node=>!node.disabled&&node.getClientRects().length>0);
    if(!nodes.length){event.preventDefault();dialog.focus({preventScroll:true});return;}
    const first=nodes[0],last=nodes[nodes.length-1];
    if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus();}
  },true);
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  // Mode-specific start windows and minimum caps. Both windows reduce by 0.2s per completed round.
  const REDUCTION_STEP = 0.2;
  // Keep the five-second answer feedback fully visible, then run a separate two-second transition.
  const ROUND_FEEDBACK_MS = 5000;
  const ROUND_TRANSITION_MS = 2000;
  const ROUND_TRANSITION_IN_MS = 240;
  const ROUND_TRANSITION_OUT_MS = 460;
    const timing = {
    word:{beginner:{memory:5,answer:12,memoryFloor:3,answerFloor:9},intermediate:{memory:5,answer:10,memoryFloor:2,answerFloor:7},advanced:{memory:3,answer:9,memoryFloor:1,answerFloor:5}},
    translation:{beginner:{memory:6,answer:5,memoryFloor:4,answerFloor:3},intermediate:{memory:5,answer:4,memoryFloor:3,answerFloor:3},advanced:{memory:4,answer:4,memoryFloor:2,answerFloor:3}},
    definition:{beginner:{memory:6,answer:5,memoryFloor:4,answerFloor:3},intermediate:{memory:5,answer:4,memoryFloor:3,answerFloor:3},advanced:{memory:4,answer:4,memoryFloor:2,answerFloor:3}},
    sentence:{beginner:{memory:7,answer:10,memoryFloor:5,answerFloor:7},intermediate:{memory:6,answer:8,memoryFloor:4,answerFloor:6},advanced:{memory:5,answer:6,memoryFloor:3,answerFloor:3}},
    mixed:{beginner:{memory:8,answer:12,memoryFloor:6,answerFloor:9},intermediate:{memory:7,answer:10,memoryFloor:5,answerFloor:7},advanced:{memory:6,answer:8,memoryFloor:4,answerFloor:5}}
  };
  const timingFor=(mode,difficulty)=>timing[mode]?.[difficulty]||timing.word[difficulty];
  // Original English multiword expressions extend the phrase-recall pool
  // without duplicating dictionary headwords or changing dictionary search.
  const curatedEnglishPhrases = [
    {word:"make a decision",definition:"to choose what you will do after thinking about the options",definitionZh:"经过考虑后作出选择；作出决定。",examples:["We need to make a decision before Friday."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"take responsibility",definition:"to accept that you are accountable for an action or its result",definitionZh:"承担责任；对行为或结果负责。",examples:["Everyone should take responsibility for their own work."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"pay attention",definition:"to listen, watch or think carefully about something",definitionZh:"认真听、看或思考；集中注意力。",examples:["Please pay attention to the final instruction."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"keep in touch",definition:"to continue communicating with someone",definitionZh:"继续与某人保持联系。",examples:["We still keep in touch after graduation."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"run out of",definition:"to have none of something left",definitionZh:"某物用完；不再剩有某物。",examples:["We have run out of printer paper."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"look forward to",definition:"to feel pleased and excited about something that is going to happen",definitionZh:"期待某事；盼望某事发生。",examples:["I look forward to meeting the new team."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"put off",definition:"to delay doing something until a later time",definitionZh:"推迟；延后进行某事。",examples:["They decided to put off the meeting until Monday."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"carry out",definition:"to do and complete a task, plan or instruction",definitionZh:"执行并完成任务、计划或指示。",examples:["The researchers will carry out another test."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"deal with",definition:"to take action to handle a problem, task or situation",definitionZh:"处理问题、任务或情况。",examples:["She knows how to deal with difficult questions."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"come up with",definition:"to think of or suggest an idea, plan or answer",definitionZh:"想出或提出一个想法、计划或答案。",examples:["Can you come up with a better title?"],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"break the ice",definition:"to make people feel more relaxed when they first meet",definitionZh:"打破初次见面时的拘谨；缓和气氛。",examples:["A quick introduction helped break the ice."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"on the same page",definition:"having the same understanding or agreement about something",definitionZh:"对某事有相同的理解或共识。",examples:["Let's check that we are on the same page before we begin."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"once in a while",definition:"sometimes, but not very often",definitionZh:"偶尔；有时，但并不频繁。",examples:["We eat out once in a while."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"by the way",definition:"used to introduce an additional or less connected point",definitionZh:"顺便说；用于引出补充或关联较弱的话题。",examples:["By the way, have you seen my notebook?"],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"as a result",definition:"used to show that something happens because of what came before",definitionZh:"因此；结果是；用于说明前因后果。",examples:["The road was closed; as a result, we arrived late."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"set a goal",definition:"to decide on something specific that you want to achieve",definitionZh:"设定目标；确定想要实现的具体成果。",examples:["She set a goal to read one English article each day."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"make an effort",definition:"to try hard to do something or achieve a result",definitionZh:"努力；尽力做某事或取得成果。",examples:["If you make an effort to practise, your confidence will grow."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"take into account",definition:"to consider a fact or situation when making a decision",definitionZh:"把某个事实或情况考虑在内。",examples:["We must take the travel time into account when planning the visit."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"in the long run",definition:"over a long period of time, especially when considering the final result",definitionZh:"从长远来看；经过较长时间后。",examples:["Learning a little every day helps in the long run."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"in charge of",definition:"responsible for controlling or organising something",definitionZh:"负责管理或组织某事。",examples:["Mina is in charge of the new project."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"come to an agreement",definition:"to reach a decision or arrangement that everyone involved accepts",definitionZh:"达成协议；取得各方都接受的共识。",examples:["After a long discussion, the two teams came to an agreement."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"raise awareness",definition:"to help more people understand an issue or become concerned about it",definitionZh:"提高公众对某个问题的认识或关注。",examples:["The campaign aims to raise awareness of ocean pollution."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"reach a conclusion",definition:"to decide what is likely to be true after considering information",definitionZh:"经过考虑信息后得出结论。",examples:["The researchers reached a conclusion after reviewing the results."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"take place",definition:"to happen, especially as part of a planned event",definitionZh:"发生；举行，尤指有计划的活动。",examples:["The final presentation will take place on Friday."],course:"en",part:"phrase",cardKind:"phrases"},
    {word:"keep track of",definition:"to continue checking or recording the progress or position of something",definitionZh:"持续记录或掌握某事物的进展或情况。",examples:["Keep track of the new words you learn each week."],course:"en",part:"phrase",cardKind:"phrases"}
  ];
  window.SWIFT_CURATED_ENGLISH_FLASHCARD_PHRASES = curatedEnglishPhrases;
  const state = {
    ready:false,loading:false,starting:false,finishing:false,ending:false,duration:60,roundRecorded:false,usedQuestionKeys:new Set(),reviewSession:null,data:{collections:[],cards:[],mastery:[],history:[]},
    collectionId:"all",cardSet:"all",mode:"word",difficulty:"beginner",game:null,gameTimer:null,phaseTimer:null,reviewMode:"word",reviewSelected:null,reviewListLimit:40,lastResult:null,historyPage:0,
    phase:"idle",round:null,roundIndex:0,results:[],memory:5,answer:12,phaseEnds:0,roundTransitionDeadline:null,roundTransitionAnimation:null,roundTransitionTimer:null,roundTransitionCancel:null,feedbackStartedAt:0,
    selectedWord:null,notice:"",saving:false,weakOnly:false,weakKeys:new Set(),allowanceToastDay:null,
  };
  let malayGlossLookupCache=null;
  // Weak Memory can contain many rows. Build each language's dictionary
  // lookup once and reuse it while rendering/selecting review details instead
  // of rebuilding and translating the full dictionary for every row.
  const reviewWordIndexCache=new Map();
  // Translation support is also indexed once. The old per-card Object.entries
  // and Array.some scans made the first Weak Memory open quadratic on large
  // English/Chinese dictionaries.
  const flashcardSupportLookupCache=new Map();
  const flashcardCorrectionSetCache=new Map();
  // Cache immutable candidate pools for the active session; only shuffled cursors
  // and the used-question set change between rounds.
  let roundPoolCache=null;
  function flashcardSupportLookup(language){
    if(!flashcardSupportLookupCache.has(language)){
      const source=window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.[language]||{};
      flashcardSupportLookupCache.set(language,new Map(Object.entries(source).map(([key,value])=>[key.toLocaleLowerCase("en"),value])));
    }
    return flashcardSupportLookupCache.get(language);
  }
  function flashcardCorrectionSet(language){
    if(!flashcardCorrectionSetCache.has(language)){
      const source=window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS?.flashcards?.[language]||[];
      flashcardCorrectionSetCache.set(language,new Set(source.map(key=>String(key).toLocaleLowerCase("en"))));
    }
    return flashcardCorrectionSetCache.get(language);
  }
  function reviewWordIndex(language){
    const bank=window.SWIFT_CHINESE_FLASHCARDS||{};
    const englishSource=window.englishWords||(typeof englishWords!=="undefined"?englishWords:[]);
    const sourceRefs=language==="zh"?[bank.characters,bank.vocabulary,bank.phrases]
      :language==="ms"?[window.SWIFT_MALAY_DICTIONARY]
      :language==="en"?[englishSource,curatedEnglishPhrases]:[];
    const sourceLengths=sourceRefs.map(source=>Array.isArray(source)?source.length:0);
    const cached=reviewWordIndexCache.get(language);
    if(cached&&cached.sourceRefs.length===sourceRefs.length&&sourceRefs.every((source,index)=>source===cached.sourceRefs[index])&&sourceLengths.every((length,index)=>length===cached.sourceLengths[index]))return cached.index;
    const index=new Map();
    // Index original source records instead of cloning the full dictionary into
    // translated game-card objects. Only the selected record is normalised.
    const add=(items,cardKind=null)=>{
      for(const item of items||[]){
        if(!item?.word)continue;
        const key=String(item.word).trim().toLocaleLowerCase("en");
        if(key&&!index.has(key))index.set(key,cardKind?{item,cardKind}:item);
      }
    };
    if(language==="zh"){
      add(bank.characters,"characters");
      add(bank.vocabulary,"vocabulary");
      add(bank.phrases,"phrases");
    }else if(language==="ms"){
      add((window.SWIFT_MALAY_DICTIONARY||[]).filter(item=>item?.definition));
    }else if(language==="en"){
      add(englishSource||[]);
      const seen=new Set(index.keys());
      add((curatedEnglishPhrases||[]).filter(item=>!seen.has(String(item.word||"").trim().toLocaleLowerCase("en"))));
    }
    reviewWordIndexCache.set(language,{sourceRefs,sourceLengths,index});
    return index;
  }
  function warmWeakMemoryReviewIndex(language=course){
    // Build one compact identity index per idle slice. Avoid a single large
    // clone/enrichment pass over every course, which can stall mobile browsers.
    const languages=new Set([language,course]);
    for(const item of state.data.review_items||[]){
      const match=String(item.card_key||"").match(/^dict:([a-z]{2,3}):/);
      languages.add(match?match[1]:(String(item.card_key||"").startsWith("dict:")?"en":null));
    }
    languages.delete(null);
    const queue=[...languages];
    const warmNext=()=>{
      const code=queue.shift();
      if(code){
        try{reviewWordIndex(code);}catch(error){console.warn("Weak Memory review index could not be preloaded:",error);}
      }
      if(!queue.length)return;
      if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(warmNext,{timeout:1200});
      else window.setTimeout(warmNext,24);
    };
    if(typeof window.requestIdleCallback==="function")window.requestIdleCallback(warmNext,{timeout:500});
    else window.setTimeout(warmNext,24);
  }
  function malayGlossLookup(){
    if(malayGlossLookupCache)return malayGlossLookupCache;
    const map=new Map();
    for(const entry of window.SWIFT_MALAY_DICTIONARY||[]){
      if(!entry?.word)continue;
      const glosses=[entry.definitionEn,...(entry.senses||[]).map(s=>s.definitionEn)].filter(Boolean);
      for(const gloss of glosses){
        const parts=String(gloss).toLowerCase().split(/[;,/]|\s+or\s+|\s+and\s+/);
        for(const part of parts){
          const phrase=part.trim().replace(/^(to|be|the|a|an)\s+/,"").replace(/[.!?]+$/,"");
          if(phrase.length>=2&&phrase.length<=48&&!map.has(phrase))map.set(phrase,entry.word);
        }
      }
    }
    malayGlossLookupCache=map;
    return map;
  }
  function dictionaryDerivedMalaySupport(word,language){
    const manual=window.SWIFT_DICTIONARY_MS_MANUAL_OVERRIDES?.en||{};
    const direct=manual[String(word.word||"").trim().toLowerCase()];
    if(language==="en"&&(Array.isArray(direct)&&direct[0]||typeof direct==="string"))return Array.isArray(direct)?direct[0]:direct;
    const flashcardSupport=window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.[language]?.[String(word.word||"").trim()];
    if(flashcardSupport?.definitionMs)return flashcardSupport.definitionMs;
    // Prefer the complete validated Dictionary corpus over the smaller curated
    // Flashcard gloss set. It covers every English and Chinese dictionary entry.
    const generatedPack=window.SWIFT_DICTIONARY_MS_TRANSLATIONS?.languages?.[language]||{};
    const generatedEntry=generatedPack[String(word.word||"").trim()]||generatedPack[String(word.word||"").trim().toLowerCase()];
    const generatedSense=generatedEntry?.senses?.find(sense=>sense.definitionMs)?.definitionMs;
    if(generatedSense)return generatedSense;
    if(generatedEntry?.headwordMs)return generatedEntry.headwordMs;
    const gloss=String(language==="en"?word.word:(word.translationEn||word.definition||"")).toLowerCase();
    const candidates=[gloss,...gloss.split(/[;,/]|\s+or\s+|\s+and\s+/).map(part=>part.trim().replace(/^(to|be|the|a|an)\s+/,"").replace(/[.!?]+$/,""))];
    const lookup=malayGlossLookup();
    for(const candidate of candidates){
      const match=lookup.get(candidate);
      if(match)return match;
    }
    if(Array.isArray(direct)&&direct[0])return direct[0];
    if(typeof direct==="string"&&direct)return direct;
    for(const candidate of candidates){
      const fallback=manual[candidate];
      if(Array.isArray(fallback)&&fallback[0])return fallback[0];
      if(typeof fallback==="string"&&fallback)return fallback;
    }
    return "";
  }
  function addMalayFlashcardSupport(items,language,{allowDictionaryFallback=true}={}){
    const support=window.SWIFT_FLASHCARD_MALAY_SUPPORT?.[language]||{};
    const generated=flashcardSupportLookup(language);
    const reviewedExamples=flashcardCorrectionSet(language);
    return items.map(word=>{
      const wordKey=String(word.word||"").trim();
      const normalisedWordKey=wordKey.toLocaleLowerCase("en");
      const row=generated.get(normalisedWordKey)||{};
      const exampleMsReviewed=reviewedExamples.has(normalisedWordKey);
      const examples=exampleMsReviewed&&row.exampleEn
        ? [row.exampleEn]
        : (Array.isArray(word.examples)&&word.examples.length?word.examples:(row.exampleEn?[row.exampleEn]:[]));
      return {...word,
        definitionMs:word.definitionMs||support[word.word]||row.definitionMs||(allowDictionaryFallback?dictionaryDerivedMalaySupport(word,language):""),
        exampleMs:row.exampleMs||word.exampleMs||"",
        examples,
        exampleMsReviewed
      };
    });
  }
  function words(language=state.game?.learningLanguage||course){
    const adapter=adapterFor(language);
    if(!adapter)throw new Error("No language adapter is registered for Flashcards: "+language);
    if(isChineseLanguage(language)){
      const bank=window.SWIFT_CHINESE_FLASHCARDS||{};
      const map=(items,kind)=>(items||[]).map(w=>({...w,course:"zh",cardKind:kind,definition:w.translationEn||"",definitionZh:w.definitionCueZh||w.definitionZh||"",examples:(w.sentenceExampleZh||w.exampleZh)?[w.sentenceExampleZh||w.exampleZh]:[],phonetic:w.pinyin||""}));
      return addMalayFlashcardSupport([...map(bank.characters,"characters"),...map(bank.vocabulary,"vocabulary"),...map(bank.phrases,"phrases")].filter(w=>w.word),"zh");
    }
    if(language==="ms"){
      return (window.SWIFT_MALAY_DICTIONARY||[])
        .filter(w=>w&&w.word&&w.definition)
        .map(w=>({...w,course:"ms",cardKind:String(w.part||"").toLowerCase().includes("frasa")?"phrases":"vocabulary",
          definition:w.definition,definitionEn:w.definitionEn||"",definitionZh:w.definitionZh||"",
          examples:Array.isArray(w.examples)?w.examples:[],translationEn:w.definitionEn||"",translationZh:w.definitionZh||""}));
    }
    if(language!=="en")throw new Error("Flashcard content is not available for language: "+language);
    const dictionary=(window.englishWords || (typeof englishWords!=="undefined"?englishWords:[])).filter(w=>w&&w.course==="en"&&w.word&&w.definition);
    const existing=new Set(dictionary.map(w=>String(w.word).trim().toLowerCase()));
    return addMalayFlashcardSupport([...dictionary,...curatedEnglishPhrases.filter(w=>!existing.has(w.word.toLowerCase()))],"en");
  }
  function selectedCollection(){return state.data.collections.find(c=>c.id===state.collectionId);}
  function cardsForCollection(){
    const cards=state.data.cards||[];
    return state.collectionId==="all"?cards:cards.filter(c=>c.collection_id===state.collectionId);
  }
  function masteryMap(){return new Map((state.data.mastery||[]).map(m=>[m.card_key,m]));}
  function cardKey(card){if(card._custom)return "custom:"+card._custom.id;if(card.card_type==="custom")return "custom:"+card.id;const language=card.course||state.game?.learningLanguage||course;return language==="zh"?"dict:zh:"+String(card.dictionary_word||card.word||"").toLowerCase():language==="en"?"dict:"+String(card.dictionary_word||card.word||"").toLowerCase():"dict:"+language+":"+String(card.dictionary_word||card.word||"").toLowerCase();}
  function questionKey(card){return String(card.word||card.dictionary_word||card.front_text||"").normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase();}
  function collectionName(id){return state.data.collections.find(c=>c.id===id)?.name||"Collection";}
  function uiText(en,zh){const language=state.game?.translationLanguage||state.reviewSession?.translation_language_code||translationLanguage;return language==="ja"?(window.SwiftUILocalization?.translateCopy(en)||en):language==="zh"?zh:en;}
  function modeLabel(mode){return ({word:uiText("Word Recall","单词回忆"),definition:uiText("Definition Recall","释义回忆"),translation:uiText("Translation Recall","翻译回忆"),mixed:uiText("Mixed Recall","混合回忆"),sentence:uiText("Sentence Recall","句子回忆")})[mode]||mode;}
  function modeDescription(mode){return ({word:uiText("Recall the word, meaning or pronunciation from the cue shown in each round.","根据每轮显示的提示回忆单词、释义或发音。"),definition:uiText("Identify the matching word from its meaning or description.","根据释义或描述找出对应词语。"),translation:uiText("Recall the equivalent in your selected translation language.","回忆所选翻译语言中的对应表达。"),mixed:uiText("Switch between word, meaning and sentence-based recall prompts.","交替练习单词、释义和句子回忆。"),sentence:uiText("Choose the correct word to complete the sentence in context.","结合句子语境选择正确的词语完成句子。")})[mode]||"";}
  function difficultyLabel(level){return ({beginner:uiText("Beginner","初级"),intermediate:uiText("Intermediate","中级"),advanced:uiText("Advanced","高级")})[level]||level;}
  function learningCourseLabel(code){return ({en:uiText("English course","英语课程"),zh:uiText("Simplified Chinese course","简体中文课程"),ms:uiText("Malay course","马来语课程"),ja:"日本語コース"})[code]||uiText("Unknown course","未知课程");}
  function cleanEnglishGloss(value){
    let text=String(value||"");
    text=text.replace(/;?\s*CL\s*:[^;]*/gi,"");
    text=text.replace(/\([^)]*\p{Script=Han}[^)]*\)/gu,"");
    text=text.replace(/\[[^\]]*\p{Script=Han}[^\]]*\]/gu,"");
    text=text.split(/\s*;\s*/).filter(part=>part.trim()&&!/\p{Script=Han}/u.test(part)).join("; ");
    return text.replace(/\(\s*\)/g,"").replace(/\[\s*\]/g,"").replace(/\s{2,}/g," ").replace(/\s+([,;:.])/g,"$1").replace(/[,;:.]\s*$/,"").trim();
  }
    function translationFor(word){
    const language=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
    const learning=word.course||state.game?.learningLanguage||course;
    const customSupport=word._flashCard?.translation_language_code===language?word._flashCard.translation_text:"";
    if(learning==="ms"){
      if(language==="ja")return word.definitionJa||word.translationJa||word.headwordTranslations?.ja||customSupport||"";
      if(language==="en")return word.definitionEn||word.translationEn||"";
      if(language==="zh")return word.definitionZh||word.translationZh||"";
      return word.definition||"";
    }
    if(learning==="zh"){
      if(language==="ja")return word.definitionJa||word.translationJa||word.headwordTranslations?.ja||customSupport||"";
      if(language==="ms")return word.definitionMs||word.translationMs||customSupport||"";
      if(language==="zh")return word.translationZh||word.definition||customSupport||"";
      return cleanEnglishGloss(word.translationEn||word.definition||"");
    }
    if(language==="ja")return word.definitionJa||word.translationJa||word.headwordTranslations?.ja||customSupport||"";
    if(language==="ms")return word.definitionMs||word.translationMs||word.headwordMs||customSupport||"";
    if(language==="zh")return customSupport||word.definitionZh||"";
    return word.definition||"";
  }
  function weakMemoryDescription(word){
    const translated=String(translationFor(word)||"").trim();if(translated)return translated;
    const learning=word.course||course||"en";
    const candidates=learning==="zh"?[word.definitionCueZh,word.definitionZh,word.definition,word.translationEn,word.translationMs,word._custom?.back_text,word.back_text]:learning==="ms"?[word.definition,word.definitionEn,word.definitionZh,word.translationEn,word.translationZh,word._custom?.back_text,word.back_text]:[word.definition,word.definitionEn,word.translationEn,word.definitionMs,word.translationMs,word.definitionZh,word._custom?.back_text,word.back_text];
    return candidates.map(value=>String(value||"").trim()).find(Boolean)||uiText("No description is available for this card yet.","此卡片暂时没有可用的释义。");
  }
  function dictionaryCard(word){
    return {card_type:"dictionary",dictionary_word:word.word,front_text:word.word,back_text:word.definition,
      example_text:(word.examples||[])[0]||"",translation_text:translationFor(word),position:0};
  }
  function style(){
    if(document.getElementById("flashcardsStyles-p20"))return;
    const node=document.createElement("style");node.id="flashcardsStyles-p20";
    node.textContent=`
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-home{display:grid;gap:20px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-section{border:1px solid var(--border);background:var(--panel);border-radius:16px;padding:20px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-section h2{margin:0 0 6px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-muted{color:var(--muted);font-size:.9rem}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:16px 0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode,:is(#flashcardsPage,.games-flashcards-dialog) .flash-collection{border:1px solid var(--border);border-radius:12px;background:var(--panel-hover);color:var(--text);padding:13px;text-align:left}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[aria-pressed=true],:is(#flashcardsPage,.games-flashcards-dialog) .flash-collection[aria-pressed=true]{border-color:var(--accent);background:var(--accent-bg)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-controls select,:is(#flashcardsPage,.games-flashcards-dialog) .flash-form input,:is(#flashcardsPage,.games-flashcards-dialog) .flash-form textarea{background:#11151d;color:var(--text);border:1px solid var(--border);border-radius:9px;padding:10px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-primary{border:1px solid #718ac7;background:#34446b;color:white;border-radius:10px;padding:11px 17px;font-weight:700}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-secondary{border:1px solid var(--border);background:var(--panel-hover);color:var(--text);border-radius:10px;padding:9px 13px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-collection-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:9px;margin-top:12px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-collection small{display:block;color:var(--muted);margin-top:4px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-card-list{display:grid;gap:8px;margin-top:14px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-card-row{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:11px 13px;border:1px solid var(--border);border-radius:11px;background:var(--panel-hover)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-card-row strong{display:block}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-card-row small{color:var(--muted)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-form{display:grid;gap:10px;margin-top:14px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-form label{display:grid;gap:5px;color:var(--muted);font-size:.88rem}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game{max-width:760px;margin:0 auto;border:1px solid var(--border);border-radius:20px;background:linear-gradient(145deg,#1d2a42,#19212f 65%,#171b24);padding:clamp(18px,4vw,30px);text-align:center}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-top{display:flex;justify-content:space-between;gap:10px;color:#dce6ff;font-variant-numeric:tabular-nums}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress{height:8px;background:#101722;border-radius:99px;overflow:hidden;margin:15px 0 24px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress span{display:block;height:100%;background:#9eb9ff;transition:width .2s linear}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory{min-height:190px;display:grid;place-items:center;padding:25px;border:1px solid #52658f;border-radius:16px;background:#dce8ff;color:#1b2945;font-size:clamp(1.5rem,4vw,2.5rem);font-weight:750;line-height:1.3;overflow-wrap:anywhere}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory small{display:block;font-size:.8rem;font-weight:650;opacity:.7}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option{min-height:64px;border:1px solid #53617b;border-radius:12px;background:#25334d;color:#f5f7ff;padding:12px;font-weight:650}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option:hover{background:#314466}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option:disabled{opacity:.6}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-status{min-height:28px;color:#dce6ff;margin:12px 0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:15px 0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-stat{background:var(--panel-hover);border:1px solid var(--border);border-radius:12px;padding:12px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-stat strong{display:block;font-size:1.5rem;color:var(--accent)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-search-results{max-height:220px;overflow:auto;display:grid;gap:6px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-search-results button{display:flex;justify-content:space-between;gap:12px;text-align:left;border:1px solid var(--border);background:var(--panel-hover);color:var(--text);padding:10px;border-radius:9px}
      @media(max-width:700px){:is(#flashcardsPage,.games-flashcards-dialog) .flash-mode-grid{grid-template-columns:repeat(2,minmax(0,1fr))}:is(#flashcardsPage,.games-flashcards-dialog) .flash-options{grid-template-columns:1fr}:is(#flashcardsPage,.games-flashcards-dialog) .flash-card-row{align-items:flex-start;flex-direction:column}}
    `;

    node.textContent += `
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner{border:1px solid #344a68;border-radius:22px;padding:30px;background:radial-gradient(circle at 88% 15%,#7096bd55,transparent 25%),linear-gradient(120deg,#15263b,#203c58 60%,#1b2941);box-shadow:0 16px 30px #0004}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner h2{font-size:2.2rem;margin:0 0 8px;color:#f4f8ff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner p{margin:0;color:#c4d4ea}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-section{border-radius:18px;box-shadow:0 8px 22px #0002}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-home > .flash-section:not(.learning-auth-card){padding:clamp(18px,2.4vw,28px);border:1px solid #394a63;border-radius:21px;background:linear-gradient(145deg,#1b2535,#19212f);box-shadow:0 8px 22px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode{display:flex;align-items:center;gap:12px;min-height:88px;border:0;border-radius:17px;color:#fff;padding:15px;text-align:left;font-weight:750;box-shadow:0 7px 0 #0005,0 12px 20px #0003;transition:transform .16s}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode:hover{transform:translateY(-2px)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode .flash-mode-icon{font-size:1.5rem;background:#ffffff25;padding:10px;border-radius:12px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode small{display:block;color:#ffffffd9;font-weight:500;margin-top:4px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=word]{background:#4b91b9;box-shadow:0 7px 0 #28516b,0 12px 20px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=definition]{background:#2865b2;box-shadow:0 7px 0 #173d70,0 12px 20px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=translation]{background:#bd762e;box-shadow:0 7px 0 #79491e,0 12px 20px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=mixed]{background:#b33f91;box-shadow:0 7px 0 #70275a,0 12px 20px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=sentence]{background:#7650b8;box-shadow:0 7px 0 #493176,0 12px 20px #0003}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-pill{display:inline-flex;border-radius:99px;padding:8px 13px;border:1px solid var(--border);background:var(--panel-hover)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-primary{border-radius:999px;padding:11px 22px;box-shadow:0 4px 0 #26385e}
      .flash-overlay-root .flash-modal-backdrop{position:fixed;inset:0;z-index:10050;background:#050910bb;backdrop-filter:blur(7px);display:grid;place-items:center;padding:16px}
      .flash-overlay-root .flash-modal{width:min(540px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#1b202b;border:1px solid #3a4558;border-radius:22px;padding:22px;box-shadow:0 24px 70px #0009}
      .flash-overlay-root .flash-game-review-modal{width:min(900px,100%)}
      .flash-overlay-root .flash-review-card{margin:14px 0;padding:14px;border:1px solid #3a4558;border-radius:14px;background:#141b27}
      .flash-overlay-root .flash-review-card-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#cbd7ec}
      .flash-overlay-root .flash-review-card h3{margin:10px 0 4px;font-size:1.35rem}
      .flash-overlay-root .flash-review-card ol{display:grid;gap:7px;padding-left:24px}
      .flash-overlay-root .flash-review-card li{padding:7px 9px;border-radius:8px;background:#202a39}
      .flash-overlay-root .flash-review-card li.is-correct{outline:1px solid #64b98a;background:#173529}
      .flash-overlay-root .flash-review-card li.is-wrong{outline:1px solid #d77b7b;background:#3b2026}
      .flash-overlay-root .flash-modal select{width:100%;background:#101722;color:#f5f7ff;border:1px solid #414d61;border-radius:12px;padding:11px}
      .flash-overlay-root .flash-modal label{display:grid;gap:7px;margin:14px 0;color:#c8d0df}
      .flash-overlay-root .flash-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}
      .flash-overlay-root .flash-modal-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin:0 0 12px}
      .flash-overlay-root .flash-modal-heading h2{margin:0}
      .flash-overlay-root .flash-modal-close-top{flex:0 0 auto;display:grid;place-items:center;width:38px;height:38px;border:1px solid #56647a;border-radius:50%;background:#263246;color:#f5f7ff;font-size:1.4rem;line-height:1;cursor:pointer}
      .flash-overlay-root .flash-history-pagination{display:flex;justify-content:flex-end;gap:9px;margin-top:12px}
      .flash-overlay-root .flash-history-pagination button{border:1px solid #53617b;border-radius:999px;padding:8px 14px;background:#25334d;color:#f5f7ff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game{width:min(900px,100%);max-width:900px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-gauge-row{display:flex;align-items:center;gap:12px;margin:16px 0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge{height:14px;background:#30394a;border-radius:99px;overflow:hidden;margin:0;display:flex;flex:1;min-width:0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-phase-action{flex:0 0 auto;min-width:112px;min-height:40px;border:1px solid #91b4f5;border-radius:999px;padding:8px 15px;background:linear-gradient(145deg,#4f70ad,#304c80);color:#fff;font-weight:800;box-shadow:0 3px 0 #182d51,0 6px 12px #0004}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-phase-action[hidden]{display:none!important}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-phase-action:focus-visible{outline:3px solid #d5e3ff;outline-offset:3px}
      @media(max-width:420px){:is(#flashcardsPage,.games-flashcards-dialog) .flash-gauge-row{gap:8px}:is(#flashcardsPage,.games-flashcards-dialog) .flash-phase-action{min-width:92px;padding:8px 10px;font-size:.88rem}}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge span{height:100%;transition:width .08s linear}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge .memory{background:linear-gradient(90deg,#ffe27b,#f5c344)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge .answer{background:linear-gradient(90deg,#ffae55,#f17b36)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory{min-height:174px;background:linear-gradient(145deg,#d8efff,#a9d8f5);color:#17344b;border:1px solid #83b9df;border-radius:18px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory.is-blurred{filter:blur(7px);opacity:.65}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory-overlay{position:relative;margin-top:-106px;min-height:88px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.25rem;text-shadow:0 2px 9px #101827;pointer-events:none;z-index:2}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option{min-height:68px;border-radius:15px;box-shadow:0 4px 0 #182438}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option.is-hidden{background:#080c14;color:transparent;border-color:#080c14;box-shadow:0 4px 0 #030509}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option.is-correct{background:#246e4b;border-color:#57c28b;color:#fff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option.is-wrong{background:#873c45;border-color:#e27c84;color:#fff}
      .flash-overlay-root .flash-review-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
      .flash-overlay-root .flash-review-tab{border:1px solid #3c4960;border-radius:99px;padding:8px 14px;background:#202a3a;color:#e6edfb}
      .flash-overlay-root .flash-review-tab[aria-selected=true]{background:#344e77}
      .flash-overlay-root .flash-review-layout{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .flash-overlay-root .flash-review-list button{width:100%;text-align:left;margin:5px 0;padding:11px;border-radius:10px;background:#242e40;border:1px solid #3c4a60;color:#eef3ff}
      .flash-overlay-root .flash-review-item{display:grid;grid-template-columns:minmax(0,1fr) 40px;align-items:stretch;gap:7px;margin:5px 0}
      .flash-overlay-root .flash-review-item .flash-review-entry{min-width:0;margin:0}
      .flash-overlay-root .flash-review-item .flash-review-dismiss{display:grid;place-items:center;width:40px;min-height:40px;margin:0;padding:0;border-radius:10px;background:#2c3545;border:1px solid #52617a;color:#dce5f3;font-size:1.2rem;font-weight:800}
      .flash-overlay-root .flash-review-item .flash-review-dismiss:hover{background:#63353d;border-color:#a65c66;color:#fff}
      .flash-overlay-root .flash-review-item .flash-review-dismiss:focus-visible{outline:2px solid #f3b4bb;outline-offset:2px}
      .flash-overlay-root .flash-review-dismiss-notice{margin:8px 0;padding:9px 12px;border:1px solid #4d8069;border-radius:10px;background:#173529;color:#c8f0d8;font-size:.84rem}
      .flash-overlay-root .flash-review-detail{background:#202a3a;border:1px solid #3b4a62;border-radius:14px;padding:16px;animation:flashSlideIn .22s ease-out}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner{position:relative;padding-right:30px;display:flex;align-items:center;justify-content:space-between;gap:18px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner-copy{flex:1;min-width:0}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner .learning-help-button{position:static;top:auto;right:auto;margin:0;flex:0 0 auto}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-recall-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-duration-controls{display:flex;align-items:center;gap:8px;flex:0 0 auto}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-duration-label{font-size:.82rem;color:var(--muted);font-weight:750;margin-right:2px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-duration-pill{border:1px solid #536789;border-radius:999px;padding:8px 16px;background:linear-gradient(145deg,#202d43,#172235);color:#dce8ff;font-weight:800;box-shadow:0 3px 0 #080e19,0 6px 12px #0003;transition:transform .15s,filter .15s}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-duration-pill:hover{transform:translateY(-1px);filter:brightness(1.15)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-duration-pill[aria-pressed=true]{background:linear-gradient(145deg,#526fa8,#314b79);border-color:#a9c4f5;color:#fff;box-shadow:0 3px 0 #17243c,0 7px 14px #0005}
      .flash-overlay-root .flash-modal{background:linear-gradient(155deg,#202a3b,#171d29 68%);border:1px solid #52617a;border-radius:24px;padding:26px;box-shadow:0 28px 90px #000b,inset 0 1px 0 #ffffff12}
      .flash-overlay-root .flash-modal h2{margin:0 0 10px;font-size:1.45rem;letter-spacing:-.02em;color:#f5f8ff}
      .flash-overlay-root .flash-modal .flash-muted{line-height:1.55;color:#b9c6da}
      .flash-overlay-root .flash-modal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;margin:18px 0}
      .flash-overlay-root .flash-modal-grid label{margin:0;font-size:.88rem;font-weight:750;color:#dbe5f5}
      .flash-overlay-root .flash-modal select{appearance:none;min-height:46px;padding:11px 40px 11px 13px;border:1px solid #566987;border-radius:12px;background-color:#111a2a;background-image:linear-gradient(45deg,transparent 50%,#cbd9f2 50%),linear-gradient(135deg,#cbd9f2 50%,transparent 50%),linear-gradient(145deg,#172236,#101722);background-position:calc(100% - 17px) 19px,calc(100% - 11px) 19px,0 0;background-size:6px 6px,6px 6px,100% 100%;background-repeat:no-repeat;color:#fff;font-weight:650;box-shadow:inset 0 1px 2px #0006;cursor:pointer}
      .flash-overlay-root .flash-modal select:focus-visible{outline:3px solid #9dbbff;outline-offset:2px;border-color:#c5d8ff}
      .flash-overlay-root .flash-modal-actions button{min-height:44px;padding:10px 20px;font-weight:800;transition:transform .15s,filter .15s,box-shadow .15s}
      .flash-overlay-root .flash-modal-actions button:hover{transform:translateY(-1px);filter:brightness(1.12)}
      .flash-overlay-root .flash-modal-actions .flash-primary{border:1px solid #91b4f5;background:linear-gradient(145deg,#4f70ad,#304c80);color:#fff;border-radius:999px;box-shadow:0 4px 0 #182d51,0 8px 16px #0005}
      .flash-overlay-root .flash-modal-actions .flash-secondary{border:1px solid #56647a;background:linear-gradient(145deg,#2c3749,#202a39);color:#e6edf8;border-radius:999px;box-shadow:0 4px 0 #111925,0 8px 16px #0004}
      .flash-overlay-root .flash-close-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid #61718b;border-radius:999px;background:linear-gradient(145deg,#2b374a,#1c2635);color:#edf3ff;padding:10px 19px;font-weight:800;box-shadow:0 4px 0 #101925,0 8px 16px #0004}
      .flash-overlay-root .flash-close-button span{font-size:1.15rem;line-height:.8}
      .flash-overlay-root .flash-result-modal{width:min(620px,100%);text-align:center;padding:28px}
      .flash-overlay-root .flash-result-modal .flash-accuracy-hero{display:grid;justify-items:center;gap:3px;margin:20px auto 22px;padding:18px 14px;width:min(260px,100%);border:1px solid #617da7;border-radius:18px;background:linear-gradient(145deg,#304b70,#1d2d45);box-shadow:inset 0 1px 0 #ffffff18}
      .flash-overlay-root .flash-result-modal .flash-accuracy-hero strong{font-size:clamp(2.8rem,8vw,4rem);line-height:1;font-weight:900;letter-spacing:-.04em;color:#fff;font-variant-numeric:tabular-nums}
      .flash-overlay-root .flash-result-modal .flash-accuracy-hero span{font-size:1rem;font-weight:800;color:#dce8ff;letter-spacing:.02em}
      .flash-overlay-root .flash-result-modal .flash-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 18px}
      .flash-overlay-root .flash-result-modal .flash-stat{display:grid;align-content:center;gap:7px;min-height:92px;padding:16px 12px;background:linear-gradient(145deg,#26364e,#1b2738);border:1px solid #465a78;border-radius:15px}
      .flash-overlay-root .flash-result-modal .flash-stat strong{font-size:1.9rem;line-height:1.1;color:#fff}
      .flash-overlay-root .flash-result-modal .flash-stat span{font-size:.95rem;color:#cbd8eb}
      .flash-overlay-root .flash-result-modal .flash-modal-actions{justify-content:center}
      .flash-overlay-root .flash-review-modal .flash-modal-actions{justify-content:flex-end}
      @media(max-width:560px){.flash-overlay-root .flash-modal-grid{grid-template-columns:1fr}:is(#flashcardsPage,.games-flashcards-dialog) .flash-banner{padding-right:18px}.flash-overlay-root .flash-result-modal .flash-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.flash-overlay-root .flash-result-modal .flash-stat{min-height:82px;padding:13px 9px}}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-translation-hint{margin:10px auto 18px;padding:9px 14px;max-width:780px;border-radius:10px;background:#263b55;color:#c9ddf5;text-align:center;font-size:.95rem}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-translation-hint span{font-weight:800;color:#fff;margin-right:5px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner .learning-help-button{position:static;align-self:center;margin:0;flex:0 0 auto}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-clock{display:inline-flex;align-items:center;justify-content:center;min-width:76px;padding:8px 15px;border-radius:12px;background:#2459a6;color:#fff;font-size:1.25rem;font-weight:850;line-height:1.1;box-shadow:0 5px 0 #14366b,0 8px 16px #0005;font-variant-numeric:tabular-nums}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-clock.is-warning{background:#d97706;box-shadow:0 5px 0 #92400e,0 8px 16px #0005}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-clock.is-danger{background:#c83232;box-shadow:0 5px 0 #7f1d1d,0 8px 16px #0005}
      .flash-times-up-backdrop{position:fixed;inset:0;z-index:11000;display:grid;place-items:center;background:#05091077;backdrop-filter:blur(9px) brightness(.55);animation:flashTimeBackdrop .25s ease-out}
      .flash-times-up-text{font-size:clamp(2.8rem,9vw,6rem);font-weight:950;letter-spacing:.04em;color:#fff;text-shadow:0 6px 0 #8b1f1f,0 12px 34px #000b;animation:flashTimeUp .6s cubic-bezier(.2,.9,.25,1.2) both}
      @keyframes flashTimeBackdrop{from{opacity:0}to{opacity:1}}
      @keyframes flashTimeUp{0%{opacity:0;transform:scale(.45) translateY(25px)}65%{opacity:1;transform:scale(1.12) translateY(-4px)}100%{opacity:1;transform:scale(1) translateY(0)}}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory-overlay[hidden]{display:none!important}
      .flash-overlay-root .flash-review-modal{width:min(1000px,100%);height:min(700px,calc(100dvh - 32px));min-height:min(540px,calc(100dvh - 32px));display:flex;flex-direction:column}
      .flash-overlay-root .flash-review-modal .flash-review-tabs{flex-shrink:0}
      .flash-overlay-root .flash-review-modal .flash-review-layout{flex:1;min-height:0;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
      .flash-overlay-root .flash-review-modal .flash-review-list,.flash-overlay-root .flash-review-modal #flashReviewDetail{min-height:0;overflow:auto}
      .flash-overlay-root .flash-review-modal .flash-review-tab{border:0;border-radius:12px;color:#fff;font-weight:750;box-shadow:0 4px 0 #0005,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[data-value=word]{background:#4b91b9;box-shadow:0 4px 0 #28516b,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[data-value=definition]{background:#2865b2;box-shadow:0 4px 0 #173d70,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[data-value=mixed]{background:#b33f91;box-shadow:0 4px 0 #70275a,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[data-value=sentence]{background:#7650b8;box-shadow:0 4px 0 #493176,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[data-value=translation]{background:#bd762e;box-shadow:0 4px 0 #79491e,0 7px 12px #0003}
      .flash-overlay-root .flash-review-modal .flash-review-tab[aria-selected=true]{filter:brightness(1.18);transform:translateY(-1px)}
      @media(max-width:650px){.flash-overlay-root .flash-review-modal{min-height:min(620px,calc(100dvh - 32px));height:calc(100dvh - 32px)}.flash-overlay-root .flash-review-modal .flash-review-layout{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) minmax(0,1fr)}}
      @keyframes flashSlideIn{from{transform:translateX(-18px);opacity:0}to{transform:translateX(0);opacity:1}}
      @media(max-width:650px){:is(#flashcardsPage,.games-flashcards-dialog) .flash-mode-grid{gap:8px}:is(#flashcardsPage,.games-flashcards-dialog) .flash-mode{padding:10px;min-height:78px}:is(#flashcardsPage,.games-flashcards-dialog) .flash-options{gap:8px}:is(#flashcardsPage,.games-flashcards-dialog) .flash-option{font-size:.9rem;padding:9px 6px}.flash-overlay-root .flash-review-layout{grid-template-columns:1fr}}
    `;
    node.textContent += `
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner h2{font-size:clamp(1.8rem,3vw,2.15rem);line-height:1.18;letter-spacing:-.025em}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-banner p{font-size:.96rem;line-height:1.55}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game{max-width:980px;width:min(980px,100%);margin:0 auto;border:1px solid #d78ac0;border-radius:24px;background:radial-gradient(circle at 92% 0,#f472b620,transparent 35%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d);padding:clamp(18px,4vw,32px);text-align:center;box-shadow:0 20px 50px #7c3aed2e,inset 0 1px #ffffff14;color:#fbf7ff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;text-align:left;margin-bottom:22px;padding-bottom:17px;border-bottom:1px solid #d78ac055}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-page-heading h2{margin:0 0 5px;font-size:clamp(1.75rem,3vw,2.1rem);line-height:1.18;letter-spacing:-.025em;color:#fff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-page-heading p{margin:0;color:#e6cfe8;font-size:.96rem}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-kicker{font-size:.75rem!important;font-weight:850;letter-spacing:.14em;color:#f9a8d4!important;margin-bottom:6px!important}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-language-pair{font-size:.82rem;color:#f3d7ef;border:1px solid #9d5c9e;border-radius:999px;padding:8px 12px;background:#281b39}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-top{display:flex;justify-content:space-between;gap:10px;color:#fce7f3;font-variant-numeric:tabular-nums}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-pill{border-color:#bd78b5;background:linear-gradient(120deg,#4b2b57,#302044);color:#ffe4f2}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress{background:#1a1228}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress span{background:linear-gradient(90deg,#f9a8d4,#a78bfa)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory{min-height:190px;background:linear-gradient(145deg,#ffe4f2,#e9d5ff);color:#352044;border:1px solid #f0abfc;border-radius:18px;box-shadow:0 10px 24px #12091f55;font-size:clamp(1.5rem,4vw,2.5rem);font-weight:800}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory.is-blurred{filter:blur(7px);opacity:.65}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge{background:#21142f}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge .memory{background:linear-gradient(90deg,#f9a8d4,#ec4899)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-gauge .answer{background:linear-gradient(90deg,#c4b5fd,#8b5cf6)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-phase-action{border:1px solid #f9a8d4;background:linear-gradient(115deg,#c02680,#7c3aed);color:#fff;box-shadow:0 4px 0 #4c1d75,0 8px 18px #0005}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-options{gap:12px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option{border:1px solid #9c6ab2;border-radius:15px;background:linear-gradient(130deg,#50305f,#332448);color:#fff;box-shadow:0 4px 0 #1d1230;transition:transform .18s,border-color .18s,filter .18s,box-shadow .18s}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option:hover:not(:disabled){transform:translateY(-2px);border-color:#f9a8d4;filter:brightness(1.12);box-shadow:0 7px 0 #1d1230,0 10px 18px #0004}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option:focus-visible{outline:3px solid #f9a8d4;outline-offset:3px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option.is-correct{background:linear-gradient(130deg,#176449,#14543f);border-color:#86efac}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option.is-wrong{background:linear-gradient(130deg,#8b315c,#5b263e);border-color:#fda4af}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-stats .flash-stat{background:linear-gradient(145deg,#39234f,#241a38);border-color:#8451a6}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-stats .flash-stat strong{color:#f9a8d4}
      .flash-overlay-root .flash-modal{background:radial-gradient(circle at 95% 0,#e879f928,transparent 38%),linear-gradient(145deg,#352044,#1d2038 72%,#19162d);border:1px solid #e9a8ed;border-radius:24px;color:#fbf7ff;box-shadow:0 28px 90px #000b,inset 0 1px #ffffff16}
      .flash-overlay-root .flash-modal h2{color:#fff;font-size:1.55rem;letter-spacing:-.025em}
      .flash-overlay-root .flash-modal-kicker{margin:0 0 5px;color:#f9a8d4;font-size:.72rem;font-weight:900;letter-spacing:.14em}
      .flash-overlay-root .flash-modal-description{margin:0 0 12px;color:#ead7f0;line-height:1.55}
      .flash-overlay-root .flash-setup-mode-title{margin:14px 0 4px;color:#f9a8d4;font-size:1.12rem}
      .flash-overlay-root .flash-modal .flash-muted{color:#ddc9e7;line-height:1.55}
      .flash-overlay-root .flash-modal select{background:#241832;color:#fff;border:1px solid #a66ab5}
      .flash-overlay-root .flash-modal label{color:#f2dff1}
      .flash-overlay-root .flash-modal-close-top{border:1px solid #e9a8ed;background:linear-gradient(145deg,#49284e,#2b1c3d);color:#fff}
      .flash-overlay-root .flash-modal-actions button,.flash-overlay-root .flash-modal button.flash-primary{border-color:#e9a8ed;background:linear-gradient(115deg,#c02680,#7c3aed);color:#fff;box-shadow:0 4px 0 #4c1d75,0 8px 18px #0004}
      .flash-overlay-root .flash-modal button.flash-secondary,.flash-overlay-root .flash-modal button.flash-close-button{border:1px solid #a66ab5;background:linear-gradient(145deg,#3b294d,#261b39);color:#fce7f3}
      .flash-overlay-root .flash-review-tabs .flash-review-tab{border:1px solid #9865a8;background:linear-gradient(145deg,#39234f,#251a38);color:#fce7f3}
      .flash-overlay-root .flash-review-tabs .flash-review-tab[aria-selected=true]{border-color:#f9a8d4;background:linear-gradient(115deg,#9d3b80,#5b348d);color:#fff;box-shadow:0 0 0 2px #f9a8d426}
      .flash-overlay-root .flash-review-list button{background:linear-gradient(145deg,#39234f,#251a38);border:1px solid #79518f;color:#fce7f3}
      .flash-overlay-root .flash-review-list .flash-review-entry[aria-pressed=true]{border-color:#f9a8d4;background:linear-gradient(115deg,#71365f,#4b3478);box-shadow:0 0 0 2px #f9a8d42b}
      .flash-overlay-root .flash-review-item .flash-review-dismiss{background:linear-gradient(145deg,#40264d,#291c3d);border-color:#9865a8;color:#fce7f3}
      .flash-overlay-root .flash-review-item .flash-review-dismiss:hover{background:linear-gradient(145deg,#71365f,#4b3478);border-color:#f9a8d4}
      .flash-overlay-root .flash-review-detail{background:radial-gradient(circle at 90% 0,#f472b61c,transparent 40%),linear-gradient(145deg,#39234f,#241a38);border:1px solid #c084fc;border-radius:16px;color:#fff;box-shadow:inset 0 1px #ffffff13}
      .flash-overlay-root .flash-review-detail h3{color:#f9a8d4}
      .flash-overlay-root .flash-review-detail p{color:#f2dff1;line-height:1.6}
      .flash-overlay-root .flash-review-card{background:linear-gradient(145deg,#39234f,#241a38);border-color:#9865a8;color:#fff}
      .flash-overlay-root .flash-review-card li{background:#2d1e40;color:#fce7f3}
      .flash-overlay-root .flash-review-card li.is-correct{background:#174c3c;outline-color:#86efac}
      .flash-overlay-root .flash-review-card li.is-wrong{background:#5b263e;outline-color:#fda4af}
      .flash-overlay-root .flash-review-dismiss-notice{background:#183e34;border-color:#58c994;color:#d1fae5}
      .flash-overlay-root .flash-review-modal .flash-modal-heading{align-items:flex-start}
      .flash-overlay-root .flash-review-modal .flash-modal-description{max-width:620px}
      @media(max-width:650px){:is(#flashcardsPage,.games-flashcards-dialog) .flash-game-page-heading{align-items:flex-start}.flash-overlay-root .flash-modal-heading{gap:10px}}
`;
    node.textContent += `
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game{background:radial-gradient(circle at 92% 0,#f472b626,transparent 38%),linear-gradient(145deg,#39234f,#211a37 72%,#19162d);border:1px solid #ed9ad0;box-shadow:0 20px 50px #7c3aed38,inset 0 1px #ffffff16;color:#fbf7ff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory{background:radial-gradient(circle at 85% 0,#f9a8d42b,transparent 45%),linear-gradient(145deg,#4b2b60,#2a1c42 68%,#211731);border:1px solid #f0abfc;color:#fff;box-shadow:0 12px 28px #10091d88,inset 0 1px #ffffff18;text-shadow:0 2px 12px #0006}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-memory small{color:#fbcfe8;opacity:1}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-top{color:#fce7f3}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress{background:#1a1228;border:1px solid #6f477f}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-progress span{background:linear-gradient(90deg,#f9a8d4,#c084fc,#8b5cf6)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option{background:linear-gradient(130deg,#50305f,#332448);border-color:#c084fc;color:#fff}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-option:hover:not(:disabled){background:linear-gradient(130deg,#694071,#442d60);border-color:#ffc0e5}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-status{color:#f5d0fe}
      .flash-overlay-root .flash-modal-heading h2,.flash-overlay-root .flash-review-modal h2{display:block!important;visibility:visible!important;color:#fff!important}
      .flash-overlay-root .flash-modal-description{display:block!important;visibility:visible!important;color:#ead7f0!important;line-height:1.55}
      .flash-overlay-root .flash-review-modal #flashReviewDetail{padding:12px;border:1px solid #a66ab5;border-radius:18px;background:radial-gradient(circle at 90% 0,#f472b622,transparent 42%),linear-gradient(145deg,#30203f,#21182f)!important;color:#fff!important;box-shadow:inset 0 1px #ffffff12}
      .flash-overlay-root .flash-review-modal #flashReviewDetail .flash-review-detail{min-height:100%;padding:18px;border:1px solid #e9a8ed!important;border-radius:15px;background:radial-gradient(circle at 90% 0,#f472b626,transparent 42%),linear-gradient(145deg,#482652,#261b3d)!important;color:#fff!important;box-shadow:0 8px 20px #10091d66}
      .flash-overlay-root .flash-review-modal #flashReviewDetail .flash-review-detail h3{color:#ffc0e5!important;font-size:1.3rem}
      .flash-overlay-root .flash-review-modal #flashReviewDetail .flash-review-detail p{color:#fce7f3!important;line-height:1.65}
      .flash-overlay-root .flash-review-modal #flashReviewDetail>.flash-muted{padding:18px;border:1px dashed #a66ab5;border-radius:14px;background:#2b1b3d!important;color:#ead7f0!important}
      .flash-overlay-root .flash-review-modal .flash-review-tab,.flash-overlay-root .flash-review-modal .flash-review-tab[data-value=word],.flash-overlay-root .flash-review-modal .flash-review-tab[data-value=definition],.flash-overlay-root .flash-review-modal .flash-review-tab[data-value=mixed],.flash-overlay-root .flash-review-modal .flash-review-tab[data-value=sentence],.flash-overlay-root .flash-review-modal .flash-review-tab[data-value=translation]{border:1px solid #a66ab5!important;background:linear-gradient(145deg,#40264f,#291c3d)!important;color:#fce7f3!important;box-shadow:0 4px 0 #1b102b,0 8px 14px #0005!important}
      .flash-overlay-root .flash-review-modal .flash-review-tab[aria-selected=true]{border-color:#ffc0e5!important;background:linear-gradient(115deg,#9d3b80,#5b348d)!important;color:#fff!important;box-shadow:0 0 0 2px #f9a8d433,0 5px 0 #1b102b!important}
      .flash-overlay-root .flash-review-modal .flash-review-list .flash-review-entry{border:1px solid #9865a8!important;background:linear-gradient(145deg,#39234f,#251a38)!important;color:#fce7f3!important}
      .flash-overlay-root .flash-review-modal .flash-review-list .flash-review-entry[aria-pressed=true]{border-color:#ffc0e5!important;background:linear-gradient(115deg,#71365f,#4b3478)!important;color:#fff!important}
      .flash-overlay-root .flash-review-modal .flash-review-dismiss{border:1px solid #9865a8!important;background:linear-gradient(145deg,#40264d,#291c3d)!important;color:#fce7f3!important}
      .dashboard-flashcards-active .flash-overlay-root .flash-modal{border-color:#ed9ad0!important;background:radial-gradient(circle at 95% 0,#e879f928,transparent 38%),linear-gradient(145deg,#352044,#1d2038 72%,#19162d)!important;color:#fbf7ff!important}
      @media(max-width:650px){.flash-overlay-root .flash-review-modal #flashReviewDetail{padding:8px}.flash-overlay-root .flash-review-modal #flashReviewDetail .flash-review-detail{padding:14px}}
`;
    node.textContent += `
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game{position:relative;isolation:isolate}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-mode-heading{margin:0 auto 20px;max-width:760px;text-align:center}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-mode-heading h2{margin:0 0 7px;color:#fff;font-size:clamp(1.55rem,3vw,2rem);line-height:1.18}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-game-mode-heading p{margin:0;color:#ead7f0;font-size:.98rem;line-height:1.6}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-transition{position:absolute;inset:0;z-index:8;display:grid;align-content:center;justify-items:center;gap:8px;border-radius:inherit;background:radial-gradient(circle at 50% 42%,#a855a855,transparent 48%),linear-gradient(145deg,#24142fef,#17142df5);backdrop-filter:blur(10px);pointer-events:none}
            :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-transition span{font-size:.78rem;font-weight:900;letter-spacing:.2em;color:#f9a8d4;text-transform:uppercase}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-round-transition strong{font-size:clamp(2rem,6vw,3.5rem);font-weight:950;color:#fff;text-shadow:0 5px 20px #0008}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-leave-button,#flashcardsBackToGames{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin-top:20px;padding:11px 24px;border:1px solid #f0a4d2;border-radius:999px;background:linear-gradient(115deg,#a83279,#6336a5);color:#fff;font-weight:850;box-shadow:0 5px 0 #3b1c58,0 10px 20px #0005;transition:transform .18s,filter .18s,box-shadow .18s}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-leave-button:hover,#flashcardsBackToGames:hover{transform:translateY(-2px);filter:brightness(1.15)}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-leave-button:focus-visible,#flashcardsBackToGames:focus-visible{outline:3px solid #ffc0e5;outline-offset:3px}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-review-description{margin:8px 0 0;color:#fce7f3;line-height:1.65;overflow-wrap:anywhere}
    `;
    node.textContent += `
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-home>.flash-banner{display:none!important}
      #flashcardsBackToGames[hidden]{display:none!important}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-recall-heading>div:first-child{display:none!important}
      :is(#flashcardsPage,.games-flashcards-dialog) .flash-recall-heading{justify-content:flex-end!important}
    `;
    node.textContent += `
      .flash-overlay-root .flash-setup-modal .flash-modal-heading,
      .flash-overlay-root .flash-setup-modal .flash-modal-heading>div,
      .games-flashcards-active .flash-overlay-root .flash-setup-modal .flash-modal-heading,
      .games-flashcards-active .flash-overlay-root .flash-setup-modal .flash-modal-heading>div{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
    `;
    node.textContent += `
      @media(prefers-reduced-motion:reduce){
        .flash-overlay-root *, :is(#flashcardsPage,.games-flashcards-dialog) *, .flash-times-up-backdrop, .flash-times-up-backdrop *{animation-duration:.16s!important;transition-duration:.16s!important;scroll-behavior:auto!important}
      }
    `;
    document.head.appendChild(node);
  }
  function shell(){
    const coming=$(".coming-card");
    if(coming)coming.hidden=true;
    root.querySelector(".learning-page-heading")?.remove();
    let mount=document.getElementById("flashcardsApp");
    if(!mount){mount=document.createElement("div");mount.id="flashcardsApp";root.appendChild(mount);}
    return mount;
  }
  function render(){
    document.body.classList.toggle("flashcards-active-game",!!state.game);
    const mount=shell();style();
    if(!state.game){const adapter=adapterFor(course);const modes=adapter?.flashcardModes||[];if(!modes.includes(state.mode)){if(state.mode==="mixed"&&modes.includes("translation"))state.mode="translation";else if(state.mode==="translation"&&modes.includes("mixed"))state.mode="mixed";else state.mode=modes.includes("mixed")?"mixed":modes[0]||"word";}if(!adapter?.flashcardCardSets?.includes(state.cardSet))state.cardSet="all";}
    if(!currentUser){mount.innerHTML=`<div class="flash-home"><section class="flash-banner"><div class="flash-banner-copy"><h2>${uiText("Flashcards","闪卡")}</h2><p>${uiText("Choose a recall mode and a 60- or 120-second challenge. Memory and answer windows adapt to your difficulty, with a consistent two-second transition between rounds.","选择回忆模式和 60 秒或 120 秒挑战。记忆与答题时间会根据难度调整，每轮之间固定间隔两秒。")}</p></div></section><section class="flash-section learning-auth-card"><h2>${uiText("Sign in to use Flashcards","登录以使用闪卡")}</h2><p class="flash-muted">${uiText("Your learning progress is saved securely to your account.","你的学习进度会安全地保存到帐户中。")}</p><button class="flash-primary learning-auth-button" data-action="signin">${uiText("Sign in","登录")}</button></section></div>`;return;}
    if(state.loading){mount.innerHTML='<section class="flash-section">'+uiText("Loading your Flashcards…","正在加载闪卡…")+'</section>';return;}
    if(state.finishing){mount.innerHTML='<section class="flash-section"><h2>'+uiText("Saving your game","正在保存游戏")+'</h2><p class="flash-muted">'+uiText("Your results are being saved securely.","正在安全地保存你的游戏结果。")+'</p></section>';return;}
    if(state.game){renderGame(mount);return;}
    const allowance=state.data.allowance||{daily_limit:3,used_count:0,remaining:3};
    const weakItems=(state.data.review_items||[]).filter(item=>item.incorrect_count>0);
    const malaySupportCount=translationLanguage==="ms"&&course!=="ms"?words(course).filter(word=>Boolean(word.definitionMs)).length:0;
    mount.innerHTML=`
      <div class="flash-home">
        <section class="flash-banner"><div class="flash-banner-copy"><h2>${uiText("Flashcards","闪卡")}</h2><p>${uiText("Choose a recall mode and a 60- or 120-second challenge. Memory and answer windows adapt to your difficulty, with a consistent two-second transition between rounds.","选择回忆模式和 60 秒或 120 秒挑战。记忆与答题时间会根据难度调整，每轮之间固定间隔两秒。")}</p></div></section>
        ${malaySupportCount?`<p class="flash-muted">Malay support translations are available for ${malaySupportCount} cards in this course. Only translated cards are included in Malay recall games.</p>`:""}
        <section class="flash-section">
          <div class="flash-recall-heading"><div><h2>${uiText("Choose your Flash Recall","选择闪卡回忆模式")}</h2><p class="flash-muted">${uiText("Four ways to strengthen your memory.","通过四种方式强化记忆。")}</p></div><div class="flash-duration-controls" role="group" aria-label="${uiText("Challenge duration","挑战时长")}"><span class="flash-duration-label">${uiText("Duration","时长")}</span><button type="button" class="flash-duration-pill" data-action="set-duration" data-value="60" aria-pressed="${state.duration===60}">60s</button><button type="button" class="flash-duration-pill" data-action="set-duration" data-value="120" aria-pressed="${state.duration===120}">120s</button></div></div>
          <div class="flash-mode-grid">
            ${(isChineseLanguage(course)?[
              ["word","🔤",uiText("Recall the pronunciation","根据汉字回忆拼音")],
              ["definition","📘",uiText("Identify the word from a Chinese description","根据中文描述找出对应词语")],
              ["translation","🌐",uiText("Recall the direct equivalent in your selected language","根据所选语言的直接对应表达回忆中文词语")],
              ["sentence","✍️",uiText("Recall the missing word from a sentence","根据句子语境回忆缺失词语")],
            ]:[
              ["word","🔤",uiText("Recall the meaning of a word","回忆单词的中文释义")],
              ["definition","📘",uiText("Identify the word from its meaning","根据中文释义找出英文单词")],
              ["mixed","🎨",uiText("Word, meaning and sentence prompts","结合单词、释义和句子进行回忆")],
              ["sentence","✍️",uiText("Complete a sentence with the right word","选择正确的单词完成句子")]
            ]).map(([mode,icon,description])=>'<button class="flash-mode" data-action="open-setup" data-mode="'+mode+'"><span class="flash-mode-icon">'+icon+'</span><span>'+modeLabel(mode)+'<small>'+description+'</small></span></button>').join("")}
          </div>
          <p class="flash-muted">${uiText("Daily games: ","每日游戏：")}<strong>${allowance.used_count}</strong>/${allowance.daily_limit} ${uiText("used","已使用")} · <strong>${allowance.remaining}</strong> ${uiText("remaining","剩余")}</p>
        </section>
        <section class="flash-section"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h2>${uiText("Review weak memory","复习薄弱记忆")}</h2><p class="flash-muted">${uiText("Revisit answers you missed in previous games.","重新复习之前答错的内容。")}</p></div><button class="flash-primary" data-action="open-review">${uiText("Review weak memory","复习薄弱记忆")} (${weakItems.length})</button></div></section>
        
        <p id="flashNotice" class="flash-muted" role="status" aria-live="polite">${escapeHtml(state.notice)}</p>
      </div>`;
  }
  function renderCollectionCards(id){
    const cards=state.data.cards.filter(c=>c.collection_id===id).sort((a,b)=>(Number(a.position)||0)-(Number(b.position)||0)||String(a.created_at||"").localeCompare(String(b.created_at||"")));
    return cards.length?'<div class="flash-card-list">'+cards.map((c,index)=>
      '<div class="flash-card-row"><div><strong>'+escapeHtml(c.front_text)+'</strong><small>'+escapeHtml(c.back_text)+'</small></div><div class="flash-controls">'+
      '<button class="flash-secondary" data-action="reorder-up" data-value="'+c.id+'" '+(index===0?"disabled":"")+'>&uarr;</button>'+
      '<button class="flash-secondary" data-action="reorder-down" data-value="'+c.id+'" '+(index===cards.length-1?"disabled":"")+'>&darr;</button>'+
      '<button class="flash-secondary" data-action="edit-card" data-value="'+c.id+'">Edit</button>'+
      '<button class="flash-secondary" data-action="move-card" data-value="'+c.id+'">Move</button>'+
      '<button class="flash-secondary" data-action="remove-card" data-value="'+c.id+'">Remove</button></div></div>'
    ).join("")+'</div>':'<p class="flash-muted">This collection is empty. Add dictionary words or custom cards.</p>';
  }
  function mapCustomCard(c){
    const learning=c.language_code||"en",support=c.translation_text||"",supportLanguage=c.translation_language_code||"";
    return {
      word:c.front_text,definition:c.back_text,
      definitionZh:learning==="zh"?(c.back_text||""):(c.definition_zh||""),
      definitionCueZh:learning==="zh"?(c.back_text||""):(c.definition_zh||""),
      definitionMs:learning!=="ms"&&supportLanguage==="ms"?support:"",
      translationEn:learning==="ms"&&supportLanguage==="en"?support:learning==="en"?(c.back_text||""):"",
      translationZh:learning==="ms"&&supportLanguage==="zh"?support:learning==="zh"?(c.back_text||""):(c.translation_zh||""),
      translationMs:learning!=="ms"&&supportLanguage==="ms"?support:"",
      pinyin:c.pinyin||"",examples:c.example_text?[c.example_text]:[],course:learning,_custom:c
    };
  }
  function gameDeck(){
    let all=words();
    if(isChineseLanguage(course)){
      if(state.cardSet==="characters")all=all.filter(w=>w.cardKind==="characters");
      else if(state.cardSet==="vocabulary")all=all.filter(w=>w.cardKind==="vocabulary");
      else if(state.cardSet==="phrases")all=all.filter(w=>w.cardKind==="phrases");
    }else if(course==="ms"){
      if(state.cardSet==="common")all=all.filter(w=>(w.categories||[]).some(c=>/kehidupan harian|kata fungsi|ungkapan|sapaan/i.test(String(c))));
      else if(["nouns","verbs","adjectives"].includes(state.cardSet)){
        const part=state.cardSet==="nouns"?/kata nama/i:state.cardSet==="verbs"?/kata kerja/i:/kata adjektif/i;
        all=all.filter(w=>part.test(String(w.part||"")));
      }else if(state.cardSet==="phrases")all=all.filter(w=>String(w.word).trim().includes(" "));
    }else{
      const common=new Set("a an the and or but if because as at by for from in into of on to with about after again all also always am are be been before between big can come could day do down each even every find first get give go good great had has have he her here him his how i if in is it just know like little long look make man many may me more most my new no not now number of old on one only other our out over people place same see she so some take than that the their them then there these they thing think this time up us use very want was way we well were what when where which who will with work would year you your".split(" "));
      if(state.cardSet==="common")all=all.filter(w=>common.has(String(w.word).toLowerCase()));
      else if(["nouns","verbs","adjectives","adverbs"].includes(state.cardSet)){
        const wanted=state.cardSet.slice(0,-1),getPos=w=>String(w.part||w.partOfSpeech||w.pos||w.type||"").toLowerCase();
        all=all.filter(w=>getPos(w).includes(wanted));
      }else if(state.cardSet==="phrases")all=all.filter(w=>String(w.word).trim().includes(" "));
      else if(state.cardSet==="terms")all=all.filter(w=>/technical vocabulary|scientific|academic|subject-specific/i.test(String(w.breakdown||"")+" "+String(w.tip||"")));
    }
    if(course!=="ms"&&translationLanguage==="ms")all=all.filter(word=>Boolean(translationFor(word)));
    let customCards=state.data.cards.filter(c=>c.card_type==="custom"&&(c.language_code||"en")===course).map(mapCustomCard);
    if(course!=="ms"&&translationLanguage==="ms")customCards=customCards.filter(word=>Boolean(translationFor(word)));
    const allCards=[...all,...customCards];
    if(state.collectionId==="all")return allCards;
    const selected=state.data.cards.filter(c=>c.collection_id===state.collectionId&&(c.language_code||"en")===course);
    const targets=selected.map(c=>{if(c.card_type==="custom")return mapCustomCard(c);const source=words().find(w=>w.word.toLowerCase()===c.dictionary_word.toLowerCase());return source?{...source,word:c.front_text,definition:c.back_text,definitionZh:c.translation_text||source.definitionZh,examples:c.example_text?[c.example_text]:source.examples,dictionary_word:c.dictionary_word,_flashCard:c}:null;}).filter(Boolean);
    const selectedKeys=new Set(targets.map(w=>w._custom?"custom:"+w._custom.id:cardKey(w)));
    const distractors=allCards.filter(w=>!selectedKeys.has(w._custom?"custom:"+w._custom.id:cardKey(w))).map(w=>({...w,_flashDistractor:true}));
    return [...targets,...distractors];
  }
  function blankAllOccurrences(sentence,word,chinese=false){
    const source=String(sentence||""),target=String(word||"");
    if(!source||!target)return source+" _____";
    const blanked=chinese
      ? source.split(target).join("_____")
      : source.replace(new RegExp("\\b"+target.replace(/[.*+?^()|[\]\\{}$]/g,match=>"\\"+match)+"\\b","gi"),"_____");
    const collapsed=blanked.replace(/(?:_____){2,}/g,"_____");
    return collapsed===source?source+" _____":collapsed;
  }
  function buildRoundPools(deck){
    const chinese=(state.game?.learningLanguage||course)==="zh";
    const normalize=v=>String(v||"").normalize("NFKC").replace(/[\s\p{P}\p{S}]+/gu,"").toLocaleLowerCase();
    // cueFor represents the prompt actually shown to the learner. answerFor
    // represents the value selected from the four answer choices. Both must
    // be unique across the eligible pool or a card can have multiple valid
    // interpretations / duplicate correct choices.
    const cueFor=(w,mode)=>{
      if(chinese){
        if(mode==="word")return w.word||"";
        if(mode==="definition")return w.definitionCueZh||w.definitionZh||"";
        if(mode==="translation")return translationFor(w);
        if(mode==="sentence"){const sentence=(w.examples||[])[0]||"";return sentence?blankAllOccurrences(sentence,w.word,true):"";}
      }
      if(mode==="word")return w.word||"";
      if(mode==="definition")return w.definition||"";
      if(mode==="sentence"){const sentence=(w.examples||[])[0]||"";return sentence?blankAllOccurrences(sentence,w.word,false):"";}
      return "";
    };
    const answerFor=(w,mode)=>chinese&&mode==="word"?w.pinyin||"":mode==="word"&&!chinese?translationFor(w):w.word||"";
    const supportsMode=(w,mode)=>{
      if(!chinese){
        const language=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
        if(mode==="sentence"&&language==="ms")return !!(w.exampleMsReviewed&&w.exampleMs&&cueFor(w,mode));
        return true;
      }
      if(mode==="definition"){
        if(Array.isArray(w.availableModes)&&!w.availableModes.includes("definition"))return false;
        const cue=cueFor(w,mode);
        return !!cue&&!normalize(cue).includes(normalize(w.word));
      }
      if(mode==="translation"){
        const language=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
        if(language!=="ms"&&(!Array.isArray(w.translationLanguages)||!w.translationLanguages.includes(language)))return false;
        const cue=translationFor(w);
        if(!cue)return false;
        if(language==="zh"){
          const definition=w.definitionCueZh||w.definitionZh||"";
          return normalize(cue)!==normalize(definition)&&!normalize(cue).includes(normalize(w.word));
        }
        return true;
      }
      if(mode==="sentence"&&(state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en"))==="ms"){
        return !!(w.exampleMsReviewed&&w.exampleMs&&cueFor(w,mode));
      }
      return !Array.isArray(w.availableModes)||w.availableModes.includes(mode);
    };
    const seenCards=new Set(),available=deck.filter(w=>{
      if(!w.word)return false;
      const language=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
      if(language==="ms"){
        const hasSupport=w.card_type==="custom"?!!(w.translation_text||w.back_text):!!translationFor(w);
        if(!hasSupport)return false;
      }
      const key=questionKey(w);
      if(!key||seenCards.has(key))return false;
      seenCards.add(key);
      return true;
    });
    const targets=state.weakOnly?available.filter(w=>!w._flashDistractor&&state.weakKeys.has(cardKey(w))):available.filter(w=>!w._flashDistractor);
    if(!targets.length)throw new Error("There are no cards available for this recall mode.");
    const modes=state.mode==="mixed"?(chinese?["word","definition","translation","sentence"]:["word","definition","sentence"]):[state.mode];
    const pools=modes.map(mode=>{
      const modeCards=available.filter(card=>supportsMode(card,mode));
      const cueCounts=new Map(),answerCounts=new Map(),optionIndex=new Map();
      for(const card of modeCards){
        const cueKey=normalize(cueFor(card,mode));
        const answerKey=normalize(answerFor(card,mode));
        if(cueKey)cueCounts.set(cueKey,(cueCounts.get(cueKey)||0)+1);
        if(answerKey){
          answerCounts.set(answerKey,(answerCounts.get(answerKey)||0)+1);
          if(!optionIndex.has(answerKey))optionIndex.set(answerKey,card);
        }
      }
      const viable=targets.filter(target=>{
        if(!supportsMode(target,mode))return false;
        const cueKey=normalize(cueFor(target,mode));
        const answerKey=normalize(answerFor(target,mode));
        if(!cueKey||cueCounts.get(cueKey)!==1)return false;
        if(!answerKey||answerCounts.get(answerKey)!==1)return false;
        return optionIndex.size-(optionIndex.has(answerKey)?1:0)>=3;
      });
      if(!viable.length)return null;
      for(let i=viable.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [viable[i],viable[j]]=[viable[j],viable[i]];
      }
      const optionEntries=[...optionIndex.entries()];
      const optionPositions=new Map(optionEntries.map(([key],index)=>[key,index]));
      return {mode,candidates:viable,cursor:0,optionEntries,optionPositions};
    }).filter(Boolean);
    if(!pools.length)throw new Error("This card set does not contain four distinct choices for the selected recall mode.");
    return {deck,learningLanguage:state.game?.learningLanguage||course,
      translationLanguage:state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en"),
      mode:state.mode,weakOnly:state.weakOnly,weakKeys:state.weakKeys,pools,chinese,normalize,
      optionValueForMode:mode=>chinese&&mode==="word"?w=>w.pinyin:mode==="word"?w=>translationFor(w):w=>w.word};
  }
  function makeRound(deck){
    const learningLanguage=state.game?.learningLanguage||course;
    const activeTranslation=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
    const cache=roundPoolCache;
    if(!cache||cache.deck!==deck||cache.learningLanguage!==learningLanguage||cache.translationLanguage!==activeTranslation||cache.mode!==state.mode||cache.weakOnly!==state.weakOnly||cache.weakKeys!==state.weakKeys){
      roundPoolCache=buildRoundPools(deck);
    }
    const poolCache=roundPoolCache,{chinese,normalize,cueFor}=poolCache;
    const freshPools=poolCache.pools.filter(pool=>{
      while(pool.cursor<pool.candidates.length&&state.usedQuestionKeys.has(questionKey(pool.candidates[pool.cursor])))pool.cursor++;
      return pool.cursor<pool.candidates.length;
    });
    if(!freshPools.length)return null;
    const chosenPool=freshPools[Math.floor(Math.random()*freshPools.length)];
    const mode=chosenPool.mode,target=chosenPool.candidates[chosenPool.cursor++];
    const optionValue=poolCache.optionValueForMode(mode);
    state.usedQuestionKeys.add(questionKey(target));
    let memory="",prompt="",correct="";
    if(chinese&&mode==="word"){
      memory=target.word;prompt=uiText("Choose the correct Pinyin pronunciation","请选择正确的拼音读音");correct=target.pinyin;
    }else if(chinese&&mode==="definition"){
      memory=target.definitionCueZh||target.definitionZh;prompt=uiText("Which Chinese word matches this description?","哪个中文词语符合这个描述？");correct=target.word;
    }else if(chinese&&mode==="translation"){
      memory=translationFor(target);prompt=(state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en"))==="zh"?uiText("Choose the Chinese word or expression with the closest equivalent meaning","请选择意思相近的中文词语或表达"):uiText("Choose the Chinese expression with this direct English equivalent","请选择与这段英文释义最接近的中文表达");correct=target.word;
    }else if(chinese&&mode==="sentence"){
      const sentence=(target.examples||[])[0];
      memory=blankAllOccurrences(sentence,target.word,chinese);
      prompt=uiText("Which Chinese word completes this sentence?","哪个中文词语最适合填入句子？");correct=target.word;
    }else if(mode==="word"){
      memory=target.word;prompt=uiText("Choose the correct meaning","请选择正确的中文释义");correct=translationFor(target);
    }else if(mode==="definition"){
      memory=target.definition;prompt=uiText("Which word matches this meaning?","哪个英文单词符合这个释义？");correct=target.word;
    }else{
      const sentence=(target.examples||[])[0]||("I want to "+target.word+" today.");
      memory=blankAllOccurrences(sentence,target.word,chinese);
      prompt=uiText("Which word completes the sentence?","哪个单词最适合填入句子？");correct=target.word;
    }
    const targetOptionKey=normalize(optionValue(target));
    const targetPosition=chosenPool.optionPositions.get(targetOptionKey);
    const optionEntries=chosenPool.optionEntries;
    const distractorCount=optionEntries.length-1;
    const selectedIndices=new Set(),distractors=[];
    while(selectedIndices.size<3){
      const pick=Math.floor(Math.random()*distractorCount);
      const index=pick>=targetPosition?pick+1:pick;
      if(selectedIndices.has(index))continue;
      selectedIndices.add(index);
      distractors.push(optionEntries[index][1]);
    }
    const chosen=[target,...distractors];
    for(let i=chosen.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [chosen[i],chosen[j]]=[chosen[j],chosen[i]];
    }
    const options=chosen.map(optionValue),correctIndex=options.findIndex(v=>normalize(v)===normalize(correct));
    if(correctIndex<0)return null;
    const activeTranslationLanguage=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
    const translationHint=mode==="sentence"&&activeTranslationLanguage==="ms"?(target.exampleMs||""):"";
    return {target,mode,memory,prompt,correct,options,optionCards:chosen,correctIndex,translationHint};
  }
  function durationLabel(n){return Number(n.toFixed(1))+"s";}
  function clearTimers(){
    clearTimeout(state.gameTimer);clearTimeout(state.phaseTimer);
    state.gameTimer=null;state.phaseTimer=null;
    roundPoolCache=null;
    state.roundTransitionAnimation?.cancel();state.roundTransitionAnimation=null;
    const cancelRoundTransition=state.roundTransitionCancel;
    state.roundTransitionCancel=null;
    cancelRoundTransition?.();
  }
  function renderGame(mount){
    const duration=state.game.durationSeconds||state.duration||60;
    const elapsed=Math.max(0,duration-(Date.now()-state.game.startedAt)/1000),remain=Math.max(0,duration-elapsed),round=state.round;
    const activeModeLabel=modeLabel(state.mode),activeDifficulty=difficultyLabel(state.difficulty);
    const activeTranslationLanguage=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
    
    const translationHint=round?.mode==="sentence"&&round.translationHint?'<p id="flashTranslationHint" class="flash-translation-hint"><span>'+ (activeTranslationLanguage==="ms"?"Terjemahan Bahasa Melayu:":"中文释义：") +'</span>'+escapeHtml(round.translationHint)+'</p>':"";
    mount.innerHTML=`<section class="flash-game">
      <header class="flash-game-mode-heading"><h2 id="flashGameModeTitle">${activeModeLabel}</h2><p>${escapeHtml(modeDescription(state.mode))}</p></header>
      <div class="flash-game-top"><span class="flash-pill">${activeDifficulty}</span><strong id="flashGameClock" class="flash-game-clock">${Math.ceil(remain)}s</strong></div>
      
      <div class="flash-memory" id="flashMemory">${escapeHtml(round?.memory||uiText("Get ready","准备开始"))}</div>${translationHint}
      <div id="flashMemoryOverlay" class="flash-memory-overlay" ${state.phase==="answer"?"":"hidden"}>${uiText("Pick your answers","请选择答案")}</div>
      <div class="flash-gauge-row"><div class="flash-round-gauge"><span class="memory" id="flashMemoryGauge" style="width:100%"></span><span class="answer" id="flashAnswerGauge" style="width:0%"></span></div><button type="button" id="flashPhaseAction" class="flash-phase-action" data-action="phase-action">${uiText("Answer now","立即作答")}</button></div>
      <p id="flashQuestion" class="flash-game-status">${state.phase==="answer"?escapeHtml(round?.prompt||""):uiText("Memorise the card","请记住卡片内容")}</p>
      <div class="flash-options" id="flashOptions">${(round?.options||["","","",""]).map((o,i)=>`<button class="flash-option ${state.phase==="memory"?"is-hidden":""}" data-action="answer" data-index="${i}" ${state.phase!=="answer"?"disabled":""}>${state.phase==="memory"?uiText("Hidden answer","隐藏答案"):escapeHtml(o)}</button>`).join("")}</div>
      <p id="flashPhaseLabel" class="flash-game-status">${state.phase==="memory"?uiText("Memorise the card","请记住卡片内容"):state.phase==="answer"?uiText("Pick your answers","请选择答案"):uiText("Round feedback","本轮反馈")}</p>
      <div class="flash-stats"><div class="flash-stat"><strong>${state.results.length}</strong><span>${uiText("Attempted","已作答")}</span></div><div class="flash-stat"><strong>${state.results.filter(r=>r.correct).length}</strong><span>${uiText("Correct","正确")}</span></div><div class="flash-stat"><strong>${state.results.filter(r=>!r.correct).length}</strong><span>${uiText("Incorrect","错误")}</span></div></div>
      <button class="flash-secondary flash-leave-button" data-action="leave-game">${uiText("Leave Game","离开游戏")}</button>
    </section>`;
  }
  function tickGame(){
    if(!state.game)return;
    const duration=state.game.durationSeconds||state.duration||60;
    const remain=Math.max(0,duration-(Date.now()-state.game.startedAt)/1000);
    const clock=$("#flashGameClock");
    if(clock){clock.textContent=Math.ceil(remain)+"s";clock.classList.toggle("is-warning",remain<=20&&remain>10);clock.classList.toggle("is-danger",remain<=10);}
    const elapsed=Date.now()-state.phaseStartedAt,ratio=Math.max(0,Math.min(1,1-elapsed/(state.phaseDuration||1)));
    const mg=$("#flashMemoryGauge"),ag=$("#flashAnswerGauge");
    if(mg)mg.style.width=(state.phase==="memory"?ratio*100:0)+"%";
    if(ag)ag.style.width=(state.phase==="answer"?ratio*100:0)+"%";
    if(remain<=0){finishGame();return;}state.gameTimer=setTimeout(tickGame,80);
  }
  function updateTranslationHint(){
    const activeLanguage=state.game?.translationLanguage||(typeof translationLanguage!=="undefined"?translationLanguage:"en");
    const text=state.round?.mode==="sentence"&&activeLanguage==="ms"?String(state.round.translationHint||"").trim():"";
    let hint=$("#flashTranslationHint");
    if(!text){hint?.remove();return;}
    if(!hint){
      const memory=$("#flashMemory");
      if(!memory)return;
      hint=document.createElement("p");
      hint.id="flashTranslationHint";
      hint.className="flash-translation-hint";
      memory.insertAdjacentElement("afterend",hint);
    }
    const label=document.createElement("span");
    label.textContent="Terjemahan Bahasa Melayu:";
    hint.replaceChildren(label,document.createTextNode(text));
  }
  async function playRoundTransition(updateRound){
    const game=document.querySelector(".games-flashcards-dialog .flash-game")||$(".flash-game");
    if(!game){if(state.game&&!state.ending)updateRound();state.roundTransitionDeadline=null;return;}
    const startedAt=performance.now(),deadline=Date.now()+ROUND_TRANSITION_MS;
    state.roundTransitionDeadline=deadline;
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
    const entranceDuration=reduced?160:ROUND_TRANSITION_IN_MS;
    const exitDuration=reduced?160:ROUND_TRANSITION_OUT_MS;
    const holdDuration=Math.max(0,ROUND_TRANSITION_MS-entranceDuration-exitDuration);
    const overlay=document.createElement("div");
    overlay.className="flash-round-transition";
    overlay.dataset.startedAt=String(startedAt);
    overlay.dataset.feedbackStartedAt=String(state.feedbackStartedAt||startedAt);
    overlay.dataset.enterDuration=String(entranceDuration);
    overlay.dataset.holdDuration=String(holdDuration);
    overlay.dataset.exitDuration=String(exitDuration);
    overlay.dataset.phase="entering";
    overlay.dataset.phaseStartedAt=String(startedAt);
    overlay.innerHTML="<span>ROUND "+(state.results.length+1)+"</span><strong>"+uiText("Next round","下一轮")+"</strong>";

    let cancelled=false,completed=false,activePhaseCancel=null;
    const cancel=()=>{
      if(cancelled)return;
      cancelled=true;
      overlay.dataset.cancelledAt=String(performance.now());
      overlay.dataset.cancelledPhase=overlay.dataset.phase||"unknown";
      const cancelPhase=activePhaseCancel;
      activePhaseCancel=null;
      cancelPhase?.();
    };
    state.roundTransitionCancel=cancel;

    // Each awaited phase owns its own timer closure and cancellation callback.
    // No timer handle is shared between phases or with the game/feedback clocks.
    const waitForPhase=duration=>new Promise(resolve=>{
      let settled=false,timerId=null;
      const phase=overlay.dataset.phase||"unknown";
      const finish=success=>{
        if(settled)return;
        settled=true;
        if(timerId!==null){window.clearTimeout(timerId);timerId=null;}
        if(activePhaseCancel===cancelPhase)activePhaseCancel=null;
        overlay.dataset.lastPhaseFinished=phase;
        overlay.dataset.lastPhaseResult=success&&!cancelled?"completed":"cancelled";
        overlay.dataset.lastPhaseFinishedAt=String(performance.now());
        resolve(!!success&&!cancelled);
      };
      const cancelPhase=()=>finish(false);
      activePhaseCancel=cancelPhase;
      if(cancelled){finish(false);return;}
      if(duration<=0){finish(true);return;}
      overlay.dataset.phaseTimerPhase=phase;
      overlay.dataset.phaseTimerDuration=String(duration);
      overlay.dataset.phaseTimerScheduledAt=String(performance.now());
      timerId=window.setTimeout(()=>{
        overlay.dataset.phaseTimerFiredAt=String(performance.now());
        overlay.dataset.phaseTimerFiredPhase=phase;
        finish(true);
      },duration);
      overlay.dataset.phaseTimerId=String(timerId);
    });
    const setTransition=(duration,easing)=>{
      const opacity="opacity "+duration+"ms "+easing;
      overlay.style.transition=reduced?opacity:opacity+", transform "+duration+"ms "+easing+", filter "+duration+"ms "+easing;
      void overlay.offsetWidth;
    };

    let resumeRoundTimer=null;
    try{
      overlay.style.opacity="0";
      if(!reduced){overlay.style.transform="scale(1.035)";overlay.style.filter="blur(7px)";}
      overlay.style.transition="none";
      game.appendChild(overlay);
      void overlay.offsetWidth;
      setTransition(entranceDuration,"cubic-bezier(.16,1,.3,1)");
      overlay.style.opacity="1";
      if(!reduced){overlay.style.transform="scale(1)";overlay.style.filter="blur(0)";}
      if(!await waitForPhase(entranceDuration))return;
      if(!state.game||state.ending)return;

      overlay.style.transition="none";
      overlay.style.opacity="1";
      if(!reduced){overlay.style.transform="scale(1)";overlay.style.filter="blur(0)";}
      overlay.dataset.phase="holding";
      overlay.dataset.holdStartedAt=String(performance.now());
      overlay.dataset.phaseStartedAt=overlay.dataset.holdStartedAt;
      if(!await waitForPhase(holdDuration))return;
      if(!state.game||state.ending)return;

      // Prepare and paint the next question while the opaque transition still
      // covers the game. The memory clock starts only after the exit completes.
      resumeRoundTimer=updateRound({deferTimer:true});
      // Commit the prepared question under the opaque overlay before revealing it.
      if(document.visibilityState!=="hidden"&&typeof window.requestAnimationFrame==="function"){
        await new Promise(resolve=>window.requestAnimationFrame(()=>window.requestAnimationFrame(resolve)));
      }
      overlay.dataset.roundPreparedAt=String(performance.now());
      if(cancelled||!state.game||state.ending)return;

      overlay.dataset.phase="exiting";
      overlay.dataset.exitStartedAt=String(performance.now());
      overlay.dataset.phaseStartedAt=overlay.dataset.exitStartedAt;
      setTransition(exitDuration,"cubic-bezier(.4,0,.8,.4)");
      overlay.style.opacity="0";
      if(!reduced){overlay.style.transform="scale(.96)";overlay.style.filter="blur(0)";}
      if(!await waitForPhase(exitDuration))return;
      completed=true;
      overlay.dataset.completedAt=String(performance.now());
    }finally{
      if(state.roundTransitionCancel===cancel)state.roundTransitionCancel=null;
      cancel();
      overlay.dataset.removedAt=String(performance.now());
      overlay.remove();
      if(state.roundTransitionDeadline===deadline)state.roundTransitionDeadline=null;
    }
    if(completed&&state.game&&!state.ending)resumeRoundTimer?.();
  }
  async function showMemory(){
    if(!state.game||(state.phase!=="idle"&&state.phase!=="feedback"))return;if(Date.now()-state.game.startedAt>=(state.game.durationSeconds||state.duration||60)*1000){finishGame();return;}
    const prepareRound=({deferTimer=false}={})=>{
      try{state.round=makeRound(state.deck);}catch(e){state.notice=e.message;updateTranslationHint();finishGame();return;}
      updateTranslationHint();
      const memory=$("#flashMemory"),label=$("#flashPhaseLabel"),options=$("#flashOptions"),question=$("#flashQuestion"),overlay=$("#flashMemoryOverlay");
      if(!state.round){state.phase="exhausted";state.phaseStartedAt=Date.now();state.phaseDuration=1;const phaseAction=$("#flashPhaseAction");if(phaseAction){phaseAction.hidden=true;phaseAction.disabled=true;}if(memory){memory.classList.remove("is-blurred");memory.textContent=uiText("All unique questions completed","已完成所有不重复题目");}if(overlay)overlay.hidden=true;if(label)label.textContent=uiText("You have completed every unique question in this card set. Your results will appear when the challenge ends.","你已完成此卡片范围内所有不重复题目。挑战结束后将显示成绩。");if(question)question.textContent="";if(options)options.innerHTML="";return;}
      state.roundRecorded=false;state.phase="memory";state.phaseStartedAt=Date.now();state.phaseDuration=state.memory*1000;
      if(memory){memory.classList.remove("is-blurred");memory.textContent=state.round.memory;}if(overlay)overlay.hidden=true;if(label)label.textContent=uiText("Memorise the card","请记住卡片内容");
      const phaseAction=$("#flashPhaseAction");if(phaseAction){phaseAction.hidden=false;phaseAction.disabled=false;phaseAction.textContent=uiText("Answer now","立即作答");}
      if(options)options.innerHTML=state.round.options.map((o,i)=>`<button class="flash-option is-hidden" data-action="answer" data-index="${i}" disabled>${uiText("Hidden answer","隐藏答案")}</button>`).join("");
      if(question)question.textContent=state.round.prompt;
      const resumeMemoryTimer=()=>{
        if(!state.game||state.phase!=="memory")return;
        clearTimeout(state.phaseTimer);
        state.phaseTimer=setTimeout(showAnswers,state.phaseDuration);
      };
      if(deferTimer)return resumeMemoryTimer;
      resumeMemoryTimer();
    };
    if(state.phase==="feedback"){if(state.roundTransitioning)return;state.roundTransitioning=true;try{await playRoundTransition(prepareRound);}finally{state.roundTransitioning=false;}}else prepareRound();
  }
  function showAnswers(){
    if(!state.game||state.phase!=="memory")return;clearTimeout(state.phaseTimer);state.phaseTimer=null;if(Date.now()-state.game.startedAt>=(state.game.durationSeconds||state.duration||60)*1000){finishGame();return;}
    state.phase="answer";state.phaseStartedAt=Date.now();state.phaseDuration=state.answer*1000;
    const memory=$("#flashMemory"),label=$("#flashPhaseLabel"),options=$("#flashOptions"),question=$("#flashQuestion"),overlay=$("#flashMemoryOverlay");
    const phaseAction=$("#flashPhaseAction");if(phaseAction){phaseAction.hidden=true;phaseAction.disabled=true;}
    if(memory)memory.classList.add("is-blurred");if(overlay)overlay.hidden=false;
    if(label)label.textContent=uiText("Pick your answers","请选择答案");if(overlay)overlay.textContent=uiText("Pick your answers","请选择答案");if(question)question.textContent=state.round.prompt;
    if(options)options.innerHTML=state.round.options.map((o,i)=>`<button class="flash-option" data-action="answer" data-index="${i}">${escapeHtml(o)}</button>`).join("");
    state.phaseTimer=setTimeout(()=>recordAnswer(false,true),state.phaseDuration);
  }
  function pushRoundResult(correct,unanswered=false,selectedIndex=null){
    const round=state.round;if(!round)return;
    const selected=Number.isInteger(selectedIndex)?round.options[selectedIndex]:null;
    const optionCards=round.optionCards||[];
    const card=round.target;
    const snapshot={
      recall_mode:round.mode,
      prompt:round.prompt,
      card:{
        word:card.word,pinyin:card.pinyin||"",definition:card.definition||"",
        definition_cue_zh:card.definitionCueZh||card.definitionZh||"",
        translation_en:card.translationEn||card.definition||"",
        translation_zh:card.translationZh||"",translation_ms:card.definitionMs||card.translationMs||"",
        example:card.examples?.[0]||"",course:card.course||state.game?.learningLanguage||course
      },
      options:round.options.map((text,i)=>({text,card_key:optionCards[i]?cardKey(optionCards[i]):"",word:optionCards[i]?.word||""})),
      selected_option_index:Number.isInteger(selectedIndex)?selectedIndex:null,
      correct_option_index:round.correctIndex,
      selected_answer:selected,
      correct_answer:round.correct
    };
    state.results.push({card_key:cardKey(card),mode:state.mode,correct:!!correct,unanswered:!!unanswered,snapshot});
    state.roundRecorded=true;
  }
  function recordAnswer(correct,unanswered=false){
    if(!state.game||state.phase!=="answer")return;clearTimeout(state.phaseTimer);
    pushRoundResult(correct,unanswered,state.selectedAnswerIndex);
    const limits=timingFor(state.mode,state.difficulty);
    state.memory=Math.max(limits.memoryFloor,Number((state.memory-REDUCTION_STEP).toFixed(2)));
    state.answer=Math.max(limits.answerFloor,Number((state.answer-REDUCTION_STEP).toFixed(2)));
        state.phase="feedback";state.phaseStartedAt=Date.now();state.phaseDuration=ROUND_FEEDBACK_MS;state.feedbackStartedAt=performance.now();
    const phaseAction=$("#flashPhaseAction");if(phaseAction){phaseAction.hidden=false;phaseAction.disabled=false;phaseAction.textContent=uiText("Next round","下一轮");}
    const memory=$("#flashMemory"),overlay=$("#flashMemoryOverlay"),label=$("#flashPhaseLabel"),options=$("#flashOptions"),question=$("#flashQuestion");
    if(memory){memory.classList.remove("is-blurred");memory.textContent=state.round.memory;}if(overlay)overlay.hidden=true;
    if(label)label.textContent=unanswered?uiText("Time expired","答题时间已结束"):correct?uiText("Correct!","回答正确！"):uiText("Not quite","再试一次");
    if(question)question.textContent=uiText("Correct answer: ","正确答案：")+state.round.correct;
    if(options)options.innerHTML=state.round.options.map((o,i)=>`<button class="flash-option ${o===state.round.correct?"is-correct":i===state.selectedAnswerIndex?"is-wrong":""}" disabled>${escapeHtml(o)}</button>`).join("");
    const stats=root.querySelectorAll(".flash-stat strong");if(stats.length===3){stats[0].textContent=state.results.length;stats[1].textContent=state.results.filter(r=>r.correct).length;stats[2].textContent=state.results.filter(r=>!r.correct).length;}
    state.selectedAnswerIndex=undefined;state.phaseTimer=setTimeout(showMemory,ROUND_FEEDBACK_MS);
  }
  async function startGame(){
    if(state.starting)return;
    if(currentUser&&Number(state.data?.allowance?.remaining)<=0){await notifyFlashcardAllowanceExhausted();return;}
    state.starting=true;
    const startButton=$("#flashcardsApp [data-action='start-game']");
    if(startButton)startButton.disabled=true;
    window.SwiftDictionaryGames?.showSessionLoading?.("Flashcards");
    try{
      // Resolve queued course/translation preference writes before building the
      // deck. Otherwise a rapid language switch can create a session in the new
      // language while the deck and Malay eligibility checks still use the old
      // in-memory preference values.
      if(typeof preferenceWriteQueue!=="undefined")await preferenceWriteQueue;
      // A course switch may still be downloading its language-specific card
      // bank or Malay support slices. Never build a deck from the previous
      // course's globals while that request is in flight.
      const activeLanguage=window.SWIFT_ACTIVE_COURSE || course || "en";
      const activeTranslation=window.SWIFT_ACTIVE_TRANSLATION || translationLanguage || "en";
      await window.SwiftDictionaryContentLoader?.ensure?.(activeLanguage,"flashcards",activeTranslation);
      const deck=gameDeck();
      if(course!=="ms"&&translationLanguage==="ms"&&!deck.some(word=>translationFor(word)))throw new Error("Malay translations are not available for this Flashcard set yet.");
      if(deck.length<4)throw new Error("Add at least four dictionary words or cards before starting a four-choice game.");
      // Validate the selected mode, translation and every eligible target before
      // creating a server session. Duplicate-heavy answer sets must not leave
      // behind a session that can only fail after the game has started.
      state.deck=deck;
      state.usedQuestionKeys.clear();
      roundPoolCache=null;
      if(!makeRound(deck))throw new Error("This card set has no unused questions available. Choose another card set and try again.");
      state.usedQuestionKeys.clear();
      // Keep the preflight-built immutable pools and rewind their cursors; the
      // server session snapshot will trigger a rebuild only if its language pair differs.
      roundPoolCache?.pools.forEach(pool=>pool.cursor=0);
      state.round=null;state.phase="idle";state.phaseEnds=0;state.ending=false;
      const {data,error}=await supabaseClient.rpc("start_my_flashcard_game",{p_mode:state.mode,p_difficulty:state.difficulty,p_duration_seconds:state.duration});
      if(error)throw error;
      state.game={id:data.session_id,startedAt:Date.now(),learningLanguage:data.learning_language_code||course,translationLanguage:data.translation_language_code||translationLanguage,durationSeconds:Number(data.duration_seconds)||state.duration};
      window.SwiftDictionaryGames?.enterFlashcardsGamePage?.();
      state.results=[];state.roundIndex=0;state.roundTransitionDeadline=null;
      const schedule=timingFor(state.mode,state.difficulty);
      Object.assign(state,{memory:schedule.memory,answer:schedule.answer});
      render();tickGame();showMemory();
    }catch(error){state.deck=null;throw error;}
    finally{state.starting=false;if(startButton?.isConnected)startButton.disabled=false;window.SwiftDictionaryGames?.hideSessionLoading?.();}
  }
  function finishGame(){
    if(!state.game||state.finishing||state.ending)return;
    state.ending=true;clearTimers();
    if(state.round&&!state.roundRecorded){pushRoundResult(false,true,null);}
    overlayRoot.hidden=false;
    overlayRoot.innerHTML='<div class="flash-times-up-backdrop" role="status" aria-live="assertive"><div class="flash-times-up-text">'+uiText("Time's Up!","时间到！")+'</div></div>';
    setTimeout(()=>saveGameResults(),2000);
  }
  async function notifyFlashcardAllowanceExhausted(){
    if(!currentUser||!state.data?.allowance||Number(state.data.allowance.remaining)>0)return;
    let timezone="UTC";
    try{
      const {data,error}=await supabaseClient.from("user_preferences")
        .select("timezone,allowance_timezone,allowance_timezone_until")
        .eq("user_id",currentUser.id).maybeSingle();
      if(!error&&data){
        timezone=data.allowance_timezone&&Date.parse(data.allowance_timezone_until||"")>Date.now()
          ?data.allowance_timezone:(data.timezone||"UTC");
      }
    }catch(_){}
    let day=new Date().toISOString().slice(0,10);
    try{
      const parts=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
      const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
      day=values.year+"-"+values.month+"-"+values.day;
    }catch(_){}
    const key=currentUser.id+":"+day;
    state.allowanceToastDay=key;
    const message=uiText(
      "You have used all of today's Flashcards allowance. It resets at midnight in your allowance timezone.",
      "今日闪卡额度已用完，将在你的额度时区午夜重置。"
    );
    if(typeof window.showSwiftDictionaryToast==="function"){
      window.showSwiftDictionaryToast(message, "warning", 5000);
    }
  }

  async function abandonActiveGame({notice=true}={}){
    if(!state.game||state.finishing)return false;
    const game=state.game;
    clearTimers();
    state.game=null;state.finishing=true;state.ending=false;state.round=null;state.phase="idle";state.roundTransitionDeadline=null;state.notice="";
    state.roundRecorded=false;state.results=[];state.roundIndex=0;state.phaseEnds=0;state.selectedAnswerIndex=undefined;
    render();
    try{
      const {error}=await supabaseClient.rpc("abandon_my_flashcard_game",{p_session_id:game.id});
      if(error)throw error;
      if(notice)state.notice="Game left. No daily allowance was used.";
      return true;
    }finally{
      state.finishing=false;
      await loadData();
    }
  }
  async function saveGameResults(){
    if(!state.game||state.finishing)return;
    const game=state.game;state.game=null;state.finishing=true;render();
    try{
      const {data,error}=await supabaseClient.rpc("complete_my_flashcard_game",{p_session_id:game.id,p_results:state.results});if(error)throw error;
      state.lastResult=data;state.finishing=false;state.ending=true;
      // Result UI is authoritative; never let an optional history refresh keep Time's Up mounted.
      showResultPrompt();
      window.dispatchEvent(new CustomEvent("swift-games-history-updated",{detail:{game:"flashcard",sessionId:game.id}}));
      void loadData().catch(()=>{});
      void notifyFlashcardAllowanceExhausted().catch(()=>{});
    }catch(error){
      state.game=game;state.finishing=false;state.ending=true;overlayRoot.hidden=false;
      overlayRoot.innerHTML='<div class="flash-modal-backdrop"><section class="flash-modal flash-result-modal" role="alertdialog" aria-modal="true" aria-labelledby="flashSaveErrorTitle"><h2 id="flashSaveErrorTitle">'+uiText("Your results could not be saved","无法保存本次结果")+'</h2><p class="flash-muted">'+escapeHtml(error.message||uiText("Please retry saving this game.","请重试保存本次游戏。"))+'</p><div class="flash-modal-actions"><button class="flash-primary" data-action="retry-save-results">'+uiText("Retry saving","重试保存")+'</button><button class="flash-close-button" data-action="close-result">'+uiText("Return to Games","返回游戏")+'</button></div></section></div>';
    }
  }
  function showResultPrompt(){
    const mount=overlayRoot;if(!mount)return;mount.hidden=false;
    const r=state.lastResult||{},attempted=Number(r.words_seen)||state.results.length,correct=Number(r.correct_count)||state.results.filter(x=>x.correct).length,incorrect=Number(r.incorrect_count)||state.results.filter(x=>!x.correct).length,accuracy=attempted?Math.round(correct/attempted*100):0;
    const closeLabel=isGamesContext()?uiText("Return to Games","返回游戏"):uiText("Close","关闭");
    mount.innerHTML=`<div class="flash-modal-backdrop"><section class="flash-modal flash-result-modal" role="dialog" aria-modal="true" aria-labelledby="flashResultTitle"><h2 id="flashResultTitle">${uiText("Your game results","本次游戏结果")}</h2><p class="flash-muted">${uiText("Your "+state.duration+"-second Flash Recall summary.","本次"+state.duration+"秒限时回忆挑战总结。")}</p><div class="flash-accuracy-hero"><strong>${accuracy}%</strong><span>${uiText("Accuracy","正确率")}</span></div><div class="flash-stats"><div class="flash-stat"><strong>${attempted}</strong><span>${uiText("Attempted","已作答")}</span></div><div class="flash-stat"><strong>${correct}</strong><span>${uiText("Correct","正确")}</span></div><div class="flash-stat"><strong>${incorrect}</strong><span>${uiText("Incorrect","错误")}</span></div></div><p class="flash-muted">${uiText("Unanswered: ","未作答：")}${Number(r.unanswered_count)||0}</p><div class="flash-modal-actions"><button class="flash-close-button" data-action="close-result"><span aria-hidden="true">×</span> ${closeLabel}</button></div></section></div>`;
  }
  function openSetupPrompt(mode){
    if(currentUser&&Number(state.data?.allowance?.remaining)<=0){notifyFlashcardAllowanceExhausted();return;}
    const supportedModes=adapterFor(course)?.flashcardModes||[];
    if(!supportedModes.includes(mode))mode=supportedModes.includes("mixed")?"mixed":supportedModes[0]||"word";
    state.mode=mode;const overlay=overlayRoot;if(!overlay)return;
    overlay.hidden=false;
    const chinese=isChineseLanguage(course);
    const excludeVocabulary=chinese&&(
      mode==="definition"||mode==="sentence"||
      ((mode==="translation"||mode==="mixed")&&translationLanguage==="zh")
    );
    const sets=chinese?[
      ["all",uiText(excludeVocabulary?"All eligible cards":"All Chinese cards",excludeVocabulary?"所有符合条件的卡片":"全部中文卡片")],
      ["characters",uiText("Characters","汉字")],
      ...(!excludeVocabulary?[["vocabulary",uiText("Vocabulary","词汇")]]:[]),
      ["phrases",uiText("Useful expressions","常用表达")]
    ]:[
      ["all",uiText("All available words","所有可用单词")],
      ["common",uiText("Common words","常用词")],
      ["nouns",uiText("Nouns","名词")],
      ["verbs",uiText("Verbs","动词")],
      ["adjectives",uiText("Adjectives","形容词")],
      ["adverbs",uiText("Adverbs","副词")],
      ["phrases",uiText("Everyday phrases","日常短语")],
      ["terms",uiText("Subject terms","学科术语")]
    ];
    if(!sets.some(([value])=>value===state.cardSet))state.cardSet="all";
    const modeNote=chinese&&excludeVocabulary
      ?uiText("Multi-character vocabulary cards are not included in this recall mode yet. Choose All eligible cards, Characters or Useful expressions.","多字词汇卡片目前尚未支持此回忆模式。请选择所有符合条件的卡片、汉字或常用表达。")
      :"";
    overlay.innerHTML=`<div class="flash-modal-backdrop"><section class="flash-modal flash-setup-modal" role="dialog" aria-modal="true" aria-labelledby="flashSetupTitle"><header class="flash-modal-heading"><div><h2 id="flashSetupTitle">${modeLabel(mode)}</h2><p class="flash-muted flash-modal-description">${escapeHtml(modeDescription(mode))}</p></div><button type="button" class="flash-modal-close-top" data-action="close-overlay" aria-label="Close">×</button></header><p class="flash-muted">${uiText("Memory and answer windows become shorter after every round, including incorrect answers and timeouts.","每完成一轮后，记忆和答题时间都会缩短，包括答错或超时。")}</p><div class="flash-modal-grid"><label>${uiText("Difficulty","难度")}<select id="flashDifficulty"><option value="beginner">${difficultyLabel("beginner")}</option><option value="intermediate">${difficultyLabel("intermediate")}</option><option value="advanced">${difficultyLabel("advanced")}</option></select></label><label>${uiText("Card set","卡片范围")}<select id="flashGameCollection">${sets.map(([v,l])=>`<option value="${v}" ${state.cardSet===v?"selected":""}>${l}</option>`).join("")}</select></label></div>${modeNote?`<p class="flash-muted">${modeNote}</p>`:""}<p class="flash-muted">${uiText("Beginner starts with longer memory and answer windows. Intermediate and Advanced reduce the time more quickly.","初级提供较长的记忆和答题时间；中级和高级的时间缩短速度更快。")}</p><div class="flash-modal-actions"><button class="flash-secondary" data-action="close-overlay">${uiText("Cancel","取消")}</button><button class="flash-primary" data-action="begin-game">${uiText("Begin","开始")}</button></div></section></div>`;
  }
  function openReviewPrompt(){
    overlayRoot.hidden=false;
    state.reviewMode="word";state.reviewSelected=null;state.reviewListLimit=40;state.reviewNotice="";renderReviewPrompt();
  }
  let reviewCustomCardsReference=null;
  let reviewCustomCardIndexCache=new Map();
  function reviewCustomCardIndex(){
    if(state.data.cards!==reviewCustomCardsReference){
      reviewCustomCardsReference=state.data.cards;
      reviewCustomCardIndexCache=new Map((state.data.cards||[]).map(card=>[cardKey(card),card]));
    }
    return reviewCustomCardIndexCache;
  }
  function resolveWeakReviewCard(key){
    const languageMatch=String(key||"").match(/^dict:([a-z]{2,3}):/);
    if(languageMatch){
      const language=languageMatch[1];
      const record=reviewWordIndex(language).get(String(key).slice(languageMatch[0].length).toLocaleLowerCase("en"));
      if(!record)return null;
      if(language==="zh"){
        const item=record.item;
        return {...item,course:"zh",cardKind:record.cardKind,definition:item.translationEn||"",
          definitionZh:item.definitionCueZh||item.definitionZh||"",
          examples:(item.sentenceExampleZh||item.exampleZh)?[item.sentenceExampleZh||item.exampleZh]:[],
          phonetic:item.pinyin||""};
      }
      if(language==="ms"){
        const item=record;
        return {...item,course:"ms",cardKind:String(item.part||"").toLowerCase().includes("frasa")?"phrases":"vocabulary",
          definition:item.definition,definitionEn:item.definitionEn||"",definitionZh:item.definitionZh||"",
          examples:Array.isArray(item.examples)?item.examples:[],translationEn:item.definitionEn||"",translationZh:item.definitionZh||""};
      }
      return record;
    }
    if(String(key||"").startsWith("dict:")){
      return reviewWordIndex("en").get(String(key).slice(5).toLocaleLowerCase("en"))||null;
    }
    const card=reviewCustomCardIndex().get(key);
    return card?mapCustomCard(card):null;
  }
  let reviewItemsSource=null;
  let reviewItemsByModeCache=new Map();
  function reviewItemsForMode(mode){
    const source=state.data.review_items||[];
    if(source!==reviewItemsSource){
      reviewItemsSource=source;
      reviewItemsByModeCache=new Map();
      for(const item of source){
        if(!reviewItemsByModeCache.has(item.mode))reviewItemsByModeCache.set(item.mode,[]);
        reviewItemsByModeCache.get(item.mode).push(item);
      }
    }
    return reviewItemsByModeCache.get(mode)||[];
  }
  const reviewDetailCache=new Map();
  let reviewDetailRequestToken=0;
  async function renderReviewDetail(){
    const panel=overlayRoot?.querySelector("#flashReviewDetail");
    if(!panel)return;
    const requestToken=++reviewDetailRequestToken;
    const selected=reviewItemsForMode(state.reviewMode).find(item=>item.card_key===state.reviewSelected);
    if(!selected){panel.innerHTML='<p class="flash-muted">'+uiText("Select an answer to review its meaning and example.","选择答案以查看释义和例句。复习不会开始游戏，也不会消耗每日次数。")+'</p>';panel.hidden=false;panel.style.display="block";panel.style.visibility="visible";panel.style.opacity="1";return;}
    const selectedKey=String(selected.card_key||"");
    const languageMatch=selectedKey.match(/^dict:([a-z]{2,3}):/);
    const cardLanguage=languageMatch?languageMatch[1]:(selectedKey.startsWith("dict:")?"en":course||"en");
    const selectedTranslation=translationLanguage||"en";
    if(languageMatch){
      panel.innerHTML='<p class="flash-muted" role="status">'+uiText("Loading description…","正在加载释义…")+'</p>';
      try{await window.SwiftDictionaryContentLoader?.ensure?.(cardLanguage,"flashcards",selectedTranslation);}
      catch(error){if(requestToken===reviewDetailRequestToken&&state.reviewSelected===selectedKey)panel.innerHTML='<p class="flash-muted" role="status">'+escapeHtml(error.message||uiText("This card description could not be loaded.","无法加载此卡片释义。"))+'</p>';return;}
      if(requestToken!==reviewDetailRequestToken||state.reviewSelected!==selectedKey||selectedTranslation!==(translationLanguage||"en"))return;
    }
    const cacheKey=selectedKey+"|"+selectedTranslation+"|"+cardLanguage;
    let card=reviewDetailCache.has(cacheKey)?reviewDetailCache.get(cacheKey):resolveWeakReviewCard(selectedKey);
    if(card&&!reviewDetailCache.has(cacheKey)){
      const sourceLanguage=card.course||cardLanguage;
      if(selectedTranslation==="ms"&&sourceLanguage!=="ms")card=addMalayFlashcardSupport([card],sourceLanguage,{allowDictionaryFallback:false})[0];
      reviewDetailCache.set(cacheKey,card);
    }
    if(requestToken!==reviewDetailRequestToken||state.reviewSelected!==selectedKey)return;
    const description=card?weakMemoryDescription(card):"";
    panel.innerHTML=card
      ? `<div class="flash-review-detail" role="region" aria-label="${uiText("Selected card description","所选卡片释义")}"><h3>${escapeHtml(card.word||selectedKey)}</h3><p class="flash-review-description"><strong>${uiText("Description","释义")}: </strong><span>${escapeHtml(description||uiText("No description is available for this card yet.","此卡片暂时没有可用的释义。"))}</span></p>${card.examples?.[0]?`<p><em>${escapeHtml(card.examples[0])}</em></p>`:""}</div>`
      : '<p class="flash-muted">'+uiText("The selected card could not be found in its course dictionary.","无法在所属课程词典中找到所选卡片。")+'</p>';
    panel.hidden=false;panel.style.display="block";panel.style.visibility="visible";panel.style.opacity="1";
  }
  function openReviewPrompt(){
    overlayRoot.hidden=false;
    state.reviewMode="word";state.reviewSelected=null;state.reviewListLimit=40;state.reviewNotice="";renderReviewPrompt();
  }
  function renderReviewPrompt(){
    const overlay=overlayRoot;if(!overlay)return;
    const labels=(adapterFor(course)?.flashcardModes||[]).includes("translation")?{word:uiText("Word","汉字"),definition:uiText("Definition","释义"),translation:uiText("Translation","翻译"),sentence:uiText("Sentence","句子")}:{word:uiText("Word","单词"),definition:uiText("Definition","释义"),mixed:uiText("Mixed","混合"),sentence:uiText("Sentence","句子")};
    const previousListScroll=overlay.querySelector(".flash-review-list")?.scrollTop||0;
    const previousDetailScroll=overlay.querySelector("#flashReviewDetail")?.scrollTop||0;
    const items=reviewItemsForMode(state.reviewMode);
    const visibleItems=items.slice(0,Math.max(40,state.reviewListLimit||40));
    const notice=state.reviewNotice?'<p class="flash-review-dismiss-notice" role="status">'+escapeHtml(state.reviewNotice)+"</p>":"";
    const removeLabel=uiText("Remove from weak-memory review","从薄弱记忆列表中移除");
    const more=visibleItems.length<items.length
      ?'<button type="button" class="flash-secondary flash-review-load-more" data-action="review-load-more">'+uiText("Show more","显示更多")+' ('+visibleItems.length+'/'+items.length+')</button>'
      :"";
    const customIndex=visibleItems.some(item=>!String(item.card_key||"").startsWith("dict:"))?reviewCustomCardIndex():null;
    const listMarkup=visibleItems.map(item=>{
      const key=String(item.card_key||"");
      const dictionaryKey=key.match(/^dict:(?:[a-z]{2,3}:)?/);
      const label=dictionaryKey?key.slice(dictionaryKey[0].length):(customIndex?.get(key)?.front_text||key);
      return `<div class="flash-review-item"><button class="flash-review-entry" data-action="review-detail" data-value="${escapeHtml(item.card_key)}" aria-pressed="${item.card_key===state.reviewSelected}">${escapeHtml(label)}</button><button type="button" class="flash-review-dismiss" data-action="dismiss-review-item" data-card-key="${escapeHtml(item.card_key)}" data-mode="${escapeHtml(item.mode)}" aria-label="${escapeHtml(removeLabel)}" title="${escapeHtml(removeLabel)}"><span aria-hidden="true">×</span></button></div>`;
    }).join("");
    overlay.innerHTML=`<div class="flash-modal-backdrop"><section class="flash-modal flash-review-modal" role="dialog" aria-modal="true" aria-labelledby="flashReviewTitle"><div class="flash-modal-heading"><div><p class="flash-modal-kicker">FLASHCARDS · REVIEW</p><h2 id="flashReviewTitle">${uiText("Review Weak Memory","复习薄弱记忆")}</h2><p class="flash-muted flash-modal-description" style="display:block!important;visibility:visible!important;opacity:1!important">${uiText("Revisit words and expressions you missed in previous Flashcards games. Select an item to see its meaning and example.","重新复习之前游戏中答错的单词和表达。选择项目即可查看释义和例句。")}</p></div><button type="button" class="flash-modal-close-top" data-action="close-review" aria-label="Close">×</button></div>${notice}<div class="flash-review-tabs">${Object.entries(labels).map(([id,label])=>`<button class="flash-review-tab" data-action="review-tab" data-value="${id}" aria-selected="${state.reviewMode===id}">${label}${uiText(" Recall","回忆")}</button>`).join("")}</div><div class="flash-review-layout"><div class="flash-review-list">${items.length?listMarkup+more:'<p class="flash-muted">'+uiText("No incorrect answers in this recall mode yet.","此回忆模式目前没有答错记录。")+'</p>'}</div><div id="flashReviewDetail"></div></div><div class="flash-modal-actions"><button class="flash-close-button" data-action="close-review"><span aria-hidden="true">×</span> ${uiText("Close","关闭")}</button></div></section></div>`;
    const list=overlay.querySelector(".flash-review-list"),detailPanel=overlay.querySelector("#flashReviewDetail");
    if(list)list.scrollTop=previousListScroll;
    if(detailPanel)detailPanel.scrollTop=previousDetailScroll;
    renderReviewDetail();
  }
  async function openGameReview(sessionId){
    if(!currentUser||!sessionId)return;
    closeOverlay();
    overlayRoot.hidden=false;
    overlayRoot.innerHTML='<div class="flash-modal-backdrop"><section class="flash-modal"><h2>'+uiText("Loading game review","正在加载游戏复习")+'</h2></section></div>';
    const {data,error}=await supabaseClient.rpc("get_my_flashcard_game_review",{p_session_id:sessionId});
    if(error){state.notice=uiText("Game review could not be loaded: ","无法加载游戏复习：")+error.message;closeOverlay();render();return;}
    state.reviewSession=data||null;
    renderGameReview();
  }
  function renderGameReview(){
    const data=state.reviewSession;if(!data)return;
    const items=Array.isArray(data.items)?data.items:[];
    const title=uiText("Flashcard game review","闪卡游戏复习");
    const status=data.review_status||((data.review_available&&items.length)?"full":"unavailable");
    let content="";
    if(status==="partial"){
      content='<p class="flash-muted">'+uiText(
        "Partial review only: this older game did not save its original prompts, answer choices or selected/correct answers. The cards below are the missed cards that can still be linked to this game; the list may be incomplete.",
        "仅提供部分复习：这场较早的游戏没有保存原始题目、选项、作答答案或正确答案。以下仅列出仍可关联到本场游戏的错题，列表可能不完整。"
      )+'</p>'+items.map(item=>{
        const card=item.card||{};
        return '<article class="flash-review-card"><div class="flash-review-card-head"><strong>#'+item.position+' · '+escapeHtml(modeLabel(item.recall_mode||item.mode||data.mode))+'</strong><span>'+uiText("Incorrect","错误")+'</span></div><h3>'+escapeHtml(card.word||item.card_key||"")+'</h3><p>'+uiText("Recorded as missed in this game.","记录为本场游戏中的错题。")+'</p></article>';
      }).join("");
    }else if(status==="unavailable"||!items.length){
      content='<p class="flash-muted">'+uiText("Per-card answer details were not saved for this game, so its summary is available but the original cards and answers cannot be reconstructed.","这场游戏没有保存逐卡作答详情，因此只能查看成绩摘要，无法还原当时的卡片和答案。")+'</p>';
    }else{
      content=items.map(item=>{
        const card=item.card||{},resultStatus=item.unanswered?uiText("Unanswered","未作答"):item.is_correct?uiText("Correct","正确"):uiText("Incorrect","错误");
        const options=(item.options||[]).map((option,i)=>{
          const text=option.text||option.word||"";
          const cls=i===item.correct_option_index?"is-correct":i===item.selected_option_index&&!item.is_correct?"is-wrong":"";
          return '<li class="'+cls+'">'+escapeHtml(text)+(i===item.selected_option_index?' <small>· '+uiText("Your answer","你的答案")+'</small>':"")+(i===item.correct_option_index?' <small>· '+uiText("Correct answer","正确答案")+'</small>':"")+'</li>';
        }).join("");
        const translation=data.translation_language_code==="ms"?card.translation_ms:data.translation_language_code==="zh"?card.translation_zh:card.translation_en;
        return '<article class="flash-review-card"><div class="flash-review-card-head"><strong>#'+item.position+' · '+escapeHtml(modeLabel(item.recall_mode))+'</strong><span>'+resultStatus+'</span></div><h3>'+escapeHtml(card.word||"")+'</h3>'+(card.pinyin?'<p>'+escapeHtml(card.pinyin)+'</p>':"")+'<p>'+escapeHtml(item.prompt||"")+'</p>'+(translation?'<p class="flash-muted">'+escapeHtml(translation)+'</p>':"")+'<ol>'+options+'</ol>'+(card.example?'<p><em>'+escapeHtml(card.example)+'</em></p>':"")+'</article>';
      }).join("");
    }
    overlayRoot.innerHTML='<div class="flash-modal-backdrop"><section class="flash-modal flash-game-review-modal" role="dialog" aria-modal="true" aria-labelledby="flashGameReviewTitle"><div class="flash-modal-heading"><h2 id="flashGameReviewTitle">'+title+'</h2><button type="button" class="flash-modal-close-top" data-action="close-review" aria-label="Close">×</button></div><p class="flash-muted">'+escapeHtml(difficultyLabel(data.difficulty))+' · '+escapeHtml(modeLabel(data.mode))+' · '+Number(data.correct_count||0)+'/'+Number(data.words_seen||0)+' '+uiText("correct","答对")+'</p>'+content+'<div class="flash-modal-actions"><button class="flash-close-button" data-action="close-review">'+uiText("Close","关闭")+'</button></div></section></div>';
  }
  async function loadData(){
    if(!currentUser||!supabaseClient)return;
    state.historyPage=0;
    state.loading=true;render();
    const {data,error}=await supabaseClient.rpc("get_my_flashcard_data");
    state.loading=false;
    if(error){state.notice="Flashcards could not load: "+error.message;render();return;}
    state.data=data||{collections:[],cards:[],mastery:[],history:[],review_items:[]};reviewDetailCache.clear();state.ready=true;render();warmWeakMemoryReviewIndex(course);
  }
  async function collectionAction(action,id,name){
    const {data,error}=await supabaseClient.rpc("save_my_flashcard_collection",{p_action:action,p_collection_id:id||null,p_name:name||null});
    if(error)throw error;
    if(action==="create"&&data?.id)state.collectionId=data.id;
    await loadData();
  }
  async function cardAction(action,card,collectionId){
    const {error}=await supabaseClient.rpc("save_my_flashcard_card",{
      p_action:action,p_card_id:card.id||null,p_collection_id:collectionId,
      p_card_type:card.card_type||null,p_dictionary_word:card.dictionary_word||null,
      p_front_text:card.front_text||null,p_back_text:card.back_text||null,
      p_example_text:card.example_text||null,p_translation_text:card.translation_text||null,
      p_position:action==="create"?state.data.cards.filter(c=>c.collection_id===collectionId).length:(Number(card.position)||0)
    });
    if(error)throw error;
    await loadData();
  }
  function notice(message){state.notice=message;const n=$("#flashNotice");if(n)n.textContent=message;}
  function isGamesContext(){const back=document.getElementById("flashcardsBackToGames");return document.body.classList.contains("games-flashcards-active")||Boolean(back&&!back.hidden);}
  function closeOverlay(){reviewDetailRequestToken++;if(overlayRoot){overlayRoot.innerHTML="";overlayRoot.hidden=true;}state.reviewSession=null;document.body.classList.remove("dashboard-flashcards-active");}
  async function handleClick(event){
    const button=event.target.closest("[data-action]");if(!button)return;
    const action=button.dataset.action,value=button.dataset.value;
    try{
      if(action==="signin"){document.getElementById("menuSignIn")?.click();return;}
      if(action==="open-setup"){openSetupPrompt(button.dataset.mode);return;}
      if(action==="set-duration"){state.duration=Number(value)===120?120:60;render();return;}
      if(action==="close-overlay"){closeOverlay();return;}
      if(action==="close-review"){
        const returnToGames=isGamesContext();closeOverlay();
        if(returnToGames)await window.SwiftDictionaryGames?.returnToGames?.();
        return;
      }
      if(action==="retry-save-results"){await saveGameResults();return;}
      if(action==="close-result"){
        const returnToGames=isGamesContext();closeOverlay();state.lastResult=null;state.results=[];state.ending=false;
        if(returnToGames)await window.SwiftDictionaryGames?.returnToGames?.();else render();
        return;
      }
      if(action==="begin-game"){state.difficulty=overlayRoot.querySelector("#flashDifficulty").value;state.cardSet=overlayRoot.querySelector("#flashGameCollection").value;state.collectionId="all";state.weakOnly=false;state.weakKeys.clear();closeOverlay();await startGame();return;}
      if(action==="open-review"){openReviewPrompt();return;}
      if(action==="review-game"){await openGameReview(value);return;}
      if(action==="history-next"){if((state.historyPage+1)*10<state.data.history.length){state.historyPage++;render();}return;}
      if(action==="history-prev"){state.historyPage=Math.max(0,state.historyPage-1);render();return;}
      if(action==="review-tab"){state.reviewMode=value;state.reviewSelected=null;state.reviewListLimit=40;renderReviewPrompt();return;}
       if(action==="review-load-more"){
         const list=overlayRoot.querySelector(".flash-review-list");
         const previousScroll=list?.scrollTop||0;
         state.reviewListLimit=Math.max(40,state.reviewListLimit||40)+40;
         renderReviewPrompt();
         const nextList=overlayRoot.querySelector(".flash-review-list");
         if(nextList)nextList.scrollTop=previousScroll;
         return;
       }
      if(action==="review-detail"){
        state.reviewSelected=value;
        overlayRoot.querySelectorAll(".flash-review-entry").forEach(entry=>entry.setAttribute("aria-pressed",String(entry.dataset.value===value)));
        await renderReviewDetail();
        return;
      }
      if(action==="dismiss-review-item"){
        const cardKey=button.dataset.cardKey,mode=button.dataset.mode;
        if(!cardKey||!mode)throw new Error("This weak-memory item could not be identified.");
        button.disabled=true;
        const {data,error}=await supabaseClient.rpc("dismiss_my_flashcard_review_item",{p_card_key:cardKey,p_mode:mode});
        if(error)throw error;
        if(data?.dismissed===false){await loadData();renderReviewPrompt();return;}
        state.data.review_items=(state.data.review_items||[]).filter(item=>!(item.card_key===cardKey&&item.mode===mode));
        if(state.reviewSelected===cardKey&&state.reviewMode===mode)state.reviewSelected=null;
        state.reviewNotice=uiText("Removed from weak-memory review. Your game history and learning statistics were kept.","已从薄弱记忆复习列表中移除。游戏记录和学习统计会保留。");
        render();renderReviewPrompt();return;
      }
      if(action==="mode"){state.mode=value;render();return;}
      if(action==="select-collection"){state.collectionId=value;render();return;}
      if(action==="start-game"){await startGame();return;}
      if(action==="answer"){state.selectedAnswerIndex=Number(button.dataset.index);recordAnswer(state.round.options[state.selectedAnswerIndex]===state.round.correct,false);return;}
      if(action==="phase-action"){
        if(state.phase==="memory"){showAnswers();return;}
        if(state.phase==="feedback"){if(state.roundTransitioning)return;clearTimeout(state.phaseTimer);state.phaseTimer=null;button.disabled=true;button.textContent=uiText("Starting…","正在开始…");void showMemory();return;}
      }
      if(action==="leave-game"){
        if(window.SwiftDictionaryGames?.returnToGames)await window.SwiftDictionaryGames.returnToGames();
        else await abandonActiveGame({notice:true});
        return;
      }
      if(action==="review-weak"){state.collectionId="all";state.weakOnly=true;state.weakKeys=new Set([value]);state.mode=value.startsWith("dict:")?"word":"definition";await startGame();return;}
      if(action==="review-weak-all"){state.collectionId="all";state.weakOnly=true;state.weakKeys=new Set([...masteryMap().entries()].filter(([,m])=>m.last_result==="incorrect").map(([key])=>key));await startGame();return;}
      if(action==="rename-collection"){const name=prompt("New collection name",selectedCollection().name);if(name!==null)await collectionAction("rename",selectedCollection().id,name);return;}
      if(action==="delete-collection"){if(confirm("Delete this collection and its cards?")){const id=selectedCollection().id;state.collectionId="all";await collectionAction("delete",id,null);}return;}
      if(action==="remove-card"){if(confirm("Remove this card from the collection?"))await cardAction("delete",{id:value},null);return;}
      if(action==="reorder-up"||action==="reorder-down"){
        const card=state.data.cards.find(c=>c.id===value);if(!card)return;
        const ordered=state.data.cards.filter(c=>c.collection_id===card.collection_id).sort((a,b)=>(Number(a.position)||0)-(Number(b.position)||0)||String(a.created_at||"").localeCompare(String(b.created_at||"")));
        const index=ordered.findIndex(c=>c.id===card.id),other=ordered[index+(action==="reorder-up"?-1:1)];
        if(!other)return;
        const oldPosition=Number(card.position)||0;
        await cardAction("move",{...card,position:Number(other.position)||0},card.collection_id);
        await cardAction("move",{...other,position:oldPosition},other.collection_id);return;
      }
      if(action==="edit-card"){
        const card=state.data.cards.find(c=>c.id===value);if(!card)return;
        const front=prompt("Front / question",card.front_text);if(front===null)return;
        const back=prompt("Back / answer",card.back_text);if(back===null)return;
        await cardAction("update",{...card,front_text:front,back_text:back},card.collection_id);return;
      }
      if(action==="move-card"){
        const card=state.data.cards.find(c=>c.id===value);const choices=state.data.collections.filter(c=>c.id!==card.collection_id);
        if(!choices.length){notice("Create another collection before moving this card.");return;}
        const chosen=prompt("Enter the destination collection name:\n"+choices.map(c=>c.name).join("\n"));
        const target=choices.find(c=>c.name.toLowerCase()===String(chosen||"").toLowerCase());if(target){const nextPosition=state.data.cards.filter(item=>item.collection_id===target.id).length;await cardAction("move",{...card,position:nextPosition},target.id);}return;
      }
    }catch(error){
      if(/Daily Flashcard game allowance exhausted|allowance.*exhausted/i.test(error.message||"")){
        try{await loadData();await notifyFlashcardAllowanceExhausted();}catch(_){}
      }
      notice(error.message||"The action could not be completed.");
    }
  }
  function attachForms(){
    document.body.addEventListener("submit",async event=>{
      if(event.target.id==="flashCollectionForm"){
        event.preventDefault();const name=new FormData(event.target).get("name");
        try{await collectionAction("create",null,name);notice("Collection created.");}catch(error){notice(error.message);}
      }
      if(event.target.id==="flashCustomForm"){
        event.preventDefault();const form=new FormData(event.target);const selected=selectedCollection();
        if(!selected){notice("Create or select a collection first.");return;}
        try{await cardAction("create",{card_type:"custom",front_text:form.get("front"),back_text:form.get("back"),example_text:form.get("example"),translation_text:form.get("translation")},selected.id);notice("Custom flashcard saved.");}catch(error){notice(error.message);}
      }
    });
    document.body.addEventListener("change",event=>{
      if(event.target.id==="flashManageCollection"){state.collectionId=event.target.value||"all";render();}
    });
    document.body.addEventListener("input",event=>{if(event.target.id==="flashDictionarySearch")renderDictionarySearch(event.target.value);});
  }
  async function addDictionaryWord(wordName){
    notice("Adding dictionary word...");
    const selected=selectedCollection();if(!selected){notice("Create or select a collection first.");return;}
    const word=words().find(w=>w.word===wordName);if(!word){notice("Dictionary word could not be found.");return;}
    try{await cardAction("create",dictionaryCard(word),selected.id);notice("Dictionary word added.");}catch(error){notice(error.message);}
  }
  function renderDictionarySearch(query){
    const target=$("#flashDictionaryResults");if(!target)return;
    if(!query.trim()){target.innerHTML="";return;}
    const found=words().filter(w=>w.word.toLowerCase().includes(query.trim().toLowerCase())).slice(0,12);
    target.innerHTML=found.map(w=>`<button type="button" data-add-word="${escapeHtml(w.word)}"><span><strong>${escapeHtml(w.word)}</strong><br><small>${escapeHtml(w.definition)}</small></span><span>＋</span></button>`).join("")||'<p class="flash-muted">No matching words found.</p>';
    target.querySelectorAll("[data-add-word]").forEach(button=>button.addEventListener("click",()=>addDictionaryWord(button.dataset.addWord)));
  }
  document.body.addEventListener("click",handleClick);
  attachForms();
  document.getElementById("flashDifficulty")?.addEventListener("change",e=>state.difficulty=e.target.value);
  window.__swiftFlashcardsAuthHydration=Promise.resolve();
  window.addEventListener("swift-auth-updated",()=>{state.game=null;clearTimers();state.ready=false;state.loading=false;state.finishing=false;if(currentUser&&location.hash==="#flashcards"){window.__swiftFlashcardsAuthHydration=loadData();}else{state.data={collections:[],cards:[],mastery:[],history:[],review_items:[]};window.__swiftFlashcardsAuthHydration=Promise.resolve();}render();});
  if(typeof supabaseClient!=="undefined"&&supabaseClient?.auth?.onAuthStateChange){
    supabaseClient.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT"||!session?.user){
        state.game=null;state.ready=false;state.loading=false;state.finishing=false;
        state.data={collections:[],cards:[],mastery:[],history:[],review_items:[]};
        clearTimers();render();
      }
    });
  }
  window.addEventListener("swiftdictionary:course-changed",async()=>{
    // Keep an active challenge bound to the language pair frozen at start.
    if(state.game)return;
    const languageCode=window.SWIFT_ACTIVE_COURSE || course || "en";
    const translationCode=window.SWIFT_ACTIVE_TRANSLATION || "en";
    try {
      await window.SwiftDictionaryContentLoader?.ensure?.(languageCode,"flashcards",translationCode);
      flashcardSupportLookupCache.clear();
      flashcardCorrectionSetCache.clear();
      reviewDetailCache.clear();
      reviewDetailRequestToken++;
    } catch(error) {
      const status=byId("flashcardsStatus");
      if(status)status.textContent=error.message || "Games content could not be refreshed.";
      return;
    }
    if(state.game)return;
    const supportedModes=adapterFor(languageCode)?.flashcardModes||[];
    if(!supportedModes.includes(state.mode)){
      if(state.mode==="mixed"&&supportedModes.includes("translation"))state.mode="translation";
      else if(state.mode==="translation"&&supportedModes.includes("mixed"))state.mode="mixed";
      else state.mode=supportedModes.includes("mixed")?"mixed":supportedModes[0]||"word";
    }
    // The Games hub mounts the Flashcards app inside its own modal while the
    // route remains the Games page. Treat that visible modal as an active
    // Flashcards surface so course changes refresh its supported recall modes.
    const flashcardsViewActive = location.hash === "#flashcards" || Boolean(document.querySelector(".games-flashcards-overlay"));
    if(!flashcardsViewActive)return;
    warmWeakMemoryReviewIndex(languageCode);
    if(currentUser&&!state.ready&&!state.loading){loadData();return;}
    if(overlayRoot.querySelector("#flashReviewTitle")){renderReviewPrompt();if(state.reviewSelected)void renderReviewDetail();}
    else if(overlayRoot.querySelector("#flashResultTitle"))showResultPrompt();
    else if(overlayRoot.querySelector("#flashSetupTitle")){render();openSetupPrompt(state.mode);}
    else render();
  });
  const auditCoverage=(items,kind)=>items.filter(card=>(kind==="dictionary"?card.cardKind!=="phrases":card.cardKind==="phrases")&&Boolean(card.definitionMs)).length;
  let contentStatsCache=null;
  function flashcardContentStats(){
    if(contentStatsCache)return contentStatsCache;
    const malayAuditEnglishCards=words("en");
    const malayAuditChineseCards=words("zh");
    contentStatsCache={
      englishCuratedPhraseCount:curatedEnglishPhrases.length,
      malayDictionaryEntryCount:(window.SWIFT_MALAY_DICTIONARY||[]).length,
      malaySupportEnglishCount:Object.keys(window.SWIFT_FLASHCARD_MALAY_SUPPORT?.en||{}).length,
      malaySupportChineseCount:Object.keys(window.SWIFT_FLASHCARD_MALAY_SUPPORT?.zh||{}).length,
      malayGeneratedEnglishFlashcardCount:Object.keys(window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.en||{}).length,
      malayGeneratedChineseFlashcardCount:Object.keys(window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.zh||{}).length,
      malayGeneratedEnglishExampleCount:Object.values(window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.en||{}).filter(row=>row.exampleMs).length,
      malayGeneratedChineseExampleCount:Object.values(window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.zh||{}).filter(row=>row.exampleMs).length,
      malayEnglishDictionaryCardCount:malayAuditEnglishCards.filter(card=>card.cardKind!=="phrases").length,
      malayEnglishDictionarySupportedCount:auditCoverage(malayAuditEnglishCards,"dictionary"),
      malayEnglishPhraseCardCount:malayAuditEnglishCards.filter(card=>card.cardKind==="phrases").length,
      malayEnglishPhraseSupportedCount:auditCoverage(malayAuditEnglishCards,"phrases"),
      malayChineseDictionaryCardCount:malayAuditChineseCards.filter(card=>card.cardKind!=="phrases").length,
      malayChineseDictionarySupportedCount:auditCoverage(malayAuditChineseCards,"dictionary"),
      malayChinesePhraseCardCount:malayAuditChineseCards.filter(card=>card.cardKind==="phrases").length,
      malayChinesePhraseSupportedCount:auditCoverage(malayAuditChineseCards,"phrases"),
      malayEnglishSentenceCardCount:malayAuditEnglishCards.filter(card=>card.examples?.length).length,
      malayEnglishSentenceSupportedCount:malayAuditEnglishCards.filter(card=>card.exampleMsReviewed&&card.exampleMs&&card.examples?.length).length,
      malayChineseSentenceCardCount:malayAuditChineseCards.filter(card=>card.examples?.length).length,
      malayChineseSentenceSupportedCount:malayAuditChineseCards.filter(card=>card.exampleMsReviewed&&card.exampleMs&&card.examples?.length).length,
      malayEnglishReviewedSentenceCardCount:malayAuditEnglishCards.filter(card=>card.exampleMsReviewed&&card.exampleMs&&card.examples?.length).length,
      malayChineseReviewedSentenceCardCount:malayAuditChineseCards.filter(card=>card.exampleMsReviewed&&card.exampleMs&&card.examples?.length).length,
      get customCardCount(){return (state.data.cards||[]).filter(card=>card.card_type==="custom").length;},
      get customCardMalaySupportedCount(){return (state.data.cards||[]).filter(card=>card.card_type==="custom"&&card.translation_language_code==="ms"&&String(card.translation_text||"").trim()).length;},
      get customCardMalayUnsupportedCount(){return (state.data.cards||[]).filter(card=>card.card_type==="custom"&&(card.translation_language_code!=="ms"||!String(card.translation_text||"").trim())).length;},
      customCardMalaySupportPolicy:"Custom cards require a user-supplied Malay translation; cards without one are excluded from Malay-support games."
    };
    return contentStatsCache;
  }
  const timerApi={
    config:timing,
    get contentStats(){return flashcardContentStats();},
    reductionStep:REDUCTION_STEP,
    next(memory,answer,difficulty,mode="word"){
      const t=timingFor(mode,difficulty);
      return {memory:Math.max(t.memoryFloor,Number((memory-REDUCTION_STEP).toFixed(2))),answer:Math.max(t.answerFloor,Number((answer-REDUCTION_STEP).toFixed(2)))};
    }
  };
  timerApi.openReviewFromDashboard=async()=>{if(!currentUser)return;if(!state.ready)await loadData();document.body.classList.add("dashboard-flashcards-active");openReviewPrompt();};
  timerApi.reviewGame=async(sessionId)=>{if(!currentUser)return;if(!state.ready)await loadData();await openGameReview(sessionId);};
  timerApi.abandonActiveGame=async({silent=false}={})=>abandonActiveGame({notice:!silent});
  timerApi.refreshDashboardData=async()=>{if(currentUser)await loadData();};
  timerApi.deactivate=()=>{
    closeOverlay();
    if(!state.game&&!state.finishing)$("#flashcardsApp")?.replaceChildren();
  };
  timerApi.activate=()=>{overlayRoot.hidden=false;};
  window.addEventListener("swiftdictionary:content-package-ready",event=>{
    const detail=event.detail||{};
    if(detail.languageCode==="ms"&&detail.feature==="dictionary")malayGlossLookupCache=null;
    if(detail.feature==="flashcards"&&detail.translationLanguageCode==="ms"){
      flashcardSupportLookupCache.clear();
      flashcardCorrectionSetCache.clear();
      reviewDetailCache.clear();
      reviewDetailRequestToken++;
    }
    contentStatsCache=null;
  });
  timerApi.refreshTranslation=()=>{
    if(state.game)return; // Keep the language snapshot stable during an active challenge.
    flashcardSupportLookupCache.clear();
    flashcardCorrectionSetCache.clear();
    contentStatsCache=null;
    if(overlayRoot.querySelector("#flashReviewTitle")){renderReviewPrompt();if(state.reviewSelected)void renderReviewDetail();}
    else if(overlayRoot.querySelector("#flashResultTitle"))showResultPrompt();
    else if(overlayRoot.querySelector("#flashSetupTitle"))openSetupPrompt(state.mode);
    else render();
  };
  window.SwiftDictionaryFlashcards=timerApi;
  window.initialiseFlashcards=async()=>{
    render();
    if(currentUser&&!state.ready&&!state.loading)await loadData();
  };
})();