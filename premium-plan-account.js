/* SwiftDictionary U3.8 — server-owned entitlement and gated Paddle sandbox actions. */
(() => {
  "use strict";
  const statusNode = document.getElementById("premiumAccountStatus");
  const detailNode = document.getElementById("premiumAccountDetail");
  const signInLink = document.getElementById("premiumAccountSignIn");
  const checkoutButton = document.getElementById("premiumSandboxCheckout");
  const portalButton = document.getElementById("premiumBillingPortal");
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
  let paddleLoadPromise = null;
  let paddleInitialized = false;
  let currentSession = null;
  let billingUi = null;

  const formatDate = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
  };

  function isNonProductionPreview() {
    const host = window.location.hostname.toLowerCase();
    return host !== "swiftdictionary.pages.dev"
      && (host === "localhost" || host === "127.0.0.1" || host.endsWith(".swiftdictionary.pages.dev"));
  }

  async function loadBillingUiConfig() {
    try {
      const response = await fetch("data/premium-plan-config.json", { cache: "no-store" });
      if (!response.ok) return;
      const plan = await response.json();
      const token = plan?.sandbox?.clientSideToken;
      const isStagingSupabase = typeof config.url === "string" && config.url.includes("ivatvkfrtifgfheeaelj.supabase.co");
      if (plan?.billingProvider?.id !== "paddle"
          || plan?.billingProvider?.sandboxIntegrationEnabled !== true
          || plan?.sandbox?.checkoutUiEnabled !== true
          || !isStagingSupabase
          || typeof token !== "string" || !token.startsWith("test_")
          || !isNonProductionPreview()) return;
      billingUi = { token };
    } catch (error) {
      console.warn("Premium sandbox UI configuration unavailable:", error);
    }
  }

  function loadPaddleJs() {
    if (window.Paddle) return Promise.resolve(window.Paddle);
    if (paddleLoadPromise) return paddleLoadPromise;
    paddleLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      script.async = true;
      script.onload = () => window.Paddle ? resolve(window.Paddle) : reject(new Error("paddle_js_unavailable"));
      script.onerror = () => reject(new Error("paddle_js_load_failed"));
      document.head.appendChild(script);
    });
    return paddleLoadPromise;
  }

  async function ensurePaddleInitialized() {
    const Paddle = await loadPaddleJs();
    if (!paddleInitialized) {
      Paddle.Environment.set("sandbox");
      Paddle.Initialize({
        token: billingUi.token,
        eventCallback: event => {
          if (event?.name === "checkout.completed") {
            statusNode.textContent = "Payment submitted — confirming sandbox subscription";
            detailNode.textContent = "Access changes only after the signed Paddle webhook is verified and processed by SwiftDictionary.";
            refreshAccountPlan().catch(() => {});
          }
        }
      });
      paddleInitialized = true;
    }
    return Paddle;
  }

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
      if (checkoutButton) checkoutButton.hidden = true;
      if (portalButton) portalButton.hidden = true;
      return;
    }
    const session = sessionResult.data?.session;
    currentSession = session;
    if (!session?.user?.id) {
      statusNode.textContent = "Sign in to view your account plan";
      detailNode.textContent = "Premium purchases are not publicly available. This page does not create or change subscriptions.";
      signInLink.hidden = false;
      if (checkoutButton) checkoutButton.hidden = true;
      if (portalButton) portalButton.hidden = true;
      return;
    }

    signInLink.hidden = true;
    const { data, error } = await client.from("user_entitlements")
      .select("plan_code,status,source,valid_from,valid_until")
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (sequence !== refreshSequence) return;
    if (error) {
      statusNode.textContent = "Account status could not be verified";
      detailNode.textContent = "Your entitlement could not be loaded securely. Please refresh or return to SwiftDictionary. We have not assumed that your account is Free or Premium.";
      signInLink.hidden = false;
      if (checkoutButton) checkoutButton.hidden = true;
      if (portalButton) portalButton.hidden = true;
      return;
    }

    const now = Date.now();
    const validFrom = !data?.valid_from || Date.parse(data.valid_from) <= now;
    const validUntil = !data?.valid_until || Date.parse(data.valid_until) > now;
    const premiumActive = data?.plan_code === "premium" && data.status === "active" && validFrom && validUntil;
    if (premiumActive) {
      statusNode.textContent = "Premium access is active";
      detailNode.textContent = data.valid_until
        ? "Your current Premium entitlement is valid until " + formatDate(data.valid_until) + "."
        : "Your account currently has an active Premium entitlement.";
    } else {
      statusNode.textContent = "Your account is on the Free plan";
      detailNode.textContent = "No currently valid Premium entitlement is recorded for this account. Purchases remain disabled until sandbox testing is explicitly configured.";
    }

    if (checkoutButton) checkoutButton.hidden = !billingUi || premiumActive;
    if (portalButton) portalButton.hidden = data?.source !== "payment_provider" || !isNonProductionPreview() || !config.url.includes("ivatvkfrtifgfheeaelj.supabase.co");
  }

  if (checkoutButton) checkoutButton.addEventListener("click", async () => {
    if (!billingUi || !currentSession?.user?.id) return;
    checkoutButton.disabled = true;
    statusNode.textContent = "Preparing secure sandbox checkout…";
    try {
      const { data, error } = await client.functions.invoke("paddle-sandbox-checkout", { body: {} });
      if (error || !data?.transaction_id || data.environment !== "sandbox") {
        throw new Error(data?.error || "sandbox_checkout_unavailable");
      }
      const Paddle = await ensurePaddleInitialized();
      Paddle.Checkout.open({ transactionId: data.transaction_id });
      statusNode.textContent = "Sandbox checkout opened";
      detailNode.textContent = "This is a Paddle test transaction. Premium access is not granted by opening checkout.";
    } catch (error) {
      console.warn("Paddle sandbox checkout could not open:", error);
      statusNode.textContent = "Sandbox checkout is unavailable";
      detailNode.textContent = "No Premium access was changed. Please try again after the sandbox configuration is checked.";
    } finally {
      checkoutButton.disabled = false;
    }
  });

  if (portalButton) portalButton.addEventListener("click", async () => {
    if (!currentSession?.user?.id) return;
    portalButton.disabled = true;
    try {
      const { data, error } = await client.functions.invoke("paddle-customer-portal", { body: {} });
      if (error || typeof data?.url !== "string" || !data.url.startsWith("https://")) {
        throw new Error(data?.error || "customer_portal_unavailable");
      }
      window.location.assign(data.url);
    } catch (error) {
      console.warn("Paddle customer portal could not open:", error);
      statusNode.textContent = "Subscription management is unavailable";
      detailNode.textContent = "Please refresh and try again. No subscription or payment details were changed.";
      portalButton.disabled = false;
    }
  });

  loadBillingUiConfig().then(() => refreshAccountPlan()).catch(error => {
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
