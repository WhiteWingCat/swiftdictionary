const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const buildScript = fs.readFileSync("build.sh", "utf8");
const loader = fs.readFileSync("js/core/feature-loader.js", "utf8");
const lessonsCss = fs.readFileSync("lessons-ui.css", "utf8");
const games = fs.readFileSync("games.js", "utf8");
const quiz = fs.readFileSync("quiz.js", "utf8");
// Keep this contract assertion aligned with the active Games-modal runtime cache key.
const flashcards = fs.readFileSync("flashcards.js", "utf8");
const aboutMigration = fs.readFileSync("supabase/migrations/20261205130000_u332_about_acknowledgement.sql", "utf8");
const aboutRegexFixMigration = fs.readFileSync("supabase/migrations/20261205130100_u332_about_acknowledgement_regex_fix.sql", "utf8");
const historyMigration = fs.readFileSync("supabase/migrations/20261201080854_u33_phase3_educationtile_history_deletion.sql", "utf8");
const readinessInitialMigration = fs.readFileSync("supabase/migrations/20261201081952_u33_phase3_games_content_readiness.sql", "utf8");
const readinessOverviewMigration = fs.readFileSync("supabase/migrations/20261201082220_u33_phase3_games_overview_educationtile_readiness.sql", "utf8");
const previewSchemaMigration = fs.readFileSync("supabase/migrations/20261201090000_u33_phase4_staging_preview_content_bank.sql", "utf8");
const previewMetadataMigration = fs.readFileSync("supabase/migrations/20261201090500_u33_phase4_preview_overview_metadata.sql", "utf8");
const stagingPreviewSeed = fs.readFileSync("ops/staging/educationtile-preview-seed.sql", "utf8");
const mock = fs.readFileSync("mock-testing.js", "utf8");
const correctAnswerMigration = fs.readFileSync("supabase/staging-only/20261202_u33_phase4_educationtile_correct_answer_feedback.sql", "utf8");
const recentGamesMetadataMigration = fs.readFileSync("supabase/migrations/20261202091812_u33_games_recent_language_metadata.sql", "utf8");
const exposureRotationMigration = fs.readFileSync("supabase/migrations/20261203045251_u33_educationtile_exposure_first_rotation.sql", "utf8");
const gamesCompletionExemptionMigration = fs.readFileSync("supabase/staging-only/20261203_u33_staging_games_completion_exemption.sql", "utf8");
const educationTilePacks = fs.readdirSync("content/educationtile").filter(file => file.endsWith(".draft.json")).map(file => JSON.parse(fs.readFileSync("content/educationtile/" + file, "utf8")));

test("U3.3.2 requires a cross-device About acknowledgement for existing and new accounts", () => {
  assert.match(html, /id="swiftAboutBackdrop"[^>]*hidden/);
  assert.match(html, /AI-assisted tools/);
  assert.match(html, /AI-generated information and suggestions are not guaranteed to be entirely accurate/);
  assert.ok(html.includes("requireSwiftAboutAcknowledgement(nextUser)"));
  assert.match(html, /page_key:SWIFT_ABOUT_PAGE_KEY/);
  assert.match(html, /about:2026-12-05/);
  assert.match(html, /swiftAboutFooterLink/);
  assert.match(aboutMigration, /learning_page_introduction_preferences_page_key_check/);
  assert.ok(aboutMigration.includes("about:[0-9]{4}-[0-9]{2}-[0-9]{2}"));
  assert.match(aboutMigration, /add constraint[\s\S]*page_key/);
  assert.ok(aboutRegexFixMigration.includes("[.]"));
});

test("Flashcards feedback exposes a working manual Next round action without changing automatic timing", () => {
  assert.ok(flashcards.includes('phaseAction.disabled=false;phaseAction.textContent=uiText("Next round"'));
  assert.ok(flashcards.includes('if(state.phase==="feedback"){if(state.roundTransitioning)return;clearTimeout(state.phaseTimer)'));
  assert.ok(flashcards.includes("state.phaseTimer=setTimeout(showMemory,ROUND_FEEDBACK_MS)"));
});

test("Flashcards navigation is presented as Games in all supported UI labels", () => {
  assert.match(html, /data-page="flashcards"[^>]*>[\s\S]*?<span>Games<\/span>/);
  assert.match(html, /flashcards:"Games"/);
  assert.match(html, /flashcards:"游戏"/);
  assert.match(html, /flashcards:"Permainan"/);
  assert.match(html, /id="flashcardsHeading">Games</);
});

test("Games feature is loaded on demand, hides inactive subviews and preserves preference refresh", () => {
  assert.match(loader, /flashcards:\s*Object\.freeze\(\{\s*scripts:\s*Object\.freeze\(\["flashcards\.js\?v=3\.2.1-p57",\s*"games\.js\?v=3\.3.0-p66"\]\)/);
  assert.match(html, /feature-loader\.js\?v=3\.2\.1-p65/);
  assert.match(buildScript, /feature-loader\[.\]js[\s\S]*p65/);
  assert.match(buildScript, /flashcards\[.\]js[\s\S]*p57/);
  assert.match(buildScript, /games\[.\]js[\s\S]*p66/);
  assert.match(html, /await window\.initialiseFlashcards\?\.\(\)/);
  assert.match(html, /window\.SwiftDictionaryGames\?\.refreshForPreferences/);
  assert.match(games, /refreshForPreferences:async\(\)=>/);
  assert.match(games, /api\.activate=\(\)=>\{originalActivate\?\.\(\);\}/);
  assert.match(games, /state\.flashcardsModalOpen/);
  assert.match(games, /if\(!state\.flashcardsModalOpen&&!state\.flashcardsExpanded&&app\.parentElement!==page\)page\.appendChild\(app\)/);
  assert.match(games, /window\.initialiseFlashcards=async\(\)=>\{if\(state\.flashcardsModalOpen\|\|state\.flashcardsExpanded\)/);
  assert.match(games, /api\.reviewGame=async\(sessionId\)=>\{originalActivate\?\.\(\);return originalReviewGame\?\.\(sessionId\);\}/);
  assert.match(games, /#gamesHub\[hidden\]\{display:none!important\}/);
  assert.match(games, /#flashcardsApp\[hidden\]\{display:none!important\}/);
  assert.match(games, /REPLACEMENT_VISIBLE_MS=11520/);
  assert.match(games, /ANSWER_REVEAL_MS=5000/);
  assert.match(games, /QUESTION_EXIT_MS=520/);
  assert.match(games, /educationtile-board-frame/);
  assert.match(games, /educationtile-gameover-backdrop/);
  assert.match(games, /educationtile-result-dialog/);
  assert.match(games, /void resumePendingReplacement\(state\.session,tile,accountId\)/);
  assert.match(games, /pendingReplacementKeys:new Set\(\)/);
  assert.match(games, /pendingReplacementKeys\.has\(key\)/);
  assert.doesNotMatch(games, /pendingReplacementKey=null/);
  assert.match(games, /focusTarget:null/);
  assert.match(games, /educationtile-feedback-panel/);
  assert.match(games, /state\.feedback\.correct_answer/);
  assert.match(games, /function openDifficultyDialog\(\)/);
  assert.match(games, /Choose your difficulty/);
  assert.match(games, /Ready\?/);
  assert.match(games, /Pick a Tile!/);
  assert.match(games, /state\.view="flashcards";/);
  assert.match(games, /back\.hidden=false;/);
  assert.match(games, /async function showFlashcards\(\)[\s\S]*?state\.flashcardsModalOpen=true;[\s\S]*?focusDialog\(overlay,close\);/);
  assert.match(games, /enterFlashcardsGamePage:\(\)=>\{\s*const overlay=document\.getElementById\("gamesFlashcardsDialog"\)/);
  assert.doesNotMatch(games, /enterFlashcardsGamePage:\(\)=>\{\s*if\(state\.flashcardsModalOpen\)return;/);
  assert.match(flashcards, /window\.SwiftDictionaryGames\?\.enterFlashcardsGamePage\?\.\(\)/);
  assert.match(flashcards, /let mount=document\.getElementById\("flashcardsApp"\)/);
  assert.doesNotMatch(html, /quizEl\("flashcardsApp"\)\.hidden=!flashcardsSupported/);
  assert.match(games, /flashcardsExpanded/);
  assert.match(games, /#gamesHub\.has-question \.educationtile-layout\{display:grid/);
  assert.match(games, /educationtile-feedback-answer/);
  assert.match(games, /games-activity-grid\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
  assert.match(games, /games-card-heading\{display:flex;align-items:center/);
  assert.match(games, /Course: '\+esc\(languageLabel\(x\.learning_language_code\)\)/);
  assert.match(games, /Translation: '\+esc\(languageLabel\(x\.translation_language_code\)\)/);
  assert.match(games, /height:clamp\(460px,58vh,620px\)/);
  assert.match(games, /educationtile-tile\{background:#2b1738;border:1px solid #ed9ad0;color:#fff/);
  assert.match(games, /function animateBoardReflow\(previousRect\)/);
   assert.match(games,/if\(\(firstBoardForSession\|\|state\.enteringGame\|\|state\.boardEntrancePending\)&&!state\.introPlaying\)\{/);
   assert.match(games,/state\.renderedSessionId=s\.session_id;state\.boardEntrancePending=false;animateBoardPanel\("enter"\);animateTileSet\("enter"\);/);
  assert.match(games, /getElementById\("u33-games-styles-p35"\)/);
  assert.match(games, /st\.id="u33-games-styles-p35"/);
  assert.doesNotMatch(games, /animateTileSet\("question-open"\)/);
  assert.ok(games.includes("@keyframes educationtile-board-slide-left{from{opacity:1"));
  assert.doesNotMatch(games, /animateTileSet\("question-close"\)/);
  assert.doesNotMatch(games, /animateBoardPanel\(state\.question\?"question-open":"question-close"\)/);
  assert.match(games, /state\.boardEntrancePending=true/);
  assert.match(games, /function animateBoardPanel\(kind\)/);
  assert.match(games, /frame\.dataset\.motionPlayed=kind/);
  assert.match(games, /educationtile-board-panel-entering/);
  assert.match(games, /educationtile-board-panel-transition/);
  assert.match(games, /function playTileMotion\(element,frames,options,fallbackClass\)/);
  assert.match(games, /tile\.animate\(frames/);
  assert.match(games, /frame\.dataset\.motionPlayed=kind/);
  assert.match(games, /tile\.dataset\.feedbackMotion="pop"/);
  assert.match(games, /tile\.dataset\.feedbackMotion="shake"/);
  assert.match(games, /educationtile-answer button\[aria-pressed/);
  assert.match(games, /42-\(i%10\)\*1\.7/);
  assert.match(games, /function animateTileStateChanges\(previousStates\)/);
  assert.match(games, /educationtile-tile-entering/);
  assert.match(games, /educationtile-tile-exiting/);
  assert.match(games, /educationtile-tile-pop/);
  assert.match(games, /educationtile-tile-shake/);
  assert.match(games, /educationtile-tile-replacement-pop/);
  assert.match(games, /@keyframes educationtile-tile-enter/);
  assert.match(games, /@keyframes educationtile-tile-exit/);
  assert.match(games, /@keyframes educationtile-tile-pop/);
  assert.match(games, /@keyframes educationtile-tile-shake/);
  assert.match(games, /@keyframes educationtile-tile-replacement-pop/);
  assert.match(games, /tile\.dataset\.motionPlayed=kind/);
  assert.match(games, /tile\.dataset\.feedbackMotion="replacement-pop"/);
  assert.match(games, /before==="correct_waiting_replacement"&&after==="available"/);
  assert.match(games, /after==="incorrect_locked"/);
  assert.match(games, /after==="correct_waiting_replacement"/);
  assert.match(games, /function animateQuestionPanel\(entering\)/);
  assert.match(games, /panel\.animate\(frames/);
  assert.match(games, /Enter the complete word/);
  assert.match(games, /const submittedText=state\.answerText\.trim\(\)/);
  assert.doesNotMatch(games, /missingLetterModel|completedMissingLetterAnswer|educationtile-single-blank/);
  assert.match(games, /String\(state\.answerChoice\?\?""\)===String\(o\.id\?\?""\)/);
  assert.match(games, /educationtile-choice\.is-selected/);
  assert.match(games, /data-selected=/);
  assert.match(games, /educationtile-choice\.is-selected::after/);
  assert.match(games, /outline:2px solid #ffd1eb!important/);
  assert.match(games, /function lockDocumentScroll\(\)/);
  assert.match(games, /width:min\(1320px,calc\(100vw - 32px\)\)/);
  assert.match(games, /frame\.animate\(frames/);
  assert.match(games, /prefers-reduced-motion: reduce/);
  assert.match(games, /e\.key==="Enter"/);
});

test("Daily Learning drawer has explicit open/close motion independent of Supabase environment", () => {
  assert.match(loader, /dailyLearning:[\s\S]*?lessons-ui\.css\?v=3\.1\.0-p4/);
  assert.match(lessonsCss, /#dailyActivityReader\.open \.daily-activity-modal\{transform:translateX\(0\);opacity:1\}/);
  assert.match(lessonsCss, /transition:transform \.5s cubic-bezier\(\.16,1,\.3,1\),opacity \.42s ease/);
  assert.match(lessonsCss, /#dailyActivityReader\.closing \.daily-activity-modal\{transform:translateX\(-100%\);opacity:\.6\}/);
  assert.match(lessonsCss, /prefers-reduced-motion:reduce/);
});

test("EducationTile uses only the authenticated RPC surface", () => {
  for (const rpc of [
    "get_my_games_overview", "get_my_games_recent", "get_my_active_educationtile_game",
    "start_my_educationtile_game", "present_my_educationtile_question",
    "submit_my_educationtile_answer", "replace_my_educationtile_tile",
    "get_my_educationtile_game_review", "abandon_my_educationtile_game"
  ]) assert.ok(games.includes(rpc), "missing RPC: " + rpc);
  assert.doesNotMatch(games, /\.from\(["']private\.educationtile_/);
  assert.doesNotMatch(games, /service_role|secret_key/i);
});

test("Switching from an active EducationTile session to Flashcards abandons without charging", () => {
  assert.match(games, /call\("abandon_my_educationtile_game",\{p_session_id:active\.session_id\}\)/);
  assert.match(games, /state\.pendingReplacementKeys\.clear\(\)/);
});

test("Starting EducationTile abandons and clears an active Flashcards client session", () => {
  assert.match(flashcards, /async function abandonActiveGame\(\{notice=true\}=\{\}\)/);
  assert.match(flashcards, /timerApi\.abandonActiveGame=async/);
  assert.match(flashcards, /state\.phase="idle";state\.roundTransitionDeadline=null;state\.notice=""/);
  assert.match(games, /flashcardsApi\.abandonActiveGame\(\{silent:true\}\)/);
  assert.match(games, /if\(activeUserId\(\)!==accountId\)return/);
  assert.match(games, /flashcardsApi\.deactivate\?\.\(\)/);
  assert.match(mock, /getSessionStatuses/);
});

test("EducationTile answer flow sends an opaque attempt token and server-evaluated answer", () => {
  assert.match(games, /p_attempt_token:q\.attempt_token/);
  assert.match(games, /p_answer:answer/);
  assert.doesNotMatch(games, /correct_option_id|accepted_answers|expected_boolean/);
});

test("EducationTile recent results are integrated into Dashboard Daily History", () => {
  assert.match(html, /get_my_games_recent",\{p_limit:50\}/);
  assert.match(html, /dashboardEducationTileGames/);
  assert.match(html, /dashboardEducationTileAccuracy/);
  assert.match(html, /50 most recent completed Games sessions/);
  assert.match(recentGamesMetadataMigration, /translation_language_code/);
  assert.match(recentGamesMetadataMigration, /private\.educationtile_sessions/);
  assert.match(recentGamesMetadataMigration, /set search_path to ''/i);
  assert.match(html, /gamesRows:gamesRecentQ\.error/);
  assert.match(html, /data-dashboard-educationtile-review/);
  assert.match(html, /reviewEducationTile\?\.\(sessionId,true\)/);
  assert.match(html, /beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced",endless:"Endless"/);
  assert.match(games, /openReview\(id,fromDashboard=false\)/);
  assert.match(html, /renderGroup\("games","Games"/);
  assert.match(html, /9-Tile Challenge/);
  assert.match(html, /Played: "\+escapeHTML\(dateTimeLabel\(item\.at\)\)/);
});

test("shared Games allowance is reflected in Dashboard progress and allowance cards", () => {
  assert.match(html, /activity_type:"games",used_count:Number\(flashcardAllowanceQ\.data\.used_count\)/);
  assert.match(html, /games:maximum=>"Complete "\+maximum\+" Flashcards or EducationTile games today\."/);
});

test("Lazy-loaded Games and Flashcards scripts parse as valid JavaScript", () => {
  for (const [filename, source] of [["games.js", games], ["flashcards.js", flashcards]]) {
    assert.doesNotThrow(() => new vm.Script(source, { filename }));
  }
});

test("inline application scripts remain syntactically valid", () => {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1].trim())
    .filter(Boolean);
  assert.ok(scripts.length > 0, "expected inline application scripts");
  scripts.forEach((source, index) => {
    assert.doesNotThrow(() => new vm.Script(source, { filename: "index-inline-" + index + ".js" }));
  });
});

test("Delete Learning History includes EducationTile sessions and exposure", () => {
  assert.match(historyMigration, /delete from private\.educationtile_question_exposure where user_id=v_user/i);
  assert.match(historyMigration, /delete from private\.educationtile_sessions where user_id=v_user/i);
  assert.match(historyMigration, /Recent authentication required to delete learning history/);
  assert.match(html, /Games history \(Flashcards and EducationTile\)/);
});


test("Games enables a clearly labelled pending-review staging preview without approving its content", () => {
  assert.match(games, /educationtileReady=mode=>/);
  assert.match(games, /difficulty_ready/);
  assert.match(games, /STAGING PREVIEW · PENDING HUMAN REVIEW/);
  assert.match(games, /pending human review and are not approved for production/);
  assert.match(games, /preview_only/);
  assert.match(games, /Play Preview/);
  assert.match(games, /Preview question ID:/);
  assert.match(games, /EducationTile is being prepared for this language pair/);
  assert.match(games, /Coming soon/);
  assert.match(readinessOverviewMigration, /v_available/);
  assert.match(readinessOverviewMigration, /'difficulty_ready'/);
  assert.match(readinessOverviewMigration, /set search_path to ''/i);
  assert.match(readinessInitialMigration, /create or replace function private\.get_my_games_overview_impl/);
  assert.match(previewSchemaMigration, /source_revision integer/);
  assert.ok(previewSchemaMigration.includes("check (status in ('draft','preview','approved','retired'))"));
  assert.match(previewSchemaMigration, /review_status text not null default 'pending'/);
  assert.ok(previewSchemaMigration.includes("status in (''approved'',''preview'')"));
  assert.doesNotMatch(previewSchemaMigration, /insert into private\\.educationtile_question_bank/i);
  assert.match(stagingPreviewSeed, /MANUAL STAGING-ONLY SEED/);
  assert.match(stagingPreviewSeed, /status='preview'/);
  assert.match(stagingPreviewSeed, /review_status='pending'/);
  assert.match(previewMetadataMigration, /preview_question_count/);
});

test("Games clears account-scoped state and ignores stale account responses", () => {
  assert.match(games, /swift-auth-updated/);
  assert.match(games, /activeUserId\(\)!==accountId/);
  assert.match(games, /state\.recent=\[\]/);
  assert.match(mock, /get_my_games_overview/);
  assert.match(mock, /seedEducationTileHistory/);
  assert.match(mock, /correct_answer:question\.correct_answer/);
});

test("EducationTile resumes the five-second replacement after a refresh", () => {
  assert.match(games, /resumePendingReplacement/);
  assert.match(games, /tile\.answered_at/);
  assert.match(games, /replace_my_educationtile_tile/);
});


test("Question focus and reduced-motion preferences are respected", () => {
  assert.match(games, /focusQuestionOnRender/);
  assert.match(games, /\[data-option\], \[data-bool\], #educationtileTextAnswer/);
  assert.match(games, /educationtile-feedback,\.educationtile-gameover-text/);
  assert.match(games, /prefers-reduced-motion:reduce/);
});

test("The latest applied staging readiness migration is tracked", () => {
  assert.match(readinessOverviewMigration, /v_difficulty_ready/);
  assert.match(readinessOverviewMigration, /'endless'/);
  assert.match(readinessOverviewMigration, /set search_path to ''/i);
  assert.match(mock, /seedEducationTileReadiness/);
  assert.match(mock, /present_my_educationtile_question/);
  assert.match(mock, /replace_my_educationtile_tile/);
});

test("Games overview exposes only per-type readiness counts for the selected language pair", () => {
  assert.match(readinessOverviewMigration, /'educationtile'/);
  assert.match(readinessOverviewMigration, /'available'/);
  assert.match(readinessOverviewMigration, /'difficulty_ready'/);
  assert.match(readinessOverviewMigration, /count\(distinct question_id\)/i);
  assert.match(readinessOverviewMigration, /question_type in \('Q','T','L','B'\)/i);
  assert.doesNotMatch(readinessOverviewMigration, /correct_option_id|accepted_answers|expected_boolean/);
  assert.match(games, /educationtileReady=mode=>/);
  assert.match(games, /swift-course-preferences-updated/);
  assert.match(games, /swiftdictionary:course-changed/);
});


test("An open EducationTile question remains resumable after returning to the Games hub", () => {
  assert.match(games, /function enterActiveSession\(active\)/);
  assert.match(games, /tile\.question=\{\.\.\.q\}/);
  assert.match(games, /if\(state\.session\)\{enterActiveSession\(state\.session\);return;\}/);
  assert.match(games, /get_my_active_educationtile_game/);
});


test("EducationTile starts centered, keeps tiles visible during question open and preserves the board on close", () => {
  assert.match(games,/layout\.insertAdjacentHTML\("beforeend",questionMarkup\(state\.question,!previousHadQuestion\)\)/);
  assert.match(games, /@keyframes educationtile-in-mobile\{from\{opacity:0;transform:translateY\(-38px\)/);
  assert.match(games, /educationtile-question\{animation:educationtile-in-mobile/);
  assert.doesNotMatch(games, /state\.question&&!previousHadQuestion\?\x27 educationtile-tile-motion/);
   assert.ok(games.includes("const sameSession=!!previousFrame&&state.renderedSessionId===s.session_id"));
   assert.match(games,/tile\.textContent=t\.state===/);
   assert.doesNotMatch(games,/nextTree|nextFrame|liveShell/);
   assert.match(games,/frame\.getAnimations\(\)\.forEach\(animation=>animation\.cancel\(\)\)/);
   assert.match(games,/tile\.onclick=\(\)=>present\(Number\(tile\.dataset\.position\)\)/);
  assert.match(games, /opacity:1!important/);
  assert.match(games, /#gamesHub\.has-question \.educationtile-board-frame\{width:min\(100%,280px\)/);
  assert.match(games, /#gamesHub\.has-question \.educationtile-board\{max-width:264px/);
  assert.match(games, /function focusDialog\(overlay,onEscape\)/);
  assert.match(games, /event\.key==="Escape"/);
  assert.match(games, /event\.key!=="Tab"/);
  assert.match(games, /\.educationtile-question\{min-width:0;max-height:none;overflow:visible/);
  assert.match(games, /aria-live="polite" aria-atomic="true"/);
});

test("EducationTile difficulty selection is custom UI and the board reflows smoothly", () => {
  assert.doesNotMatch(games, /<select id="educationtileMode"/);
  assert.match(games, /educationtile-mode-option/);
  assert.match(games, /data-start-mode/);
  assert.match(games, /data-previous/);
  assert.match(games, /data-next/);
  assert.match(games, /transition:grid-template-columns \.55s cubic-bezier/);
  assert.match(games, /transition:transform \.55s cubic-bezier/);
});


test("EducationTile wrong-answer feedback returns the server-evaluated correct answer", () => {
  assert.match(correctAnswerMigration, /v_correct_answer/);
  assert.match(correctAnswerMigration, /'correct_answer',v_correct_answer/);
  assert.match(correctAnswerMigration, /already_submitted/);
  assert.match(games, /correct_answer:result\.correct_answer/);
  assert.match(games, /Correct answer/);
});

test("EducationTile L prompts mask multiple letters in longer words", () => {
  const lQuestions = educationTilePacks.flatMap(pack => pack.questions.filter(question => question.question_type === "L" && (question.accepted_answers?.[0]?.length || 0) >= 5));
  assert.ok(lQuestions.length >= 30, "expected longer-word L questions across the packs");
  assert.ok(lQuestions.some(question => (question.prompt_learning.match(/[＿_]/g) || []).length >= 2), "longer words should contain multiple missing positions");
  assert.ok(lQuestions.every(question => question.accepted_answers?.length), "every L prompt retains its accepted answer variants");
});

test("Games uses a vertical activity stack, an in-page Flashcards view and a centered difficulty carousel", () => {
  assert.match(games, /class="games-activity-grid"/);
  assert.match(games, /grid-template-columns:minmax\(0,1fr\)!important/);
  assert.match(games, /games-card-heading\{display:flex;align-items:center/);
  assert.doesNotMatch(games, /id="gamesFlashcardsMount"/);
  assert.ok(games.indexOf('class="games-recent"') > games.indexOf('class="games-activity-grid"'), "Recent Games must follow both game cards");
  assert.match(games, /state\.view="flashcards";/);
  assert.match(games, /back\.hidden=false;/);
  assert.match(games, /function openHowToPlayDialog\(game\)/);
  assert.match(games, /educationtile-difficulty-dialog/);
  assert.match(games, /data-start-mode/);
  assert.match(games, /data-previous/);
  assert.match(games, /data-next/);
  assert.match(games, /educationtile-difficulty-cancel/);
});


test("U3.3 follow-up feedback requirements are represented in the client", () => {
  assert.match(games, /educationtile-board-slide-left/);
  assert.match(games, /educationtile-board-slide-right/);
  assert.match(games, /@keyframes educationtile-board-slide-right\{from\{opacity:1/);
  assert.match(games, /@keyframes educationtile-board-mobile-down\{from\{opacity:1/);
  assert.match(games, /frames=reduced\?\[\{opacity:1,transform:"scale\(\.98\)"\},\{opacity:1,transform:"scale\(1\)"\}\]/);
  assert.match(games, /educationtile-question-fade-in/);
  assert.match(games, /educationtile-question-fade-out/);
  assert.match(games, /playAnnouncementSequence/);
  assert.match(games, /educationtile-review-dialog/);
  assert.match(html, /renderGroup\("games","Games"/);
  assert.match(html, /gamesRows:gamesRecentQ/);
  assert.doesNotMatch(flashcards, /uiText\("Recent games"/);
});


test("L question renderer asks for the complete word in one input", () => {
  assert.match(games, /educationtile-complete-word/);
  assert.match(games, /placeholder="Type the complete word"/);
  assert.match(games, /const submittedText=state\.answerText\.trim\(\)/);
  assert.doesNotMatch(games, /missingLetterModel|completedMissingLetterAnswer|educationtile-single-blank|data-missing-letter-index/);
  assert.match(mock, /w＿t＿r/);
  assert.match(mock, /answer\.text==="water"/);
});

test("Dashboard Games history identifies game, course, difficulty or mode, and date/time", () => {
  assert.match(html, /renderGroup\("games","Games"/);
  assert.match(html, /dashboardLanguageLabel\(row\.learning_language_code\|\|"en"\)/);
  assert.match(html, /dashboardLanguageLabel\(row\.translation_language_code\|\|"en"\)/);
  assert.match(html, /Mode: /);
  assert.match(html, /Played: "\+escapeHTML\(dateTimeLabel\(item\.at\)\)/);
});


test("Flashcards setup, Weak Memory and in-page game view use the Games visual system", () => {
  assert.match(games, /state\.view="flashcards";/);
  assert.match(games, /back\.hidden=false;/);
  assert.match(flashcards, /flashSetupTitle/);
  assert.match(flashcards, /modeDescription\(mode\)/);
  assert.match(flashcards, /Review Weak Memory/);
  assert.match(flashcards, /Revisit words and expressions you missed/);
  assert.match(games, /Translation language:<\/strong>/);
  assert.match(games, /Return to Games/);
  assert.match(flashcards, /flash-game-mode-heading/);
  assert.match(flashcards, /closeOverlay\(\);\s*overlayRoot\.hidden=false;\s*overlayRoot\.innerHTML=.*Loading game review/);
  assert.match(flashcards, /flash-round-transition/);
  assert.match(flashcards, /weakMemoryDescription\(card\)/);
  assert.match(flashcards, /flash-review-detail\{background:radial-gradient/);
  assert.match(flashcards, /flashcardsStyles-p20/);
  assert.match(flashcards, /overlayRoot\.hidden=true/);
  assert.match(flashcards, /timerApi\.deactivate=\(\)=>\{\s*closeOverlay\(\)/);
  assert.match(flashcards, /flash-review-modal #flashReviewDetail/);
  assert.match(flashcards, /flash-review-tab\[data-value=word\].*linear-gradient/);
  assert.match(flashcards, /flash-memory\{background:radial-gradient/);
  assert.match(html, /#profilePage \.dashboard-flashcard-review-button/);
  assert.match(flashcards, /(:is\(#flashcardsPage,\.games-flashcards-dialog\)|#flashcardsPage) \.flash-game\{max-width:980px/);
  assert.match(html, /dashboard-flashcard-review-button/);
});

test("Dashboard EducationTile analytics are distinct from chronological Daily History", () => {
  assert.match(html, /id="dashboardEducationTileSection"/);
  assert.match(html, /Successful rounds/);
  assert.match(html, /Mistakes made/);
  assert.match(html, /Answer accuracy/);
  assert.match(html, /Win rate/);
  assert.match(html, /Daily History continues to show today's chronological activity/);
  assert.match(html, /educationTileGames\.filter\(row=>row\.status==="won"\)/);
});

test("Dashboard Games history uses the supported recent-games limit", () => {
  assert.match(html, /get_my_games_recent",\{p_limit:50\}/);
});


test("Recent Games normalizes the database game_type field before rendering game-specific review actions", () => {
  assert.match(games, /state\.recent=\(r\?\.items\|\|o\?\.recent\|\|\[\]\)\.map\(item=>\(\{\.\.\.item,game:item\.game\|\|item\.game_type\}\)\)/);
  assert.match(games, /data-flashcard-review=/);
  assert.match(games, /data-review=/);
});

test("Flashcards gameplay and recall setup retain their backgrounds when mounted inside the Games dialog", () => {
  assert.match(games, /games-flashcards-dialog #flashcardsApp \.flash-game\{[^}]*background:radial-gradient/);
  assert.match(games, /games-flashcards-active \.flash-overlay-root \.flash-modal\{background:radial-gradient\(circle at 92% 0,#f472b620,transparent 36%\),linear-gradient\(145deg,#352044,#1d2038 70%,#19162d\)!important/);
  assert.match(games, /games-flashcards-dialog #flashcardsApp \.flash-home>\.flash-section\{[^}]*background:radial-gradient/);
  assert.match(games, /:is\(#flashcardsPage,\.games-flashcards-dialog\) #flashcardsApp \.flash-game-mode-heading,:is\(#flashcardsPage,\.games-flashcards-dialog\) #flashcardsApp \.flash-banner\{display:none!important\}/);
});

test("Flashcards session fixes preserve completion feedback and return to the Games hub", () => {
  assert.match(flashcards, /overlayRoot\.hidden=false;\s*overlayRoot\.innerHTML=.*Time's Up!/s);
  assert.match(flashcards, /SwiftDictionaryGames\?\.returnToGames/);
  assert.match(games, /returnToGames:async/);
  assert.match(games, /document\.getElementById\("gamesFlashcardsDialog"\)\?\.remove\(\)/);
  assert.match(flashcards, /swift-games-history-updated/);
  assert.match(games, /get_my_games_recent/);
});

test("Games prompts use custom scrolling and show a loading prompt for both games", () => {
  assert.match(games, /games-session-loading/);
  assert.match(games, /showSessionLoading\("EducationTile"\)/);
  assert.match(games, /Preparing your \"\+gameName\+\" session/);
  assert.match(flashcards, /showSessionLoading\?\.\("Flashcards"\)/);
  assert.match(games, /scrollbar-color:#bd70b8/);
  assert.match(games, /width:min\(850px,100%\)!important/);
  assert.match(games, /\.games-flashcards-dialog \.flash-banner\{display:none!important\}/);
});


test("EducationTile rotates to least-served unique questions before applying the source-mix tie-break", () => {
  for (const fragment of [
    "create or replace function private.present_my_educationtile_question_impl",
    "SECURITY DEFINER",
    "SET search_path TO ''",
    "auth.uid()",
    "private.educationtile_question_uses",
    "order by coalesce(e.served_count,0)",
    "v_preferred_source",
    "e.last_served_at nulls first",
    "insert into private.educationtile_question_exposure",
    "on conflict(user_id,question_id,question_revision) do update",
    "'technical_stop','reason','question_pool_exhausted','settled',false"
  ]) assert.ok(exposureRotationMigration.toLowerCase().includes(fragment.toLowerCase()), "missing migration contract: " + fragment);
  assert.doesNotMatch(exposureRotationMigration, /correct_option_id|accepted_answers|expected_boolean/i);
});

test("Weak Memory indexes invalidate when language banks are populated in place", () => {
  assert.match(flashcards, /const sourceLengths=sourceRefs\.map\(source=>Array\.isArray\(source\)\?source\.length:0\)/);
  assert.match(flashcards, /sourceLengths\.every\(\(length,index\)=>length===cached\.sourceLengths\[index\]\)/);
  assert.match(flashcards, /reviewWordIndexCache\.set\(language,\{sourceRefs,sourceLengths,index\}\)/);
});


test("EducationTile renders selected translations and Chinese Pinyin",()=>{
 assert.ok(games.includes("questionTranslationMarkup"));
 assert.ok(games.includes("educationtile-translation"));
 assert.ok(games.includes("questionPinyinMarkup"));
 assert.ok(games.includes("SwiftDictionaryPinyin"));
 assert.ok(games.includes("optionTranslationMarkup"));
 assert.ok(html.includes("SwiftDictionaryPinyin = Object.freeze"));
 assert.ok(mock.includes("translation_prompt"));
 assert.ok(mock.includes("translation_text"));
});

test("Recent Games supports pagination beyond ten entries",()=>{
 assert.ok(games.includes("p_limit:50"));
 assert.ok(games.includes("games-recent-pagination"));
 assert.ok(games.includes('data-recent-page="previous"'));
 assert.ok(games.includes('data-recent-page="next"'));
});

test("Flashcards completion returns to Games and failed saves can be retried",()=>{
 assert.ok(flashcards.includes("retry-save-results"));
 assert.ok(flashcards.includes("isGamesContext()"));
 assert.ok(flashcards.includes("state.game=game;state.finishing=false"));
 assert.ok(flashcards.includes("returnToGames"));
});

test("Weak Memory loads the language package for the selected card",()=>{
 assert.ok(flashcards.includes("SwiftDictionaryContentLoader?.ensure"));
 assert.ok(flashcards.includes("reviewDetailRequestToken"));
 assert.ok(flashcards.includes("reviewDetailCache.clear"));
});

test("Word Recall setup heading no longer has an opaque inner panel",()=>{
 assert.ok(flashcards.includes("flash-setup-modal .flash-modal-heading"));
 assert.ok(flashcards.includes("background:transparent!important"));
});

test("Staging Games QA exemption also bypasses the completion-log allowance trigger",()=>{
 assert.match(gamesCompletionExemptionMigration,/private\.is_games_test_exempt\(\)/);
 assert.match(gamesCompletionExemptionMigration,/new\.activity_type in \('flashcard','educationtile'\)/);
 assert.match(gamesCompletionExemptionMigration,/Daily learning completion limit reached/);
});

test("Games preference refreshes do not unmount an active Flashcards dialog",()=>{
 assert.ok(games.includes('!state.flashcardsModalOpen&&!state.flashcardsExpanded'));
});


test("EducationTile question content uses website scrolling and preserves viewport on answer rerenders",()=>{
 assert.match(games,/\.educationtile-question\{min-width:0;max-height:none;overflow:visible/);
 assert.match(games,/const preserveQuestionScroll=!!\(state\.question\|\|state\.feedback\)/);
 assert.match(games,/if\(preserveQuestionScroll\)window\.scrollTo\(preservedScrollX,preservedScrollY\)/);
 assert.match(games,/focus\(\{preventScroll:true\}\)/);
 assert.doesNotMatch(games,/\.educationtile-question\{[^}]*max-height:min\(76vh,760px\)[^}]*overflow:auto/);
});

test("Rapid course changes invalidate stale Games loads and block starts during refresh",()=>{
 assert.match(games,/let hubLoadSequence=0,preferenceRevision=0,activeDifficultyOverlay=null/);
 assert.match(games,/hubRefreshing:false/);
 assert.match(games,/state\.hubRefreshing=true/);
 assert.match(games,/state\.hubRefreshing=false/);
 assert.match(games,/canStart=!state\.busy&&!state\.hubRefreshing/);
 assert.match(games,/if\(state\.busy\|\|state\.hubRefreshing\)return/);
 assert.match(games,/activeDifficultyOverlay\?\.__update\?\.\(\)/);
 assert.match(games,/activeDifficultyOverlay\.__update=update/);
 assert.match(games,/enabled=ready&&allowance>0&&!state\.busy&&!state\.hubRefreshing/);
 assert.match(games,/requestSequence!==hubLoadSequence/);
 assert.match(games,/canStart=!state\.busy&&/);
 assert.match(games,/activeDifficultyOverlay\)\{activeDifficultyOverlay\.remove\(\)/);
 assert.match(games,/preferenceRevision!==startPreferenceRevision/);
 assert.match(games,/hubLoadSequence\+\+;preferenceRevision\+\+/);
});


test("Flash Recall keeps five-second feedback separate from its two-second transition for every course and recall mode",()=>{
 assert.match(flashcards,/const ROUND_TRANSITION_IN_MS = 240/);
 assert.match(flashcards,/const ROUND_TRANSITION_OUT_MS = 460/);
 assert.match(flashcards,/const ROUND_FEEDBACK_MS = 5000/);
 assert.match(flashcards,/const ROUND_TRANSITION_MS = 2000/);
 assert.match(flashcards,/state\.phaseDuration=ROUND_FEEDBACK_MS/);
 assert.match(flashcards,/setTimeout\(showMemory,ROUND_FEEDBACK_MS\)/);
 assert.match(flashcards,/phaseAction\.disabled=true/);
  assert.ok(flashcards.includes("const startedAt=performance.now(),deadline=Date.now()+ROUND_TRANSITION_MS"));
 assert.match(flashcards,/const holdDuration=Math\.max\(0,ROUND_TRANSITION_MS-entranceDuration-exitDuration\)/);
 assert.ok(flashcards.includes("const waitForPhase=duration=>new Promise(resolve=>"));
 assert.match(flashcards,/state\.roundTransitionCancel=cancel/);
 assert.match(flashcards,/if\(!await waitForPhase\(entranceDuration\)\)return;/);
 assert.match(flashcards,/overlay\.dataset\.phase="holding"/);
 assert.ok(flashcards.includes("if(!await waitForPhase(holdDuration))return"));
 assert.match(flashcards,/overlay\.dataset\.holdStartedAt=String\(performance\.now\(\)\)/);
 assert.match(flashcards,/overlay\.dataset\.phase="exiting"/);
 assert.ok(flashcards.includes("overlay.dataset.exitStartedAt=String(performance.now())"));
 assert.match(flashcards,/if\(!await waitForPhase\(exitDuration\)\)return;/);
 assert.match(flashcards,/state\.roundTransitionDeadline===deadline/);
 assert.match(flashcards,/overlay\.dataset\.feedbackStartedAt=String\(state\.feedbackStartedAt\|\|startedAt\)/);
 assert.match(flashcards,/if\(completed&&state\.game&&!state\.ending\)resumeRoundTimer\?\.\(\)/);
 assert.match(flashcards,/state\.phaseTimer=setTimeout\(showMemory,ROUND_FEEDBACK_MS\)/);
 assert.match(flashcards,/async function showMemory\(\)\{[\s\S]*?await playRoundTransition\(prepareRound\)/);
 assert.match(flashcards,/if\(state\.phase==="feedback"\)\{if\(state\.roundTransitioning\)return;state\.roundTransitioning=true;try\{await playRoundTransition\(prepareRound\)/);
});
 
test("Feature animations remain wired across Dictionary, Lessons, Quiz, Dashboard, Games and Flashcards",()=>{
 assert.match(html,/@keyframes dictionaryFilterExpand/);
 assert.match(lessonsCss,/transition:transform \.5s cubic-bezier\(\.16,1,\.3,1\),opacity \.42s ease/);
 assert.match(lessonsCss,/prefers-reduced-motion:reduce/);
 assert.match(quiz,/function quizAnimateScreen\(element\)/);
 assert.match(buildScript,/quiz[^\n]*p4/);
 assert.match(quiz,/quizAnimateScreen\(home\)/);
 assert.doesNotMatch(quiz,/if\(animate\)quizAnimateScreen\(home\)/);
 assert.match(quiz,/quiz-transition-\"\+transitionDirection/);
 assert.match(html,/@keyframes quizScreenEnter/);
 assert.match(html,/@keyframes dashboardPanelIn/);
 assert.match(html,/const databaseType=type==="games"\?"flashcard":type/);
 assert.match(html,/usageRows\.find\(item=>item\.activity_type===databaseType\)/);
 assert.match(html,/\|\|\{used_count:0\}/);
 assert.match(games,/function playTileMotion\(/);
 assert.match(games,/educationtile-tile-enter/);
 assert.match(games,/prefers-reduced-motion:reduce/);
 assert.match(flashcards,/if\(!await waitForPhase\(entranceDuration\)\)return;/);
 assert.match(flashcards,/overlay\.dataset\.phase="holding"/);
 assert.ok(flashcards.includes("if(!await waitForPhase(holdDuration))return"));
 assert.match(flashcards,/overlay\.dataset\.holdStartedAt=String\(performance\.now\(\)\)/);
 assert.match(flashcards,/if\(!await waitForPhase\(exitDuration\)\)return;/);
 assert.match(flashcards,/flash-round-transition/);
 assert.match(flashcards,/prefers-reduced-motion: reduce/);
});
