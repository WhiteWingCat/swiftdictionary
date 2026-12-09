/* SwiftDictionary isolated mock testing adapter.
 * Enabled only on explicit Cloudflare preview hosts or local development hosts
 * (localhost/127.0.0.1), and only with ?swiftMock=1.
 * All simulated account data is held in sessionStorage; no Supabase API calls are made.
 */
(function () {
  "use strict";
  const PREVIEW_HOSTS = new Set([
    "feature-update-2-3-1-bug-fix.swiftdictionary-testing.pages.dev",
    "feature-update-2-4-0-quiz.swiftdictionary-testing.pages.dev",
    "feature-update-2-5-0-flashcards.swiftdictionary-testing.pages.dev",
    "feature-update-2-5-0-flashca.swiftdictionary-testing.pages.dev",
    "u3-4-development.swiftdictionary.pages.dev",
    "127.0.0.1",
    "localhost"
  ]);
  const ACTIVATION_PARAM = "swiftMock";
  const STORAGE_PREFIX = "swiftDictionaryMock:v1:";
  const SELECTION_GENERATION_KEY = STORAGE_PREFIX + "selection-generation";
  const host = String(location.hostname || "").toLowerCase();
  const requested = new URLSearchParams(location.search).get(ACTIVATION_PARAM) === "1";
  const isImmutablePagesPreview = /^[a-f0-9]{8}\.swiftdictionary\.pages\.dev$/.test(host);
  if (!requested || (!PREVIEW_HOSTS.has(host) && !isImmutablePagesPreview) || host === "swiftdictionary-testing.pages.dev") return;

  const nativeGet = Storage.prototype.getItem;
  const nativeSet = Storage.prototype.setItem;
  const nativeRemove = Storage.prototype.removeItem;
  const userDefs = [
    { id:"mock-user-a", email:"test-user-a@swiftdictionary.invalid", label:"Test User A", avatar:"🌿", plan:"free" },
    { id:"mock-user-b", email:"test-user-b@swiftdictionary.invalid", label:"Test User B", avatar:"🐈", plan:"premium" }
  ];
  let activeUser = userDefs[0];
  let client = null;
  let authListeners = [];
  let sequence = 0;

  function clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); }
  function now() { return new Date().toISOString(); }
  function planLimits(plan) {
    const premium = plan === "premium";
    const dailyLimit = premium ? 3 : 1;
    const lessonLimit = premium ? 15 : 5;
    return [
      ["lesson",lessonLimit],["daily_topic",dailyLimit],["daily_application",dailyLimit],
      ["daily_discovery",dailyLimit],["daily_revision",dailyLimit],["quiz",dailyLimit],["flashcard",premium?10:3]
    ].map(([activity_type,daily_limit]) => ({plan_code:premium?"premium":"free",activity_type,daily_limit,is_enabled:true}));
  }
  function key(userId) { return STORAGE_PREFIX + userId; }
  function emptyState(user) {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const limits = planLimits(user.plan || "free");
    return {
      profiles:[{user_id:user.id,display_name:user.label,avatar_icon:user.avatar}],
      user_preferences:[{user_id:user.id,learning_language:"en",translation_language:"zh",timezone,allowance_timezone:timezone,allowance_timezone_until:null,daily_topic_enabled:true,daily_application_enabled:true,daily_discovery_enabled:true,daily_revision_enabled:true}],
      user_entitlements:[{user_id:user.id,plan_code:user.plan || "free",status:"active",valid_from:null,valid_until:null}],
      learning_plan_limits:limits,
      saved_words:user.id === "mock-user-a"
        ? [{user_id:user.id,course:"en",word:"hello"},{user_id:user.id,course:"zh",word:"你"}]
        : [{user_id:user.id,course:"en",word:"thank"},{user_id:user.id,course:"zh",word:"好"}],
      lesson_progress:[],
      learning_activity_log:[],
      lesson_practice_results:[],
      daily_activity_sessions:[],
      learning_page_introduction_preferences:[],
      user_age_verifications:[{user_id:user.id,confirmed_16_plus:true,policy_version:"2026-11-29-v1"}],
      quiz_sessions:[],
      flashcard_collections:[],flashcard_cards:[],flashcard_mastery:[],flashcard_sessions:[],flashcard_review_items:[],flashcard_allowance_events:[],educationtile_sessions:[]
    };
  }
  function loadState(user) {
    try {
      const raw = nativeGet.call(sessionStorage,key(user.id));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.tables) {
          // Keep the mock entitlement fixture aligned with the fixed Test User A/B plan assignment.
          parsed.tables.user_age_verifications ||= [{user_id:user.id,confirmed_16_plus:true,policy_version:"2026-11-29-v1"}];
          parsed.tables.educationtile_sessions ||= [];
          parsed.tables.user_entitlements = [{user_id:user.id,plan_code:user.plan || "free",status:"active",valid_from:null,valid_until:null}];
          parsed.tables.learning_plan_limits = planLimits(user.plan || "free");
          return parsed;
        }
      }
    } catch (error) {
      console.warn("[SwiftDictionary mock] Could not read session data; using fresh fixtures.",error);
    }
    return {tables:emptyState(user)};
  }
  function saveState(user,state) {
    try { nativeSet.call(sessionStorage,key(user.id),JSON.stringify(state)); }
    catch (error) { console.error("[SwiftDictionary mock] Session storage write failed.",error); }
  }
  function state() { return loadState(activeUser); }
  function persist(next) { saveState(activeUser,next); }
  function error(message,code) { return {message,code:code || "MOCK_UNSUPPORTED"}; }
  function emit(event) {
    const session = activeUser ? {user:{id:activeUser.id,email:activeUser.email,user_metadata:{display_name:activeUser.label}}} : null;
    authListeners.slice().forEach(callback => {
      try { callback(event,session); } catch (err) { console.error("[SwiftDictionary mock] Auth listener failed.",err); }
    });
  }
  function setActiveUser(id) {
    activeUser = userDefs.find(user => user.id === id) || userDefs[0];
    loadState(activeUser);
    emit("SIGNED_IN");
    renderPanel();
  }

  // Keep the application's legacy local-favourites key away from real localStorage.
  // The mock database adapter is the only source of saved-word state while active.
  Storage.prototype.getItem = function (name) {
    if (this === localStorage && name === "swiftdictionary-saved") return null;
    if (this === localStorage && name === "swiftdictionary-avatar") {
      try { return nativeGet.call(sessionStorage,STORAGE_PREFIX + activeUser.id + ":avatar"); } catch (_) { return null; }
    }
    return nativeGet.call(this,name);
  };
  Storage.prototype.setItem = function (name,value) {
    if (this === localStorage && name === "swiftdictionary-saved") return;
    if (this === localStorage && name === "swiftdictionary-avatar") {
      try { nativeSet.call(sessionStorage,STORAGE_PREFIX + activeUser.id + ":avatar",String(value)); } catch (_) {}
      return;
    }
    return nativeSet.call(this,name,value);
  };
  Storage.prototype.removeItem = function (name) {
    if (this === localStorage && name === "swiftdictionary-saved") return;
    if (this === localStorage && name === "swiftdictionary-avatar") {
      try { nativeRemove.call(sessionStorage,STORAGE_PREFIX + activeUser.id + ":avatar"); } catch (_) {}
      return;
    }
    return nativeRemove.call(this,name);
  };

  const supportedTables = new Set([
    "profiles","user_preferences","user_entitlements","learning_plan_limits","saved_words",
    "lesson_progress","learning_activity_log","lesson_practice_results","daily_activity_sessions",
    "learning_page_introduction_preferences","user_age_verifications"
  ]);
  class MockQuery {
    constructor(table) {
      this.table=table; this.operation="select"; this.values=null; this.filters=[]; this.sorts=[]; this.max=null;
      this.returning=false; this.countMode=null; this.cardinality="many"; this.conflict=null; this.ignoreDuplicates=false;
      this.unsupported=null;
    }
    select(_columns,options) { this.returning = this.operation !== "select"; if (options && options.count) this.countMode=options.count; return this; }
    insert(values) { this.operation="insert"; this.values=values; return this; }
    upsert(values,options) { this.operation="upsert"; this.values=values; this.conflict=options?.onConflict || null; this.ignoreDuplicates=!!options?.ignoreDuplicates; return this; }
    update(values) { this.operation="update"; this.values=values; return this; }
    delete() { this.operation="delete"; return this; }
    eq(column,value) { this.filters.push(row => row[column] === value); return this; }
    neq(column,value) { this.filters.push(row => row[column] !== value); return this; }
    in(column,values) { this.filters.push(row => values.includes(row[column])); return this; }
    order(column,options) { this.sorts.push({column,ascending:options?.ascending !== false}); return this; }
    limit(value) { this.max=Math.max(0,Number(value)||0); return this; }
    single() { this.cardinality="one"; return this; }
    maybeSingle() { this.cardinality="maybe"; return this; }
    then(resolve,reject) { return this.execute().then(resolve,reject); }
    async execute() {
      if (!supportedTables.has(this.table)) return {data:null,error:error("Mock adapter does not support table: "+this.table)};
      const db=state(), rows=db.tables[this.table] || (db.tables[this.table]=[]);
      let selected=rows.filter(row=>this.filters.every(test=>test(row)));
      if (this.operation==="select") {
        selected=selected.map(clone);
        for (const sort of this.sorts) selected.sort((a,b)=> {
          const av=a[sort.column] || "", bv=b[sort.column] || "";
          return (av<bv?-1:av>bv?1:0)*(sort.ascending?1:-1);
        });
        if (this.max!==null) selected=selected.slice(0,this.max);
        return this.resultShape(selected,db);
      }
      let changed=[];
      if (this.operation==="insert") {
        const values=Array.isArray(this.values)?this.values:[this.values];
        if (this.table==="lesson_progress") {
          const userId=values[0]?.user_id;
          const plan=(db.tables.user_entitlements||[]).find(row=>row.user_id===userId)?.plan_code || "free";
          const limit=(db.tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="lesson")?.daily_limit ?? (plan==="premium"?15:5);
          const used=usageRows(db).find(row=>row.activity_type==="lesson")?.used_count || 0;
          const duplicate=values.some(value=>(rows||[]).some(row=>row.user_id===value.user_id
            && (row.learning_language||"en")===(value.learning_language||"en")
            && row.difficulty===value.difficulty && row.lesson_id===value.lesson_id));
          if(duplicate) return {data:null,error:error("duplicate key value violates unique constraint","23505")};
          const newStarts=values.filter(value=>value.status==="in_progress").length;
          if(used+newStarts>limit) return {data:null,error:error("Daily lesson start limit reached.","P0001")};
          changed=values.map(value=>({...clone(value),learning_language:value.learning_language||"en",created_at:value.created_at || now()}));
          rows.push(...changed);
          for(const row of changed) if(row.status==="in_progress") (db.tables.learning_activity_log ||= []).push({
            user_id:row.user_id,activity_type:"lesson",language_code:row.learning_language,event_type:"started",created_at:now()
          });
        } else {
          changed=values.map(value=>({...clone(value),created_at:value.created_at || now()}));
          rows.push(...changed);
        }
      } else if (this.operation==="upsert") {
        const values=Array.isArray(this.values)?this.values:[this.values];
        for (const value of values) {
          const keys=this.conflict ? this.conflict.split(",") : Object.keys(value).filter(k=>["user_id","course","word","difficulty","lesson_id","activity_type"].includes(k));
          const existing=rows.find(row=>keys.every(k=>row[k]===value[k]));
          if (existing) { if (!this.ignoreDuplicates) Object.assign(existing,clone(value)); changed.push(existing); }
          else { const added=clone(value); rows.push(added); changed.push(added); }
        }
      } else if (this.operation==="update") {
        changed=selected;
        changed.forEach(row=>Object.assign(row,clone(this.values)));
      } else if (this.operation==="delete") {
        changed=selected.slice();
        db.tables[this.table]=rows.filter(row=>!selected.includes(row));
      } else return {data:null,error:error("Unsupported mock table operation: "+this.operation)};
      persist(db);
      return this.resultShape(this.returning?changed.map(clone):[],db);
    }
    resultShape(rows,db) {
      let data=rows;
      if (this.cardinality==="one") {
        if (rows.length!==1) return {data:null,error:error("Expected one mock row, received "+rows.length,"PGRST116")};
        data=rows[0];
      } else if (this.cardinality==="maybe") {
        if (rows.length>1) return {data:null,error:error("Expected at most one mock row.","PGRST116")};
        data=rows[0] || null;
      }
      return {data,error:null,...(this.countMode?{count:rows.length}:{})};
    }
  }

  function dateInZone(value,timezone) {
    try { return new Intl.DateTimeFormat("en-CA",{timeZone:timezone||"UTC",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value)); }
    catch (_) { return new Date(value).toISOString().slice(0,10); }
  }
  function today(timezone) { return dateInZone(Date.now(),timezone); }
  function dailyRows(db,type) {
    const pref=db.tables.user_preferences?.[0] || {};
    const timezone=pref.allowance_timezone || pref.timezone || "UTC";
    const day=today(timezone);
    return (db.tables.daily_activity_sessions || []).filter(row=>row.activity_type===type && row.status==="completed" && row.completed_at && dateInZone(row.completed_at,timezone)===day);
  }
  function usageRows(db) {
    const types=["lesson","daily_topic","daily_application","daily_discovery","daily_revision","quiz","flashcard"];
    return types.map(activity_type=>({
      activity_type,
      used_count:activity_type==="lesson"
        ? (db.tables.learning_activity_log||[]).filter(row=>row.activity_type==="lesson" && row.event_type==="started" && row.created_at && dateInZone(row.created_at,db.tables.user_preferences?.[0]?.timezone)===today(db.tables.user_preferences?.[0]?.timezone)).length
        : activity_type==="quiz"
          ? (db.tables.quiz_sessions||[]).filter(row=>row.status==="completed" && row.completed_at && dateInZone(row.completed_at,db.tables.user_preferences?.[0]?.timezone)===today(db.tables.user_preferences?.[0]?.timezone)).length
          : activity_type==="flashcard"
          ? (db.tables.flashcard_allowance_events||[]).filter(row=>row.created_at && dateInZone(row.created_at,db.tables.user_preferences?.[0]?.timezone)===today(db.tables.user_preferences?.[0]?.timezone)).length
          : dailyRows(db,activity_type).length
    }));
  }
  const quizDraftBankPromises=new Map();
  async function loadQuizDraftBank(learningLanguage="en") {
    const language=learningLanguage==="zh"?"zh":"en";
    if(!quizDraftBankPromises.has(language)) {
      quizDraftBankPromises.set(language,(async()=>{
        const bankPath=language==="zh"?"questions.zh-en.draft.json":"questions.en-zh.draft.json";
        const mapPath=language==="zh"?"curriculum-map.zh.json":"curriculum-map.en.json";
        const [bankResponse,mapResponse]=await Promise.all([
          fetch("/content/quiz/"+bankPath,{cache:"no-store"}),
          fetch("/content/quiz/"+mapPath,{cache:"no-store"})
        ]);
        if(!bankResponse.ok||!mapResponse.ok)throw new Error("The draft Quiz question bank could not be loaded in Mock Test Mode.");
        const [bank,curriculum]=await Promise.all([bankResponse.json(),mapResponse.json()]);
        if(bank.status!=="draft")throw new Error("Mock Quiz may load only content explicitly marked as draft.");
        if(bank.learning_language_code!==language||(language==="zh"&&bank.translation_language_code!=="en"))throw new Error("The draft Quiz bank does not match the selected language pair.");
        if(bank.questions.some(question=>!question.learning_objective_id))throw new Error("Every draft Quiz question must link to a permanent lesson learning objective.");
        const normalizeOption=value=>String(value??"").normalize("NFKC").toLocaleLowerCase("zh").replace(/[\s\p{P}\p{S}]+/gu,"");
        const mapped=bank.questions.map(question=>{
          const source=curriculum.lessons?.[question.source_lesson_id]||curriculum[question.source_lesson_id];
          if(!source||!["beginner","intermediate","advanced"].includes(source.difficulty))throw new Error("A draft Quiz question has no valid curriculum mapping: "+question.question_id);
          if(!Array.isArray(source.objectives)||!source.objectives.some(objective=>objective.id===question.learning_objective_id))throw new Error("A draft Quiz question has no matching permanent lesson objective: "+question.question_id);
          if(!question.question_id||!question.prompt_learning||!question.prompt_translation||!Array.isArray(question.options)||question.options.length!==4)throw new Error("A draft Quiz question is incomplete: "+question.question_id);
          if(new Set(question.options.map(option=>option.id)).size!==4)throw new Error("A draft Quiz question contains duplicate option IDs: "+question.question_id);
          if(!question.options.some(option=>option.id===question.correct_option_id))throw new Error("A draft Quiz answer key is invalid: "+question.question_id);
          if(!question.explanation_learning||!question.explanation_translation)throw new Error("A draft Quiz explanation is incomplete: "+question.question_id);
          if(question.options.some(option=>!option.id||!option.learning_text||!option.translation_text))throw new Error("A draft Quiz option is incomplete: "+question.question_id);
          if(new Set(question.options.map(option=>normalizeOption(option.learning_text))).size!==4)throw new Error("A draft Quiz question contains duplicate learning-language options: "+question.question_id);
          if(new Set(question.options.map(option=>normalizeOption(option.translation_text))).size!==4)throw new Error("A draft Quiz question contains duplicate translation-language options: "+question.question_id);
          const questionType=question.question_type||"knowledge";
          if(language==="zh"){
            if(!["knowledge","chinese_translation"].includes(questionType)||question.answer_language_code!=="zh")throw new Error("A Chinese Quiz question must be knowledge or English-to-Chinese translation: "+question.question_id);
            if(questionType==="knowledge"&&!question.prompt_pinyin)throw new Error("A Chinese knowledge prompt is missing Pinyin: "+question.question_id);
            if(questionType==="chinese_translation"&&question.prompt_pinyin)throw new Error("An English translation prompt must not include Chinese Pinyin: "+question.question_id);
            if(question.options.some(option=>!option.pinyin&&!/^[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+(?:\s+[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+)*$/iu.test(option.learning_text||"")))throw new Error("A Chinese Quiz answer option is missing Pinyin: "+question.question_id);
          }else{
            if(!["knowledge","word_definition","chinese_translation"].includes(questionType))throw new Error("A draft Quiz question has an unsupported question type: "+question.question_id);
            if(questionType==="chinese_translation"&&question.answer_language_code!=="zh")throw new Error("A Chinese translation question must target Simplified Chinese: "+question.question_id);
            if(questionType==="word_definition"&&question.answer_language_code!=="en")throw new Error("A word-definition question must target English: "+question.question_id);
          }
          return {...question,question_type:questionType,topic_id:source.topic_id,source_difficulty:source.difficulty};
        });
        const counts={beginner:0,intermediate:0,advanced:0};
        const translationCounts={beginner:0,intermediate:0,advanced:0};
        const definitionCounts={beginner:0,intermediate:0,advanced:0};
        for(const question of mapped){
          if(question.question_type==="chinese_translation")translationCounts[question.source_difficulty]++;
          else if(question.question_type==="word_definition")definitionCounts[question.source_difficulty]++;
          else counts[question.source_difficulty]++;
        }
        if(language==="zh"){
          for(const [difficulty,minimum] of Object.entries({beginner:30,intermediate:36,advanced:48}))if(counts[difficulty]<minimum)throw new Error("The Chinese Quiz needs at least "+minimum+" knowledge questions at "+difficulty+" difficulty.");
          for(const difficulty of ["beginner","intermediate","advanced"])if(translationCounts[difficulty]<1)throw new Error("The Chinese Quiz needs English-to-Chinese translation coverage at "+difficulty+" difficulty.");
        }else{
          if(mapped.length!==229)throw new Error("The draft English Quiz bank must contain exactly 229 questions.");
          if(counts.beginner+translationCounts.beginner+definitionCounts.beginner!==66||counts.intermediate+translationCounts.intermediate+definitionCounts.intermediate!==72||counts.advanced+translationCounts.advanced+definitionCounts.advanced!==91)throw new Error("The draft English Quiz bank difficulty totals do not match the expected 66/72/91 distribution.");
          if(translationCounts.beginner!==21||translationCounts.intermediate!==21||translationCounts.advanced!==28)throw new Error("The Chinese integration bank must contain 21/21/28 questions by difficulty.");
          if(definitionCounts.beginner!==5||definitionCounts.intermediate!==5||definitionCounts.advanced!==5)throw new Error("The word-definition bank must contain five questions at each difficulty.");
        }
        return {questions:mapped,counts,translationCounts,definitionCounts};
      })().catch(error=>{quizDraftBankPromises.delete(language);throw error;}));
    }
    return quizDraftBankPromises.get(language);
  }
  function shuffled(items) {
    const result=items.slice();
    for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
    return result;
  }
  function dailyChineseQuestionCount(userId,localDate,difficulty) {
    // Stable pseudorandom daily mix: the count changes on the learner's local
    // reset date, but remains consistent if the learner restarts that difficulty.
    let hash=2166136261;
    const seed=String(userId)+":"+String(localDate)+":"+String(difficulty);
    for(let i=0;i<seed.length;i++){hash^=seed.charCodeAt(i);hash=Math.imul(hash,16777619);}
    return 1+((hash>>>0)%7);
  }
  async function quizMockQuestions(sessionId,difficulty,translationLanguageCode="zh",userId=activeUser.id,localDate=today("UTC"),reservedIds=[],learningLanguageCode="en") {
    const bank=await loadQuizDraftBank(learningLanguageCode);
    const selected=[];
    const reserved=new Set(reservedIds);
    if(learningLanguageCode==="zh"){
      const composition=difficulty==="beginner"
        ? {beginner:10}
        : difficulty==="intermediate"
          ? {intermediate:12,beginner:3}
          : {advanced:12,intermediate:6,beginner:2};
      for(const [level,amount] of Object.entries(composition)){
        const pool=bank.questions.filter(question=>question.source_difficulty===level
          &&(question.question_type==="knowledge"||(translationLanguageCode==="en"&&question.question_type==="chinese_translation"))
          &&!reserved.has(question.question_id));
        if(pool.length<amount)throw new Error("Not enough unseen Chinese Quiz questions for "+level+" difficulty.");
        selected.push(...shuffled(pool).slice(0,amount));
      }
    }else{
      const composition=difficulty==="beginner"
        ? {beginner:10}
        : difficulty==="intermediate"
          ? {intermediate:12,beginner:3}
          : {advanced:12,intermediate:6,beginner:2};
      const definitionPool=bank.questions.filter(question=>question.source_difficulty===difficulty&&question.question_type==="word_definition"&&!reserved.has(question.question_id));
      if(definitionPool.length<1)throw new Error("Not enough unseen lesson-aligned definition questions for "+difficulty+" Quiz today.");
      selected.push(...shuffled(definitionPool).slice(0,1));
      composition[difficulty]-=1;
      const chineseTargetCount=translationLanguageCode==="zh"?dailyChineseQuestionCount(userId,localDate,difficulty):0;
      if(chineseTargetCount){
        const translationPool=bank.questions.filter(question=>question.source_difficulty===difficulty&&question.question_type==="chinese_translation"&&!reserved.has(question.question_id));
        if(translationPool.length<chineseTargetCount)throw new Error("Not enough unseen Chinese translation questions for "+difficulty+" Quiz today.");
        selected.push(...shuffled(translationPool).slice(0,chineseTargetCount));
        composition[difficulty]-=chineseTargetCount;
      }
      for(const [level,amount] of Object.entries(composition)){
        const pool=bank.questions.filter(question=>question.source_difficulty===level&&question.question_type==="knowledge"&&!reserved.has(question.question_id));
        if(pool.length<amount)throw new Error("Not enough unseen lesson-aligned knowledge questions for "+level+" difficulty.");
        selected.push(...shuffled(pool).slice(0,amount));
      }
    }
    return shuffled(selected).map((question,index)=>{
      const options=shuffled(question.options).map(option=>({id:option.id,learning_text:option.learning_text,translation_text:option.translation_text,pinyin:option.pinyin||null}));
      return {
        question_id:question.question_id,source_lesson_id:question.source_lesson_id,
        topic_id:question.topic_id,source_difficulty:question.source_difficulty,question_type:question.question_type||"knowledge",
        answer_language_code:question.answer_language_code||null,position:index+1,
        prompt_learning:question.prompt_learning,prompt_translation:question.prompt_translation,prompt_pinyin:question.prompt_pinyin||null,
        options,selected_option_id:null,correct_option_id:question.correct_option_id,
        learning_objective_id:question.learning_objective_id,explanation_learning:question.explanation_learning,
        explanation_translation:question.explanation_translation,explanation_pinyin:question.explanation_pinyin||null
      };
    });
  }
  function quizMockPayload(session,includeReview=false) {
    if(!session)return null;
    return {
      session_id:session.session_id,difficulty:session.difficulty,status:session.status,
      question_count:session.question_count,current_position:session.current_position,
      learning_language_code:session.learning_language_code||"en",translation_language_code:session.translation_language_code||"zh",
      source_composition:session.source_composition,started_at:session.started_at,
      completed_at:session.completed_at||null,correct_count:session.correct_count??null,
      percentage:session.percentage??null,
      questions:clone(session.questions).map(question=>{
        const item={...question};
        if(!includeReview){
          delete item.correct_option_id;delete item.explanation_learning;delete item.explanation_translation;delete item.explanation_pinyin;
          item.options=(item.options||[]).map(option=>{
            const {pinyin,...visible}=option;
            return visible;
          });
        } else {
          item.is_correct=item.selected_option_id===item.correct_option_id;
        }
        return item;
      })
    };
  }
  function quizMockAvailability(db,user,bankCounts) {
    const pref=db.tables.user_preferences?.[0]||{},timezone=pref.allowance_timezone||pref.timezone||"UTC";
    const day=today(timezone),plan=(db.tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
    const limit=(db.tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="quiz")?.daily_limit??(plan==="premium"?3:1);
    const sessions=db.tables.quiz_sessions||[];
    const used=sessions.filter(row=>row.status==="completed"&&row.completed_at&&dateInZone(row.completed_at,timezone)===day).length;
    const active=sessions.find(row=>row.status==="in_progress")||null;
    const remaining=Math.max(0,limit-used);
    const difficulties=["beginner","intermediate","advanced"].map(difficulty=>({
      difficulty,question_count:difficulty==="beginner"?10:difficulty==="intermediate"?15:20,
      // Counts describe draft availability only; they do not imply editorial approval.
      bank_minimum_met:true,bank_target_met:false,bank_counts:bankCounts||{},remaining_counts:bankCounts||{},
      available:!active&&remaining>0,
      reason:active?"active_session_exists":remaining<=0?"allowance_exhausted":"draft_content_mock_only"
    }));
    return {mock_simulation:true,timezone,local_date:day,plan_code:plan,
      allowance:{daily_limit:limit,used_count:used,remaining_count:remaining},
      active_session_id:active?.session_id||null,difficulties};
  }
  async function mockRpc(name,args) {
    const db=state(), tables=db.tables, user=activeUser;
    if (name==="is_personal_learning_test_access") return {data:false,error:null};
    if (name==="get_my_learning_allowance_usage") return {data:usageRows(db),error:null};
    if (name==="get_my_games_overview") {
      const plan=(tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
      const limit=(tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="flashcard")?.daily_limit||0;
      const preference=(tables.user_preferences||[]).find(row=>row.user_id===user.id)||{};
      const readiness=tables.educationtile_readiness||{available:false,question_counts:{},difficulty_ready:{}};
      const completedEducation=(tables.educationtile_sessions||[]).filter(row=>row.user_id===user.id&&["won","lost"].includes(row.status)).length;
      const completedFlashcards=(tables.flashcard_sessions||[]).filter(row=>row.user_id===user.id&&row.status==="completed").length;
      const used=completedEducation+completedFlashcards;
      return {data:{allowance:{plan,daily_limit:limit,used_count:used,remaining:Math.max(0,limit-used)},recent:[],educationtile:{...clone(readiness),available:readiness.available===true,question_counts:clone(readiness.question_counts||{}),difficulty_ready:clone(readiness.difficulty_ready||{}),learning_language_code:preference.learning_language||"en",translation_language_code:preference.translation_language||"zh"}},error:null};
    }
    if (name==="get_my_games_recent") {
      const education=(tables.educationtile_sessions||[]).filter(row=>row.user_id===user.id&&["won","lost","completed"].includes(row.status)).map(row=>({...clone(row),game:"educationtile",rounds:row.rounds??row.successful_rounds??0,incorrect_count:row.incorrect_count??row.mistake_count??0}));
      const flashcards=(tables.flashcard_sessions||[]).filter(row=>row.user_id===user.id&&row.status==="completed").map(row=>({...clone(row),game:"flashcards",rounds:row.rounds??row.words_seen??0}));
      const items=[...education,...flashcards].sort((a,b)=>String(b.completed_at||b.started_at||"").localeCompare(String(a.completed_at||a.started_at||""))).slice(0,Math.max(0,Number(args.p_limit)||10));
      return {data:{items},error:null};
    }
    if (name==="get_my_active_educationtile_game") {
      const active=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.status==="active");
      return {data:active?clone(active):null,error:null};
    }
    if (name==="start_my_educationtile_game") {
      const readiness=tables.educationtile_readiness||{};
      if(readiness.available!==true||args.p_mode!=="endless"&&readiness.difficulty_ready?.[args.p_mode]!==true)return {data:null,error:error("EducationTile content is not ready for this course and difficulty.","P0001")};
      const preference=(tables.user_preferences||[]).find(row=>row.user_id===user.id)||{};
      (tables.flashcard_sessions||[]).filter(row=>row.user_id===user.id&&row.status==="in_progress").forEach(row=>row.status="abandoned");
      const mode=args.p_mode,target=mode==="beginner"?10:mode==="intermediate"?15:mode==="advanced"?20:100;
      const session={session_id:"mock-educationtile-"+(++sequence),user_id:user.id,mode,target_rounds:target,successful_rounds:0,mistake_count:0,learning_language_code:preference.learning_language||"en",translation_language_code:preference.translation_language||"zh",status:"active",started_at:now(),tiles:["Q","T","L","B","R","Q","T","L","B"].map((tile_type,index)=>({position:index+1,tile_type,state:"available"}))};
      (tables.educationtile_sessions||=[]).push(session);persist(db);return {data:clone(session),error:null};
    }
    if (name==="present_my_educationtile_question") {
      const session=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.session_id===args.p_session_id&&row.status==="active");
      const tile=session?.tiles?.find(row=>Number(row.position)===Number(args.p_position));
      if(!tile||tile.state!=="available")return {data:null,error:error("Mock EducationTile is not available.")};
      const questionType=tile.tile_type==="R"?"B":tile.tile_type;
      const prompts={en:"Choose the correct answer.",zh:"你吃什么？",ms:"Pilih kata kerja yang sesuai."};
      const translations={"en:zh":"请选择正确答案。","en:ms":"Pilih jawapan yang betul.","zh:en":"What do you eat?","zh:ms":"Apakah yang kamu makan?","ms:en":"What do you eat?","ms:zh":"你吃什么？"};
      const optionSets={
        en:[{id:"a",text:"eat",translation_text:"吃"},{id:"b",text:"drink",translation_text:"喝"},{id:"c",text:"look",translation_text:"看"},{id:"d",text:"listen",translation_text:"听"}],
        zh:[{id:"a",text:"吃",translation_text:"eat"},{id:"b",text:"喝",translation_text:"drink"},{id:"c",text:"看",translation_text:"look"},{id:"d",text:"听",translation_text:"listen"}],
        ms:[{id:"a",text:"makan",translation_text:"eat"},{id:"b",text:"minum",translation_text:"drink"},{id:"c",text:"lihat",translation_text:"look"},{id:"d",text:"dengar",translation_text:"listen"}]
      };
      const question={question_type:questionType,prompt:questionType==="L"?"Complete the English word: w＿t＿r (a liquid you drink).":questionType==="B"?"Complete the sentence: {{Blank}}.":prompts[session.learning_language_code]||prompts.en,translation_prompt:session.translation_language_code===session.learning_language_code?"":translations[session.learning_language_code+":"+session.translation_language_code]||"",hint:"Mock question for frontend testing.",translation_hint:"Selected translation hint.",explanation:"This explanation is shown only in isolated mock mode.",translation_explanation:"Selected translation explanation.",answer_language_code:session.learning_language_code,attempt_token:"mock-attempt-"+(++sequence),position:tile.position};
      if(questionType==="Q")question.options=clone(optionSets[session.learning_language_code]||optionSets.en);question.correct_answer=({Q:question.options?.[0]?.text||"eat",T:"True",L:"water",B:"word"})[questionType];
      tile.state="question_open";tile.attempt_token=question.attempt_token;tile.question=clone(question);session.current_question=clone(question);persist(db);
      return {data:question,error:null};
    }
    if (name==="submit_my_educationtile_answer") {
      const session=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.session_id===args.p_session_id&&row.status==="active");
      const tile=session?.tiles?.find(row=>Number(row.position)===Number(args.p_position));
      const question=tile?.question;
      if(!session||!tile||tile.state!=="question_open"||tile.attempt_token!==args.p_attempt_token)return {data:null,error:error("Mock EducationTile attempt is stale.")};
      const answer=args.p_answer||{};
      const correct=question.question_type==="Q"?answer.option_id==="a":question.question_type==="T"?answer.value===true:question.question_type==="L"?answer.text==="water":answer.text==="word";
      if(correct)session.successful_rounds+=1;else session.mistake_count+=1;
      tile.state=correct?"correct_waiting_replacement":"incorrect_locked";tile.answered_at=now();delete tile.question;delete tile.attempt_token;
      session.current_question=null;
      const status=session.successful_rounds>=session.target_rounds?"won":session.mistake_count>=5?"lost":"active";
      if(status!=="active"){session.status=status;session.completed_at=now();session.ended_at=session.completed_at;}
      persist(db);
      return {data:{is_correct:correct,successful_rounds:session.successful_rounds,mistake_count:session.mistake_count,status,explanation:"Mock answer feedback.",correct_answer:question.correct_answer},error:null};
    }
    if (name==="replace_my_educationtile_tile") {
      const session=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.session_id===args.p_session_id&&row.status==="active");
      const tile=session?.tiles?.find(row=>Number(row.position)===Number(args.p_position));
      if(!tile||tile.state!=="correct_waiting_replacement")return {data:null,error:error("Mock tile is not waiting for replacement.")};
      Object.assign(tile,{tile_type:"R",state:"available"});delete tile.answered_at;persist(db);return {data:clone(tile),error:null};
    }
    if (name==="abandon_my_educationtile_game") {
      const session=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.session_id===args.p_session_id&&row.status==="active");
      if(!session)return {data:null,error:error("Active mock EducationTile session not found.")};
      session.status="abandoned";session.abandoned_at=now();persist(db);return {data:{status:"abandoned"},error:null};
    }
    if (name==="get_my_educationtile_game_review") {
      const session=(tables.educationtile_sessions||[]).find(row=>row.user_id===user.id&&row.session_id===args.p_session_id);
      if(!session)return {data:null,error:error("Mock EducationTile review not found.")};
      return {data:{session_id:session.session_id,mode:session.mode,status:session.status,successful_rounds:session.successful_rounds,mistake_count:session.mistake_count,elapsed_seconds:1,questions:[]},error:null};
    }
    if (name==="get_my_quiz_availability") {
      const preference=(tables.user_preferences||[]).find(row=>row.user_id===user.id)||{};
      const learningLanguageCode=preference.learning_language==="zh"?"zh":"en";
      const bank=await loadQuizDraftBank(learningLanguageCode);
      return {data:quizMockAvailability(db,user,bank.counts),error:null};
    }
    if (name==="get_my_active_quiz") {
      const active=(tables.quiz_sessions||[]).find(row=>row.status==="in_progress");
      return {data:quizMockPayload(active),error:null};
    }
    if (name==="start_my_quiz") {
      const active=(tables.quiz_sessions||[]).find(row=>row.status==="in_progress");
      if(active)return {data:{status:"active_session_exists",session:quizMockPayload(active)},error:null};
      const preference=(tables.user_preferences||[]).find(row=>row.user_id===user.id)||{};
      const learningLanguageCode=args.p_learning_language==="zh"?"zh":args.p_learning_language==="en"?"en":preference.learning_language==="zh"?"zh":"en";
      const translationLanguageCode=args.p_translation_language==="zh"?"zh":args.p_translation_language==="en"?"en":preference.translation_language==="en"?"en":learningLanguageCode==="zh"?"en":"zh";
      const bank=await loadQuizDraftBank(learningLanguageCode);
      const availability=quizMockAvailability(db,user,bank.counts);
      if(availability.allowance.remaining_count<1)return {data:null,error:error("Daily Quiz completion allowance exhausted.","P0001")};
      const difficulty=args.p_difficulty;
      if(!["beginner","intermediate","advanced"].includes(difficulty))return {data:null,error:error("Invalid Quiz difficulty.","22023")};
      const count=difficulty==="beginner"?10:difficulty==="intermediate"?15:20;
      const sessionId="mock-quiz-session-"+(++sequence);
      const timezone=preference.allowance_timezone||preference.timezone||"UTC";
      const localDate=today(timezone);
      const reservedIds=(tables.quiz_sessions||[]).filter(row=>row.local_date===localDate).flatMap(row=>(row.questions||[]).map(question=>question.question_id));
      const questions=await quizMockQuestions(sessionId,difficulty,translationLanguageCode,user.id,localDate,reservedIds,learningLanguageCode);
      const chineseCount=questions.filter(question=>question.question_type==="chinese_translation").length;
      const sourceComposition=learningLanguageCode==="zh"
        ? difficulty==="advanced"?"advanced:12, intermediate:6, beginner:2":difficulty==="intermediate"?"intermediate:12, beginner:3":"beginner:10"
        : difficulty==="advanced"?"advanced:12, intermediate:6, beginner:2":difficulty==="intermediate"?"intermediate:12, beginner:3":"beginner:10";
      const session={session_id:sessionId,user_id:user.id,difficulty,status:"in_progress",question_count:count,current_position:1,learning_language_code:learningLanguageCode,translation_language_code:translationLanguageCode,source_composition:sourceComposition+"; chinese_translation:"+chineseCount,local_date:localDate,started_at:now(),completed_at:null,questions};
      (tables.quiz_sessions||=[]).push(session);persist(db);
      return {data:quizMockPayload(session),error:null};
    }
    if (name==="save_my_quiz_answer") {
      const session=(tables.quiz_sessions||[]).find(row=>row.session_id===args.p_session_id&&row.user_id===user.id);
      if(!session||session.status!=="in_progress")return {data:null,error:error("Unfinished mock Quiz session not found.")};
      const question=session.questions.find(row=>row.question_id===args.p_question_id);
      if(!question)return {data:null,error:error("Mock Quiz question not found.")};
      if(args.p_selected_option_id!==null&&!question.options.some(option=>option.id===args.p_selected_option_id))return {data:null,error:error("Invalid mock answer option.")};
      question.selected_option_id=args.p_selected_option_id??null;
      session.current_position=args.p_current_position;
      persist(db);return {data:quizMockPayload(session),error:null};
    }
    if (name==="submit_my_quiz") {
      const session=(tables.quiz_sessions||[]).find(row=>row.session_id===args.p_session_id&&row.user_id===user.id);
      if(!session||session.status!=="in_progress")return {data:null,error:error("Unfinished mock Quiz session not found.")};
      if(session.questions.some(question=>!question.selected_option_id))return {data:null,error:error("Answer all mock Quiz questions before submitting.")};
      const correct=session.questions.filter(question=>question.selected_option_id===question.correct_option_id).length;
      Object.assign(session,{status:"completed",completed_at:now(),correct_count:correct,percentage:Math.round(correct/session.question_count*100)});
      persist(db);return {data:quizMockPayload(session,true),error:null};
    }
    if (name==="abandon_my_quiz") {
      const session=(tables.quiz_sessions||[]).find(row=>row.session_id===args.p_session_id&&row.user_id===user.id);
      if(!session||session.status!=="in_progress")return {data:null,error:error("Unfinished mock Quiz session not found.")};
      Object.assign(session,{status:"abandoned",abandoned_at:now()});persist(db);
      return {data:quizMockPayload(session),error:null};
    }
    if (name==="get_my_quiz_history") {
      const rows=(tables.quiz_sessions||[]).filter(row=>row.status==="completed").sort((a,b)=>String(b.completed_at).localeCompare(String(a.completed_at))).slice(0,Math.max(0,Number(args.p_limit)||20));
      return {data:rows.map(row=>({session_id:row.session_id,difficulty:row.difficulty,question_count:row.question_count,correct_count:row.correct_count,percentage:row.percentage,completed_at:row.completed_at})),error:null};
    }
    if (name==="get_my_quiz_review") {
      const session=(tables.quiz_sessions||[]).find(row=>row.session_id===args.p_session_id&&row.status==="completed");
      return session?{data:quizMockPayload(session,true),error:null}:{data:null,error:error("Completed mock Quiz review not found.")};
    }
    if (name==="get_my_flashcard_allowance") {
      const plan=(tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
      const limit=(tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="flashcard")?.daily_limit||0;
      const used=usageRows(db).find(row=>row.activity_type==="flashcard")?.used_count||0;
      return {data:{plan,daily_limit:limit,used_count:used,remaining:Math.max(0,limit-used)},error:null};
    }
    if (name==="get_my_flashcard_data") {
      const own=(table)=> (tables[table]||[]).filter(row=>row.user_id===user.id);
      const plan=(tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
      const limit=(tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="flashcard")?.daily_limit||0;
      const used=usageRows(db).find(row=>row.activity_type==="flashcard")?.used_count||0;
      return {data:{allowance:{plan,daily_limit:limit,used_count:used,remaining:Math.max(0,limit-used)},collections:own("flashcard_collections"),cards:own("flashcard_cards"),mastery:own("flashcard_mastery"),review_items:own("flashcard_review_items"),history:own("flashcard_sessions").filter(row=>row.status==="completed").sort((a,b)=>String(b.started_at).localeCompare(String(a.started_at))).slice(0,100)},error:null};
    }
    if (name==="dismiss_my_flashcard_review_item") {
      const key=String(args.p_card_key||""),mode=String(args.p_mode||"");
      const rows=tables.flashcard_review_items||[];
      const remaining=rows.filter(row=>row.user_id!==user.id||row.card_key!==key||row.mode!==mode);
      const removed=rows.length-remaining.length;
      tables.flashcard_review_items=remaining;
      persist(db);
      return {data:{dismissed:removed>0},error:null};
    }
    if (name==="save_my_flashcard_collection") {
      const rows=(tables.flashcard_collections||=[]), action=args.p_action;
      if(action==="create"){
        const name=String(args.p_name||"").trim();
        if(!name||name.length>60)return {data:null,error:error("Collection names must be 1–60 characters.","22023")};
        if(rows.some(row=>row.user_id===user.id&&row.name.toLowerCase()===name.toLowerCase()))return {data:null,error:error("A collection with that name already exists.","23505")};
        const row={id:"mock-flash-collection-"+(++sequence),user_id:user.id,name,created_at:now(),updated_at:now()};rows.push(row);persist(db);return {data:clone(row),error:null};
      }
      const row=rows.find(item=>item.id===args.p_collection_id&&item.user_id===user.id);
      if(!row)return {data:null,error:error("Collection not found.","P0002")};
      if(action==="rename"){
        const name=String(args.p_name||"").trim();
        if(!name||name.length>60)return {data:null,error:error("Collection names must be 1–60 characters.","22023")};
        if(rows.some(item=>item.id!==row.id&&item.user_id===user.id&&item.name.toLowerCase()===name.toLowerCase()))return {data:null,error:error("A collection with that name already exists.","23505")};
        row.name=name;row.updated_at=now();persist(db);return {data:clone(row),error:null};
      }
      if(action==="delete"){
        tables.flashcard_collections=rows.filter(item=>item!==row);
        tables.flashcard_cards=(tables.flashcard_cards||[]).filter(card=>card.collection_id!==row.id||card.user_id!==user.id);
        persist(db);return {data:{deleted:true,id:row.id},error:null};
      }
      return {data:null,error:error("Unsupported collection action.","22023")};
    }
    if (name==="save_my_flashcard_card") {
      const rows=(tables.flashcard_cards||=[]), action=args.p_action;
      const card=rows.find(row=>row.id===args.p_card_id&&row.user_id===user.id);
      if(action==="delete"){
        if(!card)return {data:null,error:error("Card not found.","P0002")};
        tables.flashcard_cards=rows.filter(row=>row!==card);persist(db);return {data:{deleted:true,id:card.id},error:null};
      }
      const collection=(tables.flashcard_collections||[]).find(row=>row.id===args.p_collection_id&&row.user_id===user.id);
      if(!collection)return {data:null,error:error("Collection not found.","P0002")};
      if(action==="move"){
        if(!card)return {data:null,error:error("Card not found.","P0002")};
        card.collection_id=collection.id;card.position=Number(args.p_position)||0;card.updated_at=now();persist(db);return {data:clone(card),error:null};
      }
      if(!["create","update"].includes(action))return {data:null,error:error("Unsupported card action.","22023")};
      const front=String(args.p_front_text||"").trim(),back=String(args.p_back_text||"").trim(),type=args.p_card_type;
      if(!front||front.length>500||!back||back.length>2000||!["dictionary","custom"].includes(type))return {data:null,error:error("Invalid Flashcard content.","22023")};
      if(type==="dictionary"&&(rows.some(row=>row.collection_id===collection.id&&row.card_type==="dictionary"&&String(row.dictionary_word).toLowerCase()===String(args.p_dictionary_word).toLowerCase()&&row.id!==card?.id)))return {data:null,error:error("This dictionary word is already in the collection.","23505")};
      const preference=(tables.user_preferences||[]).find(row=>row.user_id===user.id)||{};
      const values={user_id:user.id,collection_id:collection.id,card_type:type,
        language_code:preference.learning_language||"en",
        translation_language_code:preference.translation_language||"zh",
        dictionary_word:type==="dictionary"?args.p_dictionary_word:null,
        front_text:front,back_text:back,example_text:args.p_example_text||null,
        translation_text:args.p_translation_text||null,position:Number(args.p_position)||0,updated_at:now()};
      if(action==="create"){Object.assign(values,{id:"mock-flash-card-"+(++sequence),created_at:now()});rows.push(values);persist(db);return {data:clone(values),error:null};}
      if(!card)return {data:null,error:error("Card not found.","P0002")};
      Object.assign(card,values);persist(db);return {data:clone(card),error:null};
    }
    if (name==="start_my_flashcard_game") {
      const difficulty=args.p_difficulty,mode=args.p_mode,duration=Number(args.p_duration_seconds)||60;
      const userPreference=tables.user_preferences?.find(item=>item.user_id===user.id)||{};
      const learningLanguage=userPreference.learning_language||"en";
      const translationLanguage=userPreference.translation_language||"zh";
      const allowedModes=learningLanguage==="zh"?["word","definition","translation","sentence"]:["word","definition","mixed","sentence"];
      if(!["beginner","intermediate","advanced"].includes(difficulty)||![60,120].includes(duration)
        ||!["en","zh","ms"].includes(learningLanguage)||!["en","zh","ms"].includes(translationLanguage)||!allowedModes.includes(mode)){
        return {data:null,error:error("Invalid Flashcard language, mode, difficulty or challenge duration.","22023")};
      }
      const plan=(tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
      const limit=(tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="flashcard");
      const used=usageRows(db).find(row=>row.activity_type==="flashcard")?.used_count||0;
      if(!limit?.is_enabled||used>=limit.daily_limit)return {data:null,error:error("Daily Flashcard game allowance exhausted.","P0001")};
      (tables.educationtile_sessions||[]).filter(row=>row.user_id===user.id&&row.status==="active").forEach(row=>row.status="abandoned");
      (tables.flashcard_sessions||[]).filter(row=>row.user_id===user.id&&row.status==="in_progress").forEach(row=>row.status="abandoned");
      const row={id:"mock-flash-session-"+(++sequence),user_id:user.id,mode,difficulty,duration_seconds:duration,status:"in_progress",started_at:now(),completed_at:null,learning_language_code:learningLanguage,translation_language_code:translationLanguage};
      tables.flashcard_sessions.push(row);persist(db);return {data:{session_id:row.id,started_at:row.started_at,duration_seconds:duration,learning_language_code:learningLanguage,translation_language_code:translationLanguage},error:null};
    }
    if (name==="complete_my_flashcard_game") {
      const session=(tables.flashcard_sessions||[]).find(row=>row.id===args.p_session_id&&row.user_id===user.id);
      if(!session||session.status!=="in_progress")return {data:null,error:error("Flashcard game not found.")};
      if(!Array.isArray(args.p_results)||!args.p_results.length||args.p_results.length>200)return {data:null,error:error("Invalid Flashcard game results.","22023")};
      const plan=(tables.user_entitlements||[]).find(row=>row.user_id===user.id)?.plan_code||"free";
      const limit=(tables.learning_plan_limits||[]).find(row=>row.plan_code===plan&&row.activity_type==="flashcard");
      const used=usageRows(db).find(row=>row.activity_type==="flashcard")?.used_count||0;
      if(!limit?.is_enabled||used>=limit.daily_limit)return {data:null,error:error("Daily Flashcard game allowance exhausted.","P0001")};
      let correct=0,incorrect=0,unanswered=0;
      for(const result of args.p_results){
        if(!result.card_key)return {data:null,error:error("A Flashcard result is missing its card key.","22023")};
        if(result.correct)correct++;else incorrect++;
        if(result.unanswered)unanswered++;
        if(!result.correct){
          const mode=result.mode||session.mode;
          let review=(tables.flashcard_review_items||[]).find(row=>row.user_id===user.id&&row.card_key===result.card_key&&row.mode===mode);
          if(!review){review={user_id:user.id,card_key:result.card_key,mode,incorrect_count:0};(tables.flashcard_review_items||[]).push(review);}
          review.incorrect_count++;review.last_incorrect_at=now();review.last_session_id=session.id;
        }
        let mastery=(tables.flashcard_mastery||[]).find(row=>row.user_id===user.id&&row.card_key===result.card_key);
        if(!mastery){mastery={user_id:user.id,card_key:result.card_key,correct_count:0,incorrect_count:0,current_streak:0};(tables.flashcard_mastery||[]).push(mastery);}
        if(result.correct){mastery.correct_count++;mastery.current_streak++;mastery.last_result="correct";}
        else{mastery.incorrect_count++;mastery.current_streak=0;mastery.last_result="incorrect";}
        mastery.last_seen_at=now();mastery.updated_at=now();
      }
      session.review_items=args.p_results.map((result,index)=>({
        position:index+1,card_key:result.card_key,recall_mode:result.mode||session.mode,
        prompt:result.snapshot?.prompt||"",card:clone(result.snapshot?.card||{}),
        options:clone(result.snapshot?.options||[]),
        selected_option_index:result.snapshot?.selected_option_index??null,
        correct_option_index:result.snapshot?.correct_option_index??null,
        selected_answer:result.snapshot?.selected_answer??null,
        correct_answer:result.snapshot?.correct_answer??null,
        is_correct:!!result.correct,unanswered:!!result.unanswered
      }));
      Object.assign(session,{status:"completed",words_seen:args.p_results.length,correct_count:correct,incorrect_count:incorrect,unanswered_count:unanswered,completed_at:now()});
      (tables.learning_activity_log||=[]).push({user_id:user.id,activity_type:"flashcard",event_type:"completed",language_code:session.learning_language_code||"en",created_at:now()});
      (tables.flashcard_allowance_events||=[]).push({user_id:user.id,created_at:now()});
      persist(db);return {data:{completed:true,words_seen:args.p_results.length,correct_count:correct,incorrect_count:incorrect,unanswered_count:unanswered},error:null};
    }
    if (name==="get_my_flashcard_game_review") {
      const session=(tables.flashcard_sessions||[]).find(row=>row.id===args.p_session_id&&row.user_id===user.id&&row.status==="completed");
      if(!session)return {data:null,error:error("Flashcard game not found.")};
      let items=Array.isArray(session.review_items)?session.review_items:[];
      let reviewStatus=items.length?"full":"unavailable";
      if(!items.length){
        items=(tables.flashcard_review_items||[])
          .filter(row=>row.user_id===user.id&&row.last_session_id===session.id)
          .sort((left,right)=>String(left.last_incorrect_at||"").localeCompare(String(right.last_incorrect_at||""))||String(left.card_key).localeCompare(String(right.card_key)))
          .map((row,index)=>{
            const cardKey=String(row.card_key||"");
            const word=cardKey.replace(/^dict:(?:en|zh|ms):/,"");
            return {position:index+1,card_key:cardKey,mode:row.mode,recall_mode:row.mode,
              incorrect_count:row.incorrect_count,card:{word,course:session.learning_language_code||"en"}};
          });
        if(items.length)reviewStatus="partial";
      }
      return {data:{
        session_id:session.id,mode:session.mode,difficulty:session.difficulty,
        learning_language_code:session.learning_language_code||"en",
        translation_language_code:session.translation_language_code||"zh",
        duration_seconds:session.duration_seconds,started_at:session.started_at,
        completed_at:session.completed_at,words_seen:session.words_seen,
        correct_count:session.correct_count,incorrect_count:session.incorrect_count,
        unanswered_count:session.unanswered_count,review_available:items.length>0,
        review_status:reviewStatus,items
      },error:null};
    }
    if (name==="abandon_my_flashcard_game") {
      const session=(tables.flashcard_sessions||[]).find(row=>row.id===args.p_session_id&&row.user_id===user.id&&row.status==="in_progress");
      if(session)session.status="abandoned";persist(db);return {data:{abandoned:true},error:null};
    }
    if (name==="get_my_learning_allowance_usage") return {data:usageRows(db),error:null};
    if (name==="is_personal_learning_test_access") return {data:false,error:null};
    if (name==="record_completed_lesson_practice_result" || name==="record_completed_lesson_practice_result_for_language") {
      const language=name==="record_completed_lesson_practice_result_for_language"?(args.p_learning_language||"en"):"en";
      const duplicate=(tables.lesson_practice_results||[]).some(row=>row.user_id===user.id
        && (row.learning_language||"en")===language && row.lesson_id===args.p_lesson_id && row.difficulty===args.p_difficulty);
      if (!duplicate) (tables.lesson_practice_results ||= []).push({
        user_id:user.id,learning_language:language,difficulty:args.p_difficulty,lesson_id:args.p_lesson_id,topic_id:args.p_topic_id,
        correct_count:args.p_correct_count,question_count:args.p_question_count,attempted_at:now()
      });
      persist(db); return {data:!duplicate,error:null};
    }
    if (name==="complete_permanent_lesson" || name==="complete_permanent_lesson_for_language") {
      const language=name==="complete_permanent_lesson_for_language"?(args.p_learning_language||"en"):"en";
      const row=(tables.lesson_progress||[]).find(item=>item.user_id===user.id
        && (item.learning_language||"en")===language
        && item.difficulty===args.p_difficulty && item.lesson_id===args.p_lesson_id);
      if (!row) return {data:null,error:error("Mock lesson progress row was not found.")};
      if(row.status==="completed") return {data:clone(row),error:null};
      Object.assign(row,{status:"completed",completed_at:now(),updated_at:now()});
      (tables.learning_activity_log ||= []).push({user_id:user.id,activity_type:"lesson",event_type:"completed",language_code:language,created_at:now()});
      (tables.lesson_practice_results ||= []).push({user_id:user.id,learning_language:language,difficulty:args.p_difficulty,lesson_id:args.p_lesson_id,topic_id:args.p_topic_id,correct_count:args.p_correct_count,question_count:args.p_question_count,attempted_at:now()});
      persist(db); return {data:clone(row),error:null};
    }
    if (name==="start_daily_activity_session") {
      const completed=(tables.daily_activity_sessions||[]).find(row=>row.activity_type===args.p_activity_type && row.content_id===args.p_content_id && row.status==="completed");
      if (completed) return {data:clone(completed),error:null};
      const existing=(tables.daily_activity_sessions||[]).find(row=>row.activity_type===args.p_activity_type && row.status==="in_progress");
      if (existing) return {data:clone(existing),error:null};
      const plan=(tables.user_entitlements||[]).find(item=>item.user_id===user.id)?.plan_code || "free";
      const limit=(tables.learning_plan_limits||[]).find(item=>item.plan_code===plan && item.activity_type===args.p_activity_type);
      const used=usageRows(db).find(item=>item.activity_type===args.p_activity_type)?.used_count || 0;
      if (!limit?.is_enabled || used >= (limit?.daily_limit ?? 1)) return {data:null,error:error("Daily learning completion limit reached.","P0001")};
      const row={id:"mock-session-"+(++sequence),user_id:user.id,activity_type:args.p_activity_type,content_id:args.p_content_id,topic_id:args.p_topic_id,difficulty:args.p_difficulty,source:args.p_source,status:"in_progress",started_at:now(),completed_at:null};
      (tables.daily_activity_sessions ||= []).push(row); persist(db); return {data:clone(row),error:null};
    }
    if (name==="abandon_daily_activity_session") {
      const row=(tables.daily_activity_sessions||[]).find(item=>item.id===args.p_session_id);
      if (!row) return {data:null,error:error("Mock session not found.")};
      if (row.status==="in_progress") row.status="abandoned";
      persist(db); return {data:clone(row),error:null};
    }
    if (name==="complete_daily_activity_session") {
      const row=(tables.daily_activity_sessions||[]).find(item=>item.id===args.p_session_id);
      if (!row) return {data:null,error:error("Mock session not found.")};
      if (row.status==="completed") return {data:clone(row),error:null};
      const plan=(tables.user_entitlements||[]).find(item=>item.user_id===user.id)?.plan_code || "free";
      const limit=(tables.learning_plan_limits||[]).find(item=>item.plan_code===plan && item.activity_type===row.activity_type);
      if (dailyRows(db,row.activity_type).length >= (limit?.daily_limit ?? 1)) return {data:null,error:error("Daily activity allowance exhausted.","P0001")};
      Object.assign(row,{status:"completed",completed_at:now(),correct_count:args.p_correct_count,question_count:args.p_question_count});
      (tables.learning_activity_log ||= []).push({user_id:user.id,activity_type:row.activity_type,event_type:"completed",language_code:"en",created_at:now()});
      persist(db); return {data:clone(row),error:null};
    }
    if (name==="delete_my_learning_history") {
      tables.lesson_progress=[]; tables.learning_activity_log=[]; tables.lesson_practice_results=[]; tables.daily_activity_sessions=[]; tables.flashcard_sessions=[]; tables.flashcard_mastery=[];
      persist(db); return {data:{deleted:true},error:null};
    }
    return {data:null,error:error("Mock RPC is not implemented: "+name)};
  }

  const auth = {
    async getSession() { return {data:{session:activeUser?{user:{id:activeUser.id,email:activeUser.email,user_metadata:{display_name:activeUser.label}}}:null},error:null}; },
    onAuthStateChange(callback) { authListeners.push(callback); return {data:{subscription:{unsubscribe(){authListeners=authListeners.filter(item=>item!==callback);}}}}; },
    async signOut() { activeUser=null; emit("SIGNED_OUT"); renderPanel(); return {error:null}; },
    async signInWithOAuth() { return {data:null,error:error("Google sign-in is disabled in MOCK TEST MODE. Use the separate mock-user panel.")}; }
  };
  const adapter = {
    auth,
    from(table) { return new MockQuery(table); },
    async rpc(name,args={}) { try { return await mockRpc(name,args); } catch (err) { return {data:null,error:error(err.message || "Mock RPC failed.")}; } },
    storage: { from() { return {upload:async()=>({data:null,error:error("Storage is not supported in mock mode.")}),download:async()=>({data:null,error:error("Storage is not supported in mock mode.")})}; } }
  };
  if (!window.supabase || typeof window.supabase.createClient!=="function") return;
  const originalCreateClient=window.supabase.createClient.bind(window.supabase);
  window.supabase.createClient=function(){ client=adapter; return client; };
  window.SWIFT_DICTIONARY_MOCK_MODE=true;
  window.SWIFT_DICTIONARY_MOCK_CAPABILITIES={auth:false,rls:false,database:false,crossDeviceSync:false,frontendSimulation:true};
  function selectionGeneration() {
    const value=Number(nativeGet.call(sessionStorage,SELECTION_GENERATION_KEY));
    return Number.isSafeInteger(value) && value>=0 ? value : 0;
  }
  function resetMockStore() {
    try {
      // Change the content-selection generation before clearing both mock identities.
      // This makes reset visibly generate a fresh personalised daily set.
      nativeSet.call(sessionStorage,SELECTION_GENERATION_KEY,String(selectionGeneration()+1));
      for(let i=sessionStorage.length-1;i>=0;i--){
        const k=sessionStorage.key(i);
        if(k && k.startsWith(STORAGE_PREFIX) && k!==SELECTION_GENERATION_KEY) nativeRemove.call(sessionStorage,k);
      }
    } catch(error) { console.error("[SwiftDictionary mock] Reset failed.",error); }
  }
  function seedQuizHistory({history = []} = {}) {
    const db = state();
    const userId = activeUser?.id;
    db.tables.quiz_sessions = history.map(row => ({...clone(row),user_id:userId}));
    persist(db);
  }
  function seedEducationTileHistory({rows = []} = {}) {
    const db=state(), userId=activeUser?.id;
    db.tables.educationtile_sessions=(rows||[]).map(row=>({...clone(row),user_id:userId,game:"educationtile"}));
    persist(db);
  }
  function seedEducationTileReadiness(readiness = {}) {
    const db=state();
    db.tables.educationtile_readiness=clone(readiness);
    persist(db);
  }
  function seedFlashcardData({reviewItems = [], history = []} = {}) {
    const db = state();
    const userId = activeUser?.id;
    db.tables.flashcard_review_items = reviewItems.map(row => ({...clone(row),user_id:userId}));
    db.tables.flashcard_sessions = history.map(row => ({...clone(row),user_id:userId}));
    persist(db);
  }
  // Deliberately exposed only while the preview-only mock adapter is active.
  // This small surface also lets local unit tests verify identity isolation.
  window.__swiftDictionaryMock = Object.freeze({
    setActiveUser,
    activeUser:()=>activeUser?.id || null,
    reset:resetMockStore,
    selectionGeneration,
    seedFlashcardData,
    seedEducationTileHistory,
    seedEducationTileReadiness,
    seedQuizHistory,
    getPreferences:()=>clone(state().tables.user_preferences||[]),
    getAboutAcknowledgement:()=> (state().tables.learning_page_introduction_preferences||[]).some(row=>row.user_id===activeUser?.id&&row.page_key==="about:2026-12-05"),
    getSessionStatuses:()=>({flashcards:(state().tables.flashcard_sessions||[]).filter(row=>row.user_id===activeUser?.id).map(row=>({id:row.id,status:row.status})),educationtile:(state().tables.educationtile_sessions||[]).filter(row=>row.user_id===activeUser?.id).map(row=>({id:row.session_id,status:row.status}))}),
    getClient:()=>client
  });

  function renderPanel() {
    if (!document || typeof document.getElementById !== "function") return;
    let panel=document.getElementById("swiftMockPanel");
    if (!panel) return;
    const select=panel.querySelector("select");
    if (select) select.value=activeUser?.id || "";
    const identity=panel.querySelector("[data-mock-identity]");
    if (identity) identity.textContent=activeUser ? activeUser.label+" · "+(activeUser.plan||"free").toUpperCase()+" · "+activeUser.email : "Signed out in mock mode";
  }
  function installPanel() {
    if (document.getElementById("swiftMockPanel")) return;
    const panel=document.createElement("aside");
    panel.id="swiftMockPanel";
    panel.setAttribute("aria-label","Mock testing controls");
    panel.innerHTML='<style>#swiftMockPanel{position:fixed;z-index:10000;right:14px;bottom:14px;width:min(340px,calc(100vw - 28px));padding:14px;border:2px solid #e2a94b;border-radius:12px;background:#171d25;color:#fff;box-shadow:0 8px 30px #0008;font:14px/1.4 system-ui,sans-serif}#swiftMockPanel strong{display:block;color:#ffd27a;font-size:13px;letter-spacing:.04em}#swiftMockPanel p{margin:6px 0 10px}#swiftMockPanel select,#swiftMockPanel button{font:inherit;border-radius:7px;padding:8px;border:1px solid #718096}#swiftMockPanel select{width:100%;background:#fff;color:#111;margin:5px 0 8px}#swiftMockPanel .mock-actions{display:flex;gap:7px;flex-wrap:wrap}#swiftMockPanel button{background:#293747;color:#fff;cursor:pointer}#swiftMockPanel button:hover{background:#3a4c60}#swiftMockPanel small{display:block;margin-top:8px;color:#c4cbd4}</style><strong>MOCK TEST MODE — NO REAL ACCOUNT / NO CLOUD SYNC</strong><p data-mock-identity></p><label for="swiftMockUser">Switch simulated user</label><select id="swiftMockUser"><option value="mock-user-a">Test User A — Free</option><option value="mock-user-b">Test User B — Premium</option></select><div class="mock-actions"><button type="button" data-mock-reset>Reset mock data</button><button type="button" data-mock-exit>Exit mock mode</button></div><small>Fictional session-only data. Google sign-in and real Supabase services are disabled.</small>';
    document.body.appendChild(panel);
    panel.querySelector("select").addEventListener("change",event=>setActiveUser(event.target.value));
    panel.querySelector("[data-mock-reset]").addEventListener("click",()=>{
      resetMockStore();
      location.reload();
    });
    panel.querySelector("[data-mock-exit]").addEventListener("click",()=>{
      const url=new URL(location.href);url.searchParams.delete(ACTIVATION_PARAM);location.replace(url.toString());
    });
    renderPanel();
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",installPanel,{once:true});
  else installPanel();
  console.info("[SwiftDictionary] Isolated mock mode active. Supabase client creation is intercepted.");
})();