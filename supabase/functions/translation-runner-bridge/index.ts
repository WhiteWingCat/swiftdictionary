import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const REPOSITORY = "WhiteWingCat/swiftdictionary";
const REPOSITORY_OWNER_ID = "39023800";
const REPOSITORY_ID = "1427733644";
const FEATURE_REFS = ["refs/heads/u3.11-multilingual-translation-bus", "refs/heads/u4.0-japanese-expansion", "refs/heads/u4.0-translation-throughput-recovery"];
const WORKFLOW_PATH = `${REPOSITORY}/.github/workflows/u3-11-translation-worker.yml@`;

function configuredAllowedRefs(): string[] {
  try {
    const configured = Deno.env.get("TRANSLATION_ALLOWED_REF")?.trim();
    if (configured) {
      const refs = configured.split(",").map(ref => ref.trim()).filter(Boolean);
      if (refs.length && refs.every(ref => /^refs\/heads\/[A-Za-z0-9._/-]+$/.test(ref))) return refs;
    }
  } catch {
    // Local tests without environment permission retain the Staging-only default.
  }
  return FEATURE_REFS;
}
const ACTOR = "WhiteWingCat";
const AUTOMATION_ACTOR = "github-actions[bot]";
const AUDIENCE = "https://github.com/WhiteWingCat/swiftdictionary";
const ISSUER = "https://token.actions.githubusercontent.com";
const QA_VERSION = "u3.11-local-hymt3-qwen3-4b-compact-context-split-fallback-40-japanese-kana-homophone-context-target-script-field-repair";
const PROVIDER_PROFILE =
  "translator=tencent/Hy-MT3-1.8B-GGUF@0296962:Hy-MT3-1.8B-Q4_K_M.gguf:sha256=bae6e591103654ff43ef0de7d1492f6e6df1f955505f6bb2cc52e86fc399a942" +
  "|semantic_reviewer=Qwen/Qwen3-4B-GGUF@bc640142c66e1fdd12af0bd68f40445458f3869b:Qwen3-4B-Q4_K_M.gguf:sha256=7485fe6f11af29433bc51cab58009521f205840f5b4ae3a32fa7f92e8534fdf5" +
  "|review_mode=single-pass-semantic-fluency" +
  "|review_batch=compact-translatable-fields-adaptive-split-single-pass" +
  "|similarity=sentence-transformers/LaBSE@836121a0533e5664b21c7aacc5d22951f2b8b25b" +
  "|runtime=github-actions-cpu";

const jwks = createRemoteJWKSet(
  new URL("https://token.actions.githubusercontent.com/.well-known/jwks"),
);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function authenticate(request: Request, keySet: typeof jwks = jwks, allowedRef: string | string[] = configuredAllowedRefs()): Promise<void> {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) throw new Error("Missing GitHub OIDC bearer token.");
  const token = authorization.slice("Bearer ".length).trim();
  const { payload } = await jwtVerify(token, keySet, { issuer: ISSUER, audience: AUDIENCE });
  if (
    payload.repository !== REPOSITORY ||
    payload.repository_owner_id !== REPOSITORY_OWNER_ID ||
    payload.repository_id !== REPOSITORY_ID ||
    typeof payload.ref !== "string" || !(Array.isArray(allowedRef) ? allowedRef.includes(payload.ref) : payload.ref === allowedRef) ||
    payload.sub !== `repo:WhiteWingCat@${REPOSITORY_OWNER_ID}/swiftdictionary@${REPOSITORY_ID}:ref:${payload.ref}` ||
    payload.workflow_ref !== `${WORKFLOW_PATH}${payload.ref}` ||
    !(["workflow_dispatch", "push", "schedule"].includes(String(payload.event_name))) ||
    !(payload.actor === ACTOR || (payload.actor === AUTOMATION_ACTOR && payload.event_name === "workflow_dispatch"))
  ) {
    throw new Error("GitHub workflow identity is not authorized for this translation worker.");
  }
}

type BridgeDependencies = {
  jwks?: typeof jwks;
  supabase?: ReturnType<typeof createClient>;
  localWorkerEnabled?: boolean;
  sourceEnqueueEnabled?: boolean;
  dailyBudget?: number;
  allowedRef?: string;
  workerSettings?: {
    local_worker_enabled: boolean;
    source_enqueue_enabled: boolean;
    daily_budget: number;
  };
};

export async function handleRequest(request: Request, dependencies: BridgeDependencies = {}): Promise<Response> {
  if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);

  try {
    await authenticate(request, dependencies.jwks ?? jwks, dependencies.allowedRef);
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : "Unauthorized." }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Request body must be valid JSON." }, 400);
  }
  if (!isRecord(body) || typeof body.action !== "string") {
    return json({ ok: false, error: "Invalid translation bridge action." }, 400);
  }

  let supabase = dependencies.supabase;
  if (!supabase) {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return json({ ok: false, error: "Translation bridge service configuration is incomplete." }, 503);
    }
    supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  let settings = dependencies.workerSettings;
  if (!settings) {
    const { data, error } = await supabase.rpc("u311_get_translation_worker_settings");
    if (error || !isRecord(data) ||
      typeof data.local_worker_enabled !== "boolean" ||
      typeof data.source_enqueue_enabled !== "boolean" ||
      !Number.isInteger(data.daily_budget) ||
      Number(data.daily_budget) < 0 || Number(data.daily_budget) > 9000
    ) {
      return json({ ok: false, error: "Translation worker controls are unavailable or invalid; processing is disabled." }, 503);
    }
    settings = {
      local_worker_enabled: data.local_worker_enabled,
      source_enqueue_enabled: data.source_enqueue_enabled,
      daily_budget: Number(data.daily_budget),
    };
  }
  const enabled = dependencies.localWorkerEnabled ?? settings.local_worker_enabled;
  const sourceEnqueueEnabled = dependencies.sourceEnqueueEnabled ?? settings.source_enqueue_enabled;
  const dailyBudget = dependencies.dailyBudget ?? settings.daily_budget;

  if (body.action === "status") {
    return json({
      ok: true,
      worker_enabled: enabled,
      source_enqueue_enabled: sourceEnqueueEnabled,
      daily_budget: dailyBudget,
      qa_version: QA_VERSION,
    });
  }

  if (body.action === "configure_rollout") {
    if (!sourceEnqueueEnabled) return json({ ok: true, disabled: true });
    if (
      typeof body.target_language !== "string" || !/^[a-z]{2,3}$/.test(body.target_language) ||
      !["incremental", "course_first"].includes(String(body.mode)) ||
      !Array.isArray(body.source_languages) || body.source_languages.length < 1 ||
      body.source_languages.length > 20 ||
      body.source_languages.some((code) => typeof code !== "string" || !/^[a-z]{2,3}$/.test(code) || code === body.target_language) ||
      new Set(body.source_languages).size !== body.source_languages.length
    ) {
      return json({ ok: false, error: "Invalid language rollout configuration." }, 400);
    }
    const { data, error } = await supabase.rpc("u311_configure_translation_rollout", {
      p_target_language: body.target_language,
      p_mode: body.mode,
      p_source_language_order: body.source_languages,
    });
    if (error) return json({ ok: false, error: "Language rollout configuration was rejected." }, 502);
    return json({ ok: true, configured: data === true });
  }

  if (body.action === "enqueue_course_database_sources") {
    if (!sourceEnqueueEnabled) return json({ ok: true, disabled: true, source_records: 0 });
    if (
      typeof body.target_language !== "string" || !/^[a-z]{2,3}$/.test(body.target_language) ||
      typeof body.source_language !== "string" || !/^[a-z]{2,3}$/.test(body.source_language) ||
      body.source_language === body.target_language
    ) {
      return json({ ok: false, error: "Invalid database-backed course inventory request." }, 400);
    }
    const { data, error } = await supabase.rpc("u311_enqueue_course_database_sources", {
      p_target_language: body.target_language,
      p_source_language: body.source_language,
    });
    if (error) return json({ ok: false, error: "Database-backed course inventory was rejected." }, 502);
    return json({ ok: true, source_records: Number(data) || 0 });
  }

  if (body.action === "complete_course_scan") {
    if (!sourceEnqueueEnabled) return json({ ok: true, disabled: true });
    if (
      typeof body.target_language !== "string" || !/^[a-z]{2,3}$/.test(body.target_language) ||
      typeof body.source_language !== "string" || !/^[a-z]{2,3}$/.test(body.source_language) ||
      body.source_language === body.target_language ||
      !Number.isInteger(body.expected_source_count) ||
      Number(body.expected_source_count) < 0 || Number(body.expected_source_count) > 1000000
    ) {
      return json({ ok: false, error: "Invalid course scan completion envelope." }, 400);
    }
    const { data, error } = await supabase.rpc("u311_complete_translation_course_scan", {
      p_target_language: body.target_language,
      p_source_language: body.source_language,
      p_expected_source_count: body.expected_source_count,
    });
    if (error) return json({ ok: false, error: "Course scan completion was rejected." }, 502);
    return json({ ok: true, completed: data === true, expected_source_count: body.expected_source_count });
  }

  if (body.action === "withdraw") {
    if (!sourceEnqueueEnabled) return json({ ok: true, disabled: true, withdrawn: 0 });
    if (!Array.isArray(body.sources) || body.sources.length < 1 || body.sources.length > 20) {
      return json({ ok: false, error: "Withdrawal batches must contain 1 to 20 source records." }, 400);
    }
    const allowedTypes = new Set(["dictionary_entry", "lesson", "daily_learning_item", "flashcard_item", "quiz_question", "educationtile_question"]);
    for (const item of body.sources) {
      if (!isRecord(item) || !allowedTypes.has(String(item.content_type)) ||
        typeof item.source_id !== "string" || !item.source_id.trim() || item.source_id.length > 240 ||
        typeof item.source_language !== "string" || !/^[a-z]{2,3}$/.test(item.source_language)) {
        return json({ ok: false, error: "Invalid source withdrawal envelope." }, 400);
      }
    }
    const { data, error } = await supabase.rpc("u311_withdraw_translation_sources", {
      p_sources: body.sources,
    });
    if (error) return json({ ok: false, error: "Source withdrawal RPC rejected the batch." }, 502);
    return json({ ok: true, withdrawn: Number(data) || 0, records: body.sources.length });
  }

  if (body.action === "enqueue") {
    if (!sourceEnqueueEnabled) return json({ ok: true, disabled: true, validated: 0, enqueued: 0 });
    if (!Array.isArray(body.jobs) || body.jobs.length < 1 || body.jobs.length > 20) {
      return json({ ok: false, error: "Enqueue batches must contain 1 to 20 source records." }, 400);
    }
    const allowedTypes = new Set(["dictionary_entry", "lesson", "daily_learning_item", "flashcard_item"]);
    const normalizedJobs: Record<string, unknown>[] = [];
    for (const item of body.jobs) {
      if (!isRecord(item) || !allowedTypes.has(String(item.content_type))) {
        return json({ ok: false, error: "Unsupported source content envelope." }, 400);
      }
      if (
        typeof item.source_id !== "string" || !item.source_id.trim() || item.source_id.length > 240 ||
        typeof item.source_revision !== "string" || !item.source_revision.trim() || item.source_revision.length > 64 ||
        typeof item.source_language !== "string" || !/^[a-z]{2,3}$/.test(item.source_language) ||
        (!isRecord(item.payload) && !Array.isArray(item.payload)) ||
        new TextEncoder().encode(JSON.stringify(item.payload)).byteLength > 64000
      ) {
        return json({ ok: false, error: "Invalid or oversized source record." }, 400);
      }
      normalizedJobs.push({
        content_type: item.content_type,
        source_id: item.source_id,
        source_revision: item.source_revision,
        source_language: item.source_language,
        payload: item.payload,
        schema_version: typeof item.schema_version === "string" ? item.schema_version.slice(0, 64) : "1",
        prompt_version: typeof item.prompt_version === "string" ? item.prompt_version.slice(0, 64) : "u3.11-1",
      });
    }
    const { data, error } = await supabase.rpc("u311_enqueue_translation_jobs_batch", {
      p_jobs: normalizedJobs,
    });
    if (error) return json({ ok: false, error: "Batched source enqueue RPC rejected the request." }, 502);
    return json({ ok: true, validated: normalizedJobs.length, enqueued: Number(data) || 0 });
  }

  if (!enabled || !Number.isInteger(dailyBudget) || dailyBudget <= 0) {
    return json({ ok: true, disabled: true, jobs: [] });
  }

  if (body.action === "claim") {
    if (body.qa_version !== QA_VERSION) {
      return json({ ok: false, error: "Worker QA profile mismatch; refresh the local worker before claiming jobs." }, 409);
    }
    if (!isUuid(body.worker_id)) return json({ ok: false, error: "Invalid worker identity." }, 400);
    const batchSize = Number(body.batch_size);
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10) {
      return json({ ok: false, error: "Batch size must be between 1 and 10." }, 400);
    }
    const contentType = body.content_type;
    if (contentType !== undefined && contentType !== "dictionary_entry") {
      return json({ ok: false, error: "This recovery worker is restricted to Dictionary entries." }, 400);
    }
    const claimRpc = contentType === "dictionary_entry"
      ? "u311_claim_dictionary_translation_jobs"
      : "u311_claim_translation_jobs";
    const { data, error } = await supabase.rpc(claimRpc, {
      p_worker_id: body.worker_id,
      p_batch_size: batchSize,
      p_daily_budget: Math.min(dailyBudget, 10000),
    });
    if (error) return json({ ok: false, error: "Unable to claim translation jobs." }, 502);
    return json({ ok: true, jobs: Array.isArray(data) ? data : [] });
  }

  if (body.action === "reuse") {
    if (body.qa_version !== QA_VERSION) {
      return json({ ok: false, error: "Worker QA profile mismatch; approval reuse is blocked." }, 409);
    }
    if (!isUuid(body.worker_id) || !/^[1-9][0-9]{0,17}$/.test(String(body.job_id))) {
      return json({ ok: false, error: "Invalid reuse identity." }, 400);
    }
    const { data, error } = await supabase.rpc("u311_reuse_translation_job", {
      p_job_id: String(body.job_id),
      p_worker_id: body.worker_id,
      p_qa_version: QA_VERSION,
      p_provider_profile: PROVIDER_PROFILE,
    });
    if (error) return json({ ok: false, error: "Translation approval reuse was rejected." }, 502);
    return json({ ok: true, reused: data === true });
  }

  if (body.action === "publish") {
    if (body.qa_version !== QA_VERSION) {
      return json({ ok: false, error: "Worker QA profile mismatch; publication is blocked." }, 409);
    }
    if (!isUuid(body.worker_id) || !/^[1-9][0-9]{0,17}$/.test(String(body.job_id))) {
      return json({ ok: false, error: "Invalid publication identity." }, 400);
    }
    if (!isRecord(body.translated_payload) && !Array.isArray(body.translated_payload)) {
      return json({ ok: false, error: "Translated payload must be an object or array." }, 400);
    }
    const { data, error } = await supabase.rpc("u311_publish_translation_job", {
      p_job_id: String(body.job_id),
      p_worker_id: body.worker_id,
      p_translated_payload: body.translated_payload,
      p_qa_version: QA_VERSION,
      p_provider_profile: PROVIDER_PROFILE,
    });
    if (error) return json({ ok: false, error: "Translation publication was rejected." }, 502);
    return json({ ok: true, published: data === true });
  }

  if (body.action === "fail") {
    if (!isUuid(body.worker_id) || !/^[1-9][0-9]{0,17}$/.test(String(body.job_id))) {
      return json({ ok: false, error: "Invalid failed-job identity." }, 400);
    }
    const retrySeconds = Math.max(15, Math.min(86400, Number(body.retry_seconds) || 60));
    const message = typeof body.error === "string" ? body.error.slice(0, 1000) : "Local translation failed.";
    const { data, error } = await supabase.rpc("u311_fail_translation_job", {
      p_job_id: String(body.job_id),
      p_worker_id: body.worker_id,
      p_error: message,
      p_retry_seconds: retrySeconds,
    });
    if (error) return json({ ok: false, error: "Unable to record translation failure." }, 502);
    return json({ ok: true, status: data });
  }

  return json({ ok: false, error: "Unsupported translation bridge action." }, 400);
}

if (import.meta.main) Deno.serve((request) => handleRequest(request));
