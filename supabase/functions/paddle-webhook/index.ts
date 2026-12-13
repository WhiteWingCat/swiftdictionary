import { createClient } from "npm:@supabase/supabase-js@2";
import { verifyPaddleSignature } from "./_shared/paddle-signature.js";
import { BILLING_ENVIRONMENT, SANDBOX_PRICE_KEY, SANDBOX_PRICE_VERSION } from "./_shared/paddle-http.ts";

function response(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return response(405, { error: "method_not_allowed" });
  const declaredLength = Number(req.headers.get("content-length") ?? "0");
  if (declaredLength > 1_000_000) return response(413, { error: "payload_too_large" });

  if (Deno.env.get("PADDLE_SANDBOX_WEBHOOK_ENABLED") !== "true") {
    return response(503, { error: "sandbox_webhook_disabled" });
  }
  const secret = Deno.env.get("PADDLE_NOTIFICATION_WEBHOOK_SECRET") ?? "";
  const priceId = Deno.env.get("PADDLE_SANDBOX_PRICE_ID") ?? "";
  const currency = Deno.env.get("PADDLE_SANDBOX_PRICE_CURRENCY") ?? "";
  const amountMinor = Number(Deno.env.get("PADDLE_SANDBOX_PRICE_AMOUNT_MINOR") ?? "");
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!secret || !/^pri_[a-z0-9]{26}$/.test(priceId) || !/^[A-Z]{3}$/.test(currency)
      || !Number.isSafeInteger(amountMinor) || amountMinor <= 0 || !supabaseUrl || !serviceRoleKey) {
    return response(503, { error: "sandbox_webhook_not_configured" });
  }

  const rawBody = await req.text();
  if (rawBody.length > 1_000_000) return response(413, { error: "payload_too_large" });
  const valid = await verifyPaddleSignature(rawBody, req.headers.get("Paddle-Signature"), secret);
  if (!valid) return response(401, { error: "invalid_webhook_signature" });

  let event: Record<string, unknown>;
  try { event = JSON.parse(rawBody); } catch { return response(400, { error: "invalid_json" }); }
  if (typeof event.event_id !== "string" || typeof event.event_type !== "string"
      || typeof event.occurred_at !== "string" || !event.data || typeof event.data !== "object") {
    return response(400, { error: "invalid_event_envelope" });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data, error } = await admin.rpc("apply_paddle_subscription_event", {
    p_environment: BILLING_ENVIRONMENT, p_event: event, p_expected_price_id: priceId,
    p_expected_price_key: SANDBOX_PRICE_KEY, p_expected_price_version: SANDBOX_PRICE_VERSION,
    p_expected_currency: currency, p_expected_amount_minor: amountMinor,
  });
  if (error) {
    console.error("Paddle webhook database processing failed", error.code);
    return response(500, { error: "webhook_processing_failed" });
  }
  if (data?.status === "failed") {
    console.error("Paddle webhook requires manual subscription reconciliation", data.code);
    return response(500, { error: "webhook_reconciliation_required" });
  }
  return response(200, { received: true, status: data?.status ?? "processed" });
});
