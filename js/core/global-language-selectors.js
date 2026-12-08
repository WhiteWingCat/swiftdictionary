(() => {
  "use strict";

  const SELECTOR_IDS = ["courseSelect", "translationSelect", "preferenceLearning", "preferenceTranslation", "dictionaryTopicSelect", "dictionaryCategorySelect", "dictionaryAlphabetSelect", "lessonTopicFilter"];
  const controls = new Map();
  let outsideListenerInstalled = false;

  function closeControl(control, restoreFocus = false) {
    if (!control || control.listbox.hidden) return;
    control.listbox.hidden = true;
    control.wrapper.classList.remove("is-open");
    control.trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) control.trigger.focus();
  }

  function closeAll(except = null) {
    for (const control of controls.values()) {
      if (control !== except) closeControl(control);
    }
  }

  function focusOption(control, index) {
    const options = [...control.listbox.querySelectorAll('[role="option"]:not(:disabled)')];
    if (!options.length) return;
    const next = Math.max(0, Math.min(options.length - 1, index));
    options[next].focus();
  }

  function chooseOption(control, option) {
    if (!option || option.disabled) return;
    control.select.value = option.value;
    control.select.dispatchEvent(new Event("change", { bubbles: true }));
    syncControl(control);
    closeControl(control, true);
  }

  function positionListbox(control) {
    if (!control || control.listbox.hidden) return;
    const rect=control.trigger.getBoundingClientRect();
    const viewportWidth=document.documentElement.clientWidth;
    const viewportHeight=window.innerHeight;
    const width=Math.min(Math.max(rect.width,205),viewportWidth-24);
    const left=Math.max(12,Math.min(rect.left,viewportWidth-width-12));
    const below=viewportHeight-rect.bottom-12;
    const above=rect.top-12;
    const openAbove=below<190&&above>below;
    const available=Math.max(120,Math.min(300,openAbove?above:below,viewportHeight*.6));
    control.listbox.style.position="fixed";
    control.listbox.style.left=left+"px";
    control.listbox.style.width=width+"px";
    control.listbox.style.maxWidth=(viewportWidth-24)+"px";
    control.listbox.style.maxHeight=available+"px";
    control.listbox.style.top=(openAbove?Math.max(12,rect.top-available-8):Math.min(viewportHeight-available-12,rect.bottom+8))+"px";
    control.listbox.style.bottom="auto";
  }

  function openControl(control, direction = 1) {
    if (!control || control.trigger.disabled) return;
    closeAll(control);
    // Build option buttons only when a selector is first opened. Keeping all
    // hidden options out of the initial DOM reduces startup nodes and work.
    if (!control.listbox.childElementCount) renderOptions(control);
    control.listbox.hidden = false;
    control.wrapper.classList.add("is-open");
    control.trigger.setAttribute("aria-expanded", "true");
    positionListbox(control);
    const options = [...control.listbox.querySelectorAll('[role="option"]:not(:disabled)')];
    const selectedIndex = options.findIndex(option => option.dataset.value === control.select.value);
    const target = selectedIndex >= 0 ? selectedIndex : (direction < 0 ? options.length - 1 : 0);
    focusOption(control, target);
  }

  function repositionOpenControls() {
    for(const control of controls.values()) if(!control.listbox.hidden) positionListbox(control);
  }

  function renderOptions(control) {
    const focusedValue = control.listbox.contains(document.activeElement)
      ? document.activeElement.dataset.value
      : null;
    control.listbox.replaceChildren();
    [...control.select.options].forEach(option => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "sd-language-option";
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.value === control.select.value));
      item.dataset.value = option.value;
      item.textContent = option.textContent.trim();
      item.disabled = option.disabled;
      item.tabIndex = -1;
      item.addEventListener("click", () => chooseOption(control, option));
      item.addEventListener("keydown", event => {
        const available = [...control.listbox.querySelectorAll('[role="option"]:not(:disabled)')];
        const index = available.indexOf(item);
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          focusOption(control, index + (event.key === "ArrowDown" ? 1 : -1));
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          focusOption(control, event.key === "Home" ? 0 : available.length - 1);
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          chooseOption(control, option);
        } else if (event.key === "Escape") {
          event.preventDefault();
          closeControl(control, true);
        } else if (event.key === "Tab") {
          closeControl(control);
          control.trigger.focus();
        }
      });
      control.listbox.append(item);
    });
    if (!control.listbox.hidden && focusedValue) {
      const index = [...control.listbox.querySelectorAll('[role="option"]')]
        .findIndex(option => option.dataset.value === focusedValue);
      if (index >= 0) focusOption(control, index);
    }
  }

  function syncControl(control) {
    const selected = control.select.selectedOptions?.[0]
      || [...control.select.options].find(option => option.value === control.select.value);
    control.value.textContent = control.select.value === "all" && control.select.dataset.placeholder ? control.select.dataset.placeholder : (selected?.textContent?.trim() || "Select");
    control.trigger.disabled = control.select.disabled || control.select.options.length === 0;
    control.trigger.setAttribute("aria-label", control.label);
    if (control.listbox.childElementCount) renderOptions(control);
  }

  function enhance(select) {
    if (!select || controls.has(select.id)) return;
    const label = select.closest("label");
    if (!label) return;

    const wrapper = document.createElement("div");
    const captionText = [...label.childNodes]
      .filter(node => node !== select && node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent)
      .join(" ")
      .trim();
    const isPreference = select.id.startsWith("preference");
    wrapper.className = [label.className, "sd-language-control", isPreference ? "sd-preference-language-control" : ""]
      .filter(Boolean)
      .join(" ");
    wrapper.id = label.id;
    wrapper.hidden = label.hidden;
    wrapper.dataset.controlFor = select.id;

    const icon = label.querySelector(".course-control-icon");
    const captionElement = label.querySelector("span");
    if (icon) wrapper.append(icon);
    else if (captionElement) {
      captionElement.classList.add("sd-language-caption");
      wrapper.append(captionElement);
    } else if (captionText) {
      const caption = document.createElement("span");
      caption.className = "sd-language-caption";
      caption.textContent = captionText;
      wrapper.append(caption);
    }
    label.replaceWith(wrapper);
    wrapper.append(select);

    select.classList.add("sd-select-bridge");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sd-language-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-autocomplete", "none");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", select.id + "Options");
    const value = document.createElement("span");
    value.className = "sd-language-value";
    const caret = document.createElement("span");
    caret.className = "sd-language-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";
    trigger.append(value, caret);

    const listbox = document.createElement("div");
    listbox.id = select.id + "Options";
    listbox.className = "sd-language-listbox";
    listbox.setAttribute("role", "listbox");
    listbox.setAttribute("aria-label", select.getAttribute("aria-label") || captionText || "Select language");
    listbox.hidden = true;
    wrapper.append(trigger, listbox);

    const control = { select, wrapper, trigger, value, listbox, label: select.getAttribute("aria-label") || captionText || "Select language" };
    controls.set(select.id, control);

    trigger.addEventListener("click", () => {
      if (listbox.hidden) openControl(control);
      else closeControl(control);
    });
    trigger.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openControl(control, event.key === "ArrowDown" ? 1 : -1);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (listbox.hidden) openControl(control);
        else closeControl(control);
      } else if (event.key === "Escape") {
        closeControl(control);
      }
    });
    select.addEventListener("change", () => syncControl(control));

    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(() => syncControl(control));
      observer.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "label", "title"] });
    }
    syncControl(control);
  }

  function sync() {
    for (const control of controls.values()) syncControl(control);
  }

  function init() {
    SELECTOR_IDS.forEach(id => enhance(document.getElementById(id)));
    if (!outsideListenerInstalled) {
      document.addEventListener("pointerdown", event => {
        for (const control of controls.values()) {
          if (!control.wrapper.contains(event.target)) closeControl(control);
        }
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeAll();
      });
      document.addEventListener("scroll",repositionOpenControls,true);
      window.addEventListener("resize",repositionOpenControls);
      outsideListenerInstalled = true;
    }
  }

  window.SwiftGlobalSelectors = Object.freeze({ sync, refresh: sync });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
