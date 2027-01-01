import fs from "node:fs";
import vm from "node:vm";

const html=fs.readFileSync("index.html","utf8");
const flashcards=fs.readFileSync("flashcards.js","utf8");
const featureLoader=fs.readFileSync("js/core/feature-loader.js","utf8");
const contentLoader=fs.readFileSync("js/core/content-loader.js","utf8");
const englishDictionary=fs.readFileSync("data/languages/english-dictionary.js","utf8");
const englishLessons=fs.readFileSync("data/languages/english-lessons.js","utf8");
if(!flashcards.includes("function blankAllOccurrences(")||!flashcards.includes("blankAllOccurrences(sentence,target.word,chinese)"))throw new Error("Sentence Recall must blank every occurrence of the target.");
const mock=fs.readFileSync("mock-testing.js","utf8");
const migration=fs.readFileSync("supabase/migrations/20261118090000_swiftdictionary_update_2_5_0_flashcards_foundation.sql","utf8");
const recallMigration=fs.readFileSync("supabase/migrations/20261118100415_flashcards_mixed_recall_and_review_history.sql","utf8");
const deletionMigration=fs.readFileSync("supabase/migrations/20261118100736_flashcards_review_history_deletion.sql","utf8");
const durationMigration=fs.readFileSync("supabase/migrations/20261119094011_swiftdictionary_update_2_5_0_flashcards_60_120_second_challenges.sql","utf8");
const reviewIndexMigration=fs.readFileSync("supabase/migrations/20261119095730_swiftdictionary_update_2_5_0_flashcard_review_session_index.sql","utf8");
const dismissalMigration=fs.readFileSync("supabase/migrations/20261124120000_swiftdictionary_update_2_8_0_flashcard_review_item_dismissal.sql","utf8");
const reviewRepairMigration=fs.readFileSync("supabase/migrations/20261127200000_swiftdictionary_update_3_0_flashcard_review_persistence_repair.sql","utf8");
const evaluationMigration=fs.readFileSync("supabase/migrations/20261127210000_swiftdictionary_update_3_0_flashcard_snapshot_evaluation_hardening.sql","utf8");
const reviewRepairTest=fs.readFileSync("supabase/tests/flashcard_review_persistence_repair.sql","utf8");
const quizDbWorkflow=fs.readFileSync(".github/workflows/quiz-db-foundation.yml","utf8");

let inlineCount=0;
for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  const attrs=match[1]||"",body=match[2]||"";
  if(/\bsrc\s*=/.test(attrs)||!body.trim())continue;
  if(/type\s*=\s*["']application\//i.test(attrs))continue;
  new vm.Script(body,{filename:"index.html inline script"});
  inlineCount++;
}
new vm.Script(flashcards,{filename:"flashcards.js"});
new vm.Script(mock,{filename:"mock-testing.js"});
if(inlineCount<1)throw new Error("No inline application script was syntax-checked.");
if(!featureLoader.includes('flashcards.js?v=3.10.0-ja55')||!featureLoader.includes('contentFeature: "flashcards"'))throw new Error("Flashcards runtime is not registered for lazy loading after content packages are ready.");
if(!flashcards.includes('classList.toggle("flashcards-active-game",!!state.game)'))throw new Error("The global site header must be hidden only while a Flashcards game session is active.");
if(/<script\b[^>]*\bsrc=["']flashcards\.js(?:\?[^"']*)?["']/i.test(html))throw new Error("Flashcards runtime must not be eagerly loaded by index.html.");
if(!/id=["']flashcardsApp["']/.test(html))throw new Error("Flashcards page mount is missing.");
if(/Flashcards are being prepared|Flashcards will become available/.test(html))throw new Error("Outdated Coming Soon copy remains.");
for(const mode of ["word","definition","translation","mixed","sentence"])if(!flashcards.includes('"'+mode+'"'))throw new Error("Missing Flash Recall mode: "+mode);
for(const [needle,label] of [
  ["const REDUCTION_STEP = 0.2","Fixed 0.2-second timing reduction"],
  ["word:{beginner:{memory:5,answer:12,memoryFloor:3,answerFloor:9}","Word Recall Beginner schedule"],
  ["word:{beginner:{memory:5,answer:12,memoryFloor:3,answerFloor:9},intermediate:{memory:5,answer:10,memoryFloor:2,answerFloor:7},advanced:{memory:3,answer:9,memoryFloor:1,answerFloor:5}","Word Recall schedules"],
  ["definition:{beginner:{memory:6,answer:5,memoryFloor:4,answerFloor:3}","Definition Recall schedules"],
  ["sentence:{beginner:{memory:7,answer:10,memoryFloor:5,answerFloor:7}","Sentence Recall schedules"],
  ["mixed:{beginner:{memory:8,answer:12,memoryFloor:6,answerFloor:9}","Mixed Recall schedules"],
  ["flash-game-clock.is-warning","20-second orange timer warning"],
  ["flash-game-clock.is-danger","10-second red timer warning"],
  ["flash-review-modal","Expanded, fixed-size weak-memory review"],
  ["flash-review-tab[data-value=word]","Recall-coloured weak-memory navigation"],
  ["state.usedQuestionKeys","No repeated question targets within a challenge"],
  ["if(!freshPools.length)return null","Stop presenting questions instead of repeating when the selected deck is exhausted"],
  ["durationSeconds","Configurable game duration"],
  ["flash-times-up-text","Animated Time's Up transition"],
  ["setTimeout(()=>saveGameResults(),2000)","Two-second end-of-game transition"],
  ["flash-duration-pill","60/120-second challenge pills beside the Flash Recall heading"],
  ["roundRecorded","Pending questions are recorded as weak memory when the challenge ends"],
  ["function uiText(en,zh)","English/Simplified Chinese Flashcards interface translation"],
  ["memory=target.definitionCueZh||target.definitionZh","Chinese Definition Recall cue"],
  ["memory=translationFor(target)","Chinese Translation Recall cue"],
  ["correct=target.pinyin","Chinese Word Recall Pinyin cue"],
  ["const sentence=(target.examples||[])[0]","Chinese Sentence Recall context"],
  ["translationFor(target)","Selected-language translation recall"],
  ["Your game results","End-of-game results prompt"],
  ["const ROUND_FEEDBACK_MS = 5000","Full five-second answer feedback period"],
  ["const ROUND_TRANSITION_MS = 2000","Separate two-second transition period"],
  ["const holdDuration=Math.max(0,ROUND_TRANSITION_MS-entranceDuration-exitDuration)","Entrance and exit are separate from the fully visible hold"],
  ["const waitForPhase=duration=>new Promise(resolve=>{","Hold uses its own phase timer"],
  ["if(!await waitForPhase(entranceDuration))return;","The transition entrance completes before the hold"],
  ['overlay.style.opacity="1";',"The transition is forced fully opaque during the hold"],
  ['overlay.dataset.phase="holding"',"The transition exposes an explicit holding phase"],
  ["if(!await waitForPhase(holdDuration))return","The transition waits for the full hold before exiting"],
  ['overlay.dataset.phase="exiting"',"The transition exposes an explicit exit phase"],
  ["if(!await waitForPhase(exitDuration))return;","The exit completes before the next round starts"],
  ["if(completed&&state.game&&!state.ending)resumeRoundTimer?.();","Next round timer begins only after the complete transition"],
  ["setTimeout(showMemory,ROUND_FEEDBACK_MS)","Next round begins only after the full feedback period"],
  ["flashMemoryGauge","Memory gauge"],
  ["flashAnswerGauge","Answer gauge"],
  ["open-review","Weak Memory review"],
  ["reorder-up","Collection ordering"],
  ["custom","Custom card support"]
])if(!flashcards.includes(needle))throw new Error("Missing "+label+".");
if(!mock.includes('name==="start_my_flashcard_game"')||!mock.includes('name==="complete_my_flashcard_game"'))throw new Error("Mock User Flashcard game RPC support is missing.");
if(!flashcards.includes('learningLanguage:data.learning_language_code||course')||!flashcards.includes('translation_language_code'))throw new Error("Flashcard sessions do not preserve their language pair.");
if(!flashcards.includes('if(language==="ms")')||!flashcards.includes("window.SWIFT_MALAY_DICTIONARY"))throw new Error("Malay dictionary-derived Flashcard content is missing.");
if(!flashcards.includes('if(learning==="ms")')||!flashcards.includes("definitionMs"))throw new Error("Flashcard support-language routing is missing Malay.");
if(!contentLoader.includes('data/languages/malay-flashcard-translations.js?v=3.0.0-ms3'))throw new Error("Malay Flashcard translation pack is not registered with the lazy content loader.");
if(!flashcards.includes("SWIFT_FLASHCARD_MALAY_SUPPORT")||!flashcards.includes("addMalayFlashcardSupport"))throw new Error("Explicit Malay Flashcard support glosses are not applied.");
if(!flashcards.includes('all=all.filter(word=>Boolean(translationFor(word)))'))throw new Error("Flashcard deck must exclude entries without Malay support text.");
if(!flashcards.includes("Malay support translations are available for"))throw new Error("Flashcard home page must show Malay support coverage.");
if(!flashcards.includes("Malay translations are not available for this Flashcard set yet."))throw new Error("Flashcard must not start with an unavailable Malay support translation.");
if(!flashcards.includes("translation_ms:card.definitionMs||card.translationMs||\"\""))throw new Error("Malay Flashcard review snapshots are missing the selected-language translation.");
const malayRuntime=fs.readFileSync("supabase/migrations/20261127160000_swiftdictionary_update_3_0_malay_flashcards_runtime.sql","utf8");
if(!malayRuntime.includes("flashcard_sessions_learning_language_code_check")||!malayRuntime.includes("flashcard_sessions_translation_language_code_check")||!malayRuntime.includes("flashcard_cards_language_code_check"))throw new Error("Malay Flashcard server-side language constraints are missing.");
if(!malayRuntime.includes("v_learning not in ('en','zh','ms')")||!malayRuntime.includes("v_translation not in ('en','zh','ms')"))throw new Error("Malay Flashcard server-side session language validation is missing.");
if(!malayRuntime.includes("values(v_user,p_mode,p_difficulty,p_duration_seconds,v_learning,v_translation)"))throw new Error("Malay Flashcard sessions do not snapshot the authenticated language pair.");
if(!html.includes('flashcard:maximum=>')||!html.includes('rpc("get_my_flashcard_allowance")')||!html.includes('rpc("get_my_quiz_availability")'))throw new Error("Profile progress/allowance integration is missing.");
if(!contentLoader.includes('data/chinese-flashcards.js?v=2.8.0-draft3')||!featureLoader.includes('flashcards.js?v=3.10.0-ja55'))throw new Error("Chinese Flashcard content or the lazy Flashcards runtime is not registered.");
if(!flashcards.includes("reviewListLimit:40")||!flashcards.includes("visibleItems=items.slice(0,Math.max(40,state.reviewListLimit||40))")||!flashcards.includes('data-action="review-load-more"')||!flashcards.includes('state.reviewListLimit=Math.max(40,state.reviewListLimit||40)+40'))throw new Error("Weak Memory must render in bounded batches and preserve responsiveness for large review histories.");
if(!flashcards.includes("function reviewItemsForMode(mode)")||!flashcards.includes("reviewItemsByModeCache.get(mode)||[]"))throw new Error("Weak Memory must reuse mode-indexed review items instead of rescanning the full history on every interaction.");
if(!flashcards.includes("allowDictionaryFallback:false")||!flashcards.includes("reviewItemsForMode(state.reviewMode).find"))throw new Error("Weak Memory detail rendering must avoid synchronous Malay gloss fallback scans and reuse the cached mode list.");
if(!flashcards.includes("cardKind?{item,cardKind}:item")||!flashcards.includes("const item=record.item")||!flashcards.includes("const item=record;"))throw new Error("Weak Memory dictionary indexes must retain source records and normalise only the selected card.");
if(!flashcards.includes("const queue=[...languages]")||!flashcards.includes("window.requestIdleCallback(warmNext,{timeout:1200})")||flashcards.includes('if(translationLanguage==="ms")malayGlossLookup();'))throw new Error("Weak Memory index warming must be spread across idle slices without eagerly building the Malay gloss fallback.");
if(!html.includes('window.addEventListener("swiftdictionary:course-changed",async(event)=>')||!html.includes("event.detail?.learningLanguage")||html.includes('document.getElementById("courseSelect").addEventListener("change",async()=>{'))throw new Error("Quiz course refresh must consume the global course-changed event after the preference write is queued.");

if(!html.includes('id="dashboardTabFavourites"')||!html.includes('id="dashboardTabProgress"')||!html.includes('id="dashboardTabHistory"')||!html.includes('id="dashboardTabAnalytics"'))throw new Error("The four Dashboard tabs are incomplete.");
if(!html.includes('get_my_lesson_practice_attempts')||!html.includes('practiceRetries')||!html.includes('data-dashboard-flashcard-review-game'))throw new Error("Practice Insights or Daily History review integration is missing.");
for(const [needle,label] of [
  ['data-dashboard-flashcard-review',"Dashboard Weak Memory entry point"],
  ['rpc("get_my_flashcard_data")',"Dashboard Flashcard statistics source"],
  ['dashboardFlashcardAccuracy',"Dashboard Flashcard accuracy statistic"],
  ['learning-banner',"Shared Lessons/Quiz banner style"],
  ['class="nav-icon"',"Icon-based main navigation"],
  ['id="dictionaryFiltersPanel"',"Inline Dictionary filter panel"],
  ['aria-controls="dictionaryFiltersPanel"',"Dictionary Filters toggle and panel relationship"]
])if(!html.includes(needle))throw new Error("Missing "+label+".");
if(flashcards.includes("id=\"flashChallengeDuration\""))throw new Error("Challenge duration must be selected beside the Flash Recall heading, not inside setup.");
if(!flashcards.includes("allowance.used_count")||!flashcards.includes("allowance.remaining"))throw new Error("Flashcards daily allowance display is missing.");
if(!migration.includes("delete from private.quiz_sessions where user_id=v_user")||!migration.includes("private.current_learning_allowance_usage(v_user,'flashcard',v_timezone)")||!migration.includes("public.get_my_flashcard_allowance()")||!migration.includes("delete from private.flashcard_mastery where user_id=v_user"))throw new Error("Server allowance or learning-history deletion integration is missing.");
if(!recallMigration.includes("private.flashcard_review_items")||!recallMigration.includes("'mixed'")||!recallMigration.includes("review_items"))throw new Error("Mixed Recall review-history migration is incomplete.");
if(!deletionMigration.includes("delete from private.flashcard_review_items where user_id=v_user"))throw new Error("Learning-history deletion does not include weak-memory records.");
if(!durationMigration.includes("duration_seconds in (60,120)")||!durationMigration.includes("p_duration_seconds")||!durationMigration.includes("v_session.duration_seconds"))throw new Error("Server-side 60/120-second challenge validation is incomplete.");
if(!reviewIndexMigration.includes("flashcard_review_items_last_session_idx")||!reviewIndexMigration.includes("last_session_id"))throw new Error("Flashcards review-session foreign-key index is missing.");
if(!flashcards.includes('$("#flashPhaseAction")')||!flashcards.includes('action==="phase-action"')||!flashcards.includes('uiText("Answer now","立即作答")')||!flashcards.includes('uiText("Next round","下一轮")'))throw new Error("Early-answer and next-round control handlers are missing.");
if(!flashcards.includes("function renderGame(mount)")||!flashcards.includes('mount.innerHTML=`<section class="flash-game">'))throw new Error("Flashcards active game renderer is missing.");
if(!flashcards.includes("function buildRoundPools(deck)")||!flashcards.includes("let roundPoolCache=null")||!flashcards.includes("const distractorCount=optionEntries.length-1"))throw new Error("Flashcards rounds must reuse pre-indexed candidates and sample distractors without rescanning the deck.");
if(!flashcards.includes("requestAnimationFrame(()=>window.requestAnimationFrame(resolve))"))throw new Error("Flashcards must commit the prepared next question before revealing it.");
if(!flashcards.includes("function questionKey(card)")||!flashcards.includes("state.usedQuestionKeys.has(questionKey(pool.candidates[pool.cursor]))")||!flashcards.includes("seenCards.has(key)"))throw new Error("Flash Recall must deduplicate normalized question prompts across card types and modes.");
for(const id of ["b-greetings-polite-expressions","b-places-getting-around"])if(!englishLessons.includes('id:"'+id+'"'))throw new Error("Missing permanent lesson for expanded Flash Recall vocabulary: "+id);
for(const word of ["thanks","excuse me","good morning","good afternoon","good evening","take care","station","market","library","hospital","restaurant","museum","entrance","exit","corner","bridge","ticket","platform"])if(!englishDictionary.includes('"word": "'+word+'"'))throw new Error("Missing expanded lesson-linked Flash Recall vocabulary: "+word);
for(const word of ["thanks","excuse me","good morning","good afternoon","good evening","take care"])if(!new RegExp('"word": "'+word+'",\\s*"lessonId": "b-greetings-polite-expressions"').test(englishDictionary))throw new Error("Missing greetings lesson link for "+word);
for(const word of ["station","market","library","hospital","restaurant","museum","entrance","exit","corner","bridge","ticket","platform"])if(!new RegExp('"word": "'+word+'",\\s*"lessonId": "b-places-getting-around"').test(englishDictionary))throw new Error("Missing places lesson link for "+word);
if(!html.includes("course-specific card banks and timed recall modes")||!html.includes("Which recall modes are available?"))throw new Error("Flashcards introduction must describe course-specific card banks and supported recall modes.");
if(!html.includes('translationLanguage==="zh"&&chineseIntroCopy[page]'))throw new Error("Simplified Chinese Quiz/Flashcards introductions are missing.");
if(!flashcards.includes("dismiss_my_flashcard_review_item")||!flashcards.includes('data-action="dismiss-review-item"')||!mock.includes("seedFlashcardData"))throw new Error("Weak-memory items need account-scoped manual dismissal in the client and mock adapter.");
if(!dismissalMigration.includes("private.dismiss_my_flashcard_review_item_impl")||!dismissalMigration.includes("security definer")||!dismissalMigration.includes("security invoker")||!dismissalMigration.includes("grant execute on function public.dismiss_my_flashcard_review_item"))throw new Error("Weak-memory dismissal RPC must use least-privilege authenticated grants.");
if(!reviewRepairMigration.includes("insert into private.flashcard_session_items")||!reviewRepairMigration.includes("insert into private.flashcard_review_items")||!reviewRepairMigration.includes("v_snapshot := v_item->'snapshot'")||!reviewRepairMigration.includes("grant execute on function private.complete_my_flashcard_game_impl(uuid,jsonb) to authenticated"))throw new Error("Flashcard completion must persist per-card review snapshots and weak-memory misses using authenticated server-side logic.");
if(!evaluationMigration.includes("v_ok := v_selected_index = v_correct_index")||!evaluationMigration.includes("correct answer does not match its saved option")||!evaluationMigration.includes("v_mode <> v_session.mode"))throw new Error("Snapshot-backed Flashcard correctness must be recomputed and validated on the server.");
for(const migration of ["20261127160000_swiftdictionary_update_3_0_malay_flashcards_runtime.sql","20261127170000_swiftdictionary_update_3_0_flashcard_support_language_snapshot.sql","20261127180000_swiftdictionary_update_3_0_flashcard_support_language_payload.sql","20261127200000_swiftdictionary_update_3_0_flashcard_review_persistence_repair.sql","20261127210000_swiftdictionary_update_3_0_flashcard_snapshot_evaluation_hardening.sql"])if(!quizDbWorkflow.includes(migration))throw new Error("Local Supabase integration must apply the complete U3.0 Flashcards migration chain: "+migration);
if(!reviewRepairTest.includes("translation_language_code'<>'ms'"))throw new Error("Flashcard review SQL regression must verify the Malay support language is preserved in a game session.");
if(!reviewRepairTest.includes("public.get_my_flashcard_game_review")||!reviewRepairTest.includes("Review weak memory")&&!reviewRepairTest.includes("v_data->'review_items'")||!reviewRepairTest.includes('"correct":true,"unanswered":false'))throw new Error("Flashcard review repair SQL regression must cover saved game review and incorrect-answer queue recovery.");
if(!html.includes('dashboardLanguageLabel(row.learning_language_code||"en")')||!html.includes('detail:"Course: "'))throw new Error("Recent Games must identify the learning course.");
if(flashcards.includes("completed before per-card review snapshots were introduced"))throw new Error("Do not incorrectly label a game as pre-review when its snapshot is simply missing.");
if(!flashcards.includes(".flash-home > .flash-section:not(.learning-auth-card)")||!flashcards.includes("flash-review-tab[data-value=translation]{background:#bd762e"))throw new Error("Flashcards panels or Translation Recall review styling are missing.");
console.log("Flashcards page checks passed; syntax-checked "+inlineCount+" inline application script(s).");