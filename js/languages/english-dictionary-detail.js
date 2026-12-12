/* U3.6 English Dictionary detail enrichment: verb morphology and curated word families. */
(() => {
  "use strict";
  const familyDataUrl = "data/english-word-families-u3-6.js?v=3.6.0-wf36";
  const styleUrl = "data/english-dictionary-detail.css?v=3.6.0-wf10";
  let familyDataPromise = null;
  let stylePromise = null;

  const IRREGULAR = Object.freeze({
    be:{third:"is",past:"was / were",participle:"been",ing:"being"},
    become:{third:"becomes",past:"became",participle:"become",ing:"becoming"},
    arise:{third:"arises",past:"arose",participle:"arisen",ing:"arising"},
    bear:{third:"bears",past:"bore",participle:"borne / born",ing:"bearing"},
    bind:{third:"binds",past:"bound",participle:"bound",ing:"binding"},
    breed:{third:"breeds",past:"bred",participle:"bred",ing:"breeding"},
    burst:{third:"bursts",past:"burst",participle:"burst",ing:"bursting"},
    cast:{third:"casts",past:"cast",participle:"cast",ing:"casting"},
    cling:{third:"clings",past:"clung",participle:"clung",ing:"clinging"},
    creep:{third:"creeps",past:"crept",participle:"crept",ing:"creeping"},
    flee:{third:"flees",past:"fled",participle:"fled",ing:"fleeing"},
    fling:{third:"flings",past:"flung",participle:"flung",ing:"flinging"},
    forbid:{third:"forbids",past:"forbade",participle:"forbidden",ing:"forbidding"},
    grind:{third:"grinds",past:"ground",participle:"ground",ing:"grinding"},
    kneel:{third:"kneels",past:"knelt / kneeled",participle:"knelt / kneeled",ing:"kneeling"},
    lean:{third:"leans",past:"leaned / leant",participle:"leaned / leant",ing:"leaning"},
    leap:{third:"leaps",past:"leaped / leapt",participle:"leaped / leapt",ing:"leaping"},
    prove:{third:"proves",past:"proved",participle:"proven / proved",ing:"proving"},
    shrink:{third:"shrinks",past:"shrank",participle:"shrunk",ing:"shrinking"},
    smell:{third:"smells",past:"smelled / smelt",participle:"smelled / smelt",ing:"smelling"},
    speed:{third:"speeds",past:"sped / speeded",participle:"sped / speeded",ing:"speeding"},
    spin:{third:"spins",past:"spun",participle:"spun",ing:"spinning"},
    spit:{third:"spits",past:"spat / spit",participle:"spat / spit",ing:"spitting"},
    split:{third:"splits",past:"split",participle:"split",ing:"splitting"},
    spread:{third:"spreads",past:"spread",participle:"spread",ing:"spreading"},
    spring:{third:"springs",past:"sprang",participle:"sprung",ing:"springing"},
    swell:{third:"swells",past:"swelled",participle:"swollen / swelled",ing:"swelling"},
    swing:{third:"swings",past:"swung",participle:"swung",ing:"swinging"},
    weave:{third:"weaves",past:"wove",participle:"woven",ing:"weaving"},
    weep:{third:"weeps",past:"wept",participle:"wept",ing:"weeping"},
    withdraw:{third:"withdraws",past:"withdrew",participle:"withdrawn",ing:"withdrawing"},
    undertake:{third:"undertakes",past:"undertook",participle:"undertaken",ing:"undertaking"},
    overcome:{third:"overcomes",past:"overcame",participle:"overcome",ing:"overcoming"},
    undergo:{third:"undergoes",past:"underwent",participle:"undergone",ing:"undergoing"},
    misunderstand:{third:"misunderstands",past:"misunderstood",participle:"misunderstood",ing:"misunderstanding"},
    wind:{third:"winds",past:"wound",participle:"wound",ing:"winding"},
    burn:{third:"burns",past:"burned / burnt",participle:"burned / burnt",ing:"burning"},
    dream:{third:"dreams",past:"dreamed / dreamt",participle:"dreamed / dreamt",ing:"dreaming"},
    dive:{third:"dives",past:"dived / dove (US)",participle:"dived",ing:"diving"},
    broadcast:{third:"broadcasts",past:"broadcast",participle:"broadcast",ing:"broadcasting"},
    forecast:{third:"forecasts",past:"forecast",participle:"forecast",ing:"forecasting"},
    beat:{third:"beats",past:"beat",participle:"beaten",ing:"beating"},
    bend:{third:"bends",past:"bent",participle:"bent",ing:"bending"},
    bet:{third:"bets",past:"bet",participle:"bet",ing:"betting"},
    bite:{third:"bites",past:"bit",participle:"bitten",ing:"biting"},
    bleed:{third:"bleeds",past:"bled",participle:"bled",ing:"bleeding"},
    build:{third:"builds",past:"built",participle:"built",ing:"building"},
    catch:{third:"catches",past:"caught",participle:"caught",ing:"catching"},
    cost:{third:"costs",past:"cost",participle:"cost",ing:"costing"},
    cut:{third:"cuts",past:"cut",participle:"cut",ing:"cutting"},
    deal:{third:"deals",past:"dealt",participle:"dealt",ing:"dealing"},
    dig:{third:"digs",past:"dug",participle:"dug",ing:"digging"},
    draw:{third:"draws",past:"drew",participle:"drawn",ing:"drawing"},
    feed:{third:"feeds",past:"fed",participle:"fed",ing:"feeding"},
    fight:{third:"fights",past:"fought",participle:"fought",ing:"fighting"},
    forgive:{third:"forgives",past:"forgave",participle:"forgiven",ing:"forgiving"},
    hang:{third:"hangs",past:"hung (usual) / hanged (execution)",participle:"hung (usual) / hanged (execution)",ing:"hanging"},
    hide:{third:"hides",past:"hid",participle:"hidden",ing:"hiding"},
    hit:{third:"hits",past:"hit",participle:"hit",ing:"hitting"},
    hurt:{third:"hurts",past:"hurt",participle:"hurt",ing:"hurting"},
    lay:{third:"lays",past:"laid",participle:"laid",ing:"laying"},
    lend:{third:"lends",past:"lent",participle:"lent",ing:"lending"},
    let:{third:"lets",past:"let",participle:"let",ing:"letting"},
    light:{third:"lights",past:"lit / lighted",participle:"lit / lighted",ing:"lighting"},
    mean:{third:"means",past:"meant",participle:"meant",ing:"meaning"},
    quit:{third:"quits",past:"quit",participle:"quit",ing:"quitting"},
    seek:{third:"seeks",past:"sought",participle:"sought",ing:"seeking"},
    sew:{third:"sews",past:"sewed",participle:"sewn / sewed",ing:"sewing"},
    set:{third:"sets",past:"set",participle:"set",ing:"setting"},
    shake:{third:"shakes",past:"shook",participle:"shaken",ing:"shaking"},
    shine:{third:"shines",past:"shone / shined",participle:"shone / shined",ing:"shining"},
    shoot:{third:"shoots",past:"shot",participle:"shot",ing:"shooting"},
    show:{third:"shows",past:"showed",participle:"shown / showed",ing:"showing"},
    shut:{third:"shuts",past:"shut",participle:"shut",ing:"shutting"},
    sink:{third:"sinks",past:"sank",participle:"sunk",ing:"sinking"},
    slide:{third:"slides",past:"slid",participle:"slid",ing:"sliding"},
    spend:{third:"spends",past:"spent",participle:"spent",ing:"spending"},
    steal:{third:"steals",past:"stole",participle:"stolen",ing:"stealing"},
    strike:{third:"strikes",past:"struck",participle:"struck / stricken",ing:"striking"},
    swear:{third:"swears",past:"swore",participle:"sworn",ing:"swearing"},
    tear:{third:"tears",past:"tore",participle:"torn",ing:"tearing"},
    wake:{third:"wakes",past:"woke",participle:"woken",ing:"waking"},
    have:{third:"has",past:"had",participle:"had",ing:"having"},
    do:{third:"does",past:"did",participle:"done",ing:"doing"},
    go:{third:"goes",past:"went",participle:"gone",ing:"going"},
    eat:{third:"eats",past:"ate",participle:"eaten",ing:"eating"},
    see:{third:"sees",past:"saw",participle:"seen",ing:"seeing"},
    take:{third:"takes",past:"took",participle:"taken",ing:"taking"},
    make:{third:"makes",past:"made",participle:"made",ing:"making"},
    get:{third:"gets",past:"got",participle:"got / gotten (US)",ing:"getting"},
    give:{third:"gives",past:"gave",participle:"given",ing:"giving"},
    come:{third:"comes",past:"came",participle:"come",ing:"coming"},
    write:{third:"writes",past:"wrote",participle:"written",ing:"writing"},
    speak:{third:"speaks",past:"spoke",participle:"spoken",ing:"speaking"},
    know:{third:"knows",past:"knew",participle:"known",ing:"knowing"},
    think:{third:"thinks",past:"thought",participle:"thought",ing:"thinking"},
    buy:{third:"buys",past:"bought",participle:"bought",ing:"buying"},
    bring:{third:"brings",past:"brought",participle:"brought",ing:"bringing"},
    teach:{third:"teaches",past:"taught",participle:"taught",ing:"teaching"},
    learn:{third:"learns",past:"learned / learnt",participle:"learned / learnt",ing:"learning"},
    run:{third:"runs",past:"ran",participle:"run",ing:"running"},
    say:{third:"says",past:"said",participle:"said",ing:"saying"},
    find:{third:"finds",past:"found",participle:"found",ing:"finding"},
    feel:{third:"feels",past:"felt",participle:"felt",ing:"feeling"},
    leave:{third:"leaves",past:"left",participle:"left",ing:"leaving"},
    meet:{third:"meets",past:"met",participle:"met",ing:"meeting"},
    pay:{third:"pays",past:"paid",participle:"paid",ing:"paying"},
    put:{third:"puts",past:"put",participle:"put",ing:"putting"},
    read:{third:"reads",past:"read",participle:"read",ing:"reading"},
    sell:{third:"sells",past:"sold",participle:"sold",ing:"selling"},
    send:{third:"sends",past:"sent",participle:"sent",ing:"sending"},
    sit:{third:"sits",past:"sat",participle:"sat",ing:"sitting"},
    stand:{third:"stands",past:"stood",participle:"stood",ing:"standing"},
    tell:{third:"tells",past:"told",participle:"told",ing:"telling"},
    understand:{third:"understands",past:"understood",participle:"understood",ing:"understanding"},
    win:{third:"wins",past:"won",participle:"won",ing:"winning"},
    break:{third:"breaks",past:"broke",participle:"broken",ing:"breaking"},
    choose:{third:"chooses",past:"chose",participle:"chosen",ing:"choosing"},
    drive:{third:"drives",past:"drove",participle:"driven",ing:"driving"},
    fall:{third:"falls",past:"fell",participle:"fallen",ing:"falling"},
    fly:{third:"flies",past:"flew",participle:"flown",ing:"flying"},
    forget:{third:"forgets",past:"forgot",participle:"forgotten",ing:"forgetting"},
    grow:{third:"grows",past:"grew",participle:"grown",ing:"growing"},
    hold:{third:"holds",past:"held",participle:"held",ing:"holding"},
    keep:{third:"keeps",past:"kept",participle:"kept",ing:"keeping"},
    lose:{third:"loses",past:"lost",participle:"lost",ing:"losing"},
    ride:{third:"rides",past:"rode",participle:"ridden",ing:"riding"},
    ring:{third:"rings",past:"rang",participle:"rung",ing:"ringing"},
    rise:{third:"rises",past:"rose",participle:"risen",ing:"rising"},
    sing:{third:"sings",past:"sang",participle:"sung",ing:"singing"},
    sleep:{third:"sleeps",past:"slept",participle:"slept",ing:"sleeping"},
    swim:{third:"swims",past:"swam",participle:"swum",ing:"swimming"},
    throw:{third:"throws",past:"threw",participle:"thrown",ing:"throwing"},
    wear:{third:"wears",past:"wore",participle:"worn",ing:"wearing"},
    begin:{third:"begins",past:"began",participle:"begun",ing:"beginning"},
    drink:{third:"drinks",past:"drank",participle:"drunk",ing:"drinking"},
    forget:{third:"forgets",past:"forgot",participle:"forgotten",ing:"forgetting"},
    freeze:{third:"freezes",past:"froze",participle:"frozen",ing:"freezing"},
    hear:{third:"hears",past:"heard",participle:"heard",ing:"hearing"},
    lead:{third:"leads",past:"led",participle:"led",ing:"leading"},
    lie:{third:"lies",past:"lay (recline) / lied (untruth)",participle:"lain (recline) / lied (untruth)",ing:"lying"},
    shake:{third:"shakes",past:"shook",participle:"shaken",ing:"shaking"},
    steal:{third:"steals",past:"stole",participle:"stolen",ing:"stealing"},
    stick:{third:"sticks",past:"stuck",participle:"stuck",ing:"sticking"},
    sweep:{third:"sweeps",past:"swept",participle:"swept",ing:"sweeping"}
  });
  const FINAL_STRESS_DOUBLING = new Set([
    "admit","begin","commit","control","defer","equip","excel","expel","occur","omit",
    "permit","prefer","propel","refer","regret","submit","transfer","upset","format",
    "recur","infer","confer","compel","program"
  ]);
  const SPELLING_VARIANTS = Object.freeze({
    travel:{ing:"traveling (US) / travelling (UK)",past:"traveled (US) / travelled (UK)",participle:"traveled (US) / travelled (UK)"},
    cancel:{ing:"canceling (US) / cancelling (UK)",past:"canceled (US) / cancelled (UK)",participle:"canceled (US) / cancelled (UK)"},
    label:{ing:"labeling (US) / labelling (UK)",past:"labeled (US) / labelled (UK)",participle:"labeled (US) / labelled (UK)"},
    model:{ing:"modeling (US) / modelling (UK)",past:"modeled (US) / modelled (UK)",participle:"modeled (US) / modelled (UK)"},
    focus:{ing:"focusing (US) / focussing (UK)",past:"focused (US) / focussed (UK)",participle:"focused (US) / focussed (UK)"},
    age:{ing:"aging (US) / ageing (UK)",past:"aged",participle:"aged"},
    queue:{ing:"queuing / queueing",past:"queued",participle:"queued"}
  });

  function isConsonant(char){return !!char && !/[aeiou]/i.test(char);}
  function shouldDoubleFinal(base){
    if(!/[a-z]$/i.test(base) || /[wxy]$/i.test(base))return false;
    if(FINAL_STRESS_DOUBLING.has(base))return true;
    const vowelGroups=base.match(/[aeiouy]+/gi)||[];
    if(vowelGroups.length===1 && /[^aeiou][aeiou][^aeiouwxy]$/i.test(base))return true;
    return false;
  }
  function regularThird(base){
    if(/[^aeiou]y$/i.test(base))return base.slice(0,-1)+"ies";
    if(/(?:s|x|z|ch|sh|[^aeiou]o)$/i.test(base))return base+"es";
    return base+"s";
  }
  function regularPast(base){
    if(/ic$/i.test(base))return base+"ked";
    if(/e$/i.test(base))return base+"d";
    if(/[^aeiou]y$/i.test(base))return base.slice(0,-1)+"ied";
    if(shouldDoubleFinal(base))return base+base.slice(-1)+"ed";
    return base+"ed";
  }
  const PRESERVE_FINAL_E_ING = new Set(["dye","singe","tinge"]);
  function regularIng(base){
    if(/ic$/i.test(base))return base+"king";
    if(PRESERVE_FINAL_E_ING.has(base))return base+"ing";
    if(/ie$/i.test(base))return base.slice(0,-2)+"ying";
    if(/(?:ee|ye|oe)$/i.test(base))return base+"ing";
    if(/e$/i.test(base))return base.slice(0,-1)+"ing";
    if(shouldDoubleFinal(base))return base+base.slice(-1)+"ing";
    return base+"ing";
  }
  const COMPOUND_VERB_HEAD_INDEX = Object.freeze({"ice skate":1,"text message":1});
  function verbForms(word,courseCode="en",language="en"){
    const base=String(word||"").trim().toLowerCase();
    if(!base || courseCode!=="en")return null;
    const tokens=base.split(/\s+/);
    const headIndex=COMPOUND_VERB_HEAD_INDEX[base]??0;
    const head=tokens[headIndex]||tokens[0];
    const prefix=tokens.slice(0,headIndex).join(" ");
    const tail=tokens.slice(headIndex+1).join(" ");
    const irregular=IRREGULAR[head]||{},variants=SPELLING_VARIANTS[head]||{};
    const join=form=>[prefix,form,tail].filter(Boolean).join(" ");
    const third=join(irregular.third||regularThird(head));
    const pastHead=irregular.past||variants.past||regularPast(head);
    const past=join(pastHead);
    const participle=join(irregular.participle||variants.participle||pastHead);
    const ing=join(irregular.ing||variants.ing||regularIng(head));
    const labels=FORM_LABELS[language]||FORM_LABELS.en;
    return [[labels[0],base],[labels[1],third],[labels[2],past],[labels[3],participle],[labels[4],ing]];
  }
  const IRREGULAR_NOUNS=Object.freeze({
    quiz:"quizzes",axis:"axes","x-axis":"x-axes","y-axis":"y-axes",
    child:"children",person:"people",man:"men",woman:"women",mouse:"mice",louse:"lice",foot:"feet",tooth:"teeth",goose:"geese",ox:"oxen",
    analysis:"analyses",basis:"bases",crisis:"crises",diagnosis:"diagnoses",hypothesis:"hypotheses",oasis:"oases",parenthesis:"parentheses",synopsis:"synopses",thesis:"theses",
    phenomenon:"phenomena",criterion:"criteria",datum:"data",medium:"media",memorandum:"memoranda",curriculum:"curricula",bacterium:"bacteria",
    locus:"loci",index:"indexes / indices",appendix:"appendixes / appendices",matrix:"matrices",vertex:"vertices",axis:"axes",fungus:"funguses / fungi",cactus:"cactuses / cacti",
    nucleus:"nuclei",radius:"radii",stimulus:"stimuli",syllabus:"syllabuses / syllabi",
    leaf:"leaves",knife:"knives",life:"lives",wife:"wives",wolf:"wolves",shelf:"shelves",loaf:"loaves",half:"halves",calf:"calves",elf:"elves",self:"selves",thief:"thieves",scarf:"scarves / scarfs",hoof:"hooves / hoofs",sheaf:"sheaves"
  });
  const PLURAL_NOUN_TO_SINGULAR=Object.freeze({
    children:"child",people:"person",men:"man",women:"woman",mice:"mouse",lice:"louse",feet:"foot",teeth:"tooth",geese:"goose",oxen:"ox",
    analyses:"analysis",crises:"crisis",diagnoses:"diagnosis",hypotheses:"hypothesis",oases:"oasis",parentheses:"parenthesis",synopses:"synopsis",theses:"thesis",
    phenomena:"phenomenon",criteria:"criterion",data:"datum",media:"medium",memoranda:"memorandum",curricula:"curriculum",bacteria:"bacterium",algae:"alga",quanta:"quantum",
    loci:"locus",indexes:"index",indices:"index",appendixes:"appendix",appendices:"appendix",matrices:"matrix",vertices:"vertex",funguses:"fungus",fungi:"fungus",cactuses:"cactus",cacti:"cactus",
    nuclei:"nucleus",radii:"radius",stimuli:"stimulus",syllabuses:"syllabus",syllabi:"syllabus",
    leaves:"leaf",knives:"knife",lives:"life",wives:"wife",wolves:"wolf",shelves:"shelf",loaves:"loaf",halves:"half",calves:"calf",elves:"elf",selves:"self",thieves:"thief",scarves:"scarf",scarfs:"scarf",hooves:"hoof",hoofs:"hoof",sheaves:"sheaf"
  });
  const INVARIANT_NOUNS=new Set(["sheep","deer","fish","species","series","aircraft","offspring","means","salmon","trout"]);
  const UNCOUNTABLE_NOUNS=new Set(["advice","information","knowledge","equipment","furniture","research","traffic","luggage","money","news","social media","progress","work","software","water","milk","rice","sugar","music","homework","evidence","assistance","awareness","courage","honesty","safety","weather","bread","coffee","tea","meat","feedback","damage","education","employment","machinery","stationery","accommodation","baggage","scenery","jewellery","jewelry","pollution","health","fun","patience","permission","behaviour","behavior","acoustics","cladistics","hermeneutics","kinematics","kinetics","mathematics","pharmacokinetics","politics","psychometrics","semiotics","statistics","thermodynamics","debris"]);
  const F_TO_VES=new Set(["leaf","knife","life","wife","wolf","shelf","loaf","half","calf","elf","self","thief","scarf","hoof","sheaf"]);
  const O_TO_OES=new Set(["potato","tomato","hero","echo","torpedo","veto"]);
  function regularPlural(base){
    if(/[^aeiou]y$/i.test(base))return base.slice(0,-1)+"ies";
    if(/sis$/i.test(base))return base.slice(0,-2)+"es";
    if(/(?:s|x|z|ch|sh)$/i.test(base))return base+"es";
    if(F_TO_VES.has(base))return base.slice(0,-1)+"ves";
    if(base.endsWith("fe")&&F_TO_VES.has(base.slice(0,-2)+"f"))return base.slice(0,-2)+"ves";
    if(O_TO_OES.has(base))return base+"es";
    return base+"s";
  }
  function nounForms(word,courseCode="en",language="en"){
    const base=String(word||"").trim().toLowerCase();
    if(!base||courseCode!=="en"||UNCOUNTABLE_NOUNS.has(base))return null;
    const labels=NOUN_FORM_LABELS[language]||NOUN_FORM_LABELS.en;
    if(PLURAL_NOUN_TO_SINGULAR[base])return [[labels[0],PLURAL_NOUN_TO_SINGULAR[base]],[labels[1],base]];
    const plural=INVARIANT_NOUNS.has(base)?base:(IRREGULAR_NOUNS[base]||regularPlural(base));
    return [[labels[0],base],[labels[1],plural]];
  }
  function wordForms(word,part,courseCode="en",language="en"){
    const p=String(part||"").toLowerCase();
    if(/\bverb\b/.test(p))return verbForms(word,courseCode,language);
    if(/\bnoun\b/.test(p))return nounForms(word,courseCode,language);
    return null;
  }
  const WORD_FORM_NOTES=Object.freeze({
    en:"The -ing form can function as a present participle or a gerund. It does not, by itself, express future time.",
    zh:"-ing 形式可用作现在分词或动名词；它本身并不表示将来时间。",
    ms:"Bentuk -ing boleh berfungsi sebagai partisipel kini atau gerund (bentuk kata kerja yang digunakan sebagai kata nama). Bentuk ini sendiri tidak menyatakan masa hadapan."
  });
  function wordFormNote(language="en"){
    return WORD_FORM_NOTES[language]||WORD_FORM_NOTES.en;
  }
  const FORM_LABELS=Object.freeze({
    en:["Base form","Third-person singular","Past tense","Past participle","-ing form"],
    zh:["基本形式","第三人称单数","过去式","过去分词","-ing 形式"],
    ms:["Kata dasar","Orang ketiga tunggal","Bentuk lampau","Partisipel lampau","Bentuk -ing"]
  });
  const NOUN_FORM_LABELS=Object.freeze({en:["Singular","Plural"],zh:["单数","复数"],ms:["Tunggal","Jamak"]});
  const RELATION_LABELS = Object.freeze({
    en:{base:"Base word",negative:"Negative form",opposite:"Opposite / reversal",noun:"Noun",adjective:"Adjective",adverb:"Adverb",verb:"Verb"},
    zh:{base:"基本词",negative:"否定形式",opposite:"相反或逆向形式",noun:"名词",adjective:"形容词",adverb:"副词",verb:"动词"},
    ms:{base:"Kata dasar",negative:"Bentuk negatif",opposite:"Bentuk berlawanan / songsangan",noun:"Kata nama",adjective:"Kata sifat",adverb:"Kata keterangan",verb:"Kata kerja"}
  });
  const PART_LABELS = Object.freeze({
    en:{noun:"noun",verb:"verb",adjective:"adjective",adverb:"adverb"},
    zh:{noun:"名词",verb:"动词",adjective:"形容词",adverb:"副词"},
    ms:{noun:"kata nama",verb:"kata kerja",adjective:"kata sifat",adverb:"kata keterangan"}
  });

  function loadScript(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=src;script.async=false;
      script.onload=resolve;
      script.onerror=()=>{script.remove();reject(new Error("English Dictionary detail data could not be loaded."));};
      document.head.appendChild(script);
    });
  }
  function ensureFamilyData(){
    if(window.SWIFT_ENGLISH_WORD_FAMILIES_U36?.families)return Promise.resolve();
    if(!familyDataPromise)familyDataPromise=loadScript(familyDataUrl).catch(error=>{familyDataPromise=null;throw error;});
    return familyDataPromise;
  }
  function ensureStyles(){
    if(document.querySelector('link[data-swift-english-detail="u36"]'))return Promise.resolve();
    if(!stylePromise)stylePromise=new Promise((resolve,reject)=>{
      const link=document.createElement("link");
      link.rel="stylesheet";link.href=styleUrl;link.dataset.swiftEnglishDetail="u36";
      link.onload=resolve;link.onerror=()=>{link.remove();stylePromise=null;reject(new Error("English Dictionary detail styles could not be loaded."));};
      document.head.appendChild(link);
    });
    return stylePromise;
  }
  function localizedDefinition(entry,language){
    if(language==="zh")return entry.definitionZh||entry.definition||"";
    if(language==="ms")return entry.definitionMs||entry.definition||"";
    return entry.definition||"";
  }
  const MORPHEME_TERM_TRANSLATIONS=Object.freeze({
    zh:[
      ["historical -ure derivation from the same Latin root","源自相同拉丁词根的历史 -ure 派生形式"],
      ["derived noun from resolve (stem change)","由 resolve 派生的名词（词干变化）"],
      ["-er suffix (person noun)","-er 后缀（表示人的名词）"],
      ["historical derivation from the same Latin root","源自相同拉丁词根的历史派生"],
      ["British English -ce / -se distinction","英式英语 -ce / -se 区别"],
      ["noun derived from behave; British English spelling","由 behave 派生的名词；英式英语拼写"],
      ["irregular spelling change (-ise to -ice); uncountable noun","不规则拼写变化（-ise 至 -ice）；不可数名词"],
      ["irregular related form (ablaut)","不规则相关形式（元音交替）"],
      ["irregular spelling and stem change","不规则拼写和词干变化"],
      ["irregular past form","不规则过去式"],
      ["irregular related noun with stem change","词干变化的相关不规则名词"],
      ["irregular derivation with stem and spelling change","词干和拼写变化的不规则派生"],
      ["irregular noun derivation with stem and spelling change","词干和拼写变化的不规则名词派生"],
      ["derived noun","派生名词"],["uncountable noun","不可数名词"],
      ["class → classify → classification (-ification derivation)","class → classify → classification（-ification 派生）"],
      ["prefixes","前缀"],["suffixes","后缀"],
      ["from the same Latin root","源自相同的拉丁词根"],
      ["y-to-i spelling change","y→i 拼写变化"],
      ["with final-e deletion","删除词尾 e"],["final-e deletion","词尾 e 脱落"],
      ["with spelling change","伴随拼写变化"],["spelling change","拼写变化"],
      ["spelling adjustment","拼写调整"],["stem and spelling change","词干和拼写变化"],
      ["consonant doubling","辅音双写"],["stem change","词干变化"],
      ["British English","英式英语"],["US spelling","美式拼写"],["UK spelling","英式拼写"],
      ["uncountable","不可数"],["comparative","比较级"],["distinction","区别"],
      ["ablaut","元音交替"],["irregular","不规则"],["related","相关"],
      ["derived","派生的"],["deletion","脱落"],["adjustment","调整"],
      ["doubling","双写"],["consonant","辅音"],["spelling","拼写"],
      ["ending","词尾"],["past","过去"],["form","形式"],["noun","名词"],
      ["adjective","形容词"],["with","伴随"],
      ["prefix","前缀"],["suffix","后缀"],["compound","复合词"],["derivation","派生"],["root","词根"]
    ],
    ms:[
      ["historical -ure derivation from the same Latin root","bentuk terbitan sejarah -ure daripada akar Latin yang sama"],
      ["derived noun from resolve (stem change)","kata nama terbitan daripada resolve (perubahan pangkal kata)"],
      ["-er suffix (person noun)","akhiran -er (kata nama yang merujuk kepada orang)"],
      ["historical derivation from the same Latin root","terbitan sejarah daripada akar Latin yang sama"],
      ["British English -ce / -se distinction","perbezaan -ce / -se dalam Bahasa Inggeris British"],
      ["noun derived from behave; British English spelling","kata nama terbitan daripada behave; ejaan Bahasa Inggeris British"],
      ["irregular spelling change (-ise to -ice); uncountable noun","perubahan ejaan tidak sekata (-ise kepada -ice); kata nama tidak boleh dikira"],
      ["irregular related form (ablaut)","bentuk berkaitan tidak sekata (ablaut, iaitu pergantian vokal)"],
      ["irregular spelling and stem change","perubahan ejaan dan pangkal kata yang tidak sekata"],
      ["irregular past form","bentuk lampau tidak sekata"],
      ["irregular related noun with stem change","kata nama berkaitan tidak sekata dengan perubahan pangkal kata"],
      ["irregular derivation with stem and spelling change","terbitan tidak sekata dengan perubahan pangkal kata dan ejaan"],
      ["irregular noun derivation with stem and spelling change","terbitan kata nama tidak sekata dengan perubahan pangkal kata dan ejaan"],
      ["derived noun","kata nama terbitan"],["uncountable noun","kata nama tidak boleh dikira"],
      ["class → classify → classification (-ification derivation)","class → classify → classification (terbitan -ification)"],
      ["prefixes","awalan"],["suffixes","akhiran"],
      ["from the same Latin root","daripada akar Latin yang sama"],
      ["y-to-i spelling change","perubahan ejaan y kepada i"],
      ["with final-e deletion","pengguguran e akhir"],["final-e deletion","pengguguran e akhir"],
      ["with spelling change","dengan perubahan ejaan"],["spelling change","perubahan ejaan"],
      ["spelling adjustment","pelarasan ejaan"],["stem and spelling change","perubahan pangkal kata dan ejaan"],
      ["consonant doubling","penggandaan konsonan"],["stem change","perubahan pangkal kata"],
      ["British English","Bahasa Inggeris British"],["US spelling","ejaan Amerika"],["UK spelling","ejaan British"],
      ["uncountable","tidak boleh dikira"],["comparative","darjah perbandingan"],["distinction","perbezaan"],
      ["ablaut","ablaut (pergantian vokal)"],["irregular","tidak sekata"],["related","berkaitan"],
      ["derived","terbitan"],["deletion","pengguguran"],["adjustment","pelarasan"],
      ["doubling","penggandaan"],["consonant","konsonan"],["spelling","ejaan"],
      ["ending","akhiran"],["past","lampau"],["form","bentuk"],["noun","kata nama"],
      ["adjective","kata sifat"],["with","dengan"],
      ["prefix","awalan"],["suffix","akhiran"],["compound","kata majmuk"],["derivation","terbitan"],["root","akar kata"]
    ]
  });
  function localizedMorpheme(value,language="en"){
    let result=String(value||"");
    for(const [source,target] of MORPHEME_TERM_TRANSLATIONS[language]||[]){
      result=result.split(source).join(target);
    }
    return result;
  }
  function localizedRelation(member,language){
    const labels=RELATION_LABELS[language]||RELATION_LABELS.en;
    const part=String(member.entry?.part||"").toLowerCase().split(/[ /]/)[0];
    const relation=labels[member.relation]||labels[part]||member.relation||"Related form";
    return [localizedMorpheme(member.morpheme,language),relation].filter(Boolean).join(" · ");
  }
  function renderFamilies(host,section,item,entries,language,onSelectWord){
    host.replaceChildren();
    const data=window.SWIFT_ENGLISH_WORD_FAMILIES_U36;
    const entryIndex=new Map((Array.isArray(entries)?entries:[]).map(entry=>[String(entry?.word||"").toLowerCase(),entry]));
    const matching=(data?.families||[]).filter(family=>(family.members||[]).some(member=>String(member.word).toLowerCase()===String(item.word).toLowerCase()));
    const families=matching.map(family=>({
      ...family,
      members:(family.members||[]).map(member=>({
        ...member,
        entry:entryIndex.get(String(member.word).toLowerCase())||(
          member.entry?{...member.entry,word:member.word,course:"en",id:"u36.en.family."+member.word}:null
        )
      })).filter(member=>member.entry)
    })).filter(family=>family.members.length>1);
    if(!families.length){section.hidden=true;return;}
    section.hidden=false;
    for(const family of families){
      const group=document.createElement("section");group.className="english-word-family-group";
      const heading=document.createElement("h4");heading.className="english-word-family-heading";heading.textContent=family.title||"Word family";group.appendChild(heading);
      const list=document.createElement("div");list.className="english-word-family-members";
      for(const member of family.members){
        const entry=member.entry,button=document.createElement("button");
        button.type="button";button.className="english-word-family-member";
        const meaning=localizedDefinition(entry,language);
        button.setAttribute("aria-label",[entry.word,localizedRelation(member,language),meaning].filter(Boolean).join(" — "));
        const word=document.createElement("strong");word.textContent=entry.word;
        const relation=document.createElement("small");relation.className="english-word-family-relation";relation.textContent=localizedRelation(member,language);
        const definition=document.createElement("span");definition.className="english-word-family-meaning";definition.textContent=meaning;
        button.append(word,relation,definition);
        button.addEventListener("click",()=>onSelectWord?.(entry));
        list.appendChild(button);
      }
      group.appendChild(list);host.appendChild(group);
    }
  }
  async function render(options){
    const {item,entries,translationLanguage="en",onSelectWord}=options||{};
    if(!item||!Array.isArray(entries))return;
    await Promise.all([ensureFamilyData(),ensureStyles()]);
    const section=document.getElementById("englishWordFamilySection");
    const host=document.getElementById("modalEnglishWordFamily");
    if(!section||!host)return;
    section.querySelector("h3").textContent=translationLanguage==="zh"?"Word Family · 词族":translationLanguage==="ms"?"Word Family · Keluarga Kata":"Word Family";
    renderFamilies(host,section,item,entries,translationLanguage,onSelectWord);
  }
  window.SwiftEnglishDictionaryDetail=Object.freeze({verbForms,nounForms,wordForms,wordFormNote,localizedMorpheme,render,renderFamilies});
})();
