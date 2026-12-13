import {
  BILLING_ENVIRONMENT, corsHeaders, getAdminClient, getAuthenticatedUser,
  getSandboxPriceConfig, jsonResponse, paddleApi, SANDBOX_PRICE_KEY, SANDBOX_PRICE_VERSION,
} from "./_shared/paddle-http.ts";

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const cors = corsHeaders(origin);
  if (req.method === "OPTIONS") {
    if (cors["Access-Control-Allow-Origin"] === "null" && origin) return new Response("Origin not allowed", { status: 403 });
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405, cors);
  if (cors["Access-Control-Allow-Origin"] === "null" && origin) return jsonResponse({ error: "origin_not_allowed" }, 403, cors);

  const { user, error: authError } = await getAuthenticatedUser(req);
  if (authError || !user) return jsonResponse({ error: authError ?? "authentication_required" }, 401, cors);

  if (Deno.env.get("PADDLE_SANDBOX_CHECKOUT_ENABLED") !== "true") {
    return jsonResponse({ error: "sandbox_checkout_disabled" }, 503, cors);
  }

  let price;
  try { price = getSandboxPriceConfig(); } catch {
    return jsonResponse({ error: "sandbox_checkout_not_configured" }, 503, cors);
  }

  const admin = getAdminClient();
  const attemptId = crypto.randomUUID();
  const { data: reservation, error: reserveError } = await admin.rpc("reserve_paddle_checkout", {
    p_attempt_id: attemptId, p_user_id: user.id, p_environment: BILLING_ENVIRONMENT, p_price_id: price.priceId,
  });
  if (reserveError) {
    console.error("Paddle checkout reservation failed", reserveError.code);
    return jsonResponse({ error: "checkout_reservation_failed" }, 503, cors);
  }
  if (reservation?.status === "pending" && reservation.transaction_id) {
    return jsonResponse({ transaction_id: reservation.transaction_id, environment: "sandbox", reused: true }, 200, cors);
  }
  if (reservation?.status !== "reserved") {
    const status = reservation?.status ?? "unknown";
    return jsonResponse({ error: status === "unknown" ? "checkout_requires_reconciliation" : status }, 409, cors);
  }

  let providerResult;
  try {
    providerResult = await paddleApi("/transactions", "POST", {
      items: [{ price_id: price.priceId, quantity: 1 }],
      collection_mode: "automatic",
      custom_data: {
        swift_user_id: user.id,
        swift_checkout_attempt_id: attemptId,
        swift_price_key: SANDBOX_PRICE_KEY,
        swift_price_version: SANDBOX_PRICE_VERSION,
        swift_billing_environment: BILLING_ENVIRONMENT,
      },
    });
  } catch {
    await admin.rpc("fail_paddle_checkout", {
      p_attempt_id: attemptId, p_user_id: user.id, p_environment: BILLING_ENVIRONMENT,
      p_status: "unknown", p_failure_code: "provider_network_outcome_unknown",
    });
    return jsonResponse({ error: "checkout_outcome_unknown_reconciliation_required" }, 503, cors);
  }

  const transactionId = (providerResult.payload.data as Record<string, unknown> | undefined)?.id;
  if (!providerResult.response.ok || typeof transactionId !== "string" || !/^txn_[a-z0-9]{26}$/.test(transactionId)) {
    const uncertain = providerResult.response.status >= 500 || providerResult.response.status === 429;
    await admin.rpc("fail_paddle_checkout", {
      p_attempt_id: attemptId, p_user_id: user.id, p_environment: BILLING_ENVIRONMENT,
      p_status: uncertain ? "unknown" : "failed",
      p_failure_code: uncertain ? "provider_response_uncertain" : "provider_rejected_checkout",
    });
    console.error("Paddle sandbox transaction creation failed", providerResult.response.status);
    return jsonResponse({ error: uncertain ? "checkout_outcome_unknown_reconciliation_required" : "checkout_creation_failed" }, 502, cors);
  }

  const { data: completed, error: completeError } = await admin.rpc("complete_paddle_checkout", {
    p_attempt_id: attemptId, p_user_id: user.id, p_environment: BILLING_ENVIRONMENT,
    p_transaction_id: transactionId, p_checkout_url: null,
  });
  if (completeError || completed?.status !== "pending") {
    console.error("Paddle transaction created but reservation completion failed", completeError?.code);
    return jsonResponse({ error: "checkout_created_reconciliation_required" }, 503, cors);
  }
  return jsonResponse({ transaction_id: transactionId, environment: "sandbox", reused: false }, 200, cors);
});
