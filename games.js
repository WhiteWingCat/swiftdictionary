/* SwiftDictionary U3.3 — Games hub and EducationTile client runtime. */
(() => {
"use strict";
const page=document.getElementById("flashcardsPage"), app=document.getElementById("flashcardsApp");
if(!page||!app)return;
const $=(s,r=page)=>r.querySelector(s);
const state={view:"hub",overview:null,recent:[],recentPage:0,session:null,question:null,busy:false,hubRefreshing:false,notice:"",mode:"beginner",flashcardsExpanded:false,flashcardsModalOpen:false,introPlaying:false,renderedSessionId:null,boardEntrancePending:false,answerText:"",answerChoice:null,answerBoolean:null,review:null,feedback:null,pendingReplacementKeys:new Set(),focusQuestionOnRender:false,focusTarget:null,enteringGame:false};
let hubLoadSequence=0,preferenceRevision=0,activeDifficultyOverlay=null;
const activeUserId=()=>((typeof currentUser!=="undefined"?currentUser:window.currentUser)?.id)||null;
const educationtileReady=mode=>{const readiness=state.overview?.educationtile;if(readiness?.available!==true)return false;return mode==="endless"||readiness?.difficulty_ready?.[mode]===true;};
const esc=v=>String(v??"").replace(/\{\{\s*blank\s*\}\}/gi,"_______").replace(/＿/g,"_______").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const modeLabel=v=>({beginner:translationLanguage==="ja"?"初級":"Beginner",intermediate:translationLanguage==="ja"?"中級":"Intermediate",advanced:translationLanguage==="ja"?"上級":"Advanced",endless:translationLanguage==="ja"?"エンドレス":"Endless"}[v]||v);
const languageLabel=v=>({en:translationLanguage==="ja"?"英語":"English",zh:translationLanguage==="ja"?"簡体字中国語":"Simplified Chinese",ms:translationLanguage==="ja"?"マレー語":"Malay",ja:"日本語"}[v]||v||"—");
const formatRecentTimestamp=value=>{if(!value)return "Date unavailable";const date=new Date(value);return Number.isNaN(date.getTime())?String(value):new Intl.DateTimeFormat(translationLanguage==="ja"?"ja-JP":translationLanguage==="zh"?"zh-CN":translationLanguage==="ms"?"ms-MY":undefined,{dateStyle:"medium",timeStyle:"short"}).format(date);};
const call=async(name,args={})=>{const client=typeof supabaseClient!=="undefined"?supabaseClient:window.supabaseClient;if(!client)throw new Error("Please sign in to use Games.");const {data,error}=await client.rpc(name,args);if(error)throw error;return data;};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function focusDialog(overlay,onEscape){
 const dialog=overlay.querySelector('[role="dialog"]');
 if(!dialog)return;
 const focusable=()=>[...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
 const onKeydown=event=>{
  if(event.key==="Escape"&&onEscape){event.preventDefault();onEscape();return;}
  if(event.key!=="Tab")return;
  const nodes=focusable();if(!nodes.length){event.preventDefault();dialog.focus();return;}
  const first=nodes[0],last=nodes[nodes.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 };
 overlay.addEventListener("keydown",onKeydown);
 (focusable()[0]||dialog).focus({preventScroll:true});
}
function rawPromptText(q){return String(q.prompt||q.prompt_learning||q.prompt_translation||"").replace(/\{\{\s*blank\s*\}\}/gi,"_______");}
function questionPinyin(value){
 if(state.session?.learning_language_code!=="zh")return "";
 return String(window.SwiftDictionaryPinyin?.forText?.(String(value||""))||"").trim();
}
function questionPinyinMarkup(value){
 const pinyin=questionPinyin(value);
 return pinyin?'<p class="educationtile-pinyin" lang="zh-Latn"><strong>Pinyin:</strong> '+esc(pinyin)+'</p>':"";
}
function hasDistinctTranslation(q=null){
 const learning=state.session?.learning_language_code||q?.answer_language_code||"en";
 const selected=state.session?.translation_language_code||learning;
 return selected!==learning;
}
function questionTranslationMarkup(q){
 if(!hasDistinctTranslation(q))return "";
 const selected=state.session?.translation_language_code||state.session?.learning_language_code||"en";
 const translation=String(q.translation_prompt||q.prompt_translation||"").trim();
 return translation?'<p class="educationtile-translation"><strong>'+esc(selected==="ja"?"日本語訳：":languageLabel(selected)+" translation:")+'</strong> '+esc(translation)+'</p>':"";
}
function optionTranslationMarkup(option){
 if(!hasDistinctTranslation())return "";
 const translation=String(option.translation_text||"").trim();
 return translation?'<small class="educationtile-option-translation">'+esc(translation)+'</small>':"";
}
function lockDocumentScroll(){
 const body=document.body,root=document.documentElement,scrollX=window.scrollX||0,scrollY=window.scrollY||0;
 const previous={position:body.style.position,top:body.style.top,left:body.style.left,right:body.style.right,width:body.style.width,overflow:body.style.overflow,rootOverflow:root.style.overflow};
 body.style.position="fixed";body.style.top="-"+scrollY+"px";body.style.left="-"+scrollX+"px";body.style.right="0";body.style.width="100%";body.style.overflow="hidden";root.style.overflow="hidden";
 return ()=>{body.style.position=previous.position;body.style.top=previous.top;body.style.left=previous.left;body.style.right=previous.right;body.style.width=previous.width;body.style.overflow=previous.overflow;root.style.overflow=previous.rootOverflow;window.scrollTo(scrollX,scrollY);};
}
// Feedback remains visible for five seconds, followed by a 520ms exit. Keep the correct tile green for five full seconds after the board returns.
const ANSWER_REVEAL_MS=5000;
const QUESTION_EXIT_MS=520;
const REPLACEMENT_VISIBLE_MS=11520;
const styles=[
".games-session-loading{position:fixed;inset:0;z-index:10150;display:grid;place-items:center;padding:20px;background:#080d16c9;backdrop-filter:blur(9px)}.games-session-loading[hidden]{display:none!important}.games-session-loading-card{width:min(420px,100%);padding:28px;border:1px solid #ed9ad0;border-radius:20px;background:linear-gradient(145deg,#352044,#1d2038);color:#fbf7ff;text-align:center;box-shadow:0 24px 70px #0008}.games-session-loading-spinner{width:42px;height:42px;margin:0 auto 16px;border:4px solid #69466f;border-top-color:#f9a8d4;border-radius:50%;animation:games-loading-spin .8s linear infinite}@keyframes games-loading-spin{to{transform:rotate(360deg)}}.games-session-loading-card p{margin:8px 0 0;color:#ead7f0}.games-help-dialog{width:min(850px,100%)!important;max-height:calc(100dvh - 40px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;scrollbar-width:thin!important;scrollbar-color:#bd70b8 #211a30!important}.educationtile-overlay,.games-flashcards-dialog,.games-help-dialog,.flash-overlay-root .flash-modal-backdrop,.flash-overlay-root .flash-review-list,.flash-overlay-root #flashReviewDetail{scrollbar-width:thin;scrollbar-color:#bd70b8 #211a30}.educationtile-overlay::-webkit-scrollbar,.games-flashcards-dialog::-webkit-scrollbar,.games-help-dialog::-webkit-scrollbar,.flash-overlay-root .flash-modal-backdrop::-webkit-scrollbar,.flash-overlay-root .flash-review-list::-webkit-scrollbar,.flash-overlay-root #flashReviewDetail::-webkit-scrollbar{width:9px;height:9px}.educationtile-overlay::-webkit-scrollbar-track,.games-flashcards-dialog::-webkit-scrollbar-track,.games-help-dialog::-webkit-scrollbar-track,.flash-overlay-root .flash-modal-backdrop::-webkit-scrollbar-track,.flash-overlay-root .flash-review-list::-webkit-scrollbar-track,.flash-overlay-root #flashReviewDetail::-webkit-scrollbar-track{background:#211a30;border-radius:99px}.educationtile-overlay::-webkit-scrollbar-thumb,.games-flashcards-dialog::-webkit-scrollbar-thumb,.games-help-dialog::-webkit-scrollbar-thumb,.flash-overlay-root .flash-modal-backdrop::-webkit-scrollbar-thumb,.flash-overlay-root .flash-review-list::-webkit-scrollbar-thumb,.flash-overlay-root #flashReviewDetail::-webkit-scrollbar-thumb{background:linear-gradient(#d78ac7,#7652a7);border:2px solid #211a30;border-radius:99px}.flash-overlay-root .flash-review-modal #flashReviewDetail{display:block!important;visibility:visible!important;opacity:1!important;min-height:130px;max-height:36vh;overflow-y:auto!important;overscroll-behavior:contain!important}",

"#gamesHub{display:grid;gap:18px}#gamesHub[hidden]{display:none!important}#gamesFlashcardsMount[hidden]{display:none!important}#flashcardsApp[hidden]{display:none!important}",
".games-hero,.games-card,.games-recent{border:1px solid #74518c;border-radius:18px;background:radial-gradient(circle at 90% 0,rgba(244,114,182,.15),transparent 40%),linear-gradient(135deg,#30213d,#211e37 60%,#292047);box-shadow:0 12px 26px #0004}",
".games-hero{padding:24px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.games-hero h2{margin:0 0 6px;font-size:clamp(1.8rem,4vw,2.3rem);line-height:1.18;letter-spacing:-.025em}.games-hero p{margin:0;color:#b8c5d8;font-size:.96rem}",
".games-allowance{padding:10px 14px;border:1px solid #536987;border-radius:13px;background:#24344b;color:#e8f0ff;font-weight:750}.educationtile-preview-badge{padding:9px 11px;border:1px solid #b28b50;border-radius:10px;background:#49391f;color:#ffe0a6;font-size:.78rem;font-weight:850;letter-spacing:.04em}.educationtile-preview-question-id{margin:10px 0;color:#e7c58d;font-size:.78rem;overflow-wrap:anywhere}.educationtile-preview-question-id code{user-select:all;color:#ffe0a6}",
".games-activity-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}.games-card{padding:22px;display:grid;gap:14px;align-content:start}.games-card-heading{display:flex;align-items:center;gap:17px;min-width:0}.games-card-heading h3{margin:0;font-size:clamp(1.3rem,2vw,1.55rem);line-height:1.2;letter-spacing:-.015em}.games-card-heading .games-icon{flex:0 0 116px}.games-card p{margin:0;color:#b8c5d8;line-height:1.55;font-size:.96rem}.games-card button,.games-action{border:1px solid #6885ae;border-radius:12px;padding:11px 15px;background:#315783;color:white;font:inherit;font-weight:750;cursor:pointer}.games-card button:disabled{opacity:.55;cursor:not-allowed}.educationtile-difficulty{display:grid;gap:8px;margin:12px 0}.educationtile-difficulty-label{font-size:.84rem;color:#b8c5d8}.educationtile-mode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.educationtile-mode-option{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:58px;padding:10px 12px;border:1px solid #536987;border-radius:12px;background:#172335;color:#f4f7ff;cursor:pointer;text-align:left}.educationtile-mode-option[aria-pressed=true]{border-color:#8fb6ec;background:#315783;color:#fff}.educationtile-mode-option small{font-size:.75rem;opacity:.82}.educationtile-mode-option:focus-visible{outline:2px solid #b8d3ff;outline-offset:2px}",
".games-recent{padding:18px}.games-recent h3{margin:0 0 12px;font-size:1.35rem}.games-recent-list{display:grid;gap:9px}.games-recent-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 14px;border:1px solid hsl(var(--recent-hue),48%,calc(var(--recent-lightness) + 10%));border-radius:13px;background:linear-gradient(115deg,hsl(var(--recent-hue),54%,var(--recent-lightness)),hsl(calc(var(--recent-hue) - 16deg),48%,calc(var(--recent-lightness) - 8%)));box-shadow:0 6px 16px #09061155,inset 0 1px #ffffff12}.games-recent-row strong{color:#fff}.games-recent-row small{display:block;color:#f5e8f5;margin-top:4px;line-height:1.45}",
".educationtile-shell{display:grid;gap:16px;min-height:min(720px,calc(100dvh - 210px))}.educationtile-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.educationtile-toolbar button{border:1px solid #526783;border-radius:10px;padding:9px 13px;background:#24334a;color:#e9f1ff;font:inherit;cursor:pointer}.educationtile-status{color:#b8c5d8}",
".educationtile-layout{width:100%;max-width:1600px;display:grid;grid-template-columns:1fr;justify-items:center;gap:clamp(22px,3vw,48px);align-items:center;transition:grid-template-columns .55s cubic-bezier(.2,.8,.2,1),transform .55s cubic-bezier(.2,.8,.2,1)}#gamesHub.has-question .educationtile-layout{grid-template-columns:minmax(340px,460px) minmax(0,1fr);justify-items:stretch;gap:clamp(28px,4vw,72px)}#gamesHub.question-leaving .educationtile-layout{grid-template-columns:minmax(0,1fr) 0fr;gap:0}.educationtile-board-wrap{display:grid;place-items:center;min-height:360px;width:100%;overflow:visible}@keyframes educationtile-board-panel-enter{0%{opacity:0;transform:translateX(-42px) scale(.94);filter:blur(4px)}100%{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}@keyframes educationtile-board-panel-transition{0%{transform:translateX(14px) scale(.98)}100%{transform:translateX(0) scale(1)}}.educationtile-board-panel-entering{animation:educationtile-board-panel-enter .62s cubic-bezier(.16,1,.3,1) both}.educationtile-board-panel-transition{animation:educationtile-board-panel-transition .48s cubic-bezier(.16,1,.3,1) both}@media(max-width:760px){@keyframes educationtile-board-panel-enter{0%{opacity:0;transform:translateY(26px) scale(.94);filter:blur(4px)}100%{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}@keyframes educationtile-board-panel-transition{0%{transform:translateY(10px) scale(.98)}100%{transform:translateY(0) scale(1)}}}@media(prefers-reduced-motion:reduce){.educationtile-board-panel-entering,.educationtile-board-panel-transition{animation-duration:.18s!important}}@keyframes educationtile-tile-enter{0%{opacity:0;transform:translateX(30px) scale(.88)}72%{opacity:1;transform:translateX(-4px) scale(1.04)}100%{opacity:1;transform:translateX(0) scale(1)}}@keyframes educationtile-tile-exit{0%{opacity:1;transform:translateX(0) scale(1)}42%{opacity:.35;transform:translateX(-24px) scale(.94)}100%{opacity:1;transform:translateX(0) scale(1)}}@keyframes educationtile-tile-pop{0%{transform:scale(.88)}48%{transform:scale(1.13)}78%{transform:scale(.96)}100%{transform:scale(1)}}@keyframes educationtile-tile-shake{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-6px) rotate(-1.5deg)}40%{transform:translateX(6px) rotate(1.5deg)}60%{transform:translateX(-5px) rotate(-1deg)}80%{transform:translateX(5px) rotate(1deg)}}@keyframes educationtile-tile-replacement-pop{0%{opacity:.35;transform:scale(.68) rotate(-5deg)}58%{opacity:1;transform:scale(1.13) rotate(2deg)}82%{transform:scale(.96) rotate(-.5deg)}100%{opacity:1;transform:scale(1) rotate(0)}}.educationtile-tile-entering{animation:educationtile-tile-enter .58s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--tile-motion-delay,0ms)}.educationtile-tile-exiting{animation:educationtile-tile-exit .48s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--tile-motion-delay,0ms)}.educationtile-tile-pop{animation:educationtile-tile-pop .52s cubic-bezier(.2,.9,.25,1.2) both}.educationtile-tile-shake{animation:educationtile-tile-shake .5s ease-in-out both}.educationtile-tile-replacement-pop{animation:educationtile-tile-replacement-pop .58s cubic-bezier(.2,.9,.25,1.2) both}@media(max-width:760px){@keyframes educationtile-tile-enter{0%{opacity:0;transform:translateY(24px) scale(.88)}72%{opacity:1;transform:translateY(-4px) scale(1.04)}100%{opacity:1;transform:translateY(0) scale(1)}}@keyframes educationtile-tile-exit{0%{opacity:1;transform:translateY(0) scale(1)}42%{opacity:.35;transform:translateY(-20px) scale(.94)}100%{opacity:1;transform:translateY(0) scale(1)}}}@media(prefers-reduced-motion:reduce){.educationtile-tile-entering,.educationtile-tile-exiting,.educationtile-tile-pop,.educationtile-tile-shake,.educationtile-tile-replacement-pop{animation-duration:.18s!important;animation-delay:0ms!important}}.educationtile-board-frame{width:min(100%,460px);padding:12px;border:1px solid transparent;border-radius:25px;background:linear-gradient(135deg,#f9a8d4 0%,#c084fc 52%,#8b5cf6 100%) border-box;box-shadow:0 18px 42px #7c3aed38,0 7px 0 #5b21b6;transition:transform .55s cubic-bezier(.2,.8,.2,1),box-shadow .3s ease}.educationtile-board{display:grid;grid-template-columns:repeat(3,minmax(76px,1fr));gap:10px;width:100%;max-width:420px;aspect-ratio:1;padding:10px;margin-inline:auto;border-radius:17px;background:linear-gradient(145deg,#211a36,#151b2c);box-shadow:inset 0 1px #ffffff20}.educationtile-board-frame:hover{box-shadow:0 22px 48px #7c3aed4a,0 7px 0 #5b21b6}",
".educationtile-tile{position:relative;display:grid;place-items:center;min-width:0;border:1px solid #e9a8ed;border-radius:15px;background:linear-gradient(145deg,#a855a8 0%,#7046a8 55%,#51418d 100%);color:#fff;font-size:clamp(1.4rem,4vw,2.2rem);font-weight:850;box-shadow:0 6px 0 #38245e,0 12px 20px #0004;cursor:pointer;transition:transform .2s cubic-bezier(.2,.8,.2,1),filter .2s,box-shadow .2s,border-color .2s}.educationtile-tile:hover:not(:disabled){transform:translateY(-4px) scale(1.025);filter:brightness(1.16);box-shadow:0 10px 0 #38245e,0 18px 25px #0005}.educationtile-tile:active:not(:disabled){transform:translateY(1px) scale(.98);box-shadow:0 3px 0 #38245e,0 7px 12px #0004}.educationtile-tile:focus-visible{outline:3px solid #fbcfe8;outline-offset:3px}.educationtile-tile:disabled{cursor:default;opacity:.96}.educationtile-tile[data-state=correct_waiting_replacement]{background:linear-gradient(145deg,#35a879,#176747);border-color:#8bf0bb;box-shadow:0 6px 0 #10452f,0 12px 20px #0004;}.educationtile-tile[data-state=incorrect_locked]{background:linear-gradient(145deg,#d84e72,#812d59);border-color:#ff9db4;box-shadow:0 6px 0 #511d3b,0 12px 20px #0004;}",
".educationtile-question{min-width:0;max-height:none;overflow:visible;padding:clamp(22px,3vw,38px);border:1px solid #d7a1f0;border-radius:24px;background:radial-gradient(circle at 95% 0,#f0abfc26,transparent 36%),linear-gradient(135deg,#352044 0%,#292043 48%,#1e2038 100%);box-shadow:0 22px 52px #7c3aed38,inset 0 1px #ffffff1c;animation:educationtile-in .62s cubic-bezier(.16,1,.3,1) both}.educationtile-question h3{margin:0 0 10px}.educationtile-prompt{font-size:clamp(1.1rem,1.5vw,1.35rem);line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}.educationtile-hint{margin-top:12px;padding:12px 15px;border:1px solid #b98bdc66;border-radius:13px;background:linear-gradient(110deg,#c084fc20,#f472b620);color:#eadcf8;overflow-wrap:anywhere}.educationtile-answer{display:grid;gap:11px;margin-top:22px}.educationtile-answer button,.educationtile-answer input{width:100%;min-width:0;border:1px solid #9d79c8;border-radius:13px;padding:14px 16px;background:linear-gradient(110deg,#382c51,#302744);color:#fbf7ff;font:inherit;text-align:left;overflow-wrap:anywhere;transition:transform .18s,border-color .18s,background .18s,box-shadow .18s}.educationtile-answer button:hover{transform:translateY(-2px);border-color:#f0abfc;background:linear-gradient(110deg,#594070,#47325d);box-shadow:0 7px 18px #0003}.educationtile-answer button:active{transform:scale(.99)}.educationtile-answer button[aria-pressed=true],.educationtile-answer .educationtile-choice.is-selected{border-color:#f9a8d4;background:linear-gradient(110deg,#8b477f,#5b3b88);color:#fff;box-shadow:0 0 0 3px #f9a8d438,0 7px 18px #0004}.educationtile-question .games-action{margin-top:5px;background:linear-gradient(110deg,#c02680,#7c3aed);border-color:#e9a8ed;box-shadow:0 5px 0 #4c1d75,0 10px 20px #0004}.educationtile-answer button:disabled{opacity:1!important}.educationtile-answer button:disabled:not([aria-pressed=true]){appearance:none;-webkit-appearance:none;opacity:1!important;color:#fff;-webkit-text-fill-color:#fff;background:linear-gradient(110deg,#382c51,#302744);border-color:#9d79c8;cursor:default}",
".educationtile-feedback{margin-top:18px;padding:17px 19px;border-radius:16px;font-weight:800;animation:educationtile-feedback-in .42s cubic-bezier(.2,.9,.25,1.2) both}.educationtile-feedback.correct{background:linear-gradient(125deg,#174c3c,#176449);color:#b8f7d3;border:1px solid #58c994;box-shadow:0 8px 24px #0f9f6a24;animation:educationtile-bounce .48s ease}.educationtile-feedback.incorrect{background:linear-gradient(125deg,#5b263e,#48243b);color:#ffd0dd;border:1px solid #ec7fa5;box-shadow:0 8px 24px #d9467a24;animation:educationtile-shake .42s ease}.educationtile-feedback strong{display:block;font-size:1.22rem;margin-bottom:5px}.educationtile-feedback p{margin:8px 0 0;font-weight:500;line-height:1.6;color:inherit}.educationtile-overlay{position:fixed;inset:0;z-index:10090;display:grid;place-items:center;padding:20px;background:#080d16c9;backdrop-filter:blur(9px)}.educationtile-dialog{width:min(480px,100%);padding:25px;border:1px solid #c084fc;border-radius:24px;background:radial-gradient(circle at 95% 0,#e879f926,transparent 38%),linear-gradient(145deg,#352044,#1d2038);color:#fbf7ff;box-shadow:0 25px 70px #7c3aed55,inset 0 1px #ffffff20}.educationtile-dialog h2{margin-top:0}.educationtile-dialog p{color:#e4d4f5;line-height:1.6}",
"@keyframes educationtile-board-enter{from{opacity:0;transform:translateY(22px) scale(.94);filter:blur(5px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}@keyframes educationtile-result-enter{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes educationtile-gameover-backdrop-in{from{opacity:0}to{opacity:1}}@keyframes educationtile-gameover-pop{0%{opacity:0;transform:scale(.45) translateY(25px)}65%{opacity:1;transform:scale(1.12) translateY(-4px)}100%{opacity:1;transform:scale(1) translateY(0)}}@keyframes educationtile-in{from{opacity:0;transform:translateX(-90px) scale(.97);filter:blur(5px)}to{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}@keyframes educationtile-in-mobile{from{opacity:0;transform:translateY(-38px);filter:blur(4px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}@keyframes educationtile-out{to{opacity:0;transform:translateX(-90px) scale(.98);filter:blur(4px)}}@keyframes educationtile-out-mobile{to{opacity:0;transform:translateY(-35px);filter:blur(4px)}}@keyframes educationtile-bounce{0%,100%{transform:scale(1)}45%{transform:scale(1.035)}}@keyframes educationtile-shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}@keyframes educationtile-tile-correct{50%{transform:scale(1.06);filter:brightness(1.2)}}@keyframes educationtile-tile-wrong{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}@keyframes educationtile-feedback-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}.educationtile-question .educationtile-feedback{animation-fill-mode:both}.educationtile-gameover-backdrop{position:fixed;inset:0;z-index:11000;display:grid;place-items:center;background:#05091077;backdrop-filter:blur(9px) brightness(.55);animation:educationtile-gameover-backdrop-in .25s ease-out}.educationtile-gameover-text{font-size:clamp(2.8rem,9vw,6rem);font-weight:950;letter-spacing:.04em;color:#fff;text-align:center;text-shadow:0 6px 0 #70275a,0 12px 34px #000b;animation:educationtile-gameover-pop .6s cubic-bezier(.2,.9,.25,1.2) both}.educationtile-gameover-text small{display:block;margin-top:18px;font-size:clamp(.9rem,2.4vw,1.25rem);font-weight:800;letter-spacing:.12em;text-transform:uppercase;text-shadow:0 2px 12px #0009;color:#f5d0fe}.educationtile-result-dialog{width:min(900px,100%);max-height:calc(100dvh - 32px);overflow:auto;padding:clamp(22px,3vw,36px)}.educationtile-result-hero{display:grid;justify-items:center;gap:6px;margin:20px auto 24px;padding:24px;width:min(300px,100%);border:1px solid #d8a4f2;border-radius:22px;background:linear-gradient(145deg,#9d4edd,#6d3bb8 58%,#4c348d);box-shadow:0 12px 28px #7c3aed55,inset 0 1px #ffffff30}.educationtile-result-hero strong{font-size:clamp(3rem,8vw,4.5rem);line-height:1;font-weight:950;color:#fff}.educationtile-result-hero span{color:#fce7ff;font-weight:850;letter-spacing:.08em;text-transform:uppercase}.educationtile-result-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 22px}.educationtile-result-stat{display:grid;align-content:center;gap:7px;min-height:105px;padding:16px;text-align:center;border:1px solid #a77acb;border-radius:17px;background:linear-gradient(145deg,#3e2b57,#29213e);box-shadow:inset 0 1px #ffffff13}.educationtile-result-stat strong{font-size:clamp(1.7rem,4vw,2.2rem);color:#fff}.educationtile-result-stat span{color:#e9d5fa;font-size:.92rem;font-weight:700}.educationtile-result-breakdown{display:grid;gap:9px;margin:18px 0}.educationtile-result-item{padding:13px 15px;border:1px solid #79569b;border-radius:14px;background:#211b31}.educationtile-result-item strong{display:block;color:#fff}.educationtile-result-item p{margin:6px 0 0;color:#e6d6f3}.educationtile-result-dialog .games-action{display:block;margin:20px auto 0;min-width:190px;background:linear-gradient(110deg,#c02680,#7c3aed);border-color:#e9a8ed;box-shadow:0 5px 0 #4c1d75,0 10px 20px #0004}@media(max-width:760px){.wrap.educationtile-wide-wrap{width:calc(100% - 28px);max-width:none}.educationtile-shell{position:static;left:auto;transform:none;width:100%}.educationtile-board-frame{width:min(100%,380px);padding:9px}.educationtile-board{max-width:360px;gap:8px;padding:8px}.educationtile-board-wrap{min-height:0}#gamesHub.has-question .educationtile-layout{grid-template-columns:minmax(0,1fr);transform:translateY(-5px);gap:10px}#gamesHub.has-question .educationtile-board-frame{transform:translateY(-5px)}#gamesHub.has-question .educationtile-question{animation:educationtile-in-mobile .55s cubic-bezier(.16,1,.3,1) both}#gamesHub.question-leaving .educationtile-layout{grid-template-columns:minmax(0,1fr);transform:none;gap:10px}#gamesHub.question-leaving .educationtile-board-frame{transform:none}#gamesHub.question-leaving .educationtile-question{animation:educationtile-out-mobile .5s ease both}.educationtile-question{max-height:48dvh}.educationtile-result-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:761px){.wrap.educationtile-wide-wrap{width:min(1600px,calc(100% - 64px));max-width:1600px}.educationtile-shell{position:static;left:auto;transform:none;width:100%;max-width:1600px}.educationtile-layout{margin-inline:auto}#gamesHub.question-leaving .educationtile-question{opacity:0;transform:translateX(-90px) scale(.98);padding:0;border-width:0;max-height:0;overflow:hidden;box-shadow:none;animation:educationtile-out .5s ease both}.educationtile-board-frame{margin-inline:auto}}@media(prefers-reduced-motion:reduce){.educationtile-layout,.educationtile-board-frame,.educationtile-tile,.educationtile-question,.educationtile-feedback,.educationtile-gameover-text,.educationtile-gameover-backdrop{animation-duration:.18s!important;transition-duration:.18s!important}.educationtile-tile:hover:not(:disabled){transform:none}}",
".wrap.educationtile-wide-wrap #gamesHub.educationtile-active{width:100%;max-width:none}#gamesHub.educationtile-active .educationtile-shell{margin-block:8px}#gamesHub .educationtile-toolbar button{transition:transform .18s,filter .18s,background .18s}#gamesHub .educationtile-toolbar button:hover{transform:translateY(-2px);filter:brightness(1.15);background:linear-gradient(110deg,#5a3977,#49316d)}#gamesHub .educationtile-question .eyebrow{color:#f0abfc;letter-spacing:.14em;font-weight:850}#gamesHub .educationtile-board-frame{isolation:isolate}#gamesHub.educationtile-entering .educationtile-board-frame{animation:educationtile-board-enter .62s cubic-bezier(.16,1,.3,1) both}.educationtile-result-dialog{animation:educationtile-result-enter .45s cubic-bezier(.16,1,.3,1) both}",

".games-activity-grid{display:flex;align-items:stretch;gap:18px;flex-wrap:wrap}.games-card{flex:1 1 390px;min-width:min(100%,320px)}.games-card button:not(.educationtile-tile),.games-action,.educationtile-toolbar button,.educationtile-dialog button{border:1px solid #ed9ad0;background:#2b1738;color:#fff;box-shadow:0 5px 0 #140b1b,0 10px 18px #0007;transition:transform .2s ease,background .2s ease,box-shadow .2s ease,border-color .2s ease}.games-card button:not(.educationtile-tile):hover:not(:disabled),.games-action:hover:not(:disabled),.educationtile-toolbar button:hover:not(:disabled),.educationtile-dialog button:hover:not(:disabled){background:#40204f;transform:translateY(-2px);box-shadow:0 7px 0 #140b1b,0 14px 22px #0008;border-color:#ffc0e5}.games-card button:not(.educationtile-tile):active,.games-action:active,.educationtile-toolbar button:active,.educationtile-dialog button:active{transform:translateY(2px);box-shadow:0 2px 0 #140b1b,0 5px 10px #0006}.games-card button:disabled,.educationtile-dialog button:disabled{opacity:.5;cursor:not-allowed}#gamesHub .educationtile-answer button{border:1px solid #ed9ad0;background:#2b1738;color:#fff;box-shadow:0 5px 0 #140b1b,0 10px 18px #0007}#gamesHub .educationtile-answer button:hover{background:#40204f;border-color:#ffc0e5;box-shadow:0 7px 0 #140b1b,0 14px 22px #0008}#gamesHub .educationtile-answer button:active{transform:translateY(2px);box-shadow:0 2px 0 #140b1b,0 5px 10px #0006}.educationtile-tile{background:#2b1738;border:1px solid #ed9ad0;color:#fff;box-shadow:0 6px 0 #140b1b,0 12px 20px #0007}.educationtile-tile:hover:not(:disabled){background:#40204f;border-color:#ffc0e5;box-shadow:0 9px 0 #140b1b,0 16px 24px #0008}.educationtile-mode-option{background:#2b1738;border:1px solid #ed9ad0;color:#fff;box-shadow:0 4px 0 #140b1b,0 8px 14px #0006}.educationtile-mode-option[aria-pressed=true]{background:#472253;border-color:#ffc0e5;color:#fff;box-shadow:0 0 0 2px #ed9ad044,0 5px 0 #140b1b}.educationtile-difficulty{margin:0}.educationtile-question{width:100%;height:clamp(460px,58vh,620px);min-height:460px;max-height:620px;box-sizing:border-box;display:flex;flex-direction:column}.educationtile-question .educationtile-answer{margin-top:auto}.educationtile-feedback-answer{margin-top:14px;padding:14px 16px;border:1px solid #f0a6d7;border-radius:14px;background:#24152f;box-shadow:inset 0 1px #ffffff12}.educationtile-feedback-answer strong{display:block;color:#ffd7f0;margin-bottom:5px}.educationtile-feedback-answer p{margin:0;color:#fff;font-size:1.05rem;line-height:1.55;overflow-wrap:anywhere}.educationtile-layout{display:grid;grid-template-columns:1fr;justify-items:center;gap:clamp(22px,3vw,48px);align-items:center;transition:grid-template-columns .55s cubic-bezier(.2,.8,.2,1)}.educationtile-board-wrap{min-height:0}.educationtile-board-frame{flex:0 0 min(38%,460px)}#gamesHub.has-question .educationtile-layout{display:grid;grid-template-columns:minmax(340px,460px) minmax(0,1fr);justify-items:stretch;gap:clamp(28px,4vw,72px)}#gamesHub.has-question .educationtile-question{flex:1 1 0;min-width:0;animation:educationtile-in .62s cubic-bezier(.16,1,.3,1) both}#gamesHub.question-leaving .educationtile-board-frame{animation:educationtile-board-return .52s cubic-bezier(.16,1,.3,1) both}#gamesHub.question-leaving .educationtile-layout{display:grid;grid-template-columns:minmax(0,1fr) 0fr;gap:0}#gamesHub.question-leaving .educationtile-question{animation:educationtile-out .5s ease both}@keyframes educationtile-board-shift{from{transform:translateX(0) scale(1)}to{transform:translateX(-10px) scale(.985)}}@keyframes educationtile-board-return{from{transform:translateX(-10px) scale(.985)}to{transform:translateX(0) scale(1)}}.educationtile-gameover-text{will-change:transform,opacity}.educationtile-dialog button{color:#fff}.educationtile-result-dialog .games-action{background:#2b1738;border-color:#ed9ad0;box-shadow:0 5px 0 #140b1b,0 10px 18px #0007}@media(max-width:760px){.educationtile-layout,#gamesHub.has-question .educationtile-layout{display:flex;flex-direction:column;gap:14px}.educationtile-board-frame{flex:0 0 auto;width:min(100%,380px)}#gamesHub.has-question .educationtile-board-frame{animation:educationtile-board-mobile-shift .55s ease both}#gamesHub.has-question .educationtile-question{width:100%;height:auto;min-height:340px;max-height:none;animation:educationtile-in-mobile .55s cubic-bezier(.16,1,.3,1) both}#gamesHub.question-leaving .educationtile-board-frame{animation:educationtile-board-mobile-return .5s ease both}.educationtile-question{min-height:340px;height:clamp(340px,48vh,480px);max-height:480px}}@keyframes educationtile-board-mobile-shift{from{transform:translateY(0)}to{transform:translateY(-8px)}}@keyframes educationtile-board-mobile-return{from{transform:translateY(-8px)}to{transform:translateY(0)}}@media(prefers-reduced-motion:reduce){#gamesHub.has-question .educationtile-board-frame,#gamesHub.question-leaving .educationtile-board-frame{animation-duration:.18s!important}}"
].join("");
if(!document.getElementById("u33-games-styles-p35")){const st=document.createElement("style");st.id="u33-games-styles-p35";st.textContent=styles+`.games-activity-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;align-items:stretch;gap:18px}.games-card{min-width:0!important;width:auto!important;flex:none!important}
.games-icon{width:92px;height:78px;display:grid;place-items:center;border:1px solid #c084fc;border-radius:20px;background:radial-gradient(circle at 25% 15%,#f9a8d455,transparent 48%),linear-gradient(145deg,#39234e,#21182f);box-shadow:0 7px 0 #140b1b,0 14px 22px #0006}.games-icon svg{width:104px;height:84px;overflow:visible;filter:drop-shadow(0 6px 10px #0009);transition:transform .32s cubic-bezier(.2,.8,.2,1),filter .32s ease}.games-card:hover .games-icon-flashcards svg{transform:translateY(-5px) rotate(-4deg) scale(1.06);filter:drop-shadow(0 10px 13px #f472b655)}.games-card:hover .games-icon-educationtile svg{transform:translateY(-5px) rotate(3deg) scale(1.06);filter:drop-shadow(0 10px 13px #a855f766)}
#gamesHub.question-leaving .educationtile-layout{grid-template-columns:minmax(340px,460px) minmax(0,1fr)!important;gap:clamp(28px,4vw,72px)!important}
#gamesHub.has-question .educationtile-question-enter{animation:educationtile-question-fade-in .58s cubic-bezier(.16,1,.3,1) both!important}#gamesHub.has-question .educationtile-question-stable{animation:none!important}
#gamesHub.question-leaving .educationtile-question-exit{animation:educationtile-question-fade-out .48s cubic-bezier(.4,0,.8,.4) both!important;max-height:620px!important;overflow:auto!important;padding:clamp(22px,3vw,38px)!important;border-width:1px!important}
.educationtile-board-slide-left{animation:educationtile-board-slide-left .62s cubic-bezier(.16,1,.3,1) both}.educationtile-board-slide-right{animation:educationtile-board-slide-right .58s cubic-bezier(.16,1,.3,1) both}.educationtile-board-slide-right .educationtile-tile-motion{animation-direction:reverse}.educationtile-tile-motion{animation:educationtile-tile-slide .56s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--tile-index)*42ms)}
@keyframes educationtile-board-slide-left{from{opacity:1;transform:translateX(72px)}to{opacity:1;transform:translateX(0)}}@keyframes educationtile-board-slide-right{from{opacity:1;transform:translateX(-64px)}to{opacity:1;transform:translateX(0)}}
@keyframes educationtile-tile-slide{from{opacity:0;transform:translateX(42px) scale(.82) rotate(2deg);filter:blur(3px)}to{opacity:1;transform:translateX(0) scale(1) rotate(0);filter:blur(0)}}
@keyframes educationtile-question-fade-in{from{opacity:0;transform:translateX(48px) scale(.985);filter:blur(5px)}to{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}@keyframes educationtile-question-fade-out{to{opacity:0;transform:translateX(36px) scale(.985);filter:blur(5px)}}
.educationtile-announcement-backdrop{position:fixed;inset:0;z-index:11000;display:grid;place-items:center;background:#05091077;backdrop-filter:blur(9px) brightness(.55);animation:flashTimeBackdrop .25s ease-out both}.educationtile-announcement-backdrop.is-leaving{animation:educationtile-announcement-bg-out .26s ease-in both}
.educationtile-announcement-text{font-size:clamp(2.8rem,9vw,6rem);font-weight:950;letter-spacing:.04em;color:#fff;text-align:center;text-shadow:0 6px 0 #8b1f1f,0 12px 34px #000b;will-change:transform,opacity}.educationtile-announcement-text.is-entering{animation:flashTimeUp .6s cubic-bezier(.2,.9,.25,1.2) both}.educationtile-announcement-text.is-leaving{animation:educationtile-announcement-text-out .23s ease-in both}.educationtile-announcement-text small{display:block;margin-top:18px;font-size:clamp(.9rem,2.4vw,1.25rem);font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#f5d0fe}
@keyframes educationtile-announcement-bg-out{to{opacity:0}}@keyframes educationtile-announcement-text-out{to{opacity:0;transform:scale(.72) translateY(-16px);filter:blur(5px)}}
.educationtile-review-dialog{width:min(1320px,calc(100vw - 32px))!important;max-width:none!important;max-height:calc(100dvh - 32px)!important;overflow:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable}
.educationtile-question{height:clamp(460px,58vh,620px)!important;min-height:460px!important;max-height:620px!important;overflow:auto}.educationtile-missing-letters{display:flex;align-items:center;justify-content:center;gap:9px;flex-wrap:wrap;min-height:72px;padding:12px;border:1px solid #b98bdc66;border-radius:14px;background:linear-gradient(110deg,#c084fc20,#f472b620)}.educationtile-known-letter{min-width:30px;text-align:center;color:#fff;font-size:clamp(1.6rem,3vw,2.2rem);font-weight:850}.educationtile-missing-letter{width:clamp(42px,5vw,58px);height:58px;box-sizing:border-box;border:1px solid #f0abfc;border-bottom:4px solid #f0abfc;border-radius:10px;background:#21172f;color:#fff;text-align:center;font-size:1.7rem;font-weight:850;text-transform:lowercase;outline-offset:3px}.educationtile-missing-letter:focus{outline:3px solid #fbcfe8}
@media(max-width:760px){.games-activity-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px}.games-card{padding:12px;min-width:0;flex:initial}.games-icon{width:76px;height:68px}#gamesHub.has-question .educationtile-question{width:100%;height:clamp(420px,55vh,560px)!important;min-height:420px!important;max-height:560px!important}#gamesHub.has-question .educationtile-layout,#gamesHub.question-leaving .educationtile-layout{display:flex;flex-direction:column;gap:14px}
#gamesHub.has-question .educationtile-question-enter{width:100%;height:clamp(420px,55vh,560px)!important;min-height:420px!important;max-height:560px!important;animation:educationtile-question-fade-in .52s ease both!important}#gamesHub.has-question .educationtile-question-stable{animation:none!important}#gamesHub.question-leaving .educationtile-question-exit{height:clamp(420px,55vh,560px)!important;min-height:420px!important;max-height:560px!important;animation:educationtile-question-fade-out .42s ease both!important}
#gamesHub.has-question .educationtile-board-frame{animation:educationtile-board-mobile-up .55s cubic-bezier(.16,1,.3,1) both}#gamesHub.question-leaving .educationtile-board-frame{animation:educationtile-board-mobile-down .5s cubic-bezier(.16,1,.3,1) both}.educationtile-tile-motion{animation:educationtile-tile-mobile-slide .5s ease both;animation-delay:calc(var(--tile-index)*35ms)}
@keyframes educationtile-board-mobile-up{from{opacity:.7;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}@keyframes educationtile-board-mobile-down{from{opacity:1;transform:translateY(-22px)}to{opacity:1;transform:translateY(0)}}@keyframes educationtile-tile-mobile-slide{from{opacity:0;transform:translateY(22px) scale(.88)}to{opacity:1;transform:translateY(0) scale(1)}}}
@media(prefers-reduced-motion:reduce){.educationtile-announcement-backdrop,.educationtile-announcement-text,.educationtile-board-slide-left,.educationtile-board-slide-right,.educationtile-tile-motion,#gamesHub.has-question .educationtile-question,#gamesHub.question-leaving .educationtile-question{animation-duration:.18s!important;animation-delay:0ms!important}.games-activity-grid,.educationtile-layout{transition:none!important}}`;st.textContent += ".games-card button.educationtile-tile:disabled{opacity:.96!important}.games-activity-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:18px!important}.games-card{width:100%!important;min-width:0!important}.games-recent{order:3}.games-allowance{border:1px solid #ed9ad0!important;background:linear-gradient(125deg,#32123f,#1d1734)!important;color:#fff!important;box-shadow:0 5px 0 #4c1d75,0 9px 18px #0005!important}.games-recent-row{border:1px solid #f0a4d2!important;background:linear-gradient(110deg,hsl(var(--recent-hue) 52% var(--recent-lightness)),#27123f 100%)!important;color:#fff!important;box-shadow:0 5px 0 #1a102b,0 9px 18px #0004}.games-recent-row small{color:#fce7f3!important}.games-recent-row .games-action{background:#241332!important;border-color:#f4a6d5!important}.games-icon-button{appearance:none;border:0!important;background:transparent!important;padding:0!important;margin:0!important;cursor:pointer!important;border-radius:18px!important}.games-icon-button:focus-visible{outline:3px solid #fbcfe8;outline-offset:5px}.games-icon-button:hover{transform:translateY(-5px) scale(1.07)!important}.educationtile-options-compact{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}.educationtile-options-compact>[data-option]{min-height:74px;text-align:center!important;display:grid;place-items:center}.educationtile-options-compact [data-submit]{grid-column:1/-1}.educationtile-input-hint{margin:0;color:#e9d5ff;font-size:.86rem}.educationtile-difficulty-dialog{width:min(700px,100%)!important;padding:clamp(30px,5vw,52px)!important;text-align:center!important}.educationtile-difficulty-dialog h2,.educationtile-difficulty-dialog>p{text-align:center!important}.educationtile-difficulty-description{margin:0 auto 30px!important;max-width:460px}.educationtile-difficulty-carousel{display:grid;grid-template-columns:64px minmax(0,1fr) 64px;align-items:center;gap:18px;margin:22px auto 0;max-width:560px}.educationtile-difficulty-arrow{width:60px;height:60px;border:1px solid #ed9ad0;border-radius:18px;background:linear-gradient(145deg,#3a1b4c,#21152f);color:#fff;font-size:2rem;font-weight:800;cursor:pointer;box-shadow:0 5px 0 #4c1d75}.educationtile-difficulty-arrow:disabled{opacity:.35;cursor:not-allowed}.educationtile-difficulty-choice{min-height:190px;padding:24px;border:1px solid #f0a4d2;border-radius:22px;background:linear-gradient(135deg,#4b245d,#2a1b43 65%,#20152f);color:#fff;display:grid;align-content:center;justify-items:center;gap:12px;cursor:pointer;box-shadow:0 8px 0 #4c1d75,0 18px 30px #0005;transition:transform .2s,filter .2s}.educationtile-difficulty-choice:hover:not(:disabled){transform:translateY(-4px);filter:brightness(1.15)}.educationtile-difficulty-choice strong{font-size:clamp(1.8rem,4vw,2.5rem)}.educationtile-difficulty-choice small{font-size:1rem;color:#fbcfe8}.educationtile-difficulty-choice span{font-size:.9rem;color:#e9d5ff}.educationtile-difficulty-choice:disabled{opacity:.55;cursor:not-allowed}.educationtile-difficulty-cancel{display:block;margin:34px auto 0!important;min-width:180px}.games-help-dialog{text-align:center;max-width:650px!important}.games-help-dialog h2{text-align:center}.games-help-dialog ul{text-align:left;line-height:1.8;padding-left:24px}.games-help-dialog .games-action{display:block;min-width:160px;margin:28px auto 0}.games-flashcards-overlay{position:fixed;inset:0;z-index:10080;isolation:isolate;display:grid;place-items:center;padding:18px;pointer-events:none}.games-flashcards-backdrop{position:absolute;inset:0;z-index:0;background:#080d16d9;backdrop-filter:blur(10px);pointer-events:auto}.games-flashcards-dialog{position:relative;z-index:1;pointer-events:auto;width:min(1040px,100%);max-height:calc(100dvh - 36px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#bd70b8 #211a30;padding:clamp(18px,3vw,30px);border:1px solid #ed9ad0;border-radius:24px;background:transparent;box-shadow:none;color:#fbf7ff}.games-flashcards-close{position:sticky;top:0;float:right;width:42px;height:42px;border:1px solid #ed9ad0;border-radius:12px;background:#291638;color:#fff;font-size:1.7rem;cursor:pointer;z-index:2}.games-flashcards-dialog-content{clear:both}.games-flashcards-dialog .flash-banner{display:none!important}.games-flashcards-dialog .flash-banner h2{display:block!important;color:#fff!important;font-size:clamp(1.8rem,4vw,2.3rem)!important}.games-flashcards-dialog .flash-banner p{display:block!important;color:#ead7f0!important;font-size:.96rem!important;line-height:1.55!important}.games-flashcards-dialog .flash-recall-heading>div:first-child{display:none!important}.games-flashcards-dialog .flash-section{border:0!important;border-radius:0!important;background:transparent!important;color:#fff!important;box-shadow:none!important;padding:0!important}.games-flashcards-dialog .flash-recall-heading{display:flex!important;justify-content:space-between!important;align-items:center!important}.games-flashcards-dialog .flash-mode,.games-flashcards-dialog .flash-duration-pill,.games-flashcards-dialog .flash-primary,.games-flashcards-dialog .flash-secondary{border:1px solid #ed9ad0!important;background:linear-gradient(145deg,#3c204f,#241832)!important;color:#fff!important;box-shadow:0 5px 0 #4c1d75,0 10px 18px #0004!important}.games-flashcards-dialog .flash-mode[aria-pressed=true],.games-flashcards-dialog .flash-duration-pill[aria-pressed=true]{background:linear-gradient(110deg,#7d286d,#48245f)!important;border-color:#ffc2e5!important}.games-flashcards-dialog .flash-mode small{color:#f5d0fe!important}.games-flashcards-dialog .flash-duration-label{color:#f5d0fe!important}.games-flashcards-dialog .flash-mode-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.games-flashcards-dialog .flash-modal,.games-flashcards-dialog .flash-overlay{border-color:#ed9ad0!important;background:linear-gradient(145deg,#352044,#1d2038)!important;color:#fff!important}.games-flashcards-active .flash-overlay-root .flash-modal-backdrop{z-index:10100!important;background:#080512d9!important;backdrop-filter:blur(10px)}.games-flashcards-active .flash-overlay-root .flash-modal{border:1px solid #ed9ad0!important;background:linear-gradient(145deg,#39234e,#1d1734)!important;color:#fff!important;box-shadow:0 24px 70px #7c3aed66!important}.games-flashcards-active .flash-overlay-root .flash-modal h2,.games-flashcards-active .flash-overlay-root .flash-modal h3,.games-flashcards-active .flash-overlay-root .flash-modal label,.games-flashcards-active .flash-overlay-root .flash-modal p{color:#f5e7ff!important}.games-flashcards-active .flash-overlay-root .flash-modal button,.games-flashcards-active .flash-overlay-root .flash-review-tab,.games-flashcards-active .flash-overlay-root .flash-review-list button,.games-flashcards-active .flash-overlay-root .flash-history-pagination button{border:1px solid #ed9ad0!important;background:linear-gradient(145deg,#3c204f,#241832)!important;color:#fff!important;box-shadow:0 4px 0 #4c1d75,0 8px 16px #0005!important}.games-flashcards-active .flash-overlay-root .flash-modal button:hover,.games-flashcards-active .flash-overlay-root .flash-review-tab[aria-selected=true]{background:linear-gradient(110deg,#7d286d,#48245f)!important;border-color:#ffc2e5!important}.games-flashcards-active .flash-overlay-root .flash-modal select,.games-flashcards-active .flash-overlay-root .flash-modal input{border:1px solid #ed9ad0!important;background:#21152f!important;color:#fff!important}.games-flashcards-active .flash-overlay-root .flash-review-card{border:1px solid #a86bc1!important;background:linear-gradient(145deg,#30203f,#21182f)!important;color:#fff!important}@media(max-width:680px){.educationtile-difficulty-carousel{grid-template-columns:46px minmax(0,1fr) 46px;gap:8px}.educationtile-difficulty-arrow{width:44px;height:52px}.educationtile-difficulty-choice{min-height:160px;padding:16px}.games-flashcards-dialog .flash-mode-grid{grid-template-columns:1fr!important}.games-flashcards-dialog{padding:18px}.educationtile-options-compact{grid-template-columns:repeat(2,minmax(0,1fr))!important}}";st.textContent += "#gamesHub .educationtile-answer button[aria-pressed=\"true\"],#gamesHub .educationtile-answer .educationtile-choice.is-selected{position:relative;outline:2px solid #ffd1eb!important;outline-offset:1px;border:2px solid #ffc0e5!important;background:linear-gradient(110deg,#a64f91,#68429b)!important;color:#fff!important;box-shadow:0 0 0 4px #f9a8d455,0 5px 0 #140b1b,0 10px 18px #0007!important;transform:translateY(-2px)}#gamesHub .educationtile-answer button[aria-pressed=\"true\"]::after,#gamesHub .educationtile-answer .educationtile-choice.is-selected::after{content:\"✓\";display:inline-grid;place-items:center;min-width:1.35rem;height:1.35rem;margin-left:10px;border-radius:50%;background:#ffe4f2;color:#6b214e;font-size:.9rem;font-weight:950;line-height:1}.educationtile-tile-question-open{animation:educationtile-tile-slide .64s cubic-bezier(.16,1,.3,1) both}.educationtile-tile-question-close{animation:educationtile-tile-slide-right .64s cubic-bezier(.16,1,.3,1) both}@keyframes educationtile-tile-slide-right{from{opacity:.7;transform:translateX(-42px) scale(.82);filter:blur(2px)}to{opacity:1;transform:translateX(0) scale(1);filter:blur(0)}}@media(max-width:760px){.educationtile-tile-question-open{animation-name:educationtile-tile-slide-mobile-up}.educationtile-tile-question-close{animation-name:educationtile-tile-slide-mobile-down}@keyframes educationtile-tile-slide-mobile-up{from{opacity:.12;transform:translateY(22px) scale(.82);filter:blur(2px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}@keyframes educationtile-tile-slide-mobile-down{from{opacity:.7;transform:translateY(-22px) scale(.82);filter:blur(2px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}}#gamesHub .educationtile-answer button[aria-pressed=\"true\"]:hover,#gamesHub .educationtile-answer .educationtile-choice.is-selected:hover{background:linear-gradient(110deg,#a24c8e,#68429b)!important;border-color:#ffd1eb!important}#gamesHub .educationtile-answer button[aria-pressed=\"true\"]:focus-visible{outline:3px solid #ffd1eb;outline-offset:3px}.games-hero h2{font-size:clamp(1.8rem,4vw,2.3rem);line-height:1.18;letter-spacing:-.025em}.games-card-heading h3,.games-recent h3{font-size:clamp(1.25rem,1.8vw,1.45rem);line-height:1.22;letter-spacing:-.015em}.games-hero p{font-size:1rem;line-height:1.55}.games-card p{font-size:.96rem;line-height:1.55}.games-recent-row{background:linear-gradient(110deg,hsl(var(--recent-hue) 46% var(--recent-lightness)),#241238 100%)!important;border-color:#b87ba9!important}.games-flashcards-dialog .flash-banner h2,.games-flashcards-dialog .flash-banner p{display:block!important;visibility:visible!important;opacity:1!important}.games-flashcards-dialog .flash-banner h2{font-size:clamp(1.8rem,4vw,2.3rem)!important;line-height:1.18!important}.games-flashcards-dialog .flash-banner p{font-size:1rem!important;line-height:1.55!important}";st.textContent += ".games-help-dialog{max-height:calc(100dvh - 48px)!important;overflow-y:auto!important;overscroll-behavior:contain}";st.textContent += ".games-flashcards-dialog #flashcardsApp .flash-game{width:min(980px,100%);max-width:980px;margin:0 auto;border:1px solid #d78ac0;border-radius:24px;background:radial-gradient(circle at 92% 0,#f472b620,transparent 35%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d);padding:clamp(18px,4vw,32px);text-align:center;box-shadow:0 20px 50px #7c3aed2e,inset 0 1px #ffffff14;color:#fbf7ff}.games-flashcards-active .flash-overlay-root .flash-modal{background:radial-gradient(circle at 92% 0,#f472b620,transparent 36%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d)!important;border:1px solid #d78ac0!important;box-shadow:0 20px 50px #7c3aed2e,inset 0 1px #ffffff14!important;color:#fbf7ff!important}.games-flashcards-active .flash-overlay-root .flash-modal h2,.games-flashcards-active .flash-overlay-root .flash-modal h3,.games-flashcards-active .flash-overlay-root .flash-modal label,.games-flashcards-active .flash-overlay-root .flash-modal p{color:#f5e7ff!important}.games-flashcards-dialog #flashcardsApp .flash-home>.flash-section{border:1px solid #d78ac0!important;border-radius:21px!important;background:radial-gradient(circle at 92% 0,#f472b620,transparent 36%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d)!important;padding:clamp(18px,4vw,32px)!important;box-shadow:0 20px 50px #7c3aed2e,inset 0 1px #ffffff14!important;color:#fbf7ff!important}.games-flashcards-dialog #flashcardsApp .flash-setup-modal{background:radial-gradient(circle at 92% 0,#f472b620,transparent 36%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d)!important;border:1px solid #d78ac0!important;box-shadow:0 20px 50px #7c3aed2e,inset 0 1px #ffffff14!important;color:#fbf7ff!important}:is(#flashcardsPage,.games-flashcards-dialog) #flashcardsApp .flash-game-mode-heading,:is(#flashcardsPage,.games-flashcards-dialog) #flashcardsApp .flash-banner{display:none!important}.games-flashcards-dialog #flashcardsApp .flash-game{background:radial-gradient(circle at 92% 0,#f472b620,transparent 36%),linear-gradient(145deg,#352044,#1d2038 70%,#19162d)!important;border-color:#d78ac0!important}";st.textContent += ".games-recent-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid #b98bdc55;color:#fce7f3}.games-recent-pagination>div{display:flex;gap:8px}.games-recent-pagination button{min-height:38px;padding:8px 14px;border:1px solid #ed9ad0;border-radius:999px;background:linear-gradient(145deg,#3a1b4c,#21152f);color:#fff;font-weight:750;cursor:pointer}.games-recent-pagination button:disabled{opacity:.4;cursor:not-allowed}.educationtile-pinyin{margin:5px 0 12px;color:#e9d5ff;font-size:.9rem;line-height:1.5;letter-spacing:.01em}.educationtile-translation{margin:8px 0 12px;padding:9px 12px;border-left:3px solid #f0abfc;border-radius:0 9px 9px 0;background:#f0abfc12;color:#fce7f3;line-height:1.5}.educationtile-translation strong{color:#f9a8d4}.educationtile-option-translation,.educationtile-option-pinyin{display:block;margin-top:5px;color:#e9d5ff;font-size:.84rem;font-weight:600;line-height:1.4}.educationtile-option-learning{display:block;font-weight:750}";st.textContent += "#gamesHub.has-question .educationtile-question:not(.educationtile-question-exit){height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}";st.textContent += ".educationtile-board-frame{transition:width .55s cubic-bezier(.2,.8,.2,1),max-width .55s cubic-bezier(.2,.8,.2,1),padding .55s cubic-bezier(.2,.8,.2,1),transform .55s cubic-bezier(.2,.8,.2,1),box-shadow .3s ease}.educationtile-board{transition:max-width .55s cubic-bezier(.2,.8,.2,1),gap .55s cubic-bezier(.2,.8,.2,1),padding .55s cubic-bezier(.2,.8,.2,1)}@media(max-width:760px){#gamesHub.has-question .educationtile-board-frame{width:min(100%,280px);padding:7px}#gamesHub.has-question .educationtile-board{max-width:264px;gap:6px;padding:7px;box-sizing:border-box}#gamesHub.has-question .educationtile-tile{font-size:clamp(1.25rem,6vw,1.8rem);border-radius:12px}}";st.textContent += "#gamesHub.has-question .educationtile-board-frame,#gamesHub.question-leaving .educationtile-board-frame,#gamesHub.has-question .educationtile-tile,#gamesHub.question-leaving .educationtile-tile{opacity:1!important}";document.head.append(st);}
let hub=document.getElementById("gamesHub");if(!hub){hub=document.createElement("div");hub.id="gamesHub";app.parentNode.insertBefore(hub,app);}
let back=document.getElementById("flashcardsBackToGames");if(!back){back=document.createElement("button");back.id="flashcardsBackToGames";back.type="button";back.className="secondary-button";back.textContent="← Return to Games";back.classList.add("flash-return-games-button");back.hidden=true;app.parentNode.insertBefore(back,app);}
const originalInitialise=window.initialiseFlashcards, originalActivate=window.SwiftDictionaryFlashcards?.activate, originalDeactivate=window.SwiftDictionaryFlashcards?.deactivate;
back.addEventListener("click",()=>{void window.SwiftDictionaryGames?.returnToGames?.();});
async function showFlashcards(){
 if(window.SWIFT_LANGUAGE_REGISTRY?.supports(typeof course!=="undefined"?course:"en","flashcards")===false){state.notice="Flashcards are not available for this course yet.";renderHub();return;}
 const active=state.session,accountId=activeUserId();
 if(active?.session_id&&active.status==="active"){
  try{
   await call("abandon_my_educationtile_game",{p_session_id:active.session_id});
   if(activeUserId()!==accountId)return;
   state.session=null;state.question=null;state.feedback=null;state.pendingReplacementKeys.clear();state.renderedSessionId=null;state.boardEntrancePending=false;
  }catch(e){
   if(activeUserId()!==accountId)return;
   state.notice=e.message||"The EducationTile game could not be switched safely.";
   state.view="hub";renderHub();return;
  }
 }
 const overlay=document.createElement("div");overlay.className="games-flashcards-overlay";overlay.id="gamesFlashcardsDialog";
 overlay.innerHTML='<div class="games-flashcards-backdrop" aria-hidden="true"></div><section class="games-flashcards-dialog" role="dialog" aria-modal="true" aria-label="Flashcards"><button type="button" class="games-flashcards-close" data-close aria-label="Close Flashcards">×</button><div class="games-flashcards-dialog-content"></div></section>';
 document.body.append(overlay);document.body.classList.add("games-flashcards-active");
 overlay.querySelector(".games-flashcards-dialog-content").appendChild(app);
 app.hidden=false;app.style.display="";
 state.flashcardsExpanded=false;state.flashcardsModalOpen=true;state.view="hub";back.hidden=true;
 await originalInitialise?.();window.SwiftDictionaryFlashcards?.activate?.();
 const close=async()=>{originalDeactivate?.();state.flashcardsModalOpen=false;document.body.classList.remove("games-flashcards-active");overlay.remove();app.hidden=true;page.appendChild(app);renderHub();await loadHub({resumeActive:false});hub.querySelector('[data-action="flashcards"]')?.focus();};
 overlay.querySelector("[data-close]").addEventListener("click",close);
 focusDialog(overlay,close);
}
function showHub(){originalDeactivate?.();document.body.classList.remove("games-flashcards-active");document.getElementById("gamesFlashcardsDialog")?.remove();if(app.parentElement!==page)page.appendChild(app);state.flashcardsExpanded=false;state.flashcardsModalOpen=false;state.view="hub";hub.hidden=false;app.hidden=true;app.style.display="";back.hidden=true;const heading=$("#flashcardsHeading");if(heading)heading.textContent="Games";const unavailable=document.getElementById("flashcardsChineseUnavailable");if(unavailable)unavailable.hidden=true;renderHub();}

async function loadHub({resumeActive=true}={}){
 const requestSequence=++hubLoadSequence,accountId=activeUserId();
 if(!accountId){
  if(activeDifficultyOverlay){activeDifficultyOverlay.remove();activeDifficultyOverlay=null;}
  state.overview=null;state.recent=[];state.session=null;state.question=null;state.feedback=null;
  state.busy=false;state.hubRefreshing=false;state.notice="";state.view="hub";state.pendingReplacementKeys.clear();hideSessionLoading();renderHub();return;
 }
 state.busy=true;state.hubRefreshing=true;activeDifficultyOverlay?.__update?.();state.notice="";renderHub();
 try{
  const [o,r]=await Promise.all([call("get_my_games_overview"),call("get_my_games_recent",{p_limit:50})]);
  if(activeUserId()!==accountId||requestSequence!==hubLoadSequence)return;
  state.overview=o||{};state.recent=(r?.items||o?.recent||[]).map(item=>({...item,game:item.game||item.game_type}));state.recentPage=Math.min(state.recentPage,Math.max(0,Math.ceil(state.recent.length/10)-1));
  const active=await call("get_my_active_educationtile_game");
  if(activeUserId()!==accountId||requestSequence!==hubLoadSequence)return;
  if(active){
   if(state.session?.session_id!==active.session_id)state.pendingReplacementKeys.clear();
   if(resumeActive){
    const openTile=active.tiles?.find(tile=>tile.state==="question_open"&&tile.question);
    if(openTile)await applyPublishedEducationTileTranslation(openTile.question,active);
    if(activeUserId()!==accountId||requestSequence!==hubLoadSequence)return;
    enterActiveSession(active);
   }
   else{state.session=active;state.question=null;state.feedback=null;state.questionLeaving=false;state.view="hub";renderHub();}
  }else{
   state.session=null;state.question=null;state.feedback=null;state.pendingReplacementKeys.clear();
   state.view="hub";renderHub();
  }
 }catch(e){
  if(activeUserId()!==accountId||requestSequence!==hubLoadSequence)return;
  state.notice=e.message||"Games could not be loaded.";state.view="hub";renderHub();
 }finally{
  if(activeUserId()===accountId&&requestSequence===hubLoadSequence){state.hubRefreshing=false;state.busy=false;activeDifficultyOverlay?.__update?.();if(state.view==="educationtile")renderGame();else renderHub();}
 }
}
function enterActiveSession(active){
 state.session=active;state.mode=active.mode||state.mode;state.view="educationtile";
 const open=active.tiles?.find(t=>t.state==="question_open");
 if(open){
  state.activePosition=open.position;
  state.question={...(open.question||{}),attempt_token:open.attempt_token,position:open.position};state.questionLeaving=false;
  state.focusQuestionOnRender=true;
 }else{
  state.question=null;
  const pending=active.tiles?.find(t=>t.state==="correct_waiting_replacement");
  if(pending)void resumePendingReplacement(active,pending,activeUserId());
 }
 renderGame();
}
async function resumePendingReplacement(session,tile,accountId){
 const key=session.session_id+":"+tile.position;
 if(state.pendingReplacementKeys.has(key))return;
 state.pendingReplacementKeys.add(key);
 const answeredAt=Date.parse(tile.answered_at||"");
 const elapsed=Number.isFinite(answeredAt)?Math.max(0,Date.now()-answeredAt):0;
 try{
  await delay(Math.max(0,REPLACEMENT_VISIBLE_MS-elapsed));
  if(!state.question)await delay(650);
  if(activeUserId()!==accountId||state.session?.session_id!==session.session_id)return;
  const replacement=await call("replace_my_educationtile_tile",{p_session_id:session.session_id,p_position:tile.position});
  if(activeUserId()!==accountId||state.session?.session_id!==session.session_id)return;
  Object.assign(tile,replacement);delete tile.question;delete tile.attempt_token;delete tile.answered_at;state.pendingReplacementKeys.delete(key);if(state.view==="educationtile"&&!page.hidden){if(state.question)state.focusQuestionOnRender=true;else state.focusTarget={type:"tile",position:tile.position};renderGame();}else if(state.view==="hub"&&!page.hidden)renderHub();
 }catch(e){
  if(activeUserId()===accountId&&state.session?.session_id===session.session_id){state.notice=e.message||"The completed tile could not be replaced yet.";if(state.view==="educationtile"&&!page.hidden)renderGame();else if(state.view==="hub"&&!page.hidden)renderHub();}
 }finally{if(state.pendingReplacementKeys.has(key)){state.pendingReplacementKeys.delete(key);if(activeUserId()===accountId&&state.session?.session_id===session.session_id&&state.view==="educationtile"&&!page.hidden)renderGame();}}
}
function renderHub(){
 if(state.view!=="hub")return;
 document.body.classList.remove("educationtile-active-game");
 hub.closest(".wrap")?.classList.remove("educationtile-wide-wrap");
 hub.classList.remove("educationtile-active","educationtile-entering","has-question","question-leaving");
 if(!state.flashcardsModalOpen&&!state.flashcardsExpanded&&app.parentElement!==page)page.appendChild(app);
 hub.hidden=false;back.hidden=true;
 const a=state.overview?.allowance||{},used=Number(a.used_count??a.used??0),limit=Number(a.daily_limit??3),remaining=Number(a.remaining??Math.max(0,limit-used));
 const signedIn=!!activeUserId(),ready=educationtileReady(state.mode),canStart=!state.busy&&!state.hubRefreshing&&(!!state.session||(signedIn&&ready&&remaining>0));
 const readiness=state.overview?.educationtile||{};
 const previewOnly=readiness.preview_only===true;
 const previewCount=Number(readiness.preview_question_count||0);
 const recentPageSize=10,recentPageCount=Math.max(1,Math.ceil(state.recent.length/recentPageSize));
 state.recentPage=Math.max(0,Math.min(state.recentPage,recentPageCount-1));
 const recentVisible=state.recent.slice(state.recentPage*recentPageSize,(state.recentPage+1)*recentPageSize);
 const readinessMessage=!signedIn?"Sign in to use Games and save your progress.":previewOnly
  ? ("This staging preview contains "+previewCount+" draft questions for the selected language pair. They are pending human review and are not approved for production.")
  : readiness.available===true
   ? (ready?"":"This difficulty is not ready for this language pair yet.")
   : "EducationTile is being prepared for this language pair. It will become playable when the question bank is ready.";
 hub.innerHTML='<section class="games-hero"><div><p class="eyebrow">YOUR GAME SPACE</p><h2 id="gamesPageHeading">Games</h2><p>Build vocabulary through focused recall and interactive challenges.</p></div><div class="games-allowance">'+(signedIn?'Daily Games: '+esc(used)+' / '+esc(limit)+' · '+esc(remaining)+' remaining':'Sign in to play Games')+'</div></section>'+
 (state.busy?'<p role="status">Loading your Games…</p>':'')+
 (state.notice?'<p role="status">'+esc(state.notice)+'</p>':'')+
 '<section class="games-activity-grid" aria-label="Available games"><article class="games-card games-flashcards-card"><div class="games-card-heading"><button type="button" class="games-icon games-icon-button games-icon-flashcards" data-help="flashcards" aria-label="How to play Flashcards — Aa 文 · 語"><svg aria-hidden="true" focusable="false" viewBox="0 0 120 96"><defs><linearGradient id="flashCardBack" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b794f6"/><stop offset="1" stop-color="#6537a4"/></linearGradient><linearGradient id="flashCardFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe0f2"/><stop offset=".48" stop-color="#f9a8d4"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient><linearGradient id="flashCardInner" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#39234f"/><stop offset="1" stop-color="#1b1831"/></linearGradient><filter id="flashCardShadow" x="-30%" y="-30%" width="170%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs><ellipse cx="62" cy="82" rx="43" ry="7" fill="#080611" opacity=".42" filter="url(#flashCardShadow)"/><circle cx="60" cy="47" r="44" fill="#b76bdf" opacity=".13"/><g transform="rotate(-14 47 50)"><rect x="9" y="22" width="61" height="62" rx="11" fill="url(#flashCardBack)" stroke="#e9d5ff" stroke-width="2.4"/><path d="M19 34h40M19 42h31M19 50h35" stroke="#f5d0fe" stroke-width="3" stroke-linecap="round" opacity=".75"/><circle cx="24" cy="66" r="7" fill="#f9a8d4" opacity=".9"/></g><g transform="rotate(8 74 43)"><rect x="40" y="8" width="68" height="73" rx="13" fill="url(#flashCardFace)" stroke="#fff1f8" stroke-width="2.8"/><rect x="47" y="15" width="54" height="59" rx="8" fill="url(#flashCardInner)" stroke="#fff" stroke-opacity=".35"/><text x="74" y="43" text-anchor="middle" font-size="25" font-weight="900" fill="#fff">Aa</text><text x="74" y="59" text-anchor="middle" font-size="10" font-weight="800" fill="#fbcfe8">文 · 語</text><path d="M57 66h34" stroke="#c4b5fd" stroke-width="2.5" stroke-linecap="round"/></g><circle cx="103" cy="13" r="8" fill="#fef3c7" stroke="#fff" stroke-width="1.5"/><path d="M103 7v12M97 13h12" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round"/><path d="M15 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#f9a8d4"/><circle cx="105" cy="83" r="4" fill="#c4b5fd"/></svg></button><h3>Flashcards</h3></div><p>Practise word, definition, translation and sentence recall using your selected course.</p><button type="button" data-action="flashcards" '+(window.SWIFT_LANGUAGE_REGISTRY?.supports(typeof course!=="undefined"?course:"en","flashcards")===false?'disabled':'')+'>'+'Play Flashcards'+'</button></article>'+
 '<article class="games-card"><div class="games-card-heading"><button type="button" class="games-icon games-icon-button games-icon-educationtile" data-help="educationtile" aria-label="How to play EducationTile"><svg viewBox="0 0 120 96"><defs><linearGradient id="tileBoard" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#49306a"/><stop offset=".55" stop-color="#28203e"/><stop offset="1" stop-color="#111827"/></linearGradient><linearGradient id="tileAccent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd4eb"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient><linearGradient id="tileGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1b8"/><stop offset="1" stop-color="#f59e0b"/></linearGradient><filter id="tileGlow" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="4"/></filter></defs><ellipse cx="61" cy="85" rx="48" ry="7" fill="#070611" opacity=".45"/><circle cx="60" cy="47" r="47" fill="#a855f7" opacity=".13"/><g transform="rotate(-5 60 47)"><rect x="10" y="8" width="100" height="78" rx="17" fill="#100d1c" opacity=".7" transform="translate(0 4)"/><rect x="8" y="4" width="100" height="78" rx="17" fill="url(#tileBoard)" stroke="#f9a8d4" stroke-width="2.8"/><rect x="14" y="10" width="88" height="66" rx="12" fill="#171526" stroke="#fff" stroke-opacity=".18"/><g stroke="#fff" stroke-opacity=".48" stroke-width="1.4"><rect x="19" y="15" width="23" height="16" rx="5" fill="url(#tileAccent)"/><rect x="46" y="15" width="23" height="16" rx="5" fill="#9b79d2"/><rect x="73" y="15" width="23" height="16" rx="5" fill="#65469d"/><rect x="19" y="35" width="23" height="16" rx="5" fill="#8b68c2"/><rect x="46" y="35" width="23" height="16" rx="5" fill="url(#tileAccent)"/><rect x="73" y="35" width="23" height="16" rx="5" fill="#8b68c2"/><rect x="19" y="55" width="23" height="16" rx="5" fill="#65469d"/><rect x="46" y="55" width="23" height="16" rx="5" fill="#9b79d2"/><rect x="73" y="55" width="23" height="16" rx="5" fill="url(#tileAccent)"/></g><rect x="44" y="33" width="27" height="20" rx="6" fill="#f9a8d4" opacity=".28" filter="url(#tileGlow)"/><path d="M52 44l5 5 10-12" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="89" cy="12" r="9" fill="url(#tileGold)" stroke="#fff7d6" stroke-width="1.5"/><path d="M89 6v12M83 12h12" stroke="#8b5cf6" stroke-width="2" stroke-linecap="round"/></g><path d="M14 3l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#f9a8d4"/><path d="M108 68l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c4b5fd"/></svg></button><h3>EducationTile</h3></div>'+(previewOnly?'<p class="educationtile-preview-badge" role="status">STAGING PREVIEW · PENDING HUMAN REVIEW</p>':'')+'<p>Reveal question tiles, build successful rounds and avoid five mistakes. No timer.</p><button type="button" data-action="educationtile" '+(!canStart?'disabled':'')+'>'+(state.session?'Resume EducationTile':ready?(previewOnly?'Play Preview':'Play EducationTile'):'Coming soon')+'</button>'+(readinessMessage?'<p class="educationtile-status" role="status">'+esc(readinessMessage)+'</p>':'')+'</article></section>'+'<section class="games-recent" aria-label="Recent Games"><h3>Recent Games</h3><div class="games-recent-list">'+(state.recent.length?recentVisible.map((x,i)=>'<article class="games-recent-row" style="--recent-hue:'+(326-(i%10)*3.8)+'deg;--recent-lightness:'+(42-(i%10)*1.7)+'%"><div><strong>'+(x.game==="educationtile"?"EducationTile":"Flashcards")+' · '+esc(modeLabel(x.mode))+'</strong><small>Course: '+esc(languageLabel(x.learning_language_code))+' · Translation: '+esc(languageLabel(x.translation_language_code))+' · '+esc(formatRecentTimestamp(x.completed_at||x.started_at))+' · '+esc(x.rounds??0)+' rounds · '+esc(x.status)+'</small></div>'+(x.game==="educationtile"?'<button type="button" class="games-action" data-review="'+esc(x.session_id||x.id)+'">Review</button>':'<button type="button" class="games-action" data-flashcard-review="'+esc(x.session_id||x.id)+'">Review</button>')+'</article>').join(""):'<p class="educationtile-status">Completed games will appear here.</p>')+'</div></section>';
 if(state.recent.length>recentPageSize){
  const first=state.recentPage*recentPageSize+1,last=Math.min(state.recent.length,first+recentPageSize-1);
  const pagination=document.createElement("nav");pagination.className="games-recent-pagination";pagination.setAttribute("aria-label","Recent Games pages");
  pagination.innerHTML='<span>Showing '+first+'–'+last+' of '+state.recent.length+'</span><div><button type="button" data-recent-page="previous" '+(state.recentPage===0?'disabled':'')+'>Previous</button><button type="button" data-recent-page="next" '+(state.recentPage>=recentPageCount-1?'disabled':'')+'>Next</button></div>';
  hub.querySelector(".games-recent")?.append(pagination);
  pagination.querySelector('[data-recent-page="previous"]')?.addEventListener("click",()=>{state.recentPage=Math.max(0,state.recentPage-1);renderHub();});
  pagination.querySelector('[data-recent-page="next"]')?.addEventListener("click",()=>{state.recentPage=Math.min(recentPageCount-1,state.recentPage+1);renderHub();});
 }
 hub.querySelector('[data-action="flashcards"]')?.addEventListener("click",()=>void showFlashcards());
 hub.querySelectorAll("[data-help]").forEach(button=>button.addEventListener("click",()=>openHowToPlayDialog(button.dataset.help)));
 hub.querySelectorAll("[data-flashcard-review]").forEach(b=>b.addEventListener("click",async()=>{await showFlashcards();await window.SwiftDictionaryFlashcards?.reviewGame?.(b.dataset.flashcardReview);}));
 hub.querySelector('[data-action="educationtile"]')?.addEventListener("click",()=>{if(state.session){enterActiveSession(state.session);return;}openDifficultyDialog();});
 hub.querySelectorAll("[data-review]").forEach(b=>b.addEventListener("click",()=>openReview(b.dataset.review)));
}
function openHowToPlayDialog(game){
 const isFlashcards=game==="flashcards";
 const overlay=document.createElement("div");overlay.className="educationtile-overlay";
 const title=isFlashcards?"How to play Flashcards":"How to play EducationTile";
 const content=isFlashcards
  ? '<p>Choose one of the recall modes available for your learning course, select a card range and difficulty, then start a 60- or 120-second challenge.</p><ul><li><strong>Word Recall:</strong> recall the word, meaning or pronunciation from the cue shown.</li><li><strong>Definition Recall:</strong> identify the matching word from its meaning or description.</li><li><strong>Translation Recall:</strong> recall the equivalent in your selected translation language.</li><li><strong>Sentence Recall:</strong> choose the correct word to complete a sentence.</li><li><strong>Mixed Recall:</strong> practise a mixture of recall prompts where supported by your course.</li></ul><p><strong>Available modes:</strong> The selected learning course determines which recall modes are available. The setup prompt only shows modes supported by that course. English, Simplified Chinese and Malaysian Standard Malay have their own card banks and supported modes.</p><p><strong>Malay support:</strong> Malaysian Standard Malay has its own card bank and supported recall modes. Where a selected translation pair has Malay meanings or examples, the relevant modes can use them; translation-dependent modes exclude cards without the selected translation.</p><p><strong>Timers and difficulty:</strong> The memory and answer windows depend on the selected mode and difficulty. Both windows shorten by 0.2 seconds after every round until they reach their mode-specific minimums. Select <strong>Answer now</strong> to skip the remaining memory time, or <strong>Next</strong> to start another round after answering. The overall challenge lasts 60 or 120 seconds; when that timer ends, your results are saved and shown.</p><p><strong>Choose your cards:</strong> The setup prompt lets you choose a card range, such as all eligible cards, common words, parts of speech, everyday phrases or subject terms. A card is not repeated within the same challenge.</p><p><strong>Weak Memory:</strong> Incorrect and unanswered questions are saved for review. Open Weak Memory from the Flashcards home screen to revisit them; reviewing does not start a game.</p><p><strong>Translation language:</strong> Depending on the recall mode, your translation preference changes the language of support cues, meanings or answer choices. Modes that require translation data exclude cards that do not have the selected language available. The course and translation pair is fixed when a game starts, so a later preference change applies to your next game. Choosing the same course and translation language is valid too.</p><p><strong>Daily Games allowance:</strong> Flashcards and EducationTile share the daily Games allowance. Only completed games count toward it.</p>'
  : '<p>Choose a difficulty, then reveal tiles on the 3 × 3 board. Each tile opens one vocabulary question.</p><ul><li><strong>Q:</strong> choose one correct answer from four options.</li><li><strong>T:</strong> decide whether a statement is true or false.</li><li><strong>L:</strong> type the complete word, including the letters already shown in the prompt.</li><li><strong>B:</strong> complete a sentence with the missing word.</li><li><strong>R:</strong> opens a random question type.</li></ul><p>Correct answers secure and replace a tile. Incorrect answers lock the tile. Five mistakes end the game. Beginner, Intermediate and Advanced require 10, 15 and 20 successful rounds; Endless continues up to 100. There is no timer.</p><p><strong>Courses and translations:</strong> EducationTile supports English, Simplified Chinese and Malaysian Standard Malay. The learning course selects the question bank; the translation language controls available support text. Malay includes native Malay questions with English and Chinese support sets where available. The same-language pair is valid when that question set is available.</p>';
 overlay.innerHTML='<section class="educationtile-dialog games-help-dialog" role="dialog" aria-modal="true" aria-labelledby="gamesHelpTitle"><h2 id="gamesHelpTitle">'+title+'</h2>'+content+'<button type="button" class="games-action" data-close>Close</button></section>';
 document.body.append(overlay);
 const close=()=>{overlay.remove();};
 overlay.querySelector("[data-close]").addEventListener("click",close);
 focusDialog(overlay,close);
}
function showSessionLoading(gameName){
 let overlay=document.getElementById("gamesSessionLoading");
 if(!overlay){overlay=document.createElement("div");overlay.id="gamesSessionLoading";overlay.className="games-session-loading";overlay.hidden=true;overlay.innerHTML='<section class="games-session-loading-card" role="status" aria-live="polite"><div class="games-session-loading-spinner" aria-hidden="true"></div><h2>Loading your game</h2><p></p></section>';document.body.append(overlay);}
 overlay.querySelector("p").textContent="Preparing your "+gameName+" session. Please wait…";overlay.hidden=false;
}
function hideSessionLoading(){const overlay=document.getElementById("gamesSessionLoading");if(overlay)overlay.hidden=true;}
function openDifficultyDialog(){
 const overlay=document.createElement("div");overlay.className="educationtile-overlay";
 const modes=[["beginner","Beginner","10 rounds"],["intermediate","Intermediate","15 rounds"],["advanced","Advanced","20 rounds"],["endless","Endless","Up to 100 rounds"]];
 let selectedIndex=Math.max(0,modes.findIndex(([id])=>id===state.mode));
 overlay.innerHTML='<section class="educationtile-dialog educationtile-difficulty-dialog" role="dialog" aria-modal="true" aria-labelledby="educationtileDifficultyTitle"><p class="eyebrow">EDUCATIONTILE</p><h2 id="educationtileDifficultyTitle">Choose your difficulty</h2><p class="educationtile-difficulty-description">Select a challenge level. Click the difficulty to start.</p><div class="educationtile-difficulty-carousel"><button type="button" class="educationtile-difficulty-arrow" data-previous aria-label="Previous difficulty">&lt;</button><button type="button" class="educationtile-difficulty-choice" data-start-mode><strong></strong><small></small><span></span></button><button type="button" class="educationtile-difficulty-arrow" data-next aria-label="Next difficulty">&gt;</button></div><button type="button" class="games-action educationtile-difficulty-cancel" data-cancel>Cancel</button></section>';
 document.body.append(overlay);activeDifficultyOverlay=overlay;
 const choice=overlay.querySelector("[data-start-mode]"),previous=overlay.querySelector("[data-previous]"),next=overlay.querySelector("[data-next]");
 const update=()=>{
  const [id,label,rounds]=modes[selectedIndex],ready=educationtileReady(id),allowance=Number(state.overview?.allowance?.remaining??0),enabled=ready&&allowance>0&&!state.busy&&!state.hubRefreshing;
  choice.querySelector("strong").textContent=label;choice.querySelector("small").textContent=rounds;
  choice.querySelector("span").textContent=!ready?"Not available for this language pair":allowance<=0?"Daily Games allowance reached":"Click to start";
  choice.disabled=!enabled;choice.setAttribute("aria-label",label+", "+rounds+(enabled?", start game":", unavailable"));
  previous.disabled=selectedIndex===0||state.busy||state.hubRefreshing;next.disabled=selectedIndex===modes.length-1||state.busy||state.hubRefreshing;
 };
 activeDifficultyOverlay.__update=update;
 previous.addEventListener("click",()=>{if(selectedIndex>0){selectedIndex--;update();}});
 next.addEventListener("click",()=>{if(selectedIndex<modes.length-1){selectedIndex++;update();}});
 choice.addEventListener("click",()=>{if(state.busy||state.hubRefreshing)return;const mode=modes[selectedIndex][0];overlay.remove();activeDifficultyOverlay=null;state.mode=mode;void startGame(mode);});
 overlay.querySelector("[data-cancel]").addEventListener("click",()=>{overlay.remove();activeDifficultyOverlay=null;});
 update();focusDialog(overlay,()=>overlay.querySelector("[data-cancel]")?.click());
}
async function playAnnouncementSequence(items,holdMs=900){
 const overlay=document.createElement("div");overlay.className="educationtile-announcement-backdrop educationtile-gameover-backdrop";overlay.setAttribute("role","status");overlay.setAttribute("aria-live","assertive");
 const text=overlay.appendChild(document.createElement("div"));text.className="educationtile-announcement-text educationtile-gameover-text";document.body.append(overlay);
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const animate=(node,frames,options)=>{if(reduced||typeof node.animate!=="function")return Promise.resolve();const animation=node.animate(frames,options);return animation.finished.catch(()=>{});};
 await animate(overlay,[{opacity:0},{opacity:1}],{duration:250,easing:"ease-out",fill:"both"});
 for(let i=0;i<items.length;i++){
  const [label,subtitle]=items[i];text.replaceChildren();
  const heading=document.createElement("span");heading.textContent=label;text.append(heading);
  if(subtitle){const small=document.createElement("small");small.textContent=subtitle;text.append(small);}
  const entrance=animate(text,[{opacity:0,transform:"scale(.45) translateY(25px)",filter:"blur(5px)"},{opacity:1,transform:"scale(1.12) translateY(-4px)",offset:.65},{opacity:1,transform:"scale(1) translateY(0)",filter:"blur(0)"}],{duration:600,easing:"cubic-bezier(.2,.9,.25,1.2)",fill:"both"});
  await Promise.all([entrance,delay(holdMs)]);
  if(i<items.length-1)await animate(text,[{opacity:1,transform:"scale(1) translateY(0)"},{opacity:0,transform:"scale(.72) translateY(-16px)",filter:"blur(5px)"}],{duration:230,easing:"ease-in",fill:"both"});
 }
 await Promise.all([
  animate(text,[{opacity:1,transform:"scale(1) translateY(0)"},{opacity:0,transform:"scale(.72) translateY(-16px)",filter:"blur(5px)"}],{duration:230,easing:"ease-in",fill:"both"}),
  animate(overlay,[{opacity:1},{opacity:0}],{duration:260,easing:"ease-in",fill:"both"})
 ]);
 overlay.remove();
}
async function playStartSequence(){await playAnnouncementSequence([["Ready?",""],["Pick a Tile!",""]],850);}
async function startGame(mode){
 if(state.busy||state.hubRefreshing)return;
 const accountId=activeUserId(),startPreferenceRevision=preferenceRevision;
 if(!accountId||!educationtileReady(mode)){state.notice="EducationTile is not ready for this course, translation and difficulty yet.";renderHub();return;}
 showSessionLoading("EducationTile");
 let renderedAfterStart=false;
 state.flashcardsExpanded=false;const heading=$("#flashcardsHeading");if(heading)heading.textContent="Games";state.busy=true;state.notice="";renderHub();
 try{
  const flashcardsApi=window.SwiftDictionaryFlashcards;
  if(flashcardsApi?.abandonActiveGame){
   await flashcardsApi.abandonActiveGame({silent:true});
   if(activeUserId()!==accountId)return;
   flashcardsApi.deactivate?.();
  }
  if(preferenceRevision!==startPreferenceRevision)throw new Error("Your learning course changed while the game was starting. Please start again.");
  const session=await call("start_my_educationtile_game",{p_mode:mode});
  if(activeUserId()!==accountId)return;
  if(preferenceRevision!==startPreferenceRevision){await call("abandon_my_educationtile_game",{p_session_id:session.session_id});throw new Error("Your learning course changed while the game was starting. Please start again.");}
  state.session=session;state.mode=mode;state.enteringGame=true;state.boardEntrancePending=true;state.questionLeaving=false;state.introPlaying=true;state.view="educationtile";renderGame();await playStartSequence();if(activeUserId()!==accountId||state.session?.session_id!==session.session_id)return;state.introPlaying=false;state.busy=false;state.focusTarget={type:"firstTile"};renderGame();renderedAfterStart=true;
 }catch(e){
  if(activeUserId()!==accountId)return;
  state.notice=e.message||"EducationTile could not start.";state.view="hub";renderHub();
 }finally{if(activeUserId()===accountId){state.busy=false;if(!renderedAfterStart){if(state.view==="educationtile"&&!page.hidden)renderGame();else if(state.view==="hub"&&!page.hidden)renderHub();}}hideSessionLoading();}
}
function animateBoardReflow(previousRect){
 const frame=hub.querySelector(".educationtile-board-frame");if(!frame||!previousRect)return;
 const nextRect=frame.getBoundingClientRect(),dx=previousRect.left-nextRect.left,dy=previousRect.top-nextRect.top;
 if(Math.abs(dx)+Math.abs(dy)<1)return;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 if(reduced||typeof frame.animate!=="function")return;
 frame.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"translate(0,0)"}],{duration:620,easing:"cubic-bezier(.16,1,.3,1)"});
}
function animateQuestionPanel(entering){
 const panel=hub.querySelector(".educationtile-question");if(!panel)return;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const mobile=window.matchMedia?.("(max-width: 760px)")?.matches===true;
 if(typeof panel.animate!=="function")return;
 const enterTransform=mobile?"translateY(38px) scale(.985)":"translateX(48px) scale(.985)";
 const exitTransform=mobile?"translateY(-30px) scale(.985)":"translateX(36px) scale(.985)";
 const frames=reduced
  ? (entering?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}])
  : (entering
    ?[{opacity:0,transform:enterTransform,filter:"blur(5px)"},{opacity:1,transform:"translate(0,0) scale(1)",filter:"blur(0)"}]
    :[{opacity:1,transform:"translate(0,0) scale(1)",filter:"blur(0)"},{opacity:0,transform:exitTransform,filter:"blur(5px)"}]);
 panel.animate(frames,{duration:reduced?140:entering?580:480,easing:entering?"cubic-bezier(.16,1,.3,1)":"cubic-bezier(.4,0,.8,.4)",fill:"both"});
}
function playTileMotion(element,frames,options,fallbackClass){
 if(typeof element.animate==="function"){
  const animation=element.animate(frames,options);
  animation.onfinish=()=>animation.cancel();
  return animation;
 }
 if(fallbackClass){
  element.classList.remove(fallbackClass);void element.offsetWidth;element.classList.add(fallbackClass);
  element.addEventListener("animationend",()=>element.classList.remove(fallbackClass),{once:true});
 }
 return null;
}
function animateTileSet(kind){
 const entering=kind==="enter";
 const tiles=[...hub.querySelectorAll(".educationtile-tile")];
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const mobile=window.matchMedia?.("(max-width: 760px)")?.matches===true;
 const className=kind==="question-open"?"educationtile-tile-question-open":kind==="question-close"?"educationtile-tile-question-close":entering?"educationtile-tile-entering":"educationtile-tile-exiting";
 const from=kind==="enter"
  ? "translateY(26px)"
  : kind==="question-open"
   ? (mobile?"translateY(22px)":"translateX(42px)")
   : (mobile?"translateY(-22px)":"translateX(-42px)");
 tiles.forEach((tile,index)=>{
  tile.dataset.motionPlayed=kind;
  tile.dataset.motionStartedAt=String(Date.now());
  tile.dataset.motionFrom=from;
  tile.style.setProperty("--tile-motion-delay",reduced?"0ms":(index*70)+"ms");
  const frames=reduced
   ?[{opacity:.68,transform:"scale(.94)"},{opacity:1,transform:"scale(1)"}]
   :[
    {opacity:entering?0.12:0.7,transform:from+" scale(.82)",filter:"blur(2px)"},
    {opacity:1,transform:(mobile?"translateY(-2px)":"translateX(-3px)")+" scale(1.055)",filter:"blur(0)",offset:.76},
    {opacity:1,transform:"translate(0,0) scale(1)",filter:"blur(0)"}
   ];
  if(typeof tile.animate==="function"){
   const animation=tile.animate(frames,{duration:reduced?220:640,delay:reduced?0:index*70,easing:"cubic-bezier(.16,1,.3,1)",fill:"both"});
   animation.onfinish=()=>{animation.cancel();tile.style.removeProperty("--tile-motion-delay");};
  }else{
   tile.classList.remove("educationtile-tile-entering","educationtile-tile-exiting","educationtile-tile-question-open","educationtile-tile-question-close");void tile.offsetWidth;tile.classList.add(className);
   tile.addEventListener("animationend",()=>{tile.classList.remove(className);tile.style.removeProperty("--tile-motion-delay");},{once:true});
  }
 });
}
function animateBoardPanel(kind){
 const frame=hub.querySelector(".educationtile-board-frame");if(!frame)return;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 const mobile=window.matchMedia?.("(max-width: 760px)")?.matches===true;
 frame.dataset.motionPlayed=kind;frame.dataset.motionStartedAt=String(Date.now());
 const enter=kind==="enter";
 const from=mobile?"translateY(30px) scale(.94)":"translateX(-48px) scale(.94)";
 const shift=mobile?"translateY(-9px) scale(.985)":"translateX(-18px) scale(.985)";
 const frames=reduced
  ?[{opacity:.65,transform:"scale(.99)"},{opacity:1,transform:"scale(1)"}]
  :enter
   ?[{opacity:0,transform:from,filter:"blur(5px)"},{opacity:1,transform:"translate(0,0) scale(1)",filter:"blur(0)"}]
   :[{opacity:1,transform:"translate(0,0) scale(1)"},{opacity:1,transform:shift,offset:.55},{opacity:1,transform:"translate(0,0) scale(1)"}];
 if(typeof frame.animate==="function"){
  const animation=frame.animate(frames,{duration:reduced?190:enter?700:500,easing:"cubic-bezier(.16,1,.3,1)",fill:"both"});
  animation.onfinish=()=>animation.cancel();
 }else{
  const panelClass=enter?"educationtile-board-panel-entering":"educationtile-board-panel-transition";
  frame.classList.remove("educationtile-board-panel-entering","educationtile-board-panel-transition");void frame.offsetWidth;frame.classList.add(panelClass);
  frame.addEventListener("animationend",()=>frame.classList.remove(panelClass),{once:true});
 }
}
function animateTileStateChanges(previousStates){
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
 for(const tile of hub.querySelectorAll(".educationtile-tile")){
  const before=previousStates.get(String(tile.dataset.position)),after=tile.dataset.state;
  if(!before||before===after)continue;
  let frames=[],fallbackClass="";
  if(after==="correct_waiting_replacement"){
   tile.dataset.feedbackMotion="pop";tile.dataset.feedbackMotionAt=String(Date.now());fallbackClass="educationtile-tile-pop";
   frames=reduced?[{opacity:1,transform:"scale(.98)"},{opacity:1,transform:"scale(1)"}]:[
    {transform:"scale(.84)",filter:"brightness(.92)"},
    {transform:"scale(1.16)",filter:"brightness(1.3)",offset:.46},
    {transform:"scale(.96)",filter:"brightness(1.08)",offset:.78},
    {transform:"scale(1)",filter:"brightness(1)"}
   ];
  }else if(after==="incorrect_locked"){
   tile.dataset.feedbackMotion="shake";tile.dataset.feedbackMotionAt=String(Date.now());fallbackClass="educationtile-tile-shake";
   frames=reduced?[{opacity:1,transform:"scale(.98)"},{opacity:1,transform:"scale(1)"}]:[
    {transform:"translateX(0) rotate(0deg)"},
    {transform:"translateX(-7px) rotate(-1.8deg)",offset:.18},
    {transform:"translateX(7px) rotate(1.8deg)",offset:.38},
    {transform:"translateX(-6px) rotate(-1.2deg)",offset:.58},
    {transform:"translateX(6px) rotate(1.2deg)",offset:.78},
    {transform:"translateX(0) rotate(0deg)"}
   ];
  }else if(before==="correct_waiting_replacement"&&after==="available"){
   tile.dataset.feedbackMotion="replacement-pop";tile.dataset.feedbackMotionAt=String(Date.now());fallbackClass="educationtile-tile-replacement-pop";
   frames=reduced?[{opacity:1,transform:"scale(.98)"},{opacity:1,transform:"scale(1)"}]:[
    {transform:"scale(.68) rotate(-5deg)"},
    {transform:"scale(1.16) rotate(2deg)",offset:.56},
    {transform:"scale(.96) rotate(-.5deg)",offset:.82},
    {transform:"scale(1) rotate(0deg)"}
   ];
  }else continue;
  playTileMotion(tile,frames,{duration:reduced?190:560,easing:"cubic-bezier(.2,.9,.25,1.2)",fill:"both"},fallbackClass);
 }
}
function renderGame(){
 const s=state.session;if(!s)return;
 document.body.classList.add("educationtile-active-game");
 const preserveQuestionScroll=!!(state.question||state.feedback),preservedScrollX=window.scrollX||0,preservedScrollY=window.scrollY||0;
 const previousFrame=hub.querySelector(".educationtile-board-frame");
 const sameSession=!!previousFrame&&state.renderedSessionId===s.session_id;
 const previousBoardRect=sameSession?previousFrame.getBoundingClientRect():null;
 const previousHadQuestion=sameSession&&hub.classList.contains("has-question");
 const previousTileStates=new Map(sameSession?[...hub.querySelectorAll(".educationtile-tile")].map(tile=>[String(tile.dataset.position),tile.dataset.state]):[]);
 const tiles=s.tiles||[];
 const firstBoardForSession=!sameSession;
 state.view="educationtile";hub.hidden=false;app.hidden=true;back.hidden=true;
 hub.closest(".wrap")?.classList.add("educationtile-wide-wrap");
 hub.classList.add("educationtile-active");hub.classList.remove("educationtile-entering");
 if(firstBoardForSession){
  hub.innerHTML='<section class="educationtile-shell"><header class="educationtile-toolbar"></header><div class="educationtile-notice-slot"></div><div class="educationtile-board-wrap"><div class="educationtile-layout"><div class="educationtile-board-frame"><div class="educationtile-board" role="group" aria-label="EducationTile board"></div></div></div></div></section>';
  const board=hub.querySelector(".educationtile-board");
  board.innerHTML=tiles.map(t=>'<button type="button" class="educationtile-tile" style="--tile-index:'+esc(t.position)+'" data-position="'+esc(t.position)+'" data-state="'+esc(t.state)+'" aria-label="Tile '+esc(t.position)+', '+esc(t.tile_type)+', '+esc(t.state)+'">'+(t.state==="correct_waiting_replacement"?"✓":t.state==="incorrect_locked"?"✕":esc(t.tile_type))+'</button>').join("");
  state.renderedSessionId=s.session_id;
 }
 const shell=hub.querySelector(".educationtile-shell");
 const header=shell.querySelector(".educationtile-toolbar");
 header.innerHTML='<div><p class="eyebrow">EDUCATIONTILE · '+esc(modeLabel(s.mode))+'</p><strong aria-live="polite" aria-atomic="true">'+esc(s.successful_rounds||0)+' / '+esc(s.target_rounds)+' rounds</strong> <span class="educationtile-status" aria-live="polite" aria-atomic="true">· '+esc(s.mistake_count||0)+' / 5 mistakes</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-exit>← Games</button><button type="button" data-abandon>Abandon game</button></div>';
 const noticeSlot=shell.querySelector(".educationtile-notice-slot");
 noticeSlot.hidden=!state.notice;
 let notice=noticeSlot.querySelector('[role="status"]');
 if(state.notice){
  if(!notice){notice=document.createElement("p");notice.setAttribute("role","status");noticeSlot.appendChild(notice);}
  notice.textContent=state.notice;
 }else if(notice)notice.remove();
 const frame=shell.querySelector(".educationtile-board-frame");
 const board=shell.querySelector(".educationtile-board");
 if(sameSession&&previousHadQuestion!==!!state.question){
  frame.getAnimations().forEach(animation=>animation.cancel());
  frame.querySelectorAll(".educationtile-tile").forEach(tile=>tile.getAnimations().forEach(animation=>animation.cancel()));
 }
 const liveTiles=new Map([...board.querySelectorAll(".educationtile-tile")].map(tile=>[String(tile.dataset.position),tile]));
 for(const t of tiles){
  const key=String(t.position);
  let tile=liveTiles.get(key);
  if(!tile){tile=document.createElement("button");tile.type="button";tile.className="educationtile-tile";tile.dataset.position=key;board.appendChild(tile);}
  tile.className="educationtile-tile";
  tile.style.setProperty("--tile-index",String(t.position));
  tile.dataset.state=t.state;
  tile.disabled=t.state!=="available"||state.busy||!!state.question||state.introPlaying;
  tile.setAttribute("aria-label","Tile "+t.position+", "+String(t.tile_type||"")+", "+String(t.state||""));
  tile.textContent=t.state==="correct_waiting_replacement"?"✓":t.state==="incorrect_locked"?"✕":String(t.tile_type||"");
  liveTiles.delete(key);
 }
 for(const staleTile of liveTiles.values())staleTile.remove();
 frame.classList.remove("educationtile-board-slide-left","educationtile-board-slide-right");
 if(state.question&&!previousHadQuestion)frame.classList.add("educationtile-board-slide-left");
 else if(!state.question&&previousHadQuestion)frame.classList.add("educationtile-board-slide-right");
 hub.classList.toggle("has-question",!!state.question);
 hub.classList.toggle("question-leaving",!!state.questionLeaving);
 const layout=shell.querySelector(".educationtile-layout");
 const liveQuestion=layout.querySelector(".educationtile-question");
 if(state.question){
  if(liveQuestion)liveQuestion.remove();
  layout.insertAdjacentHTML("beforeend",questionMarkup(state.question,!previousHadQuestion));
 }else if(liveQuestion)liveQuestion.remove();
 if((firstBoardForSession||state.enteringGame||state.boardEntrancePending)&&!state.introPlaying){
  state.renderedSessionId=s.session_id;state.boardEntrancePending=false;animateBoardPanel("enter");animateTileSet("enter");
 }else if(!state.introPlaying){
  if(previousHadQuestion!==!!state.question)animateBoardReflow(previousBoardRect);
  animateTileStateChanges(previousTileStates);
 }
 if(state.question&&(!previousHadQuestion||state.questionLeaving))animateQuestionPanel(!state.questionLeaving);
 if(state.enteringGame)state.enteringGame=false;
 hub.querySelector("[data-exit]")?.addEventListener("click",()=>{state.view="hub";state.question=null;state.questionLeaving=false;renderHub();});
 hub.querySelector("[data-abandon]")?.addEventListener("click",confirmAbandon);
 hub.querySelectorAll("[data-position]").forEach(tile=>{tile.onclick=()=>present(Number(tile.dataset.position));});
 bindQuestion();
 if(state.focusQuestionOnRender){
  state.focusQuestionOnRender=false;state.focusTarget=null;
  hub.querySelector("[data-option], [data-bool], #educationtileTextAnswer")?.focus({preventScroll:true});
 }else if(state.focusTarget){
  const target=state.focusTarget;state.focusTarget=null;let node=null;
  if(target.type==="question")node=hub.querySelector(".educationtile-question");
  else if(target.type==="option")node=[...hub.querySelectorAll("[data-option]")].find(el=>el.dataset.option===String(target.id));
  else if(target.type==="bool")node=[...hub.querySelectorAll("[data-bool]")].find(el=>el.dataset.bool===String(target.value));
  else if(target.type==="tile")node=[...hub.querySelectorAll("[data-position]")].find(el=>el.dataset.position===String(target.position));
  else if(target.type==="firstTile")node=hub.querySelector("[data-position]:not(:disabled)");
  if(!node)node=hub.querySelector("[data-position]:not(:disabled)")||hub.querySelector("[data-exit]");
  node?.focus({preventScroll:true});
 }
 if(preserveQuestionScroll)window.scrollTo(preservedScrollX,preservedScrollY);
}
function promptText(q){return rawPromptText(q).replace(/＿/g,"_______");}
function questionMarkup(q,entering=false){
 const motionClass=state.questionLeaving?"educationtile-question-exit":entering?"educationtile-question-enter":"educationtile-question-stable";
 const prompt=promptText(q),pinyin=questionPinyinMarkup(prompt),translation=questionTranslationMarkup(q);
 const hint=String(q.hint||"").trim(),translatedHint=String(q.translation_hint||"").trim();
 const hintMarkup=hint?'<p class="educationtile-hint">'+esc(hint)+'</p>':"";
 const hintTranslationMarkup=translatedHint&&hasDistinctTranslation(q)?'<p class="educationtile-translation"><strong>'+esc(state.session?.translation_language_code==="ja"?"日本語訳：":languageLabel(state.session?.translation_language_code)+" translation:")+'</strong> '+esc(translatedHint)+'</p>':"";
 if(state.feedback){
  const explanation=String(state.feedback.explanation||"").trim(),translationExplanation=String(state.feedback.translationExplanation||"").trim();
  return '<section class="educationtile-question educationtile-feedback-panel '+motionClass+'" role="status" aria-live="polite" tabindex="-1"><h3 class="educationtile-prompt">'+esc(prompt)+'</h3>'+pinyin+translation+'<div class="educationtile-feedback '+(state.feedback.is_correct?"correct":"incorrect")+'"><strong>'+(state.feedback.is_correct?"✓ Correct!":"✕ Not quite.")+'</strong><span>'+(state.feedback.is_correct?"Great work. Your tile is secured.":"This tile is locked for the rest of the game.")+'</span></div>'+(!state.feedback.is_correct&&state.feedback.correct_answer?'<div class="educationtile-feedback-answer"><strong>Correct answer</strong><p>'+esc(state.feedback.correct_answer)+'</p>'+(state.feedback.correctAnswerTranslation&&hasDistinctTranslation(q)?'<p class="educationtile-translation">'+esc(state.feedback.correctAnswerTranslation)+'</p>':'')+'</div>':'')+(explanation?'<div class="educationtile-hint"><strong>Explanation</strong><p>'+esc(explanation)+'</p></div>':'<p class="educationtile-hint">Take a moment to review your answer before continuing.</p>')+(translationExplanation&&hasDistinctTranslation(q)?'<p class="educationtile-translation"><strong>'+esc(state.session?.translation_language_code==="ja"?"日本語の解説：":languageLabel(state.session?.translation_language_code)+" explanation:")+'</strong> '+esc(translationExplanation)+'</p>':'')+'<p class="educationtile-status">You can continue in a moment…</p></section>';
 }
 const previewQuestionId=state.overview?.educationtile?.preview_only===true?'<p class="educationtile-preview-question-id">Preview question ID: <code>'+esc(q.question_id)+'</code></p>':"";
 let controls="";
 if(q.question_type==="Q")controls=(q.options||[]).map(o=>{
  const selected=String(state.answerChoice??"")===String(o.id??""),optionPinyin=questionPinyin(o.text);
  return '<button type="button" class="educationtile-choice'+(selected?" is-selected":"")+'" data-selected="'+selected+'" data-option="'+esc(o.id)+'" aria-pressed="'+selected+'"><span class="educationtile-option-learning">'+esc(o.text)+'</span>'+(optionPinyin?'<small class="educationtile-option-pinyin" lang="zh-Latn">Pinyin: '+esc(optionPinyin)+'</small>':"")+optionTranslationMarkup(o)+'</button>';
 }).join("");
 else if(q.question_type==="T")controls='<button type="button" class="educationtile-choice'+(state.answerBoolean===true?" is-selected":"")+'" data-selected="'+(state.answerBoolean===true)+'" data-bool="true" aria-pressed="'+(state.answerBoolean===true)+'">True</button><button type="button" class="educationtile-choice'+(state.answerBoolean===false?" is-selected":"")+'" data-selected="'+(state.answerBoolean===false)+'" data-bool="false" aria-pressed="'+(state.answerBoolean===false)+'">False</button>';
 else if(q.question_type==="L")controls='<input id="educationtileTextAnswer" class="educationtile-complete-word" maxlength="300" autocomplete="off" spellcheck="false" aria-label="Enter the complete word" placeholder="Type the complete word" value="'+esc(state.answerText)+'"><p class="educationtile-input-hint">Enter the entire word, including the letters already shown in the question.</p>';
 else controls='<input id="educationtileTextAnswer" maxlength="300" autocomplete="off" placeholder="Enter the missing word" value="'+esc(state.answerText)+'">';
 const compactOptions=q.question_type==="Q"&&(q.options||[]).length===4&&(q.options||[]).every(option=>Array.from(String(option.text||"")).length<=34);
 return '<section class="educationtile-question '+motionClass+'" aria-live="polite"><p class="eyebrow">'+esc({Q:"MULTIPLE CHOICE",T:"TRUE OR FALSE",L:"COMPLETE THE WORD",B:"SENTENCE BLANK"}[q.question_type])+'</p><h3 class="educationtile-prompt">'+esc(prompt)+'</h3>'+pinyin+translation+previewQuestionId+hintMarkup+hintTranslationMarkup+'<div class="educationtile-answer'+(compactOptions?' educationtile-options-compact':'')+'">'+controls+'<button type="button" class="games-action" data-submit '+(state.busy?'disabled':'')+'>Submit answer</button></div></section>';
}
function bindQuestion(){
 hub.querySelectorAll("[data-option]").forEach(b=>b.addEventListener("click",()=>{state.answerChoice=String(b.dataset.option);state.focusTarget={type:"option",id:String(b.dataset.option)};renderGame();}));
 hub.querySelectorAll("[data-bool]").forEach(b=>b.addEventListener("click",()=>{state.answerBoolean=b.dataset.bool==="true";state.focusTarget={type:"bool",value:b.dataset.bool};renderGame();}));
 $("#educationtileTextAnswer",hub)?.addEventListener("input",e=>state.answerText=e.target.value);
 $("#educationtileTextAnswer",hub)?.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();submitAnswer();}});
 hub.querySelector("[data-submit]")?.addEventListener("click",submitAnswer);
}
function confirmAbandon(){
 const returnFocus=document.activeElement;
 const overlay=document.createElement("div");overlay.className="educationtile-overlay";
 overlay.innerHTML='<section class="educationtile-dialog" role="dialog" aria-modal="true" aria-labelledby="educationtileAbandonTitle"><h2 id="educationtileAbandonTitle">Abandon this game?</h2><p>Your current board progress will be lost. This will not use a Games allowance.</p><div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="games-action" data-cancel>Keep playing</button><button type="button" class="games-action" data-confirm>Abandon game</button></div></section>';
 document.body.append(overlay);
 overlay.querySelector("[data-cancel]").addEventListener("click",()=>{overlay.remove();if(returnFocus?.isConnected)returnFocus.focus();});
 overlay.querySelector("[data-confirm]").addEventListener("click",async()=>{
  const button=overlay.querySelector("[data-confirm]");button.disabled=true;
  try{await call("abandon_my_educationtile_game",{p_session_id:state.session.session_id});overlay.remove();state.session=null;state.question=null;state.feedback=null;state.view="hub";await loadHub();hub.querySelector('[data-action="flashcards"]')?.focus();}
  catch(e){overlay.querySelector("p").textContent=e.message||"The game could not be abandoned.";button.disabled=false;button.focus();}
 });
 focusDialog(overlay,()=>overlay.querySelector("[data-cancel]")?.click());
}
async function applyPublishedEducationTileTranslation(question,session){
 if(!question||!session||!window.SWIFT_TRANSLATION_CATALOGUE_CLIENT?.applyEducationTileQuestion)return;
 const source=session.learning_language_code||question.answer_language_code||"en";
 const target=session.translation_language_code||source;
 if(source===target)return;
 try{await window.SWIFT_TRANSLATION_CATALOGUE_CLIENT.applyEducationTileQuestion(question,source,target);}
 catch(error){console.warn("[SwiftDictionary] Published EducationTile translations could not be refreshed; existing question snapshot remains available.",error);}
}
async function present(position){
 if(state.busy||state.question||!state.session)return;
 const accountId=activeUserId(),sessionId=state.session.session_id;
 state.busy=true;state.activePosition=position;state.focusTarget={type:"question"};renderGame();
 try{
  const q=await call("present_my_educationtile_question",{p_session_id:sessionId,p_position:position});
  if(activeUserId()!==accountId||state.session?.session_id!==sessionId)return;
  await applyPublishedEducationTileTranslation(q,state.session);
  if(activeUserId()!==accountId||state.session?.session_id!==sessionId)return;
  if(q.status==="technical_stop"){state.session=null;state.question=null;state.notice="The approved question pool ran out. This session ended without a win/loss or allowance charge.";state.view="hub";await loadHub();return;}
  state.question=q;state.questionLeaving=false;state.focusQuestionOnRender=true;state.answerText="";state.answerChoice=null;state.answerBoolean=null;
  const tile=state.session.tiles.find(t=>Number(t.position)===Number(position));
  if(tile){tile.state="question_open";tile.attempt_token=q.attempt_token;tile.question={...q};}
 }catch(e){if(activeUserId()===accountId&&state.session?.session_id===sessionId)state.notice=e.message||"Question could not be loaded.";}
 finally{if(activeUserId()===accountId&&state.session?.session_id===sessionId){state.busy=false;if(state.view==="educationtile"&&!page.hidden){if(!state.question&&!state.feedback)state.focusTarget={type:"firstTile"};renderGame();}else if(state.view==="hub"&&!page.hidden)renderHub();}}
}
async function submitAnswer(){
 if(state.busy||!state.question||!state.session)return;
 const accountId=activeUserId(),sessionId=state.session.session_id;
 const q=state.question;let answer;
 if(q.question_type==="Q"){if(!state.answerChoice){state.notice="Choose an answer first.";renderGame();return;}answer={option_id:state.answerChoice};}
 else if(q.question_type==="T"){if(state.answerBoolean===null){state.notice="Choose True or False first.";renderGame();return;}answer={value:state.answerBoolean};}
 else{const submittedText=state.answerText.trim();if(!submittedText){state.notice=q.question_type==="L"?"Enter the complete word first.":"Enter an answer first.";renderGame();return;}answer={text:submittedText};}
 state.busy=true;state.focusTarget={type:"question"};renderGame();
 try{
  const result=await call("submit_my_educationtile_answer",{p_session_id:sessionId,p_position:state.activePosition,p_attempt_token:q.attempt_token,p_answer:answer});
  if(activeUserId()!==accountId||state.session?.session_id!==sessionId)return;
  state.busy=false;
  state.session.successful_rounds=result.successful_rounds;state.session.mistake_count=result.mistake_count;state.session.status=result.status;state.answerText="";state.answerChoice=null;state.answerBoolean=null;
  const tile=state.session.tiles.find(t=>Number(t.position)===Number(state.activePosition));
  if(tile){tile.state=result.is_correct?"correct_waiting_replacement":"incorrect_locked";tile.answered_at=result.is_correct?new Date().toISOString():null;delete tile.question;delete tile.attempt_token;}
  const correctOption=(q.options||[]).find(option=>String(option.text||"")===String(result.correct_answer||""));
  state.feedback={is_correct:result.is_correct,correct_answer:result.correct_answer||"",correctAnswerTranslation:correctOption?.translation_text||"",explanation:q.explanation||"",translationExplanation:q.translation_explanation||""};state.focusTarget={type:"question"};renderGame();
  await delay(ANSWER_REVEAL_MS);state.questionLeaving=true;if(state.view==="educationtile"&&!page.hidden)renderGame();await delay(QUESTION_EXIT_MS);state.questionLeaving=false;state.question=null;state.feedback=null;state.focusTarget={type:"firstTile"};if(state.view==="educationtile"&&!page.hidden)renderGame();
  if(result.status==="won"||result.status==="lost"){if(state.view==="educationtile"&&!page.hidden)await terminal(result.status);else{state.session=null;state.view="hub";state.busy=false;if(!page.hidden)void loadHub();}return;}
  if(result.is_correct)void resumePendingReplacement(state.session,tile,accountId);
 }catch(e){if(activeUserId()===accountId&&state.session?.session_id===sessionId){state.notice=e.message||"Your answer could not be submitted.";if(state.view==="educationtile"&&!page.hidden)renderGame();else if(state.view==="hub"&&!page.hidden)renderHub();}}
 finally{if(activeUserId()===accountId&&state.session?.session_id===sessionId&&state.busy){state.busy=false;if(state.view==="educationtile"&&!page.hidden)renderGame();else if(state.view==="hub"&&!page.hidden)renderHub();}}
}
async function terminal(status){
 const accountId=activeUserId(),sessionId=state.session?.session_id;
 // Do not re-render the board here: the question-exit render has just started
 // the board slide-back animation. The full-screen announcement blocks input.
 state.busy=true;await playAnnouncementSequence([["Game Over!",status==="won"?"BOARD CLEARED":"FIVE MISTAKES REACHED"]],1500);
 if(activeUserId()!==accountId||state.session?.session_id!==sessionId||page.hidden||state.view!=="educationtile")return;
 try{state.review=await call("get_my_educationtile_game_review",{p_session_id:sessionId});}catch(e){if(activeUserId()===accountId)state.notice=e.message||"Result details could not be loaded.";}
 if(activeUserId()!==accountId||state.session?.session_id!==sessionId||page.hidden||state.view!=="educationtile"){overlay.remove();return;}
 state.busy=false;showResult(status);
}
function showResult(status){
 const r=state.review||{},overlay=document.createElement("div");overlay.className="educationtile-overlay";
 const rounds=Math.max(0,Number(r.successful_rounds)||0),mistakes=Math.max(0,Number(r.mistake_count)||0),attempted=rounds+mistakes,accuracy=attempted?Math.round(rounds/attempted*100):0;
 const elapsed=Math.max(0,Number(r.elapsed_seconds)||0),minutes=Math.floor(elapsed/60),seconds=String(elapsed%60).padStart(2,"0");
 const questions=Array.isArray(r.questions)?r.questions:[];
 const breakdown=questions.length?'<div class="educationtile-result-breakdown"><h3>Round breakdown</h3>'+questions.map((q,i)=>'<article class="educationtile-result-item"><strong>'+(q.is_correct?'✓':'✕')+' Round '+(i+1)+' · '+(q.is_correct?'Correct':'Incorrect')+'</strong><p>'+esc(promptText(q)||'Question')+'</p>'+(q.correct_answer?'<p><strong>Answer:</strong> '+esc(q.correct_answer)+'</p>':'')+(q.explanation?'<p>'+esc(q.explanation)+'</p>':'')+'</article>').join("")+'</div>':'';
 overlay.innerHTML='<section class="educationtile-dialog educationtile-result-dialog" role="dialog" aria-modal="true" aria-labelledby="etResultTitle"><p class="eyebrow">EDUCATIONTILE · SESSION SUMMARY</p><h2 id="etResultTitle">'+(status==="won"?"Brilliant work!":"Keep learning!")+'</h2><p>'+(status==="won"?"You cleared the board. Every successful round brought you closer to victory.":"Five mistakes ended this round. Your progress is still worth celebrating.")+'</p><div class="educationtile-result-hero"><strong>'+accuracy+'%</strong><span>Success rate</span></div><div class="educationtile-result-stats"><div class="educationtile-result-stat"><strong>'+rounds+'</strong><span>Successful rounds</span></div><div class="educationtile-result-stat"><strong>'+mistakes+'</strong><span>Mistakes</span></div><div class="educationtile-result-stat"><strong>'+minutes+':'+seconds+'</strong><span>Time played</span></div></div>'+breakdown+'<button type="button" class="games-action" data-return-games>Return to Games</button></section>';
 document.body.append(overlay);
 overlay.querySelector("[data-return-games]").addEventListener("click",async()=>{overlay.remove();state.session=null;state.question=null;state.review=null;state.view="hub";state.questionLeaving=false;await loadHub();hub.querySelector('[data-action="flashcards"]')?.focus();});
 focusDialog(overlay,()=>overlay.querySelector("[data-return-games]")?.click());
}
async function openReview(id,fromDashboard=false){
 const accountId=activeUserId(),contextPage=fromDashboard?document.getElementById("profilePage"):page;
 const contextVisible=()=>!!contextPage&&!contextPage.hidden;
 if(!contextVisible())return;
 try{
  const r=await call("get_my_educationtile_game_review",{p_session_id:id});
  if(activeUserId()!==accountId||!contextVisible())return;
  const overlay=document.createElement("div");overlay.className="educationtile-overlay";
  overlay.innerHTML='<section class="educationtile-dialog educationtile-review-dialog" role="dialog" aria-modal="true" aria-labelledby="educationtileReviewTitle" tabindex="-1"><button type="button" class="games-action" data-close>Close</button><p class="eyebrow">EDUCATIONTILE REVIEW</p><h2 id="educationtileReviewTitle">'+(r.status==="won"?"Victory":"Defeat")+' · '+esc(modeLabel(r.mode))+'</h2><p>'+esc(r.successful_rounds)+' rounds · '+esc(r.mistake_count)+' mistakes</p><div>'+(r.questions||[]).map((q,i)=>'<article style="padding:14px 0;border-top:1px solid #45536a"><strong>'+(i+1)+'. '+esc(promptText(q))+'</strong><p>'+(q.is_correct?"✓ Correct":"✕ Incorrect")+' · '+esc(q.correct_answer||"")+'</p>'+(q.explanation?'<small>'+esc(q.explanation)+'</small>':'')+'</article>').join("")+'</div></section>';
  const returnFocus=document.activeElement,restoreScroll=lockDocumentScroll();
  const close=()=>{overlay.remove();restoreScroll();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});};
  document.body.append(overlay);
  overlay.querySelector("[data-close]").addEventListener("click",close);focusDialog(overlay,close);
 }
 catch(e){if(fromDashboard)throw e;state.notice=e.message||"Review could not be loaded.";renderHub();}
}
window.initialiseFlashcards=async()=>{if(state.flashcardsModalOpen||state.flashcardsExpanded){await originalInitialise?.();originalActivate?.();return;}showHub();await loadHub();};
if(window.SwiftDictionaryFlashcards){
 const api=window.SwiftDictionaryFlashcards;
 api.activate=()=>{originalActivate?.();};
 const originalReviewGame=api.reviewGame;
 api.reviewGame=async(sessionId)=>{originalActivate?.();return originalReviewGame?.(sessionId);};
 const originalOpenReviewFromDashboard=api.openReviewFromDashboard;
 api.openReviewFromDashboard=async(...args)=>{originalActivate?.();return originalOpenReviewFromDashboard?.(...args);};
 api.openEducationTileReview=openReview;
}
window.SwiftDictionaryGames=Object.freeze({
 refresh:loadHub,
 leaveFlashcardsModal:()=>{if(state.flashcardsModalOpen||state.flashcardsExpanded)showHub();},
 showSessionLoading,
 hideSessionLoading,
 returnToGames:async()=>{
  try{await window.SwiftDictionaryFlashcards?.abandonActiveGame?.({silent:true});}
  finally{showHub();await loadHub({resumeActive:false});}
 },
 enterFlashcardsGamePage:()=>{
  const overlay=document.getElementById("gamesFlashcardsDialog");
  if(overlay)overlay.remove();
  originalDeactivate?.();document.body.classList.remove("games-flashcards-active");
  state.flashcardsModalOpen=false;state.flashcardsExpanded=true;state.view="flashcards";
  hub.hidden=true;if(app.parentElement!==page)page.appendChild(app);app.hidden=false;app.style.display="";back.hidden=false;
 },
 refreshForPreferences:async()=>{
  if(state.flashcardsModalOpen||state.flashcardsExpanded){
   await originalInitialise?.();
   originalActivate?.();
   return;
  }
  if(state.view==="educationtile")return;
  await loadHub({resumeActive:false});
 },
 reviewEducationTile:openReview
});
window.addEventListener("swift-auth-updated",()=>{
 hubLoadSequence++;preferenceRevision++;if(activeDifficultyOverlay){activeDifficultyOverlay.remove();activeDifficultyOverlay=null;}hideSessionLoading();
 state.session=null;state.question=null;state.feedback=null;state.review=null;state.overview=null;state.recent=[];
 state.notice="";state.busy=false;state.view="hub";state.activePosition=null;state.pendingReplacementKeys.clear();state.focusQuestionOnRender=false;
 document.querySelectorAll(".educationtile-overlay").forEach(overlay=>overlay.remove());
 if(!page.hidden)void loadHub();else renderHub();
});
window.addEventListener("swift-games-history-updated",()=>{if(!page.hidden&&state.view==="hub"&&!state.flashcardsModalOpen)void loadHub({resumeActive:false});else state.gamesRefreshPending=true;});
window.addEventListener("swiftdictionary:course-changed",()=>{
 preferenceRevision++;if(state.view==="hub"&&!page.hidden)void loadHub({resumeActive:false});
});
window.addEventListener("swift-course-preferences-updated",()=>{
 preferenceRevision++;if(state.view==="hub"&&!page.hidden)void loadHub({resumeActive:false});
});
if(activeUserId())void loadHub();else renderHub();
})();