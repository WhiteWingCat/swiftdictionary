/* SwiftDictionary 16+ first-sign-in age eligibility confirmation.
 * Self-attestation only: no date of birth or identity document is collected.
 */
(() => {
  "use strict";

  const POLICY_VERSION = "2026-11-29-v1";
  let activeDialog = null;
  let returnFocus = null;
  const pendingChecks = new Map();

  function ensureDialog() {
    if (activeDialog) return activeDialog;

    const style = document.createElement("style");
    style.id = "swiftAgeGateStyles";
    style.textContent = `
      .swift-age-overlay[hidden]{display:none!important}
      .swift-age-overlay{position:fixed;inset:0;z-index:60000;display:grid;place-items:center;padding:18px;background:rgba(5,8,14,.88);backdrop-filter:blur(9px)}
      .swift-age-dialog{width:min(520px,100%);max-height:90dvh;overflow:auto;padding:26px;border:1px solid #465574;border-radius:20px;background:linear-gradient(145deg,#202a3b,#171d29);color:#f3f5fb;box-shadow:0 24px 70px #000b}
      .swift-age-dialog h2{margin:0 0 12px;font-size:1.45rem}
      .swift-age-dialog p{color:#c5cfdf;line-height:1.6}
      .swift-age-actions{display:grid;gap:10px;margin-top:22px}
      .swift-age-actions button{width:100%;min-height:46px}
      .swift-age-status{min-height:1.5em;margin:12px 0 0;color:#c5cfdf;font-size:.9rem}
      .swift-age-note{padding:12px;border:1px solid #3b4962;border-radius:12px;background:#172235}
      .swift-age-dialog button:focus-visible{outline:3px solid #c4d5ff;outline-offset:3px}
      @media(prefers-reduced-motion:reduce){.swift-age-overlay{backdrop-filter:none}}
    `;
    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.className = "swift-age-overlay";
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="swift-age-dialog" role="dialog" aria-modal="true" aria-labelledby="swiftAgeTitle" aria-describedby="swiftAgeDescription">
        <p class="eyebrow">AGE REQUIREMENT</p>
        <h2 id="swiftAgeTitle">Before you continue</h2>
        <p id="swiftAgeDescription">SwiftDictionary is intended for people aged 16 and older. Please confirm that you are at least 16 years old to continue using your account.</p>
        <p class="swift-age-note">We do not ask for your date of birth or identity documents for this confirmation. Your choice is recorded with your account so you do not need to confirm again unless this requirement changes.</p>
        <p class="swift-age-status" id="swiftAgeStatus" role="status" aria-live="polite"></p>
        <div class="swift-age-actions">
          <button type="button" class="primary-button" id="swiftAgeConfirm">I confirm that I am 16 or older</button>
          <button type="button" class="secondary-button" id="swiftAgeDecline">I am under 16</button>
        </div>
      </section>`;
    document.body.appendChild(overlay);

    const dialog = overlay.querySelector(".swift-age-dialog");
    const confirm = overlay.querySelector("#swiftAgeConfirm");
    const decline = overlay.querySelector("#swiftAgeDecline");
    const status = overlay.querySelector("#swiftAgeStatus");

    overlay.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...dialog.querySelectorAll("button:not(:disabled)")];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });

    activeDialog = { overlay, confirm, decline, status };
    return activeDialog;
  }

  function showDialog() {
    const dialog = ensureDialog();
    if (dialog.overlay.hidden) returnFocus = document.activeElement;
    dialog.status.textContent = "";
    dialog.confirm.disabled = false;
    dialog.decline.disabled = false;
    dialog.overlay.hidden = false;
    document.body.setAttribute("aria-busy", "true");
    dialog.confirm.focus();
    return dialog;
  }

  function hideDialog() {
    if (!activeDialog) return;
    activeDialog.overlay.hidden = true;
    document.body.removeAttribute("aria-busy");
    const target = returnFocus && returnFocus.isConnected ? returnFocus : null;
    returnFocus = null;
    target?.focus?.();
  }

  async function ensureInternal(user, client) {
    if (!user?.id || !client) return false;

    const { data, error } = await client
      .from("user_age_verifications")
      .select("confirmed_16_plus,policy_version")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      const dialog = showDialog();
      dialog.status.textContent = "We could not check your age confirmation. Please retry or sign out; account access remains locked until this check succeeds.";
      return new Promise((resolve) => {
        let settled = false;
        const finish = (value) => {
          if (settled) return;
          settled = true;
          dialog.confirm.onclick = null;
          dialog.decline.onclick = null;
          hideDialog();
          resolve(value);
        };
        dialog.confirm.onclick = async () => {
          dialog.confirm.disabled = true;
          dialog.decline.disabled = true;
          dialog.status.textContent = "Checking your account confirmation…";
          try {
            const allowed = await ensureInternal(user, client);
            finish(allowed);
          } catch {
            dialog.confirm.disabled = false;
            dialog.decline.disabled = false;
            dialog.status.textContent = "The check is still unavailable. Please retry or sign out.";
          }
        };
        dialog.decline.onclick = async () => {
          dialog.confirm.disabled = true;
          dialog.decline.disabled = true;
          dialog.status.textContent = "Signing you out…";
          try {
            const { error: signOutError } = await client.auth.signOut({ scope: "local" });
            if (signOutError) throw signOutError;
            finish(false);
          } catch (signOutError) {
            dialog.confirm.disabled = false;
            dialog.decline.disabled = false;
            dialog.status.textContent = "We could not complete sign-out. Please try again.";
            console.error("SwiftDictionary age-gate sign-out failed:", signOutError);
          }
        };
      });
    }

    if (data?.confirmed_16_plus === true && data?.policy_version === POLICY_VERSION) {
      if (activeDialog) hideDialog();
      return true;
    }

    const dialog = showDialog();
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        dialog.confirm.onclick = null;
        dialog.decline.onclick = null;
        hideDialog();
        resolve(value);
      };

      dialog.confirm.onclick = async () => {
        dialog.confirm.disabled = true;
        dialog.decline.disabled = true;
        dialog.status.textContent = "Saving your confirmation…";
        try {
          const { data: result, error: saveError } = await client.rpc("confirm_my_age_eligibility");
          if (saveError || result !== true) throw saveError || new Error("The confirmation was not saved.");
          finish(true);
        } catch (saveError) {
          dialog.confirm.disabled = false;
          dialog.decline.disabled = false;
          dialog.status.textContent = "We could not save your confirmation. Please check your connection and try again.";
          console.error("SwiftDictionary age confirmation failed:", saveError);
        }
      };

      dialog.decline.onclick = async () => {
        dialog.confirm.disabled = true;
        dialog.decline.disabled = true;
        dialog.status.textContent = "Signing you out…";
        try {
          const { error: signOutError } = await client.auth.signOut({ scope: "local" });
          if (signOutError) throw signOutError;
          dialog.status.textContent = "You must be at least 16 to use SwiftDictionary. You have been signed out.";
          finish(false);
        } catch (signOutError) {
          dialog.confirm.disabled = false;
          dialog.decline.disabled = false;
          dialog.status.textContent = "We could not complete sign-out. Please try again.";
          console.error("SwiftDictionary under-age sign-out failed:", signOutError);
        }
      };
    });
  }

  function ensure(user, client) {
    if (!user?.id || !client) return Promise.resolve(false);
    const existing = pendingChecks.get(user.id);
    if (existing) return existing;
    const pending = ensureInternal(user, client).finally(() => pendingChecks.delete(user.id));
    pendingChecks.set(user.id, pending);
    return pending;
  }

  window.SwiftAgeGate = Object.freeze({ ensure, policyVersion: POLICY_VERSION });
})();
