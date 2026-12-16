const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const migration=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215110000_u310_japanese_translation_target_flashcards.sql"),"utf8");

test("Japanese registry row remains inactive as a course but is available as a translation target",()=>{
  assert.match(migration,/information_schema\.columns[\s\S]*?column_name in \('name','native_name'\)/i);
  assert.match(migration,/insert into public\.languages\(code,name,native_name,is_active\)[\s\S]*?values\('ja','Japanese','日本語',false\)/i);
  assert.match(migration,/insert into public\.languages\(code,is_active\)[\s\S]*?values\('ja',false\)/i);
  assert.equal((migration.match(/on conflict\(code\) do nothing/gi)||[]).length,2);
  assert.match(migration,/check \(learning_language in \('en','zh','ms'\)\)/i);
  assert.match(migration,/check \(translation_language in \('en','zh','ms','ja'\)\)/i);
});

test("Flashcard cards and game sessions accept Japanese as an inactive-course translation preference",()=>{
  assert.match(migration,/flashcard_cards_translation_language_code_check[\s\S]*?translation_language_code = any\(array\['en'::text,'zh'::text,'ms'::text,'ja'::text\]\)/i);
  assert.match(migration,/flashcard_sessions_translation_language_code_check[\s\S]*?translation_language_code = any\(array\['en'::text,'zh'::text,'ms'::text,'ja'::text\]\)/i);
  assert.equal((migration.match(/l\.code=v_translation and \(l\.is_active or l\.code='ja'\)/g)||[]).length,2);
  assert.match(migration,/v_learning not in \('en','zh','ms'\)/i);
  assert.match(migration,/v_translation not in \('en','zh','ms','ja'\)/i);
});

test("Flashcard game start snapshots the selected Japanese target language",()=>{
  assert.match(migration,/FUNCTION private\.start_my_flashcard_game_impl[\s\S]*?v_translation not in \('en','zh','ms','ja'\)/i);
  assert.ok(migration.includes("user_id,mode,difficulty,duration_seconds,learning_language_code,translation_language_code"));
  assert.ok(migration.includes("p_duration_seconds,v_learning,v_translation"));
  assert.match(migration,/return jsonb_build_object\([\s\S]*?'translation_language_code',v_translation/i);
});

test("Japanese custom Flashcards must persist their translation text",()=>{
  assert.ok(migration.includes("p_card_type='custom' and v_translation='ja'"));
  assert.ok(migration.includes("nullif(btrim(coalesce(p_translation_text,'')),'') is null"));
});

test("Existing Flashcard ownership and collection checks remain in the replacement RPC",()=>{
  for(const fragment of [
    "Authentication required",
    "private.flashcard_collections",
    "where c.id=p_collection_id and c.user_id=v_user",
    "where id=p_card_id and user_id=v_user",
    "private.flashcard_mastery",
    "private.flashcard_cards"
  ]) assert.ok(migration.includes(fragment),fragment);
});

test("Flashcard daily allowance logic remains intact",()=>{
  assert.match(migration,/current_learning_allowance_usage\(v_user,'flashcard',v_timezone\)/i);
  assert.match(migration,/daily_limit/i);
});
