/* Nova 26.5 — Winter / Seasonal Features */
(function () {
  "use strict";

  const STYLE_ID = "nova-seasonal-styles";
  const GREETING_SEEN_KEY = "novaSeasonalGreetingSeen26_5";
  const FLAKE_COUNT = 24;
  let snowLayer = null;
  let snowStoppedBySearch = false;
  let greetingOverlay = null;

  function readFlag(key, fallback) {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? fallback : stored === "true";
    } catch (error) {
      return fallback;
    }
  }

  function getPrefs() {
    return {
      enabled: readFlag("novaSeasonalEnabled", true),
      snow: readFlag("novaSeasonalSnow", true),
      greeting: readFlag("novaSeasonalGreeting", true),
      greetingOnStartup: readFlag("novaSeasonalGreetingOnStartup", true),
      winterStyle: readFlag("novaSeasonalWinterStyle", true),
      animations: readFlag("novaAnimations", true),
      liteMode: readFlag("novaLiteMode", false)
    };
  }

  function installStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#novaSnowLayer{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:1000;contain:strict}",
      ".nova-snowflake{position:absolute;top:-12vh;left:var(--snow-left);display:block;color:rgba(255,255,255,.86);font-family:system-ui,sans-serif;font-size:var(--snow-size);line-height:1;text-shadow:0 1px 5px rgba(80,150,190,.35);opacity:var(--snow-opacity);animation:novaSnowfall var(--snow-duration) linear var(--snow-delay) infinite;will-change:transform}",
      "@keyframes novaSnowfall{0%{transform:translate3d(0,-12vh,0) rotate(0deg)}100%{transform:translate3d(var(--snow-drift),115vh,0) rotate(360deg)}}",
      "body.nova-winter-style #urlInput{border:1px solid rgba(211,240,255,.82);box-shadow:0 0 0 2px rgba(210,240,255,.10)}",
      "body.nova-winter-style #Novalogopng{filter:drop-shadow(0 3px 10px rgba(220,245,255,.34))}",
      "body.nova-winter-style #webSearchContainer,body.nova-winter-style #resultContainer,body.nova-winter-style #timelineContainer{outline:1px solid rgba(224,245,255,.25)}",
      ".nova-search-source-note{margin:0 0 12px;padding:9px 11px;border:1px solid rgba(190,225,240,.35);border-radius:9px;background:rgba(5,35,55,.28);font-size:12px;line-height:1.5;color:inherit}",
      ".nova-search-source-note[data-cache-state='saved']{border-color:rgba(255,205,120,.55);background:rgba(90,55,8,.20)}",
      ".nova-holiday-overlay{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;background:rgba(3,16,29,.70);color:#102a3a;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
      ".nova-holiday-card{position:relative;width:min(440px,100%);box-sizing:border-box;padding:30px 25px 24px;border:1px solid rgba(255,255,255,.86);border-radius:22px;background:linear-gradient(155deg,#fff 0%,#edf8ff 58%,#e5f2fb 100%);text-align:center;box-shadow:0 22px 65px rgba(0,0,0,.35);overflow:hidden}",
      ".nova-holiday-card:before{content:'❄  ✦  ❄';display:block;margin:0 0 15px;color:#4a9bc3;font-size:22px;letter-spacing:9px}",
      ".nova-holiday-title{margin:0;color:#155475;font-size:clamp(27px,6vw,36px);line-height:1.12;font-weight:800}",
      ".nova-holiday-message{margin:12px 0 22px;color:#456579;font-size:15px;line-height:1.6}",
      ".nova-holiday-button{min-height:42px;padding:10px 22px;border:0;border-radius:999px;background:#176f98;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}",
      ".nova-holiday-button:hover{background:#105b7d}",
      ".nova-holiday-button:focus-visible{outline:3px solid #4baad2;outline-offset:3px}",
      "@media(prefers-reduced-motion:reduce){.nova-snowflake{animation:none!important;display:none!important}}",
      "html.nova-lite-mode #novaSnowLayer{display:none!important}",
      "@media(max-width:520px){.nova-holiday-card{padding:25px 19px 20px;border-radius:17px}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function stopSnow() {
    snowStoppedBySearch = true;
    if (snowLayer) {
      snowLayer.remove();
      snowLayer = null;
    }
  }

  function removeSnow() {
    if (!snowLayer) return;
    snowLayer.remove();
    snowLayer = null;
  }

  function makeSnow() {
    if (snowLayer || snowStoppedBySearch) return;
    snowLayer = document.createElement("div");
    snowLayer.id = "novaSnowLayer";
    snowLayer.setAttribute("aria-hidden", "true");

    for (let i = 0; i < FLAKE_COUNT; i++) {
      const flake = document.createElement("span");
      flake.className = "nova-snowflake";
      flake.textContent = i % 5 === 0 ? "✦" : "❄";
      flake.style.setProperty("--snow-left", (Math.random() * 100).toFixed(2) + "%");
      flake.style.setProperty("--snow-size", (8 + Math.random() * 10).toFixed(1) + "px");
      flake.style.setProperty("--snow-opacity", (0.28 + Math.random() * 0.56).toFixed(2));
      flake.style.setProperty("--snow-duration", (11 + Math.random() * 13).toFixed(1) + "s");
      flake.style.setProperty("--snow-delay", (-Math.random() * 22).toFixed(1) + "s");
      flake.style.setProperty("--snow-drift", ((Math.random() - 0.5) * 90).toFixed(1) + "px");
      snowLayer.appendChild(flake);
    }

    document.body.appendChild(snowLayer);
  }

  function closeGreeting() {
    if (!greetingOverlay) return;
    greetingOverlay.remove();
    greetingOverlay = null;
  }

  function showGreeting() {
    const prefs = getPrefs();
    if (!prefs.enabled || !prefs.greeting) return false;
    if (greetingOverlay) return true;

    installStyles();
    const overlay = document.createElement("div");
    overlay.className = "nova-holiday-overlay";
    overlay.setAttribute("role", "presentation");
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) closeGreeting();
    });

    const card = document.createElement("section");
    card.className = "nova-holiday-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "novaHolidayTitle");

    const title = document.createElement("h2");
    title.className = "nova-holiday-title";
    title.id = "novaHolidayTitle";
    title.textContent = "Merry Christmas!";

    const message = document.createElement("p");
    message.className = "nova-holiday-message";
    message.textContent = "Happy Holidays from Nova. Wishing you a peaceful, snowy, and happy winter season.";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "nova-holiday-button";
    button.textContent = "Let's go";
    button.addEventListener("click", closeGreeting);

    card.append(title, message, button);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    greetingOverlay = overlay;

    try { localStorage.setItem(GREETING_SEEN_KEY, "true"); } catch (error) {}
    button.focus();
    return true;
  }

  function refresh() {
    installStyles();
    const prefs = getPrefs();
    document.body.classList.toggle(
      "nova-winter-style",
      !!(prefs.enabled && prefs.winterStyle)
    );

    const reduceMotion = !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    const canAnimate = prefs.enabled && prefs.snow && prefs.animations &&
      !prefs.liteMode && !reduceMotion && !snowStoppedBySearch;

    if (canAnimate) makeSnow();
    else removeSnow();

    if (!prefs.enabled || !prefs.greeting) closeGreeting();
  }

  function showStartupGreetingIfNeeded() {
    const prefs = getPrefs();
    if (!prefs.enabled || !prefs.greeting || !prefs.greetingOnStartup) return;
    try {
      if (localStorage.getItem(GREETING_SEEN_KEY) === "true") return;
    } catch (error) {}
    window.setTimeout(showGreeting, 350);
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && greetingOverlay) closeGreeting();
  });

  window.NovaSeasonal = {
    refresh: refresh,
    stopSnow: stopSnow,
    showGreeting: showGreeting
  };

  refresh();
  showStartupGreetingIfNeeded();
})();