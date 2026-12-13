import {
  BILLING_ENVIRONMENT, corsHeaders, getAdminClient, getAuthenticatedUser, jsonResponse, paddleApi,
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

  if (Deno.env.get("PADDLE_SANDBOX_PORTAL_ENABLED") !== "true") {
    return jsonResponse({ error: "sandbox_portal_disabled" }, 503, cors);
  }

  const admin = getAdminClient();
  const { data: billing, error } = await admin.rpc("get_paddle_customer_for_billing", {
    p_user_id: user.id, p_environment: BILLING_ENVIRONMENT,
  });
  if (error) {
    console.error("Paddle customer mapping lookup failed", error.code);
    return jsonResponse({ error: "billing_account_unavailable" }, 503, cors);
  }
  if (!billing?.customer_id) return jsonResponse({ error: "no_paddle_customer" }, 404, cors);

  const { response, payload } = await paddleApi(
    "/customers/" + encodeURIComponent(billing.customer_id) + "/portal-sessions",
    "POST",
    billing.subscription_ids?.length ? { subscription_ids: billing.subscription_ids.slice(0, 25) } : undefined,
  );
  const data = payload.data as Record<string, unknown> | undefined;
  const urls = data?.urls as Record<string, unknown> | undefined;
  const general = urls?.general as Record<string, unknown> | undefined;
  const overview = general?.overview;
  if (!response.ok || typeof overview !== "string" || !overview.startsWith("https://")) {
    console.error("Paddle customer portal session creation failed", response.status);
    return jsonResponse({ error: "customer_portal_unavailable" }, 502, cors);
  }
  // Authenticated links are temporary. Never persist them or return provider metadata.
  return jsonResponse({ url: overview }, 200, cors);
});
