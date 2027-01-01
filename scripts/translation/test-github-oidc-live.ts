import { handleRequest } from "../../supabase/functions/translation-runner-bridge/index.ts";

const endpoint = Deno.env.get("ACTIONS_ID_TOKEN_REQUEST_URL");
const requestToken = Deno.env.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN");
const audience = "https://github.com/WhiteWingCat/swiftdictionary";
const workerSource = await Deno.readTextFile(new URL("./local-worker.py", import.meta.url));
const qaVersion = workerSource.match(/^QA_VERSION = "([^"]+)"/m)?.[1];
if (!qaVersion) throw new Error("Could not read the local worker QA profile.");
if (!endpoint || !requestToken) throw new Error("GitHub Actions did not provide an OIDC token request endpoint.");

const tokenUrl = new URL(endpoint);
if (tokenUrl.hostname !== "actions.githubusercontent.com" && !tokenUrl.hostname.endsWith(".actions.githubusercontent.com")) {
  throw new Error("GitHub supplied an unexpected OIDC token endpoint host.");
}
tokenUrl.searchParams.set("audience", audience);
const tokenResponse = await fetch(tokenUrl, {
  headers: { authorization: `Bearer ${requestToken}` },
  signal: AbortSignal.timeout(15000),
});
if (!tokenResponse.ok) throw new Error(`GitHub OIDC token request failed: HTTP ${tokenResponse.status}`);
const tokenPayload = await tokenResponse.json();
if (typeof tokenPayload.value !== "string" || !tokenPayload.value) {
  throw new Error("GitHub OIDC endpoint returned no token.");
}

const jwtPayloadPart = tokenPayload.value.split(".")[1];
const jwtPayloadBase64 = jwtPayloadPart.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(jwtPayloadPart.length / 4) * 4, "=");
const claims = JSON.parse(atob(jwtPayloadBase64));
console.log("GitHub OIDC claim summary:", JSON.stringify({
  iss: claims.iss, aud: claims.aud, sub: claims.sub, repository: claims.repository, repository_owner_id: claims.repository_owner_id, repository_id: claims.repository_id,
  ref: claims.ref, workflow_ref: claims.workflow_ref, actor: claims.actor, event_name: claims.event_name,
}));

const calls: string[] = [];
const supabase = {
  rpc: async (name: string) => {
    calls.push(name);
    return { data: [], error: null };
  },
};
const request = new Request("https://bridge.test/translation-runner-bridge", {
  method: "POST",
  headers: {
    authorization: `Bearer ${tokenPayload.value}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({
    action: "claim",
    qa_version: qaVersion,
    worker_id: "123e4567-e89b-42d3-a456-426614174000",
    batch_size: 1,
  }),
});

const response = await handleRequest(request, {
  supabase: supabase as never,
  localWorkerEnabled: true,
  sourceEnqueueEnabled: false,
  dailyBudget: 1,
  workerSettings: {
    local_worker_enabled: true,
    source_enqueue_enabled: false,
    daily_budget: 1,
  },
  allowedRef: Deno.env.get("TRANSLATION_ALLOWED_REF"),
});
const result = await response.json();
if (response.status !== 200 || result.ok !== true || !Array.isArray(result.jobs)) {
  throw new Error(`Real GitHub-issued OIDC token was rejected by bridge handler (HTTP ${response.status}): ${String(result.error ?? "unknown error")}`);
}
if (calls.length !== 1 || calls[0] !== "u311_claim_translation_jobs") {
  throw new Error("OIDC bridge did not route the authenticated claim to the expected RPC.");
}
Deno.stdout.write(new TextEncoder().encode("Real GitHub OIDC token accepted; bridge identity and claim routing passed.\n"));
