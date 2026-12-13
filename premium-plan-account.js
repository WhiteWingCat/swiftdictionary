/* SwiftDictionary U3.8 — read-only account entitlement summary. */
(() => {
  "use strict";
  const statusNode = document.getElementById("premiumAccountStatus");
  const detailNode = document.getElementById("premiumAccountDetail");
  const signInLink = document.getElementById("premiumAccountSignIn");
  if (!statusNode || !detailNode || !signInLink) return;

  const config = window.SWIFT_SUPABASE_CONFIG;
  const createClient = window.supabase?.createClient;
  if (!config?.url || !config?.anonKey || typeof createClient !== "function") {
    statusNode.textContent = "Account status is unavailable";
    detailNode.textContent = "The account service could not be initialized. No plan change or payment action was attempted.";
    return;
  }

  const client = createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  let refreshSequence = 0;
  const formatDate = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
  };

  async function refreshAccountPlan() {
    const sequence = ++refreshSequence;
    statusNode.textContent = "Checking your account plan…";
    detailNode.textContent = "Your plan status is read from your SwiftDictionary account.";
    const sessionResult = await client.auth.getSession();
    if (sequence !== refreshSequence) return;
    if (sessionResult.error) {
      statusNode.textContent = "Account status could not be verified";
      detailNode.textContent = "Please return to SwiftDictionary and try again.";
      signInLink.hidden = false;
      return;
    }
    const session = sessionResult.data?.session;
    if (!session?.user?.id) {
      statusNode.textContent = "Sign in to view your account plan";
      detailNode.textContent = "Premium is not available to purchase. This page does not create or change subscriptions.";
      signInLink.hidden = false;
      return;
    }

    signInLink.hidden = true;
    const { data, error } = await client.from("user_entitlements")
      .select("plan_code,status,valid_from,valid_until")
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (sequence !== refreshSequence) return;
    if (error) {
      statusNode.textContent = "Account status could not be verified";
      detailNode.textContent = "Your entitlement could not be loaded securely. Please refresh or return to SwiftDictionary. We have not assumed that your account is Free or Premium.";
      signInLink.hidden = false;
      return;
    }

    const now = Date.now();
    const validFrom = !data?.valid_from || Date.parse(data.valid_from) <= now;
    const validUntil = !data?.valid_until || Date.parse(data.valid_until) > now;
    const premiumActive = data?.plan_code === "premium" && data.status === "active" && validFrom && validUntil;
    if (premiumActive) {
      statusNode.textContent = "Premium access is active";
      detailNode.textContent = data.valid_until
        ? "Your current Premium entitlement is valid until " + formatDate(data.valid_until) + ". Billing self-service is not connected yet."
        : "Your account currently has an active Premium entitlement. Billing self-service is not connected yet.";
    } else {
      statusNode.textContent = "Your account is on the Free plan";
      detailNode.textContent = "No currently valid Premium entitlement is recorded for this account. Premium purchases remain disabled.";
    }
  }

  refreshAccountPlan().catch(error => {
    console.warn("Premium account status could not be loaded:", error);
    statusNode.textContent = "Account status could not be verified";
    detailNode.textContent = "Please return to SwiftDictionary and try again.";
  });
  client.auth.onAuthStateChange(() => {
    queueMicrotask(() => refreshAccountPlan().catch(error => {
      console.warn("Premium account status refresh failed:", error);
      statusNode.textContent = "Account status could not be verified";
      detailNode.textContent = "Please return to SwiftDictionary and try again.";
    }));
  });
})();
