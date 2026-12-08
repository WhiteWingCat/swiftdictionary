(() => {
  "use strict";
  let toastTimer = null;

  function showSwiftDictionaryToast(message, kind = "info", duration = 5000) {
    if (!document.body) return;
    let toast = document.getElementById("swiftDictionaryToast");
    if (!toast) {
      if (!document.getElementById("swiftDictionaryToastStyles")) {
        const style = document.createElement("style");
        style.id = "swiftDictionaryToastStyles";
        style.textContent = `
          #swiftDictionaryToast{position:fixed;left:50%;bottom:max(22px,env(safe-area-inset-bottom));z-index:20000;width:max-content;max-width:min(560px,calc(100vw - 32px));box-sizing:border-box;padding:13px 18px;border:1px solid #52627b;border-radius:13px;background:#202a3a;color:#f5f7fb;box-shadow:0 12px 32px #0006;font-size:.94rem;line-height:1.45;text-align:center;opacity:0;transform:translate(-50%,12px);pointer-events:none;transition:opacity .2s ease,transform .2s ease}
          #swiftDictionaryToast[data-kind="success"]{border-color:#47785f;background:#1d342a}
          #swiftDictionaryToast[data-kind="warning"]{border-color:#8a7443;background:#3a3020}
          #swiftDictionaryToast.is-visible{opacity:1;transform:translate(-50%,0)}
          @media(prefers-reduced-motion:reduce){#swiftDictionaryToast{transition-duration:.16s!important}}
        `;
        document.head.appendChild(style);
      }
      toast = document.createElement("div");
      toast.id = "swiftDictionaryToast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.setAttribute("aria-atomic", "true");
      document.body.appendChild(toast);
    }
    toast.textContent = String(message || "");
    toast.dataset.kind = kind;
    toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, Math.max(0, Number(duration) || 5000));
  }

  window.showSwiftDictionaryToast = showSwiftDictionaryToast;
})();
