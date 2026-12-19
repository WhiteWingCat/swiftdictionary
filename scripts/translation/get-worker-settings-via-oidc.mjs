#!/usr/bin/env node
import fs from "node:fs";

const bridge = process.env.TRANSLATION_BRIDGE_URL;
const endpoint = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
if (!bridge || !endpoint || !requestToken) {
  throw new Error("GitHub OIDC or the environment translation bridge is unavailable.");
}
const separator = endpoint.includes("?") ? "&" : "?";
const tokenResponse = await fetch(endpoint + separator + new URLSearchParams({
  audience: "https://github.com/WhiteWingCat/swiftdictionary",
}), { headers: { authorization: "Bearer " + requestToken } });
if (!tokenResponse.ok) throw new Error("GitHub OIDC token request failed: " + tokenResponse.status);
const token = (await tokenResponse.json()).value;
if (typeof token !== "string" || !token) throw new Error("GitHub returned no OIDC token.");

const response = await fetch(bridge, {
  method: "POST",
  headers: { authorization: "Bearer " + token, "content-type": "application/json" },
  body: JSON.stringify({ action: "status" }),
});
const data = await response.json().catch(() => ({}));
if (!response.ok || data.ok !== true ||
  typeof data.worker_enabled !== "boolean" ||
  typeof data.source_enqueue_enabled !== "boolean" ||
  !Number.isInteger(data.daily_budget) || data.daily_budget < 0 || data.daily_budget > 50 ||
  typeof data.qa_version !== "string") {
  throw new Error("Environment translation bridge returned invalid operational controls: " + response.status);
}
const workerSource = fs.readFileSync(new URL("./local-worker.py", import.meta.url), "utf8");
const expectedQaVersion = workerSource.match(/^QA_VERSION = "([^"]+)"/m)?.[1];
if (!expectedQaVersion || data.qa_version !== expectedQaVersion) {
  throw new Error("Translation bridge QA profile mismatch. Worker expects " +
    String(expectedQaVersion ?? "an unknown profile") + " but bridge reports " +
    String(data.qa_version) + "; refuse to process jobs until the bridge is synchronized.");
}
const outputs = [
  "worker_enabled=" + String(data.worker_enabled),
  "source_enqueue_enabled=" + String(data.source_enqueue_enabled),
  "daily_budget=" + String(data.daily_budget),
  "qa_version=" + data.qa_version,
];
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, outputs.join("\n") + "\n");
console.log(JSON.stringify({
  worker_enabled: data.worker_enabled,
  source_enqueue_enabled: data.source_enqueue_enabled,
  daily_budget: data.daily_budget,
  qa_version: data.qa_version,
}));
