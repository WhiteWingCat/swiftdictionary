import { createClient } from "npm:@supabase/supabase-js@2";

export const BILLING_ENVIRONMENT = "sandbox";
export const PADDLE_API_BASE = "https://sandbox-api.paddle.com";
export const SANDBOX_PRICE_KEY = "sandbox-test-monthly-v1";
export const SANDBOX_PRICE_VERSION = 1;

const ALLOWED_ORIGINS = new Set([
  "https://swiftdictionary.pages.dev",
  "http://localhost:3000",
  "http://127.0.0.1:5500",
]);

export function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin === null || ALLOWED_ORIGINS.has(origin)
    || /^https:\/\/[a-z0-9-]+\.swiftdictionary\.pages\.dev$/i.test(origin);
  return {
    "Access-Control-Allow-Origin": allowed && origin ? origin : "null",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

export function jsonResponse(body: Record<string, unknown>, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export function getAdminClient() {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !key) throw new Error("supabase_server_configuration_missing");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export async function getAuthenticatedUser(req: Request) {
  const authorization = req.headers.get("authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return { user: null, error: "authentication_required" as const };
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (!url || !key) return { user: null, error: "server_configuration_error" as const };
  const client = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user?.id) return { user: null, error: "invalid_or_expired_session" as const };
  return { user: data.user, error: null };
}

export function getSandboxPriceConfig() {
  const priceId = Deno.env.get("PADDLE_SANDBOX_PRICE_ID") ?? "";
  const currency = Deno.env.get("PADDLE_SANDBOX_PRICE_CURRENCY") ?? "";
  const amount = Number(Deno.env.get("PADDLE_SANDBOX_PRICE_AMOUNT_MINOR") ?? "");
  if (!/^pri_[a-z0-9]{26}$/.test(priceId) || !/^[A-Z]{3}$/.test(currency)
      || !Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("paddle_sandbox_price_not_configured");
  }
  return { priceId, currency, amount };
}

export async function paddleApi(path: string, method: "GET" | "POST", body?: unknown) {
  const key = Deno.env.get("PADDLE_SANDBOX_API_KEY") ?? "";
  if (!key) throw new Error("paddle_sandbox_api_key_missing");
  const response = await fetch(PADDLE_API_BASE + path, {
    method,
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", Accept: "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  let payload: Record<string, unknown> = {};
  try { payload = text ? JSON.parse(text) : {}; } catch { /* provider response is not reflected to clients */ }
  return { response, payload };
}
