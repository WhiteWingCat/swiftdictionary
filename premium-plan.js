/* SwiftDictionary U2.9.0 — dedicated Premium information page navigation. */
(() => {
  "use strict";
  const triggers = [
    document.getElementById("premiumPlanOpen"),
    document.getElementById("menuPremiumPlanOpen")
  ].filter(Boolean);
  if (!triggers.length) return;
  triggers.forEach(trigger => trigger.addEventListener("click", event => {
    event.preventDefault();
    const destination = new URL("premium-plan.html", document.baseURI);
    window.location.assign(destination.href);
  }));
})();
