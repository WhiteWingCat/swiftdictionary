const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

require("../quiz-typing-practice.js");
const typing = globalThis.SwiftQuizTyping;
const root = path.resolve(__dirname, "..");
const migrationDirectory = path.join(root, "supabase", "migrations");
const migrationFileNames = fs.readdirSync(migrationDirectory);
function readMigration(stableName) {
  const fileName = migrationFileNames.find(name => name.endsWith("_" + stableName + ".sql"));
  assert.ok(fileName, "Missing migration source: " + stableName);
  return fs.readFileSync(path.join(migrationDirectory, fileName), "utf8");
}

test("Quiz typing UI helper recognises only fill_blank questions", () => {
  assert.equal(typing.isTypedQuestion({question_type:"fill_blank"}), true);
  assert.equal(typing.isTypedQuestion({question_type:"knowledge"}), false);
  assert.equal(typing.isTypedQuestion(null), false);
});

test("Quiz typing answered state supports saved typed and existing MC answers", () => {
  assert.equal(typing.isAnswered({is_answered:true}), true);
  assert.equal(typing.isAnswered({selected_option_id:"A"}), true);
  assert.equal(typing.isAnswered({is_answered:false}), false);
});

test("Quiz typing input validation normalises NFC and whitespace without grading", () => {
  assert.deepEqual(typing.validateDraft("  cafe\u0301   au lait  "), {valid:true});
  assert.deepEqual(typing.validateDraft("   "), {valid:false,reason:"empty"});
  assert.deepEqual(typing.validateDraft(null), {valid:false,reason:"invalid"});
  assert.deepEqual(typing.validateDraft("😀".repeat(129)), {valid:false,reason:"too-long"});
  assert.deepEqual(typing.validateDraft("😀".repeat(128)), {valid:true});
});

test("Quiz browser code sends typed answers only through the authenticated RPC and contains no keys", () => {
  const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
  const quiz = fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  const loader = fs.readFileSync(path.join(root,"js/core/feature-loader.js"),"utf8");
  assert.ok(loader.includes('"quiz-typing-practice.js?v=3.1.0-p6"'));
  assert.ok(loader.includes('"quiz.js?v=3.4.0-p7"'));
  assert.ok(loader.includes('"quiz-ui.css?v=3.4.0-p4"'));
  assert.doesNotMatch(html, /<script[^>]+src=["\']quiz-typing-practice\.js/);
  assert.ok(quiz.includes('quizCall("save_my_quiz_typed_answer"'));
  assert.ok(quiz.includes('data-quiz-typed-save'));
  assert.ok(quiz.includes('quizCall("set_my_quiz_position"'));
  assert.ok(quiz.includes('q.question_type==="fill_blank"'));
  assert.ok(!quiz.includes("accepted_alternatives"));
  const sessionRenderStart=quiz.indexOf("function quizRenderSession");
  const reviewRenderStart=quiz.indexOf("function quizBuildResultMarkup");
  assert.ok(sessionRenderStart>=0 && reviewRenderStart>sessionRenderStart);
  assert.ok(!quiz.slice(sessionRenderStart,reviewRenderStart).includes("typed_expected_answer"));
  assert.ok(quiz.slice(reviewRenderStart).includes("typed_expected_answer"));
  assert.ok(!quiz.includes("accepted_alternatives"));
  assert.ok(!quiz.includes('quizTypedAnswer").addEventListener("keydown"'));
  assert.ok(quiz.includes("isAnswered(x)"));
  assert.ok(quiz.includes("Save your typed answer before submitting the Quiz."));
});

test("Quiz migration stores only typed correctness and private immutable key snapshots", () => {
  const migration = readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  assert.ok(migration.includes("private.quiz_typed_answer_keys"));
  assert.ok(migration.includes("private.quiz_session_typed_answer_keys"));
  assert.ok(migration.includes("snapshot_quiz_typed_answer_key"));
  assert.ok(migration.includes("prevent_quiz_session_typed_key_update"));
  assert.ok(migration.includes("typed_is_correct"));
  assert.ok(migration.includes("answered_at"));
  assert.ok(migration.includes("private.save_my_quiz_typed_answer_impl"));
  assert.ok(migration.includes("public.save_my_quiz_typed_answer"));
  assert.ok(migration.includes("normalize(p_answer,NFC)"));
  assert.ok(!/raw_answer|submitted_answer|answer_hash|normalized_response/i.test(migration));
});

test("active Quiz payload omits answer keys and correctness; completed review adds only canonical answer", () => {
  const migration = readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  const start = migration.indexOf("create or replace function private.quiz_session_payload");
  const end = migration.indexOf("$function$;",start);
  const body = migration.slice(start,end);
  const reviewStart = body.indexOf("case when p_include_review then");
  assert.ok(reviewStart > 0);
  const activePart = body.slice(0,reviewStart);
  assert.ok(activePart.includes("'is_answered'"));
  assert.ok(!activePart.includes("typed_expected_answer"));
  assert.ok(!activePart.includes("typed_is_correct"));
  const reviewPart = body.slice(reviewStart);
  assert.ok(reviewPart.includes("'typed_expected_answer'"));
  assert.ok(reviewPart.includes("'is_correct'"));
  assert.ok(!reviewPart.includes("accepted_alternatives"));
});

test("Quiz submission scores typed rows server-side and requires answered_at", () => {
  const migration = readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  const start = migration.indexOf("create or replace function private.submit_my_quiz_impl");
  const body = migration.slice(start);
  assert.ok(body.includes("q.answered_at is not null"));
  assert.ok(body.includes("q.typed_is_correct is true"));
  assert.ok(body.includes("insert into public.learning_activity_log"));
});


test("Quiz session start uses threshold-gated typed replacement with topic caps and three Chinese sentence items",()=>{
  const migration = readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  const start=migration.indexOf("create or replace function private.apply_typed_quiz_questions");
  const end=migration.indexOf("$function$;",start);
  const body=migration.slice(start,end);
  assert.ok(start>0 && end>start);
  assert.ok(body.includes("count(distinct b.question_id)"));
  assert.ok(body.includes("if v_bank_count<20 then"));
  assert.ok(body.includes("existing.question_type_snapshot"));
  assert.ok(body.includes("b.learning_language_code=v_session.learning_language_code"));
  assert.ok(body.includes("b.translation_language_code=v_session.translation_language_code"));
  assert.ok(body.includes("b.difficulty=v_slot.source_difficulty"));
  assert.ok(body.includes("v_topic_cap"));
  assert.ok(body.includes("existing.topic_id=b.topic_id"));
  assert.ok(body.includes("then 3"));
  assert.ok(body.includes("请完整写出这句话：%"));
  assert.ok(body.includes("v_candidate.prompt_pinyin"));
  assert.ok(body.includes("v_candidate.explanation_pinyin"));
  assert.ok(body.includes("q.question_type_snapshot='knowledge'"));
  assert.ok(body.includes("private.quiz_daily_question_reservations"));
  assert.ok(body.includes("private.learning_content_catalog"));
  assert.ok(!body.includes("public.learning_content_catalog"));
  assert.ok(body.includes("'fill_blank'"));
  assert.ok(!body.includes("typed_expected_answer"));
  assert.equal(migration.split("private.apply_typed_quiz_questions(v_session)").length-1,2);
  assert.ok(migration.includes("private.start_my_quiz_impl(p_difficulty," + "'en'" + ",v_translation)"));
});


test("English Beginner Quiz typed seed reaches 20 private keyed records without client answer leakage",()=>{
  const migration=readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  const index=migration.indexOf("-- English Beginner Quiz typing content");
  const bankStart=migration.indexOf("insert into private.quiz_question_bank(",index);
  const bankEnd=migration.indexOf("insert into private.quiz_typed_answer_keys(",bankStart);
  const bank=migration.slice(bankStart,bankEnd);
  assert.equal((bank.match(/u31-en-beg-[0-9]{3}/g)||[]).length,20);
  const englishRows=bank.split("\n").filter(line=>line.includes("u31-en-beg-"));
  for(const row of englishRows) assert.equal(row.split("{{blank}}").length-1,2);
  const keyStart=migration.indexOf("insert into private.quiz_typed_answer_keys(",bankEnd);
  const keyEnd=migration.indexOf("update private.quiz_question_bank",keyStart);
  const keys=migration.slice(keyStart,keyEnd);
  assert.equal((keys.match(/u31-en-beg-[0-9]{3}/g)||[]).length,20);
  assert.ok(migration.slice(keyEnd).includes("set status='approved'"));
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const lessonData=fs.readFileSync(path.join(root,"data/typing/lesson-typed-practices.js"),"utf8");
  const quiz = fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.ok(!html.includes("u31-en-beg-"));
  assert.ok(!quiz.includes("u31-en-beg-"));
  assert.ok(!lessonData.includes("u31-en-beg-"));
});


test("Chinese and Malay Beginner Quiz typed seeds also meet the private 20-item threshold",()=>{
  const migration=readMigration("swiftdictionary_update_3_1_quiz_typing_runtime");
  const marker=migration.indexOf("-- Simplified Chinese and Malaysian Standard Malay Beginner Quiz typing content");
  const bankStart=migration.indexOf("insert into private.quiz_question_bank(",marker);
  const bankEnd=migration.indexOf("insert into private.quiz_typed_answer_keys(",bankStart);
  const bank=migration.slice(bankStart,bankEnd);
  const keyStart=migration.indexOf("insert into private.quiz_typed_answer_keys(",bankEnd);
  const keyEnd=migration.indexOf("update private.quiz_question_bank",keyStart);
  const keys=migration.slice(keyStart,keyEnd);
  for(const prefix of ["u31-zh-beg-","u31-ms-beg-"]) {
    const pattern=new RegExp(prefix+"[0-9]{3}","g");
    assert.equal((bank.match(pattern)||[]).length,20,prefix+" bank rows");
    const rows=bank.split("\n").filter(line=>line.includes(prefix));
    for(const row of rows) assert.equal(row.split("{{blank}}").length-1,2,prefix+" prompt markers");
    assert.equal((keys.match(pattern)||[]).length,20,prefix+" private keys");
  }
  assert.ok(migration.slice(keyEnd).includes("set status='approved'"));
});

test("full-sentence question IDs use the sentence-level answer guidance", () => {
  assert.equal(typing.isFullSentenceQuestion({prompt_learning:"请完整写出这句话：{{blank}}"}), true);
  assert.equal(typing.isFullSentenceQuestion({prompt_learning:"请完整写出这句话：{{blank}}"}), true);
  assert.equal(typing.isFullSentenceQuestion({prompt_learning:"别人说谢谢时，可以回答不{{blank}}。"}), false);
  assert.equal(typing.isFullSentenceQuestion(null), false);
});


test("Quiz review compares the learner's saved typed response with the expected answer", () => {
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const quiz = fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.ok(quiz.includes("typedAnswersForReview"));
  assert.ok(quiz.includes("<strong>Your answer</strong>"));
  assert.ok(quiz.includes("<strong>Expected answer</strong>"));
  assert.ok(quiz.includes("Answer has been saved. You can type again to change the answer."));
});


test("Chinese Quiz time questions require complete multi-character expressions",()=>{
 const migration=readMigration("swiftdictionary_update_3_1_chinese_complete_expression_answers");
 assert.ok(migration.includes("'十二个月'"));
 assert.ok(migration.includes("'星期二'"));
 assert.ok(migration.includes("一年有{{blank}}。"));
 assert.ok(migration.includes("星期一的下一天是{{blank}}。"));
});


test("Chinese Malay-support Quiz variants also require complete expressions",()=>{
 const migration=readMigration("swiftdictionary_update_3_1_chinese_malay_complete_expression_answers");
 assert.ok(migration.includes("'u31-zh-beg-ms-005'"));
 assert.ok(migration.includes("'u31-zh-beg-ms-006'"));
 assert.ok(migration.includes("'十二个月'"));
 assert.ok(migration.includes("'星期二'"));
 assert.ok(migration.includes("Setahun mempunyai"));
 assert.ok(migration.includes("selepas hari Isnin"));
});


test("Quiz typed-answer save confirmation keeps the learner's editable draft",()=>{
  const quiz=fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.ok(quiz.includes("Answer has been saved. You can type again to change the answer."));
  assert.ok(quiz.includes("quizPageState.typedAnswersForReview?.[q.question_id]||''"));
  assert.ok(quiz.includes("typedAnswersForReview={...(quizPageState.typedAnswersForReview||{}),[q.question_id]:submittedAnswer}"));
});

test("completed Quiz review compares the submitted response with the canonical expected answer",()=>{
  const quiz=fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.ok(quiz.includes("const submittedTypedAnswer=quizPageState.typedAnswersForReview?.[q.question_id]"));
  assert.ok(quiz.includes("<strong>Your answer</strong>"));
  assert.ok(quiz.includes("<strong>Expected answer</strong>"));
  assert.ok(quiz.includes("q.typed_expected_answer"));
  assert.ok(quiz.includes("Your submitted answer is not available in this browser session."));
});

test("Chinese complete-expression Quiz corrections cover English and Malay support variants",()=>{
  const english=readMigration("swiftdictionary_update_3_1_chinese_complete_expression_answers");
  const malay=readMigration("swiftdictionary_update_3_1_chinese_malay_complete_expression_answers");
  for(const migration of [english,malay]){
    assert.ok(migration.includes("'十二个月'"));
    assert.ok(migration.includes("'星期二'"));
    assert.ok(migration.includes("prompt_pinyin"));
  }
});

test("answer-revealing staging QA RPCs are no longer executable through the authenticated API",()=>{
  const migration=readMigration("swiftdictionary_update_3_1_revoke_quiz_typing_qa_rpcs");
  assert.ok(migration.includes("revoke execute on function public.check_my_quiz_typing_qa_answer(text,text) from authenticated"));
  assert.ok(migration.includes("revoke execute on function public.get_my_quiz_typing_qa_questions(text,text,text) from authenticated"));
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const quiz = fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.ok(!html.includes('quizCall("check_my_quiz_typing_qa_answer"'));
  assert.ok(!quiz.includes('quizCall("check_my_quiz_typing_qa_answer"'));
  assert.ok(!html.includes('quizCall("get_my_quiz_typing_qa_questions"'));
  assert.ok(!quiz.includes('quizCall("get_my_quiz_typing_qa_questions"'));
});


test("English typing examples consistently replace Maya with Isabella across support variants",()=>{
  const files=[
    "data/typing/lesson-typed-practices.js",
    "data/typing/lesson-typed-translations.js",
    "data/languages/malay-learning-support-translations.js"
  ];
  for(const file of files){
    const source=fs.readFileSync(path.join(root,file),"utf8");
    assert.ok(!source.includes("Maya"),file+" must not retain the old English-course example name");
    assert.ok(source.includes("Isabella"),file+" must use the approved replacement name");
  }
  for(const name of [
    "swiftdictionary_update_3_1_quiz_typing_runtime",
    "swiftdictionary_update_3_1_quiz_typing_alternate_translation_content",
    "swiftdictionary_update_3_1_quiz_typing_english_support_snapshot",
    "swiftdictionary_update_3_1_english_typing_example_name_correction"
  ]){
    const source=readMigration(name);
    assert.ok(!source.includes("Maya"),name+" must not retain the old English-course example name");
    assert.ok(source.includes("Isabella"),name+" must use the approved replacement name");
  }
});
