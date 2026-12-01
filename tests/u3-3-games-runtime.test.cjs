const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const loader = fs.readFileSync("js/core/feature-loader.js", "utf8");
const games = fs.readFileSync("games.js", "utf8");
const historyMigration = fs.readFileSync("supabase/migrations/20261201080854_u33_phase3_educationtile_history_deletion.sql", "utf8");

test("Flashcards navigation is presented as Games in all supported UI labels", () => {
  assert.match(html, /data-page="flashcards"[^>]*>[\s\S]*?<span>Games<\/span>/);
  assert.match(html, /flashcards:"Games"/);
  assert.match(html, /flashcards:"游戏"/);
  assert.match(html, /flashcards:"Permainan"/);
  assert.match(html, /id="flashcardsHeading">Games</);
});

test("Games feature is loaded on demand after the existing Flashcards runtime", () => {
  assert.match(loader, /flashcards:\s*Object\.freeze\(\{\s*scripts:\s*Object\.freeze\(\["flashcards\.js[^"]*",\s*"games\.js\?v=3\.3\.0-p3"\]\)/);
  assert.match(html, /await window\.initialiseFlashcards\?\.\(\)/);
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

test("EducationTile answer flow sends an opaque attempt token and server-evaluated answer", () => {
  assert.match(games, /p_attempt_token:q\.attempt_token/);
  assert.match(games, /p_answer:answer/);
  assert.doesNotMatch(games, /correct_option_id|accepted_answers|expected_boolean/);
});

test("EducationTile recent results are integrated into Dashboard Daily History", () => {
  assert.match(html, /get_my_games_recent",\{p_limit:100\}/);
  assert.match(html, /educationtileRows:gamesRecentQ\.error/);
  assert.match(html, /data-dashboard-educationtile-review/);
  assert.match(html, /renderGroup\("educationtile","EducationTile"/);
});

test("shared Games allowance is reflected in Dashboard progress and allowance cards", () => {
  assert.match(html, /activity_type:"games",used_count:Number\(flashcardAllowanceQ\.data\.used_count\)/);
  assert.match(html, /games:maximum=>"Complete "\+maximum\+" Flashcards or EducationTile games today\."/);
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
