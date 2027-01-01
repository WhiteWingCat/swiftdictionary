#!/usr/bin/env node
import fs from "node:fs";
import assert from "node:assert/strict";

const migration = fs.readFileSync("supabase/migrations/20261218100000_u311_multilingual_translation_bus.sql","utf8");
const courseScheduler = fs.readFileSync("supabase/migrations/20261218140000_u311_translation_course_scheduler.sql","utf8");
const sourceWithdrawals = fs.readFileSync("supabase/migrations/20261218150000_u311_translation_source_withdrawals.sql","utf8");
const workerSettingsMigration = fs.readFileSync("supabase/migrations/20261218160000_u311_translation_worker_settings.sql","utf8");
const workerCapacityMigration = fs.readFileSync("supabase/migrations/20261219060000_u311_translation_worker_budget_capacity.sql","utf8");
const workerDailyBudgetMigration = fs.readFileSync("supabase/migrations/20261221120000_u311_translation_daily_budget_scale.sql","utf8");
const workerLeaseMigration = fs.readFileSync("supabase/migrations/20261221170000_u311_translation_worker_lease_window.sql","utf8");
const batchEnqueueMigration = fs.readFileSync("supabase/migrations/20261221100000_u311_translation_batch_enqueue.sql","utf8");
const workerSettingsTest = fs.readFileSync("supabase/tests/u311_translation_worker_settings.sql","utf8");
const diffUtils = fs.readFileSync("scripts/translation/source-diff-utils.mjs","utf8");
const withdrawalClient = fs.readFileSync("scripts/translation/withdraw-via-oidc.mjs","utf8");
const gameOverlayMigration = fs.readFileSync("supabase/migrations/20261218120000_u311_game_overlay_publication.sql","utf8");
const worker = fs.readFileSync("supabase/functions/translation-worker/index.ts","utf8");
const workerQa = fs.readFileSync("supabase/functions/translation-worker/qa.ts","utf8");
const workerQaTest = fs.readFileSync("supabase/functions/translation-worker/qa_test.ts","utf8");
const adapter = fs.readFileSync("scripts/translation/enqueue-content.mjs","utf8");
const oidcEnqueue = fs.readFileSync("scripts/translation/enqueue-via-oidc.mjs","utf8");
const oidcEnqueueTest = fs.readFileSync("scripts/translation/test-enqueue-via-oidc.mjs","utf8");
const courseScanner = fs.readFileSync("scripts/translation/scan-course-sources.mjs","utf8");
const exporter = fs.readFileSync("scripts/translation/export-dictionary-sources.mjs","utf8");
const japaneseDictionaryExporter = fs.readFileSync("scripts/translation/export-japanese-dictionary-sources.mjs","utf8");
const japaneseDictionaryExporterTest = fs.readFileSync("scripts/translation/test-japanese-dictionary-exporter.mjs","utf8");
const japaneseDictionaryDiff = fs.readFileSync("scripts/translation/detect-changed-japanese-dictionary-sources.mjs","utf8");
const japaneseDictionaryDiffTest = fs.readFileSync("scripts/translation/test-japanese-dictionary-diff.mjs","utf8");
const dailySourceExporter = fs.readFileSync("scripts/translation/export-daily-learning-sources.mjs","utf8");
const flashcardSourceExporter = fs.readFileSync("scripts/translation/export-flashcard-sources.mjs","utf8");
const exporterTest = fs.readFileSync("scripts/translation/test-dictionary-exporter.mjs","utf8");
const lessonExporter = fs.readFileSync("scripts/translation/export-lesson-sources.mjs","utf8");
const lessonDiff = fs.readFileSync("scripts/translation/detect-changed-lesson-sources.mjs","utf8");
const lessonTest = fs.readFileSync("scripts/translation/test-lesson-exporter.mjs","utf8");
const dailyExporter = fs.readFileSync("scripts/translation/export-daily-learning-sources.mjs","utf8");
const dailyDiff = fs.readFileSync("scripts/translation/detect-changed-daily-learning-sources.mjs","utf8");
const dailyTest = fs.readFileSync("scripts/translation/test-daily-learning-exporter.mjs","utf8");
const contentLoader = fs.readFileSync("js/core/content-loader.js","utf8");
const lessonsRuntime = fs.readFileSync("lessons.js","utf8");
const dailyRuntime = fs.readFileSync("daily-learning.js","utf8");
const quizRuntime = fs.readFileSync("quiz.js","utf8");
const gamesRuntime = fs.readFileSync("games.js","utf8");
const gameBridgeMigration = fs.readFileSync("supabase/migrations/20261218130000_u311_game_runtime_catalogue_bridge.sql","utf8");
const workflow = fs.readFileSync(".github/workflows/u3-11-translation-infrastructure.yml","utf8");
const runnerWorkflow = fs.readFileSync(".github/workflows/u3-11-translation-worker.yml","utf8");
const runnerBridge = fs.readFileSync("supabase/functions/translation-runner-bridge/index.ts","utf8");
const localWorker = fs.readFileSync("scripts/translation/local-worker.py","utf8");
const localWorkerTests = fs.readFileSync("scripts/translation/test_local_worker.py","utf8");
const queueTests = fs.readFileSync("scripts/translation/test_queue_orchestration.py","utf8");
const benchmarkTests = fs.readFileSync("scripts/translation/test_benchmark_local_worker.py","utf8");
const liveOidcTest = fs.readFileSync("scripts/translation/test-github-oidc-live.ts","utf8");
const settingsClient = fs.readFileSync("scripts/translation/get-worker-settings-via-oidc.mjs","utf8");
const runnerBridgeTest = fs.readFileSync("supabase/functions/translation-runner-bridge/index_test.ts","utf8");
assert.ok(settingsClient.includes("ACTIONS_ID_TOKEN_REQUEST_URL") && settingsClient.includes('action: "status"') && settingsClient.includes("GITHUB_OUTPUT"), "Worker controls must be read using short-lived GitHub OIDC without static Supabase credentials");
assert.ok(settingsClient.includes("expectedQaVersion") && settingsClient.includes("QA profile mismatch") && settingsClient.includes("data.daily_budget > 9000") && runnerBridge.includes("qa_version: QA_VERSION"), "Worker must refuse to process queue jobs when the deployed bridge QA profile is stale or mismatched");
assert.ok(workerLeaseMigration.includes("create or replace function private.claim_translation_jobs") && workerLeaseMigration.includes("interval '60 minutes'") && workerLeaseMigration.includes("for update of j skip locked"), "Translation job leases must outlast long CPU reviewer batches while retaining safe row-lock claiming");
assert.ok(workflow.includes("20261221120000_u311_translation_daily_budget_scale.sql"), "CI must apply the 9000-attempt daily budget scale before testing worker settings");
const diffDetector = fs.readFileSync("scripts/translation/detect-changed-dictionary-sources.mjs","utf8");
const client = fs.readFileSync("js/core/translation-catalogue-client.js","utf8");
const clientTest = fs.readFileSync("scripts/translation/test-catalogue-client.mjs","utf8");
const docs = fs.readFileSync("docs/U3.11-MULTILINGUAL-TRANSLATION-BUS.md","utf8");
const html = fs.readFileSync("index.html","utf8");
const test = fs.readFileSync("supabase/tests/u311_translation_bus.sql","utf8");
const integrationTest = fs.readFileSync("supabase/tests/u311_translation_bus_integration.sql","utf8");
const bootstrap = fs.readFileSync("supabase/tests/u311_translation_bus_bootstrap.sql","utf8");

const openBodies = (migration.match(/as \$function\$/g) || []).length;
const closeBodies = (migration.match(/\$function\$;/g) || []).length;
assert.equal(openBodies, closeBodies, "SQL function bodies must be dollar-quote balanced");
for (const [name, value] of [
 ["language config disabled by default", "enabled boolean not null default false"],
 ["source/target distinction", "check (source_language<>target_language)"],
 ["idempotency key", "unique(content_type,source_id,source_revision,source_language,source_hash,target_language,schema_version,prompt_version)"],
 ["private queue RLS", "alter table private.translation_jobs enable row level security"],
 ["private catalogue RLS", "alter table private.translation_catalogue enable row level security"],
 ["private attempt ledger RLS", "alter table private.translation_attempts enable row level security"],
 ["daily budget serialized", "pg_advisory_xact_lock"],
 ["source payload size cap", "octet_length(p_source_payload::text)>64000"],
 ["Quiz source trigger", "u311_enqueue_quiz_translation_source"],
 ["EducationTile source trigger", "u311_enqueue_educationtile_translation_source"],
 ["restricted enqueue grant", "grant execute on function public.u311_enqueue_translation_jobs(text,text,text,text,jsonb,text,text) to service_role"],
 ["restricted claim grant", "grant execute on function public.u311_claim_translation_jobs(text,integer,integer) to service_role"],
 ["restricted publish grant", "grant execute on function public.u311_publish_translation_job(bigint,text,jsonb,text,text) to service_role"],
 ["PostgREST-safe queue result", "returns setof jsonb language sql"],
 ["bounded public catalogue reader", "u311_get_published_translations"],
 ["public reader ID limit", "cardinality(p_source_ids) between 1 and 200"],
 ["public reader grants", "to anon,authenticated"]
]) assert.ok(migration.includes(value), name);
for (const value of [
 "TRANSLATION_WORKER_ENABLED", "TRANSLATION_PROVIDER_API_KEY",
 "TRANSLATION_PROVIDER_BASE_URL", "TRANSLATION_PROVIDER_MODEL",
 "AbortSignal.timeout", "TRANSLATION_MAX_JOBS_PER_DAY", "Service API key required",
 "max_tokens:4096", "Promise.all", "u311_claim_translation_jobs",
 "u311_publish_translation_job", "u311_fail_translation_job", "target-language vocabulary", "qaModel===model",
 "semanticReview(job,parsed,key,base,qaModel)", "TRANSLATION_SEMANTIC_QA_ENABLED",
 "TRANSLATION_SEMANTIC_QA_MODEL", "u3.11-structural-semantic-1", "semantic_qa="
]) assert.ok(worker.includes(value), "worker missing " + value);
for (const value of [
 "structuralErrors", "correct_option_id", "Script=Hiragana",
 "preserve placeholders and markup tokens", "preserve numeric values",
 "appears untranslated", "must preserve its non-text value", "lessonImmutable",
 'contentType==="flashcard_item"'
]) assert.ok(workerQa.includes(value), "worker QA module missing " + value);

for (const value of [
 "translation_language_rollouts", "translation_course_scans", "translation_course_sources", "register_translation_language", "u311_register_translation_language",
 "u311_configure_translation_rollout", "u311_complete_translation_course_scan", "u311_enqueue_course_database_sources",
 "source_language_order", "scan_complete", "rollout_mode='incremental'",
 "translation_catalogue c", "for update", "pg_advisory_xact_lock"
]) assert.ok(courseScheduler.includes(value), "Course-first scheduler missing " + value);
assert.ok(courseScheduler.includes("service_role") && courseScheduler.includes("translation_course_sources"), "Course-first controls must remain service-role-only");
assert.ok(courseScheduler.includes("active_source_language=j.source_language"), "Queue claims must stay within the active course");

assert.ok(courseScheduler.includes("u311_enqueue_course_database_sources") && courseScheduler.includes("quiz_question") && courseScheduler.includes("educationtile_question"), "Initial course inventory must include approved database-backed Quiz and EducationTile content");
assert.ok(courseScheduler.includes("bump_quiz_translation_revision") && courseScheduler.includes("bump_educationtile_translation_revision"), "Database source edits must automatically advance source revisions");
assert.ok(courseScheduler.includes("delete from private.translation_course_sources") && courseScheduler.includes("status='superseded'"), "Withdrawn or replaced database sources must leave the active source registry");
assert.ok(courseScheduler.includes("join private.translation_course_sources s") && courseScheduler.includes("source_hash=c.source_hash"), "Public catalogue reads must hide translations for obsolete source hashes");

assert.ok(oidcEnqueue.includes("ACTIONS_ID_TOKEN_REQUEST_URL") && oidcEnqueue.includes("action:\"enqueue\""), "Automatic source enqueue must use short-lived GitHub OIDC identity");
assert.ok(oidcEnqueue.includes("MAX_BATCH=20") && oidcEnqueue.includes("MAX_RECORD_BYTES=64000"), "OIDC enqueue client must bound batch and payload sizes");
assert.ok(oidcEnqueue.includes("configureRollout") && oidcEnqueue.includes("completeCourseScan"), "OIDC client must expose guarded course rollout and scan completion actions");
assert.ok(batchEnqueueMigration.includes("u311_enqueue_translation_jobs_batch") && batchEnqueueMigration.includes("jsonb_array_length(p_jobs)>20") && batchEnqueueMigration.includes("grant execute") && batchEnqueueMigration.includes("service_role"), "Batch enqueue RPC must be bounded and service-role-only");
assert.ok(oidcEnqueueTest.includes("Conflicting duplicate") && oidcEnqueueTest.includes("64 KB limit"), "OIDC enqueue tests must cover duplicates and payload bounds");

assert.ok(runnerWorkflow.includes("push:") && runnerWorkflow.includes("data/**") && runnerWorkflow.includes("js/languages/**"), "Source detection must run on content asset pushes");
assert.ok(runnerWorkflow.includes("      - main") && runnerWorkflow.includes("schedule:") && runnerWorkflow.includes("TRANSLATION_PRODUCTION_BRIDGE_URL") && runnerBridge.includes("configuredAllowedRefs") && runnerBridge.includes('Deno.env.get("TRANSLATION_ALLOWED_REF")') && runnerBridge.includes("Array.isArray(allowedRef) ? allowedRef.includes(payload.ref)") && runnerBridge.includes("return FEATURE_REFS") && runnerBridge.includes('"refs/heads/u4.0-japanese-expansion"') && fs.readFileSync("supabase/functions/translation-runner-bridge/index_test.ts","utf8").includes("accepts main only when explicitly configured for Production"), "Staging defaults to its feature ref while Production main identity requires explicit deployment configuration and scheduled queue draining is tested");
assert.ok(runnerWorkflow.includes("ivatvkfrtifgfheeaelj.supabase.co/functions/v1/translation-runner-bridge") && runnerWorkflow.includes("TRANSLATION_PRODUCTION_BRIDGE_URL") && !runnerWorkflow.includes("pzymiesazmpyvnfvsbsc"), "Staging URL remains the feature-branch fallback; Production endpoint must be supplied only through its repository variable");
assert.ok(!runnerWorkflow.includes("TRANSLATION_BRIDGE_URL: https://ivatvkfrtifgfheeaelj.supabase.co/functions/v1/translation-runner-bridge"), "Worker steps must inherit the environment-selected bridge URL and never override Production with Staging");
assert.ok(runnerBridge.includes("u311_enqueue_translation_jobs_batch") && runnerBridge.includes("normalizedJobs"), "OIDC bridge must enqueue each bounded batch in one database roundtrip");
assert.ok(runnerWorkflow.includes("id-token: write") && runnerWorkflow.includes("test-github-oidc-live.ts") && liveOidcTest.includes("ACTIONS_ID_TOKEN_REQUEST_URL") && liveOidcTest.includes("handleRequest"), "The exact worker workflow must verify a real GitHub-issued OIDC token without Supabase credentials");
assert.ok(runnerWorkflow.includes("steps.worker_settings.outputs.worker_enabled == 'true'") && runnerWorkflow.includes('LIMIT="${{ inputs.limit }}"') && runnerWorkflow.includes("LIMIT=200"), "Local model dependencies and queue processing must remain disabled until private environment controls enable them, with a hard 200-job cap per worker slot");
assert.ok(runnerWorkflow.includes("hy-mt3-0296962-labse-836121a-qwen3-bc640142") && !runnerWorkflow.includes("hashFiles('scripts/translation/local-worker.py')") && runnerWorkflow.includes("cache: pip") && runnerWorkflow.includes("cache-dependency-path: scripts/translation/requirements-local.txt"), "Pinned model and Python dependency caches must survive worker code updates and be shared across U4.0 CPU workers");
assert.ok(runnerWorkflow.includes("max-parallel: 3") && runnerWorkflow.includes("fromJSON((github.ref == 'refs/heads/u4.0-japanese-expansion' || github.ref == 'refs/heads/u4.0-translation-throughput-recovery') && '[1,2,3]' || '[1]')") && runnerWorkflow.includes("u3-11-local-translation-worker-u4-recovery-v3"), "U4.0 Staging may use three bounded parallel CPU workers in its own staging concurrency group while Production remains single-worker");
assert.ok(runnerWorkflow.includes("steps.worker_settings.outputs.source_enqueue_enabled == 'true'") && runnerWorkflow.includes("get-worker-settings-via-oidc.mjs"), "Automatic source enqueue must be gated by private environment settings rather than duplicate GitHub variables");
assert.ok(localWorker.includes('while totals["claimed"]<limit') && localWorker.includes('batch_size=min(10,limit-totals["claimed"])') && localWorker.includes("1<=args.limit<=1000"), "Worker must drain large queues through bounded ten-job claims up to the configured run limit");
assert.ok(["queue_wait_ms","translation_generation_ms","structural_qa_ms","similarity_screen_ms","semantic_review_ms","publication_ms","total_job_processing_ms"].every(metric=>localWorker.includes(metric)), "Live queue worker must record real queue wait and per-stage processing timings");
assert.ok(localWorker.includes("POS_MAP") && localWorker.includes("map_pos_base") && localWorker.includes("non-canonical target part-of-speech"), "Dictionary POS must use deterministic localized vocabulary and hard structural QA");
assert.ok(localWorkerTests.includes("test_dictionary_pos_uses_canonical_target_vocabulary") && localWorkerTests.includes("test_structural_qa_rejects_transliterated_part_of_speech") && localWorkerTests.includes("test_unknown_dictionary_pos_fails_closed"), "POS regression tests must cover canonical mapping, transliteration rejection and unknown-label fail-closed behavior");
assert.ok(localWorker.includes("chinese vocabulary") && localWorker.includes("pronunciation") && localWorkerTests.includes("test_chinese_reading_pinyin_is_preserved_as_metadata"), "Chinese dictionary category labels and pinyin readings must survive localization");
assert.ok(!liveOidcTest.includes("SUPABASE_SERVICE_ROLE_KEY"), "Live OIDC smoke test must not access service-role credentials");
assert.ok(runnerWorkflow.includes("steps.worker_settings.outputs.source_enqueue_enabled == 'true'") && runnerWorkflow.includes("fetch-depth: 0"), "Automatic source enqueue must be explicitly gated by private environment controls and revision-aware");
assert.ok(runnerWorkflow.includes("detect-changed-dictionary-sources.mjs") && runnerWorkflow.includes("detect-changed-lesson-sources.mjs") && runnerWorkflow.includes("lesson-ja.jsonl") && runnerWorkflow.includes("detect-changed-daily-learning-sources.mjs") && runnerWorkflow.includes("detect-changed-flashcard-sources.mjs"), "Push detector must cover every supported static source category including Japanese Lessons");
assert.ok(runnerWorkflow.includes("scan_course_inventory") && runnerWorkflow.includes("scan-course-sources.mjs") && runnerWorkflow.includes("source_enqueue_enabled == 'true'") && runnerWorkflow.includes("source_enqueue_enabled != 'true'"), "One-time full course inventory must be manual, explicit and gated by private source-enqueue activation");
assert.ok(runnerWorkflow.includes("--targets en,zh,ms --source ja --configure-order auto") && runnerWorkflow.includes("content/languages/ja/lessons/translation-inventory-request.json") && courseScanner.includes('if(orderRaw==="auto")return [source,...configured.filter') && courseScanner.includes('const configured=["en","zh","ms","ja"]'), "Explicit Japanese Lessons inventory must use a course-first order containing only currently configured languages");
assert.ok(runnerWorkflow.includes("inputs.scan_configure_rollout && inputs.scan_source_language != 'en'"), "Course-first rollout configuration must start with the first English source scan only");
const targetChoices=runnerWorkflow.split("scan_target_language:")[1].split("scan_source_language:")[0];
assert.ok(runnerWorkflow.includes("inputs.scan_target_language == inputs.scan_source_language") && ["en","ja","zh","ms"].every(language=>targetChoices.includes(`- ${language}`)), "Full-course inventory must reject identical source/target pairs and expose every currently enabled target language");
assert.ok(runnerBridge.includes("u311_get_translation_worker_settings") && runnerBridge.includes('body.action === "status"') && runnerBridge.includes('body.action === "configure_rollout"') && runnerBridge.includes('body.action === "complete_course_scan"') && runnerBridge.includes('body.action === "enqueue_course_database_sources"'), "OIDC bridge must separately gate source enqueue and course onboarding controls");
assert.ok(workerSettingsMigration.includes("translation_worker_settings") && workerSettingsMigration.includes("default false") && workerSettingsMigration.includes("daily_budget between 0 and 50") && workerCapacityMigration.includes("daily_budget between 0 and 1000") && workerDailyBudgetMigration.includes("daily_budget between 0 and 9000") && workerCapacityMigration.includes("p_batch_size not between 1 and 10") && workerSettingsMigration.includes("enable row level security"), "Worker settings must be private and fail-closed, with the capacity and scaling migrations raising the daily cap to 9000 and claim batches to 10");
assert.ok(workerSettingsMigration.includes("u311_get_translation_worker_settings") && workerSettingsMigration.includes("to service_role"), "Only the trusted bridge may read worker activation settings");
assert.ok(workerSettingsTest.includes("must default to fully disabled") && workerSettingsTest.includes("9000") && workerSettingsTest.includes("could not be returned to the disabled state"), "Worker control test must cover disabled defaults, temporary budget and reset");
assert.ok(runnerBridge.includes("daily_budget") && runnerBridge.includes("Number(data.daily_budget) > 9000") && !runnerBridge.includes('Deno.env.get("TRANSLATION_LOCAL_WORKER_ENABLED")'), "Bridge must fail closed on missing or over-limit DB controls");
assert.ok(runnerBridgeTest.includes("daily_budget: 9000") && runnerBridgeTest.includes("daily_budget: 9001"), "Bridge tests must accept the 9000-job staging ceiling and reject values above it");
assert.ok(runnerBridge.includes("REPOSITORY_OWNER_ID") && runnerBridge.includes("REPOSITORY_ID") && runnerBridge.includes("repository_owner_id") && runnerBridge.includes("repository_id"), "OIDC bridge must bind the immutable GitHub repository and owner IDs");
assert.ok(runnerBridge.includes('body.action === "withdraw"') && fs.readFileSync("supabase/functions/translation-runner-bridge/index_test.ts","utf8").includes("static source withdrawals"), "OIDC bridge must expose separately gated, tested static-source withdrawals");
const localQaVersion = localWorker.match(/^QA_VERSION = "([^"]+)"/m)?.[1];
const bridgeQaVersion = runnerBridge.match(/^const QA_VERSION = "([^"]+)"/m)?.[1];
assert.ok(localQaVersion && localQaVersion === bridgeQaVersion, "Local worker and OIDC bridge QA profile versions must match");
assert.ok(localWorker.includes('REVIEWER = "Qwen/Qwen3-4B-GGUF"') && localWorker.includes("REVIEWER_SHA256") && localWorkerTests.includes("test_reviewer_model_is_pinned_to_qwen3_4b") && localWorker.includes("parse_semantic_verdict") && localWorker.includes("approved is False and issues"), "Local worker must use the pinned Qwen3-4B reviewer and strict verdict parser");
assert.ok(localWorker.includes("retry_messages") && localWorker.includes("Do not return {}") && localQaVersion?.startsWith("u3.11-local-hymt3-qwen3-4b-compact-context-split-fallback-40"), "Malformed Qwen verdicts may retry once but remain fail-closed under the versioned single-pass Hy-MT3 QA profile");
assert.ok(localWorker.includes('TRANSLATOR = "tencent/Hy-MT3-1.8B-GGUF"') && localWorker.includes("TRANSLATOR_SHA256") && localWorker.includes("create_chat_completion") && !localWorker.includes("facebook/m2m100_418M"), "Local worker must use the pinned, checksum-verified Hy-MT3 GGUF translator");
assert.ok(localWorker.includes("MODEL_LANGUAGE_NAMES") && localWorker.includes("Malay (Malaysian Standard Malay)"), "Hy-MT3 must receive an explicit Malay target name while preserving the product language label");
assert.ok(localWorker.includes("clearly unnatural or confusing") && localWorker.includes("TARGET-LANGUAGE FLUENCY IS A REQUIRED PART") && runnerBridge.includes("tencent/Hy-MT3-1.8B-GGUF@0296962") && runnerBridge.includes("Qwen/Qwen3-4B-GGUF@bc640142c66e1fdd12af0bd68f40445458f3869b") && runnerBridge.includes("review_batch=compact-translatable-fields-adaptive-split-single-pass"), "Translation QA must enforce semantic accuracy and target-language fluency in one review, with exact Hy-MT3 model provenance");
assert.ok(localWorker.includes("translate_headword") && localWorker.includes("headword_backtranslation") && localWorker.includes("dictionary headword is not localized") && localWorker.includes("FLUENCY_GUIDANCE"), "Dictionary QA must translate headwords in context, reject unchanged CJK headwords and use target-specific fluency calibration");
assert.ok(localWorker.includes("def review_batch") && localWorker.includes("def review_batch_with_fallback") && localWorker.includes("review_batch_with_fallback(review_records)") && localWorker.includes("fluency_review_mode") && localWorker.includes("included_in_single_record_review") && !localWorker.includes("reviewer.review_fluency(payload,translated,target,kind)") && localWorker.includes("TARGET-LANGUAGE FLUENCY IS A REQUIRED PART"), "Every queue translation must receive semantic and target-language fluency checks in one independent reviewer inference, with a fail-closed single-pass fallback");
assert.ok(localWorker.includes("def review_fluency_batch") && localWorker.includes("def review_batch") && localWorker.includes("translate_headwords_batch") && localWorker.includes("must contain exactly one target language") && localWorker.includes("review_candidates_by_group.setdefault((group_kind,group_source,group_target),[])") && queueTests.includes("test_compatible_dictionary_jobs_share_one_semantic_fluency_batch") && queueTests.includes("test_mixed_targets_are_reviewed_in_separate_semantic_batches") && queueTests.includes("test_target_specific_reviewer_batches_remain_context_bounded") && queueTests.includes("test_batch_fluency_rejection_fails_only_the_affected_job") && queueTests.includes("test_batch_review_failure_splits_and_uses_single_pass_without_duplicate_fluency") && localWorker.includes("current_chars+record_chars>30000") && localWorker.includes("self.model.tokenize") && localWorker.includes("prompt_tokens>6600") && localWorkerTests.includes("test_batch_reviewer_splits_by_actual_tokenizer_context") && benchmarkTests.includes('assertNotIn("review_fluency_batch",benchmark_source)'), "Compatible queue records must use target-isolated semantic-fluency batches, compact ten-job context-bounded chunks and split safely without duplicate reviewer passes");
assert.ok(localWorkerTests.includes("test_dictionary_payload_uses_contextual_headword_translation") && localWorkerTests.includes("test_structural_qa_rejects_untranslated_cjk_headword") && localWorkerTests.includes("test_headword_backtranslation_resolves_isolated_reviewer_false_positive") && localWorkerTests.includes("test_fluency_guidance_has_target_specific_adversarial_examples"), "Dictionary headword, round-trip evidence and native-fluency regressions must be covered");
assert.ok(localWorker.includes('get("content","")') && localWorker.includes("parse_semantic_verdict(raw)") && localWorker.includes("retry_raw"), "Reviewer response must be extracted, strictly parsed and retried once if malformed");
assert.ok(runnerBridge.includes('"push"') && runnerBridge.includes('"workflow_dispatch"') && runnerBridge.includes('"schedule"'), "OIDC bridge must authenticate only supported source-push, manual-worker and scheduled-drain events");

assert.ok(courseScanner.includes("export-dictionary-sources.mjs") && courseScanner.includes("export-lesson-sources.mjs") && courseScanner.includes("export-daily-learning-sources.mjs") && courseScanner.includes("export-flashcard-sources.mjs"), "Course scans must inventory every supported content category");
assert.ok(courseScanner.includes("completeCourseScan") && courseScanner.includes("enqueueDatabaseCourseSources") && courseScanner.includes("sourceRecords:rows.length"), "Course-first progression must be gated by a complete source inventory");

assert.ok(adapter.includes("SUPABASE_SERVICE_ROLE_KEY") && adapter.includes("u311_enqueue_translation_jobs"), "enqueue adapter must use restricted server RPC");
assert.ok(adapter.includes("--dry-run") && adapter.includes("jsonl"), "adapter must support JSONL validation and dry-run");
assert.ok(exporter.includes("ids-file") && exporter.includes("wantedIds") && exporter.includes("SWIFT_TRANSLATION_DIFF_MODE"), "Dictionary exporter must require targeted stable IDs");
assert.ok(japaneseDictionaryExporter.includes('sourceLanguage:"ja"') && japaneseDictionaryExporter.includes('sourceRevision:String(word.revision)') && japaneseDictionaryExporter.includes('u4.0-ja-dictionary-1'), "Japanese Dictionary export must preserve source language, source revision and U4.0 prompt version");
assert.ok(japaneseDictionaryExporterTest.includes('enqueue-content.mjs') && japaneseDictionaryExporterTest.includes('--dry-run') && japaneseDictionaryExporterTest.includes('unknown IDs must fail closed'), "Japanese source exporter must be covered by dry-run and fail-closed contracts");
assert.ok(japaneseDictionaryDiff.includes("compareSourceRecords") && japaneseDictionaryDiff.includes('"ja"') && japaneseDictionaryDiff.includes("export-japanese-dictionary-sources.mjs"), "Japanese source diff must compare revision-pinned exports across Git refs");
assert.ok(japaneseDictionaryDiffTest.includes("without a revision bump") && japaneseDictionaryDiffTest.includes("same-ref no-op"), "Japanese source diff tests must enforce revision bumps and no-op scans");
assert.ok(exporter.includes("js/core/content-loader.js") && exporter.includes("vm.Script"), "Dictionary exporter must follow runtime asset allow-list in isolated VM");
assert.ok(exporter.includes("dictionary_entry") && exporter.includes("canonicalDefinition"), "Dictionary exporter must preserve source-language entry and sense structure");
assert.ok(exporter.includes('"description","details"') && exporter.includes("localizedText(sense.description)") && exporter.includes("localizedText(sense.details)"), "Dictionary exporter must include entry- and sense-level descriptions/details");
assert.ok(dailySourceExporter.includes('"description","details"') && flashcardSourceExporter.includes('["description","details"]'), "Daily Learning and Flashcards exporters must include description/detail text fields");
assert.ok(localWorker.includes('"description","details"') && localWorker.includes('FLASH_TEXT = {"definition","example","examples","description","details"}'), "Local worker must translate description/detail fields");
assert.ok(exporter.includes("SWIFT_CHINESE_BASE_DICTIONARY") && exporter.includes("new Map"), "Chinese exporter must mirror runtime source composition and deduplication");
assert.ok(diffDetector.includes("SWIFT_TRANSLATION_DIFF_MODE") && diffDetector.includes("compareSourceRecords") && diffDetector.includes("worktree") && diffUtils.includes("revision bump"), "Dictionary diff detector must require revision bumps");
assert.ok(diffUtils.includes("removed.push") && diffUtils.includes("old.sourceRevision!==row.sourceRevision"), "Source diff must detect deletions and revision-only changes");
assert.ok(withdrawalClient.includes("MAX_BATCH=20") && withdrawalClient.includes("action:\"withdraw\""), "Source withdrawal client must use bounded OIDC batches");
assert.ok(sourceWithdrawals.includes("u311_withdraw_translation_sources") && sourceWithdrawals.includes("before delete on private.quiz_question_bank") && sourceWithdrawals.includes("before delete on private.educationtile_question_bank") && sourceWithdrawals.includes("automated_qa_version like"), "Deleted sources must be withdrawn from translation queues and catalogues");
assert.ok(exporterTest.includes("legacy.en.dictionary.ability.noun") && exporterTest.includes("ms.dict.ada"), "Dictionary exporter tests must cover legacy and stable IDs");
assert.ok(lessonExporter.includes("lessons: Object.freeze") && lessonExporter.includes("SWIFT_JAPANESE_LESSONS") && lessonExporter.includes('"en","zh","ms","ja"') && lessonExporter.includes("sourceLanguage"), "Lesson exporter must follow runtime asset registry for Japanese and existing courses");
assert.ok(lessonDiff.includes("compareSourceRecords") && lessonDiff.includes('"en","zh","ms","ja"') && diffUtils.includes("revision bump") && lessonDiff.includes("worktree"), "Lesson diff detector must require revision bumps for Japanese and existing courses");
assert.ok(lessonTest.includes("zh-b-pinyin-foundations") && lessonTest.includes("ms-b-greetings") && lessonTest.includes('"--language","ja"'), "Lesson tests must cover existing languages and Japanese empty/future course export");
assert.ok(workerQa.includes('contentType==="daily_learning_item"') && worker.includes("For Daily Learning content"), "Daily Learning QA must preserve vocabulary and identifiers");
assert.ok(gameOverlayMigration.includes("private.quiz_question_translation_overlays") && gameOverlayMigration.includes("private.educationtile_question_translation_overlays"), "QA-passed Japanese game translations must reach existing private runtime overlays");
assert.ok(gameOverlayMigration.includes("option_translations,") && gameOverlayMigration.includes("p_translated_payload->>'explanation',null") && gameOverlayMigration.includes("'approved','passed','ai_generated'"), "Game overlay publication must leave answer choices untouched");
assert.ok(gameOverlayMigration.includes("not exists(select 1 from private.quiz_question_translation_overlays") && gameOverlayMigration.includes("not exists(select 1 from private.educationtile_question_translation_overlays"), "Existing approved game translations must not be overwritten");

assert.ok(dailyExporter.includes("dailyLearning: Object.freeze") && dailyExporter.includes("vm.Script"), "Daily Learning exporter must follow runtime asset registry in isolated VM");
assert.ok(dailyExporter.includes("daily-learning.js") && dailyExporter.includes("applicationExamples") && dailyExporter.includes("options"), "Daily Learning exporter must include English module sources and exclude answer choices");
assert.ok(dailyDiff.includes("compareSourceRecords") && diffUtils.includes("revision bump") && dailyDiff.includes("worktree"), "Daily Learning diff detector must require revision bumps");
assert.ok(dailyTest.includes("daily-learning.topics.zh-topic-tones-01") && dailyTest.includes("quiz mechanics must be excluded"), "Daily Learning tests must cover Chinese and preserve quiz mechanics");
assert.ok(fs.existsSync("scripts/translation/export-flashcard-sources.mjs") && fs.existsSync("scripts/translation/detect-changed-flashcard-sources.mjs"), "Built-in Flashcards source tooling must exist");
const flashcardExporter = fs.readFileSync("scripts/translation/export-flashcard-sources.mjs","utf8");
const flashcardDiff = fs.readFileSync("scripts/translation/detect-changed-flashcard-sources.mjs","utf8");
const flashcardTest = fs.readFileSync("scripts/translation/test-flashcard-exporter.mjs","utf8");
assert.ok(flashcardExporter.includes("flashcards: Object.freeze") && flashcardExporter.includes("curatedEnglishPhrases"), "Flashcards exporter must follow runtime asset ownership");
assert.ok(flashcardDiff.includes("compareSourceRecords") && diffUtils.includes("revision bump") && flashcardDiff.includes("worktree"), "Flashcards diff detector must require revision bumps");
assert.ok(flashcardTest.includes("zh-char-516b") && flashcardTest.includes("make-a-decision"), "Flashcards fixtures must cover English and Chinese");
assert.ok(workerQa.includes('contentType==="flashcard_item"') && worker.includes("For Flashcards"), "Flashcards QA must preserve learning headwords and card mechanics");
assert.ok(worker.includes("semanticReview(job,parsed,key,base,qaModel)") && worker.includes("TRANSLATION_SEMANTIC_QA_ENABLED") && worker.includes("TRANSLATION_SEMANTIC_QA_MODEL"), "Worker must require an explicitly enabled independent semantic QA model before publication");
assert.ok(worker.includes("u3.11-structural-semantic-1") && workerQa.includes("export async function semanticReview") && workerQa.includes("approved!==true") && workerQa.includes('Object.keys(verdict).sort().join("|")!=="approved|issues"'), "Semantic QA must fail closed and version its publication verdict");
assert.ok(workerQaTest.includes("approved:false") && workerQaTest.includes("malformed"), "Semantic QA tests must cover rejected and malformed reviewer verdicts");
assert.ok(workerQa.includes("headword and part_of_speech fields are translatable") && workerQa.includes("For Quiz questions") && workerQa.includes("For EducationTile questions"), "Semantic QA must use content-type-specific translation rules");
assert.ok(workflow.includes("deno test supabase/functions/translation-worker/qa_test.ts"), "Semantic QA unit tests must run in CI");

assert.ok(client.includes("applyFlashcards") && contentLoader.includes("applyFlashcards"), "Published Flashcards translations must be applied before rendering");
assert.ok(client.includes("applyQuizQuestions") && client.includes("applyEducationTileQuestion"), "Published Quiz and EducationTile translation readers must exist");
assert.ok(quizRuntime.includes("quizApplyPublishedTranslations") && gamesRuntime.includes("applyPublishedEducationTileTranslation"), "Published game translations must be applied to live snapshots");
assert.ok(gameBridgeMigration.includes("'question_revision',q.question_revision::text") && gameBridgeMigration.includes("'{question_revision}'"), "Game runtime snapshots must expose exact source revisions");
assert.ok(workflow.includes("20261218130000_u311_game_runtime_catalogue_bridge.sql"), "Game runtime bridge migration must run in disposable PostgreSQL CI");
assert.ok(workflow.includes("20261218150000_u311_translation_source_withdrawals.sql") && workflow.includes("test-source-withdrawals.mjs"), "Source withdrawal migrations and unit tests must run in CI");
assert.ok(workflow.includes("20261218160000_u311_translation_worker_settings.sql") && workflow.includes("20261219060000_u311_translation_worker_budget_capacity.sql") && workflow.includes("u311_translation_worker_settings.sql"), "Worker control migration and rollback test must run in CI");


assert.ok(client.includes("applyLessons") && contentLoader.includes("applyLessons"), "published Lesson translations must be applied before package-ready rendering");
assert.ok(dailyRuntime.includes("SWIFT_DAILY_LEARNING_CONTENT.en") && dailyRuntime.includes("applicationExamples: dailyApplicationExamples"), "English Daily Learning sources must be exposed to the dynamic translation reader");
assert.ok(lessonsRuntime.includes("SWIFT_LESSON_TRANSLATIONS_BY_PAIR"), "Lesson renderer must read the dynamic translation map");
assert.ok(client.includes("u311_get_published_translations") && client.includes("MAX_IDS=200"), "runtime client must use bounded public reader");
assert.ok(client.includes("automated_qa_status!==\"passed\"") && client.includes("TTL_MS"), "runtime client must require passed QA and cache responses");
assert.ok(clientTest.includes("201") && clientTest.includes("scope validation"), "catalogue client tests must cover paging and response scope");
assert.ok(client.includes("applyDictionary") && client.includes("source_revision"), "runtime client must apply only current source revisions");
assert.ok(client.includes("setMissing") && client.includes("mergeMissingArray"), "runtime client must preserve existing manual translations");
assert.ok(clientTest.includes("existing translations must not be overwritten") && clientTest.includes("stale catalogue revisions"), "runtime tests must cover overlay preservation and stale revisions");
assert.ok(test.includes("plan(21)") && test.includes("anonymous users can read published public translations"), "database contract tests must cover public reader");
assert.ok(test.includes("zero daily budget prevents claims"), "database contract tests must cover closed budget default");
assert.ok(integrationTest.includes("Approved Quiz insert did not enqueue") && integrationTest.includes("Withdrawn EducationTile source"), "database integration tests must cover source triggers and withdrawal");
assert.ok(!migration.includes("'options',new.options") && integrationTest.includes("must not translate or mutate answer options"), "answer options must remain outside translation jobs");
assert.ok(integrationTest.includes("Daily budget must not be exceeded") && integrationTest.includes("Public reader did not return"), "database integration tests must cover budget and publication");
assert.ok(integrationTest.includes("ci-static-removed") && integrationTest.includes("ci-quiz-hard-delete") && integrationTest.includes("ci-tile-hard-delete") && integrationTest.includes("legacy-ci") && integrationTest.includes("u3.11-local-test"), "Database integration must cover static withdrawal and physical database source deletion");
assert.ok(bootstrap.includes("create extension if not exists pgcrypto") && bootstrap.includes("is_educationtile_source_eligible"), "disposable database fixture dependencies");
assert.ok(docs.includes("silent developer update") && docs.includes("Staging now has all eight U3.11 migrations") && docs.includes("Production was not changed"), "update must remain silent, Staging-only and isolated from Production");
assert.ok(docs.includes("Daily Learning source export now covers"), "Daily Learning progress must remain documented");
assert.ok(html.includes("translation-catalogue-client.js") && html.includes("applyDictionary"), "Dictionary runtime must load catalogue client");
console.log("U3.11 translation infrastructure, Dictionary, Lessons, Daily Learning, Flashcards, Quiz, EducationTile and semantic QA checks passed.");
