/* =========================================================
   NOVA SEARCH — provider preferences, aggregation and usage
   No backend, no shared credentials, user-controlled settings.
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "novaSearchConfigV1";
  const USAGE_KEY = "novaSearchUsageV1";
  const RESULT_CACHE_KEY = "novaWebResultCacheV1";
  const SESSION_CACHE = new Map();
  const PROVIDER_COOLDOWNS = new Map();
  const PROVIDERS = [
    { id: "tiago", name: "Tiago Search API", kind: "Web index", ready: true, detail: "Direct JSON search; no key configured in Nova." },
    { id: "cl0q", name: "cl0q Search API", kind: "Web index", ready: true, detail: "Public search endpoint; rate-limited by provider." },
    { id: "purili", name: "Purili Search API", kind: "Web index", ready: true, detail: "Public API; no key required." },
    { id: "brave", name: "Brave Search", kind: "Web index", ready: false, detail: "Requires a protected API-key connection. Brave prohibits client-side exposure." },
    { id: "wikipedia", name: "Wikipedia", kind: "Reference", ready: true, detail: "Free encyclopedia search; separate from general web indexes." },
    { id: "yandex", name: "Yandex Search", kind: "Web index", ready: false, detail: "Requires cloud authentication and a secure connection." }
  ];
  const LANGUAGE_OPTIONS = [
    ["en", "English"], ["es", "Spanish"], ["fr", "French"], ["de", "German"],
    ["pt", "Portuguese"], ["ja", "Japanese"], ["zh", "Chinese"], ["ar", "Arabic"]
  ];
  const DEFAULTS = {
    strategy: "combine",
    providerOrder: ["tiago", "cl0q", "purili", "brave", "wikipedia", "yandex"],
    enabledProviders: { tiago: true, cl0q: true, purili: true, brave: false, wikipedia: true, yandex: false },
    interfaceLanguage: "en",
    searchLanguages: ["en"],
    region: "US",
    locationMode: "ask",
    manualLocation: "",
    radiusKm: 5,
    timeoutMs: 8000,
    resultLimit: 10,
    safeSearch: true,
    cacheEnabled: true
  };

  function safeParse(value, fallback) {
    try { return value ? JSON.parse(value) : fallback; } catch (error) { return fallback; }
  }

  function getConfig() {
    const saved = safeParse(localStorage.getItem(STORAGE_KEY), {});
    const config = Object.assign({}, DEFAULTS, saved && typeof saved === "object" ? saved : {});
    const incomingOrder = Array.isArray(config.providerOrder) ? config.providerOrder : DEFAULTS.providerOrder;
    // Keep the user's saved priority order while removing unknown/duplicate IDs.
    // Append newly added providers at the end so upgrades remain backward-compatible.
    const knownProviderIds = new Set(PROVIDERS.map(function (provider) { return provider.id; }));
    const seenProviderIds = new Set();
    config.providerOrder = incomingOrder.filter(function (id) {
      if (!knownProviderIds.has(id) || seenProviderIds.has(id)) return false;
      seenProviderIds.add(id);
      return true;
    });
    PROVIDERS.forEach(function (provider) {
      if (!seenProviderIds.has(provider.id)) {
        seenProviderIds.add(provider.id);
        config.providerOrder.push(provider.id);
      }
    });
    config.enabledProviders = Object.assign({}, DEFAULTS.enabledProviders, config.enabledProviders || {});
    PROVIDERS.forEach(function (provider) {
      if (!provider.ready) config.enabledProviders[provider.id] = false;
    });
    config.strategy = config.strategy === "fallback" ? "fallback" : "combine";
    config.interfaceLanguage = "en";
    config.searchLanguages = Array.isArray(config.searchLanguages)
      ? config.searchLanguages.filter(function (code, index, list) {
          return LANGUAGE_OPTIONS.some(function (item) { return item[0] === code; }) && list.indexOf(code) === index;
        }).slice(0, 8)
      : ["en"];
    if (!config.searchLanguages.length) config.searchLanguages = ["en"];
    config.region = String(config.region || "US").slice(0, 2).toUpperCase();
    config.locationMode = ["ask", "manual", "off"].indexOf(config.locationMode) >= 0 ? config.locationMode : "ask";
    config.manualLocation = String(config.manualLocation || "").slice(0, 120);
    config.radiusKm = Math.max(1, Math.min(50, Number(config.radiusKm) || 5));
    config.timeoutMs = Math.max(4000, Math.min(20000, Number(config.timeoutMs) || 8000));
    config.resultLimit = Math.max(5, Math.min(20, Number(config.resultLimit) || 10));
    config.safeSearch = config.safeSearch !== false;
    config.cacheEnabled = config.cacheEnabled !== false;
    return config;
  }

  function saveConfig(next) {
    const current = getConfig();
    const updated = Object.assign({}, current, next || {});
    updated.providerOrder = Array.isArray(next && next.providerOrder) ? next.providerOrder.slice() : current.providerOrder.slice();
    updated.enabledProviders = Object.assign({}, current.enabledProviders, next && next.enabledProviders || {});
    updated.searchLanguages = Array.isArray(updated.searchLanguages) ? updated.searchLanguages.slice(0, 8) : ["en"];
    updated.radiusKm = Math.max(1, Math.min(50, Number(updated.radiusKm) || 5));
    updated.timeoutMs = Math.max(4000, Math.min(20000, Number(updated.timeoutMs) || 8000));
    updated.resultLimit = Math.max(5, Math.min(20, Number(updated.resultLimit) || 10));
    updated.interfaceLanguage = "en";
    PROVIDERS.forEach(function (provider) {
      if (!provider.ready) updated.enabledProviders[provider.id] = false;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    SESSION_CACHE.clear();
    return getConfig();
  }

  function cacheSignature(config) {
    return JSON.stringify({
      strategy: config.strategy,
      order: config.providerOrder,
      enabled: config.enabledProviders,
      languages: config.searchLanguages,
      region: config.region,
      safe: config.safeSearch,
      limit: config.resultLimit
    });
  }

  function stripMarkup(value) {
    const source = String(value == null ? "" : value);
    if (!source) return "";
    try {
      const doc = new DOMParser().parseFromString("<!doctype html><html><body>" + source + "</body></html>", "text/html");
      doc.querySelectorAll("script,style,noscript,template").forEach(function (node) { node.remove(); });
      return String(doc.body && doc.body.textContent || "").replace(/\s+/g, " ").trim();
    } catch (error) {
      return source.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
    }
  }

  function normalizeUrl(raw) {
    try {
      const parsed = new URL(String(raw || ""));
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (/^(localhost|127\.0\.0\.1)$/i.test(parsed.hostname)) return "";
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (key) {
        parsed.searchParams.delete(key);
      });
      parsed.hash = "";
      return parsed.href;
    } catch (error) { return ""; }
  }

  function normalizeItems(items, limit, providerName) {
    if (!Array.isArray(items)) return [];
    const seen = new Set();
    const output = [];
    items.forEach(function (item) {
      if (!item || typeof item !== "object") return;
      const url = normalizeUrl(item.url || item.link || item.href || item.display_url || "");
      const title = stripMarkup(item.title || item.h1 || item.name || "");
      const snippet = stripMarkup(item.description || item.snippet || item.summary || item.content || "");
      if (!url || !title || seen.has(url)) return;
      seen.add(url);
      output.push({ title: title.slice(0, 250), url: url.slice(0, 2000), snippet: snippet.slice(0, 600), provider: providerName });
      if (output.length >= limit) return;
    });
    return output;
  }

  function dailyUsage() {
    const today = new Date().toISOString().slice(0, 10);
    const stored = safeParse(localStorage.getItem(USAGE_KEY), {});
    if (!stored || stored.date !== today) return { date: today, providers: {} };
    stored.providers = stored.providers && typeof stored.providers === "object" ? stored.providers : {};
    return stored;
  }

  function recordUsage(id, ok, message) {
    try {
      const data = dailyUsage();
      const item = data.providers[id] || { requests: 0, failures: 0, lastStatus: "Not used", lastUsed: 0 };
      item.requests += 1;
      if (!ok) item.failures += 1;
      item.lastStatus = ok ? "Available" : String(message || "Request failed").slice(0, 90);
      item.lastUsed = Date.now();
      data.providers[id] = item;
      localStorage.setItem(USAGE_KEY, JSON.stringify(data));
    } catch (error) {}
  }

  async function fetchJson(url, options, provider, config) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    let timer = null;
    const init = Object.assign({ method: "GET", credentials: "omit", headers: { "Accept": "application/json" } }, options || {});
    init.headers = Object.assign({ "Accept": "application/json" }, init.headers || {});
    if (controller) init.signal = controller.signal;
    const timeout = new Promise(function (_, reject) {
      timer = setTimeout(function () {
        if (controller) controller.abort();
        const error = new Error("Timed out after " + Math.round(config.timeoutMs / 1000) + " seconds");
        error.code = "NOVA_SEARCH_TIMEOUT";
        reject(error);
      }, config.timeoutMs);
    });
    try {
      const request = fetch(url, init).then(async function (response) {
        if (!response.ok) {
          const error = new Error("HTTP " + response.status);
          error.status = response.status;
          throw error;
        }
        return response.json();
      });
      return await Promise.race([request, timeout]);
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  function primaryLanguage(config) {
    return config.searchLanguages[0] || "en";
  }

  async function searchTiago(query, page, config, provider) {
    const data = await fetchJson("https://search.tiago.zip/api", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ query: query, type: "web", page: page })
    }, provider.name, config);
    const items = data && data.results && data.results.web && data.results.web.results;
    const results = normalizeItems(items, config.resultLimit, provider.name);
    results.hasNext = !!(data && data.more_results_available);
    return results;
  }

  async function searchCl0q(query, page, config, provider) {
    const params = new URLSearchParams({
      q: query,
      limit: String(config.resultLimit),
      offset: String(page * config.resultLimit),
      safe: config.safeSearch ? "1" : "0"
    });
    if (primaryLanguage(config)) params.set("lang", primaryLanguage(config));
    const data = await fetchJson("https://cl0q.com/search?" + params.toString(), {}, provider.name, config);
    const items = normalizeItems(data && data.results, config.resultLimit, provider.name);
    const total = Number(data && data.total);
    items.hasNext = Number.isFinite(total) && total > 0
      ? (page * config.resultLimit + items.length) < total
      : items.length >= config.resultLimit;
    return items;
  }

  async function searchPurili(query, page, config, provider) {
    const params = new URLSearchParams({ q: query, page: String(page + 1) });
    const data = await fetchJson("https://puri.li/api/search?" + params.toString(), {}, provider.name, config);
    const items = normalizeItems(data && data.results, config.resultLimit, provider.name);
    items.hasNext = typeof (data && data.hasNext) === "boolean" ? data.hasNext : items.length >= config.resultLimit;
    return items;
  }

  async function searchWikipedia(query, page, config, provider) {
    const lang = primaryLanguage(config);
    const host = lang === "zh" ? "zh.wikipedia.org" : lang + ".wikipedia.org";
    const params = new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: query,
      srlimit: String(Math.min(20, config.resultLimit)),
      sroffset: String(page * config.resultLimit),
      srprop: "snippet|timestamp",
      srinfo: "totalhits",
      format: "json",
      formatversion: "2",
      origin: "*",
      utf8: "1"
    });
    const data = await fetchJson("https://" + host + "/w/api.php?" + params.toString(), {
      headers: { "Api-User-Agent": "Nova/27 (https://dylanplane737.github.io/Nova/)" }
    }, provider.name, config);
    const rows = data && data.query && Array.isArray(data.query.search) ? data.query.search : [];
    const items = rows.map(function (row) {
      const title = stripMarkup(row.title || "");
      const slug = encodeURIComponent(String(row.title || "").replace(/ /g, "_")).replace(/%3A/gi, ":");
      return {
        title: title,
        url: "https://" + host + "/wiki/" + slug,
        snippet: stripMarkup(row.snippet || ""),
        provider: provider.name
      };
    }).filter(function (item) { return item.title && item.url; }).slice(0, config.resultLimit);
    const total = Number(data && data.query && data.query.searchinfo && data.query.searchinfo.totalhits);
    items.hasNext = Number.isFinite(total)
      ? (page * config.resultLimit + items.length) < total
      : items.length >= config.resultLimit;
    return items;
  }

  async function searchProvider(provider, providerQuery, page, config) {
    const cooldownUntil = PROVIDER_COOLDOWNS.get(provider.id) || 0;
    if (cooldownUntil > Date.now()) {
      const seconds = Math.ceil((cooldownUntil - Date.now()) / 1000);
      return {
        provider: provider.name,
        id: provider.id,
        results: [],
        hasNext: false,
        error: "temporarily paused after a rate-limit response (" + seconds + "s)"
      };
    }
    try {
      let results;
      if (provider.id === "tiago") results = await searchTiago(providerQuery, page, config, provider);
      else if (provider.id === "cl0q") results = await searchCl0q(providerQuery, page, config, provider);
      else if (provider.id === "purili") results = await searchPurili(providerQuery, page, config, provider);
      else if (provider.id === "wikipedia") results = await searchWikipedia(providerQuery, page, config, provider);
      else throw new Error("This provider needs a protected connection and is not available in the no-server build.");
      recordUsage(provider.id, true, "Available");
      return { provider: provider.name, id: provider.id, results: results, hasNext: !!results.hasNext, error: "" };
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      if (error && error.status === 429) PROVIDER_COOLDOWNS.set(provider.id, Date.now() + 30000);
      recordUsage(provider.id, false, message);
      return { provider: provider.name, id: provider.id, results: [], hasNext: false, error: message };
    }
  }

  function getActiveProviders(config) {
    return config.providerOrder.map(function (id) {
      const spec = PROVIDERS.find(function (provider) { return provider.id === id; });
      return spec && spec.ready && config.enabledProviders[id] ? spec : null;
    }).filter(Boolean);
  }

  function interleave(resultsByProvider, limit) {
    const merged = [];
    const seen = new Set();
    let depth = 0;
    let progressed = true;
    while (merged.length < limit && progressed) {
      progressed = false;
      resultsByProvider.forEach(function (source) {
        const item = source.results[depth];
        if (!item) return;
        progressed = true;
        const url = normalizeUrl(item.url);
        if (!url || seen.has(url)) return;
        seen.add(url);
        merged.push(Object.assign({}, item, { provider: source.provider }));
      });
      depth += 1;
    }
    return merged;
  }

  async function searchBatch(query, page) {
    const config = getConfig();
    const active = getActiveProviders(config);
    if (!active.length) {
      const error = new Error("Enable at least one available search provider in Settings.");
      error.stage = "Search providers";
      throw error;
    }
    const nearbyIntent = /\b(near me|nearby|closest|nearest)\b/i.test(String(query || ""));
    const providerQuery = nearbyIntent && window.NovaMaps && typeof window.NovaMaps.resolveNearbyQuery === "function"
      ? await window.NovaMaps.resolveNearbyQuery(query, config)
      : query;
    const cacheQuery = String(query || "").trim().toLowerCase() + "::" + cacheSignature(config);
    const cacheKey = cacheQuery + "::" + page;
    if (config.cacheEnabled && !nearbyIntent && SESSION_CACHE.has(cacheKey)) {
      const cached = SESSION_CACHE.get(cacheKey);
      return Object.assign([], cached, { provider: cached.provider, hasNext: cached.hasNext, fromMemory: true });
    }

    let sources = [];
    const errors = [];
    if (config.strategy === "fallback") {
      for (const provider of active) {
        const result = await searchProvider(provider, providerQuery, page, config);
        if (result.results.length) {
          sources = [result];
          break;
        }
        errors.push(provider.name + ": " + (result.error || "no results"));
      }
    } else {
      const results = await Promise.all(active.map(function (provider) {
        return searchProvider(provider, providerQuery, page, config);
      }));
      sources = results.filter(function (item) { return item.results.length > 0; });
      results.filter(function (item) { return item.error; }).forEach(function (item) {
        errors.push(item.provider + ": " + item.error);
      });
    }

    if (!sources.length) {
      const error = new Error(errors.join(" | ") || "No enabled provider returned usable results.");
      error.stage = "All enabled search providers";
      throw error;
    }

    let merged;
    if (config.strategy === "fallback") {
      merged = sources[0].results.slice(0, config.resultLimit);
    } else {
      merged = interleave(sources, config.resultLimit);
    }
    merged.provider = sources.map(function (source) { return source.provider; }).join(" + ");
    merged.hasNext = sources.some(function (source) { return source.hasNext; });
    merged.fromMemory = false;
    merged.providerErrors = errors;
    merged.sourceProviders = sources.map(function (source) { return source.provider; });
    if (config.cacheEnabled && !nearbyIntent) SESSION_CACHE.set(cacheKey, merged);
    return merged;
  }

  async function search(query, page) {
    const config = getConfig();
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    const nearbyIntent = /\b(near me|nearby|closest|nearest)\b/i.test(String(query || ""));
    const cacheQuery = String(query || "").trim().toLowerCase() + "::" + cacheSignature(config);
    try {
      const results = await searchBatch(query, safePage - 1);
      const hasNext = !!results.hasNext;
      if (config.cacheEnabled && !nearbyIntent && !results.fromMemory && typeof window.saveWebSearchPage === "function") {
        window.saveWebSearchPage(cacheQuery, safePage, results, results.provider, hasNext);
      }
      return {
        results: results,
        failed: false,
        hasNext: hasNext,
        provider: results.provider,
        fromSessionCache: !!results.fromMemory,
        providerErrors: results.providerErrors || []
      };
    } catch (error) {
      const saved = config.cacheEnabled && !nearbyIntent && typeof window.findSavedWebSearchPage === "function"
        ? window.findSavedWebSearchPage(cacheQuery, safePage)
        : null;
      if (saved) {
        return {
          results: saved.results,
          failed: true,
          cached: true,
          hasNext: !!saved.hasNext,
          savedAt: Number(saved.savedAt) || null,
          provider: saved.provider || "Cached results",
          error: error.message
        };
      }
      return { results: [], failed: true, hasNext: false, error: error.message || "Search failed" };
    }
  }

  function usageSummary() {
    const data = dailyUsage();
    return PROVIDERS.map(function (provider) {
      const item = data.providers[provider.id] || { requests: 0, failures: 0, lastStatus: "Not used", lastUsed: 0 };
      return { id: provider.id, name: provider.name, requests: item.requests, failures: item.failures, lastStatus: item.lastStatus, lastUsed: item.lastUsed };
    });
  }

  function injectStyles() {
    if (document.getElementById("nova-search-settings-styles")) return;
    const style = document.createElement("style");
    style.id = "nova-search-settings-styles";
    style.textContent = [
      ".ns-search-card{padding:12px 13px;background:var(--ns-surface);border:1px solid var(--ns-border);border-radius:var(--ns-card-radius,14px);margin-top:9px}",
      ".ns-search-field{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--ns-border-soft);font-size:12.5px}",
      ".ns-search-field:last-child{border-bottom:0}.ns-search-field label{font-weight:600}.ns-search-field select,.ns-search-field input[type=text],.ns-search-field input[type=number]{max-width:190px;min-width:115px;padding:7px 9px;border:1px solid var(--ns-border-strong);border-radius:8px;background:var(--ns-bg);color:var(--ns-text);font:inherit}",
      ".ns-search-field select:focus-visible,.ns-search-field input:focus-visible{outline:2px solid var(--nova-accent);outline-offset:2px}",
      ".ns-range-control{display:flex;align-items:center;gap:10px;min-width:0}",
      ".ns-range-control input[type=range]{-webkit-appearance:none;appearance:none;flex:1;width:140px;max-width:140px;min-width:120px;height:4px;margin:0;padding:0;border:0;border-radius:99px;background:linear-gradient(to right,var(--nova-accent) var(--fill,40%),var(--ns-border-strong) var(--fill,40%));outline:none;cursor:pointer}",
      ".ns-range-control input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--nova-accent);box-shadow:0 1px 4px rgba(0,0,0,.3);transition:transform .15s ease}",
      ".ns-range-control input[type=range]::-webkit-slider-thumb:hover{transform:scale(1.15)}.ns-range-control input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid var(--nova-accent);box-shadow:0 1px 4px rgba(0,0,0,.3)}.ns-range-control input[type=range]::-moz-range-progress{height:4px;border-radius:99px;background:var(--nova-accent)}.ns-range-control input[type=range]:focus-visible{outline:none;box-shadow:0 0 0 3px var(--ns-focus-ring)}",
      ".ns-range-control strong{min-width:48px;color:var(--ns-text);font-size:11px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}",
      ".ns-provider-list{display:flex;flex-direction:column;gap:7px;margin-top:10px}",
      ".ns-provider-row{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:9px 10px;border:1px solid var(--ns-border);border-radius:10px;background:var(--ns-bg);transition:border-color .16s ease,background .16s ease,opacity .16s ease}",
      ".ns-provider-row.is-dragging{opacity:.48}.ns-provider-row.is-drop-before{border-top:3px solid var(--nova-accent);padding-top:7px}.ns-provider-row.is-drop-after{border-bottom:3px solid var(--nova-accent);padding-bottom:7px}",
      ".ns-provider-main{display:flex;align-items:center;gap:9px;min-width:0}.ns-provider-copy{display:flex;flex-direction:column;min-width:0;gap:2px}.ns-provider-name{font-size:12.5px;font-weight:700}.ns-provider-meta{font-size:10.5px;color:var(--ns-sub);line-height:1.35}.ns-provider-state{font-size:10px;color:var(--ns-sub)}",
      ".ns-provider-order{display:flex;align-items:center;gap:8px}.ns-provider-rank{display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border:1px solid var(--ns-border);border-radius:7px;background:var(--ns-surface);color:var(--ns-sub);font-size:10px;font-weight:800;font-variant-numeric:tabular-nums}",
      ".ns-provider-drag-handle{display:grid;place-items:center;width:30px;height:30px;min-width:30px;margin:0;padding:0;border:1px solid var(--ns-border);border-radius:8px;background:var(--ns-surface);color:var(--ns-sub);box-shadow:none;cursor:grab;touch-action:none;transition:background .16s ease,color .16s ease,border-color .16s ease}",
      ".ns-provider-drag-handle:hover{background:var(--ns-hover);border-color:var(--ns-border-strong);color:var(--ns-text)}.ns-provider-drag-handle:active{cursor:grabbing}.ns-provider-drag-handle:focus-visible{outline:2px solid var(--nova-accent);outline-offset:2px}.ns-provider-drag-handle svg{display:block;width:16px;height:16px;fill:currentColor}",
      ".ns-provider-row input[type=checkbox]{accent-color:var(--nova-accent);width:16px;height:16px;flex:none}",
      ".ns-provider-locked{opacity:.72}.ns-search-languages{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}.ns-search-language{display:inline-flex;align-items:center;gap:6px;padding:6px 9px;border:1px solid var(--ns-border);border-radius:999px;background:var(--ns-bg);font-size:11px}.ns-search-language input{accent-color:var(--nova-accent)}",
      ".ns-search-advanced{margin-top:10px;border:1px solid var(--ns-border);border-radius:10px;background:var(--ns-bg);padding:10px 12px}.ns-search-advanced summary{cursor:pointer;font-size:12px;font-weight:700}.ns-search-advanced .ns-search-field{font-size:11.5px}",
      ".ns-search-help{margin:6px 0 0;font-size:10.5px;color:var(--ns-sub);line-height:1.45}.ns-search-status{margin-top:10px;padding:9px 10px;border-radius:9px;background:var(--ns-hover);color:var(--ns-sub);font-size:10.5px;line-height:1.45}",
      ".ns-search-status strong{color:var(--ns-text)}.ns-provider-badge{font-size:9px;font-weight:700;padding:3px 6px;border-radius:999px;background:var(--ns-hover);color:var(--ns-sub)}",
      ".web-result-provider{font-size:10px;color:var(--nova-page-text,#fff);opacity:.68;margin-top:5px}",
      ".nova-maps-mode #novaMapContainer{width:min(96%,1100px)!important;min-width:0!important;margin:10px auto 0!important}",
      ".nova-maps-mode #novaMapWrapper{height:min(62vh,620px)!important;min-height:360px}",
      ".nova-maps-mode #resultContainer{width:100%;max-width:1200px;margin-left:auto;margin-right:auto}",
      "@media(max-width:560px){.ns-search-field{align-items:flex-start;flex-direction:column}.ns-search-field select,.ns-search-field input[type=text]{max-width:none;width:100%}.ns-range-control{width:100%}.ns-range-control input[type=range]{width:100%;max-width:none;min-width:0}.ns-provider-row{grid-template-columns:minmax(0,1fr) auto}}"
    ].join("");
    document.head.appendChild(style);
  }

  function attachSettings(container, notify) {
    const q = function (selector) { return container.querySelector(selector); };
    const anchor = q("#ns-tabs");
    const searchGroup = anchor && anchor.closest(".ns-group");
    const body = q(".ns-body");
    if (!searchGroup || !body || q("#ns-search-customization")) return;
    injectStyles();

    const section = document.createElement("div");
    section.id = "ns-search-customization";
    section.innerHTML = [
      '<div class="ns-section-title">Search customization</div>',
      '<div class="ns-search-card">',
      '<p class="ns-note">Drag the grip to set provider priority. Enabled providers are used in this order. You can also focus a grip and use the Up and Down keys.</p>',
      '<div class="ns-search-field"><label for="ns-search-strategy">Search behavior</label><select id="ns-search-strategy"><option value="combine">Combine enabled providers</option><option value="fallback">Fallback one by one</option></select></div>',
      '<div class="ns-provider-list" id="ns-provider-list"></div>',
      '<div class="ns-search-status" id="ns-provider-usage"></div>',
      '</div>',
      '<div class="ns-section-title">Language &amp; region</div>',
      '<div class="ns-search-card">',
      '<div class="ns-search-field"><label for="ns-interface-language">Interface language</label><select id="ns-interface-language" disabled><option value="en">English</option></select></div>',
      '<p class="ns-search-help">Nova currently has an English interface. Multiple search languages can be saved; providers that accept one language use the first selected.</p>',
      '<div style="margin-top:10px;font-size:12px;font-weight:700">Preferred search languages</div>',
      '<div class="ns-search-languages" id="ns-search-languages"></div>',
      '<div class="ns-search-field" style="margin-top:8px"><label for="ns-search-region">Search region</label><select id="ns-search-region"><option value="US">United States</option><option value="GB">United Kingdom</option><option value="CA">Canada</option><option value="AU">Australia</option><option value="NZ">New Zealand</option><option value="IN">India</option><option value="DE">Germany</option><option value="FR">France</option><option value="JP">Japan</option><option value="BR">Brazil</option></select></div>',
      '<p class="ns-search-help">Current connected APIs support search-language preferences in cl0q and Wikipedia. A region preference is saved for future providers; the connected APIs do not currently expose a dependable region parameter.</p>',
      '</div>',
      '<div class="ns-section-title">Location sharing</div>',
      '<div class="ns-search-card">',
      '<div class="ns-search-field"><label for="ns-location-mode">Location for nearby searches</label><select id="ns-location-mode"><option value="ask">Ask the browser when needed</option><option value="manual">Use a place I set</option><option value="off">Off</option></select></div>',
      '<div class="ns-search-field"><label for="ns-manual-location">My location</label><input id="ns-manual-location" type="text" maxlength="120" placeholder="City, region or postal code"></div>',
      '<div class="ns-search-field"><label for="ns-map-radius">Nearby search distance</label><span class="ns-range-control"><input id="ns-map-radius" type="range" min="1" max="50" step="1"><strong id="ns-map-radius-value"></strong></span></div>',
      '<p class="ns-search-help">Nova only requests browser location for a nearby search. You can use a manually entered place instead. Precise coordinates are not saved as a setting.</p>',
      '</div>',
      '<div class="ns-section-title">Advanced search settings</div>',
      '<details class="ns-search-advanced"><summary>Show advanced controls</summary>',
      '<div class="ns-search-field"><label for="ns-search-timeout">Provider timeout</label><span class="ns-range-control"><input id="ns-search-timeout" type="range" min="4" max="20" step="1"><strong id="ns-search-timeout-value"></strong></span></div>',
      '<div class="ns-search-field"><label for="ns-search-limit">Results per search page</label><span><input id="ns-search-limit" type="number" min="5" max="20" step="1" style="max-width:80px;min-width:65px"></span></div>',
      '<div class="ns-search-field"><label for="ns-safe-search">SafeSearch</label><input id="ns-safe-search" type="checkbox"></div>',
      '<div class="ns-search-field"><label for="ns-search-cache">Save result cache on this device</label><input id="ns-search-cache" type="checkbox"></div>',
      '<p class="ns-search-help">These controls apply only where supported by each provider. Brave and Yandex remain unavailable in this serverless build because their credentials cannot safely be exposed in a public webpage.</p>',
      '</details>'
    ].join("");
    searchGroup.insertAdjacentElement("afterend", section);

    let config = getConfig();
    const strategy = section.querySelector("#ns-search-strategy");
    const providersList = section.querySelector("#ns-provider-list");
    const usage = section.querySelector("#ns-provider-usage");
    const languages = section.querySelector("#ns-search-languages");
    const region = section.querySelector("#ns-search-region");
    const locationMode = section.querySelector("#ns-location-mode");
    const manualLocation = section.querySelector("#ns-manual-location");
    const radius = section.querySelector("#ns-map-radius");
    const radiusValue = section.querySelector("#ns-map-radius-value");
    const timeout = section.querySelector("#ns-search-timeout");
    const timeoutValue = section.querySelector("#ns-search-timeout-value");
    const resultLimit = section.querySelector("#ns-search-limit");
    const safeSearch = section.querySelector("#ns-safe-search");
    const cache = section.querySelector("#ns-search-cache");

    function commit(partial, message) {
      config = saveConfig(partial);
      if (typeof window.NovaClearWebSearchCache === "function") window.NovaClearWebSearchCache();
      refreshUsage();
      if (message && typeof notify === "function") notify(message);
    }

    function syncRangeFill(input) {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const value = Number(input.value || min);
      const percent = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
      input.style.setProperty("--fill", percent + "%");
    }

    function renderProviders(focusProviderId) {
      providersList.innerHTML = "";
      config.providerOrder.forEach(function (id, index) {
        const provider = PROVIDERS.find(function (item) { return item.id === id; });
        if (!provider) return;
        const row = document.createElement("div");
        row.className = "ns-provider-row" + (provider.ready ? "" : " ns-provider-locked");
        row.dataset.providerId = id;
        const main = document.createElement("div");
        main.className = "ns-provider-main";
        if (provider.ready) {
          const toggle = document.createElement("input");
          toggle.type = "checkbox";
          toggle.checked = !!config.enabledProviders[id];
          toggle.setAttribute("aria-label", "Enable " + provider.name);
          toggle.addEventListener("change", function () {
            const enabled = Object.assign({}, config.enabledProviders);
            enabled[id] = toggle.checked;
            commit({ enabledProviders: enabled }, provider.name + (toggle.checked ? " enabled" : " disabled"));
            renderProviders();
          });
          main.appendChild(toggle);
        } else {
          const lock = document.createElement("span");
          lock.className = "ns-provider-badge";
          lock.textContent = "Setup needed";
          main.appendChild(lock);
        }
        const copy = document.createElement("span");
        copy.className = "ns-provider-copy";
        const name = document.createElement("span");
        name.className = "ns-provider-name";
        name.textContent = provider.name;
        const meta = document.createElement("span");
        meta.className = "ns-provider-meta";
        meta.textContent = provider.detail;
        const state = document.createElement("span");
        state.className = "ns-provider-state";
        state.textContent = provider.ready
          ? (config.enabledProviders[id] ? "Enabled · " + provider.kind : "Disabled")
          : "Not connected · unavailable in serverless mode";
        copy.append(name, meta, state);
        main.appendChild(copy);

        const order = document.createElement("span");
        order.className = "ns-provider-order";
        const rank = document.createElement("span");
        rank.className = "ns-provider-rank";
        rank.textContent = String(index + 1);
        rank.setAttribute("aria-label", "Priority " + (index + 1));
        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "ns-provider-drag-handle";
        handle.title = "Drag to change provider priority";
        handle.setAttribute("aria-label", "Reorder " + provider.name + ". Focus this handle and use Up or Down to change priority.");
        handle.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");
        handle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="3" r="1.25"/><circle cx="11" cy="3" r="1.25"/><circle cx="5" cy="8" r="1.25"/><circle cx="11" cy="8" r="1.25"/><circle cx="5" cy="13" r="1.25"/><circle cx="11" cy="13" r="1.25"/></svg>';
        handle.addEventListener("keydown", function (event) {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          moveProviderBy(id, event.key === "ArrowUp" ? -1 : 1);
        });
        order.append(rank, handle);
        row.append(main, order);
        providersList.appendChild(row);
      });

      if (focusProviderId) {
        window.requestAnimationFrame(function () {
          const rows = providersList.querySelectorAll(".ns-provider-row[data-provider-id]");
          for (const row of rows) {
            if (row.dataset.providerId !== focusProviderId) continue;
            const handle = row.querySelector(".ns-provider-drag-handle");
            if (handle) handle.focus({ preventScroll: true });
            break;
          }
        });
      }
    }

    function moveProviderTo(sourceId, targetId, insertAfter) {
      const nextOrder = config.providerOrder.slice();
      const sourceIndex = nextOrder.indexOf(sourceId);
      const targetIndexBeforeRemoval = nextOrder.indexOf(targetId);
      if (sourceIndex < 0 || targetIndexBeforeRemoval < 0 || sourceId === targetId) return;

      const movedId = nextOrder.splice(sourceIndex, 1)[0];
      const targetIndex = nextOrder.indexOf(targetId);
      const insertIndex = targetIndex + (insertAfter ? 1 : 0);
      nextOrder.splice(insertIndex, 0, movedId);
      if (nextOrder.every(function (item, index) { return item === config.providerOrder[index]; })) return;

      const newIndex = nextOrder.indexOf(sourceId);
      const movedProvider = PROVIDERS.find(function (item) { return item.id === sourceId; });
      commit(
        { providerOrder: nextOrder },
        (movedProvider ? movedProvider.name : "Provider") + " moved to position " + (newIndex + 1)
      );
      renderProviders();
    }

    function moveProviderBy(sourceId, offset) {
      const from = config.providerOrder.indexOf(sourceId);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= config.providerOrder.length) return;
      const nextOrder = config.providerOrder.slice();
      nextOrder.splice(from, 1);
      nextOrder.splice(to, 0, sourceId);
      const movedProvider = PROVIDERS.find(function (item) { return item.id === sourceId; });
      commit(
        { providerOrder: nextOrder },
        (movedProvider ? movedProvider.name : "Provider") + " moved to position " + (to + 1)
      );
      renderProviders(sourceId);
    }

    let providerDragState = null;

    function clearProviderDrag() {
      if (!providerDragState) return;
      providerDragState.source.classList.remove("is-dragging");
      if (providerDragState.target) {
        providerDragState.target.classList.remove("is-drop-before", "is-drop-after");
      }
      providerDragState = null;
    }

    providersList.addEventListener("pointerdown", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      const handle = target && target.closest(".ns-provider-drag-handle");
      if (!handle || event.button !== 0 || !event.isPrimary) return;
      const row = handle.closest(".ns-provider-row[data-provider-id]");
      if (!row) return;

      event.preventDefault();
      handle.focus({ preventScroll: true });
      providerDragState = {
        providerId: row.dataset.providerId,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        started: false,
        source: row,
        target: null,
        drop: null
      };
      try { handle.setPointerCapture(event.pointerId); } catch (error) {}
    });

    document.addEventListener("pointermove", function (event) {
      if (!providerDragState || event.pointerId !== providerDragState.pointerId) return;
      const state = providerDragState;
      if (!state.started && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 5) return;
      if (!state.started) {
        state.started = true;
        state.source.classList.add("is-dragging");
      }

      event.preventDefault();
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const target = element instanceof Element
        ? element.closest(".ns-provider-row[data-provider-id]")
        : null;
      const validTarget = target && target !== state.source
        ? {
            row: target,
            id: target.dataset.providerId,
            after: event.clientY >= target.getBoundingClientRect().top + target.getBoundingClientRect().height / 2
          }
        : null;

      if (state.target) {
        state.target.classList.remove("is-drop-before", "is-drop-after");
      }
      state.target = validTarget ? validTarget.row : null;
      state.drop = validTarget;
      if (state.target) {
        state.target.classList.add(validTarget.after ? "is-drop-after" : "is-drop-before");
      }
    }, { passive: false });

    // Handle release in the capture phase so other page-level pointer handlers
    // cannot swallow pointerup before the provider reorder is committed.
    window.addEventListener("pointerup", function (event) {
      if (!providerDragState || event.pointerId !== providerDragState.pointerId) return;
      const state = providerDragState;
      let drop = state.drop;

      // Re-check the physical release position. Pointer capture keeps events
      // targeted at the grip, so the last pointermove target is not always the
      // same as the actual place where the user releases.
      if (state.started) {
        const element = document.elementFromPoint(event.clientX, event.clientY);
        const target = element instanceof Element
          ? element.closest(".ns-provider-row[data-provider-id]")
          : null;
        if (target && target !== state.source) {
          drop = {
            row: target,
            id: target.dataset.providerId,
            after: event.clientY >= target.getBoundingClientRect().top + target.getBoundingClientRect().height / 2
          };
        }
      }

      const shouldMove = state.started && !!drop;
      const sourceId = state.providerId;
      clearProviderDrag();
      if (shouldMove) moveProviderTo(sourceId, drop.id, drop.after);
    }, true);

    window.addEventListener("pointercancel", function (event) {
      if (providerDragState && event.pointerId === providerDragState.pointerId) clearProviderDrag();
    }, true);

    function refreshUsage() {
      const rows = usageSummary();
      const available = getActiveProviders(config).length;
      const requests = rows.reduce(function (sum, item) { return sum + item.requests; }, 0);
      const failures = rows.reduce(function (sum, item) { return sum + item.failures; }, 0);
      usage.textContent = available + " active providers · " + requests + " requests today · " + failures + " failed requests. Counts are local to this browser and are not provider-wide account totals.";
    }

    function renderLanguages() {
      languages.innerHTML = "";
      LANGUAGE_OPTIONS.forEach(function (option) {
        const label = document.createElement("label");
        label.className = "ns-search-language";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = option[0];
        input.checked = config.searchLanguages.indexOf(option[0]) >= 0;
        input.addEventListener("change", function () {
          const next = config.searchLanguages.slice();
          if (input.checked && next.indexOf(option[0]) < 0) next.push(option[0]);
          if (!input.checked) {
            const index = next.indexOf(option[0]);
            if (index >= 0) next.splice(index, 1);
          }
          if (!next.length) next.push("en");
          commit({ searchLanguages: next }, "Search languages updated");
          renderLanguages();
        });
        label.append(input, document.createTextNode(option[1]));
        languages.appendChild(label);
      });
    }

    strategy.value = config.strategy;
    strategy.addEventListener("change", function () { commit({ strategy: strategy.value }, "Search behavior updated"); });
    region.value = config.region;
    region.addEventListener("change", function () { commit({ region: region.value }, "Search region saved"); });
    locationMode.value = config.locationMode;
    manualLocation.value = config.manualLocation;
    function syncLocationControls() {
      const manual = locationMode.value === "manual";
      manualLocation.disabled = !manual;
      manualLocation.placeholder = manual ? "City, region or postal code" : "Choose “Use a place I set” to edit";
      manualLocation.style.opacity = manual ? "1" : ".55";
    }
    locationMode.addEventListener("change", function () {
      commit({ locationMode: locationMode.value }, "Location preference updated");
      syncLocationControls();
    });
    manualLocation.addEventListener("change", function () { commit({ manualLocation: manualLocation.value.trim() }, "Saved manual location"); });
    manualLocation.addEventListener("keydown", function (event) {
      if (event.key === "Enter") { event.preventDefault(); manualLocation.blur(); }
    });
    radius.value = String(config.radiusKm);
    syncRangeFill(radius);
    radiusValue.textContent = config.radiusKm + " km";
    radius.addEventListener("input", function () {
      syncRangeFill(radius);
      radiusValue.textContent = radius.value + " km";
      commit({ radiusKm: Number(radius.value) });
    });
    timeout.value = String(Math.round(config.timeoutMs / 1000));
    syncRangeFill(timeout);
    timeoutValue.textContent = timeout.value + " sec";
    timeout.addEventListener("input", function () {
      syncRangeFill(timeout);
      timeoutValue.textContent = timeout.value + " sec";
      commit({ timeoutMs: Number(timeout.value) * 1000 });
    });
    resultLimit.value = String(config.resultLimit);
    resultLimit.addEventListener("change", function () {
      commit({ resultLimit: Number(resultLimit.value) || 10 }, "Result count updated");
      resultLimit.value = String(config.resultLimit);
    });
    safeSearch.checked = config.safeSearch;
    safeSearch.addEventListener("change", function () { commit({ safeSearch: safeSearch.checked }, "SafeSearch preference saved"); });
    cache.checked = config.cacheEnabled;
    cache.addEventListener("change", function () { commit({ cacheEnabled: cache.checked }, "Cache preference saved"); });

    renderProviders();
    renderLanguages();
    syncLocationControls();
    refreshUsage();
  }

  window.NovaSearchConfig = {
    get: getConfig,
    save: saveConfig,
    providers: PROVIDERS.map(function (provider) { return Object.assign({}, provider); }),
    getUsage: usageSummary,
    attachSettings: attachSettings
  };

  window.searchWebBatch = searchBatch;
  window.searchWeb = search;
  window.NovaClearWebSearchCache = (function (original) {
    return function () {
      SESSION_CACHE.clear();
      try { localStorage.removeItem(RESULT_CACHE_KEY); } catch (error) {}
      if (typeof original === "function") original();
    };
  })(window.NovaClearWebSearchCache);

  injectStyles();
  console.info("[Nova Search] Provider customization loaded.");
})();