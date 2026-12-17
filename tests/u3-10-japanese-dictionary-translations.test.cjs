const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const read=relative=>fs.readFileSync(path.resolve(__dirname,"..",relative),"utf8");

function loadDictionaryOverlay(){
  const window={};
  const sandbox={window};
  for(const file of [
    "data/languages/english-dictionary.js",
    "data/languages/chinese-dictionary.js",
    "data/languages/malay-dictionary.js",
    "data/languages/japanese-dictionary-translations.js",
    "js/core/dictionary-translation-overlay.js"
  ])vm.runInNewContext(read(file),sandbox,{filename:file});
  return window;
}

test("Japanese Dictionary overlay maps headwords, definitions and examples for all existing courses",()=>{
  const window=loadDictionaryOverlay();
  const samples=[
    {code:"en",entries:window.SWIFT_ENGLISH_BASE_DICTIONARY,word:"aberration",headword:"異常・逸脱"},
    {code:"zh",entries:window.SWIFT_CHINESE_BASE_DICTIONARY,word:"一",headword:"一（いち・ひとつ）"},
    {code:"ms",entries:window.SWIFT_MALAY_DICTIONARY,word:"ada",headword:"ある・存在する・持っている"}
  ];
  for(const sample of samples){
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(sample.entries,sample.code);
    const entry=sample.entries.find(item=>item.word===sample.word);
    assert.equal(entry.headwordTranslations.ja,sample.headword);
    assert.ok(entry.definitionJa);
    assert.ok(entry.examplesJa?.length);
    assert.equal(entry.translationStatus.ja,"machine_assisted_draft");
    assert.ok(coverage.translatedEntries>=1,"coverage includes the requested sample and any additional translated records");
    assert.equal(coverage.complete,true,"Japanese Dictionary coverage is complete for all three existing courses");
  }
  const malay=window.SWIFT_MALAY_DICTIONARY.find(item=>item.word==="ada");
  assert.equal(malay.senses.filter(sense=>sense.definitionJa).length,2);
});

test("Japanese Dictionary assets are routed lazily for all three source courses",()=>{
  const loader=read("js/core/content-loader.js");
  for(const pair of ["en|ja","zh|ja","ms|ja"]){
    const match=loader.match(new RegExp('"' + pair.replace("|","\\|") + '"\\s*:\\s*Object\\.freeze\\(\\{([\\s\\S]*?)\\}\\)'));
    assert.ok(match,pair+" pair is registered");
    assert.match(match[1],/dictionary:/);
    assert.match(match[1],/japanese-dictionary-translations\.js/);
  }
  assert.match(loader,/applyJapanese\(entries, code\)/);
  assert.match(loader,/\"zh\\|ja\"[\\s\\S]*?japanese-chinese-dictionary-tranche-01/);
});


test("Japanese Dictionary content tranche adds sense-complete records for all three courses",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["ability","abiotic","ablation","abrogate","abscission"]],
    ["zh",["三","上","不","两","中"]],
    ["ms",["air","ajar","anak"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:code==="zh"?window.SWIFT_CHINESE_BASE_DICTIONARY:window.SWIFT_MALAY_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      assert.ok(entry,code+":"+word+" exists in the source dictionary");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" has a Japanese headword");
      const senses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
      for(const sense of senses){
        assert.ok(sense.definitionJa||sense.translations?.ja,code+":"+word+" sense has Japanese definition");
        assert.ok(sense.examplesJa?.length,code+":"+word+" sense has Japanese example");
      }
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" coverage count includes every declared record");
  }
});


test("Japanese Dictionary second tranche preserves all source senses for common vocabulary",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["ability","abiotic","ablation","abrogate","abscission","aberration","abundant","accept","access","accurate","achieve","stumble","subtle","successful","suggest","sulk","summary","support","supportive","surge","syncretism","synecdoche","tap","taphonomy","taxonomy","telemetry","teleology","temporary","tense","tessellation","thanatology","therefore","timid","timing","tolerant","tremble","trust","typical","usual","value","various","version","worthwhile"]],
    ["zh",["一","三","上","不","两","中","也","买","了","二","人"]],
    ["ms",["ada","air","ajar","anak","baik","baca","bahasa","bantu","besar","kakak","nenek","datuk","suami","isteri","bayi","rakan","guru","murid","pelajar","pensyarah","kelas","pen","pensel","kertas","sosej","sarapan","makan tengah hari","makan malam","kopi"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:code==="zh"?window.SWIFT_CHINESE_BASE_DICTIONARY:window.SWIFT_MALAY_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" Japanese headword exists");
      const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves sense count");
      sourceSenses.forEach((sense,index)=>{
        assert.ok(sense.definitionJa,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(sense.examplesJa?.length,code+":"+word+" sense "+index+" has Japanese examples");
      });
    }
    assert.ok(coverage.translatedEntries>=words.length);
  }
});


test("Japanese Dictionary details translate part-of-speech labels without changing source filters",()=>{
  const window=loadDictionaryOverlay();
  const en=window.SWIFT_ENGLISH_BASE_DICTIONARY.find(item=>item.word==="accept");
  const zh=window.SWIFT_CHINESE_BASE_DICTIONARY.find(item=>item.word==="了");
  const ms=window.SWIFT_MALAY_DICTIONARY.find(item=>item.word==="baik");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_ENGLISH_BASE_DICTIONARY,"en");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_CHINESE_BASE_DICTIONARY,"zh");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_MALAY_DICTIONARY,"ms");
  assert.equal(en.part,"verb");
  assert.equal(en.partJa,"動詞");
  assert.equal(zh.partJa,"中国語の語彙");
  assert.equal(ms.partJa,"形容詞");
  assert.ok(en.senses.every(sense=>sense.partJa==="動詞"));
  const html=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
  assert.match(html,/item\.partJa \|\| item\.part/);
  assert.match(html,/sense\.partJa \|\| item\.partJa/);
});


test("Japanese Dictionary third tranche covers ten more words per source course",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["add","admire","admit","adore","advantage","advice","afford","allow","alternative","although"]],
    ["zh",["从","他","会","住","你","再","出","别","到","力"]],
    ["ms",["boleh","buku","datang","dengan","kawan","makan","minum","pergi","rumah","sekolah"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:code==="zh"?window.SWIFT_CHINESE_BASE_DICTIONARY:window.SWIFT_MALAY_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" has a Japanese headword");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      sourceSenses.forEach((sense,index)=>{
        assert.ok(sense.definitionJa,code+":"+word+" sense "+index+" has a Japanese definition");
        assert.ok(sense.examplesJa?.length,code+":"+word+" sense "+index+" has Japanese examples");
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" coverage includes the complete tranche");
  }
});


test("Japanese Chinese Dictionary detail view translates structure and related words",()=>{
  const window=loadDictionaryOverlay();
  const entry=window.SWIFT_CHINESE_BASE_DICTIONARY.find(item=>item.word==="一");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_CHINESE_BASE_DICTIONARY,"zh");
  assert.ok(entry.breakdownJa);
  assert.ok(entry.relatedJa);
  const html=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
  assert.match(html,/item\.breakdownJa/);
  assert.match(html,/item\.relatedJa/);
  assert.match(html,/ピンイン/);
  assert.match(html,/関連語/);
});


test("Japanese Chinese Dictionary entries translate structure notes and related words",()=>{
  const window=loadDictionaryOverlay();
  const entries=window.SWIFT_CHINESE_BASE_DICTIONARY;
  const records=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh;
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  const translated=Object.keys(records);
  assert.ok(translated.length>=21,"the current Japanese Chinese Dictionary tranche is present");
  let baseDictionaryMatches=0;
  for(const word of translated){
    const entry=entries.find(item=>item.word===word);
    if(!entry)continue; // Discovery-only characters are translated through the Daily Learning Dictionary fallback.
    baseDictionaryMatches++;
    assert.ok(entry.breakdownJa,word+" has Japanese character-structure guidance");
    assert.ok(entry.relatedJa,word+" has Japanese related-word guidance");
  }
  assert.ok(baseDictionaryMatches>=21,"all existing Chinese Dictionary entries retain Japanese structure and related-word guidance");
});


test("Japanese Dictionary Discovery tranche translates ten Chinese characters and ten Malay words",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["zh",["八","帮","包","备","比","边","常","场","唱","次"]],
    ["ms",["murah","mahal","bayaran","jual","kedai","pasar","pasar raya","resit","bil","bank"]]
  ];
  const chineseWindow={};
  vm.runInNewContext(read("data/chinese-daily-learning.js"),{window:chineseWindow});
  const chineseDiscovery=chineseWindow.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  for(const word of cases[0][1]){
    const entry=chineseDiscovery.find(item=>item.word===word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
    assert.ok(entry,"zh:"+word+" exists in the Chinese Discovery pool");
    assert.ok(record?.headword,"zh:"+word+" has Japanese headword translation");
    assert.ok(record.senses?.[0]?.definition,"zh:"+word+" has Japanese definition");
    assert.ok(record.senses?.[0]?.examples?.length,"zh:"+word+" has Japanese examples");
    assert.ok(record.breakdown,"zh:"+word+" has Japanese structure guidance");
    assert.ok(record.related,"zh:"+word+" has Japanese related-word guidance");
  }
  const malayEntries=window.SWIFT_MALAY_DICTIONARY;
  const malayCoverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(malayEntries,"ms");
  for(const word of cases[1][1]){
    const entry=malayEntries.find(item=>item.word===word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
    assert.ok(entry,"ms:"+word+" exists in source Dictionary");
    assert.ok(record?.headword,"ms:"+word+" has Japanese headword translation");
    assert.ok(entry.headwordTranslations?.ja,"ms:"+word+" overlay writes Japanese headword");
    assert.ok(entry.definitionJa,"ms:"+word+" overlay writes Japanese definition");
    assert.ok(entry.examplesJa?.length,"ms:"+word+" overlay writes Japanese examples");
  }
  assert.ok(malayCoverage.translatedEntries>=cases[1][1].length,"Malay coverage includes all ten Discovery records");
});


test("Japanese Dictionary covers all 93 Malay Daily Discovery catalogue words",()=>{
  const window=loadDictionaryOverlay();
  const runtime=read("daily-learning.js");
  const start=runtime.indexOf("const MALAY_DAILY_DISCOVERY_APPROVED_WORDS");
  const open=runtime.indexOf("[",start),end=runtime.indexOf("];",open);
  const slugs=[...runtime.slice(open,end).matchAll(/"([^"]+)"/g)].map(match=>match[1]);
  const entries=window.SWIFT_MALAY_DICTIONARY;
  const slugify=value=>String(value||"").trim().toLowerCase().replace(/\s+/g,"-");
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
  assert.equal(slugs.length,93,"approved Malay Daily Discovery catalogue remains 93 words");
  for(const slug of slugs){
    const entry=entries.find(item=>slugify(item.word)===slug);
    assert.ok(entry,slug+" source Dictionary entry exists");
    assert.ok(entry.headwordTranslations?.ja,slug+" has Japanese headword support");
    assert.ok(entry.definitionJa,slug+" has Japanese definition support");
    assert.ok(entry.examplesJa?.length,slug+" has Japanese example support");
  }
  assert.ok(coverage.translatedEntries>=93,"all approved Malay Discovery entries are Japanese-supported");
});


test("Japanese Chinese Daily Discovery tranche two covers ten more characters",()=>{
  const window=loadDictionaryOverlay();
  vm.runInNewContext(read("data/chinese-daily-learning.js"),{window});
  const discovery=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const words=["打","大","地","弟","第","点","动","都","饿","儿"];
  for(const word of words){
    const source=discovery.find(item=>item.word===word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
    assert.ok(source,"Chinese Discovery source includes "+word);
    assert.ok(record?.headword,word+" has Japanese headword");
    assert.ok(record.senses?.[0]?.definition,word+" has Japanese definition");
    assert.ok(record.senses?.[0]?.examples?.length,word+" has Japanese examples");
    assert.ok(record.breakdown,word+" has Japanese character structure");
    assert.ok(record.related,word+" has Japanese related words");
  }
});


test("Japanese Chinese Daily Discovery tranche three covers ten more characters",()=>{
  const window=loadDictionaryOverlay();
  vm.runInNewContext(read("data/chinese-daily-learning.js"),{window});
  const discovery=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const words=["放","飞","非","分","干","高","告","歌","馆","贵"];
  for(const word of words){
    assert.ok(discovery.find(item=>item.word===word),"Chinese Discovery source includes "+word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
    assert.ok(record?.headword,word+" has Japanese headword");
    assert.ok(record.senses?.[0]?.definition,word+" has Japanese definition");
    assert.ok(record.senses?.[0]?.examples?.length,word+" has Japanese examples");
    assert.ok(record.breakdown,word+" has Japanese character structure");
    assert.ok(record.related,word+" has Japanese related words");
  }
});

test("Japanese Dictionary expansion covers ten further English and ten Chinese source entries",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["adapt","adaptable","allometry","allosteric","amaze","anachronism","analyze","anastomosis","animation","anomie"]],
    ["zh",["半","去","口","只","吃","听","呢","和","哪","喝"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" overlay writes Japanese headword");
      assert.ok(entry.definitionJa,code+":"+word+" overlay writes Japanese definition");
      assert.ok(entry.examplesJa?.length,code+":"+word+" overlay writes Japanese examples");
      assert.ok(entry.translationStatus?.ja,code+":"+word+" is marked as a Japanese draft");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      for(const field of ["breakdown","related"]){
        assert.ok(record[field],code+":"+word+" has "+field);
        assert.match(record[field],/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" "+field+" is Japanese");
      }
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(translated.examples?.length,code+":"+word+" sense "+index+" has Japanese examples");
        assert.equal(sense.examples?.length,translated.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" overlays Japanese definition");
        translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" Japanese Dictionary coverage includes the full tranche");
  }
});

test("Japanese Dictionary expansion adds ten further English and Chinese source entries",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["apocryphal","apodictic","apologise","apologize","apoptosis","apparently","appear","application","appointment","appreciate"]],
    ["zh",["回","在","多","女","她","好","字","学","它","安"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" overlay writes Japanese headword");
      assert.ok(entry.definitionJa,code+":"+word+" overlay writes Japanese definition");
      assert.ok(entry.examplesJa?.length,code+":"+word+" overlay writes Japanese examples");
      assert.ok(entry.translationStatus?.ja,code+":"+word+" is marked as a Japanese draft");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      for(const field of ["breakdown","related"]){
        assert.ok(record[field],code+":"+word+" has "+field);
        assert.match(record[field],/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" "+field+" is Japanese");
      }
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(translated.examples?.length,code+":"+word+" sense "+index+" has Japanese examples");
        assert.equal(sense.examples?.length,translated.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" overlays Japanese definition");
        translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" Japanese Dictionary coverage includes the full tranche");
  }
});

test("Japanese Dictionary expansion adds ten more English and Chinese source entries",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["approach","apprehensive","arbitrage","archival","argue","arrange","arrive","ascertain","assume","asymptotic"]],
    ["zh",["家","对","小","少","岁","工","差","年","开","当"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" overlay writes Japanese headword");
      assert.ok(entry.definitionJa,code+":"+word+" overlay writes Japanese definition");
      assert.ok(entry.examplesJa?.length,code+":"+word+" overlay writes Japanese examples");
      assert.ok(entry.translationStatus?.ja,code+":"+word+" is marked as a Japanese draft");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      for(const field of ["breakdown","related"]){
        assert.ok(record[field],code+":"+word+" has "+field);
        assert.match(record[field],/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" "+field+" is Japanese");
      }
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(translated.examples?.length,code+":"+word+" sense "+index+" has Japanese examples");
        assert.equal(sense.examples?.length,translated.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" overlays Japanese definition");
        translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" Japanese Dictionary coverage includes the full tranche");
  }
});

test("Japanese Dictionary expansion adds ten more Malaysian Standard Malay headwords",()=>{
  const window=loadDictionaryOverlay();
  const words=["jambatan","sungai","pantai","laut","pulau","hutan","pokok","nasi","roti","ikan"];
  const entries=window.SWIFT_MALAY_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
  for(const word of words){
    const entry=entries.find(item=>item.word===word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
    const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
    assert.ok(entry,"ms:"+word+" source exists");
    assert.ok(record?.headword,"ms:"+word+" Japanese headword exists");
    assert.equal(record.senses.length,sourceSenses.length,"ms:"+word+" preserves every source sense");
    assert.ok(entry.headwordTranslations?.ja,"ms:"+word+" overlay writes Japanese headword");
    assert.ok(entry.definitionJa,"ms:"+word+" overlay writes Japanese definition");
    assert.ok(entry.examplesJa?.length,"ms:"+word+" overlay writes Japanese examples");
    assert.equal(record.examples?.length,entry.examples?.length,"ms:"+word+" preserves entry-level example count");
    assert.equal(entry.examplesJa?.length,entry.examples?.length,"ms:"+word+" overlays every entry-level example");
    assert.ok(entry.translationStatus?.ja,"ms:"+word+" is marked as a Japanese draft");
    assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" headword is Japanese");
    sourceSenses.forEach((sense,index)=>{
      const translated=record.senses[index];
      assert.ok(translated.definition,"ms:"+word+" sense "+index+" has Japanese definition");
      assert.ok(translated.examples?.length,"ms:"+word+" sense "+index+" has Japanese examples");
      assert.equal(sense.examples?.length,translated.examples.length,"ms:"+word+" sense "+index+" preserves example count; source="+JSON.stringify(sense.examples)+" translated="+JSON.stringify(translated.examples));
      assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" sense "+index+" overlays Japanese definition");
      translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" sense "+index+" example is Japanese"));
    });
  }
  assert.ok(coverage.translatedEntries>=words.length,"Malay Dictionary coverage includes the full tranche");
});

test("Japanese Dictionary expansion adds another ten English, Chinese and Malay entries",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["attempt","attend","atavism","autochthonous","autopoiesis","available","avoid","aware","awkward","balance"]],
    ["zh",["很","得","心","忙","快","想","慢","懂","我","手"]],
    ["ms",["sayur","telur","susu","gula","pintu","tingkap","lantai","bumbung","dinding","katil"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:code==="zh"?window.SWIFT_CHINESE_BASE_DICTIONARY:window.SWIFT_MALAY_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" overlay writes Japanese headword");
      assert.ok(entry.definitionJa,code+":"+word+" overlay writes Japanese definition");
      assert.ok(entry.examplesJa?.length,code+":"+word+" overlay writes Japanese examples");
      assert.ok(entry.translationStatus?.ja,code+":"+word+" is marked as a Japanese draft");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      if(code==="en"){
        for(const field of ["breakdown","related"]){
          assert.ok(record[field],code+":"+word+" has "+field);
          assert.match(record[field],/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" "+field+" is Japanese");
        }
      }
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(translated.examples?.length,code+":"+word+" sense "+index+" has Japanese examples");
        assert.equal(sense.examples?.length,translated.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" overlays Japanese definition");
        translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" coverage includes the full tranche");
  }
});

test("Japanese Dictionary completes all remaining Malaysian Standard Malay headwords",()=>{
  const window=loadDictionaryOverlay();
  const words=["pasar raya","balai polis","pejabat pos","e-mel","lapangan terbang","meja","kerusi","lampu","kipas","peti sejuk","mesin basuh","pakaian","kasut","payung","sabun","tuala","mandi","senyum","ketawa"];
  const entries=window.SWIFT_MALAY_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
  for(const word of words){
    const entry=entries.find(item=>item.word===word);
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
    const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
    assert.ok(entry,"ms:"+word+" source exists");
    assert.ok(record?.headword,"ms:"+word+" Japanese headword exists");
    assert.equal(record.senses.length,sourceSenses.length,"ms:"+word+" preserves every source sense");
    assert.ok(entry.headwordTranslations?.ja,"ms:"+word+" overlay writes Japanese headword");
    assert.ok(entry.definitionJa,"ms:"+word+" overlay writes Japanese definition");
    assert.ok(entry.examplesJa?.length,"ms:"+word+" overlay writes Japanese examples");
    assert.equal(record.examples?.length,entry.examples?.length,"ms:"+word+" preserves entry-level example count");
    assert.equal(entry.examplesJa?.length,entry.examples?.length,"ms:"+word+" overlays every entry-level example");
    assert.ok(entry.translationStatus?.ja,"ms:"+word+" is marked as a Japanese draft");
    assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" headword is Japanese");
    sourceSenses.forEach((sense,index)=>{
      const translated=record.senses[index];
      assert.ok(translated.definition,"ms:"+word+" sense "+index+" has Japanese definition");
      assert.ok(translated.examples?.length,"ms:"+word+" sense "+index+" has Japanese examples");
      assert.equal(sense.examples?.length,translated.examples.length,"ms:"+word+" sense "+index+" preserves sense-level example count");
      assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" sense "+index+" overlays Japanese definition");
      translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"ms:"+word+" sense "+index+" example is Japanese"));
    });
  }
  assert.ok(coverage.translatedEntries>=words.length,"Malay Dictionary coverage includes the final tranche");
});

test("Japanese Dictionary adds another ten English and Chinese headwords",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["anthropogenic","anxious","barely","baroclinic","baroque","basically","beam","beckon","behave","believable"]],
    ["zh",["把","方","日","明","是","更","有","本","来","水"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      assert.ok(entry.headwordTranslations?.ja,code+":"+word+" overlay writes Japanese headword");
      assert.ok(entry.definitionJa,code+":"+word+" overlay writes Japanese definition");
      assert.ok(entry.examplesJa?.length,code+":"+word+" overlay writes Japanese examples");
      assert.ok(entry.translationStatus?.ja,code+":"+word+" is marked as a Japanese draft");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      for(const field of ["breakdown","related"]){
        assert.ok(record[field],code+":"+word+" has "+field);
        assert.match(record[field],/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" "+field+" is Japanese");
      }
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(translated.examples?.length,code+":"+word+" sense "+index+" has Japanese examples");
        assert.equal(sense.examples?.length,translated.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.match(sense.definitionJa,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" overlays Japanese definition");
        translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" coverage includes the full tranche");
  }
});


test("Japanese Dictionary expansion tranche 02 covers ten more English and Chinese headwords",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["benthic","bewildered","bifurcation","bioaccumulation","bioavailability","biogeography","biomagnification","biomimicry","birefringence","apocryphal"]],
    ["zh",["没","爱","猫","班","生","电","病","白","百","穿"]]
  ];
  for(const [code,words] of cases){
    const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      assert.ok(entry,code+":"+word+" exists in the source dictionary");
      assert.ok(record?.headword,code+":"+word+" has a Japanese headword");
      assert.ok(record?.breakdown&&record?.related,code+":"+word+" has localized detail fields");
      const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves sense count");
      sourceSenses.forEach((sense,index)=>{
        assert.ok(record.senses[index].definition,code+":"+word+" sense "+index+" has a Japanese definition");
        assert.equal(record.senses[index].examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
        assert.ok(sense.definitionJa&&sense.examplesJa?.length,code+":"+word+" sense "+index+" is overlaid");
        record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
      });
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" translation coverage includes the full tranche");
  }
});

test("Japanese Dictionary expansion tranche 03 covers 13 English and 18 Chinese entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["abundant","accretion","accurate","achievable","achieve","acoustics","actually","adaptable","admire","adore","advantage","advice","allometry","anachronism"]],
  ["zh",["也","买","二","人","从","他","住","你","再","出","别","到","力","半","去","口","吃","听"]]
 ];
 for(const [code,words] of cases){
  const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const entry=entries.find(item=>item.word===word),record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(entry,code+":"+word+" exists in source");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has localized details");
   const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves sense count");
   sourceSenses.forEach((sense,index)=>{
    assert.ok(record.senses[index].definition,code+":"+word+" has a translated definition");
    assert.equal(record.senses[index].examples.length,sense.examples.length,code+":"+word+" preserves example count");
    assert.ok(sense.definitionJa&&sense.examplesJa?.length,code+":"+word+" is applied by overlay");
    record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.ok(coverage.translatedEntries>=words.length,code+" reports all tranche entries");
 }
});

test("Japanese Dictionary expansion tranche 04 covers 20 English and 20 Chinese entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["allow","although","amaze","analyze","animation","anomie","anthropogenic","anxious","appear","application","appointment","appreciate","apprehensive","approach","archival","ascertain","assume","attempt","available","avoid"]],
  ["zh",["呢","和","哪","喝","回","在","多","女","她","好","字","学","它","安","家","对","小","少","岁","工"]]
 ];
 for(const [code,words] of cases){
  const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const entry=entries.find(item=>item.word===word),record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(entry,code+":"+word+" exists in source");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese detail fields");
   const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves sense count");
   sourceSenses.forEach((sense,index)=>{
    assert.ok(record.senses[index].definition,code+":"+word+" has a Japanese sense definition");
    assert.equal(record.senses[index].examples.length,sense.examples.length,code+":"+word+" preserves example count");
    assert.ok(sense.definitionJa&&sense.examplesJa?.length,code+":"+word+" is applied to runtime source");
    record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.ok(coverage.translatedEntries>=words.length,code+" reports the complete tranche");
 }
});

test("Japanese Dictionary source coverage reports unique source-backed entries without double-counting overrides",()=>{
 const window=loadDictionaryOverlay();
 const english=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_ENGLISH_BASE_DICTIONARY,"en");
 const chinese=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_CHINESE_BASE_DICTIONARY,"zh");
 assert.equal(english.totalEntries,810);
 assert.equal(english.translatedEntries,810);
 assert.equal(chinese.totalEntries,206);
 assert.equal(chinese.translatedEntries,206);
 assert.equal(english.missingEntries,0);
 assert.equal(chinese.missingEntries,0);
 const malay=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_MALAY_DICTIONARY,"ms");
 assert.equal(malay.totalEntries,650);
 assert.equal(malay.translatedEntries,650);
 assert.equal(malay.missingEntries,0);
});

test("Japanese Dictionary expansion tranche 05 covers 20 further English and 20 Chinese entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["believe","belong","benefit","blink","blush","bold","borrow","bother","boundary","brave","brief","bristle","brood","calm","candidate","capable","career","carefully","caress","cartography"]],
  ["zh",["的","看","等","给","能","茶","菜","要","言","说","请","谁","跟","路","车","还","这","道","那","钱"]]
 ];
 for(const [code,words] of cases){
  const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const entry=entries.find(item=>item.word===word),record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(entry,code+":"+word+" exists in source");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and detail copy");
   const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves source sense count");
   sourceSenses.forEach((sense,index)=>{
    assert.ok(record.senses[index].definition,code+":"+word+" has a Japanese definition");
    assert.equal(record.senses[index].examples.length,sense.examples.length,code+":"+word+" preserves example count");
    assert.ok(sense.definitionJa&&sense.examplesJa?.length,code+":"+word+" is applied by the overlay");
    record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.ok(coverage.translatedEntries>=words.length,code+" covers the complete tranche");
 }
});

test("Japanese Dictionary expansion tranche 06 covers 20 further English and 20 Chinese entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["catabolism","catalysis","certain","challenge","chelation","cherish","choice","chronometry","chronotope","chuckle","circadian","cladistics","clarify","clathrate","clearly","clutch","coercivity","cohort","collaborate","collaboration"]],
  ["zh",["错","长","门","零","饭","个","们","吗","吧","啊","早","晚","天","月","书","友","店","下","外","里"]]
 ];
 for(const [code,words] of cases){
  const entries=code==="en"?window.SWIFT_ENGLISH_BASE_DICTIONARY:window.SWIFT_CHINESE_BASE_DICTIONARY;
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const entry=entries.find(item=>item.word===word),record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(entry,code+":"+word+" exists in source");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese detail copy");
   const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves source senses");
   sourceSenses.forEach((sense,index)=>{
    assert.ok(record.senses[index].definition,code+":"+word+" has a Japanese definition");
    assert.equal(record.senses[index].examples.length,sense.examples.length,code+":"+word+" preserves example counts");
    assert.ok(sense.definitionJa&&sense.examplesJa?.length,code+":"+word+" is applied by the overlay");
    record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.ok(coverage.translatedEntries>=words.length,code+" covers all tranche entries");
 }
});


test("Japanese English Dictionary tranche 02 preserves every source sense and example count",()=>{
  const window=loadDictionaryOverlay();
  const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
  const words=["abundant","accept","access","accurate","achieve","active","actually","adapt","add","advice"];
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
  for(const word of words){
    const source=entries.find(entry=>entry.word===word);
    const translated=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
    assert.ok(source,word+" exists in the existing English source catalogue");
    assert.ok(translated?.headword,word+" has a Japanese headword translation");
    const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
    assert.equal(translated.senses.length,sourceSenses.length,word+" preserves the complete source sense count");
    sourceSenses.forEach((sense,index)=>{
      const examples=Array.isArray(sense.examples)&&sense.examples.length?sense.examples:source.examples||[];
      assert.equal(translated.senses[index].examples.length,examples.length,word+" sense "+index+" preserves source example count");
      assert.ok(translated.senses[index].definition,word+" sense "+index+" has a Japanese definition");
      assert.ok(translated.senses[index].examples.every(Boolean),word+" sense "+index+" has no empty Japanese examples");
    });
  }
  assert.ok(coverage.translatedEntries>=words.length,"coverage includes all tranche 02 entries");
});


test("Japanese English Dictionary expansion tranche 07 covers twenty additional source entries",()=>{
 const window=loadDictionaryOverlay();
 const words=["admit","afford","alternative","apologise","apologize","apparently","argue","arrange","arrive","attend","aware","awkward","balance","barely","beckon","behave","believable","colleague","comfort","communicate"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" exists in the source dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail copy");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"en:"+word+" headword is Japanese");
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves every entry-level example");
  assert.equal(record.senses.length,source.senses?.length||1,"en:"+word+" preserves the complete sense count");
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"en:"+word+" entry example is Japanese"));
  const sourceSenses=source.senses?.length?source.senses:[source];
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has a Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" sense "+index+" preserves example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"en:"+word+" sense "+index+" example is Japanese"));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"Japanese overlay counts all tranche 07 source entries");
});


test("Japanese Chinese Dictionary expansion tranche 07 adds twenty source-complete direction, family and action entries",()=>{
 const window=loadDictionaryOverlay();
 const words=["前","后","东","西","南","北","爸","妈","哥","姐","走","坐","站","写","读","问","答","睡","起","床"];
 const entries=window.SWIFT_CHINESE_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
  assert.ok(source,"zh:"+word+" exists in the source dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"zh:"+word+" has Japanese headword and detail copy");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"zh:"+word+" headword is Japanese");
  const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"zh:"+word+" preserves the source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"zh:"+word+" sense "+index+" has a Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"zh:"+word+" sense "+index+" preserves example count");
   assert.ok(sense.definitionJa&&sense.examplesJa?.length,"zh:"+word+" sense "+index+" is applied to the source record");
   assert.match(translated.definition,/[ぁ-ゖァ-ヺ一-龯]/u);
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=20,"Japanese Chinese Dictionary coverage includes all twenty new records");
});


test("Japanese Dictionary expansion tranche 08 covers 20 English, 20 Chinese and 20 Malay entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["commensalism","compare","compassionate","complain","complete","composed","compromise","concentrate","concomitant","confidence","confident","confirm","confound","confounding","confuse","conjugation","consider","considerate","consistent","console"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["zh",["前","后","东","西","南","北","爸","妈","哥","姐","走","坐","站","写","读","问","答","睡","起","床"],window.SWIFT_CHINESE_BASE_DICTIONARY,206],
  ["ms",["cari","cakap","cantik","cepat","cukup","dari","daripada","dia","dua","hari","hidup","ibu","jalan","jangan","juga","kecil","keluarga","kerja","kita","mereka"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" exists in the source Dictionary");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and detail copy");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
   assert.ok(Array.isArray(source.examples),code+":"+word+" source entry examples are present");
   assert.ok(Array.isArray(record.examples),code+":"+word+" has Japanese entry-level examples");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves source sense count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves source example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" Japanese coverage count is exact");
 }
});


test("Japanese Chinese Dictionary expansion tranche 08 adds twenty further source-backed everyday words",()=>{
 const window=loadDictionaryOverlay();
 const words=["衣","服","鞋","雨","风","火","山","石","田","木","米","肉","鱼","鸟","花","草","树","云","雪","窗"];
 const entries=window.SWIFT_CHINESE_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
  assert.ok(source,"zh:"+word+" exists in the source Dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"zh:"+word+" has Japanese headword and detail copy");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"zh:"+word+" preserves all source senses");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"zh:"+word+" sense "+index+" has a Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"zh:"+word+" preserves each source example");
   assert.ok(sense.definitionJa&&sense.examplesJa?.length,"zh:"+word+" has applied Japanese sense copy");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=20,"coverage includes all tranche 08 entries");
});


test("Japanese Chinese Dictionary expansion tranche 09 adds twenty-five source-complete home, body and daily-life entries",()=>{
 const window=loadDictionaryOverlay();
 const words=["房","校","医","院","药","蛋","牛","羊","猪","鸡","关","灯","纸","笔","桌","椅","杯","面","脚","头","眼","鼻","身","耳","牙","皮"];
 const entries=window.SWIFT_CHINESE_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
  assert.ok(source,"zh:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"zh:"+word+" has Japanese headword and detail guidance");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"zh:"+word+" preserves every source sense");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"zh:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"zh:"+word+" preserves source example count");
   assert.ok(sense.definitionJa&&sense.examplesJa?.length,"zh:"+word+" sense "+index+" is applied");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes tranche 09");
});


test("Japanese Chinese Dictionary expansion tranche 10 completes the remaining source headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["毛","血","骨","胃","合","卖","果","甜","盐","糖","苹","香","苦","酸","辣","肥","瘦","肚","背"];
 const entries=window.SWIFT_CHINESE_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh[word];
  assert.ok(source,"zh:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"zh:"+word+" has Japanese headword and detail guidance");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"zh:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"zh:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"zh:"+word+" preserves source example count");
   assert.ok(sense.definitionJa&&sense.examplesJa?.length,"zh:"+word+" sense "+index+" is applied");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 const back=window.SWIFT_CHINESE_BASE_DICTIONARY.find(entry=>entry.word==="背");
 assert.equal(window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh["背"].senses.length,2);
 assert.equal(back.examplesJa.length,back.examples.length,"polyphonic 背 keeps its separate entry-level example");
 assert.equal(coverage.translatedEntries,206,"all 206 Chinese Dictionary headwords now have Japanese translations");
 assert.equal(coverage.missingEntries,0);
});


test("Japanese Dictionary expansion tranche 09 covers 20 further English and 20 Malay entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["contemplate","context","contingency","convenient","cooperate","counterfactual","crave","create","creative","criticise","crouch","cryosphere","cryptography","curiosity","curious","currently","cytokinesis","deadline","deamination","decarbonization"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["minta","nama","orang","pagi","sangat","satu","sudah","tidak","tinggal","yang","abang","abjad","adat","adik","alamat","alat","aman","ambil","amalan","angin"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" exists in the source Dictionary");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and detail copy");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
   assert.ok(Array.isArray(source.examples),code+":"+word+" source entry examples are present");
   assert.ok(Array.isArray(record.examples),code+":"+word+" has Japanese entry-level examples");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves source sense count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves source example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" Japanese coverage count is exact");
 }
});


test("Japanese English Dictionary expansion tranche 09 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["contemplate","context","contingency","convenient","cooperate","counterfactual","crave","create","creative","criticise","crouch","cryosphere","cryptography","curiosity","curious","currently","cytokinesis","deadline","deamination","decarbonization"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" exists in the source Dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves every source sense");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the complete tranche");
});


test("Japanese English Dictionary expansion tranche 10 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["decide","decision","decolonization","defiant","definitely","delay","demography","deontology","depend","dependable","describe","deserve","despite","despondent","detail","develop","diagenesis","diapause","diaspora","dichotomy"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" exists in the source Dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level examples");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves every source sense");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves source example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes all twenty tranche entries");
});


test("Japanese Dictionary expansion tranche 10 covers 20 further English and 20 Malay entries",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["decide","decision","decolonization","defiant","definitely","delay","demography","deontology","depend","dependable","describe","deserve","despite","despondent","detail","develop","diagenesis","diapause","diaspora","dichotomy"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["antara","api","apabila","arah","atas","awan","ayah","ayam","bandar","bangun","baring","bas","basah","bawah","bayar","belajar","beli","belum","benar","benda"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" exists in the source Dictionary");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and detail copy");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
   assert.ok(Array.isArray(source.examples),code+":"+word+" source entry examples are present");
   assert.ok(Array.isArray(record.examples),code+":"+word+" has Japanese entry-level examples");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves source sense count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves source example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" Japanese coverage count is exact");
 }
});


test("Japanese Malay Dictionary expansion tranche 07 adds twenty source-complete everyday headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["antara","api","apabila","arah","atas","awan","ayah","ayam","bandar","bangun","baring","bas","basah","bawah","bayar","belajar","beli","belum","benar","benda"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"ms:"+word+" exists in the source Dictionary");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"ms:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"ms:"+word+" preserves entry-level examples");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"ms:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"ms:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"ms:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the complete Malay tranche");
});


test("Japanese Dictionary expansion tranche 11 adds twenty further English and Malay source records",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["difference","differentiation","dihedral","dilution","directly","disambiguation","disappoint","disappointed","discipline","discover","discuss","dismayed","dissonance","draft","dread","eager","ecotone","effective","efficacy","efficient"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["benci","berani","berat","bersih","besi","betul","bilik","binatang","bintang","biru","buah","bulan","bulat","bunga","buruk","cermin","cuaca","daging","dalam","dapur"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and details");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level examples");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves all source senses");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" preserves sense-level example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact Japanese Dictionary coverage");
 }
});


test("Japanese Dictionary expansion tranche 12 adds twenty English and twenty Malay source records",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["effort","either","elated","embarrassed","embrace","emergency","emotion","empathetic","empathy","encounter","encourage","endemic","endogeneity","enough","environment","envy","epistasis","epistemic","epistemology","equifinality"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["darah","daun","dekat","depan","duduk","dunia","emas","empat","enam","esok","gaji","gambar","garam","gelap","gigi","gunung","hantar","harga","hijau","bapa"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and details");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves all source senses");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" preserves sense example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact Japanese Dictionary coverage");
 }
});


test("Japanese English Dictionary expansion tranche 13 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["believe","belong","benefit","blink","blush","bold","borrow","bother","boundary","brave","brief","bristle","brood","calm","candidate","capable","career","carefully","caress","cartography"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes all twenty new English records");
});


test("Japanese English Dictionary expansion tranche 14 adds twenty source-complete academic and common words",()=>{
 const window=loadDictionaryOverlay();
 const words=["eschatology","especially","essential","essentially","ethnography","eutrophication","eventually","evidence","exactly","exaggerate","exaptation","exogenous","expect","experience","explain","express","expression","factor","fair","falsifiability"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level examples");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 15 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["familiar","familiarity","feedback","fermentation","fidget","fiduciary","flexible","flexibly","flinch","fluorescence","flustered","fluvial","focus","forensic","forgive","fortunately","frequent","frequently","frown","frustrated"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level examples");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 16 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["gasp","gather","gawk","gaze","genealogy","generally","gently","geochronology","geomorphology","gesture","giggle","glance","glare","glower","goal","gradually","grateful","grieve","grimace","grip"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 17 adds twenty source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["grumble","habit","handle","hermeneutics","hesitate","hesitation","heteroskedasticity","heuristic","historiography","homology","honest","honestly","however","hunch","hydrology","hydrolysis","ignore","imagine","imitate","immediately"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 18 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["impact","impatient","improve","improvement","impulsive","include","increase","independent","individual","insecure","instead","intentional","interest","interpret","interrupt","interview","involve","isostasy","isotope","isotropy","issue","jargon","jealous","jettison","joule"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 19 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["journey","jovian","juncture","jurisdiction","jurisprudence","juxtapose","juxtaposition","karyogamy","karyotype","keratinization","keystone","kindness","kinematics","kinetic","kinetics","kneel","lacunary","lacustrine","latency","latent","laugh","lean","lexicography","lexicon","liminality"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 20 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["lineage","linger","listen","lithification","lithography","lithosphere","littoral","locus","lonely","longitudinal","maintain","manage","meaningful","meanwhile","mention","metacognition","method","metonymy","metrology","microbiome","mimesis","mimic","misunderstanding","mitigation","moreover"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 21 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["morphogenesis","motivate","motivation","mourn","mumble","murmur","muster","mutagenesis","mutter","mycorrhiza","natural","necessary","negotiate","neoliberalism","neoteny","nervous","neurogenesis","neuroplasticity","nevertheless","nod","notice","observe","obvious","occasionally","ontogeny"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 22 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["ontology","operationalize","opinion","opportunity","option","ordinary","organize","otherwise","outcome","overwhelm","overwhelmed","pace","paleoclimatology","paleoecology","paleography","palimpsest","paradigm","parsimony","participate","pat","path dependence","patient","patiently","pattern","perform"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 23 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["perhaps","permission","personally","perspective","persuade","pharmacokinetics","phenomenology","phenotype","phylogeny","phytoremediation","plebiscite","pleiotropy","point","polish","polite","politely","polymorphism","ponder","portfolio","possibility","posture","pout","practical","practice","praise"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 24 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["precise","prefer","prepare","prevent","preventive","priority","privacy","probably","process","professional","progress","propaedeutic","proud","provenance","provide","pseudoscience","psychometrics","purpose","qualification","quanta","quantitative","quantization","quantum","quarantine","quiescent"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 25 adds twenty-five source-complete headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["quietly","quintessence","quintile","quorum","quorum-sensing","quotient","radiometry","rarely","reaction","realise","realize","reasonable","reassure","recently","reciprocity","recognise","recognize","recoil","recommend","reconsider","reduce","reflect","refuse","reification","rejoice"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 26 adds twenty-five source-complete headwords and guards a corrected source example",()=>{
 const window=loadDictionaryOverlay();
 const words=["relationship","relax","release","relevant","reliable","reluctant","remind","reminisce","repair","replace","replication","require","requirement","resent","resentful","resolve","resource","respectful","respond","responsible","restrain","result","retort","retreat","revise"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.equal(entries.find(entry=>entry.word==="revise").examples[1],"The editor asked me to revise the introduction.");
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 27 adds twenty-five source-complete headwords and repairs misplaced source examples",()=>{
 const window=loadDictionaryOverlay();
 const words=["rheology","rhythm","risk","roughly","routine","salience","schedule","scoff","secure","sedimentology","self-aware","semiotics","sensitive","sequence","serendipity","serious","seriously","shriek","shrug","shudder","sigh","similarly","simple","sink","slump"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.equal(entries.find(entry=>entry.word==="routine").examples[1],"The check is a routine part of the process.");
 assert.equal(entries.find(entry=>entry.word==="secure").senses[1].examples[1],"He secured a place on the team after the trial.");
 assert.equal(entries.find(entry=>entry.word==="self-aware").examples[1],"She became more self-aware after reflecting on her reactions.");
 assert.equal(entries.find(entry=>entry.word==="sequence").examples[1],"The final sequence shows the character returning home.");
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese English Dictionary expansion tranche 28 adds twenty-five source-complete headwords and corrects unrelated source examples",()=>{
 const window=loadDictionaryOverlay();
 const words=["smile","smirk","snarl","sneer","sniffle","soar","sob","solution","soothe","specific","squeeze","squint","stagger","stammer","stare","startle","startled","stiffen","stoic","stoichiometry","straighten","strategy","stratigraphy","strength","stroke"];
 const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
  assert.ok(source,"en:"+word+" source exists");
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"en:"+word+" has Japanese headword and detail guidance");
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u);
  assert.equal(record.examples.length,source.examples.length,"en:"+word+" preserves entry-level example count");
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"en:"+word+" preserves source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"en:"+word+" sense "+index+" has Japanese definition");
   assert.equal(translated.examples.length,sense.examples.length,"en:"+word+" preserves sense example count");
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u));
  });
 }
 assert.equal(entries.find(entry=>entry.word==="stagger").senses[1].examples[1],"She recovered from a brief stagger and continued walking.");
 assert.equal(window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en.stagger.senses[1].examples[1],"彼女は短いよろめきから立ち直り、歩き続けました。");
 assert.equal(entries.find(entry=>entry.word==="stoic").senses[1].examples[1],"The stoic accepted the setback without complaint.");
 assert.equal(entries.find(entry=>entry.word==="strategy").examples[1],"The team changed its strategy after reviewing the results.");
 assert.ok(coverage.translatedEntries>=words.length,"coverage includes the new tranche");
});


test("Japanese Dictionary surge noun example is relevant and translated with its source sense",()=>{
  const window=loadDictionaryOverlay();
  const source=window.SWIFT_ENGLISH_BASE_DICTIONARY.find(item=>item.word==="surge");
  assert.ok(source);
  const noun=source.senses.find(sense=>sense.part==="noun");
  assert.equal(noun.examples[1],"A sudden surge in demand surprised the company.");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_ENGLISH_BASE_DICTIONARY,"en");
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en.surge;
  assert.equal(record.senses.length,source.senses.length);
  assert.match(record.senses[1].examples[1],/需要.*急増/u);
});


test("Japanese Dictionary tap and tense examples are repaired and translated in the correct senses",()=>{
  const window=loadDictionaryOverlay();
  const tap=window.SWIFT_ENGLISH_BASE_DICTIONARY.find(item=>item.word==="tap");
  const tense=window.SWIFT_ENGLISH_BASE_DICTIONARY.find(item=>item.word==="tense");
  assert.equal(tap.senses[0].examples[1],"The technician tapped the screen twice to select the item.");
  assert.equal(tap.senses[1].examples[1],"Turn off the tap when you finish washing your hands.");
  assert.equal(tense.senses[1].examples[1],"The muscles in his neck tensed as he lifted the heavy box.");
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(window.SWIFT_ENGLISH_BASE_DICTIONARY,"en");
  const tapJa=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en.tap;
  const tenseJa=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en.tense;
  assert.equal(tapJa.senses.length,tap.senses.length);
  assert.match(tapJa.senses[0].examples[1],/技術者.*画面/u);
  assert.match(tapJa.senses[1].examples[1],/蛇口/u);
  assert.equal(tenseJa.senses.length,tense.senses.length);
  assert.match(tenseJa.senses[1].examples[1],/首.*筋肉/u);
});


test("Japanese Dictionary source examples are repaired across twelve English headwords",()=>{
  const window=loadDictionaryOverlay();
  const entries=window.SWIFT_ENGLISH_BASE_DICTIONARY;
  const expected={
    therefore:"The evidence was incomplete; therefore, the team delayed its decision.",
    timid:"He was too timid to speak in front of the group.",
    tolerant:"The teacher was tolerant of occasional mistakes.",
    tremble:"A slight tremble in her voice revealed her nervousness.",
    trust:"You can trust this information because it comes from a reliable source.",
    typical:"A typical working day begins at nine.",
    usual:"She ordered her usual drink at the café.",
    value:"Our team values open discussion and honest feedback.",
    various:"Various students joined the discussion.",
    version:"This version includes the corrected figures.",
    worthwhile:"It is worthwhile to review your notes before the exam.",
    tap:"Turn off the tap when you finish washing your hands."
  };
  for(const [word,example] of Object.entries(expected)){
    const entry=entries.find(item=>item.word===word);
    assert.ok(entry,word+" source exists");
    const sourceExamples=[...(entry.examples||[]),...(entry.senses||[]).flatMap(sense=>sense.examples||[])];
    assert.ok(sourceExamples.includes(example),word+" has a relevant corrected example");
  }
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"en");
  for(const word of Object.keys(expected)){
    const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.en[word];
    assert.ok(record,word+" has Japanese translation");
    assert.ok(record.senses.every(sense=>sense.examples?.length),word+" sense examples are translated");
  }
});


test("Japanese Dictionary tranche 22 adds twenty English and twenty Malay records, including two Malay refinements",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["hello","goodbye","thank","please","sorry","welcome","yes","no","right","light","book","home","watch","play","get","take","make","run","set","change"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["makan tengah hari","makan malam","teh","limau","pisang","epal","sup","pedas","masam","pahit","masin","lembut","keras","ringan","tinggi","rendah","luas","sempit","panjang","pendek"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a translation");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 24 adds twenty source-complete English and twenty Malay headwords",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["thermodynamics","thoughtful","throughout","toponymy","transdisciplinary","transduction","triangulation","trophic","turbidity","ubiquitination","understand","understanding","uneasy","unexpected","unfortunately","unless","update","upset","urgent","useful"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["mudah","sukar","sibuk","lapang","sihat","sakit","letih","lapar","dahaga","kenyang","gembira","sedih","marah","takut","malu","rajin","malas","jujur","sabar","selalu"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and detail guidance");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry example count");
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves all source senses");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 29 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["usufruct","vague","validate","valuable","variography","vectorization","verisimilitude","volumetric","vulnerable","wave","waver","weakness","whereas","whether","whisper","willing","wince","withdraw","within","wonder"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["kadang-kadang","sering","jarang","segera","mungkin","kerana","tetapi","atau","kerana itu","sebelum","selepas","semasa","hingga","sehingga","tanpa","kepada","melalui","terhadap","sebuah","seorang"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 30 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["wonderful","workload","worth","x-axis","xenobiology","xenobiotic","xenogenesis","xenograft","xenolith","xenotransplantation","xerophyte","xerophytic","xylem","y-axis","yardstick","yearn","yeoman","yet","yield","yielding"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["seekor","sebiji","setiap","semua","beberapa","banyak","sedikit","masing-masing","sendiri","milik","izin","peraturan","undang-undang","dokumen","borang","tandatangan","tingkat","lif","tangga","bilik tidur"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 31 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["yottabyte","yottameter","zeitgeist","zeugma","zeugmatic","zoogeography","zoological","zoonosis","zoonotic","zoonotic spillover","zooplankton","zygomorphic","zygosity","zygotic","zymogen","zymology","zymurgy","face","kind","mean"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["bilik mandi","tandas","almari","sofa","pinggan","mangkuk","sudu","garpu","pisau","cawan","botol","cangkul","sabit","bajak","baja","racun rumpai","benih padi","jelapang","guni","bakul"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 32 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["date","miss","go","come","give","keep","put","turn","hold","leave","call","tell","ask","work","eat","drink","see","look","hear","feel"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["dulang","talam","lesung","alu","penapis","parut","senduk","penyepit","dapur gas","ketuhar","pembakar","penyangkut","penyidai","penyepit baju","pembuka","pembuka tin","penutup","bekas simpanan","kotak","pembalut"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 33 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["think","know","learn","teach","help","buy","sell","pay","send","bring","show","move","stay","start","stop","open","close","try","use","need"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["plastik","getah","logam","kayu","kaca","seramik","kain","benang","jarum","butang","zip","poket","lengan","kolar","but","selipar","topeng","sarung tangan","helmet","pelampung"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 34 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["want","like","love","live","remember","forget","wait","carry","cut","cook","clean","wash","wear","drive","ride","travel","visit","speak","say","cry"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["kompas","teropong","kanta","mikroskop","termometer","penimbang","pembaris pita","jam randik","loceng","wisel","gendang","seruling","pentas","tirai","tiket masuk","dewan","gelanggang","stadium","asrama","makmal"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 35 adds twenty source-complete English and twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["walk","jump","swim","dance","sing","smell","shout","begin","finish","plan","choose","find","lose","win","meet","follow","break","thanks","excuse me","good morning"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["bengkel","kilang","gudang","pelabuhan","jeti","terowong","lebuh raya","lorong","bulatan","terowong air","empangan","takungan","longkang","pembetung","sampah","tong sampah","kitar semula","kompos","pencemaran","asap"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique Japanese coverage");
 }
});


test("Japanese Dictionary tranche 36 completes English coverage and adds twenty Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const cases=[
  ["en",["good afternoon","good evening","take care","station","market","library","hospital","restaurant","museum","entrance","exit","corner","bridge","ticket","platform"],window.SWIFT_ENGLISH_BASE_DICTIONARY,810],
  ["ms",["habuk","debu","bau","harum","busuk","wangi","tawar","rangup","pejal","cair","beku","panas","sejuk","suam","lembap","berdebu","berkarat","kukuh","rapuh","teguh"],window.SWIFT_MALAY_DICTIONARY,650]
 ];
 for(const [code,words,entries,expectedCoverage] of cases){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
  for(const word of words){
   const source=entries.find(entry=>entry.word===word);
   const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
   assert.ok(source,code+":"+word+" source Dictionary entry exists");
   assert.ok(record?.headword&&record?.breakdown&&record?.related,code+":"+word+" has Japanese headword and contextual detail");
   assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword uses Japanese script");
   assert.equal(record.examples.length,source.examples.length,code+":"+word+" preserves entry-level example count");
   record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" entry example is Japanese"));
   const sourceSenses=source.senses?.length?source.senses:[source];
   assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
   sourceSenses.forEach((sense,index)=>{
    const translated=record.senses[index];
    assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
    assert.equal(translated.examples.length,sense.examples.length,code+":"+word+" sense "+index+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense example is Japanese"));
   });
  }
  assert.equal(coverage.translatedEntries,expectedCoverage,code+" exact unique coverage");
 }
});


test("Japanese Dictionary tranche 37 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["stabil","berita","akhbar","majalah","siaran","pengumuman","mesej","panggilan","telefon bimbit","papan kekunci","tetikus","skrin","pencetak","fail","folder","kata laluan","laman web","pautan","rangkaian","isyarat"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 38 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["arahan","permohonan","kelulusan","aduan","maklum balas","perbincangan","jadual","tarikh akhir","pengesahan","bukti","salinan","wang tunai","syiling","baki","diskaun","pembekal","pesanan","penghantaran","bungkusan","kaunter"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 39 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["giliran","barisan","pintu masuk","pintu keluar","tempat letak kereta","stesen minyak","tayar","brek","enjin","minyak enjin","lampu isyarat","lintasan pejalan kaki","jejantas","landasan","gerabak","tambang","penumpang","pemandu","pejalan kaki","persimpangan"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 40 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["kejohanan","peserta","pengadil","kecergasan","regangan","otot","sendi","kulit","rambut","kening","dagu","bahu","siku","pergelangan tangan","tapak tangan","tumit","betis","lutut","pinggang","paru-paru"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 41 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["jantung","demam","batuk","selesema","alahan","rawatan","farmasi","pesakit","pertolongan cemas","kecederaan","luka","lebam","rehat","resipi","bahan mentah","tepung","madu","cuka","santan","kicap"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 42 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["sayur-sayuran","buah-buahan","bijirin","udang","sotong","keju","mentega","yogurt","jus","bekas makanan","tudung saji","peti beku","pendingin hawa","suis","soket","palam","kabel","pengecas","bateri","kamera"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 43 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["gambar rajah","utara","selatan","timur","barat","pesisir","muara","teluk","selat","tasik","paya","hutan bakau","air terjun","mata air","anak sungai","banjir kilat","kemarau","petir","guruh","pelangi"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 44 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["embun","kabut","kelembapan","suhu","ramalan cuaca","musim tengkujuh","hakisan","tanah runtuh","sisa","sisa makanan","tong kitar semula","pusat kitar semula","tapak pelupusan","sukarelawan","derma","sumbangan","kebajikan","penduduk","komuniti","persatuan"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 45 adds twenty source-complete Malay translations",()=>{
 const window=loadDictionaryOverlay();
 const words=["jawatankuasa","pengerusi","setiausaha","bendahari","keahlian","berkala","sementara","kekal","terkini","terdahulu","serentak","beransur-ansur","sepenuhnya","sekurang-kurangnya","terutamanya","walaupun","manakala","sekiranya","melainkan","selain itu"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and context exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   assert.ok(record.senses[index].definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(record.senses[index].examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"exact unique Malay Japanese coverage");
});


test("Japanese Dictionary tranche 46 completes all remaining Malay source headwords",()=>{
 const window=loadDictionaryOverlay();
 const words=["contohnya","sebaliknya","bekas","gunting","pembaris","pemadam","sampul","penghuni","penyewa","tuan rumah","pasar malam","gerai","troli","laluan","simpang","lintasan","papan tanda","nombor telefon","peniaga","pagar","kunci","rak","pasu","langsir","bantal"];
 const entries=window.SWIFT_MALAY_DICTIONARY;
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 for(const word of words){
  const source=entries.find(entry=>entry.word===word);
  const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms[word];
  assert.ok(source,"Malay source Dictionary entry exists: "+word);
  assert.ok(record?.headword&&record?.breakdown&&record?.related,"Japanese headword and contextual detail exist: "+word);
  assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,"Japanese headword uses Japanese script: "+word);
  assert.equal(record.examples.length,source.examples.length,"entry-level example count preserved: "+word);
  record.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"entry example is Japanese: "+word));
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(record.senses.length,sourceSenses.length,"every source sense preserved: "+word);
  sourceSenses.forEach((sense,index)=>{
   const translated=record.senses[index];
   assert.ok(translated.definition,"Japanese sense definition exists: "+word+" "+index);
   assert.equal(translated.examples.length,sense.examples.length,"sense example count preserved: "+word+" "+index);
   translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,"sense example is Japanese: "+word));
  });
 }
 assert.equal(coverage.translatedEntries,650,"all 650 unique Malay Dictionary headwords have Japanese translations");
});


test("Japanese Dictionary tranche 47 adds twenty sense-complete entries for each existing course",()=>{
  const window=loadDictionaryOverlay();
  const cases=[
    ["en",["adjust","advise","agree","announce","apply","attach","breathe","calculate","cancel","celebrate","charge","chase","connect","continue","control","convince","copy","correct","damage","deliver"]],
    ["zh",["国","过","孩","汉","号","候","话","坏","欢","机","几","记","假","间","见","教","叫","觉","介","今"]],
    ["ms",["tulis","guna","nilai","terima","pembaca","pembacaan","pengajar","pengajaran","pelajaran","pembelajaran","penulis","penulisan","tulisan","penggunaan","kegunaan","penilaian","bernilai","penerima","penerimaan","carian"]]
  ];
  for(const [code,words] of cases){
    let entries;
    if(code==="en"){
      vm.runInNewContext(read("data/english-expansion.js"),{window});
      for(let index=1;index<=17;index++){
        const file="data/english-expansion-u3-6-batch-"+String(index).padStart(2,"0")+".js";
        vm.runInNewContext(read(file),{window},{filename:file});
      }
      entries=[
        ...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),
        ...(window.SWIFT_ENGLISH_EXPANSION||[]),
        ...Array.from({length:17},(_,index)=>window["SWIFT_ENGLISH_U36_BATCH_"+String(index+1).padStart(2,"0")]||[]).flat()
      ];
    }else if(code==="zh"){
      const chineseFiles=[
        "data/chinese-characters.js",
        "data/chinese-dictionary-u3-5.js",
        ...Array.from({length:8},(_,index)=>"data/chinese-dictionary-u3-5-tranche"+(index+6)+".js"),
        "data/chinese-dictionary-u3-5-reading-overrides.js"
      ];
      for(const file of chineseFiles)vm.runInNewContext(read(file),{window},{filename:file});
      const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
      entries=[...new Map(source.filter(entry=>entry?.word).map(entry=>[String(entry.word),entry])).values()];
    }else{
      vm.runInNewContext(read("data/malay-word-families-u3-7.js"),{window});
      entries=window.SWIFT_MALAY_DICTIONARY;
    }
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    for(const word of words){
      const entry=entries.find(item=>item.word===word);
      const record=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code][word];
      const sourceSenses=Array.isArray(entry?.senses)&&entry.senses.length?entry.senses:[entry];
      assert.ok(entry,code+":"+word+" source exists");
      assert.ok(record?.headword,code+":"+word+" Japanese headword exists");
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      sourceSenses.forEach((sense,index)=>{
        assert.ok(sense.definitionJa,code+":"+word+" sense "+index+" has Japanese definition");
        assert.ok(sense.examplesJa?.length,code+":"+word+" sense "+index+" has Japanese examples");
      });
      if(code==="zh"){
        assert.ok(entry.breakdownJa,word+" has Japanese character guidance");
        assert.ok(entry.relatedJa,word+" has Japanese related-word guidance");
      }
    }
    assert.ok(coverage.translatedEntries>=words.length,code+" coverage includes the complete 20-entry tranche");
  }
});
