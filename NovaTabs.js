/* =========================================================
   NOVA TABS v2
   Keeps Nova's REAL DOM in place so existing JS still works.
   ========================================================= */

(() => {
  const urlInput = document.getElementById("urlInput");
  const novaLogo = document.getElementById("Novalogopng");

  if (!urlInput || !novaLogo) {
    console.error("Nova Tabs: Nova UI not found.");
    return;
  }

  /* =====================================================
     STYLE
     ===================================================== */

  const style = document.createElement("style");

  style.textContent = `
    #novaTabsBar {
      position: sticky;
      top: 0;
      z-index: 999;

      display: flex;
      align-items: center;
      gap: 5px;

      margin: -32px -12px 18px -12px;
      padding: 7px 10px;

      background: rgba(8, 75, 110, 0.96);
      backdrop-filter: blur(10px);

      box-shadow: 0 3px 12px rgba(0,0,0,0.22);

      overflow: visible;

      text-align: left;
    }

    /* Floating frosted-glass bar only when a custom wallpaper is active. */
    html.nova-custom-background #novaTabsBar {
      margin-left: 8px;
      margin-right: 8px;

      background: rgba(255, 255, 255, 0.14);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      backdrop-filter: blur(16px) saturate(180%);

      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 18px;

      color: var(--nova-page-text, #ffffff);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1),
                  inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    #novaTabsList {
      display: flex;
      align-items: center;
      gap: 5px;

      flex: 1;
      min-width: 0;

      overflow-x: auto;
      scrollbar-width: thin;
    }

    .nova-tab {
      height: 36px;
      min-width: 125px;
      max-width: 210px;

      display: flex;
      align-items: center;
      gap: 7px;

      padding: 0 7px 0 12px;

      border-radius: 9px;
      border: 1px solid rgba(255,255,255,0.12);

      background: rgba(0,0,0,0.16);
      color: rgba(255,255,255,0.80);

      cursor: pointer;
      user-select: none;

      box-sizing: border-box;

      transition:
        background 0.15s ease,
        transform 0.15s ease;
    }

    .nova-tab:hover {
      background: rgba(255,255,255,0.13);
    }

    .nova-tab.active {
      background: #2596be;
      color: white;

      box-shadow: 0 3px 8px rgba(0,0,0,0.20);
    }

    .nova-tab-dot {
      width: 7px;
      height: 7px;

      flex-shrink: 0;

      border-radius: 50%;
      background: #a8d0e6;
    }

    .nova-tab.active .nova-tab-dot {
      background: white;
    }

    .nova-tab-title {
      flex: 1;
      min-width: 0;

      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      font-size: 14px;
    }

    .nova-tab-close {
      width: 22px !important;
      height: 22px !important;

      margin: 0 !important;
      padding: 0 !important;

      display: flex;
      align-items: center;
      justify-content: center;

      border: none;
      border-radius: 5px;

      background: transparent !important;
      color: inherit;

      box-shadow: none !important;

      font-family: Arial, sans-serif;
      font-size: 17px;

      cursor: pointer;
    }

    .nova-tab-close:hover {
      background: rgba(255,255,255,0.18) !important;
      transform: none !important;
    }

    .nova-tab {
      cursor: grab;
    }

    .nova-tab:active {
      cursor: grabbing;
    }

    .nova-tab.dragging {
      opacity: .48;
      outline: 2px dashed rgba(255,255,255,.82);
      outline-offset: 2px;
      cursor: grabbing;
    }

    .nova-tab.drop-target,
    .nova-tab-group-header.drop-target {
      outline: 2px solid var(--nova-on-accent, #fff);
      outline-offset: 2px;
      background-color: rgba(255,255,255,.18);
    }

    .nova-tab.multi-selected {
      border-color: var(--nova-accent, #0f75a8);
      box-shadow: inset 0 0 0 1px var(--nova-accent, #0f75a8);
    }

    .nova-tab.multi-selected:not(.active) {
      background: color-mix(in srgb, var(--nova-accent, #0f75a8) 25%, rgba(0,0,0,.16));
      color: var(--nova-page-text, #fff);
    }

    #novaTabSelectionMarquee {
      position: fixed;
      z-index: 1500;
      display: none;
      box-sizing: border-box;
      border: 1px solid var(--nova-accent, #0f75a8);
      border-radius: 3px;
      background: color-mix(in srgb, var(--nova-accent, #0f75a8) 20%, transparent);
      box-shadow: 0 0 0 1px rgba(255,255,255,.25) inset;
      pointer-events: none;
    }

    #novaTabContextMenu {
      position: fixed;
      z-index: 5000;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 190px;
      max-width: 260px;
      padding: 5px;
      box-sizing: border-box;
      border: 1px solid var(--ns-border, rgba(255,255,255,.18));
      border-radius: 10px;
      color: var(--ns-text, #122c40);
      background: var(--ns-bg, rgba(7,16,24,.98));
      box-shadow: 0 10px 28px var(--ns-shadow, rgba(0,0,0,.32));
      text-align: left;
    }

    #novaTabContextMenu[hidden] {
      display: none !important;
    }

    .nova-tab-context-item {
      display: flex !important;
      align-items: center;
      width: 100% !important;
      min-height: 34px;
      margin: 0 !important;
      padding: 7px 10px !important;
      border: 1px solid transparent !important;
      border-radius: 7px !important;
      color: inherit !important;
      background: transparent !important;
      box-shadow: none !important;
      font: 500 12px/1.3 system-ui, sans-serif !important;
      text-align: left;
      cursor: pointer;
      transform: none !important;
    }

    .nova-tab-context-item:hover,
    .nova-tab-context-item:focus-visible {
      border-color: var(--nova-accent, #0f75a8) !important;
      background: var(--ns-hover, rgba(255,255,255,.10)) !important;
      outline: none;
    }

    .nova-tab-context-divider {
      height: 1px;
      margin: 4px 3px;
      background: var(--ns-border, rgba(255,255,255,.15));
    }

    .nova-tab-color-heading {
      padding: 5px 9px 2px;
      color: var(--ns-muted, currentColor);
      font: 700 10px/1.3 system-ui, sans-serif;
      letter-spacing: .04em;
      text-transform: uppercase;
    }

    .nova-tab-color-palette {
      display: grid;
      grid-template-columns: repeat(6, 25px);
      justify-content: space-between;
      gap: 7px;
      padding: 7px 9px 9px;
    }

    .nova-tab-color-swatch {
      width: 23px !important;
      min-width: 23px !important;
      height: 23px !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 2px solid var(--ns-bg, #fff) !important;
      border-radius: 50% !important;
      outline: 1px solid var(--ns-border, rgba(0,0,0,.2));
      background: var(--nova-swatch-color) !important;
      box-shadow: none !important;
      cursor: pointer;
      transform: none !important;
    }

    .nova-tab-color-swatch:hover,
    .nova-tab-color-swatch:focus-visible,
    .nova-tab-color-swatch[aria-checked="true"] {
      outline: 2px solid var(--nova-accent, #0f75a8);
      outline-offset: 2px;
    }

    .nova-tab-color-custom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 34px;
      padding: 5px 9px;
      border-radius: 7px;
      color: inherit;
      font: 500 12px/1.3 system-ui, sans-serif;
      cursor: pointer;
    }

    .nova-tab-color-custom:hover,
    .nova-tab-color-custom:focus-within {
      background: var(--ns-hover, rgba(255,255,255,.10));
    }

    .nova-tab-color-custom input {
      width: 34px;
      height: 25px;
      margin: 0;
      padding: 2px;
      border: 1px solid var(--ns-border, rgba(255,255,255,.2));
      border-radius: 6px;
      background: transparent;
      cursor: pointer;
    }

    #novaGroupDialog {
      width: min(360px, calc(100vw - 36px));
      max-width: calc(100vw - 36px);
      box-sizing: border-box;
      padding: 20px;
      border: 1px solid var(--ns-border, #d7e2ea);
      border-radius: 16px;
      color: var(--ns-text, #173348);
      background: var(--ns-bg, #fff);
      box-shadow: 0 18px 55px rgba(0,0,0,.28);
    }

    #novaGroupDialog::backdrop {
      background: rgba(5, 20, 31, .48);
      backdrop-filter: blur(2px);
    }

    .nova-group-dialog-title {
      margin: 0 0 6px;
      font: 700 17px/1.3 system-ui, sans-serif;
    }

    .nova-group-dialog-help {
      margin: 0 0 16px;
      color: var(--ns-sub, #657b8c);
      font: 12px/1.5 system-ui, sans-serif;
    }

    .nova-group-dialog-label {
      display: block;
      margin-bottom: 6px;
      font: 700 12px/1.4 system-ui, sans-serif;
    }

    #novaGroupNameInput {
      width: 100%;
      min-height: 40px;
      box-sizing: border-box;
      padding: 8px 10px;
      border: 1px solid var(--ns-border-strong, #c5d3df);
      border-radius: 9px;
      color: inherit;
      background: var(--ns-surface, #f5f8fb);
      font: 14px/1.4 system-ui, sans-serif;
    }

    .nova-group-dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;
    }

    .nova-group-dialog-actions button {
      min-height: 36px;
      padding: 0 13px;
      border-radius: 8px;
      font: 600 12px/1 system-ui, sans-serif;
    }

    #novaGroupCancel {
      border: 1px solid var(--ns-border, #d7e2ea);
      color: var(--ns-text, #173348);
      background: transparent;
    }

    #novaGroupCreate {
      border: 1px solid var(--nova-accent, #2596be);
      color: var(--nova-on-accent, #fff);
      background: var(--nova-accent, #2596be);
    }

    .nova-tab-group {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 5px;
      min-height: 42px;
      padding: 3px 5px;
      border: 1px solid color-mix(in srgb, var(--nova-group-color, #a8d0e6) 48%, transparent);
      border-radius: 11px;
      background: color-mix(in srgb, var(--nova-group-color, #a8d0e6) 12%, transparent);
    }

    .nova-tab-group-header {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: 4px;
      min-height: 30px;
      padding: 0 5px;
      border-radius: 7px;
      color: var(--nova-page-text, #fff);
      cursor: pointer;
      user-select: none;
      font: 700 10px/1.2 system-ui, sans-serif;
      letter-spacing: .02em;
      white-space: nowrap;
    }

    .nova-tab-group-name {
      max-width: 110px;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
    }

    .nova-tab-group-color-dot {
      display: inline-block;
      flex: 0 0 8px;
      width: 8px;
      height: 8px;
      box-sizing: border-box;
      border-radius: 50%;
      background: var(--nova-group-color, #a8d0e6);
      border: 1px solid rgba(255,255,255,.78);
      box-shadow: 0 0 0 1px rgba(0,0,0,.38);
      pointer-events: none;
    }

    .nova-tab-group-header.drop-target {
      background: rgba(255,255,255,.2);
    }

    .nova-tab-group-count {
      opacity: .72;
      font-variant-numeric: tabular-nums;
    }

    .nova-tab-group.collapsed {
      min-height: 0;
      align-self: center;
      padding: 3px 5px;
    }

    .nova-tab-group.collapsed > .nova-tab:not(.active) {
      display: none;
    }

    .nova-tab-group.collapsed > .nova-tab.active {
      display: none;
    }

    .nova-tab-group-toggle {
      display: inline-flex !important;
      flex: 0 0 auto;
      align-items: center;
      gap: 4px;
      min-height: 30px;
      margin: 0 !important;
      padding: 0 5px !important;
      border: 0 !important;
      border-radius: 7px !important;
      color: inherit !important;
      background: transparent !important;
      box-shadow: none !important;
      font: inherit !important;
      letter-spacing: inherit;
      text-align: left;
      cursor: pointer;
      transform: none !important;
    }

    .nova-tab-group-toggle:hover {
      background: rgba(255,255,255,.12) !important;
    }

    .nova-tab-group-toggle::before {
      content: "▾";
      display: inline-block;
      width: 9px;
      opacity: .72;
      font-size: 10px;
      transition: transform .14s ease;
    }

    .nova-tab-group.collapsed .nova-tab-group-toggle::before {
      transform: rotate(-90deg);
    }

    .nova-tab-group-toggle:focus-visible {
      outline: 2px solid var(--nova-accent, #0f75a8) !important;
      outline-offset: 2px;
    }

    .nova-tab-group-remove {
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
      width: 19px !important;
      min-width: 19px !important;
      height: 19px !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 5px !important;
      color: inherit !important;
      background: transparent !important;
      box-shadow: none !important;
      font: 15px/1 Arial, sans-serif !important;
    }

    .nova-tab-group-remove:hover {
      background: rgba(255,255,255,.16) !important;
      transform: none !important;
    }

    /* Keep the tab-bar controls aligned and themed together. */
    #novaNewTab,
    #novaHomeButton,
    #novaSettingsMenuToggle {
      box-sizing: border-box;
      width: 38px !important;
      min-width: 38px !important;
      height: 36px !important;
      margin: 0 !important;
      padding: 0 !important;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--nova-accent, #0f75a8) !important;
      border-radius: 9px !important;
      background: var(--nova-accent, #0f75a8) !important;
      color: var(--nova-on-accent, #ffffff) !important;
      box-shadow: none !important;
      line-height: 1;
      transition: filter 0.15s ease, background 0.15s ease, border-color 0.15s ease;
    }

    #novaNewTab {
      font-size: 23px;
    }

    #novaHomeButton {
      font-size: 20px;
    }

    #novaHomeButton svg {
      display: block;
      width: 19px;
      height: 19px;
    }

    #novaSettingsMenuToggle {
      font-size: 22px;
      letter-spacing: 1px;
    }

    #novaNewTab:hover,
    #novaHomeButton:hover,
    #novaSettingsMenuToggle:hover {
      filter: brightness(1.09);
      transform: none !important;
    }

    #novaHomeButton.is-active {
      /* Keep the same themed fill as + and ⋮; indicate selection with an inner ring. */
      background: var(--nova-accent, #0f75a8) !important;
      color: var(--nova-on-accent, #ffffff) !important;
      border-color: var(--nova-accent, #0f75a8) !important;
      box-shadow: inset 0 0 0 1px var(--nova-on-accent, #ffffff) !important;
      filter: none;
    }

    @media (max-width: 600px) {
      .nova-tab {
        min-width: 105px;
      }
    }
  `;

  document.head.appendChild(style);


  /* =====================================================
     TAB BAR
     ===================================================== */

  const tabBar = document.createElement("div");
  tabBar.id = "novaTabsBar";

  const tabsList = document.createElement("div");
  tabsList.id = "novaTabsList";
  tabsList.setAttribute("role", "tablist");
  tabsList.setAttribute("aria-label", "Open tabs");
  tabsList.title = "Drag from empty space across tabs to select them, then right-click to group.";

  const newTabButton = document.createElement("button");
  newTabButton.id = "novaNewTab";
  newTabButton.textContent = "+";
  newTabButton.title = "New Tab";
  newTabButton.setAttribute("aria-label", "New Tab");

  const groupButton = document.createElement("button");
  groupButton.id = "novaTabGroupButton";
  groupButton.className = "nova-overflow-item";
  groupButton.type = "button";
  groupButton.setAttribute("role", "menuitem");
  groupButton.innerHTML = "<span style='font-size:17px'>▦</span><span>Create tab group</span>";
  groupButton.title = "Create a group and add the current tab";

  const homeButton = document.createElement("button");
  homeButton.id = "novaHomeButton";
  homeButton.type = "button";
  homeButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"></path><path d="M5 9.5V21h14V9.5"></path><path d="M9 21v-6h6v6"></path></svg>';
  homeButton.title = "Home";
  homeButton.setAttribute("aria-label", "Home");

  const settingsMenu = document.createElement("div");
  settingsMenu.id = "novaSettingsMenu";

  const settingsMenuToggle = document.createElement("button");
  settingsMenuToggle.id = "novaSettingsMenuToggle";
  settingsMenuToggle.type = "button";
  settingsMenuToggle.textContent = "⋮";
  settingsMenuToggle.title = "More";
  settingsMenuToggle.setAttribute("aria-label", "More options");
  settingsMenuToggle.setAttribute("aria-expanded", "false");

  const settingsDropdown = document.createElement("div");
  settingsDropdown.id = "novaSettingsDropdown";
  settingsDropdown.setAttribute("role", "menu");

  const bookmarksButton = document.createElement("button");
  bookmarksButton.id = "novaBookmarksButton";
  bookmarksButton.className = "nova-overflow-item";
  bookmarksButton.type = "button";
  bookmarksButton.setAttribute("role", "menuitem");
  bookmarksButton.innerHTML = "<span style='font-size:17px'>☆</span><span>Bookmarks</span>";

  const settingsButton = document.createElement("button");
  settingsButton.id = "novaSettingsButton";
  settingsButton.className = "nova-overflow-item";
  settingsButton.type = "button";
  settingsButton.setAttribute("role", "menuitem");
  settingsButton.innerHTML = "<span style='font-size:17px'>⚙️</span><span>Settings</span>";

  settingsDropdown.appendChild(groupButton);
  settingsDropdown.appendChild(bookmarksButton);
  settingsDropdown.appendChild(settingsButton);
  settingsMenu.appendChild(settingsMenuToggle);
  settingsMenu.appendChild(settingsDropdown);

  tabBar.appendChild(tabsList);
  tabBar.appendChild(newTabButton);
  tabBar.appendChild(homeButton);
  tabBar.appendChild(settingsMenu);

  settingsMenuToggle.addEventListener("click", function (event) {
    event.stopPropagation();
    const open = settingsDropdown.classList.toggle("show");
    settingsMenuToggle.setAttribute("aria-expanded", String(open));
  });

  function closeSettingsDropdown() {
    settingsDropdown.classList.remove("show");
    settingsMenuToggle.setAttribute("aria-expanded", "false");
  }

  homeButton.addEventListener("click", function () {
    closeSettingsDropdown();
    if (window.NovaFeatures && typeof window.NovaFeatures.showHome === "function") {
      window.NovaFeatures.showHome();
    }
  });

  bookmarksButton.addEventListener("click", function () {
    closeSettingsDropdown();
    if (window.NovaFeatures && typeof window.NovaFeatures.showBookmarks === "function") {
      window.NovaFeatures.showBookmarks();
    }
  });

  settingsButton.addEventListener("click", function () {
    closeSettingsDropdown();

    try {
      if (typeof window.openNovaSettings === "function") {
        window.openNovaSettings();
        return;
      }

      const panel = document.getElementById("novaSettingsPanel");
      const content = document.getElementById("novaSettingsContent");

      if (panel && content && typeof window.renderNovaSettings === "function") {
        panel.classList.add("show");
        panel.setAttribute("aria-hidden", "false");
        window.renderNovaSettings(content);
        return;
      }
    } catch (err) {
      console.error("Nova Settings failed to open:", err);
    }

    // Last-resort fallback: show the existing panel instead of doing nothing.
    const panel = document.getElementById("novaSettingsPanel");
    if (panel) {
      panel.classList.add("show");
      panel.setAttribute("aria-hidden", "false");
    }
  });

  document.addEventListener("click", function (event) {
    if (!settingsMenu.contains(event.target)) {
      settingsDropdown.classList.remove("show");
      settingsMenuToggle.setAttribute("aria-expanded", "false");
    }
  });

  /*
     IMPORTANT:
     Put tabs BEFORE EVERYTHING, including the Nova logo.
  */
  document.body.insertBefore(tabBar, document.body.firstChild);

  const groupDialog = document.createElement("dialog");
  groupDialog.id = "novaGroupDialog";
  groupDialog.innerHTML = `
    <form id="novaGroupDialogForm">
      <h2 class="nova-group-dialog-title">Create a tab group</h2>
      <p class="nova-group-dialog-help">Selected tabs will be placed in this group. Drag across empty tab-bar space to select tabs, then right-click to group them.</p>
      <label class="nova-group-dialog-label" for="novaGroupNameInput">Group name</label>
      <input id="novaGroupNameInput" name="groupName" type="text" maxlength="40" required autocomplete="off" value="New group">
      <div class="nova-group-dialog-actions">
        <button id="novaGroupCancel" type="button">Cancel</button>
        <button id="novaGroupCreate" type="submit">Create group</button>
      </div>
    </form>
  `;
  document.body.appendChild(groupDialog);

  const tabSelectionMarquee = document.createElement("div");
  tabSelectionMarquee.id = "novaTabSelectionMarquee";
  tabSelectionMarquee.setAttribute("aria-hidden", "true");
  document.body.appendChild(tabSelectionMarquee);

  const tabContextMenu = document.createElement("div");
  tabContextMenu.id = "novaTabContextMenu";
  tabContextMenu.setAttribute("role", "menu");
  tabContextMenu.setAttribute("aria-label", "Tab actions");
  tabContextMenu.hidden = true;
  document.body.appendChild(tabContextMenu);

  const groupNameInput = groupDialog.querySelector("#novaGroupNameInput");
  const groupDialogForm = groupDialog.querySelector("#novaGroupDialogForm");
  const groupDialogHelp = groupDialog.querySelector(".nova-group-dialog-help");
  groupDialog.querySelector("#novaGroupCancel").addEventListener("click", () => groupDialog.close());
  groupDialog.addEventListener("click", event => {
    if (event.target === groupDialog) groupDialog.close();
  });

  /* =====================================================
     STATE
     ===================================================== */

  let tabs = [];
  let activeTabIndex = 0;
  let nextTabID = 1;
  let groups = [];
  let nextGroupID = 1;
  let draggedTabId = null;
  let suppressTabClickUntil = 0;
  let touchDragState = null;
  let pointerDragState = null;
  let selectedTabIds = new Set();
  let selectionDragState = null;
  let pendingGroupTabIds = null;

  const WORKSPACE_DB_NAME = "NovaWorkspace";
  const WORKSPACE_DB_VERSION = 1;
  const WORKSPACE_STORE_NAME = "workspaces";

  const NOVA_GROUP_COLOR_PALETTE = [
    { name: "Sky", value: "#77bde0" },
    { name: "Sage", value: "#8cbd8f" },
    { name: "Orchid", value: "#d5a0cb" },
    { name: "Amber", value: "#e0b36e" },
    { name: "Periwinkle", value: "#9da7e8" },
    { name: "Teal", value: "#70c7b7" },
    { name: "Coral", value: "#e58a8a" },
    { name: "Lavender", value: "#b39adf" },
    { name: "Mint", value: "#86c7a5" },
    { name: "Rose", value: "#d68cac" },
    { name: "Blue", value: "#7f9fbd" },
    { name: "Sand", value: "#c9a477" }
  ];
  let workspaceDatabasePromise = null;
  let workspaceReady = false;
  let workspaceSaveTimer = null;
  let workspaceUserInteraction = false;

  tabBar.addEventListener("pointerdown", () => {
    workspaceUserInteraction = true;
  }, { once: true });
  urlInput.addEventListener("input", () => {
    workspaceUserInteraction = true;
  }, { once: true });

  function makeTab(name = "New Tab") {
    return {
      id: nextTabID++,
      name,
      groupId: null,
      needsReload: false,

      input: "",
      searchMode: "web",

      nodes: {},

      resultVisible: false,
      webResultsVisible: false,
      webResultsQuery: "",
      webResultsPage: 1,
      dictionaryVisible: false,
      timelineVisible: false,
      rickrollVisible: false,

      audioVisible: false,
      audioSrc: "",

      query: "",
      commonsOffset: 0,
      images: [],
      lightIndex: -1,

      scrollY: 0
    };
  }

  /* =====================================================
     LOCAL WORKSPACE STORAGE
     Tabs and groups use IndexedDB. Live DOM nodes stay in
     memory and are rebuilt from the saved search query.
     ===================================================== */

  function openWorkspaceDatabase() {
    if (!("indexedDB" in window)) {
      return Promise.reject(new Error("IndexedDB is unavailable in this browser."));
    }

    if (!workspaceDatabasePromise) {
      workspaceDatabasePromise = new Promise((resolve, reject) => {
        const request = window.indexedDB.open(WORKSPACE_DB_NAME, WORKSPACE_DB_VERSION);

        request.onupgradeneeded = () => {
          const database = request.result;
          if (!database.objectStoreNames.contains(WORKSPACE_STORE_NAME)) {
            database.createObjectStore(WORKSPACE_STORE_NAME, { keyPath: "id" });
          }
        };

        request.onsuccess = () => {
          const database = request.result;
          database.onversionchange = () => database.close();
          resolve(database);
        };

        request.onerror = () => reject(request.error || new Error("Could not open Nova's workspace database."));
        request.onblocked = () => reject(new Error("Nova's workspace database is blocked by another tab."));
      });
    }

    return workspaceDatabasePromise;
  }

  function readSavedWorkspace(database) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WORKSPACE_STORE_NAME, "readonly");
      const request = transaction.objectStore(WORKSPACE_STORE_NAME).get("main");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read the saved workspace."));
    });
  }

  function updateActiveTabMetadata() {
    const activeTab = tabs[activeTabIndex];
    if (!activeTab) return;

    activeTab.input = urlInput.value || "";
    if (window.NovaResearchState && typeof window.NovaResearchState.getActiveMode === "function") {
      activeTab.searchMode = window.NovaResearchState.getActiveMode() || "web";
    }
  }

  function createWorkspaceSnapshot() {
    updateActiveTabMetadata();

    return {
      id: "main",
      version: 1,
      savedAt: Date.now(),
      activeTabId: tabs[activeTabIndex] ? tabs[activeTabIndex].id : null,
      groups: groups.map((group, index) => ({
        id: group.id,
        name: group.name,
        color: group.color,
        collapsed: !!group.collapsed,
        order: index
      })),
      tabs: tabs.map((tab, index) => ({
        id: tab.id,
        name: tab.name,
        input: tab.input || "",
        searchMode: tab.searchMode || "web",
        groupId: tab.groupId ?? null,
        order: index
      }))
    };
  }

  function writeSavedWorkspace(database, snapshot) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WORKSPACE_STORE_NAME, "readwrite");
      transaction.objectStore(WORKSPACE_STORE_NAME).put(snapshot);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Could not save Nova's workspace."));
      transaction.onabort = () => reject(transaction.error || new Error("Nova's workspace save was interrupted."));
    });
  }

  function scheduleWorkspaceSave() {
    if (!workspaceReady) return;

    window.clearTimeout(workspaceSaveTimer);
    workspaceSaveTimer = window.setTimeout(async () => {
      try {
        const database = await openWorkspaceDatabase();
        await writeSavedWorkspace(database, createWorkspaceSnapshot());
      } catch (error) {
        console.warn("Nova could not save its local tab workspace:", error);
      }
    }, 250);
  }

  function isSearchQueryToRestore(value) {
    const query = String(value || "").trim();
    return !!query && !query.includes(".") && !/^https?:\/\//i.test(query);
  }

  async function restoreSavedWorkspace(initialTabId) {
    try {
      const database = await openWorkspaceDatabase();
      const saved = await readSavedWorkspace(database);

      if (!saved || !Array.isArray(saved.tabs) || !saved.tabs.length) return;

      // Do not overwrite a tab or search the user has already started opening.
      if (
        workspaceUserInteraction ||
        tabs.length !== 1 ||
        !tabs[0] ||
        tabs[0].id !== initialTabId ||
        urlInput.value.trim()
      ) {
        return;
      }

      groups = Array.isArray(saved.groups)
        ? saved.groups
            .filter(group => group && Number.isSafeInteger(Number(group.id)))
            .map(group => ({
              id: Number(group.id),
              name: String(group.name || "Tab group").slice(0, 40),
              color: String(group.color || "#a8d0e6"),
              collapsed: !!group.collapsed
            }))
        : [];

      const validGroupIds = new Set(groups.map(group => group.id));
      const restoredTabs = saved.tabs
        .filter(tab => tab && Number.isSafeInteger(Number(tab.id)))
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        .map(record => {
          const tab = makeTab(String(record.name || "New Tab").slice(0, 60));
          tab.id = Number(record.id);
          tab.input = String(record.input || "").slice(0, 2048);
          tab.searchMode = String(record.searchMode || "web");
          const groupId = record.groupId === null || record.groupId === undefined
            ? null
            : Number(record.groupId);
          tab.groupId = validGroupIds.has(groupId) ? groupId : null;
          tab.needsReload = isSearchQueryToRestore(tab.input);
          return tab;
        });

      if (!restoredTabs.length) return;

      tabs = restoredTabs;
      nextTabID = Math.max(0, ...tabs.map(tab => tab.id)) + 1;
      nextGroupID = Math.max(0, ...groups.map(group => group.id)) + 1;

      const savedActiveIndex = tabs.findIndex(tab => tab.id === Number(saved.activeTabId));
      activeTabIndex = savedActiveIndex >= 0 ? savedActiveIndex : 0;

      renderTabs();
      restoreTab(activeTabIndex);
      console.info("Nova restored " + tabs.length + " saved tab(s) and " + groups.length + " tab group(s).");
    } catch (error) {
      console.warn("Nova could not restore its saved tab workspace:", error);
    } finally {
      workspaceReady = true;
      scheduleWorkspaceSave();
    }
  }



  /*
     These elements themselves NEVER get replaced.

     We only move their CHILDREN in and out.

     That means references like:

       const urlInput = ...
       const wikiSummaryEl = ...
       const imagesSection = ...

     remain valid forever.
  */

  const contentIDs = [
    "wikiSummary",
    "imagesSection",
    "videosSection",
    "dictionaryResults",
    "timelineList",
    "relatedSearches",
    "webSearchResults",
    "novaResearchImagesResults",
    "novaResearchVideosResults",
    "novaResearchAcademicResults",
    "novaResearchToolsResults"
  ];


  function removeChildren(element) {
    if (!element) return [];

    const children = [];

    while (element.firstChild) {
      children.push(element.removeChild(element.firstChild));
    }

    return children;
  }


  function restoreChildren(element, children) {
    if (!element || !children) return;

    children.forEach(node => {
      element.appendChild(node);
    });
  }


  /* =====================================================
     SAVE CURRENT TAB
     ===================================================== */

  function saveCurrentTab() {
    const tab = tabs[activeTabIndex];

    if (!tab) return;

    tab.input = urlInput.value;

    tab.nodes = {};

    contentIDs.forEach(id => {
      const element = document.getElementById(id);

      if (element) {
        tab.nodes[id] = removeChildren(element);
      }
    });


    /* Result visibility */

    const results = document.getElementById("resultContainer");
    const dictionary = document.getElementById("dictionaryContainer");
    const timeline = document.getElementById("timelineContainer");
    const rickroll = document.getElementById("rickrollContainer");

    tab.resultVisible =
      results &&
      results.classList.contains("visible");

    const webResultsContainer =
      document.getElementById("webSearchContainer");
    const webResultsContent =
      document.getElementById("webSearchResults");

    tab.webResultsVisible = !!(
      webResultsContainer &&
      webResultsContainer.classList.contains("visible")
    );
    tab.webResultsQuery = webResultsContent
      ? webResultsContent.getAttribute("data-query") || ""
      : "";
    tab.webResultsPage = webResultsContent
      ? Math.max(1, Number.parseInt(webResultsContent.getAttribute("data-page") || "1", 10) || 1)
      : 1;

    if (window.NovaResearchState && typeof window.NovaResearchState.getActiveMode === "function") {
      tab.searchMode = window.NovaResearchState.getActiveMode() || "web";
    }

    tab.dictionaryVisible =
      dictionary &&
      dictionary.style.display !== "none" &&
      getComputedStyle(dictionary).display !== "none";

    tab.timelineVisible =
      timeline &&
      timeline.style.display !== "none" &&
      getComputedStyle(timeline).display !== "none";

    tab.rickrollVisible =
      rickroll &&
      rickroll.style.display !== "none";


    /* Audio */

    const audioBox = document.getElementById("audioBox");
    const audioPlayer = document.getElementById("audioPlayer");

    if (audioBox) {
      tab.audioVisible =
        audioBox.style.display !== "none";
    }

    if (audioPlayer) {
      tab.audioSrc =
        audioPlayer.getAttribute("src") || "";
    }


    /*
       Save Nova's existing global search state.
    */

    try {
      tab.query = currentQuery;
    } catch {}

    try {
      tab.commonsOffset = commonsOffset;
    } catch {}

    try {
      tab.images = [...imagesList];
    } catch {}

    try {
      tab.lightIndex = currentLightIndex;
    } catch {}

    tab.scrollY = window.scrollY;
    scheduleWorkspaceSave();
  }


  /* =====================================================
     CLEAR UI
     ===================================================== */

  function clearNovaUI() {

    if (window.NovaPanels && typeof window.NovaPanels.close === "function") {
      window.NovaPanels.close({ restoreFocus: false });
    }

    urlInput.value = "";

    const suggestionBox =
      document.getElementById("suggestionBox");

    if (suggestionBox) {
      suggestionBox.innerHTML = "";
      suggestionBox.classList.remove("show");
    }


    contentIDs.forEach(id => {
      const element = document.getElementById(id);

      if (element) {
        while (element.firstChild) {
          element.removeChild(element.firstChild);
        }
      }
    });


    const results =
      document.getElementById("resultContainer");

    if (results) {
      results.classList.remove("visible");
    }

    const webResultsContainer =
      document.getElementById("webSearchContainer");
    if (webResultsContainer) {
      webResultsContainer.classList.remove("visible");
    }

    const webResultsContent =
      document.getElementById("webSearchResults");
    if (webResultsContent) {
      webResultsContent.removeAttribute("data-query");
      webResultsContent.removeAttribute("data-page");
    }


    const dictionary =
      document.getElementById("dictionaryContainer");

    if (dictionary) {
      dictionary.style.display = "none";
    }


    const timeline =
      document.getElementById("timelineContainer");

    if (timeline) {
      timeline.style.display = "none";
    }


    const rickroll =
      document.getElementById("rickrollContainer");

    if (rickroll) {
      rickroll.style.display = "none";
    }


    const spinner =
      document.getElementById("loadingSpinner");

    if (spinner) {
      spinner.classList.remove("visible");
    }


    const audioBox =
      document.getElementById("audioBox");

    if (audioBox) {
      audioBox.style.display = "none";
    }


    const audioPlayer =
      document.getElementById("audioPlayer");

    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.removeAttribute("src");
    }


    try {
      currentQuery = "";
    } catch {}

    try {
      commonsOffset = 0;
    } catch {}

    try {
      imagesList = [];
    } catch {}

    try {
      currentLightIndex = -1;
    } catch {}


    /*
       Close things that should not stay open between tabs.
    */

    const lightbox =
      document.getElementById("lightbox");

    if (lightbox) {
      lightbox.classList.remove("show");
    }
  }


  /* =====================================================
     RESTORE TAB
     ===================================================== */

  function restoreTab(index) {
    const tab = tabs[index];

    if (!tab) return;

    clearNovaUI();

    activeTabIndex = index;

    urlInput.value = tab.input || "";


    contentIDs.forEach(id => {
      const element = document.getElementById(id);

      if (element && tab.nodes[id]) {
        restoreChildren(
          element,
          tab.nodes[id]
        );
      }
    });


    const results =
      document.getElementById("resultContainer");

    if (results) {
      results.classList.toggle(
        "visible",
        !!tab.resultVisible
      );
    }

    const webResultsContainer =
      document.getElementById("webSearchContainer");
    const webResultsContent =
      document.getElementById("webSearchResults");

    if (webResultsContainer) {
      webResultsContainer.classList.toggle(
        "visible",
        !!tab.webResultsVisible
      );
    }

    if (webResultsContent) {
      if (tab.webResultsQuery) {
        webResultsContent.setAttribute("data-query", tab.webResultsQuery);
      } else {
        webResultsContent.removeAttribute("data-query");
      }
      webResultsContent.setAttribute("data-page", String(tab.webResultsPage || 1));
    }

    // If this tab was switched away from while web search was still loading,
    // rerun only that tab's web search when the user returns to it.
    const needsWebResultsReload = !!(
      (!tab.webResultsVisible || tab.searchMode === "web" || tab.searchMode === "research") &&
      (tab.searchMode === "web" || tab.searchMode === "research") &&
      tab.webResultsQuery &&
      webResultsContent &&
      /searching the web/i.test(webResultsContent.textContent || "") &&
      localStorage.getItem("novaWebResults") !== "false"
    );

    if (needsWebResultsReload) {
      const restoredTabId = tab.id;
      requestAnimationFrame(() => {
        if (tabs[activeTabIndex]?.id !== restoredTabId) return;
        if (urlInput.value.trim() !== tab.webResultsQuery) return;
        if (typeof window.NovaReloadWebResults === "function") {
          window.NovaReloadWebResults(tab.webResultsQuery);
        }
      });
    }


    const dictionary =
      document.getElementById("dictionaryContainer");

    if (dictionary) {
      dictionary.style.display =
        tab.dictionaryVisible
          ? "block"
          : "none";
    }


    const timeline =
      document.getElementById("timelineContainer");

    if (timeline) {
      timeline.style.display =
        tab.timelineVisible
          ? "block"
          : "none";
    }


    const rickroll =
      document.getElementById("rickrollContainer");

    if (rickroll) {
      rickroll.style.display =
        tab.rickrollVisible
          ? "block"
          : "none";
    }


    const audioBox =
      document.getElementById("audioBox");

    const audioPlayer =
      document.getElementById("audioPlayer");

    if (audioBox) {
      audioBox.style.display =
        tab.audioVisible
          ? "block"
          : "none";
    }

    if (audioPlayer && tab.audioSrc) {
      audioPlayer.src = tab.audioSrc;
    }


    try {
      currentQuery = tab.query || "";
    } catch {}

    try {
      commonsOffset = tab.commonsOffset || 0;
    } catch {}

    try {
      imagesList = [...(tab.images || [])];
    } catch {}

    try {
      currentLightIndex =
        tab.lightIndex ?? -1;
    } catch {}


    renderTabs();

    if (typeof window.NovaResearchSetMode === "function") {
      window.NovaResearchSetMode(tab.searchMode || "web", { persist: false, runSearch: false });
    }

    requestAnimationFrame(() => {
      window.scrollTo(0, tab.scrollY || 0);
    });

    if (tab.needsReload && isSearchQueryToRestore(tab.input)) {
      const restoringTabId = tab.id;
      tab.needsReload = false;
      requestAnimationFrame(() => {
        if (!tabs[activeTabIndex] || tabs[activeTabIndex].id !== restoringTabId) {
          tab.needsReload = true;
          return;
        }
        urlInput.dispatchEvent(new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true
        }));
      });
    }
  }


  /* =====================================================
     NEW TAB
     ===================================================== */

  function createNewTab() {

    /*
       Save old tab.

       saveCurrentTab() removes its result children from
       the permanent Nova containers, leaving us with a
       clean workspace.
    */

    saveCurrentTab();

    clearNovaUI();

    const tab = makeTab();

    tabs.push(tab);

    activeTabIndex =
      tabs.length - 1;

    if (typeof window.NovaResearchSetMode === "function") {
      window.NovaResearchSetMode("web", { persist: false, runSearch: false });
    }

    renderTabs();
    scheduleWorkspaceSave();

    urlInput.focus();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }


  /* =====================================================
     SWITCH
     ===================================================== */

  function switchTab(index) {

    if (
      index === activeTabIndex ||
      !tabs[index]
    ) {
      return;
    }

    saveCurrentTab();

    restoreTab(index);
    scheduleWorkspaceSave();

    urlInput.focus();
  }


  /* =====================================================
     CLOSE
     ===================================================== */

  function closeTab(index) {

    if (!tabs[index]) return;


    /*
       If only one tab exists, turn it into a clean tab
       instead of leaving Nova with zero tabs.
    */

    if (tabs.length === 1) {

      saveCurrentTab();

      tabs[0] = makeTab();

      activeTabIndex = 0;

      clearNovaUI();

      if (typeof window.NovaResearchSetMode === "function") {
        window.NovaResearchSetMode("web", { persist: false, runSearch: false });
      }

      renderTabs();
      scheduleWorkspaceSave();

      urlInput.focus();

      return;
    }


    if (index === activeTabIndex) {

      saveCurrentTab();

      tabs.splice(index, 1);

      activeTabIndex =
        Math.min(
          index,
          tabs.length - 1
        );

      restoreTab(activeTabIndex);
      scheduleWorkspaceSave();

    } else {

      tabs.splice(index, 1);

      if (index < activeTabIndex) {
        activeTabIndex--;
      }

      renderTabs();
      scheduleWorkspaceSave();
    }
  }


  /* =====================================================
     TITLES
     ===================================================== */

  function updateCurrentTabTitle() {

    const tab =
      tabs[activeTabIndex];

    if (!tab) return;

    const value =
      urlInput.value.trim();

    if (!value) {
      tab.name = "New Tab";
    } else if (value.length > 25) {
      tab.name =
        value.substring(0, 25) + "…";
    } else {
      tab.name = value;
    }

    renderTabs();
    scheduleWorkspaceSave();
  }


  let titleTimer;

  urlInput.addEventListener("input", () => {

    clearTimeout(titleTimer);

    titleTimer = setTimeout(() => {
      updateCurrentTabTitle();
    }, 300);
    scheduleWorkspaceSave();

  });


  /* =====================================================
     TAB GROUPS, DRAGGING AND RENDERING
     ===================================================== */

  function createTabElement(tab, index) {
    const tabElement = document.createElement("div");
    tabElement.className = "nova-tab" + (index === activeTabIndex ? " active" : "");
    tabElement.dataset.tabId = String(tab.id);
    tabElement.draggable = false;
    tabElement.tabIndex = 0;
    tabElement.title = tab.name + " — drag to reorder; drop onto a group name to move it; on touchscreens, press and hold, then drag. Double-click to rename";
    tabElement.setAttribute("role", "tab");
    tabElement.setAttribute("aria-selected", String(index === activeTabIndex));
    tabElement.setAttribute("aria-label", tab.name);

    const dot = document.createElement("span");
    dot.className = "nova-tab-dot";

    const title = document.createElement("span");
    title.className = "nova-tab-title";
    title.textContent = tab.name;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "nova-tab-close";
    close.textContent = "×";
    close.title = "Close tab";
    close.setAttribute("aria-label", "Close " + tab.name);

    close.addEventListener("click", event => {
      event.stopPropagation();
      closeTab(index);
    });

    if (selectedTabIds.has(tab.id)) tabElement.classList.add("multi-selected");

    tabElement.addEventListener("click", event => {
      if (Date.now() < suppressTabClickUntil) {
        suppressTabClickUntil = 0;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      clearTabSelection();
      switchTab(index);
    });

    tabElement.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        switchTab(index);
      }
    });

    tabElement.addEventListener("dblclick", event => {
      if (event.target instanceof Element && event.target.closest(".nova-tab-close")) return;
      event.stopPropagation();
      const name = prompt("Rename tab:", tab.name);
      if (name !== null && name.trim()) {
        tab.name = name.trim().slice(0, 60);
        renderTabs();
        scheduleWorkspaceSave();
      }
    });

    tabElement.addEventListener("contextmenu", event => {
      event.preventDefault();
      showTabContextMenu(event.clientX, event.clientY, tab.id);
    });

    tabElement.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest(".nova-tab-close")) return;
      pointerDragState = {
        tabId: tab.id,
        source: tabElement,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        started: false,
        target: null,
        drop: null
      };
    });

    const startTouchDrag = event => {
      if (!event.touches || event.touches.length !== 1) return;
      if (event.target instanceof Element && event.target.closest(".nova-tab-close")) return;

      clearTouchDragState();
      const touch = event.touches[0];
      touchDragState = {
        tabId: tab.id,
        source: tabElement,
        startX: touch.clientX,
        startY: touch.clientY,
        started: false,
        target: null,
        timer: window.setTimeout(() => {
          if (!touchDragState || touchDragState.tabId !== tab.id) return;
          touchDragState.started = true;
          draggedTabId = tab.id;
          tabElement.classList.add("dragging");
        }, 420)
      };
    };

    tabElement.addEventListener("touchstart", startTouchDrag, { passive: true });

    tabElement.append(dot, title, close);
    return tabElement;
  }

  function clearTabSelection() {
    selectedTabIds.clear();
    tabsList.querySelectorAll(".nova-tab.multi-selected").forEach(element => {
      element.classList.remove("multi-selected");
    });
  }

  function syncTabSelection() {
    tabsList.querySelectorAll(".nova-tab[data-tab-id]").forEach(element => {
      const isSelected = selectedTabIds.has(Number(element.dataset.tabId));
      element.classList.toggle("multi-selected", isSelected);
    });
  }

  function clearTouchDragState() {
    if (!touchDragState) return;
    window.clearTimeout(touchDragState.timer);
    if (touchDragState.source) touchDragState.source.classList.remove("dragging");
    if (touchDragState.target) touchDragState.target.classList.remove("drop-target");
    touchDragState = null;
    draggedTabId = null;
  }

  function clearPointerDragState() {
    if (!pointerDragState) return;
    if (pointerDragState.source) pointerDragState.source.classList.remove("dragging");
    if (pointerDragState.target) pointerDragState.target.classList.remove("drop-target");
    pointerDragState = null;
    draggedTabId = null;
  }

  function getTabDropTarget(x, y) {
    const element = document.elementFromPoint(x, y);
    if (!element || !(element instanceof Element)) return null;

    const tabElement = element.closest(".nova-tab[data-tab-id]");
    if (tabElement) {
      return {
        tabId: Number(tabElement.dataset.tabId),
        groupId: undefined,
        insertAfter: x > tabElement.getBoundingClientRect().left + tabElement.offsetWidth / 2,
        element: tabElement
      };
    }

    const groupHeader = element.closest(".nova-tab-group-header[data-group-id]");
    if (groupHeader) {
      return {
        tabId: null,
        groupId: Number(groupHeader.dataset.groupId),
        insertAfter: true,
        element: groupHeader
      };
    }

    return null;
  }

  tabsList.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(".nova-tab") || target.closest(".nova-tab-group-header")) return;
    if (target !== tabsList && !target.closest(".nova-tab-group")) return;

    selectionDragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      started: false,
      base: event.shiftKey ? new Set(selectedTabIds) : new Set()
    };
  });

  document.addEventListener("pointermove", event => {
    if (selectionDragState && event.pointerId === selectionDragState.pointerId) {
      const state = selectionDragState;
      const left = Math.min(state.startX, event.clientX);
      const top = Math.min(state.startY, event.clientY);
      const right = Math.max(state.startX, event.clientX);
      const bottom = Math.max(state.startY, event.clientY);

      if (!state.started && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 4) {
        return;
      }

      state.started = true;
      event.preventDefault();
      tabSelectionMarquee.style.display = "block";
      tabSelectionMarquee.style.left = left + "px";
      tabSelectionMarquee.style.top = top + "px";
      tabSelectionMarquee.style.width = Math.max(1, right - left) + "px";
      tabSelectionMarquee.style.height = Math.max(1, bottom - top) + "px";

      selectedTabIds = new Set(state.base);
      tabsList.querySelectorAll(".nova-tab[data-tab-id]").forEach(element => {
        const rect = element.getBoundingClientRect();
        const intersects = rect.right >= left && rect.left <= right &&
          rect.bottom >= top && rect.top <= bottom;
        if (intersects) selectedTabIds.add(Number(element.dataset.tabId));
      });
      syncTabSelection();
      return;
    }

    if (!pointerDragState || event.pointerId !== pointerDragState.pointerId) return;

    const dx = event.clientX - pointerDragState.startX;
    const dy = event.clientY - pointerDragState.startY;
    if (!pointerDragState.started && Math.hypot(dx, dy) < 5) return;

    if (!pointerDragState.started) {
      pointerDragState.started = true;
      draggedTabId = pointerDragState.tabId;
      pointerDragState.source.classList.add("dragging");
    }

    event.preventDefault();
    const target = getTabDropTarget(event.clientX, event.clientY);
    if (pointerDragState.target && pointerDragState.target !== target?.element) {
      pointerDragState.target.classList.remove("drop-target");
    }
    pointerDragState.target = target ? target.element : null;
    if (pointerDragState.target) pointerDragState.target.classList.add("drop-target");
    pointerDragState.drop = target;
  }, { passive: false });

  document.addEventListener("pointerup", event => {
    if (selectionDragState && event.pointerId === selectionDragState.pointerId) {
      const state = selectionDragState;
      selectionDragState = null;
      tabSelectionMarquee.style.display = "none";
      if (!state.started) selectedTabIds = new Set(state.base);
      syncTabSelection();
      return;
    }

    if (!pointerDragState || event.pointerId !== pointerDragState.pointerId) return;
    const state = pointerDragState;
    const drop = state.drop;
    const shouldMove = state.started && !!drop;
    clearPointerDragState();
    if (shouldMove) {
      suppressTabClickUntil = Date.now() + 500;
      moveTabToDropTarget(state.tabId, drop.tabId, drop.groupId, drop.insertAfter);
    }
  });

  document.addEventListener("pointercancel", clearPointerDragState);
  document.addEventListener("pointercancel", event => {
    if (!selectionDragState || event.pointerId !== selectionDragState.pointerId) return;
    selectionDragState = null;
    tabSelectionMarquee.style.display = "none";
  });

  document.addEventListener("touchmove", event => {
    if (!touchDragState || !event.touches || !event.touches.length) return;
    const touch = event.touches[0];

    if (!touchDragState.started) {
      const movedX = Math.abs(touch.clientX - touchDragState.startX);
      const movedY = Math.abs(touch.clientY - touchDragState.startY);
      if (movedX > 9 || movedY > 9) clearTouchDragState();
      return;
    }

    event.preventDefault();
    const target = getTabDropTarget(touch.clientX, touch.clientY);
    if (touchDragState.target && touchDragState.target !== target?.element) {
      touchDragState.target.classList.remove("drop-target");
    }
    touchDragState.target = target ? target.element : null;
    if (touchDragState.target) touchDragState.target.classList.add("drop-target");
    touchDragState.drop = target;
  }, { passive: false });

  document.addEventListener("touchend", () => {
    if (!touchDragState) return;
    const state = touchDragState;
    window.clearTimeout(state.timer);

    if (state.started && state.drop) {
      moveTabToDropTarget(state.tabId, state.drop.tabId, state.drop.groupId, state.drop.insertAfter);
      suppressTabClickUntil = Date.now() + 500;
    }
    clearTouchDragState();
  }, { passive: true });

  document.addEventListener("touchcancel", clearTouchDragState, { passive: true });

  function createGroupHeader(group) {
    const header = document.createElement("div");
    header.className = "nova-tab-group-header";
    header.dataset.groupId = String(group.id);
    header.setAttribute("role", "group");
    header.setAttribute("aria-label", group.name);
    header.style.setProperty("--nova-group-color", group.color || "#a8d0e6");

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nova-tab-group-toggle";
    toggle.setAttribute("aria-label", group.name + (group.collapsed ? ", collapsed" : ", expanded"));
    toggle.setAttribute("aria-expanded", String(!group.collapsed));
    toggle.title = group.collapsed ? "Click to expand group" : "Click to collapse group";

    const colorDot = document.createElement("span");
    colorDot.className = "nova-tab-group-color-dot";
    colorDot.setAttribute("aria-hidden", "true");

    const name = document.createElement("span");
    name.className = "nova-tab-group-name";
    name.textContent = group.name;
    name.title = "Click to collapse or expand; right-click for group options";

    const count = document.createElement("span");
    count.className = "nova-tab-group-count";
    count.textContent = String(tabs.filter(tab => tab.groupId === group.id).length);

    toggle.append(colorDot, name, count);
    header.appendChild(toggle);

    toggle.addEventListener("click", () => {
      group.collapsed = !group.collapsed;
      renderTabs();
      scheduleWorkspaceSave();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "nova-tab-group-remove";
    remove.textContent = "×";
    remove.title = "Remove group; keep its tabs";
    remove.setAttribute("aria-label", "Remove group " + group.name);
    remove.addEventListener("click", event => {
      event.stopPropagation();
      groups = groups.filter(item => item.id !== group.id);
      tabs.forEach(tab => {
        if (tab.groupId === group.id) tab.groupId = null;
      });
      renderTabs();
      scheduleWorkspaceSave();
    });
    header.appendChild(remove);

    return header;
  }

  function moveTabToDropTarget(sourceId, targetTabId, targetGroupId, insertAfter) {
    const sourceIndex = tabs.findIndex(tab => tab.id === Number(sourceId));
    if (sourceIndex < 0) return;

    const activeId = tabs[activeTabIndex] ? tabs[activeTabIndex].id : null;
    const source = tabs.splice(sourceIndex, 1)[0];

    if (targetTabId !== null && targetTabId !== undefined) {
      const targetIndex = tabs.findIndex(tab => tab.id === Number(targetTabId));
      if (targetIndex < 0) {
        tabs.splice(sourceIndex, 0, source);
        return;
      }
      const target = tabs[targetIndex];
      source.groupId = target.groupId ?? null;
      tabs.splice(targetIndex + (insertAfter ? 1 : 0), 0, source);
    } else {
      source.groupId = targetGroupId ?? null;
      let insertIndex = tabs.length;
      for (let index = tabs.length - 1; index >= 0; index--) {
        if (tabs[index].groupId === source.groupId) {
          insertIndex = index + 1;
          break;
        }
      }
      tabs.splice(insertIndex, 0, source);
    }

    activeTabIndex = Math.max(0, tabs.findIndex(tab => tab.id === activeId));
    draggedTabId = null;
    renderTabs();
    scheduleWorkspaceSave();
  }

  function renderTabs() {
    const activeId = tabs[activeTabIndex] ? tabs[activeTabIndex].id : null;

    // Keep keyboard shortcuts and visual tab order consistent with the
    // grouped layout: groups first in group order, then ungrouped tabs.
    if (groups.length) {
      const orderedTabs = [];
      groups.forEach(group => {
        tabs.filter(tab => tab.groupId === group.id).forEach(tab => orderedTabs.push(tab));
      });
      tabs.filter(tab => tab.groupId === null || !groups.some(group => group.id === tab.groupId))
        .forEach(tab => orderedTabs.push(tab));
      tabs = orderedTabs;
      const nextActiveIndex = tabs.findIndex(tab => tab.id === activeId);
      if (nextActiveIndex >= 0) activeTabIndex = nextActiveIndex;
    }

    tabsList.innerHTML = "";

    function appendTab(tab) {
      const index = tabs.findIndex(item => item.id === tab.id);
      tabsList.appendChild(createTabElement(tab, index));
    }

    if (!groups.length) {
      tabs.forEach(appendTab);
      const liveIds = new Set(tabs.map(tab => tab.id));
      selectedTabIds.forEach(id => {
        if (!liveIds.has(id)) selectedTabIds.delete(id);
      });
      return;
    }

    groups.forEach(group => {
      const groupElement = document.createElement("div");
      groupElement.className = "nova-tab-group" + (group.collapsed ? " collapsed" : "");
      groupElement.style.setProperty("--nova-group-color", group.color || "#a8d0e6");
      groupElement.appendChild(createGroupHeader(group));

      tabs.filter(tab => tab.groupId === group.id).forEach(tab => {
        groupElement.appendChild(createTabElement(tab, tabs.indexOf(tab)));
      });

      tabsList.appendChild(groupElement);
    });

    // Ungrouped tabs remain ordinary tabs; only user-created groups get containers.
    tabs
      .filter(tab => tab.groupId === null || !groups.some(group => group.id === tab.groupId))
      .forEach(appendTab);

    const liveIds = new Set(tabs.map(tab => tab.id));
    selectedTabIds.forEach(id => {
      if (!liveIds.has(id)) selectedTabIds.delete(id);
    });
  }

  /* =====================================================
     BUTTON
     ===================================================== */

  newTabButton.addEventListener(
    "click",
    createNewTab
  );

  function openGroupDialog(tabIds = null) {
    pendingGroupTabIds = Array.isArray(tabIds)
      ? Array.from(new Set(tabIds.map(Number).filter(Number.isFinite)))
      : null;
    groupNameInput.value = "New group";
    groupNameInput.setCustomValidity("");
    const count = pendingGroupTabIds === null
      ? 1
      : pendingGroupTabIds.length;
    groupDialogHelp.textContent = count
      ? `${count} selected tab${count === 1 ? "" : "s"} will be placed in this group. Drag across empty tab-bar space to select more, then right-click to group them.`
      : "This creates an empty group. You can move tabs into it later by dragging them onto its name.";
    if (typeof groupDialog.showModal === "function") {
      groupDialog.showModal();
      requestAnimationFrame(() => {
        groupNameInput.focus();
        groupNameInput.select();
      });
    } else {
      const name = window.prompt("Name your new tab group:", "New group");
      if (name && name.trim()) {
        createTabGroup(name, pendingGroupTabIds);
        pendingGroupTabIds = null;
      }
    }
  }

  groupButton.addEventListener("click", () => {
    closeSettingsDropdown();
    openGroupDialog([tabs[activeTabIndex]?.id].filter(Number.isFinite));
  });

  function createTabGroup(rawName, tabIds = null) {
    const name = String(rawName || "").trim().slice(0, 40);
    if (!name) return null;

    const group = {
      id: nextGroupID++,
      name,
      color: NOVA_GROUP_COLOR_PALETTE[groups.length % NOVA_GROUP_COLOR_PALETTE.length].value
    };
    groups.push(group);

    const assignedIds = Array.isArray(tabIds)
      ? new Set(tabIds.map(Number))
      : new Set(tabs[activeTabIndex] ? [tabs[activeTabIndex].id] : []);
    tabs.forEach(tab => {
      if (assignedIds.has(tab.id)) tab.groupId = group.id;
    });

    selectedTabIds.clear();
    renderTabs();
    scheduleWorkspaceSave();

    requestAnimationFrame(() => {
      const header = tabsList.querySelector(`.nova-tab-group-header[data-group-id="${group.id}"]`);
      header?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    });
    return group;
  }

  function closeTabContextMenu() {
    tabContextMenu.hidden = true;
    tabContextMenu.replaceChildren();
  }

  function addTabContextItem(label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nova-tab-context-item";
    button.setAttribute("role", "menuitem");
    button.textContent = label;
    button.addEventListener("click", () => {
      closeTabContextMenu();
      action();
    });
    tabContextMenu.appendChild(button);
    return button;
  }

  function addTabContextDivider() {
    const divider = document.createElement("div");
    divider.className = "nova-tab-context-divider";
    divider.setAttribute("role", "separator");
    tabContextMenu.appendChild(divider);
  }

  function setTabGroupColor(group, color) {
    if (!group || !/^#[0-9a-f]{6}$/i.test(String(color))) return;
    group.color = String(color).toLowerCase();
    renderTabs();
    scheduleWorkspaceSave();
  }

  function showGroupColorMenu(x, y, groupId) {
    const group = groups.find(item => item.id === Number(groupId));
    if (!group) return;

    closeSettingsDropdown();
    closeTabContextMenu();
    tabContextMenu.setAttribute("aria-label", "Change color for " + group.name);

    addTabContextItem("Rename group", () => {
      const nextName = prompt("Rename tab group:", group.name);
      if (nextName !== null && nextName.trim()) {
        group.name = nextName.trim().slice(0, 40);
        renderTabs();
        scheduleWorkspaceSave();
      }
    });
    addTabContextDivider();

    const heading = document.createElement("div");
    heading.className = "nova-tab-color-heading";
    heading.textContent = "Change color";
    tabContextMenu.appendChild(heading);

    const palette = document.createElement("div");
    palette.className = "nova-tab-color-palette";

    NOVA_GROUP_COLOR_PALETTE.forEach(color => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "nova-tab-color-swatch";
      swatch.style.setProperty("--nova-swatch-color", color.value);
      swatch.title = color.name;
      swatch.setAttribute("aria-label", color.name);
      swatch.setAttribute("role", "menuitemradio");
      swatch.setAttribute("aria-checked", String(String(group.color).toLowerCase() === color.value));
      swatch.addEventListener("click", () => {
        setTabGroupColor(group, color.value);
        closeTabContextMenu();
      });
      palette.appendChild(swatch);
    });
    tabContextMenu.appendChild(palette);

    const custom = document.createElement("label");
    custom.className = "nova-tab-color-custom";
    const customText = document.createElement("span");
    customText.textContent = "Custom color…";
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = /^#[0-9a-f]{6}$/i.test(String(group.color)) ? group.color : "#a8d0e6";
    picker.setAttribute("aria-label", "Choose a custom group color");
    picker.addEventListener("input", () => setTabGroupColor(group, picker.value));
    picker.addEventListener("change", closeTabContextMenu);
    custom.append(customText, picker);
    tabContextMenu.appendChild(custom);

    tabContextMenu.hidden = false;
    tabContextMenu.style.left = "0px";
    tabContextMenu.style.top = "0px";
    requestAnimationFrame(() => {
      const rect = tabContextMenu.getBoundingClientRect();
      const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
      const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
      tabContextMenu.style.left = left + "px";
      tabContextMenu.style.top = top + "px";
    });
  }

  function showTabContextMenu(x, y, targetTabId = null) {
    closeSettingsDropdown();
    tabContextMenu.setAttribute("aria-label", "Tab actions");

    if (targetTabId !== null && !selectedTabIds.has(Number(targetTabId))) {
      selectedTabIds = new Set([Number(targetTabId)]);
      syncTabSelection();
    }

    const selectedIds = Array.from(selectedTabIds)
      .filter(id => tabs.some(tab => tab.id === id));

    if (targetTabId !== null) {
      const selectedCount = selectedIds.length;
      addTabContextItem("New tab", () => {
        clearTabSelection();
        createNewTab();
      });
      addTabContextDivider();
      addTabContextItem(
        selectedCount > 1
          ? `Create group with ${selectedCount} selected tabs…`
          : "Create group with this tab…",
        () => openGroupDialog(selectedIds)
      );
      const targetTab = tabs.find(tab => tab.id === Number(targetTabId));
      if (targetTab && targetTab.groupId !== null) {
        addTabContextItem("Remove from group", () => {
          targetTab.groupId = null;
          renderTabs();
          scheduleWorkspaceSave();
        });
      }
      addTabContextDivider();
      addTabContextItem("Close tab", () => {
        const index = tabs.findIndex(tab => tab.id === Number(targetTabId));
        if (index >= 0) closeTab(index);
      });
    } else {
      addTabContextItem("New tab", () => createNewTab());
      addTabContextItem("New tab group…", () => openGroupDialog([]));
      if (selectedIds.length) {
        addTabContextDivider();
        addTabContextItem(
          selectedIds.length > 1
            ? `Group ${selectedIds.length} selected tabs…`
            : "Create group with selected tab…",
          () => openGroupDialog(selectedIds)
        );
        addTabContextItem("Clear tab selection", () => clearTabSelection());
      }
    }

    tabContextMenu.hidden = false;
    tabContextMenu.style.left = "0px";
    tabContextMenu.style.top = "0px";
    requestAnimationFrame(() => {
      const rect = tabContextMenu.getBoundingClientRect();
      const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
      const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
      tabContextMenu.style.left = left + "px";
      tabContextMenu.style.top = top + "px";
    });
  }

  tabBar.addEventListener("contextmenu", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest(".nova-tab[data-tab-id]")) return;

    const groupHeader = target.closest(".nova-tab-group-header[data-group-id]");
    if (groupHeader && !target.closest(".nova-tab-group-remove")) {
      event.preventDefault();
      showGroupColorMenu(event.clientX, event.clientY, groupHeader.dataset.groupId);
      return;
    }

    if (target.closest("button") || target.closest("#novaSettingsMenu")) return;

    if (target.closest("#novaTabsList") || target === tabBar) {
      event.preventDefault();
      showTabContextMenu(event.clientX, event.clientY);
    }
  });

  document.addEventListener("pointerdown", event => {
    if (!tabContextMenu.hidden && !tabContextMenu.contains(event.target)) {
      closeTabContextMenu();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !tabContextMenu.hidden) {
      closeTabContextMenu();
    }
  });

  groupDialogForm.addEventListener("submit", event => {
    event.preventDefault();
    const cleanName = groupNameInput.value.trim();
    if (!cleanName) {
      groupNameInput.setCustomValidity("Enter a name for this group.");
      groupNameInput.reportValidity();
      return;
    }
    groupNameInput.setCustomValidity("");
    const group = createTabGroup(cleanName, pendingGroupTabIds);
    if (!group) {
      groupNameInput.focus();
      return;
    }
    pendingGroupTabIds = null;
    groupDialog.close();
    requestAnimationFrame(() => {
      const focusTab = tabs.find(tab => tab.groupId === group.id);
      const element = focusTab && tabsList.querySelector(`.nova-tab[data-tab-id="${focusTab.id}"]`);
      (element || tabsList.querySelector(`.nova-tab-group-header[data-group-id="${group.id}"]`))
        ?.focus?.({ preventScroll: true });
    });
  });


  /* =====================================================
     KEYBOARD SHORTCUTS
     ===================================================== */

  document.addEventListener(
    "keydown",
    event => {

      /* Ctrl + T */

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "t"
      ) {
        event.preventDefault();

        createNewTab();

        return;
      }


      /* Ctrl + W */

      if (
        event.ctrlKey &&
        event.key.toLowerCase() === "w"
      ) {
        event.preventDefault();

        closeTab(activeTabIndex);

        return;
      }


      /* Ctrl + Tab */

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        event.key === "Tab"
      ) {
        event.preventDefault();

        if (tabs.length > 1) {

          switchTab(
            (activeTabIndex + 1) %
            tabs.length
          );
        }

        return;
      }


      /* Ctrl + Shift + Tab */

      if (
        event.ctrlKey &&
        event.shiftKey &&
        event.key === "Tab"
      ) {
        event.preventDefault();

        if (tabs.length > 1) {

          switchTab(
            (
              activeTabIndex -
              1 +
              tabs.length
            ) %
            tabs.length
          );
        }

        return;
      }


      /* Ctrl + 1 through Ctrl + 9 */

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        /^[1-9]$/.test(event.key)
      ) {

        const target =
          Number(event.key) - 1;

        if (tabs[target]) {

          event.preventDefault();

          switchTab(target);
        }
      }

    }
  );


  /* =====================================================
     FIRST TAB
     ===================================================== */

  const firstTab =
    makeTab("New Tab");

  tabs.push(firstTab);

  /*
     IMPORTANT:
     We DO NOT save the first tab here because that would
     remove Nova's existing DOM content immediately.
  */

  renderTabs();

  // Restore the last local tab workspace after the first shell is ready.
  const initialTabId = firstTab.id;
  restoreSavedWorkspace(initialTabId);

  // Expose active tab state and a read-only workspace snapshot for integrations.
  // Expose only the active tab identity so asynchronous results can
  // verify that they still belong to the tab that launched the request.
  window.NovaTabsState = {
    getActiveTabId: function () {
      const activeTab = tabs[activeTabIndex];
      return activeTab ? activeTab.id : null;
    },
    getActiveSearchMode: function () {
      const activeTab = tabs[activeTabIndex];
      return activeTab ? (activeTab.searchMode || "web") : "web";
    },
    setActiveSearchMode: function (mode) {
      const activeTab = tabs[activeTabIndex];
      if (activeTab) activeTab.searchMode = mode || "web";
      scheduleWorkspaceSave();
    },
    getTabs: function () {
      return tabs.map((tab, index) => ({
        id: tab.id,
        name: tab.name,
        input: tab.input,
        groupId: tab.groupId,
        active: index === activeTabIndex
      }));
    },
    getGroups: function () {
      return groups.map(group => Object.assign({}, group));
    },
    createGroup: function (name) {
      const cleanName = String(name || "").trim().slice(0, 40);
      if (!cleanName) return null;
      const palette = ["#77bde0", "#8cbd8f", "#d5a0cb", "#e0b36e", "#9da7e8", "#70c7b7"];
      const group = { id: nextGroupID++, name: cleanName, color: palette[groups.length % palette.length] };
      groups.push(group);
      renderTabs();
      scheduleWorkspaceSave();
      return Object.assign({}, group);
    },
    moveTabToGroup: function (tabId, groupId) {
      const tab = tabs.find(item => item.id === Number(tabId));
      if (!tab) return false;
      if (groupId !== null && !groups.some(group => group.id === Number(groupId))) return false;
      tab.groupId = groupId === null ? null : Number(groupId);
      renderTabs();
      scheduleWorkspaceSave();
      return true;
    }
  };


  console.log(
    "%cNova Tabs v2 loaded",
    "color:#2596be;font-weight:bold;font-size:14px;"
  );

})();
