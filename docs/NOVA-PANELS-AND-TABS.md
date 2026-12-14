# Nova Panels and Workspace Architecture

This document describes the reusable UI extension points introduced for Nova's 27.0 foundation work.

## Universal side-panel system

Nova creates one shared left-side panel host. Features register panel content instead of building their own independent drawers.

The panel host provides:
- Desktop push-in layout.
- Mobile drawer and backdrop.
- Close button, Escape key, and `Alt+Shift+P` shortcut.
- Mobile swipe-left dismissal.
- Context-aware availability for Home and Search.
- A common header, scroll area, and theme-aware styling.

The current built-in panels are:
- **Integrations** — available on Nova Home.
- **Timeline** — available on Search only while the current tab has timeline entries.

## Register a contextual panel

A script loaded after `NovaPanels.js` can register a panel:

```js
const unregisterHelpPanel = window.NovaPanels.registerPanel({
  id: "help",
  title: "Nova Help",
  contexts: ["home", "search"],
  priority: 50,
  available: context => context === "home" || Boolean(window.NovaTabsState),
  render: ({ container, context, api }) => {
    const heading = document.createElement("h3");
    heading.textContent = "Nova Help";

    const message = document.createElement("p");
    message.textContent = "Help content can be rendered here.";

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", () => api.close());

    container.append(heading, message, close);
  }
});
```

Call the returned `unregisterHelpPanel()` function when the feature is removed.

Panel IDs may contain letters, numbers, underscores, hyphens, and colons. Context names currently used by Nova are `home` and `search`.

## Register a Home integration

Integrations appear in the Home-only Integrations directory. Each integration supplies its own renderer; the shared panel host handles its placement, responsive layout, header, and close behavior.

```js
const unregisterCalendar = window.NovaPanels.registerIntegration({
  id: "calendar",
  name: "Calendar",
  description: "View your upcoming events.",
  icon: "▦",
  enabled: true,
  render: ({ container, api }) => {
    const heading = document.createElement("h3");
    heading.textContent = "Calendar";

    const message = document.createElement("p");
    message.textContent = "Calendar integration content goes here.";

    container.append(heading, message);
  }
});
```

This registers a UI slot only. It does not connect an account, authenticate a user, or provide data access. A future integration must implement its own approved authentication and data flow. Do not put access tokens or other secrets in browser-visible code.

## Panel API

`window.NovaPanels` exposes:

| Method | Purpose |
|---|---|
| `registerPanel(definition)` | Register a contextual panel; returns an unregister function. |
| `registerIntegration(definition)` | Register a Home integration; returns an unregister function. |
| `open(id, options)` | Open a registered panel. |
| `openIntegration(id)` | Open a registered Home integration. |
| `close(options)` | Close the active panel. |
| `toggleContextPanel()` | Toggle the highest-priority available panel for the current page. |
| `refresh()` | Re-evaluate panel availability and the launcher button. |
| `getActivePanel()` | Return the active panel ID, or `null`. |
| `getContext()` | Return the current `home` or `search` context. |

A panel definition supports `id`, `title`, `contexts`, `priority`, `available`, `render`, and optional `onClose`.

## Tab workspace storage

Tab and group metadata are stored in the browser's IndexedDB database named `NovaWorkspace`, in the `workspaces` object store. The active workspace record includes tab IDs, names, search queries, search modes, group IDs, tab order, group names/colors/order, and the active tab ID.

Live DOM nodes are deliberately not serialized. When Nova restores a saved workspace, it rebuilds the active search from its saved query. Other saved tabs are rebuilt when selected. Browser settings remain in localStorage.
