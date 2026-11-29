/* SwiftDictionary U3.1 staging-only Quiz typing QA panel.
 * Uses read/check-only RPCs; does not create Quiz sessions, reserve questions,
 * write progress, or consume allowances. Exact preview-host + staging-project guard.
 */
(() => {
  "use strict";
  const PREVIEW_HOST = "feature-update-3-1-phase-5-c.swiftdictionary.pages.dev";
  const STAGING_URL = "https://ivatvkfrtifgfheeaelj.supabase.co";
  if (location.hostname !== PREVIEW_HOST ||
      window.SWIFT_SUPABASE_CONFIG?.url !== STAGING_URL ||
      !window.SWIFT_DICTIONARY_QA_CONTEXT) return;

  const ctx = window.SWIFT_DICTIONARY_QA_CONTEXT;
  const labels = {en:"English",zh:"简体中文",ms:"Bahasa Melayu"};
  const translationOptions = {
    en:["en","zh","ms"],
    zh:["en","ms"],
    ms:["en","zh"]
  };
  let questions = [];
  let index = 0;
  let checked = new Map();
  let loading = false;

  const style = document.createElement("style");
  style.textContent = `
    #swiftTypingQaButton{border:1px solid #7e9bc9;background:#233653;color:#edf4ff;border-radius:10px;padding:9px 13px;font-weight:800}
    #swiftTypingQaPanel{margin:14px 0 20px;padding:18px;border:1px solid #526b91;border-radius:16px;background:linear-gradient(145deg,#1c2a40,#172131);box-shadow:0 12px 28px #0005;color:#eef4ff}
    #swiftTypingQaPanel[hidden]{display:none}
    #swiftTypingQaPanel h2{margin:0 0 5px;font-size:1.15rem}
    #swiftTypingQaPanel p{color:#c2cee0}
    #swiftTypingQaPanel .qa-note{font-size:.84rem;color:#b5c4d9}
    #swiftTypingQaPanel .qa-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
    #swiftTypingQaPanel label{display:grid;gap:5px;color:#cbd8eb;font-size:.78rem;font-weight:800}
    #swiftTypingQaPanel select,#swiftTypingQaPanel input{min-width:0;width:100%;padding:10px;border:1px solid #637b9e;border-radius:9px;background:#101a2a;color:#fff}
    #swiftTypingQaPanel .qa-prompt{padding:16px;border:1px solid #435a7b;border-radius:12px;background:#111d30;margin:14px 0}
    #swiftTypingQaPanel .qa-prompt strong{display:block;color:#9eb9e2;font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}\n    #swiftTypingQaPanel .qa-pinyin{margin:8px 0 0;color:#a9c5e8;font-size:.92rem;line-height:1.55}
    #swiftTypingQaPanel .qa-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    #swiftTypingQaPanel button{padding:9px 13px;border:1px solid #7188ac;border-radius:9px;background:#2a4164;color:#fff;font-weight:750}
    #swiftTypingQaPanel button:disabled{opacity:.45;cursor:not-allowed}
    #swiftTypingQaPanel .qa-result{margin-top:12px;padding:12px;border-radius:10px;background:#24354b;border:1px solid #526b91}
    #swiftTypingQaPanel .qa-result[data-correct="true"]{border-color:#5b9879;background:#1c3b33}
    #swiftTypingQaPanel .qa-result[data-correct="false"]{border-color:#a66d6d;background:#422a32}
    #swiftTypingQaPanel .qa-result[hidden]{display:none}
    @media(max-width:640px){#swiftTypingQaPanel .qa-controls{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  function escapeText(value) { return String(value ?? ""); }
  function addUI() {
    const actions=document.querySelector("#quizPage .learning-banner-actions");
    if(!actions || document.getElementById("swiftTypingQaButton")) return;
    const button=document.createElement("button");
    button.type="button";button.id="swiftTypingQaButton";button.textContent="Typing QA · Staging";button.hidden=true;
    const panel=document.createElement("section");
    panel.id="swiftTypingQaPanel";panel.hidden=true;
    panel.innerHTML=`
      <h2>U3.1 typing QA · Staging only</h2>
      <p>Practice the real approved Quiz typing bank without starting a Quiz session. Answers and checks are temporary; no allowance, history, or learning progress is changed.</p>
      <div class="qa-controls">
        <label>Learning course<select id="swiftQaLearning"><option value="en">English</option><option value="zh">简体中文</option><option value="ms">Bahasa Melayu</option></select></label>
        <label>Translation language<select id="swiftQaTranslation"></select></label>
        <label>Difficulty<select id="swiftQaDifficulty"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
      </div>
      <div class="qa-actions"><button type="button" id="swiftQaLoad">Load all approved questions</button><button type="button" id="swiftQaClose">Close QA</button></div>
      <p id="swiftQaStatus" class="qa-note" role="status" aria-live="polite">Choose a course, translation and difficulty, then load a set.</p>
      <div id="swiftQaQuestion" hidden>
        <p class="qa-note" id="swiftQaCounter"></p>
        <div class="qa-prompt"><strong>Learning prompt</strong><div id="swiftQaPrompt"></div><p id="swiftQaPinyin" class="qa-pinyin" hidden></p></div>
        <div class="qa-prompt"><strong>Translation prompt</strong><div id="swiftQaTranslationPrompt"></div></div>
        <label for="swiftQaAnswer">Your answer</label>
        <input id="swiftQaAnswer" type="text" maxlength="128" autocomplete="off" placeholder="Type one answer…">
        <div class="qa-actions"><button type="button" id="swiftQaCheck">Check answer</button><button type="button" id="swiftQaPrevious">Previous</button><button type="button" id="swiftQaNext">Next</button></div>
        <div id="swiftQaResult" class="qa-result" hidden aria-live="polite"></div>
      </div>`;
    actions.append(button);
    const banner=document.querySelector("#quizPage .learning-banner");
    banner.insertAdjacentElement("afterend",panel);
    button.addEventListener("click",()=>{panel.hidden=!panel.hidden;});
    panel.querySelector("#swiftQaClose").addEventListener("click",()=>{panel.hidden=true;});
    panel.querySelector("#swiftQaLearning").addEventListener("change",updateTranslations);
    panel.querySelector("#swiftQaLoad").addEventListener("click",loadSet);
    panel.querySelector("#swiftQaCheck").addEventListener("click",checkAnswer);
    panel.querySelector("#swiftQaPrevious").addEventListener("click",()=>showQuestion(index-1));
    panel.querySelector("#swiftQaNext").addEventListener("click",()=>showQuestion(index+1));
    const learning=panel.querySelector("#swiftQaLearning");
    learning.value=labels[ctx.getCourse?.()]?ctx.getCourse():"en";
    updateTranslations();
  }
  function updateTranslations() {
    const learning=document.getElementById("swiftQaLearning")?.value||"en";
    const translation=document.getElementById("swiftQaTranslation");
    if(!translation)return;
    translation.innerHTML=translationOptions[learning].map(code=>'<option value="'+code+'">'+labels[code]+'</option>').join("");
    const preferred=ctx.getTranslationLanguage?.();
    if(translationOptions[learning].includes(preferred))translation.value=preferred;
  }
  function status(message,isError=false) {
    const node=document.getElementById("swiftQaStatus");
    if(node){node.textContent=message;node.style.color=isError?"#ffb9b9":"#b5c4d9";}
  }
  async function loadSet() {
    if(loading)return;
    const client=ctx.getClient?.(),user=ctx.getUser?.();
    if(!client||!user){status("Sign in to your staging account before using typing QA.",true);return;}
    const learning=document.getElementById("swiftQaLearning").value;
    const translation=document.getElementById("swiftQaTranslation").value;
    const difficulty=document.getElementById("swiftQaDifficulty").value;
    loading=true;status("Loading approved questions…");
    try{
      const {data,error}=await client.rpc("get_my_quiz_typing_qa_questions",{
        p_learning_language:learning,p_translation_language:translation,p_difficulty:difficulty
      });
      if(error)throw error;
      questions=Array.isArray(data)?data:[];
      checked=new Map();index=0;
      if(!questions.length){document.getElementById("swiftQaQuestion").hidden=true;status("No approved typing questions were returned for this combination.",true);return;}
      document.getElementById("swiftQaQuestion").hidden=false;
      status(questions.length+" approved questions loaded. This is a temporary QA run; nothing is saved.");
      showQuestion(0);
    }catch(error){status(error?.message||"Could not load the typing question set.",true);}
    finally{loading=false;}
  }
  function showQuestion(next) {
    if(!questions.length)return;
    index=Math.max(0,Math.min(questions.length-1,next));
    const q=questions[index],saved=checked.get(q.question_id);
    document.getElementById("swiftQaCounter").textContent="Question "+(index+1)+" of "+questions.length+" · "+q.difficulty;
    document.getElementById("swiftQaPrompt").textContent=escapeText(q.prompt_learning).replaceAll("{{blank}}","□□□□");\n    const pinyin=document.getElementById("swiftQaPinyin");if(pinyin){pinyin.textContent=escapeText(q.prompt_pinyin);pinyin.hidden=!(q.learning_language_code==="zh"&&q.prompt_pinyin);}
    document.getElementById("swiftQaTranslationPrompt").textContent=escapeText(q.prompt_translation).replaceAll("{{blank}}","□□□□");
    document.getElementById("swiftQaAnswer").value=saved?.answer||"";
    const result=document.getElementById("swiftQaResult");
    result.hidden=!saved;
    if(saved)renderResult(saved);
    document.getElementById("swiftQaPrevious").disabled=index===0;
    document.getElementById("swiftQaNext").disabled=index===questions.length-1;
  }
  function renderResult(result) {
    const node=document.getElementById("swiftQaResult");
    node.hidden=false;node.dataset.correct=String(result.is_correct);
    node.textContent=(result.is_correct?"Correct. ":"Not quite. ")+
      "Expected answer: "+result.expected_answer+
      (Array.isArray(result.accepted_alternatives)&&result.accepted_alternatives.length
        ?" · Accepted alternatives: "+result.accepted_alternatives.join(", "):"");
  }
  async function checkAnswer() {
    const q=questions[index],answer=document.getElementById("swiftQaAnswer").value;
    if(!q)return;
    if(!answer.trim()){status("Enter an answer before checking.",true);return;}
    const client=ctx.getClient?.();
    if(!client){status("Your staging session is no longer available. Refresh and sign in again.",true);return;}
    const button=document.getElementById("swiftQaCheck");
    button.disabled=true;status("Checking answer privately on staging…");
    try{
      const {data,error}=await client.rpc("check_my_quiz_typing_qa_answer",{
        p_question_id:q.question_id,p_answer:answer
      });
      if(error)throw error;
      const result={...data,answer};
      checked.set(q.question_id,result);renderResult(result);
      status("Answer checked. No Quiz session or learning record was created.");
    }catch(error){status(error?.message||"Could not check this answer.",true);}
    finally{button.disabled=false;}
  }
  async function enableForAllowlistedAccount() {
    const client=ctx.getClient?.(),user=ctx.getUser?.();
    if(!client||!user)return;
    try{
      const {data,error}=await client.rpc("is_personal_learning_test_access");
      if(error||data!==true)return;
      addUI();
      const button=document.getElementById("swiftTypingQaButton");
      if(button)button.hidden=false;
    }catch(_){}
  }
  function watch() {
    let checks=0;
    const poll=window.setInterval(()=>{
      checks++;
      if(ctx.getClient?.() && ctx.getUser?.()){
        window.clearInterval(poll);
        enableForAllowlistedAccount();
        ctx.getClient().auth.onAuthStateChange((event)=>{
          if(["SIGNED_IN","SIGNED_OUT","USER_UPDATED"].includes(event)){
            window.setTimeout(()=>{
              const button=document.getElementById("swiftTypingQaButton");
              if(!ctx.getUser?.()){if(button)button.hidden=true;return;}
              enableForAllowlistedAccount();
            },0);
          }
        });
      }else if(checks>=60)window.clearInterval(poll);
    },500);
    document.getElementById("quizRefresh")?.addEventListener("click",enableForAllowlistedAccount);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch,{once:true});
  else watch();
  window.SWIFT_U31_TYPING_QA={enabled:true,reset(){questions=[];checked.clear();index=0;}};
})();
