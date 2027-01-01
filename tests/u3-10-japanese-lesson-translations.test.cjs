const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const read = relative => fs.readFileSync(path.resolve(__dirname,"..",relative),"utf8");
function loadLessonSources() {
  const window={};
  const sandbox={window};
  vm.runInNewContext(read("data/languages/english-lessons.js"),sandbox,{filename:"english-lessons.js"});
  vm.runInNewContext(read("data/chinese-lessons.js"),sandbox,{filename:"chinese-lessons.js"});
  vm.runInNewContext(read("data/malay-lessons.js"),sandbox,{filename:"malay-lessons.js"});
  vm.runInNewContext(read("data/languages/japanese-lesson-translations.js"),sandbox,{filename:"japanese-lesson-translations.js"});
  return window;
}

test("Japanese Lesson tranche covers its declared English source lessons",()=>{
  const window=loadLessonSources();
  const source=Object.values(window.SWIFT_ENGLISH_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  for(const id of ["b-sentence","b-present","b-articles","b-verb-combinations","b-countable-nouns","i-perfect","b-greetings-polite-expressions","b-places-getting-around","i-phrasal","i-collocations","i-word-families","i-conditionals","a-inversion","a-idioms","a-hedging","a-near-synonyms","a-mixed-conditionals"]){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    assert.equal(target.practices?.length,original.practices?.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt is Japanese");
    });
    assert.match(target.title,/[ぁ-ゖァ-ヺ一-龯]/u,id+" title is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" has all translated practice items");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
    assert.match(String(Array.isArray(target.explanation)?target.explanation.join(" "):target.explanation),/[ぁ-ゖァ-ヺ一-龯]/u,id+" lesson explanation is Japanese");
  }
});

test("Japanese Lesson translations are explicitly routed for all three existing courses",()=>{
  const loader=read("js/core/content-loader.js");
  const lessons=read("lessons.js");
  for(const pair of ["en|ja","zh|ja","ms|ja"])assert.match(loader,new RegExp(pair.replace("|","\\|")));
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.en/);
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.zh/);
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.ms/);
  assert.match(lessons,/const lessonJaRecord=x=>/);
  assert.match(lessons,/translationLanguage==="ja"\s*\?\s*lessonJaRecord\(x\)/);
});


test("Japanese Lesson tranches cover one permanent lesson in Chinese and Malay",()=>{
  const window=loadLessonSources();
  const cases=[
    {code:"zh",catalogue:window.SWIFT_CHINESE_LESSONS,ids:["zh-b-pinyin-foundations","zh-b-greetings-introductions","zh-b-pronouns-basic-sentences"]},
    {code:"ms",catalogue:window.SWIFT_MALAY_LESSONS,ids:["ms-b-greetings","ms-b-basic-sentence-order","ms-b-personal-information","ms-i-imbuhan-meN","ms-i-penjodoh-bilangan"]}
  ];
  for(const item of cases)for(const id of item.ids){
    const source=Object.values(item.catalogue).flat().find(lesson=>lesson.id===id);
    const target=window.SWIFT_LESSON_TRANSLATIONS_JA[item.code][id];
    assert.ok(source,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    assert.equal(target.practices.length,source.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.equal(practice.options.length,source.practices[index].options.length,id+" preserves option count "+index);
      assert.equal(practice.answer,source.practices[index].answer,id+" preserves answer index "+index);
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt is Japanese");
      practice.options.forEach((option,optionIndex)=>assert.ok(typeof option==="string"&&option.trim(),id+" option "+optionIndex+" remains available"));
    });
    assert.match(target.title,/[ぁ-ゖァ-ヺ一-龯]/u,id+" title is Japanese");
  }
});


test("Japanese translations cover every English base-catalogue Lesson",()=>{
  const window=loadLessonSources();
  const source=Object.values(window.SWIFT_ENGLISH_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  assert.equal(source.length,17,"English permanent Lesson catalogue remains 17 records");
  for(const original of source){
    const target=translated[original.id];
    assert.ok(target,original.id+" has Japanese translation");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,original.id+" has "+field);
    assert.equal(target.practices.length,original.practices.length,original.id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.equal(practice.options.length,original.practices[index].options.length,original.id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,original.id+" answer index "+index);
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,original.id+" practice prompt "+index+" is Japanese");
    });
  }
});


test("Japanese translations cover the first eight Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=[
    "zh-b-pinyin-foundations","zh-b-greetings-introductions","zh-b-numbers-dates-time",
    "zh-b-pronouns-basic-sentences","zh-b-common-actions","zh-b-places-getting-around",
    "zh-b-questions-negation","zh-b-family-relationships"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      practice.options.forEach(option=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+" is Japanese"));
    });
  }
});


test("Japanese translations cover the next five Simplified Chinese beginner Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable after extension");
  assert.ok(Object.isFrozen(translated),"Japanese Chinese lesson map remains immutable after extension");
  const ids=["zh-b-daily-routines","zh-b-food-meals","zh-b-shopping-prices","zh-b-clothing-colours","zh-b-transportation"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((text,index)=>assert.match(text,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
      practice.options.forEach((option,optionIndex)=>{
    const sourceOption=original.practices[index].options[optionIndex];
    const sourceMalay=typeof sourceOption==="string"?sourceOption:sourceOption.ms;
    assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(option)||option===sourceMalay,id+" option "+index+"-"+optionIndex+" is Japanese support or a preserved Malay answer token");
   });
    });
  }
});


test("Japanese translations cover five further Simplified Chinese beginner Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-b-calendar-appointments","zh-b-school-study","zh-b-home-rooms","zh-b-hobbies-free-time","zh-b-body-health"];
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all remaining local Malay permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_MALAY_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-i-kata-ganda","ms-a-ragam-bahasa","ms-a-wacana-penanda","ms-a-penyuntingan"];
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.ok(typeof option==="string"&&option.trim(),id+" option "+index+"-"+optionIndex+" remains available"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 02",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-02.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-daily-routine","ms-b-time-and-days","ms-b-food-and-ordering","ms-i-aspek-perbuatan","ms-i-kata-sendi","ms-i-kata-hubung","ms-a-ayat-pasif","ms-a-kohesi-wacana","ms-a-hujah-berasas"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 03",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-03.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-family-and-people","ms-b-places-and-directions","ms-b-shopping-and-prices","ms-i-perbandingan","ms-i-kata-penguat","ms-i-ayat-majmuk","ms-a-variasi-struktur","ms-a-parafrasa","ms-a-bacaan-kritis"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 04",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-04.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-weather-and-clothing","ms-b-transport-and-travel","ms-b-health-and-appointments","ms-i-reported-speech","ms-i-modality-and-obligation","ms-i-relative-clauses","ms-a-register-and-audience","ms-a-editing-and-error-correction","ms-a-proposal-and-persuasive-writing"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 05",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-05.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-home-and-household","ms-b-school-and-learning","ms-b-feelings-and-opinions","ms-i-conditionals","ms-i-quantifiers-and-classifiers","ms-i-cause-and-effect","ms-a-data-and-statistical-language","ms-a-policy-and-formal-correspondence","ms-a-ethical-and-inclusive-language"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 06",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-06.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-food-and-drink","ms-b-daily-activities","ms-b-weather-and-seasons","ms-i-pronouns-and-reference","ms-i-noun-and-verb-derivation","ms-i-paragraph-development","ms-a-nuance-and-stance","ms-a-compare-and-synthesise-sources","ms-a-revision-and-proofreading"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 07",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-07.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-community-places","ms-b-hobbies-and-free-time","ms-b-asking-for-help","ms-i-word-order-emphasis","ms-i-idioms-and-fixed-expressions","ms-i-cause-concession-contrast","ms-a-counterargument-and-rebuttal","ms-a-ethical-use-of-quotations","ms-a-ambiguity-and-precision"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover all nine Malay permanent Lessons in expansion batch 08",()=>{
  const window={};
  for(const file of ["../data/malay-lessons.js","../data/malay-lessons-expansion-08.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
  const ids=["ms-b-transport-directions","ms-b-shopping-quantities-prices","ms-b-time-and-routines","ms-i-active-passive-voice","ms-i-compound-complex-sentences","ms-i-formal-correspondence","ms-a-source-credibility","ms-a-register-and-genre","ms-a-argument-structure"];
  assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover the next nine Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-b-weather-seasons","zh-b-directions-location","zh-b-asking-help","zh-b-describing-people","zh-b-town-places","zh-b-phone-messages","zh-i-measure-words","zh-i-grammar-particles","zh-i-time-expressions"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover nine further Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-i-comparisons","zh-i-sentence-expansion","zh-i-measure-objects","zh-i-direction-complements","zh-i-result-complements","zh-i-experiences-guo","zh-i-sequencing-events","zh-i-cause-effect","zh-i-degree-complements"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});


test("Japanese translations cover nine more Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-i-ba-construction","zh-i-passive-bei","zh-i-conditionals","zh-i-concession-contrast","zh-i-simultaneous-actions","zh-i-comparison-degree","zh-i-duration-frequency","zh-i-modal-particles","zh-i-topic-comment"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});

test("Japanese translations cover nine further Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-i-ba-construction","zh-i-passive-bei","zh-i-conditionals","zh-i-concession-contrast","zh-i-simultaneous-actions","zh-i-comparison-degree","zh-i-duration-frequency","zh-i-modal-particles","zh-i-topic-comment"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});

test("Japanese translations cover the next nine Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-i-aspect-contrast","zh-i-complement-potential","zh-i-verbs-object-patterns","zh-a-complex-sentences","zh-a-connectors","zh-a-idioms-proverbs","zh-a-nuanced-vocabulary","zh-a-natural-expression-literature","zh-a-register-formal-informal"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});

test("Japanese translations cover nine additional advanced Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const ids=["zh-a-polite-requests","zh-a-hedging-certainty","zh-a-argument-structure","zh-a-evidence-sources","zh-a-media-literacy","zh-a-idioms-context","zh-a-four-character-expressions","zh-a-nuanced-synonyms","zh-a-cohesion-reference"];
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const id of ids){
    const original=source.find(item=>item.id===id),target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
});

test("Japanese translations complete all 72 Simplified Chinese permanent Lessons",()=>{
  const window={};
  for(const file of ["../data/chinese-lessons.js","../data/languages/japanese-lesson-translations.js"])
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,file),"utf8"),{window});
  const source=Object.values(window.SWIFT_CHINESE_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.zh;
  const sourceIds=source.map(item=>item.id);
  assert.equal(sourceIds.length,72,"Chinese permanent Lesson source catalogue contains 72 lessons");
  assert.equal(new Set(sourceIds).size,72,"Chinese permanent Lesson source IDs are unique");
  assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
  assert.ok(Object.isFrozen(translated),"Chinese Japanese lesson map remains immutable");
  for(const original of source){
    const id=original.id,target=translated[id];
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary"])
      assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    for(const field of ["explanation","points","examples","mistakes"]){
      assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
      target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
    }
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" answer index "+index);
      practice.options.forEach((option,optionIndex)=>assert.match(option,/[ぁ-ゖァ-ヺ一-龯]/u,id+" option "+index+"-"+optionIndex+" is Japanese"));
    });
  }
  assert.equal(Object.keys(translated).filter(id=>sourceIds.includes(id)).length,72,"all Chinese source lessons are covered");
});


test("Japanese English Lesson batches 07–08 cover ten U3.6 source lessons without changing English learning targets",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-06.js");
  const rowsStart=sourceText.indexOf("const rows=");
  const arrayStart=sourceText.indexOf("[",rowsStart);
  const arrayEnd=sourceText.indexOf("];",arrayStart);
  assert.ok(rowsStart>=0&&arrayStart>rowsStart&&arrayEnd>arrayStart,"English Lesson tranche 06 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-demonstratives","b-possessive-determiners-pronouns","i-indirect-questions","i-narrative-past-perfect","i-adjective-preposition-patterns","a-ellipsis-substitution","a-stance-reporting-verbs","a-metadiscourse-signposting","a-evidence-qualification","a-lexical-precision-colligation"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(JSON.stringify(practice.options),JSON.stringify(original.practices[index].options),id+" preserves English target options "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English permanent Lesson coverage is counted against all 72 repository source lessons",()=>{
  const window=loadLessonSources();
  const files=[
    "data/languages/english-lessons.js",
    "data/english-lessons-expansion.js",
    "data/english-lessons-u3-6-tranche-01.js",
    "data/english-lessons-u3-6-tranche-02.js",
    "data/english-lessons-u3-6-tranche-03.js",
    "data/english-lessons-u3-6-tranche-04.js",
    "data/english-lessons-u3-6-tranche-05.js",
    "data/english-lessons-u3-6-tranche-06.js"
  ];
  const sourceIds=new Set();
  for(const file of files){
    const source=read(file);
        for(const match of source.matchAll(/["']?id["']?\s*:\s*["']([^"']+)["']/g))sourceIds.add(match[1]);
  }
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en||{};
  const covered=[...sourceIds].filter(id=>translated[id]);
  const missing=[...sourceIds].filter(id=>!translated[id]);
  assert.equal(sourceIds.size,72,"English source inventory includes all 72 permanent Lessons");
  assert.equal(covered.length,72,"Japanese translation covers all 72 English permanent Lessons");
  assert.equal(missing.length,0,"no English permanent Lessons remain untranslated");
});


test("Japanese English Lesson batch 09 covers four U3.6 Beginner source lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-01.js");
  const lessonsStart=sourceText.indexOf("const lessons =");
  const arrayStart=sourceText.indexOf("[",lessonsStart);
  const arrayEnd=sourceText.indexOf("];",arrayStart);
  assert.ok(lessonsStart>=0&&arrayStart>lessonsStart&&arrayEnd>arrayStart,"English Lesson tranche 01 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-adjectives-adverbs","b-comparatives-superlatives","b-prepositions-time-place","b-future-forms"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(JSON.stringify(practice.options),JSON.stringify(original.practices[index].options),id+" preserves English target options "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 10 covers four U3.6 Beginner lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-03.js");
  const itemsStart=sourceText.indexOf("const items=");
  const arrayStart=sourceText.indexOf("[",itemsStart);
  const zhStart=sourceText.indexOf(", zh=",arrayStart);
  const arrayEnd=sourceText.lastIndexOf("]",zhStart);
  assert.ok(itemsStart>=0&&arrayStart>itemsStart&&arrayEnd>arrayStart,"English Lesson tranche 03 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-adverbs-frequency","b-modal-can-could","b-imperatives-instructions","b-basic-connectors"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(JSON.stringify(practice.options),JSON.stringify(original.practices[index].options),id+" preserves English target options "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 11 covers the three U2.9 source expansion lessons",()=>{
  const window=loadLessonSources();
  vm.runInNewContext(read("data/english-lessons-expansion.js"),{window},{filename:"english-lessons-expansion.js"});
  const source=Object.values(window.SWIFT_ENGLISH_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-question-forms-negatives","i-passive-voice","a-reported-speech"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists after the expansion module loads");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    assert.match(target.title,/[ぁ-ゖァ-ヺ一-龯]/u,id+" title is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(JSON.stringify(practice.options),JSON.stringify(original.practices[index].options),id+" preserves English target options "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 12 covers four U3.6 Intermediate and Advanced lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-02.js");
  const groupsStart=sourceText.indexOf("const groups");
  const objectStart=sourceText.indexOf("{",groupsStart);
  const zhStart=sourceText.indexOf("const zh",objectStart);
  const objectEnd=sourceText.lastIndexOf("};",zhStart);
  assert.ok(groupsStart>=0&&objectStart>groupsStart&&objectEnd>objectStart,"English Lesson tranche 02 source catalogue is readable");
  const groups=JSON.parse(sourceText.slice(objectStart,objectEnd+1));
  const source=Object.values(groups).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["i-relative-clauses","i-gerunds-infinitives","a-paraphrase-synthesis","a-argument-evidence"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(JSON.stringify(practice.options),JSON.stringify(original.practices[index].options),id+" preserves English target options "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 13 covers seven U3.6 source lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-04.js");
  const rowsStart=sourceText.indexOf("const rows=");
  const arrayStart=sourceText.indexOf("[",rowsStart);
  const arrayEnd=sourceText.indexOf("];",arrayStart);
  assert.ok(rowsStart>=0&&arrayStart>rowsStart&&arrayEnd>arrayStart,"English Lesson tranche 04 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-countable-uncountable","b-articles-a-an-the","b-past-continuous","b-possessives-pronouns","i-present-perfect-experience","i-past-perfect","i-conditionals-zero-first"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    assert.equal(JSON.stringify(target.practices[0].options),JSON.stringify(original.practices[0].options),id+" preserves the English target options");
    assert.equal(target.practices[0].answer,original.practices[0].answer,id+" preserves the first answer index");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 14 covers eight U3.6 Intermediate and Advanced source lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-04.js");
  const rowsStart=sourceText.indexOf("const rows=");
  const arrayStart=sourceText.indexOf("[",rowsStart);
  const arrayEnd=sourceText.indexOf("];",arrayStart);
  assert.ok(rowsStart>=0&&arrayStart>rowsStart&&arrayEnd>arrayStart,"English Lesson tranche 04 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["i-passive-present-past","i-reported-speech-statements","i-gerund-after-prepositions","a-inversion-emphasis","a-subjunctive-formal","a-cleft-sentences","a-hedging-academic","a-parallel-structure"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    assert.equal(JSON.stringify(target.practices[0].options),JSON.stringify(original.practices[0].options),id+" preserves the English target options");
    assert.equal(target.practices[0].answer,original.practices[0].answer,id+" preserves the first answer index");
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
    });
  }
});


test("Japanese English Lesson batch 15 completes all remaining U3.6 permanent Lessons",()=>{
  const window=loadLessonSources();
  const sourceText=read("data/english-lessons-u3-6-tranche-05.js");
  const rowsStart=sourceText.indexOf("const rows=");
  const arrayStart=sourceText.indexOf("[",rowsStart);
  const arrayEnd=sourceText.indexOf("];",arrayStart);
  assert.ok(rowsStart>=0&&arrayStart>rowsStart&&arrayEnd>arrayStart,"English Lesson tranche 05 source catalogue is readable");
  const source=JSON.parse(sourceText.slice(arrayStart,arrayEnd+1));
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  const ids=["b-subject-object-pronouns","b-there-is-are","i-future-perfect-continuous","i-modal-deduction","i-question-tags","i-relative-pronoun-omission","i-participle-adjectives","i-used-to-would","i-causative-have-get","a-nominalisation","a-advanced-conditionals","a-concession-although-despite","a-participle-clauses","a-argument-counterargument","a-register-genre"];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    for(const field of ["topic","title","summary","explanation"])
      assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
    assert.equal(JSON.stringify(target.examples),JSON.stringify(original.examples),id+" preserves English learning examples");
    const answerPositions=new Set();
    target.practices.forEach((practice,index)=>{
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves choice count "+index);
      assert.ok(Number.isInteger(practice.answer)&&practice.answer>=0&&practice.answer<practice.options.length,id+" answer index is valid "+index);
      answerPositions.add(practice.answer);
    });
    assert.ok(answerPositions.size>=2,id+" practice bank varies the correct answer position");
  }
});


test("Japanese translations cover all 72 Malaysian Standard Malay permanent Lessons",()=>{
 const window={};
 const sandbox={window};
 const files=[
  "data/malay-lessons.js",
  "data/malay-lessons-expansion-02.js",
  "data/malay-lessons-expansion-03.js",
  "data/malay-lessons-expansion-04.js",
  "data/malay-lessons-expansion-05.js",
  "data/malay-lessons-expansion-06.js",
  "data/malay-lessons-expansion-07.js",
  "data/malay-lessons-expansion-08.js",
  "data/languages/japanese-lesson-translations.js"
 ];
 for(const file of files)vm.runInNewContext(read(file),sandbox,{filename:file});
 const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_MALAY_LESSONS[level]||[]);
 const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.ms;
 const sourceIds=source.map(item=>item.id);
 assert.equal(source.length,72,"Malay permanent Lesson source catalogue contains 72 lessons");
 assert.equal(new Set(sourceIds).size,72,"Malay permanent Lesson IDs are unique across all expansion batches");
 assert.ok(Object.isFrozen(window.SWIFT_LESSON_TRANSLATIONS_JA),"Japanese lesson registry remains immutable");
 assert.ok(Object.isFrozen(translated),"Malay Japanese lesson map remains immutable");
 for(const original of source){
  const id=original.id,target=translated[id];
  assert.ok(target,id+" has a Japanese translation");
  for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
   assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
  for(const field of ["topic","title","summary"])
   assert.match(target[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  for(const field of ["explanation","points","examples","mistakes"]){
   assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
   target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
  }
  assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
  target.practices.forEach((practice,index)=>{
   assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
   assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves option count "+index);
   assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
   practice.options.forEach((option,optionIndex)=>{
     const sourceOption=original.practices[index].options[optionIndex];
     const sourceMalay=typeof sourceOption==="string"?sourceOption:sourceOption.ms;
     assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(option)||option===sourceMalay,id+" option "+index+"-"+optionIndex+" is Japanese support or a preserved Malay answer token");
    });
  });
 }
 assert.equal(Object.keys(translated).filter(id=>sourceIds.includes(id)).length,72,"all 72 Malay source lessons are covered");
});


test("English Lessons runtime loads and packages all 72 permanent source lessons",()=>{
 const window={};
 const sandbox={window};
 const files=[
  "data/languages/english-lessons.js",
  "data/english-lessons-expansion.js",
  "data/english-lessons-u3-6-tranche-01.js",
  "data/english-lessons-u3-6-tranche-02.js",
  "data/english-lessons-u3-6-tranche-03.js",
  "data/english-lessons-u3-6-tranche-04.js",
  "data/english-lessons-u3-6-tranche-05.js",
  "data/english-lessons-u3-6-tranche-06.js"
 ];
 for(const file of files)vm.runInNewContext(read(file),sandbox,{filename:file});
 const source=window.SWIFT_ENGLISH_LESSONS;
 const permanent=["beginner","intermediate","advanced"].flatMap(difficulty=>
  (Array.isArray(source?.[difficulty])?source[difficulty]:[]).map(item=>({...item,difficulty:item?.difficulty||difficulty}))
 );
 const ids=permanent.map(item=>item.id);
 assert.equal(permanent.length,72,"the fully loaded English runtime catalogue contains 72 lessons");
 assert.equal(new Set(ids).size,72,"all loaded English lesson IDs are unique");
 const loader=read("js/core/content-loader.js");
 for(const file of files)assert.ok(loader.includes('"'+file), "content loader includes "+file);
  assert.match(loader,/feature === "lessons" && \["en","zh","ms"\]\.includes\(code\)/,"all existing course Lesson catalogues use the bounded loader");
  assert.match(loader,/await loadSequential\(sources\.slice\(0,1\)\)/,"base Lesson catalogue loads before expansion tranches");
  assert.match(loader,/await loadConcurrent\(sources\.slice\(1\)\)/,"ordered Lesson expansion and target overlays load in bounded concurrent batches");
 assert.equal(permanent.filter(item=>item.difficulty==="beginner").length,24,"beginner catalogue has 24 lessons");
 assert.equal(permanent.filter(item=>item.difficulty==="intermediate").length,24,"intermediate catalogue has 24 lessons");
 assert.equal(permanent.filter(item=>item.difficulty==="advanced").length,24,"advanced catalogue has 24 lessons");
});


test("Japanese support covers all 72 English permanent Lessons without translating away English learning targets",()=>{
 const window={};
 const sandbox={window};
 const files=[
  "data/languages/english-lessons.js",
  "data/english-lessons-expansion.js",
  "data/english-lessons-u3-6-tranche-01.js",
  "data/english-lessons-u3-6-tranche-02.js",
  "data/english-lessons-u3-6-tranche-03.js",
  "data/english-lessons-u3-6-tranche-04.js",
  "data/english-lessons-u3-6-tranche-05.js",
  "data/english-lessons-u3-6-tranche-06.js",
  "data/languages/japanese-lesson-translations.js"
 ];
 for(const file of files)vm.runInNewContext(read(file),sandbox,{filename:file});
 const source=["beginner","intermediate","advanced"].flatMap(level=>window.SWIFT_ENGLISH_LESSONS[level]||[]);
 const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
 const sourceIds=source.map(item=>item.id);
 const missingExamples=[];
 assert.equal(source.length,72,"English permanent Lesson catalogue contains 72 lessons");
 assert.equal(new Set(sourceIds).size,72,"English permanent Lesson IDs are unique");
 for(const original of source){
  const id=original.id,target=translated[id];
  assert.ok(target,id+" has Japanese support");
  for(const field of ["topic","title","summary","explanation","points","examples","mistakes","practices"])
   assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
  for(const field of ["topic","title","summary","explanation"])
   assert.match(String(target[field]),/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  assert.equal(target.examples.length,original.examples.length,id+" preserves English example count");
  target.examples.forEach((example,index)=>{
   const sourceExample=original.examples[index];
   if(!(example===sourceExample||(/[ぁ-ゖァ-ヺ一-龯]/u.test(example)&&example.includes(sourceExample))))missingExamples.push({id,index,source:sourceExample,translated:example});
  });
  for(const field of ["points","mistakes"]){
   assert.equal(target[field].length,original[field].length,id+" preserves "+field+" count");
   target[field].forEach((value,index)=>assert.match(value,/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" "+index+" is Japanese"));
  }
  assert.equal(target.practices.length,original.practices.length,id+" preserves practice count");
  target.practices.forEach((practice,index)=>{
   assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt "+index+" is Japanese");
   assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves English practice option count "+index);
   practice.options.forEach((option,optionIndex)=>assert.ok(typeof option==="string"&&option.trim(),id+" option "+index+"-"+optionIndex+" remains available as an English or Japanese learning target"));
   assert.ok(Number.isInteger(practice.answer)&&practice.answer>=0&&practice.answer<practice.options.length,id+" has a valid Japanese practice answer index "+index);
  });
 }
 assert.deepEqual(missingExamples,[],"English source examples remain visible alongside Japanese translations");
 assert.equal(Object.keys(translated).filter(id=>sourceIds.includes(id)).length,72,"all 72 English source lessons are covered");
});
