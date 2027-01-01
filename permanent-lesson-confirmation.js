(() => {
  "use strict";
  if (window.__swiftLearningConfirmationInstalled) return;
  window.__swiftLearningConfirmationInstalled = true;
  const copy = "Selecting this lesson will consume one daily lessons allowance, are you sure?";
  let approvedButton = null;
  let backdrop = null;
  let lastFocused = null;
  let pendingNewStartStatus = false;
  let pendingResolver = null;

  function installStyles() {
    if (document.getElementById("swiftLearningConfirmationStyles")) return;
    const style = document.createElement("style");
    style.id = "swiftLearningConfirmationStyles";
    style.textContent = `
      .lesson-start-confirm-backdrop{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:20px;background:rgba(5,10,20,.68);backdrop-filter:blur(5px);opacity:0;transition:opacity .18s ease}
      .lesson-start-confirm-backdrop.is-open{opacity:1}
      .lesson-start-confirm-dialog{width:min(440px,100%);padding:26px;border:1px solid #91b5df;border-radius:20px;background:linear-gradient(135deg,#315f94 0%,#294d7e 52%,#142846 100%);color:#f4f8ff;box-shadow:0 24px 70px rgba(0,0,0,.48),inset 0 1px rgba(255,255,255,.1);transform:translateY(8px) scale(.985);transition:transform .18s ease}
      .lesson-start-confirm-backdrop.is-open .lesson-start-confirm-dialog{transform:translateY(0) scale(1)}
      .lesson-start-confirm-dialog p{margin:0 0 22px;color:#e5efff;line-height:1.65}
      .lesson-start-confirm-actions{display:flex;justify-content:flex-end;gap:10px}
      .lesson-start-confirm-actions button{min-width:104px;min-height:42px;padding:9px 18px;border:1px solid #91b5df;border-radius:11px;color:#f7f9ff;font:inherit;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#548ec4 0%,#376a9f 52%,#1b365d 100%);box-shadow:0 4px 0 #10233d,0 8px 16px rgba(0,0,0,.3),inset 0 1px rgba(255,255,255,.16)}
      .lesson-start-confirm-actions button[data-confirm="yes"]{background:linear-gradient(135deg,#75a9d8 0%,#4775a7 55%,#1b365d 100%);border-color:#d4e5fb}
      .lesson-start-confirm-actions button:focus-visible{outline:3px solid #b5d0ff;outline-offset:3px}
      .lesson-start-confirm-backdrop.is-quiz{background:radial-gradient(circle at 90% 5%,rgba(180,91,163,.35),transparent 40%),rgba(5,8,22,.82);backdrop-filter:blur(9px)}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-dialog{width:min(520px,100%);padding:clamp(24px,4vw,34px);border-color:#b17fae;border-radius:22px;background:radial-gradient(circle at 95% 0,rgba(220,137,203,.2),transparent 36%),linear-gradient(145deg,#1c385c 0%,#2d3b66 55%,#62365f 100%);box-shadow:0 28px 84px #050714cc,inset 0 1px #ffffff25}
      .lesson-start-confirm-dialog .lesson-start-confirm-eyebrow{margin:0 0 8px;color:#f0c8e8;font-size:.7rem;font-weight:900;letter-spacing:.16em}
      .lesson-start-confirm-dialog .lesson-start-confirm-title{margin:0 0 10px;color:#fff;font-size:clamp(1.35rem,3vw,1.75rem);line-height:1.2}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-dialog>p:last-of-type{margin:0 0 24px;color:#e7e1f0;line-height:1.7}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-actions button{min-height:46px;padding:10px 19px;border-color:#8da8c9;border-radius:12px;background:linear-gradient(125deg,#294c73,#3b3f6a 60%,#5b3a63);box-shadow:0 5px 0 #17172c,0 10px 18px #080d1b66}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-actions button[data-confirm="yes"]{border-color:#e4a6d4;background:linear-gradient(120deg,#477eb0,#674b8d 60%,#963f83)}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-actions button:hover{filter:brightness(1.12);transform:translateY(-1px)}
      .lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-actions button:focus-visible{outline-color:#f0b7e4}
      @media(prefers-reduced-motion:reduce){.lesson-start-confirm-backdrop,.lesson-start-confirm-dialog{transition:none}}
    `;
    document.head.appendChild(style);
  }
  installStyles();

  function closeDialog(confirmed) {
    if (!backdrop) return;
    const button = approvedButton;
    const resolve = pendingResolver;
    pendingResolver = null;
    backdrop.classList.remove("is-open");
    const finish = () => {
      backdrop?.remove();
      backdrop = null;
      approvedButton = null;
      if (confirmed && button) {
        // The allowance refresh can re-render lesson cards while the
        // confirmation is open. Resolve the current card by stable lesson ID
        // instead of silently dropping the confirmed start on a detached node.
        const target = button.isConnected ? button : [...document.querySelectorAll("#lessonCards .lesson-card")]
          .find(card => card.dataset.lessonId && card.dataset.lessonId === button.dataset.lessonId);
        if (target?.disabled) {
          const status = document.getElementById("lessonStatus");
          if (status) status.textContent = target.title || "Your daily lesson-completion allowance has been used.";
        } else if (target) {
          pendingNewStartStatus = true;
          target.dataset.confirmedLessonStart = "true";
          target.click();
        } else if (lastFocused?.isConnected) {
          lastFocused.focus();
        }
      } else if (lastFocused?.isConnected) {
        lastFocused.focus();
      }
      lastFocused = null;
      if (resolve) resolve(confirmed);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else window.setTimeout(finish, 190);
  }

  function showDialog(button, message = copy, labels = {}) {
    if (backdrop) return false;
    approvedButton = button;
    lastFocused = document.activeElement;
    backdrop = document.createElement("div");
    const quizTheme = labels.theme === "quiz";
    backdrop.className = "lesson-start-confirm-backdrop" + (quizTheme ? " is-quiz" : "");
    backdrop.innerHTML = quizTheme
      ? '<section class="lesson-start-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="lessonStartConfirmTitle" aria-describedby="lessonStartConfirmMessage"><p class="lesson-start-confirm-eyebrow">QUIZ CHECK</p><h2 class="lesson-start-confirm-title" id="lessonStartConfirmTitle"></h2><p id="lessonStartConfirmMessage"></p><div class="lesson-start-confirm-actions"><button type="button" data-confirm="no">Cancel</button><button type="button" data-confirm="yes">Confirm</button></div></section>'
      : '<section class="lesson-start-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="lessonStartConfirmMessage"><p id="lessonStartConfirmMessage"></p><div class="lesson-start-confirm-actions"><button type="button" data-confirm="no">Cancel</button><button type="button" data-confirm="yes">Confirm</button></div></section>';
    const messageNode = backdrop.querySelector("#lessonStartConfirmMessage");
    if (messageNode) messageNode.textContent = String(message || "");
    const titleNode = backdrop.querySelector("#lessonStartConfirmTitle");
    if (titleNode) titleNode.textContent = labels.title || "Confirm your Quiz action";
    backdrop.querySelector('[data-confirm="no"]').textContent = labels.cancelLabel || "Cancel";
    backdrop.querySelector('[data-confirm="yes"]').textContent = labels.confirmLabel || "Confirm";
    backdrop.addEventListener("click", event => {
      if (event.target === backdrop || event.target.closest('[data-confirm="no"]')) closeDialog(false);
      if (event.target.closest('[data-confirm="yes"]')) closeDialog(true);
    });
    backdrop.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); closeDialog(false); }
      if (event.key === "Tab") {
        const controls = [...backdrop.querySelectorAll("button")];
        if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
        else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
      }
    });
    document.body.appendChild(backdrop);
    requestAnimationFrame(() => {
      backdrop?.classList.add("is-open");
      backdrop?.querySelector('[data-confirm="yes"]')?.focus();
    });
    return true;
  }

  window.showLearningAllowanceConfirmation = (message, labels = {}) => new Promise(resolve => {
    if (backdrop) { resolve(false); return; }
    pendingResolver = resolve;
    if (!showDialog(null, message, labels)) {
      pendingResolver = null;
      resolve(false);
    }
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("#lessonCards .lesson-card");
    if (!button) return;
    // The Japanese branch preview is read-only: it has no account allowance
    // to confirm, so let the lesson reader receive the original click.
    if (window.SWIFT_JAPANESE_LESSONS_PREVIEW === true && window.SWIFT_ACTIVE_COURSE === "ja") return;
    if (button.dataset.confirmedLessonStart === "true") {
      delete button.dataset.confirmedLessonStart;
      return;
    }
    // Completed and in-progress cards are free to review/resume.
    if (button.querySelector(".lesson-status.completed,.lesson-status.in-progress")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showDialog(button);
  }, true);

  const status = document.getElementById("lessonStatus");
  if (status) {
    new MutationObserver(() => {
      const message = status.textContent.trim();
      const replacements = new Map([
        ["Your daily lesson-completion allowance has been used. You can still review completed lessons; new lessons unlock after the daily reset.","Your daily lesson allowance has been used. You can still review completed lessons; new lessons unlock after your local-day reset."],
        ["今日课程完成额度已用完。你仍可复习已完成的课程。","今日课程额度已用完。你仍可复习已完成的课程。"],
        ["Could not open lesson. Your saved progress remains available; please try again.","Today's daily lesson allowance has already been used. Your saved progress remains available; resume it after your local-day reset."],
        ["无法打开课程。已保存的进度仍可使用，请稍后再试。","今日课程额度已用完。你的学习进度仍会保留，可在本地日期重置后继续。"]
      ]);
      if (pendingNewStartStatus && message === "Lesson opened. Resuming is free.") {
        pendingNewStartStatus = false;
        status.textContent = "Lesson started. One daily lesson allowance has been used. Resuming is free.";
        return;
      }
      if (pendingNewStartStatus && message === "课程已打开，继续学习无需额外额度。") {
        pendingNewStartStatus = false;
        status.textContent = "课程已开始，已使用一次每日课程额度。继续学习无需再次消耗额度。";
        return;
      }
      if (replacements.has(message)) {
        pendingNewStartStatus = false;
        status.textContent = replacements.get(message);
        return;
      }
      if (pendingNewStartStatus && message) pendingNewStartStatus = false;
    }).observe(status,{childList:true,characterData:true,subtree:true});
  }
})();