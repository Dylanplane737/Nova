/* Nova Developer Mode — recovery menu */
(function () {
  "use strict";

  const STYLE_ID = "nova-dev-mode-styles";
  const SHORTCUT_LABEL = "Ctrl + Shift + 4";
  let overlay = null;
  let dialog = null;
  let previousFocus = null;

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function makeButton(label, className, action) {
    const button = makeElement("button", className, label);
    button.type = "button";
    button.addEventListener("click", action);
    return button;
  }

  function installStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = makeElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .nova-dev-overlay {
        position:fixed;
        inset:0;
        z-index:2147483647;
        display:none;
        align-items:center;
        justify-content:center;
        box-sizing:border-box;
        padding:16px;
        background:rgba(3,12,22,.74);
        -webkit-backdrop-filter:blur(9px) saturate(135%);
        backdrop-filter:blur(9px) saturate(135%);
        font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
        color:#edf7fc;
      }
      .nova-dev-overlay.show { display:flex; }
      .nova-dev-dialog {
        position:relative;
        width:min(510px,100%);
        max-height:calc(100vh - 32px);
        overflow:auto;
        box-sizing:border-box;
        padding:25px;
        border:1px solid rgba(181,224,242,.30);
        border-radius:19px;
        background:linear-gradient(145deg,rgba(15,39,55,.98),rgba(7,19,29,.98));
        color:#edf7fc;
        box-shadow:0 22px 70px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.08);
      }
      .nova-dev-eyebrow {
        margin:0 42px 7px 0;
        color:#85cce9;
        font-size:10px;
        font-weight:800;
        letter-spacing:.16em;
        text-transform:uppercase;
      }
      .nova-dev-title {
        margin:0;
        color:#fff;
        font-size:clamp(23px,5vw,29px);
        line-height:1.2;
      }
      .nova-dev-description {
        margin:10px 0 0;
        color:#b9d0dc;
        font-size:13px;
        line-height:1.6;
      }
      .nova-dev-close {
        position:absolute;
        top:15px;
        right:15px;
        display:grid;
        place-items:center;
        width:35px;
        height:35px;
        margin:0;
        padding:0;
        border:1px solid rgba(255,255,255,.19);
        border-radius:50%;
        background:rgba(255,255,255,.07);
        color:#fff;
        font-size:22px;
        line-height:1;
        cursor:pointer;
      }
      .nova-dev-shortcut {
        display:flex;
        align-items:center;
        flex-wrap:wrap;
        gap:6px;
        margin:17px 0 20px;
        color:#9bb8c7;
        font-size:11px;
      }
      .nova-dev-shortcut kbd {
        padding:4px 7px;
        border:1px solid rgba(255,255,255,.19);
        border-radius:6px;
        background:rgba(255,255,255,.08);
        color:#f2f9fc;
        font:600 11px system-ui,sans-serif;
      }
      .nova-dev-section-title {
        margin:0 0 9px;
        color:#d9edf6;
        font-size:12px;
        font-weight:750;
        letter-spacing:.04em;
      }
      .nova-dev-card {
        padding:15px;
        border:1px solid rgba(255,255,255,.13);
        border-radius:13px;
        background:rgba(255,255,255,.055);
      }
      .nova-dev-card-title {
        margin:0;
        color:#fff;
        font-size:14px;
        font-weight:750;
      }
      .nova-dev-card-copy {
        margin:6px 0 13px;
        color:#b5cad5;
        font-size:12px;
        line-height:1.55;
      }
      .nova-dev-actions {
        display:flex;
        justify-content:flex-end;
        flex-wrap:wrap;
        gap:9px;
        margin-top:18px;
      }
      .nova-dev-button {
        min-height:39px;
        margin:0;
        padding:9px 14px;
        border:1px solid rgba(255,255,255,.20);
        border-radius:9px;
        background:rgba(255,255,255,.08);
        color:#f3f9fc;
        font:650 12px system-ui,sans-serif;
        cursor:pointer;
        transition:background .16s ease,border-color .16s ease,transform .16s ease;
      }
      .nova-dev-button:hover:not(:disabled) {
        background:rgba(255,255,255,.15);
        border-color:rgba(255,255,255,.36);
        transform:translateY(-1px);
      }
      .nova-dev-button:disabled { opacity:.6; cursor:wait; }
      .nova-dev-button.primary {
        border-color:#258db7;
        background:#147ba4;
        color:#fff;
      }
      .nova-dev-button.danger {
        border-color:rgba(255,119,119,.48);
        background:rgba(160,42,48,.27);
        color:#ffdada;
      }
      .nova-dev-button.danger:hover:not(:disabled) {
        border-color:rgba(255,140,140,.8);
        background:rgba(177,48,55,.43);
      }
      .nova-dev-warning {
        margin:17px 0 0;
        padding:12px 13px;
        border:1px solid rgba(255,133,133,.30);
        border-radius:10px;
        background:rgba(155,43,49,.16);
        color:#ffdada;
        font-size:12px;
        line-height:1.6;
      }
      .nova-dev-status {
        margin:13px 0 0;
        color:#a9d9c2;
        font-size:12px;
        line-height:1.5;
      }
      .nova-dev-dialog button:focus-visible {
        outline:2px solid #7bd5fb;
        outline-offset:3px;
      }
      @media(max-width:520px) {
        .nova-dev-overlay { padding:9px; }
        .nova-dev-dialog { padding:20px; max-height:calc(100vh - 18px); border-radius:15px; }
        .nova-dev-actions { flex-direction:column-reverse; }
        .nova-dev-button { width:100%; }
      }
      @media(prefers-reduced-motion:reduce) {
        .nova-dev-button { transition:none; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    installStyles();

    overlay = makeElement("div", "nova-dev-overlay");
    overlay.setAttribute("aria-hidden", "true");
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close();
    });

    dialog = makeElement("section", "nova-dev-dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "novaDevModeTitle");
    dialog.tabIndex = -1;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    return overlay;
  }

  function addHeader(title, description) {
    const header = makeElement("header", "nova-dev-header");
    const eyebrow = makeElement("p", "nova-dev-eyebrow", "Nova / Developer Mode");
    const heading = makeElement("h2", "nova-dev-title", title);
    heading.id = "novaDevModeTitle";
    const copy = makeElement("p", "nova-dev-description", description);
    const closeButton = makeButton("×", "nova-dev-close", close);
    closeButton.setAttribute("aria-label", "Close Developer Mode");
    header.append(eyebrow, heading, copy, closeButton);
    dialog.appendChild(header);
  }

  function renderMenu() {
    dialog.replaceChildren();
    addHeader("Developer tools", "Local recovery controls for Nova. These tools affect this browser, not the live website or GitHub repository.");

    const shortcut = makeElement("div", "nova-dev-shortcut");
    shortcut.append(
      makeElement("span", "", "Open this menu anytime:"),
      makeElement("kbd", "", "Ctrl"),
      makeElement("span", "", "+"),
      makeElement("kbd", "", "Shift"),
      makeElement("span", "", "+"),
      makeElement("kbd", "", "4")
    );
    dialog.appendChild(shortcut);

    const sectionTitle = makeElement("h3", "nova-dev-section-title", "RECOVERY");
    const card = makeElement("section", "nova-dev-card");
    const cardTitle = makeElement("h4", "nova-dev-card-title", "Factory reset Nova");
    const cardCopy = makeElement("p", "nova-dev-card-copy", "Restore Nova's default settings by removing saved Nova data from this browser.");
    const resetButton = makeButton("Factory Reset Nova", "nova-dev-button danger", renderResetConfirmation);
    card.append(cardTitle, cardCopy, resetButton);
    dialog.append(sectionTitle, card);

    const footer = makeElement("div", "nova-dev-actions");
    footer.appendChild(makeButton("Close", "nova-dev-button", close));
    dialog.appendChild(footer);
  }

  function renderResetConfirmation() {
    dialog.replaceChildren();
    addHeader("Factory reset Nova?", "This will restore Nova to its default state on this browser.");

    const warning = makeElement(
      "p",
      "nova-dev-warning",
      "This permanently clears saved settings, tabs, bookmarks, shortcuts, search history, saved citations, research preferences, cached search results, and Nova Dash scores. This cannot be undone. Nova's app files are kept so the website can still open offline. Your online Nova website and GitHub repository will not be changed."
    );

    const actions = makeElement("div", "nova-dev-actions");
    const cancel = makeButton("Cancel", "nova-dev-button", renderMenu);
    const confirm = makeButton("Confirm Factory Reset", "nova-dev-button danger", performFactoryReset);
    actions.append(cancel, confirm);
    dialog.append(warning, actions);
    cancel.focus();
  }

  function performFactoryReset(event) {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = "Resetting Nova…";

    try {
      window.localStorage.clear();
      window.sessionStorage.clear();

      const status = makeElement("p", "nova-dev-status", "Nova's saved data has been cleared. Reloading with default settings…");
      dialog.appendChild(status);
      window.setTimeout(function () {
        window.location.reload();
      }, 350);
    } catch (error) {
      button.disabled = false;
      button.textContent = "Try Factory Reset Again";
      const status = makeElement("p", "nova-dev-warning", "Nova could not clear browser storage. Check the browser's site-data permissions and try again.");
      dialog.appendChild(status);
      console.warn("Nova factory reset failed:", error);
    }
  }

  function getFocusableElements() {
    if (!dialog) return [];
    return Array.from(dialog.querySelectorAll("button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])"))
      .filter(function (element) {
        return element.getAttribute("aria-hidden") !== "true";
      });
  }

  function open() {
    ensureOverlay();
    if (!overlay.classList.contains("show")) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    renderMenu();
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    const closeButton = dialog.querySelector(".nova-dev-close");
    if (closeButton) closeButton.focus();
  }

  function close() {
    if (!overlay || !overlay.classList.contains("show")) return;
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");
    if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
    previousFocus = null;
  }

  function handleKeydown(event) {
    if (overlay && overlay.classList.contains("show")) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key === "Tab") {
        const focusable = getFocusableElements();
        if (!focusable.length) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }

    const isShortcut = event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey &&
      (event.code === "Digit4" || event.key === "$" || event.key === "4");
    if (!isShortcut || event.repeat) return;

    event.preventDefault();
    event.stopPropagation();
    open();
  }

  document.addEventListener("keydown", handleKeydown);

  window.NovaDevMode = {
    open: open,
    close: close,
    shortcut: SHORTCUT_LABEL
  };
})();
