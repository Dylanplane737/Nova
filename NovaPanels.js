/* =========================================================
   NOVA UNIVERSAL SIDE-PANEL SYSTEM
   Shared panel host for contextual tools and future app integrations.
   ========================================================= */
(() => {
  "use strict";

  const tabBar = document.getElementById("novaTabsBar");
  if (!document.body || !tabBar) {
    console.error("Nova Panels: Nova's application shell was not found.");
    return;
  }

  const panelWidth = 352;
  const panels = new Map();
  const integrations = new Map();
  let activePanelId = null;
  let returnFocusTo = null;
  let touchStart = null;

  const style = document.createElement("style");
  style.id = "nova-universal-panel-styles";
  style.textContent = `
    :root { --nova-side-panel-width: ${panelWidth}px; }

    #novaPanelBackdrop {
      position: fixed;
      inset: 0;
      z-index: 2998;
      border: 0;
      border-radius: 0;
      padding: 0;
      margin: 0;
      background: rgba(0, 12, 22, .38);
      box-shadow: none;
      cursor: default;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity .18s ease, visibility 0s linear .18s;
    }

    #novaPanelBackdrop.is-visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition: opacity .18s ease, visibility 0s;
    }

    /* The panel and its bookmark tab share one dock. The tab can never drift
       away from the panel because both are positioned in this same element. */
    #novaPanelDock {
      position: fixed;
      inset: 0 auto 0 0;
      z-index: 2999;
      width: var(--nova-side-panel-width);
      pointer-events: none;
      transform: translateX(-100%);
      transition: transform .24s cubic-bezier(.22,.68,.24,1);
    }

    #novaPanelDock.is-open {
      transform: translateX(0);
    }

    #novaPanelDock[hidden] {
      display: none !important;
    }

    #novaSidePanel {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: flex;
      flex-direction: column;
      width: 100%;
      max-width: none;
      box-sizing: border-box;
      color: var(--ns-text, #122c40);
      background: var(--ns-bg, #fff);
      border-right: 1px solid var(--ns-border, #e3eaf2);
      box-shadow: 8px 0 22px rgba(0, 0, 0, .14);
      transform: perspective(1100px) rotateY(-76deg) translateX(-12px);
      transform-origin: left center;
      transform-style: preserve-3d;
      backface-visibility: hidden;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: transform .24s cubic-bezier(.22,.68,.24,1), opacity .18s ease, visibility 0s linear .24s;
    }

    #novaSidePanel.is-open {
      transform: perspective(1100px) rotateY(0deg) translateX(0);
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transition: transform .24s cubic-bezier(.22,.68,.24,1), opacity .18s ease, visibility 0s;
    }

    .nova-side-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 58px;
      padding: 10px 14px;
      box-sizing: border-box;
      border-bottom: 1px solid var(--ns-border, #e3eaf2);
      background: var(--ns-surface, #f4f7fb);
    }

    .nova-side-panel-title {
      min-width: 0;
      margin: 0;
      color: inherit;
      font: 700 16px/1.3 system-ui, sans-serif;
      text-align: left;
      overflow-wrap: anywhere;
    }

    #novaSidePanelClose {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 36px;
      width: 36px !important;
      min-width: 36px !important;
      height: 36px !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 1px solid var(--ns-border, #dce5ed) !important;
      border-radius: 9px !important;
      color: inherit !important;
      background: transparent !important;
      box-shadow: none !important;
      font: 24px/1 Arial, sans-serif !important;
    }

    #novaSidePanelClose:hover {
      background: var(--ns-hover, #ebf2f9) !important;
      transform: none !important;
    }

    #novaSidePanelContent {
      min-height: 0;
      flex: 1;
      overflow: auto;
      overscroll-behavior: contain;
      padding: 14px;
      box-sizing: border-box;
      color: inherit;
      text-align: left;
      -webkit-overflow-scrolling: touch;
    }

    #novaSidePanel #timelineContainer {
      display: block;
      width: 100%;
      max-width: none;
      max-height: none;
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      overflow: visible;
      color: inherit;
      background: transparent;
    }

    #novaSidePanel #timelineContainer h3 {
      display: none;
    }

    #novaSidePanel .timeline-count {
      color: var(--ns-sub, #5f7688);
    }

    #novaSidePanel .timeline-item {
      background: var(--ns-surface, #f4f7fb);
      border-color: var(--ns-border, #e3eaf2);
      color: var(--ns-text, #122c40);
    }

    #novaPanelParkingLot {
      position: fixed;
      left: -10000px;
      top: 0;
      width: var(--nova-side-panel-width);
      height: 1px;
      overflow: hidden;
      visibility: hidden;
      pointer-events: none;
    }

    #novaPanelEdgeToggle {
      position: absolute;
      left: calc(100% - 1px);
      top: 50%;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 76px !important;
      min-width: 76px !important;
      height: 64px !important;
      margin: 0 !important;
      padding: 8px 10px !important;
      border: 1px solid rgba(76, 96, 108, .30) !important;
      border-left: 0 !important;
      border-radius: 0 9px 9px 0 !important;
      color: #435866 !important;
      background: #edf2f4 !important;
      box-shadow: 3px 3px 10px rgba(0,0,0,.13), inset 0 1px 0 rgba(255,255,255,.9) !important;
      transform: translate(calc(-100% + 15px), -50%);
      transform-origin: left center;
      transition: transform .18s cubic-bezier(.22,.68,.24,1), background .18s ease, box-shadow .18s ease;
      pointer-events: auto;
      cursor: pointer;
    }

    #novaPanelEdgeToggle .nova-notebook-tab-label {
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      font: 700 9px/1 system-ui, sans-serif;
      letter-spacing: .14em;
      text-transform: uppercase;
      user-select: none;
    }

    /* A transparent extension makes the tiny resting edge easy to find and click.
       It expands the hover/click target without making the tab itself larger. */
    #novaPanelEdgeToggle::after {
      content: "";
      position: absolute;
      left: 100%;
      top: -18px;
      width: 22px;
      height: calc(100% + 36px);
      background: transparent;
      pointer-events: auto;
    }

    #novaPanelEdgeToggle:hover,
    #novaPanelEdgeToggle:focus-visible,
    #novaPanelDock.is-open #novaPanelEdgeToggle {
      transform: translate(0, -50%);
      background: #f6f8f9 !important;
      box-shadow: 3px 3px 12px rgba(0,0,0,.16), inset 0 1px 0 #fff !important;
    }

    #novaPanelEdgeToggle:focus-visible {
      outline: 2px solid var(--nova-accent, #2596be);
      outline-offset: 2px;
    }

    #novaPanelEdgeToggle[hidden] {
      display: none !important;
    }

    #novaPanelHint {
      position: absolute;
      top: 50%;
      left: calc(100% + 88px);
      z-index: 3;
      width: 218px;
      box-sizing: border-box;
      padding: 10px 12px;
      border: 1px solid var(--ns-border, #dbe3e9);
      border-radius: 9px;
      color: var(--ns-text, #243b4b);
      background: var(--ns-bg, #fff);
      box-shadow: 0 5px 18px rgba(0,0,0,.13);
      font: 12px/1.45 system-ui, sans-serif;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translate(-5px, -50%);
      transition: opacity .16s ease, transform .16s ease, visibility 0s linear .16s;
    }

    #novaPanelDock.is-intro-visible:not(.is-open) #novaPanelHint {
      opacity: 1;
      visibility: visible;
      transform: translate(0, -50%);
      transition: opacity .16s ease, transform .16s ease, visibility 0s;
    }

    .nova-integration-intro {
      margin: 0 0 14px;
      color: var(--ns-sub, #5f7688);
      font: 13px/1.55 system-ui, sans-serif;
    }

    .nova-integration-empty {
      padding: 16px;
      border: 1px dashed var(--ns-border-strong, #c9d7e3);
      border-radius: 12px;
      color: var(--ns-sub, #5f7688);
      background: var(--ns-surface, #f4f7fb);
      font: 13px/1.55 system-ui, sans-serif;
    }

    .nova-integration-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .nova-integration-entry {
      display: flex;
      align-items: center;
      gap: 11px;
      width: 100%;
      min-height: 58px;
      box-sizing: border-box;
      padding: 10px 12px;
      border: 1px solid var(--ns-border, #e3eaf2);
      border-radius: 11px;
      color: var(--ns-text, #122c40);
      background: var(--ns-surface, #f4f7fb);
      text-align: left;
      cursor: pointer;
    }

    .nova-integration-entry:hover:not(:disabled) {
      border-color: var(--nova-accent, #2596be);
      background: var(--ns-hover, #ebf2f9);
      transform: none;
    }

    .nova-integration-entry:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .nova-integration-icon {
      display: inline-flex;
      flex: 0 0 34px;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 9px;
      background: var(--ns-hover, #ebf2f9);
      font-size: 18px;
    }

    .nova-integration-copy {
      display: flex;
      flex: 1;
      min-width: 0;
      flex-direction: column;
      gap: 3px;
    }

    .nova-integration-name {
      font: 700 13px/1.35 system-ui, sans-serif;
    }

    .nova-integration-description {
      color: var(--ns-sub, #5f7688);
      font: 11px/1.4 system-ui, sans-serif;
    }

    .nova-integration-status {
      color: var(--ns-sub, #5f7688);
      font: 10px/1.3 system-ui, sans-serif;
      white-space: nowrap;
    }

    @media (min-width: 801px) {
      body {
        transition: padding-left .24s cubic-bezier(.22,.68,.24,1);
      }

      body.nova-side-panel-open {
        box-sizing: border-box;
        padding-left: var(--nova-side-panel-width);
      }
    }

    @media (max-width: 800px) {
      :root { --nova-side-panel-width: min(88vw, 380px); }

      body.nova-side-panel-open {
        padding-left: 0;
      }

      #novaPanelHint {
        width: min(218px, calc(100vw - 120px));
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #novaPanelDock,
      #novaSidePanel,
      #novaPanelBackdrop,
      #novaPanelEdgeToggle,
      #novaPanelHint,
      body {
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.id = "novaPanelBackdrop";
  backdrop.tabIndex = -1;
  backdrop.setAttribute("aria-label", "Close side panel");

  const parkingLot = document.createElement("div");
  parkingLot.id = "novaPanelParkingLot";
  parkingLot.setAttribute("aria-hidden", "true");

  const panel = document.createElement("aside");
  panel.id = "novaSidePanel";
  panel.setAttribute("aria-label", "Nova side panel");
  panel.setAttribute("aria-hidden", "true");

  const header = document.createElement("header");
  header.className = "nova-side-panel-header";

  const title = document.createElement("h2");
  title.className = "nova-side-panel-title";
  title.id = "novaSidePanelTitle";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.id = "novaSidePanelClose";
  closeButton.textContent = "×";
  closeButton.title = "Close panel";
  closeButton.setAttribute("aria-label", "Close panel");

  const content = document.createElement("div");
  content.id = "novaSidePanelContent";

  header.append(title, closeButton);
  panel.append(header, content);

  const panelDock = document.createElement("div");
  panelDock.id = "novaPanelDock";

  const edgeToggleButton = document.createElement("button");
  edgeToggleButton.type = "button";
  edgeToggleButton.id = "novaPanelEdgeToggle";
  edgeToggleButton.innerHTML = '<span class="nova-notebook-tab-label">Tools</span>';
  edgeToggleButton.title = "Open Tools";
  edgeToggleButton.setAttribute("aria-label", "Open Tools");
  edgeToggleButton.setAttribute("aria-expanded", "false");

  const panelHint = document.createElement("div");
  panelHint.id = "novaPanelHint";
  panelHint.setAttribute("role", "tooltip");
  panelHint.textContent = "Your tools and integrations live here. Click the tab to open them.";

  panelDock.append(panel, edgeToggleButton, panelHint);
  document.body.append(backdrop, parkingLot, panelDock);

  const timelineContainer = document.getElementById("timelineContainer");
  const timelineList = document.getElementById("timelineList");
  if (timelineContainer) parkingLot.appendChild(timelineContainer);

  function currentContext() {
    const home = document.getElementById("novaHomePanel");
    return home && !home.hidden ? "home" : "search";
  }

  function supportsContext(definition, context) {
    return definition.contexts.includes(context);
  }

  function isAvailable(definition, context) {
    if (!supportsContext(definition, context)) return false;
    try {
      return typeof definition.available === "function"
        ? !!definition.available(context)
        : definition.available !== false;
    } catch (error) {
      console.warn("Nova panel availability check failed:", definition.id, error);
      return false;
    }
  }

  function refreshToggle() {
    const context = currentContext();
    if (activePanelId) {
      const activeDefinition = panels.get(activePanelId);
      if (!activeDefinition || !isAvailable(activeDefinition, context)) {
        closePanel({ restoreFocus: false });
        return;
      }
    }

    const available = Array.from(panels.values())
      .filter(definition => isAvailable(definition, context))
      .sort((a, b) => a.priority - b.priority);

    const selected = available[0] || null;
    const panelOpenOrClosing = !!activePanelId || !!closingPanelId;
    const shownDefinition = panels.get(activePanelId || closingPanelId);
    panelDock.hidden = !selected;
    edgeToggleButton.hidden = !selected;
    edgeToggleButton.title = panelOpenOrClosing
      ? "Close " + (shownDefinition?.title || "Tools")
      : selected
        ? "Open " + selected.title
        : "Open Tools";
    edgeToggleButton.setAttribute("aria-label", edgeToggleButton.title);
    edgeToggleButton.setAttribute("aria-expanded", String(!!activePanelId));

    if (activePanelId) {
      panelDock.classList.add("is-open");
      panelDock.classList.remove("is-intro-visible");
    } else if (!closingPanelId) {
      panelDock.classList.remove("is-open");
    }
  }

  let closingPanelId = null;
  let pendingCloseFinish = null;
  let pendingCloseTimer = null;
  let pendingCloseListener = null;

  function finishPendingPanelClose() {
    if (!pendingCloseFinish) return;
    const finish = pendingCloseFinish;
    pendingCloseFinish = null;
    if (pendingCloseTimer !== null) {
      window.clearTimeout(pendingCloseTimer);
      pendingCloseTimer = null;
    }
    if (pendingCloseListener) {
      panel.removeEventListener("transitionend", pendingCloseListener);
      pendingCloseListener = null;
    }
    finish();
  }

  function closePanel(options = {}) {
    if (!activePanelId) return;

    const previousId = activePanelId;
    const previousDefinition = panels.get(previousId);
    activePanelId = null;
    closingPanelId = previousId;

    panel.classList.remove("is-open");
    panelDock.classList.remove("is-open", "is-intro-visible");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
    document.body.classList.remove("nova-side-panel-open");
    backdrop.classList.remove("is-visible");

    pendingCloseFinish = () => {
      if (activePanelId || closingPanelId !== previousId || panel.classList.contains("is-open")) return;

      if (previousDefinition && typeof previousDefinition.onClose === "function") {
        try {
          previousDefinition.onClose({ api, context: currentContext() });
        } catch (error) {
          console.warn("Nova panel close handler failed:", previousId, error);
        }
      }

      content.replaceChildren();
      panel.removeAttribute("data-panel-id");
      closingPanelId = null;
      refreshToggle();

      document.dispatchEvent(new CustomEvent("nova:panel-closed", {
        detail: { id: previousId }
      }));
    };

    pendingCloseListener = event => {
      if (event.target === panel && event.propertyName === "transform") {
        finishPendingPanelClose();
      }
    };
    panel.addEventListener("transitionend", pendingCloseListener);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishPendingPanelClose();
    } else {
      pendingCloseTimer = window.setTimeout(finishPendingPanelClose, 330);
    }

    refreshToggle();

    if (options.restoreFocus !== false && returnFocusTo && returnFocusTo.isConnected) {
      returnFocusTo.focus({ preventScroll: true });
    }
    returnFocusTo = null;
  }

  function openPanel(id, options = {}) {
    const definition = panels.get(id);
    const context = options.context || currentContext();

    if (!definition || !isAvailable(definition, context)) return false;
    if (activePanelId === id) {
      closePanel();
      return true;
    }

    if (activePanelId) closePanel({ restoreFocus: false });
    finishPendingPanelClose();
    activePanelId = id;
    panelDock.hidden = false;
    panelDock.classList.add("is-open");
    panelDock.classList.remove("is-intro-visible");
    panel.inert = false;
    try {
      window.localStorage.setItem("novaPanelIntroSeen", "true");
    } catch {}
    returnFocusTo = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : edgeToggleButton;

    title.textContent = definition.title;
    content.replaceChildren();

    try {
      definition.render({
        container: content,
        context,
        api
      });
    } catch (error) {
      console.error("Nova panel failed to render:", id, error);
      const message = document.createElement("p");
      message.textContent = "This panel couldn't be opened. Try again.";
      content.appendChild(message);
    }

    panel.dataset.panelId = id;
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("nova-side-panel-open");
    backdrop.classList.add("is-visible");
    refreshToggle();

    document.dispatchEvent(new CustomEvent("nova:panel-opened", {
      detail: { id, context }
    }));
    return true;
  }

  function registerPanel(definition) {
    if (!definition || !/^[a-z0-9][a-z0-9:_-]{0,79}$/i.test(definition.id || "")) {
      throw new TypeError("Nova panel registration requires a valid id.");
    }
    if (typeof definition.render !== "function") {
      throw new TypeError("Nova panel registration requires a render function.");
    }

    const normalized = {
      id: definition.id,
      title: String(definition.title || "Nova panel"),
      contexts: Array.isArray(definition.contexts) && definition.contexts.length
        ? definition.contexts.slice()
        : ["home"],
      priority: Number.isFinite(definition.priority) ? definition.priority : 100,
      available: definition.available,
      render: definition.render,
      onClose: definition.onClose
    };
    panels.set(normalized.id, normalized);
    refreshToggle();

    return function unregisterPanel() {
      if (activePanelId === normalized.id) closePanel({ restoreFocus: false });
      panels.delete(normalized.id);
      refreshToggle();
    };
  }

  function renderIntegrationDirectory(container) {
    const intro = document.createElement("p");
    intro.className = "nova-integration-intro";
    intro.textContent = "Open connected apps from Nova Home. Future integrations can register here without changing the panel layout.";
    container.appendChild(intro);

    const list = document.createElement("div");
    list.className = "nova-integration-list";
    container.appendChild(list);

    const entries = Array.from(integrations.values())
      .sort((a, b) => a.name.localeCompare(b.name));

    if (!entries.length) {
      const empty = document.createElement("div");
      empty.className = "nova-integration-empty";
      empty.textContent = "No integrations are available yet. The integration launcher is ready for future apps such as calendars, mail, and cloud storage.";
      list.appendChild(empty);
      return;
    }

    entries.forEach(integration => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nova-integration-entry";
      button.disabled = integration.enabled === false;

      const icon = document.createElement("span");
      icon.className = "nova-integration-icon";
      icon.textContent = integration.icon || "↗";

      const copy = document.createElement("span");
      copy.className = "nova-integration-copy";

      const name = document.createElement("span");
      name.className = "nova-integration-name";
      name.textContent = integration.name;

      const description = document.createElement("span");
      description.className = "nova-integration-description";
      description.textContent = integration.description || "Open this Nova integration.";

      copy.append(name, description);
      button.append(icon, copy);

      const status = document.createElement("span");
      status.className = "nova-integration-status";
      status.textContent = integration.enabled === false ? "Unavailable" : "Open";
      button.appendChild(status);

      button.addEventListener("click", () => {
        if (integration.enabled === false) return;
        openPanel("integration:" + integration.id, { context: "home" });
      });
      list.appendChild(button);
    });
  }

  function registerIntegration(integration) {
    if (!integration || !/^[a-z0-9][a-z0-9_-]{0,59}$/i.test(integration.id || "")) {
      throw new TypeError("Nova integration registration requires a valid id.");
    }
    if (typeof integration.render !== "function") {
      throw new TypeError("Nova integration registration requires a render function.");
    }

    const normalized = {
      id: integration.id,
      name: String(integration.name || integration.id),
      description: String(integration.description || ""),
      icon: String(integration.icon || "↗"),
      enabled: integration.enabled !== false,
      render: integration.render
    };
    integrations.set(normalized.id, normalized);

    registerPanel({
      id: "integration:" + normalized.id,
      title: normalized.name,
      contexts: ["home"],
      available: () => normalized.enabled,
      render: args => normalized.render(args)
    });
    refreshToggle();

    return function unregisterIntegration() {
      if (activePanelId === "integration:" + normalized.id) closePanel({ restoreFocus: false });
      integrations.delete(normalized.id);
      panels.delete("integration:" + normalized.id);
      refreshToggle();
    };
  }

  const api = {
    registerPanel,
    registerIntegration,
    open: openPanel,
    close: closePanel,
    refresh: refreshToggle,
    getActivePanel: () => activePanelId,
    getContext: currentContext,
    openIntegration: id => openPanel("integration:" + id, { context: "home" }),
    toggleContextPanel: () => {
      if (activePanelId) {
        closePanel();
        return;
      }
      const context = currentContext();
      const candidate = Array.from(panels.values())
        .filter(definition => isAvailable(definition, context))
        .sort((a, b) => a.priority - b.priority)[0];
      if (candidate) openPanel(candidate.id, { context });
    }
  };

  registerPanel({
    id: "integrations",
    title: "Integrations",
    contexts: ["home"],
    priority: 10,
    available: () => true,
    render: ({ container }) => renderIntegrationDirectory(container)
  });

  if (timelineContainer && timelineList) {
    registerPanel({
      id: "timeline",
      title: "Timeline",
      contexts: ["search"],
      priority: 10,
      available: () => timelineContainer.style.display !== "none" && timelineList.children.length > 0,
      render: ({ container }) => {
        container.appendChild(timelineContainer);
        timelineContainer.style.display = "block";
      },
      onClose: () => {
        parkingLot.appendChild(timelineContainer);
      }
    });
  }

  function maybeShowPanelIntro() {
    if (activePanelId) return;
    try {
      if (window.localStorage.getItem("novaPanelIntroSeen") === "true") return;
    } catch {}
    panelDock.classList.add("is-intro-visible");
  }

  function hidePanelIntro() {
    if (!activePanelId) panelDock.classList.remove("is-intro-visible");
  }

  edgeToggleButton.addEventListener("pointerenter", event => {
    if (event.pointerType !== "touch") maybeShowPanelIntro();
  });
  edgeToggleButton.addEventListener("focus", maybeShowPanelIntro);
  panelDock.addEventListener("pointerleave", hidePanelIntro);
  edgeToggleButton.addEventListener("click", () => api.toggleContextPanel());
  closeButton.addEventListener("click", () => closePanel());
  backdrop.addEventListener("click", () => closePanel());

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && activePanelId) {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === "p") {
      event.preventDefault();
      api.toggleContextPanel();
    }
  });

  const searchInput = document.getElementById("urlInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      if (activePanelId && panels.get(activePanelId)?.contexts.includes("home")) {
        closePanel({ restoreFocus: false });
      }
    });
  }

  const tabBarObserver = new MutationObserver(refreshToggle);
  tabBarObserver.observe(tabBar, { attributes: true, attributeFilter: ["style", "class"] });

  const rootClassObserver = new MutationObserver(refreshToggle);
  rootClassObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  if (timelineContainer) {
    const timelineObserver = new MutationObserver(refreshToggle);
    timelineObserver.observe(timelineContainer, {
      attributes: true,
      attributeFilter: ["style"],
      childList: true,
      subtree: true
    });
  }

  const home = document.getElementById("novaHomePanel");
  if (home) {
    const homeObserver = new MutationObserver(() => {
      if (activePanelId) {
        const active = panels.get(activePanelId);
        if (active && !active.contexts.includes(currentContext())) {
          closePanel({ restoreFocus: false });
        }
      }
      refreshToggle();
    });
    homeObserver.observe(home, { attributes: true, attributeFilter: ["hidden"] });
  }

  panel.addEventListener("touchstart", event => {
    if (!event.touches || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  panel.addEventListener("touchend", event => {
    if (!touchStart || !event.changedTouches || !event.changedTouches.length) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    touchStart = null;
    if (deltaX < -72 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) closePanel();
  }, { passive: true });

  panel.addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });

  window.NovaPanels = api;
  refreshToggle();

  console.info("Nova universal side-panel system loaded.");
})();
