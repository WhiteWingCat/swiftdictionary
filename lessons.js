/* SwiftDictionary U3.2 — Permanent Lessons feature runtime.
 * Loaded only when Lessons or a lesson-review action is requested.
 * Shared shell state/data remain in index.html until the content-package phase.
 */
(() => {
  "use strict";

// Update 2.2.0 Lessons Foundation
    const lessonMs=()=>window.SWIFT_LESSON_TRANSLATIONS_MS||{en:{},zh:{}};
    const lessonJa=()=>window.SWIFT_LESSON_TRANSLATIONS_JA||{en:{},zh:{},ms:{}};
    const isJapaneseLessonsPreview=()=>course==="ja"&&window.SWIFT_JAPANESE_LESSONS_PREVIEW===true;
    const lessonMsPractice=()=>window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.lessons||{};
    const lessonMsRecord=x=>lessonMs()[isChineseCourse()?"zh":"en"]?.[x.id]||null;
    const lessonJaRecord=x=>lessonJa()[course]?.[x.id]||null;
    const lessonMsTextLookup=new Map();
    function indexLessonSupportText(source,support){
      if(source===null||source===undefined||support===null||support===undefined)return;
      if(Array.isArray(source)){
        if(Array.isArray(support))source.forEach((value,index)=>indexLessonSupportText(value,support[index]));
        return;
      }
      if(typeof source==="string"&&typeof support==="string"){
        if(source.trim()&&support.trim())lessonMsTextLookup.set(source,support);
        return;
      }
      if(source&&typeof source==="object"&&typeof support==="string"){
        for(const key of ["zh","en","ms","text","value"])if(typeof source[key]==="string"&&source[key].trim())lessonMsTextLookup.set(source[key],support);
        return;
      }
      if(source&&typeof source==="object"&&support&&typeof support==="object"){
        for(const key of Object.keys(support))if(key in source)indexLessonSupportText(source[key],support[key]);
      }
    }
    function rebuildLessonMsTextLookup(){
      lessonMsTextLookup.clear();
      for(const [code,catalogue] of [["en",lessonData],["zh",window.SWIFT_CHINESE_LESSONS||{}]]){
        const translations=lessonMs()[code]||{};
        for(const items of Object.values(catalogue||{}))for(const lesson of Array.isArray(items)?items:[]){
          const translated=translations[lesson.id];
          if(translated)for(const key of Object.keys(translated))indexLessonSupportText(lesson[key],translated[key]);
        }
      }
    }
    rebuildLessonMsTextLookup();

    const lessonTopicIds={
      "Sentence basics":"sentence-basics",
      "Verb tenses":"verb-tenses",
      "Nouns and articles":"nouns-and-articles",
      "Everyday vocabulary":"everyday-vocabulary",
      "Nouns and quantity":"nouns-and-quantity",
      "Phrasal verbs":"phrasal-verbs",
      "Collocations":"collocations",
      "Word formation":"word-formation",
      "Conditional sentences":"conditional-sentences",
      "Advanced grammar":"advanced-grammar",
      "Idioms and fixed expressions":"idioms-fixed-expressions",
      "Academic and professional English":"academic-professional-english",
      "Precise vocabulary":"precise-vocabulary"
    };
function lessonTopicIdFor(x){return x.topic_id||lessonTopicIds[x.topic]||null;}
function lessonField(x,key){
  const japaneseOutbound=course==="ja"?window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.[translationLanguage]?.[x.id]:null;
  const japaneseCard=course==="ja"?window.SWIFT_JAPANESE_LESSON_CARD_TRANSLATIONS_BY_TARGET?.[translationLanguage]?.[x.id]:null;
  if(japaneseOutbound&&japaneseOutbound[key]!==undefined){
    if(key==="examples"&&Array.isArray(x.examples)&&Array.isArray(japaneseOutbound.examples)){
      return x.examples.map((example,index)=>({...example,translation:japaneseOutbound.examples[index]||""}));
    }
    return japaneseOutbound[key];
  }
  if(japaneseCard&&japaneseCard[key]!==undefined)return japaneseCard[key];
  const dynamic=window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR?.[course]?.[translationLanguage]?.[x.id];
  if(dynamic&&dynamic[key]!==undefined){
    if(course==="ja"&&key==="examples"&&Array.isArray(x.examples)&&Array.isArray(dynamic.examples)){
      return x.examples.map((example,index)=>{
        if(!example||typeof example!=="object"||typeof example.phrase!=="string")return dynamic.examples[index]??example;
        const translated=dynamic.examples[index];
        const translation=typeof translated==="string"?translated:
          typeof translated?.translation==="string"?translated.translation:
          typeof translated?.phrase==="string"?translated.phrase:"";
        return {...example,translation};
      });
    }
    return dynamic[key];
  }
  const ja=translationLanguage==="ja"?lessonJaRecord(x):null;
  if(ja&&ja[key]!==undefined)return ja[key];
  const ms=translationLanguage==="ms"&&!isMalayCourse()?lessonMsRecord(x):null;
  if(ms&&ms[key]!==undefined)return ms[key];
  if(isChineseCourse())return x[key];
  const z=translationLanguage==="zh"?lessonZh[x.id]:null;
  return z&&z[key]!==undefined?z[key]:x[key];
}
function lessonPractice(x){
  const src=x.practices||[x.practice];
  const dynamic=window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR?.[course]?.[translationLanguage]?.[x.id];
  const japaneseOutbound=course==="ja"?window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.[translationLanguage]?.[x.id]:null;
  // English lessons have a legacy Simplified Chinese practice pack. Keep its
  // prompt/options aligned by source index while applying the shuffled order.
  // Malay target practice is selected only when an explicit per-question
  // translation pack exists; otherwise retain the source-language prompt.
  const support=dynamic?.practices||japaneseOutbound?.practices||(translationLanguage==="ja"
    ? lessonJaRecord(x)?.practices
    :translationLanguage==="zh"&&!isChineseCourse()&&!isMalayCourse()
      ?lessonZh[x.id]?.practices
      :translationLanguage==="ms"&&!isMalayCourse()
        ?(lessonMsRecord(x)?.practices||lessonMsPractice()[isChineseCourse()?"zh":"en"]?.[x.id])
        :null);
  const orders=ls.practiceOptionOrders?.[x.id];
  const practiceValue=(source,translated)=>{
    if(translationLanguage==="ms"&&isChineseCourse()&&source&&typeof source==="object"&&typeof source.zh==="string"&&typeof translated==="string"){
      return {...source,translations:{...(source.translations||{}),ms:translated}};
    }
    return translated??source;
  };
  return src.map((q,i)=>{
    const translated=support?.[i];
    const order=orders?.[i]||q.options.map((_,j)=>j);
    return {
      q:practiceValue(q.q,translated?.q),
      options:order.map(j=>practiceValue(q.options[j],translated?.options?.[j])),
      answer:order.indexOf(q.answer)
    };
  });
}
function allLessonsForTypedReadiness(){
  const contentPackage=window.SWIFT_CONTENT_PACKAGES?.get(course);
  if(Array.isArray(contentPackage?.lessons?.permanent)&&contentPackage.lessons.permanent.length)return contentPackage.lessons.permanent.map(item=>item.legacySource||item);
  const catalogue=isChineseCourse()?chineseLessonData():lessonData;
  return Object.values(catalogue||{}).flat();
}
function lessonTypedPractice(x){
  const typing=window.SwiftLessonTyping;
  if(!typing)return [];
  const readiness=typing.readiness(allLessonsForTypedReadiness(),course);
  return readiness.ready?typing.approvedForLesson(x,course):[];
}
function lessonTypingCopy(en,zh,ms,ja){return translationLanguage==="ja"?(ja||window.SwiftUILocalization?.translateCopy(en)||en):course==="zh"?zh:course==="ms"?ms:en;}
function lessonTypedText(q,field){const translations=q?.[field+"Translations"];const code=translationLanguage||course;return translations&&typeof translations[code]==="string"?translations[code]:(q?.[field]||"");}
    function shuffleLessonOptionOrders(x){const src=x.practices||[x.practice],previous=ls.lastPracticeOptionOrders?.[x.id]||[];const orders=src.map((q,i)=>{const base=q.options.map((_,j)=>j);let order=base.slice();for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]];}if(order.length>1&&previous[i]&&order.every((v,j)=>v===previous[i][j])){for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]];}if(order.every((v,j)=>v===previous[i][j]))order.push(order.shift());}return order;});ls.lastPracticeOptionOrders={...(ls.lastPracticeOptionOrders||{}),[x.id]:orders.map(a=>a.slice())};ls.practiceOptionOrders={...(ls.practiceOptionOrders||{}),[x.id]:orders};}
    const chineseLessonData=()=>window.SWIFT_CHINESE_LESSONS||{beginner:[],intermediate:[],advanced:[]};
    const lessons=()=>{
      const contentPackage=window.SWIFT_CONTENT_PACKAGES?.get(course);
      if(Array.isArray(contentPackage?.lessons?.permanent)&&contentPackage.lessons.permanent.length){
        return contentPackage.lessons.permanent
          .filter(item=>item.difficulty===ls.difficulty)
          .map(item=>item.legacySource||item);
      }
      if(isChineseCourse())return chineseLessonData()[ls.difficulty]||[];
      if(isEnglishCourse())return lessonData[ls.difficulty]||[];
      throw new Error("Lessons are not available for language: "+course);
    };
const progressFor=id=>ls.progress.find(p=>p.learning_language===course&&p.lesson_id===id&&p.difficulty===ls.difficulty);
function lessonRenderText(value){
      if(Array.isArray(value))return value.map(lessonRenderText).join("");
      if(course==="ja"&&value&&typeof value==="object"&&typeof value.phrase==="string"){
        const reading=value.reading||"";
        const translation=value.translation||"";
        return '<span class="lesson-bilingual-block"><span class="lesson-japanese-line">'+escapeHTML(value.phrase)+'</span>'+
          (reading?'<span class="lesson-japanese-reading-line">'+escapeHTML(reading)+'</span>':"")+
          (translation?'<span class="lesson-selected-translation">'+escapeHTML(translation)+'</span>':"")+'</span>';
      }
      if(isMalayCourse()&&value&&typeof value==="object"&&typeof value.ms==="string"){
        const support=translationLanguage==="zh"?value.zh:translationLanguage==="en"?value.en:"";
        return '<span class="lesson-bilingual-block"><span class="lesson-primary-line">'+escapeHTML(value.ms)+'</span>'+(support?'<span class="lesson-selected-translation">'+escapeHTML(support)+'</span>':"")+'</span>';
      }
      if(isChineseCourse()&&value&&typeof value==="object"&&typeof value.zh==="string"){
        const support=translationLanguage==="ms"?(lessonMsTextLookup.get(value.zh)||value.translations?.ms||"")
          :translationLanguage==="en"?(value.en||"")
          :value.translations?.[translationLanguage]||"";
        const selected=support?(translationLanguage==="en"?'<span class="lesson-english-line">'+escapeHTML(support)+'</span>':'<span class="lesson-selected-translation">'+escapeHTML(support)+'</span>'):"";
        return '<span class="lesson-bilingual-block"><span class="lesson-chinese-line">'+escapeHTML(value.zh)+'</span><span class="lesson-pinyin-line">'+escapeHTML(value.pinyin||"")+'</span>'+selected+'</span>';
      }
      if(typeof value==="string"&&translationLanguage==="ms"&&(isEnglishCourse()||isChineseCourse())){
        const support=lessonMsTextLookup.get(value)||"";
        if(support)return '<span class="lesson-bilingual-block"><span class="lesson-primary-line">'+escapeHTML(value)+'</span><span class="lesson-selected-translation">'+escapeHTML(support)+'</span></span>';
      }
      return escapeHTML(value??"");
    }
function lessonTopicText(x){
  if(translationLanguage==="ja")return lessonRenderText(lessonField(x,"topic"));
  if(isChineseCourse()){
    const topic=x.topicDisplay||x.topic;
    const ms=translationLanguage==="ms"?lessonMsRecord(x)?.topic:"";
    return lessonRenderText(ms?{...topic,translations:{...(topic?.translations||{}),ms}}:topic);
  }
  if(isMalayCourse())return lessonRenderText(x.topic);
  return lessonRenderText(lessonField(x,"topic"));
}
async function loadLessonProgress(){
      if(isJapaneseLessonsPreview()||!currentUser||!supabaseClient){ls.progress=[];return;}
      const {data,error}=await supabaseClient.from("lesson_progress")
        .select("learning_language,difficulty,lesson_id,status,started_at,completed_at,updated_at")
        .eq("user_id",currentUser.id).eq("learning_language",course);
      if(error)throw error;
      ls.progress=data||[];
    }
function lessonTopicKey(x){
      return (isChineseCourse() || isMalayCourse()) ? (x.topic_id || "") : lessonField(x,"topic");
    }
    function renderLessons(){
      const dailyLearningSection=el("dailyLearningPage");
      if(dailyLearningSection)dailyLearningSection.hidden=isJapaneseLessonsPreview();
      const helpTip=el("lessonsPage")?.querySelector('[data-learning-help="lessons"]');
      if(helpTip){
        const helpLabel=course==="ms"?"Bantuan & petua":translationLanguage==="zh"?"帮助与提示":"Help & tips";
        helpTip.textContent="?";
        helpTip.setAttribute("aria-label",helpLabel+" — Lessons introduction and FAQs");
        helpTip.title=helpLabel;
      }
      const lessonsIntro=el("lessonsBannerDescription");
      if(lessonsIntro){
        if(course==="zh")lessonsIntro.textContent=translationLanguage==="zh"?"通过讲解、例句和练习学习中文。建议使用中文键盘。":"Build Chinese skills through guided explanations, examples and practice. A Chinese keyboard is recommended.";
        else if(course==="ms")lessonsIntro.textContent="Pelajari Bahasa Melayu melalui penerangan, contoh dan latihan ringkas.";
        else if(course==="ja")lessonsIntro.textContent="日本語の文型と日常表現を、目安となるJLPT N5〜N1のレベル別に学びます。JLPTレベルは学習用の目安です。";
        else lessonsIntro.textContent=translationLanguage==="zh"?"通过引导式讲解、示例和简短练习提升英语能力。":"Build language skills through guided explanations, examples and short practice.";
      }
      const topic=el("lessonTopicFilter");
      const currentLessons=lessons();
      const jlptWrap=el("lessonJlptFilterWrap"),jlpt=el("lessonJlptFilter");
      if(jlptWrap&&jlpt){
        jlptWrap.hidden=course!=="ja";
        if(course==="ja"){
          const jlptOrder=["N5","N4","N3","N2","N1"];
          const availableLevels=jlptOrder.filter(level=>currentLessons.some(item=>item.jlpt?.level===level));
          if(!availableLevels.includes(ls.jlptLevel))ls.jlptLevel="all";
          jlpt.innerHTML='<option value="all">All levels</option>'+availableLevels.map(level=>'<option value="'+level+'">'+level+'</option>').join("");
          jlpt.value=ls.jlptLevel||"all";
          if(!jlpt.dataset.swiftBound){
            jlpt.addEventListener("change",()=>{
              ls.jlptLevel=jlpt.value||"all";
              ls.topic="all";
              renderLessons();
            });
            jlpt.dataset.swiftBound="true";
          }
        }else{
          ls.jlptLevel="all";
        }
      }
      const scopedLessons=course==="ja"&&ls.jlptLevel&&ls.jlptLevel!=="all"
        ?currentLessons.filter(item=>item.jlpt?.level===ls.jlptLevel)
        :currentLessons;
      const topics=[...new Set(scopedLessons.map(lessonTopicKey).filter(Boolean))];
      topic.innerHTML='<option value="all">All topics</option>'+topics.map(value=>{
        const item=scopedLessons.find(x=>lessonTopicKey(x)===value);
        const label=isChineseCourse()?(translationLanguage==="ms"?(lessonMsRecord(item)?.topic||item?.topicDisplay?.en||value):(item?.topicDisplay?.en||item?.topicDisplay?.zh||value)):isMalayCourse()?(item?.topic?.ms||value):value;
        return '<option value="'+escapeHTML(value)+'">'+escapeHTML(label)+'</option>';
      }).join("");
      if(ls.topic!=="all"&&!topics.includes(ls.topic))ls.topic="all";
      topic.value=ls.topic;
      const done=scopedLessons.filter(x=>progressFor(x.id)?.status==="completed").length;
      el("lessonDifficultySummary").textContent=scopedLessons.length+" lessons · "+done+" completed. Each difficulty keeps its own progress.";
      el("lessonProgressSummary").textContent=isJapaneseLessonsPreview()?"Preview only · progress is not saved":currentUser?done+" of "+scopedLessons.length+" completed":"Sign in to save progress";
      el("lessonCards").innerHTML="";
      scopedLessons.filter(x=>ls.topic==="all"||lessonTopicKey(x)===ls.topic).forEach(x=>{
        const p=progressFor(x.id);
        const status=p?.status==="completed"?"Completed":p?"In progress":"Not started";
        const cls=p?.status==="completed"?"completed":p?"in-progress":"not-started";
        const blocked=!isJapaneseLessonsPreview()&&!p&&ls.allowanceKnown&&!ls.allowanceUnlimited&&ls.allowanceRemaining<=0;
        const topicMarkup=lessonTopicText(x);
        const titleMarkup=lessonRenderText(lessonField(x,"title"));
        const summaryMarkup=lessonRenderText(lessonField(x,"summary"));
        const b=document.createElement("button");
        b.className="lesson-card";
        b.dataset.lessonId=x.id;
        b.disabled=blocked;
        b.innerHTML='<span class="lesson-card-main"><span class="lesson-chip">'+topicMarkup+'</span><h3>'+titleMarkup+'</h3><p>'+summaryMarkup+'</p></span><span class="lesson-status '+cls+'">'+(blocked?"Daily limit reached":status)+'</span>';
        if(blocked)b.title="Your daily lesson-completion allowance has been used. Completed lessons remain available to review.";
        b.onclick=()=>openLesson(x.id);
        el("lessonCards").appendChild(b);
      });
    }
    function lessonExpandableGroup(items,renderItem,zh,tag="div"){
      const values=Array.isArray(items)?items:[];
      const hasMore=values.length>3;
      const moreLabel=zh?"展开其余 "+(values.length-3)+" 项":"Show all "+values.length+" items";
      const lessLabel=zh?"收起列表":"Show fewer";
      return '<div class="lesson-expandable-group"><'+tag+' class="lesson-expandable-items">'+values.map((item,index)=>renderItem(item,index>=3)).join("")+'</'+tag+'>'+(hasMore?'<button type="button" class="secondary-button lesson-list-toggle" data-lesson-list-toggle aria-expanded="false" data-more-label="'+escapeHTML(moreLabel)+'" data-less-label="'+escapeHTML(lessLabel)+'">'+escapeHTML(moreLabel)+'</button>':"")+'</div>';
    }
    function renderLesson(x,preservePractice=false){
      ls.active=x;
      const qs=lessonPractice(x);
      const typedQs=lessonTypedPractice(x);
      const practiceTotal=qs.length+typedQs.length;
      const selectedAnswers=preservePractice?qs.map((q,i)=>document.querySelector('input[name="lessonAnswer'+i+'"]:checked')?.value??null):[];
      const selectedTypedAnswers=preservePractice?typedQs.map((q,i)=>document.getElementById("lessonTypedAnswer"+i)?.value??ls.typedDrafts?.[i]??""):[];
      if(!preservePractice||!Array.isArray(ls.typedDrafts)||ls.typedDrafts.length!==typedQs.length)ls.typedDrafts=typedQs.map((q,i)=>selectedTypedAnswers[i]??"");
      if(!preservePractice||!Array.isArray(ls.practicePassed)||ls.practicePassed.length!==practiceTotal)ls.practicePassed=Array.from({length:practiceTotal},()=>false);
      if(!preservePractice||!Array.isArray(ls.practiceFirstTry)||ls.practiceFirstTry.length!==practiceTotal)ls.practiceFirstTry=Array.from({length:practiceTotal},()=>null);
      if(!preservePractice||!Array.isArray(ls.practiceAttemptCounts)||ls.practiceAttemptCounts.length!==practiceTotal){ls.practiceAttemptCounts=Array.from({length:practiceTotal},()=>0);ls.practiceLastChecked=Array.from({length:practiceTotal},()=>null);ls.typedFailedAttempts=Array.from({length:typedQs.length},()=>0);ls.practiceIncorrectAttemptCount=0;ls.practiceRetryCount=0;}
      const zh=translationLanguage==="zh";
      const examples=lessonExpandableGroup(lessonField(x,"examples"),(s,extra)=>'<div class="lesson-example lesson-expandable-item"'+(extra?' data-expandable-extra hidden':'')+'>'+lessonRenderText(s)+'</div>',zh);
      const explanationValue=lessonField(x,"explanation");
      const explanationHtml=Array.isArray(explanationValue)
        ?explanationValue.map(s=>'<p class="lesson-explanation-paragraph">'+lessonRenderText(s)+'</p>').join("")
        :'<p>'+lessonRenderText(explanationValue)+'</p>';
      const breakdown=lessonField(x,"breakdown");
      const breakdownHtml=breakdown
        ?'<h3>'+(zh?"句子结构":"Sentence breakdown")+'</h3>'+lessonRenderText(breakdown.title)+'<p>'+lessonRenderText(breakdown.intro)+'</p>'
          +(breakdown.sentence?'<div class="lesson-breakdown-sentence">'+breakdown.sentence.map(p=>'<span class="lesson-breakdown-token"><mark class="lesson-focus-'+p.role+'">'+lessonRenderText(p.text)+'</mark></span>').join("")+'</div>':"")
          +'<div class="lesson-breakdown">'+(breakdown.parts||[]).map(p=>'<span><strong>'+lessonRenderText(p.text)+'</strong><small>'+lessonRenderText(p.label)+'</small></span>').join("")+'</div>'
        :"";
      const done=progressFor(x.id)?.status==="completed";
      const topicHtml=lessonTopicText(x);
      const keyPoints=lessonExpandableGroup(lessonField(x,"points"),(p,extra)=>'<li class="lesson-key-point lesson-expandable-item"'+(extra?' data-expandable-extra hidden':'')+'><span class="lesson-key-point-label">'+(zh?"重点":"KEY IDEA")+'</span><div class="lesson-key-point-copy">'+lessonRenderText(p)+'</div></li>',zh,"ul");
      const contentBox='<div class="lesson-content-box"><h3>'+(zh?"本课目标":"What you will learn")+'</h3>'+keyPoints+'<h3>'+(zh?"讲解":"Explanation")+'</h3>'+explanationHtml+breakdownHtml+'<h3>'+(zh?"语境例句":"Examples in context")+'</h3>'+examples+'<h3>'+(zh?"常见错误":"Common mistakes")+'</h3><ul>'+lessonField(x,"mistakes").map(m=>'<li>'+lessonRenderText(m)+'</li>').join("")+'</ul></div>';
      const typedPracticeHtml=typedQs.map((q,i)=>{
        const stateIndex=qs.length+i;
        const promptParts=lessonTypedText(q,"prompt").split("{{blank}}");
        const promptHtml=lessonRenderText(promptParts[0])+'<span class="lesson-typed-blank"><input class="lesson-typed-answer" id="lessonTypedAnswer'+i+'" type="text" maxlength="256" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="'+escapeHTML(lessonTypingCopy("Missing word for typing question "+(i+1),"第 "+(i+1)+" 题缺失词语答案","第 "+(i+1)+" 题缺失词语答案"))+'" aria-describedby="lessonTypedFeedback'+i+'" value="'+escapeHTML(ls.typedDrafts[i]||"")+'" /></span>'+lessonRenderText(promptParts[1]);
        const hintText=lessonTypedText(q,"hint");const hint=hintText?'<p class="lesson-typed-hint" id="lessonTypedHint'+i+'"'+(ls.practiceFirstTry[stateIndex]===false?'':' hidden')+'><strong>'+lessonTypingCopy("Hint: ","提示：","提示：")+'</strong>'+lessonRenderText(hintText)+'</p>':"";
        return '<article class="lesson-question lesson-typed-question" data-typed-question="'+i+'" role="group" aria-labelledby="lessonTypedQuestionTitle'+i+'"><p class="lesson-question-title" id="lessonTypedQuestionTitle'+i+'">'+(i+qs.length+1)+'. '+promptHtml+'</p><button class="secondary-button check-lesson-typed-answer" type="button" data-question="'+i+'">'+lessonTypingCopy("Check answer","检查答案","Semak jawapan")+'</button>'+hint+'<p class="lesson-question-feedback" id="lessonTypedFeedback'+i+'" role="status" aria-live="polite"></p></article>';
      }).join("");
      const practiceBox='<div class="lesson-practice-box"><h3>'+(zh?"练习":"Practice")+'</h3><p class="lesson-practice-intro">'+(zh?"完成所有题目并答对，才能结束本课。":"Answer each question correctly. You can retry a question at any time.")+'</p><div class="lesson-practice-progress"><span>'+(zh?"练习进度":"Practice progress")+'</span><strong id="lessonPracticeProgress">0 / '+practiceTotal+' correct</strong></div>'+qs.map((q,i)=>{const compactAnswers=q.options.every(o=>String(o&&typeof o==="object"?(o.zh||o.en||""):o).length<=24);return '<div class="lesson-question" role="group" aria-labelledby="lessonQuestionTitle'+i+'"><h4 class="lesson-question-title" id="lessonQuestionTitle'+i+'">'+(i+1)+'. '+lessonRenderText(q.q)+'</h4><div class="lesson-answer-options'+(compactAnswers?' compact':'')+'">'+q.options.map((o,j)=>'<label><input type="radio" name="lessonAnswer'+i+'" value="'+j+'"> '+lessonRenderText(o)+'</label>').join("")+'</div><button class="secondary-button check-lesson-answer" type="button" data-question="'+i+'">'+(zh?"检查答案":"Check answer")+'</button><p class="lesson-question-feedback" id="lessonAnswerFeedback'+i+'" role="status"></p></div>';}).join("")+typedPracticeHtml+'</div>';
      const practiceTranslationNotice=translationLanguage==="ms"&&!lessonMsRecord(x)?.practices&&!(course==="ja"&&window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.ms?.[x.id]?.practices)?'<p class="muted-note">Malay translation for practice questions is still being prepared; practice questions remain in their original language.</p>':"";
       el("lessonReaderContent").innerHTML='<p class="eyebrow">'+ls.difficulty.toUpperCase()+' · '+topicHtml+'</p><h2 id="lessonDetailHeading">'+lessonRenderText(lessonField(x,"title"))+'</h2><p class="page-intro">'+lessonRenderText(lessonField(x,"summary"))+'</p>'+contentBox+practiceTranslationNotice+practiceBox+'<div class="lesson-completion-state" id="lessonCompletionState" aria-live="polite"><span class="lesson-completion-icon">'+(done?"✓":"○")+'</span><p class="lesson-finish-note" id="lessonFinishNote" role="status">'+(done?(isJapaneseLessonsPreview()?"Preview completed · progress is not saved.":zh?"本课已完成。你可以随时免费重新学习。":"Lesson completed. You can revisit it for free."):(zh?"答对所有练习题后，本课会自动标记为已完成。":"Answer every practice question correctly. Your lesson will then be marked complete automatically."))+'</p></div>'+(done?'<div class="lesson-reader-bottom-actions"><button type="button" class="secondary-button" id="lessonBackBottom">'+(zh?"返回课程列表":"Back to lessons")+' →</button></div>':"");
      document.querySelectorAll("#lessonReaderContent [data-lesson-list-toggle]").forEach(button=>button.addEventListener("click",()=>{
        const expanded=button.getAttribute("aria-expanded")==="true";
        button.closest(".lesson-expandable-group").querySelectorAll("[data-expandable-extra]").forEach(item=>{item.hidden=expanded;});
        button.setAttribute("aria-expanded",String(!expanded));
        button.textContent=expanded?button.dataset.moreLabel:button.dataset.lessLabel;
      }));
      if(done)el("lessonBackBottom").onclick=closeLesson;
      document.querySelectorAll(".check-lesson-answer").forEach(button=>button.onclick=()=>{
        const i=Number(button.dataset.question),q=qs[i],v=document.querySelector('input[name="lessonAnswer'+i+'"]:checked'),feedback=el("lessonAnswerFeedback"+i);
        if(!v){feedback.textContent=zh?"请先选择一个答案。":"Choose an answer first.";return;}
        const correct=Number(v.value)===q.answer;
        const submittedValue=String(v.value);
        if(ls.practiceFirstTry[i]===null){
          ls.practiceFirstTry[i]=correct;ls.practiceAttemptCounts[i]=1;ls.practiceLastChecked[i]=submittedValue;
          if(!correct)ls.practiceIncorrectAttemptCount++;
        }else if(ls.practiceLastChecked[i]!==submittedValue){
          ls.practiceRetryCount++;ls.practiceAttemptCounts[i]=(ls.practiceAttemptCounts[i]||0)+1;ls.practiceLastChecked[i]=submittedValue;
          if(!correct)ls.practiceIncorrectAttemptCount++;
        }
        ls.practicePassed[i]=correct;
        feedback.textContent=correct?(zh?"正确，做得好！":"Correct — well done."):(zh?"还不正确。请重新查看讲解后再试一次。":"Not quite. Review the explanation and try again.");
        feedback.style.color=correct?"#9bd7b3":"#f0a0a0";
        const passed=ls.practicePassed.filter(Boolean).length;
        el("lessonPracticeProgress").textContent=passed+" / "+practiceTotal+" correct";
        el("lessonFinishNote").textContent=done?(isJapaneseLessonsPreview()?"Preview completed · progress is not saved.":zh?"本课已完成，你可以随时重新学习。":"This lesson is already completed. You can revisit it at any time."):passed===practiceTotal?(isJapaneseLessonsPreview()?"All answers correct. Preview completion is local only; no progress will be saved.":zh?"全部答对！正在保存课程进度……":"All answers correct. Saving your lesson progress…"):(zh?"请正确完成所有练习题。":"Answer every practice question correctly to complete the lesson.");
        el("lessonCompletionState").classList.toggle("is-ready",passed===practiceTotal||done);
        el("lessonCompletionState").querySelector(".lesson-completion-icon").textContent=done?"✓":passed===practiceTotal?"✓":"○";
        if(passed===practiceTotal&&!ls.completing){if(done)void saveCompletedLessonPractice(x);else void completeLesson(x);}
      });
      document.querySelectorAll(".lesson-typed-answer").forEach(input=>{
        const i=Number(input.id.replace("lessonTypedAnswer",""));
        const stateIndex=qs.length+i;
        input.addEventListener("input",()=>{
          ls.typedDrafts[i]=input.value;
          const feedback=el("lessonTypedFeedback"+i);
          const checked=ls.practiceLastChecked[stateIndex];
          const current=window.SwiftLessonTyping.normalizeAnswer(input.value,course);
          if(ls.practicePassed[stateIndex]&&(!current.valid||current.value!==checked)){
            ls.practicePassed[stateIndex]=false;
            input.setAttribute("aria-invalid","true");
            if(feedback)feedback.textContent="";
            const passed=ls.practicePassed.filter(Boolean).length;
            el("lessonPracticeProgress").textContent=passed+" / "+practiceTotal+" correct";
            el("lessonCompletionState").classList.remove("is-ready");
            el("lessonCompletionState").querySelector(".lesson-completion-icon").textContent="○";
            el("lessonFinishNote").textContent=lessonTypingCopy("Answer changed. Check it again to update your progress.","答案已更改，请重新检查。","Jawapan telah diubah. Semak semula untuk mengemas kini kemajuan anda.");
          }else if(feedback&&current.valid&&current.value!==checked){
            feedback.textContent="";
            input.removeAttribute("aria-invalid");
          }
        });
      });
      document.querySelectorAll(".check-lesson-typed-answer").forEach(button=>button.onclick=()=>{
        const i=Number(button.dataset.question),stateIndex=qs.length+i,q=typedQs[i];
        const input=document.getElementById("lessonTypedAnswer"+i),feedback=el("lessonTypedFeedback"+i);
        const result=window.SwiftLessonTyping.evaluate(input?.value??"",q.answer,q.acceptedAnswers,course);
        if(!result.valid){
          feedback.textContent=result.reason==="too-long"?lessonTypingCopy("Keep your answer within 128 Unicode characters.","答案不能超过 128 个字符。","Jawapan tidak boleh melebihi 128 aksara Unicode."):lessonTypingCopy("Enter an answer first.","请输入答案。","Masukkan jawapan dahulu.");
          feedback.style.color="#f0a0a0";
          return;
        }
        const correct=result.correct,submittedValue=result.normalized;
        ls.typedDrafts[i]=input.value;
        if(!correct)ls.typedFailedAttempts[i]=(ls.typedFailedAttempts[i]||0)+1;
        if(ls.practiceFirstTry[stateIndex]===null){
          ls.practiceFirstTry[stateIndex]=correct;ls.practiceAttemptCounts[stateIndex]=1;ls.practiceLastChecked[stateIndex]=submittedValue;
          if(!correct)ls.practiceIncorrectAttemptCount++;
        }else if(ls.practiceLastChecked[stateIndex]!==submittedValue){
          ls.practiceRetryCount++;ls.practiceAttemptCounts[stateIndex]=(ls.practiceAttemptCounts[stateIndex]||0)+1;ls.practiceLastChecked[stateIndex]=submittedValue;
          if(!correct)ls.practiceIncorrectAttemptCount++;
        }
        ls.practicePassed[stateIndex]=correct;
        input.setAttribute("aria-invalid",correct?"false":"true");
        feedback.textContent=correct?lessonTypingCopy("Correct — well done.","正确，做得好！","Betul — bagus!"):(ls.typedFailedAttempts[i]>=3?lessonTypingCopy("Not quite. Correct answer: ","还不正确。正确答案是：","Belum tepat. Jawapan yang betul: ")+q.answer:lessonTypingCopy("Not quite. Try again.","还不正确。请再试一次。","Belum tepat. Cuba lagi."));
        feedback.style.color=correct?"#9bd7b3":"#f0a0a0";
        const hint=el("lessonTypedHint"+i);
        if(!correct&&hint)hint.hidden=false;
        const passed=ls.practicePassed.filter(Boolean).length;
        el("lessonPracticeProgress").textContent=passed+" / "+practiceTotal+" correct";
        el("lessonFinishNote").textContent=done?lessonTypingCopy("This lesson is already completed. You can revisit it at any time.","本课已完成，你可以随时重新学习。","Pelajaran ini telah selesai. Anda boleh mengulang kajinya pada bila-bila masa."):passed===practiceTotal?lessonTypingCopy("All answers correct. Saving your lesson progress…","全部答对！正在保存课程进度……","Semua jawapan betul! Kemajuan pelajaran sedang disimpan…"):lessonTypingCopy("Answer every practice question correctly to complete the lesson.","请正确完成所有练习题。","Jawab semua soalan latihan dengan betul untuk melengkapkan pelajaran.");
        el("lessonCompletionState").classList.toggle("is-ready",passed===practiceTotal||done);
        el("lessonCompletionState").querySelector(".lesson-completion-icon").textContent=done?"✓":passed===practiceTotal?"✓":"○";
        if(passed===practiceTotal&&!ls.completing){if(done)void saveCompletedLessonPractice(x);else void completeLesson(x);}
      });
      document.querySelectorAll('.lesson-question input[type="radio"]').forEach(input=>input.addEventListener("change",()=>{
        const i=Number(input.name.replace("lessonAnswer",""));
        ls.practicePassed[i]=false;
        el("lessonAnswerFeedback"+i).textContent="";
        el("lessonPracticeProgress").textContent=ls.practicePassed.filter(Boolean).length+" / "+practiceTotal+" correct";
        el("lessonCompletionState").classList.remove("is-ready");
        el("lessonCompletionState").querySelector(".lesson-completion-icon").textContent="○";
        el("lessonFinishNote").textContent=zh?"答案已更改，请重新检查。":"Answer changed. Check it again to update your progress.";
      }));
      if(preservePractice){
        selectedAnswers.forEach((value,i)=>{if(value!==null){const radio=document.querySelector('input[name="lessonAnswer'+i+'"][value="'+value+'"]');if(radio)radio.checked=true;}});
        selectedTypedAnswers.forEach((value,i)=>{const input=document.getElementById("lessonTypedAnswer"+i);if(input)input.value=value;});
        const passed=ls.practicePassed.filter(Boolean).length;
        el("lessonPracticeProgress").textContent=passed+" / "+practiceTotal+" correct";
        el("lessonCompletionState").classList.toggle("is-ready",done||passed===practiceTotal);
        el("lessonCompletionState").querySelector(".lesson-completion-icon").textContent=done||passed===practiceTotal?"✓":"○";
      }
    }
async function openLesson(id){
      const zh=isEnglishCourse()&&translationLanguage==="zh";
      const preview=isJapaneseLessonsPreview();
      if(ls.busy)return;
      if((!currentUser||!supabaseClient)&&!preview){
        showPage("lessons");
        el("lessonStatus").textContent=zh?"请登录后开始课程。":"Sign in to start a lesson. The library can be browsed without signing in.";
        el("accountDialog").classList.add("open");
        return;
      }
      ls.busy=true;
      try{
        let p=progressFor(id);
        if(preview){
          if(!p){
            p={learning_language:course,difficulty:ls.difficulty,lesson_id:id,status:"in_progress",preview:true};
            ls.progress=ls.progress.filter(item=>!(item.learning_language===course&&item.lesson_id===id&&item.difficulty===ls.difficulty)).concat(p);
          }
        }else if(!p){
          const allowance=await loadLessonAllowance();
          if(!allowance.known||(!allowance.unlimited&&allowance.remaining<=0)){
            el("lessonStatus").textContent=allowance.known
              ?(zh?"今日课程完成额度已用完。你仍可复习已完成的课程。":"Your daily lesson-completion allowance has been used. You can still review completed lessons; new lessons unlock after the daily reset.")
              :(zh?"无法确认课程额度，请刷新页面后再试。":"Your lesson allowance could not be verified. Refresh the page before starting a new lesson.");
            renderLessons();
            return;
          }
          const {data,error}=await supabaseClient.from("lesson_progress").insert({
            user_id:currentUser.id,learning_language:course,difficulty:ls.difficulty,lesson_id:id,status:"in_progress"
          }).select("learning_language,difficulty,lesson_id,status,started_at,completed_at,updated_at").single();
          if(error){
            if(error.code==="23505"){
              const again=await supabaseClient.from("lesson_progress")
                .select("learning_language,difficulty,lesson_id,status,started_at,completed_at,updated_at")
                .eq("user_id",currentUser.id).eq("learning_language",course)
                .eq("difficulty",ls.difficulty).eq("lesson_id",id).single();
              if(again.error)throw error;
              p=again.data;
            }else throw error;
          }else p=data;
          ls.progress=ls.progress.filter(a=>!(a.learning_language===course&&a.lesson_id===id&&a.difficulty===ls.difficulty)).concat(p);
        }
        const lesson=lessons().find(x=>x.id===id);
        if(!lesson)throw new Error("This lesson is not available in the selected course.");
        shuffleLessonOptionOrders(lesson);
        showPage("lessonDetail");
        el("lessonReader").classList.remove("lesson-enter");
        void el("lessonReader").offsetWidth;
        el("lessonReader").classList.add("lesson-enter");
        el("lessonReader").hidden=false;
        el("lessonBack").textContent=zh?"← 返回课程列表":"← Back to lessons";
        renderLesson(lesson);
        el("lessonStatus").textContent=preview?"Japanese Lessons preview · answers are checked locally and nothing is saved.":p.status==="completed"?(zh?"已完成课程已重新打开，可免费复习。":"Completed lesson reopened — free revisit."):(zh?"课程已打开，继续学习无需额外额度。":"Lesson opened. Resuming is free.");
        if(!preview)await loadLessonAllowance();
        renderLessons();
        window.scrollTo({top:0,behavior:"instant"});
      }catch(e){
        const m=(e.message||"").toLowerCase();
        el("lessonStatus").textContent=m.includes("quota")||m.includes("limit")||m.includes("allowance")?(zh?"无法打开课程。已保存的进度仍可使用，请稍后再试。":"Could not open lesson. Your saved progress remains available; please try again."):(e.message||"Could not open lesson.");
      }finally{ls.busy=false;}
    }
async function saveCompletedLessonPractice(x){
      if(isJapaneseLessonsPreview()||ls.completing)return;
      const zh=isEnglishCourse()&&translationLanguage==="zh";
      ls.completing=true;
      document.querySelectorAll(".lesson-question input,.check-lesson-answer,.lesson-typed-answer,.check-lesson-typed-answer").forEach(control=>control.disabled=true);
      try{
        const topicId=lessonTopicIdFor(x),practice=lessonPractice(x),typedPractice=lessonTypedPractice(x),questionCount=practice.length+typedPractice.length,firstTryCorrect=ls.practiceFirstTry.filter(value=>value===true).length;
        if(!topicId||!questionCount)throw new Error("This lesson is missing its stable topic or practice metadata.");
        const {data,error}=await supabaseClient.rpc("record_completed_lesson_practice_result_for_language",{
          p_learning_language:course,p_difficulty:ls.difficulty,p_lesson_id:x.id,p_topic_id:topicId,
          p_correct_count:firstTryCorrect,p_question_count:questionCount
        });
        if(error)throw error;
        let attemptWarning="";
        const attemptResult=await supabaseClient.rpc("record_my_lesson_practice_attempt",{
          p_learning_language:course,p_difficulty:ls.difficulty,p_lesson_id:x.id,p_topic_id:topicId,
          p_first_try_correct_count:firstTryCorrect,p_question_count:questionCount,
          p_incorrect_attempt_count:ls.practiceIncorrectAttemptCount||0,p_retry_count:ls.practiceRetryCount||0
        });
        if(attemptResult.error)attemptWarning=attemptResult.error.message||"Attempt statistics could not be saved.";
        el("lessonStatus").textContent=(data===true
          ?(zh?"复习练习记录已保存，不会消耗课程额度。":"Practice summary saved for adaptive revision. No lesson allowance was used.")
          :(zh?"本课程的练习记录已存在，不会消耗课程额度。":"This lesson's practice summary was already recorded. No lesson allowance was used."))+(attemptWarning?(zh?" 但尝试次数统计无法保存：":" Attempt statistics could not be saved: ")+attemptWarning:"");
      }catch(e){
        el("lessonStatus").textContent=(zh?"无法保存练习记录：":"Could not save the practice summary: ")+(e.message||"Please try again.");
      }finally{
        document.querySelectorAll(".lesson-question input,.check-lesson-answer,.lesson-typed-answer,.check-lesson-typed-answer").forEach(control=>control.disabled=false);
        ls.completing=false;
      }
    }
async function completeLesson(x){
      if(ls.completing)return;
      const zh=isEnglishCourse()&&translationLanguage==="zh";
      const p=progressFor(x.id);
      if(!p||p.status==="completed"){el("lessonStatus").textContent=zh?"课程已完成，复习无需额度。":"Already completed. Revisiting is free.";return;}
      if(isJapaneseLessonsPreview()){
        p.status="completed";
        el("lessonStatus").textContent="Preview completed locally. No account progress, allowance or practice record was changed.";
        renderLessons();
        renderLesson(x,true);
        return;
      }
      ls.completing=true;
      document.querySelectorAll(".lesson-question input,.check-lesson-answer,.lesson-typed-answer,.check-lesson-typed-answer").forEach(control=>control.disabled=true);
      const note=el("lessonFinishNote");
      if(note)note.textContent=zh?"正在保存课程完成状态……":"Saving lesson completion…";
      try{
        const topicId=lessonTopicIdFor(x),practice=lessonPractice(x),typedPractice=lessonTypedPractice(x),questionCount=practice.length+typedPractice.length,firstTryCorrect=ls.practiceFirstTry.filter(value=>value===true).length;
        if(!topicId||!questionCount)throw new Error("This lesson is missing its stable topic or practice metadata.");
        const {data,error}=await supabaseClient.rpc("complete_permanent_lesson_for_language",{
          p_learning_language:course,p_difficulty:ls.difficulty,p_lesson_id:x.id,p_topic_id:topicId,
          p_correct_count:firstTryCorrect,p_question_count:questionCount
        });
        if(error)throw error;
        const saved=Array.isArray(data)?data[0]:data;
        if(!saved)throw new Error("The completion service returned no saved progress.");
        Object.assign(p,saved);
        el("lessonStatus").textContent=zh?"课程已完成，可免费复习。":"Lesson completed. You may revisit it for free.";
        const attemptResult=await supabaseClient.rpc("record_my_lesson_practice_attempt",{
          p_learning_language:course,p_difficulty:ls.difficulty,p_lesson_id:x.id,p_topic_id:topicId,
          p_first_try_correct_count:firstTryCorrect,p_question_count:questionCount,
          p_incorrect_attempt_count:ls.practiceIncorrectAttemptCount||0,p_retry_count:ls.practiceRetryCount||0
        });
        if(attemptResult.error)el("lessonStatus").textContent+=(zh?" 尝试次数统计无法保存：":" Attempt statistics could not be saved: ")+(attemptResult.error.message||"Please refresh and retry.");
        await loadLessonAllowance();
        renderLessons();
        renderLesson(x);
      }catch(e){
        const message=(e.message||"").toLowerCase();
        const quotaReached=message.includes("daily learning completion limit reached")||message.includes("daily learning limit reached");
        el("lessonStatus").textContent=quotaReached
          ?(zh?"今日课程完成额度已用完。课程仍处于进行中，请在本地日期重置后完成。":"Today's lesson-completion allowance has been used. Your lesson remains in progress; resume it after your local-day reset.")
          :(zh?"无法保存课程完成状态：":"Could not save lesson completion: ")+(e.message||"Please try again.");
        if(note)note.textContent=quotaReached
          ?(zh?"答案已全部正确，但今日完成额度已用完。你的进度不会丢失。":"Your answers are correct, but today's completion allowance is used. Your progress has not been lost.")
          :(zh?"答案已全部正确，但保存失败。请重新检查任意答案以重试。":"All answers are correct, but saving failed. Check any answer again to retry saving.");
        document.querySelectorAll(".lesson-question input,.check-lesson-answer,.lesson-typed-answer,.check-lesson-typed-answer").forEach(control=>control.disabled=false);
      }finally{ls.completing=false;}
    }
    function closeLesson(){el("lessonReader").hidden=true;ls.active=null;ls.typedDrafts=[];ls.practiceLastChecked=[];renderLessons();showPage("lessons");}
    el("lessonBack").onclick=closeLesson;el("lessonTopicFilter").onchange=e=>{ls.topic=e.target.value;renderLessons();};
    document.querySelectorAll("[data-difficulty]").forEach(b=>b.onclick=async()=>{ls.difficulty=b.dataset.difficulty;ls.topic="all";document.querySelectorAll("[data-difficulty]").forEach(x=>x.classList.toggle("active",x===b));el("lessonReader").hidden=true;el("lessonLibrary").hidden=false;try{await loadLessonProgress();renderLessons();}catch(e){el("lessonStatus").textContent=e.message;}});
    async function initialiseLessons(){try{await loadLessonProgress();await loadLessonAllowance();renderLessons();}catch(e){el("lessonCards").textContent=e.message;}}

async function loadLessonAllowance(){
        const card=el("lessonAllowance"),note=el("lessonAllowanceNote"),count=el("lessonAllowanceCount");
        card.classList.remove("warning","exhausted");
        const state={known:false,unlimited:false,remaining:null,limit:null,timezone:"UTC"};
        const setCount=(value,label)=>{count.textContent=value;count.setAttribute("aria-label",label);};
        ls.allowanceKnown=false;ls.allowanceUnlimited=false;ls.allowanceRemaining=null;ls.allowanceLimit=null;
        if(isJapaneseLessonsPreview()){
          Object.assign(state,{known:true,unlimited:true,remaining:Infinity});
          Object.assign(ls,{allowanceKnown:true,allowanceUnlimited:true,allowanceRemaining:Infinity,allowanceLimit:null});
          note.textContent="Japanese Lessons preview · no account activity or progress is saved.";
          setCount("Preview","Read-only preview; no lesson allowance is consumed.");
          return state;
        }
        if(!currentUser||!supabaseClient){note.textContent="Sign in to view your daily lesson completions.";setCount("—","Sign in to view your daily lesson allowance.");return state;}
        note.textContent="Checking your daily allowance…";setCount("…","Checking your daily lesson allowance.");
        try{
          const exemption=await supabaseClient.rpc("is_personal_learning_test_access");
          if(exemption.error)throw exemption.error;
          if(exemption.data===true){
            Object.assign(state,{known:true,unlimited:true,remaining:Infinity});
            setCount("Unlimited","Unlimited daily lesson completions for this account.");
            note.textContent="Personal testing access · Daily lesson limits are disabled for this account only. Activity is still recorded.";
            Object.assign(ls,{allowanceKnown:true,allowanceUnlimited:true,allowanceRemaining:Infinity,allowanceLimit:null});
            return state;
          }
          const p=await supabaseClient.from("user_preferences").select("timezone,allowance_timezone,allowance_timezone_until").eq("user_id",currentUser.id).maybeSingle();
          if(p.error)throw p.error;
          const tz=effectiveAllowanceTimezone(p.data||{timezone:browserTimezone()});
          const e=await supabaseClient.from("user_entitlements").select("plan_code,status,valid_from,valid_until").eq("user_id",currentUser.id).maybeSingle();
          if(e.error)throw e.error;
          const now=Date.now(),active=e.data?.status==="active"
            &&(!e.data.valid_from||Date.parse(e.data.valid_from)<=now)
            &&(!e.data.valid_until||Date.parse(e.data.valid_until)>now);
          const plan=active?e.data.plan_code:"free";
          const [limitResult,usageResult]=await Promise.all([
            supabaseClient.from("learning_plan_limits").select("daily_limit,is_enabled").eq("plan_code",plan).eq("activity_type","lesson").maybeSingle(),
            supabaseClient.rpc("get_my_learning_allowance_usage")
          ]);
          if(limitResult.error)throw limitResult.error;
          if(usageResult.error)throw usageResult.error;
          if(!limitResult.data?.is_enabled)throw new Error("Lesson completions are unavailable for this plan.");
          const usedRow=(usageResult.data||[]).find(row=>row.activity_type==="lesson");
          if(!usedRow||!Number.isInteger(Number(usedRow.used_count))||Number(usedRow.used_count)<0)throw new Error("The server did not return a valid lesson allowance count.");
          const max=Number(limitResult.data.daily_limit),used=Number(usedRow.used_count),remaining=Math.max(0,max-used);
          Object.assign(state,{known:true,remaining,limit:max,timezone:tz});
          Object.assign(ls,{allowanceKnown:true,allowanceUnlimited:false,allowanceRemaining:remaining,allowanceLimit:max});
          setCount(remaining+" / "+max,remaining+" of "+max+" lesson completions remaining today.");
          note.textContent=remaining===0?"0 of "+max+" lesson completions remaining today. Resets at midnight ("+tz+"). Completed lessons remain free to review."
            :remaining===1?"1 of "+max+" lesson completions remaining today. Resets at midnight ("+tz+")."
            :remaining+" of "+max+" lesson completions remaining today. Resets at midnight ("+tz+").";
          if(p.data?.allowance_timezone&&Date.parse(p.data.allowance_timezone_until||"")>Date.now())note.textContent+=" Your preferred timezone ("+p.data.timezone+") takes effect after this allowance day ends.";
          if(!remaining)card.classList.add("exhausted");else if(remaining===1)card.classList.add("warning");
          return state;
        }catch(error){
          note.textContent="Allowance unavailable. Please refresh or try again.";
          setCount("—","Daily lesson allowance unavailable.");card.classList.add("warning");
          return state;
        }
      }

function openDashboardLessonReview(lessonId,difficulty,languageCode){
      const targetCourse=activeLanguage(languageCode)?languageCode:null;
      if(!targetCourse){openDashboardReview("Lesson review",'<p class="muted-note">This lesson belongs to a language that is not currently active.</p>');return;}
      const lessonCatalogue=targetCourse==="zh"
        ? (chineseLessonData()[difficulty]||[])
        : targetCourse==="ms"
          ? (window.SWIFT_MALAY_LESSONS?.[difficulty]||[])
          : (lessonData[difficulty]||[]);
      const lesson=lessonCatalogue.find(item=>item.id===lessonId);
      if(!lesson){openDashboardReview("Lesson review",'<p class="muted-note">The original lesson content is not available in this version.</p>');return;}
      const previousCourse=course,previousTranslation=translationLanguage;
      course=targetCourse;
      try{
        const zh=translationLanguage==="zh";
        const field=key=>lessonField(lesson,key);
        const examples=(field("examples")||[]).map(value=>'<div class="lesson-example">'+lessonRenderText(value)+'</div>').join("");
        const explanation=field("explanation");
        const explanationHtml=Array.isArray(explanation)?explanation.map(value=>'<p class="lesson-explanation-paragraph">'+lessonRenderText(value)+'</p>').join(""):'<p>'+lessonRenderText(explanation||"")+'</p>';
        const breakdown=field("breakdown");
        const breakdownHtml=breakdown?'<h3>'+(zh?"句子结构":"Sentence breakdown")+'</h3>'+lessonRenderText(breakdown.title)+'<p>'+lessonRenderText(breakdown.intro)+'</p>'+(breakdown.sentence?'<div class="lesson-breakdown-sentence">'+breakdown.sentence.map(part=>'<span class="lesson-breakdown-token"><mark class="lesson-focus-'+escapeHTML(part.role)+'">'+lessonRenderText(part.text)+'</mark></span>').join("")+'</div>':"")+'<div class="lesson-breakdown">'+(breakdown.parts||[]).map(part=>'<span><strong>'+lessonRenderText(part.text)+'</strong><small>'+lessonRenderText(part.label)+'</small></span>').join("")+'</div>':"";
        const points=(field("points")||[]).map(value=>'<li>'+lessonRenderText(value)+'</li>').join("");
        const mistakes=(field("mistakes")||[]).map(value=>'<li>'+lessonRenderText(value)+'</li>').join("");
        const practice=lessonPractice(lesson);
        const typedPractice=lessonTypedPractice(lesson);
        const practiceHtml=practice.map((question,index)=>'<article class="lesson-question"><h4 class="lesson-question-title">'+(index+1)+'. '+lessonRenderText(question.q)+'</h4><ol class="lesson-review-options">'+question.options.map((option,optionIndex)=>'<li class="'+(optionIndex===question.answer?'is-correct':'')+'">'+lessonRenderText(option)+(optionIndex===question.answer?'<small>'+(zh?'正确答案':'Correct answer')+'</small>':'')+'</li>').join("")+'</ol></article>').join("")+typedPractice.map((question,index)=>{
          const parts=question.prompt.split("{{blank}}");
          const prompt=lessonRenderText(parts[0])+'<strong class="lesson-typed-review-answer">'+lessonRenderText(question.answer)+'</strong>'+lessonRenderText(parts[1]);
          return '<article class="lesson-question lesson-typed-question"><h4 class="lesson-question-title">'+(practice.length+index+1)+'. '+prompt+'</h4><p class="muted-note">'+lessonTypingCopy('Expected answer','参考答案','Jawapan yang dijangka')+': '+lessonRenderText(question.answer)+'</p></article>';
        }).join("");
        const topic=targetCourse==="zh"?lessonRenderText(lesson.topicDisplay):escapeHTML(field("topic")||"");
        const html='<article class="dashboard-lesson-review"><span class="lesson-review-complete">'+(zh?"已完成 · 只读复习":"Completed · Read-only review")+'</span><p class="eyebrow">'+escapeHTML(difficulty.toUpperCase())+' · '+topic+'</p><h2>'+lessonRenderText(field("title"))+'</h2><p class="page-intro">'+lessonRenderText(field("summary"))+'</p><div class="lesson-content-box"><h3>'+(zh?"本课目标":"What you will learn")+'</h3><ul>'+points+'</ul><h3>'+(zh?"讲解":"Explanation")+'</h3>'+explanationHtml+breakdownHtml+'<h3>'+(zh?"语境例句":"Examples in context")+'</h3>'+examples+'<h3>'+(zh?"常见错误":"Common mistakes")+'</h3><ul>'+mistakes+'</ul><h3>'+(zh?"练习题":"Practice questions")+'</h3><p class="muted-note">'+(zh?"只读复习：显示正确答案，不会重新提交练习或更改进度。":"Read-only review: correct answers are shown. No practice is resubmitted and progress is unchanged.")+'</p>'+practiceHtml+'</div></article>';
        openDashboardReview(zh?"课程复习":"Lesson review",html);
      }finally{course=previousCourse;translationLanguage=previousTranslation;}
    }


  function refreshTranslation() {
    rebuildLessonMsTextLookup();
    const detailPage = el("lessonDetailPage");
    const lessonsPage = el("lessonsPage");
    if (detailPage && !detailPage.hidden && ls.active) {
      const activeLesson = (lessons() || []).find(item => item.id === ls.active.id);
      if (activeLesson) {
        const reader = el("lessonReader");
        const wasOpen = reader && !reader.hidden;
        renderLesson(activeLesson, true);
        if (isChineseCourse() && translationLanguage === "zh") {
          reader?.querySelectorAll("#lessonReaderContent .lesson-english-line,#lessonReaderContent .lesson-selected-translation").forEach(node => node.remove());
        }
        if (reader && wasOpen) reader.hidden = false;
      } else {
        ls.active = null;
        el("lessonReader").hidden = true;
      }
    } else if (lessonsPage && !lessonsPage.hidden) {
      renderLessons();
    }
  }

  function resetForCourseChange() {
    ls.topic = "all";
    if (ls.active) {
      ls.active = null;
      ls.typedDrafts = [];
      ls.practiceLastChecked = [];
      el("lessonReader").hidden = true;
    }
  }

  function resetToLibrary() {
    if (!ls.active) return;
    ls.active = null;
    ls.typedDrafts = [];
    ls.practiceLastChecked = [];
    el("lessonReader").hidden = true;
    renderLessons();
  }

  async function openPracticeLesson(lessonId, difficulty) {
    if (difficulty) ls.difficulty = difficulty;
    ls.topic = "all";
    await initialiseLessons();
    await openLesson(lessonId);
  }

  function onContentPackagesReady() {
    // The Chinese catalogue may be loaded after the Lessons runtime when a
    // learner switches courses. Rebuild the support-text index on every
    // language package event so Malay overlays cover the newly loaded source.
    rebuildLessonMsTextLookup();
    if (!el("lessonsPage")?.hidden) renderLessons();
  }

  window.SwiftDictionaryLessons = Object.freeze({
    initialise: initialiseLessons,
    deactivate() {
      if (!ls.active) el("lessonCards")?.replaceChildren();
    },
    refreshTranslation,
    resetForCourseChange,
    resetToLibrary,
    openPracticeLesson,
    openDashboardReview: openDashboardLessonReview,
    onContentPackagesReady,
    hasActiveLesson: () => Boolean(ls.active)
  });

})();
