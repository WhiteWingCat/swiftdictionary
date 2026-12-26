import {
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  SignJWT,
} from "npm:jose@5.9.6";
import { assertEquals } from "jsr:@std/assert@1.0.14";
import { handleRequest } from "./index.ts";

const REPOSITORY = "WhiteWingCat/swiftdictionary";
const REF = "refs/heads/u3.11-multilingual-translation-bus";
const WORKFLOW_REF = `${REPOSITORY}/.github/workflows/u3-11-translation-worker.yml@${REF}`;
const ACTOR = "WhiteWingCat";
const AUDIENCE = "https://github.com/WhiteWingCat/swiftdictionary";
const ISSUER = "https://token.actions.githubusercontent.com";
const QA_VERSION = "u3.11-local-hymt3-qwen3-4b-compact-context-split-fallback-40-japanese-kana-homophone-context-target-script-field-repair";
const { publicKey, privateKey } = await generateKeyPair("RS256");
const publicJwk = await exportJWK(publicKey);
publicJwk.kid = "u311-test-key";
publicJwk.alg = "RS256";
publicJwk.use = "sig";
const testJwks = createLocalJWKSet({ keys: [publicJwk] });

async function makeRequest(
  body: unknown,
  claims: Record<string, unknown> = {},
  issuer = ISSUER,
  audience = AUDIENCE,
): Promise<Request> {
  const ref = String(claims.ref ?? REF);
  const workflowRef = String(claims.workflow_ref ?? `${REPOSITORY}/.github/workflows/u3-11-translation-worker.yml@${ref}`);
  const token = await new SignJWT({
    repository: REPOSITORY,
    repository_owner_id: "39023800",
    repository_id: "1427733644",
    ref,
    workflow_ref: workflowRef,
    actor: ACTOR,
    event_name: "push",
    ...claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: "u311-test-key" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(`repo:WhiteWingCat@39023800/swiftdictionary@1427733644:ref:${ref}`)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);
  return new Request("https://bridge.test/translation-runner-bridge", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockSupabase(result: unknown = 1, error: unknown = null) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const client = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.push({ name, args });
      return { data: result, error };
    },
  };
  return { client: client as never, calls };
}

function dependencies(
  supabase: ReturnType<typeof mockSupabase>,
  overrides: { localWorkerEnabled?: boolean; sourceEnqueueEnabled?: boolean; dailyBudget?: number; allowedRef?: string } = {},
) {
  return {
    jwks: testJwks as never,
    supabase: supabase.client,
    workerSettings: {
      local_worker_enabled: overrides.localWorkerEnabled ?? false,
      source_enqueue_enabled: overrides.sourceEnqueueEnabled ?? false,
      daily_budget: overrides.dailyBudget ?? 0,
    },
    ...overrides,
  };
}

Deno.test("OIDC bridge accepts the exact authorized push identity", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 10 }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).ok, true);
  assertEquals(supabase.calls[0].name, "u311_claim_translation_jobs");
  assertEquals(supabase.calls[0].args.p_batch_size, 10);
});

Deno.test("Dictionary-focused worker claims through the Dictionary-only RPC", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest({
      action: "claim",
      content_type: "dictionary_entry",
      qa_version: QA_VERSION,
      worker_id: "123e4567-e89b-42d3-a456-426614174000",
      batch_size: 10,
    }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 9000 }),
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).ok, true);
  assertEquals(supabase.calls[0].name, "u311_claim_dictionary_translation_jobs");
  assertEquals(supabase.calls[0].args.p_batch_size, 10);
});

Deno.test("Dictionary-focused bridge rejects other content types before database access", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest({
      action: "claim",
      content_type: "lesson",
      qa_version: QA_VERSION,
      worker_id: "123e4567-e89b-42d3-a456-426614174000",
      batch_size: 10,
    }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 9000 }),
  );
  assertEquals(response.status, 400);
  assertEquals(supabase.calls.length, 0);
});

Deno.test("bridge rejects missing or stale QA profiles before claiming work", async () => {
  for (const qaVersion of [undefined, "u3.11-local-hymt3-qwen3-8b-independent-batched-fluency-32-shared-han-headword"]) {
    const supabase = mockSupabase([]);
    const body: Record<string, unknown> = {
      action: "claim",
      worker_id: "123e4567-e89b-42d3-a456-426614174000",
      batch_size: 1,
    };
    if (qaVersion !== undefined) body.qa_version = qaVersion;
    const response = await handleRequest(
      await makeRequest(body),
      dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
    );
    assertEquals(response.status, 409);
    assertEquals(supabase.calls.length, 0);
  }
});

Deno.test("bridge rejects stale QA profiles for approval reuse and publication", async () => {
  for (const action of ["reuse", "publish"]) {
    const supabase = mockSupabase(true);
    const body = {
      action,
      qa_version: "u3.11-local-hymt3-qwen3-8b-independent-batched-fluency-32-shared-han-headword",
      worker_id: "123e4567-e89b-42d3-a456-426614174000",
      job_id: "42",
      translated_payload: { headword: "pintu" },
    };
    const response = await handleRequest(
      await makeRequest(body),
      dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
    );
    assertEquals(response.status, 409);
    assertEquals(supabase.calls.length, 0);
  }
});

Deno.test("OIDC bridge accepts the U4.0 Japanese expansion branch for Staging", async () => {
  const supabase = mockSupabase([]);
  const ref = "refs/heads/u4.0-japanese-expansion";
  const response = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { ref },
    ),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).ok, true);
});

Deno.test("OIDC bridge accepts main only when explicitly configured for Production", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { ref: "refs/heads/main" },
    ),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5, allowedRef: "refs/heads/main" }),
  );
  assertEquals(response.status, 200);
  assertEquals(supabase.calls[0].name, "u311_claim_translation_jobs");
});

Deno.test("OIDC bridge rejects main so this staging worker cannot target production", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { ref: "refs/heads/main" },
    ),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 401);
  assertEquals(supabase.calls.length, 0);
});

Deno.test("OIDC bridge accepts scheduled queue draining only on its configured ref", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { ref: "refs/heads/main", event_name: "schedule" },
    ),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5, allowedRef: "refs/heads/main" }),
  );
  assertEquals(response.status, 200);
  assertEquals(supabase.calls[0].name, "u311_claim_translation_jobs");
});

Deno.test("OIDC bridge accepts the exact manual-dispatch event", async () => {
  const supabase = mockSupabase([]);
  const response = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { event_name: "workflow_dispatch" },
    ),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 200);
});

Deno.test("OIDC bridge permits GitHub Actions bot only for explicit manual dispatch", async () => {
  const dispatchDb = mockSupabase([]);
  const dispatch = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { actor: "github-actions[bot]", event_name: "workflow_dispatch", ref: "refs/heads/u4.0-japanese-expansion" },
    ),
    dependencies(dispatchDb, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(dispatch.status, 200);
  assertEquals((await dispatch.json()).ok, true);

  const pushDb = mockSupabase([]);
  const push = await handleRequest(
    await makeRequest(
      { action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 },
      { actor: "github-actions[bot]", event_name: "push", ref: "refs/heads/u4.0-japanese-expansion" },
    ),
    dependencies(pushDb, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(push.status, 401);
  assertEquals(pushDb.calls.length, 0);
});

Deno.test("OIDC bridge rejects incorrect issuer and audience", async () => {
  const invalid = [
    await makeRequest({ action: "claim" }, {}, "https://evil.example", AUDIENCE),
    await makeRequest({ action: "claim" }, {}, ISSUER, "wrong-audience"),
  ];
  for (const request of invalid) {
    const supabase = mockSupabase([]);
    const response = await handleRequest(request, dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }));
    assertEquals(response.status, 401);
    assertEquals(supabase.calls.length, 0);
  }
});

Deno.test("OIDC bridge rejects wrong actor, ref, workflow and event", async () => {
  const invalidClaims = [
    { actor: "someone-else" },
    { repository_id: "999999" },
    { repository_owner_id: "999999" },
    { ref: "refs/heads/release" },
    { workflow_ref: "WhiteWingCat/swiftdictionary/.github/workflows/other.yml@refs/heads/u3.11-multilingual-translation-bus" },
    { event_name: "pull_request" },
  ];
  for (const claims of invalidClaims) {
    const supabase = mockSupabase([]);
    const response = await handleRequest(
      await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 }, claims),
      dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
    );
    assertEquals(response.status, 401);
    assertEquals(supabase.calls.length, 0);
  }
});

Deno.test("approval reuse delegates exact certificate checks to the guarded RPC", async () => {
  const supabase = mockSupabase(true);
  const response = await handleRequest(
    await makeRequest({
      action: "reuse",
      qa_version: QA_VERSION,
      worker_id: "123e4567-e89b-42d3-a456-426614174000",
      job_id: 42,
    }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).reused, true);
  assertEquals(supabase.calls[0].name, "u311_reuse_translation_job");
  assertEquals(supabase.calls[0].args.p_job_id, "42");
  assertEquals(typeof supabase.calls[0].args.p_qa_version, "string");
  assertEquals(typeof supabase.calls[0].args.p_provider_profile, "string");
});

Deno.test("approval reuse rejects malformed identities before database access", async () => {
  const supabase = mockSupabase(true);
  const response = await handleRequest(
    await makeRequest({ action: "reuse", qa_version: QA_VERSION, worker_id: "invalid", job_id: 0 }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(response.status, 400);
  assertEquals(supabase.calls.length, 0);
});

Deno.test("source enqueue remains disabled unless its separate flag is enabled", async () => {
  const supabase = mockSupabase(2);
  const envelope = {
    content_type: "dictionary_entry",
    source_id: "door",
    source_revision: "1",
    source_language: "en",
    payload: { headword: "door", definition: "An entrance panel." },
  };
  const disabled = await handleRequest(
    await makeRequest({ action: "enqueue", jobs: [envelope] }),
    dependencies(supabase),
  );
  assertEquals(disabled.status, 200);
  assertEquals((await disabled.json()).disabled, true);
  assertEquals(supabase.calls.length, 0);

  const enabled = await handleRequest(
    await makeRequest({ action: "enqueue", jobs: [envelope] }),
    dependencies(supabase, { sourceEnqueueEnabled: true }),
  );
  assertEquals(enabled.status, 200);
  assertEquals((await enabled.json()).enqueued, 2);
  assertEquals(supabase.calls[0].name, "u311_enqueue_translation_jobs_batch");
  assertEquals((supabase.calls[0].args.p_jobs as unknown[]).length, 1);
});

Deno.test("source enqueue rejects oversized batches and unsupported content types", async () => {
  const supabase = mockSupabase(0);
  const oversized = Array.from({ length: 21 }, (_, index) => ({
    content_type: "lesson", source_id: String(index), source_revision: "1",
    source_language: "en", payload: { title: "Lesson" },
  }));
  const response = await handleRequest(
    await makeRequest({ action: "enqueue", jobs: oversized }),
    dependencies(supabase, { sourceEnqueueEnabled: true }),
  );
  assertEquals(response.status, 400);
  assertEquals(supabase.calls.length, 0);
  const invalid = await handleRequest(
    await makeRequest({ action: "enqueue", jobs: [{ ...oversized[0], content_type: "private_user_data" }] }),
    dependencies(supabase, { sourceEnqueueEnabled: true }),
  );
  assertEquals(invalid.status, 400);
  assertEquals(supabase.calls.length, 0);
});

Deno.test("course rollout, database inventory and scan completion use guarded RPCs", async () => {
  const configDb = mockSupabase(true);
  const configured = await handleRequest(
    await makeRequest({ action: "configure_rollout", target_language: "ko", mode: "course_first", source_languages: ["en", "zh", "ms"] }),
    dependencies(configDb, { sourceEnqueueEnabled: true }),
  );
  assertEquals(configured.status, 200);
  assertEquals(configDb.calls[0].name, "u311_configure_translation_rollout");

  const inventoryDb = mockSupabase(2);
  const inventory = await handleRequest(
    await makeRequest({ action: "enqueue_course_database_sources", target_language: "ko", source_language: "en" }),
    dependencies(inventoryDb, { sourceEnqueueEnabled: true }),
  );
  assertEquals(inventory.status, 200);
  assertEquals((await inventory.json()).source_records, 2);
  assertEquals(inventoryDb.calls[0].name, "u311_enqueue_course_database_sources");

  const scanDb = mockSupabase(true);
  const completed = await handleRequest(
    await makeRequest({ action: "complete_course_scan", target_language: "ko", source_language: "en", expected_source_count: 10 }),
    dependencies(scanDb, { sourceEnqueueEnabled: true }),
  );
  assertEquals(completed.status, 200);
  assertEquals(scanDb.calls[0].name, "u311_complete_translation_course_scan");
});

Deno.test("static source withdrawals are separately gated and bounded", async () => {
  const sources = [{ content_type: "dictionary_entry", source_id: "old-word", source_language: "en" }];
  const disabledDb = mockSupabase(1);
  const disabled = await handleRequest(
    await makeRequest({ action: "withdraw", sources }),
    dependencies(disabledDb),
  );
  assertEquals(disabled.status, 200);
  assertEquals((await disabled.json()).disabled, true);
  assertEquals(disabledDb.calls.length, 0);

  const enabledDb = mockSupabase(1);
  const enabled = await handleRequest(
    await makeRequest({ action: "withdraw", sources }),
    dependencies(enabledDb, { sourceEnqueueEnabled: true }),
  );
  assertEquals(enabled.status, 200);
  assertEquals((await enabled.json()).records, 1);
  assertEquals(enabledDb.calls[0].name, "u311_withdraw_translation_sources");

  const tooMany = await handleRequest(
    await makeRequest({ action: "withdraw", sources: Array.from({ length: 21 }, (_, i) => ({ ...sources[0], source_id: String(i) })) }),
    dependencies(mockSupabase(0), { sourceEnqueueEnabled: true }),
  );
  assertEquals(tooMany.status, 400);

  const invalid = await handleRequest(
    await makeRequest({ action: "withdraw", sources: [{ ...sources[0], content_type: "private_user_data" }] }),
    dependencies(mockSupabase(0), { sourceEnqueueEnabled: true }),
  );
  assertEquals(invalid.status, 400);
});

Deno.test("disabled worker never claims jobs; enabled worker enforces batch limits", async () => {
  const supabase = mockSupabase([]);
  const request = await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 5 });
  const disabled = await handleRequest(request, dependencies(supabase));
  assertEquals((await disabled.json()).disabled, true);
  assertEquals(supabase.calls.length, 0);

  const invalidBatch = await handleRequest(
    await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 11 }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(invalidBatch.status, 400);
  assertEquals(supabase.calls.length, 0);
});

Deno.test("publish and fail actions are bound to validated job and worker identities", async () => {
  const supabase = mockSupabase(true);
  const workerId = "123e4567-e89b-42d3-a456-426614174000";
  const publish = await handleRequest(
    await makeRequest({ action: "publish", qa_version: QA_VERSION, worker_id: workerId, job_id: "42", translated_payload: { headword: "pintu" } }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(publish.status, 200);
  assertEquals(supabase.calls[0].name, "u311_publish_translation_job");
  const fail = await handleRequest(
    await makeRequest({ action: "fail", worker_id: workerId, job_id: "42", error: "review rejected", retry_seconds: 300 }),
    dependencies(supabase, { localWorkerEnabled: true, dailyBudget: 5 }),
  );
  assertEquals(fail.status, 200);
  assertEquals(supabase.calls[1].name, "u311_fail_translation_job");
});



Deno.test("authenticated status reports only bounded operational controls", async () => {
  const supabase = mockSupabase();
  const response = await handleRequest(
    await makeRequest({ action: "status" }),
    dependencies(supabase, { localWorkerEnabled: true, sourceEnqueueEnabled: false, dailyBudget: 9000 }),
  );
  assertEquals(response.status, 200);
  assertEquals(await response.json(), {
    ok: true,
    worker_enabled: true,
    source_enqueue_enabled: false,
    daily_budget: 9000,
    qa_version: QA_VERSION,
  });
  assertEquals(supabase.calls.length, 0);
});

Deno.test("bridge loads fail-closed worker controls from the private settings RPC", async () => {
  const settings = mockSupabase({
    local_worker_enabled: false,
    source_enqueue_enabled: false,
    daily_budget: 0,
  });
  const response = await handleRequest(
    await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 }),
    { jwks: testJwks as never, supabase: settings.client },
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).disabled, true);
  assertEquals(settings.calls.length, 1);
  assertEquals(settings.calls[0].name, "u311_get_translation_worker_settings");
});

Deno.test("bridge fails closed if worker settings are missing or exceed the hard daily cap", async () => {
  for (const invalid of [
    null,
    { local_worker_enabled: true, source_enqueue_enabled: true, daily_budget: 9001 },
    { local_worker_enabled: true, source_enqueue_enabled: true, daily_budget: "1000" },
  ]) {
    const settings = mockSupabase(invalid);
    const response = await handleRequest(
      await makeRequest({ action: "claim", qa_version: QA_VERSION, worker_id: "123e4567-e89b-42d3-a456-426614174000", batch_size: 1 }),
      { jwks: testJwks as never, supabase: settings.client },
    );
    assertEquals(response.status, 503);
    assertEquals(settings.calls.length, 1);
  }
});

Deno.test("missing authorization is rejected before body processing", async () => {
  const response = await handleRequest(new Request("https://bridge.test", { method: "POST" }), dependencies(mockSupabase()));
  assertEquals(response.status, 401);
});

Deno.test("GET requests are rejected", async () => {
  const response = await handleRequest(new Request("https://bridge.test", { method: "GET" }), dependencies(mockSupabase()));
  assertEquals(response.status, 405);
});
