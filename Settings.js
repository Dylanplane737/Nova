/* =========================================================
   NOVA SETTINGS — v2.1 "Glasshouse"
   ========================================================= */
(function () {
  "use strict";

  /* ---------- storage contract (unchanged) ---------- */
  const STORAGE = {
    theme: "novaTheme",
    accent: "novaAccent",
    darkMode: "novaDarkMode",
    background: "novaBackground",
    fontSize: "novaFontSize",
    audioPreview: "novaAudioPreview",
    animations: "novaAnimations",
    compact: "novaCompact",
    highContrast: "novaHighContrast",
    suggestions: "novaSuggestions",
    webResults: "novaWebResults",
    autoFocus: "novaAutoFocus",
    openLinksNewTab: "novaOpenLinksNewTab",
    saveHistory: "novaSaveHistory",
    restoreSearch: "novaRestoreSearch",
    smoothScroll: "novaSmoothScroll",
    showTabs: "novaShowTabs",
    smartUI: "novaSmartUI",
    dynamicAccent: "novaDynamicAccent",
    tactileFeedback: "novaTactileFeedback",
    wallpaperAccent: "novaWallpaperAccent",
    wallpaperLuminance: "novaWallpaperLuminance",
    wallpaperSignature: "novaWallpaperSignature",
    liteMode: "novaLiteMode",
    seasonalEnabled: "novaSeasonalEnabled",
    seasonalSnow: "novaSeasonalSnow",
    seasonalGreeting: "novaSeasonalGreeting",
    seasonalGreetingOnStartup: "novaSeasonalGreetingOnStartup",
    seasonalWinterStyle: "novaSeasonalWinterStyle"
  };

  const DEFAULTS = {
    theme: "classic",
    accent: "#0f75a8",
    background: "",
    fontSize: 16,
    audioPreview: false,
    animations: true,
    compact: false,
    highContrast: false,
    suggestions: true,
    webResults: true,
    autoFocus: true,
    openLinksNewTab: true,
    saveHistory: true,
    restoreSearch: true,
    smoothScroll: true,
    showTabs: true,
    smartUI: true,
    dynamicAccent: true,
    tactileFeedback: true,
    wallpaperAccent: "",
    wallpaperLuminance: null,
    wallpaperSignature: "",
    liteMode: false,
    seasonalEnabled: true,
    seasonalSnow: true,
    seasonalGreeting: true,
    seasonalGreetingOnStartup: true,
    seasonalWinterStyle: true
  };

  const THEMES = {
    classic: { name: "Classic Blue", bg: "#2596be", text: "#ffffff" },
    dark:    { name: "Midnight",     bg: "#071018", text: "#eaf6ff" },
    light:   { name: "Light",        bg: "#eaf4f8", text: "#10202a" },
    retro:   { name: "Retro",        bg: "#c0c0c0", text: "#000000" }
  };

  /* ---------- panel chrome palettes (drawer only, page themes untouched) ---------- */
  const PANEL = {
    classic: { bg:"#ffffff", surface:"#f4f7fb", hover:"#ebf2f9", text:"#122c40", sub:"#5f7688",
      border:"#e3eaf2", borderSoft:"#eef3f8", borderStrong:"#c9d7e3",
      shadow:"rgba(9,42,70,.30)", shadowSoft:"rgba(9,42,70,.12)",
      footer:"rgba(255,255,255,.86)", switchOff:"#c5d4e0", danger:"#c0392b" },
    dark: { bg:"#0b1520", surface:"#101f2f", hover:"#16293c", text:"#e8f2fb", sub:"#8aa2b5",
      border:"#1d3042", borderSoft:"#16283a", borderStrong:"#2c455c",
      shadow:"rgba(0,0,0,.60)", shadowSoft:"rgba(0,0,0,.35)",
      footer:"rgba(11,21,32,.86)", switchOff:"#24384b", danger:"#ff7b6f" },
    light: { bg:"#ffffff", surface:"#eff5f9", hover:"#e5eef5", text:"#122c40", sub:"#5f7688",
      border:"#e0e9f0", borderSoft:"#ecf2f7", borderStrong:"#c4d4e0",
      shadow:"rgba(9,42,70,.24)", shadowSoft:"rgba(9,42,70,.10)",
      footer:"rgba(255,255,255,.86)", switchOff:"#bfd0dd", danger:"#c0392b" },
    retro: { bg:"#c8c8c8", surface:"#d9d9d9", hover:"#bfbfbf", text:"#101010", sub:"#3d3d3d",
      border:"#7e7e7e", borderSoft:"#adadad", borderStrong:"#5a5a5a",
      shadow:"rgba(0,0,0,.45)", shadowSoft:"rgba(0,0,0,.20)",
      footer:"rgba(200,200,200,.92)", switchOff:"#9c9c9c", danger:"#8b0000" }
  };

  const ACCENT_PRESETS = ["#0f75a8", "#2d9cdb", "#1681b8", "#5a67d8", "#00857a", "#000080"];
  const THEME_ACCENTS  = { classic:"#0f75a8", dark:"#2d9cdb", light:"#1681b8", retro:"#000080" };

  /* ---------- icons (feather-style, stroke = currentColor) ---------- */
  const ICON_PATHS = {
    home: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
    tabs: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15"/><path d="M15 6v15"/>',
    wrench: '<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3z"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.3" y2="16.3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9.4 9.4 0 0 1 0 13.6"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
    eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON_PATHS[name] + '</svg>';
  }

  const I = {
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>'
  };
  Object.keys(ICON_PATHS).forEach(function (n) { I[n] = icon(n); });

  /* ---------- helpers ---------- */
  function bool(key, fallback) {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === "true";
  }

  function hexRgb(hex) {
    let h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)};
  }

  function luminance(rgb) {
    if (!rgb) return 0;
    return (0.2126*rgb.r+0.7152*rgb.g+0.0722*rgb.b)/255;
  }

  function readableOn(hex) {
    const rgb=hexRgb(hex);
    return !rgb ? "#ffffff" : (luminance(rgb)>=0.58 ? "#10202a" : "#ffffff");
  }

  function wallpaperSignature(data) {
    const str=String(data||"");
    return str ? str.length+":"+str.slice(0,48)+":"+str.slice(-48) : "";
  }

  function analyzeWallpaper(dataUrl) {
    return new Promise(function(resolve,reject){
      if(!dataUrl) return reject(new Error("No image"));
      const img=new Image();
      img.onload=function(){
        try{
          const canvas=document.createElement("canvas");
          const scale=Math.min(1,80/Math.max(img.naturalWidth||1,img.naturalHeight||1));
          canvas.width=Math.max(1,Math.round((img.naturalWidth||1)*scale));
          canvas.height=Math.max(1,Math.round((img.naturalHeight||1)*scale));
          const ctx=canvas.getContext("2d",{willReadFrequently:true});
          if(!ctx) return reject(new Error("Canvas unavailable"));
          ctx.drawImage(img,0,0,canvas.width,canvas.height);
          const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
          const buckets=new Map();
          let lumTotal=0,weightTotal=0;

          for(let p=0;p<pixels.length;p+=16){
            const a=pixels[p+3]/255;
            if(a<0.15) continue;
            const r=pixels[p],g=pixels[p+1],b=pixels[p+2];
            const max=Math.max(r,g,b),min=Math.min(r,g,b);
            const sat=max?(max-min)/max:0;
            const weight=a*(0.25+sat*0.75);
            const key=Math.floor(r/32)+","+Math.floor(g/32)+","+Math.floor(b/32);
            const old=buckets.get(key)||{w:0,r:0,g:0,b:0};
            old.w+=weight; old.r+=r*weight; old.g+=g*weight; old.b+=b*weight;
            buckets.set(key,old);
            lumTotal+=(0.2126*r+0.7152*g+0.0722*b)/255*a;
            weightTotal+=a;
          }

          let best=null;
          buckets.forEach(function(v){if(!best||v.w>best.w)best=v;});
          if(!best) best={w:1,r:15,g:117,b:168};

          let r=best.r/best.w,g=best.g/best.w,b=best.b/best.w;
          let accent="#"+[r,g,b].map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0");}).join("");
          if(luminance(hexRgb(accent))>0.82){
            r*=0.72;g*=0.72;b*=0.72;
            accent="#"+[r,g,b].map(function(v){return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0");}).join("");
          }
          resolve({accent:accent,luminance:weightTotal?lumTotal/weightTotal:0.2});
        }catch(err){reject(err);}
      };
      img.onerror=function(){reject(new Error("Image read failed"));};
      img.src=dataUrl;
    });
  }

  let wallpaperWork="";
  function updateWallpaperMeta(s) {
    if(!s.background) return;
    const sig=wallpaperSignature(s.background);
    if(!sig||s.wallpaperSignature===sig||wallpaperWork===sig)return;
    wallpaperWork=sig;
    analyzeWallpaper(s.background).then(function(meta){
      const latest=loadSettings();
      if(!latest.background||wallpaperSignature(latest.background)!==sig){wallpaperWork="";return;}
      latest.wallpaperAccent=meta.accent;
      latest.wallpaperLuminance=meta.luminance;
      latest.wallpaperSignature=sig;
      saveSettings(latest);
      wallpaperWork="";
      applySettings(latest);
    }).catch(function(){wallpaperWork="";});
  }

  function loadSettings() {
    let theme = localStorage.getItem(STORAGE.theme);
    if (!THEMES[theme]) {
      theme = localStorage.getItem(STORAGE.darkMode) === "true" ? "dark" : DEFAULTS.theme;
    }
    const parsedFont = parseInt(localStorage.getItem(STORAGE.fontSize) || String(DEFAULTS.fontSize), 10);
    return {
      theme: theme,
      accent: localStorage.getItem(STORAGE.accent) || DEFAULTS.accent,
      background: localStorage.getItem(STORAGE.background) || DEFAULTS.background,
      fontSize: Math.max(10, Math.min(48, Number.isFinite(parsedFont) ? parsedFont : 16)),
      audioPreview: bool(STORAGE.audioPreview, DEFAULTS.audioPreview),
      animations: bool(STORAGE.animations, DEFAULTS.animations),
      compact: bool(STORAGE.compact, DEFAULTS.compact),
      highContrast: bool(STORAGE.highContrast, DEFAULTS.highContrast),
      suggestions: bool(STORAGE.suggestions, DEFAULTS.suggestions),
      webResults: bool(STORAGE.webResults, DEFAULTS.webResults),
      autoFocus: bool(STORAGE.autoFocus, DEFAULTS.autoFocus),
      openLinksNewTab: bool(STORAGE.openLinksNewTab, DEFAULTS.openLinksNewTab),
      saveHistory: bool(STORAGE.saveHistory, DEFAULTS.saveHistory),
      restoreSearch: bool(STORAGE.restoreSearch, DEFAULTS.restoreSearch),
      smoothScroll: bool(STORAGE.smoothScroll, DEFAULTS.smoothScroll),
      showTabs: bool(STORAGE.showTabs, DEFAULTS.showTabs),
      smartUI: bool(STORAGE.smartUI, DEFAULTS.smartUI),
      dynamicAccent: bool(STORAGE.dynamicAccent, DEFAULTS.dynamicAccent),
      tactileFeedback: bool(STORAGE.tactileFeedback, DEFAULTS.tactileFeedback),
      wallpaperAccent: localStorage.getItem(STORAGE.wallpaperAccent) || "",
      wallpaperLuminance: Number.isFinite(Number(localStorage.getItem(STORAGE.wallpaperLuminance))) ? Number(localStorage.getItem(STORAGE.wallpaperLuminance)) : null,
      wallpaperSignature: localStorage.getItem(STORAGE.wallpaperSignature) || "",
      liteMode: bool(STORAGE.liteMode, DEFAULTS.liteMode),
      seasonalEnabled: bool(STORAGE.seasonalEnabled, DEFAULTS.seasonalEnabled),
      seasonalSnow: bool(STORAGE.seasonalSnow, DEFAULTS.seasonalSnow),
      seasonalGreeting: bool(STORAGE.seasonalGreeting, DEFAULTS.seasonalGreeting),
      seasonalGreetingOnStartup: bool(STORAGE.seasonalGreetingOnStartup, DEFAULTS.seasonalGreetingOnStartup),
      seasonalWinterStyle: bool(STORAGE.seasonalWinterStyle, DEFAULTS.seasonalWinterStyle)
    };
  }

  function saveSettings(s) {
    localStorage.setItem(STORAGE.theme, s.theme);
    localStorage.setItem(STORAGE.accent, s.accent);
    localStorage.setItem(STORAGE.fontSize, String(s.fontSize));
    localStorage.setItem(STORAGE.audioPreview, String(!!s.audioPreview));
    localStorage.setItem(STORAGE.animations, String(!!s.animations));
    localStorage.setItem(STORAGE.compact, String(!!s.compact));
    localStorage.setItem(STORAGE.highContrast, String(!!s.highContrast));
    localStorage.setItem(STORAGE.suggestions, String(!!s.suggestions));
    localStorage.setItem(STORAGE.webResults, String(!!s.webResults));
    localStorage.setItem(STORAGE.autoFocus, String(!!s.autoFocus));
    localStorage.setItem(STORAGE.openLinksNewTab, String(!!s.openLinksNewTab));
    localStorage.setItem(STORAGE.saveHistory, String(!!s.saveHistory));
    localStorage.setItem(STORAGE.restoreSearch, String(!!s.restoreSearch));
    localStorage.setItem(STORAGE.smoothScroll, String(!!s.smoothScroll));
    localStorage.setItem(STORAGE.showTabs, String(!!s.showTabs));
    localStorage.setItem(STORAGE.darkMode, String(s.theme === "dark"));
    localStorage.setItem(STORAGE.smartUI,String(!!s.smartUI));
    localStorage.setItem(STORAGE.dynamicAccent,String(!!s.dynamicAccent));
    localStorage.setItem(STORAGE.tactileFeedback,String(!!s.tactileFeedback));
    if(s.background)localStorage.setItem(STORAGE.background,s.background);else localStorage.removeItem(STORAGE.background);
    if(s.wallpaperAccent)localStorage.setItem(STORAGE.wallpaperAccent,s.wallpaperAccent);else localStorage.removeItem(STORAGE.wallpaperAccent);
    if(Number.isFinite(s.wallpaperLuminance))localStorage.setItem(STORAGE.wallpaperLuminance,String(s.wallpaperLuminance));else localStorage.removeItem(STORAGE.wallpaperLuminance);
    if(s.wallpaperSignature)localStorage.setItem(STORAGE.wallpaperSignature,s.wallpaperSignature);else localStorage.removeItem(STORAGE.wallpaperSignature);
    localStorage.setItem(STORAGE.liteMode, String(!!s.liteMode));
    localStorage.setItem(STORAGE.seasonalEnabled, String(!!s.seasonalEnabled));
    localStorage.setItem(STORAGE.seasonalSnow, String(!!s.seasonalSnow));
    localStorage.setItem(STORAGE.seasonalGreeting, String(!!s.seasonalGreeting));
    localStorage.setItem(STORAGE.seasonalGreetingOnStartup, String(!!s.seasonalGreetingOnStartup));
    localStorage.setItem(STORAGE.seasonalWinterStyle, String(!!s.seasonalWinterStyle));
  }

  /* ---------- injected design system ---------- */
  function installStyles() {
    if (document.getElementById("nova-settings-overrides")) return;

    const style = document.createElement("style");
    style.id = "nova-settings-overrides";
    style.textContent = `
/* ===== legacy page overrides (kept) ===== */
:root{--nova-accent:#0f75a8;--nova-accent-light:#a8d0e6;}
#novaNewTab{background:var(--nova-accent)!important;}
.nova-tab.active,.suggestions div:hover,.suggestions .highlighted{background:var(--nova-accent)!important;}
input#urlInput:focus{outline:none!important;box-shadow:0 0 0 3px var(--ns-focus-ring,rgba(15,117,168,.35)),0 0 18px var(--nova-accent-light,#a8d0e6)!important;transition:box-shadow .26s ease!important;}
input#urlInput{color:var(--nova-input-text,#122c40)!important;caret-color:var(--nova-accent)!important;}
input#urlInput::placeholder{color:var(--nova-input-text,#122c40)!important;opacity:.55;}
#novaNewTab{color:var(--nova-on-accent,#fff)!important;}
.nova-tactile-pulse{animation:novaTactilePulse .16s ease-out;}
@keyframes novaTactilePulse{0%{transform:scale(1)}45%{transform:scale(.975)}100%{transform:scale(1)}}
html.nova-no-motion .nova-tactile-pulse{animation:none!important;}
.ns-smart-disabled{opacity:.45;}
html.nova-no-motion *,html.nova-no-motion *::before,html.nova-no-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;}
html.nova-compact body{margin-top:16px!important;margin-bottom:16px!important;}
html.nova-compact #wikiSummary,html.nova-compact #relatedMedia{padding:12px!important;}
html.nova-compact .media-section img,html.nova-compact .media-section video{width:120px!important;height:84px!important;}
html.nova-high-contrast #wikiSummary,html.nova-high-contrast #relatedMedia,html.nova-high-contrast #dictionaryContainer,html.nova-high-contrast #timelineContainer{border:2px solid currentColor!important;}
html.nova-no-tabs #novaTabsBar{display:none!important;}

/* ===== settings drawer chrome ===== */
#novaSettingsBackdrop{
  position:fixed;inset:0;z-index:2147483000;
  background:rgba(6,20,34,.44);
  -webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
  opacity:0;pointer-events:none;transition:opacity .4s ease;
}
#novaSettingsBackdrop.show{opacity:1;pointer-events:auto;}

#novaSettingsPanel{
  position:fixed!important;top:12px!important;right:12px!important;bottom:12px!important;left:auto!important;
  height:auto!important;max-height:none!important;width:min(880px,calc(100vw - 24px))!important;
  margin:0!important;padding:0!important;
  border-radius:var(--ns-panel-radius,20px)!important;border:1px solid var(--ns-border,#e3eaf2)!important;
  background:var(--ns-bg,#fff)!important;color:var(--ns-text,#122c40)!important;
  box-shadow:0 24px 70px var(--ns-shadow,rgba(9,42,70,.3))!important;
  display:flex!important;flex-direction:column!important;overflow:hidden!important;
  transform:translateX(calc(100% + 48px));
  transition:transform .5s cubic-bezier(.22,1,.36,1);
  z-index:2147483001!important;opacity:1!important;visibility:visible!important;
  color-scheme:var(--ns-scheme,light);
  font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",sans-serif;
  -webkit-font-smoothing:antialiased;
}
#novaSettingsPanel.show{transform:translateX(0)!important;}

#novaSettingsContent{flex:1 1 auto;min-height:0;display:flex;padding:0!important;margin:0!important;background:transparent!important;}

#novaSettingsClose{
  position:absolute!important;top:14px!important;right:14px!important;
  width:34px!important;height:34px!important;min-width:0!important;padding:0!important;margin:0!important;
  border-radius:50%!important;border:1px solid var(--ns-border,#e3eaf2)!important;
  background:var(--ns-surface,#f4f7fb)!important;color:var(--ns-sub,#5f7688)!important;
  font-size:15px!important;line-height:1!important;cursor:pointer;
  display:grid!important;place-items:center!important;
  transition:color .2s ease,border-color .2s ease,transform .3s ease;
}
#novaSettingsClose:hover{color:var(--ns-text)!important;border-color:var(--ns-border-strong)!important;transform:scale(1.1);}

/* ===== layout ===== */
.nova-settings{flex:1;min-width:0;display:flex;flex-direction:column;font-size:14px;}
.nova-settings *,.nova-settings *::before,.nova-settings *::after{box-sizing:border-box;}
.nova-settings h2{margin:0;}
.nova-settings button{font-family:inherit;}

.ns-header{flex:none;display:flex;align-items:center;gap:12px;padding:18px 52px 14px 20px;border-bottom:1px solid var(--ns-border-soft);}
.ns-logo{width:38px;height:38px;flex:none;border-radius:12px;background:var(--nova-accent);color:var(--ns-on-accent);display:grid;place-items:center;box-shadow:0 6px 16px var(--ns-shadow-soft);}
.ns-logo svg{width:19px;height:19px;}
.ns-heading{min-width:0;}
.ns-heading h2{font-size:16.5px;font-weight:700;letter-spacing:-.01em;}
.ns-heading p{margin:1px 0 0;font-size:12px;color:var(--ns-sub);}
.ns-version{margin-left:auto;flex:none;font-size:10px;font-weight:700;letter-spacing:.08em;color:var(--ns-sub);border:1px solid var(--ns-border);background:var(--ns-surface);padding:3px 8px;border-radius:999px;}

.ns-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 20px 24px;scrollbar-width:thin;scrollbar-color:var(--ns-border-strong) transparent;}
.ns-body::-webkit-scrollbar{width:10px;}
.ns-body::-webkit-scrollbar-thumb{background:var(--ns-border-strong);border-radius:8px;border:3px solid var(--ns-bg);}
.ns-body::-webkit-scrollbar-track{background:transparent;}

@keyframes nsRise{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:none;}}
#novaSettingsPanel.show .ns-body > *{animation:nsRise .5s cubic-bezier(.22,1,.36,1) both;}
#novaSettingsPanel.show .ns-body > *:nth-child(2){animation-delay:.05s}
#novaSettingsPanel.show .ns-body > *:nth-child(3){animation-delay:.09s}
#novaSettingsPanel.show .ns-body > *:nth-child(4){animation-delay:.13s}
#novaSettingsPanel.show .ns-body > *:nth-child(5){animation-delay:.17s}
#novaSettingsPanel.show .ns-body > *:nth-child(6){animation-delay:.21s}
#novaSettingsPanel.show .ns-body > *:nth-child(7){animation-delay:.25s}
#novaSettingsPanel.show .ns-body > *:nth-child(8){animation-delay:.29s}
#novaSettingsPanel.show .ns-body > *:nth-child(9){animation-delay:.33s}
#novaSettingsPanel.show .ns-body > *:nth-child(10){animation-delay:.37s}
#novaSettingsPanel.show .ns-body > *:nth-child(11){animation-delay:.41s}
#novaSettingsPanel.show .ns-body > *:nth-child(12){animation-delay:.45s}
#novaSettingsPanel.show .ns-body > *:nth-child(13){animation-delay:.49s}
#novaSettingsPanel.show .ns-body > *:nth-child(14){animation-delay:.53s}

.ns-section-title{display:flex;align-items:center;gap:7px;margin:20px 2px 9px;font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--ns-sub);}
.nova-settings .ns-section-title:first-child{margin-top:12px;}
.ns-section-title svg{width:13px;height:13px;flex:none;}

/* ===== theme cards ===== */
.ns-themes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;}
.ns-theme-card{appearance:none;border:1px solid var(--ns-border);background:var(--ns-surface);border-radius:var(--ns-card-radius,14px);padding:7px 7px 8px;cursor:pointer;display:flex;flex-direction:column;gap:7px;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease;}
.ns-theme-card:hover{transform:translateY(-2px);box-shadow:0 8px 18px var(--ns-shadow-soft);}
.ns-theme-card.is-active{border-color:var(--nova-accent);box-shadow:0 0 0 2px var(--ns-focus-ring);}
.ns-theme-preview{position:relative;height:46px;border-radius:9px;background:var(--tc-bg);border:1px solid rgba(0,0,0,.15);display:flex;flex-direction:column;justify-content:center;gap:5px;padding:0 10px;overflow:hidden;}
.ns-theme-line{height:4px;border-radius:99px;background:var(--tc-fg);opacity:.9;width:85%;}
.ns-theme-line.short{width:55%;opacity:.45;}
.ns-theme-dot{position:absolute;top:7px;right:7px;width:9px;height:9px;border-radius:50%;background:var(--tc-accent);box-shadow:0 0 0 1.5px rgba(255,255,255,.35);}
.ns-theme-name{font-size:10.5px;font-weight:700;color:var(--ns-sub);text-align:center;letter-spacing:.02em;}
.ns-theme-card.is-active .ns-theme-name{color:var(--nova-accent);}

/* ===== cards / groups / rows ===== */
.ns-duo{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:9px;}
.ns-card{background:var(--ns-surface);border:1px solid var(--ns-border);border-radius:var(--ns-card-radius,14px);padding:12px 13px 13px;min-width:0;}
.ns-card-label{font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--ns-sub);}

.ns-group{background:var(--ns-surface);border:1px solid var(--ns-border);border-radius:var(--ns-card-radius,14px);overflow:hidden;}
.ns-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 14px;cursor:pointer;transition:background .16s ease;}
.ns-row:hover{background:var(--ns-hover);}
.ns-row + .ns-row{border-top:1px solid var(--ns-border-soft);}
.ns-row-text{display:flex;flex-direction:column;gap:1px;min-width:0;}
.ns-row-title{font-size:13.5px;font-weight:600;}
.ns-row-desc{font-size:11.5px;color:var(--ns-sub);line-height:1.35;}

/* ===== switch ===== */
.ns-switch{position:relative;flex:none;width:40px;height:22px;}
.ns-switch input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;}
.ns-switch i{position:absolute;inset:0;border-radius:999px;background:var(--ns-switch-off);transition:background .22s ease;pointer-events:none;}
.ns-switch i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .25s cubic-bezier(.22,1,.36,1);}
.ns-switch input:checked + i{background:var(--nova-accent);}
.ns-switch input:checked + i::after{transform:translateX(18px);}
.ns-switch input:focus-visible + i{box-shadow:0 0 0 3px var(--ns-focus-ring);}

/* ===== accent swatches ===== */
.ns-accents{display:flex;align-items:center;gap:7px;margin-top:11px;flex-wrap:wrap;}
.ns-swatch{position:relative;width:24px;height:24px;flex:none;border-radius:50%;border:none;padding:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);transition:transform .16s ease,box-shadow .16s ease;}
.ns-swatch:hover{transform:scale(1.14);}
.ns-swatch.is-active{box-shadow:0 0 0 2px var(--ns-bg),0 0 0 4px var(--nova-accent);}
.ns-swatch-custom{display:grid;place-items:center;background:var(--nova-accent);}
.ns-swatch-custom svg{width:11px;height:11px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));}
.ns-swatch-custom input{position:absolute;inset:0;opacity:0;cursor:pointer;}

/* ===== font slider ===== */
.ns-font-row{display:flex;align-items:center;gap:10px;margin-top:11px;}
.ns-font-aa{flex:none;width:34px;height:34px;border-radius:10px;background:var(--nova-accent);color:var(--ns-on-accent);display:grid;place-items:center;font-weight:700;transition:font-size .15s ease;}
.ns-slider{flex:1;display:flex;flex-direction:column;gap:7px;min-width:0;}
.ns-slider input[type="range"]{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:99px;background:linear-gradient(to right,var(--nova-accent) var(--fill,40%),var(--ns-border-strong) var(--fill,40%));outline:none;cursor:pointer;}
.ns-slider input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--nova-accent);box-shadow:0 1px 4px rgba(0,0,0,.3);transition:transform .15s ease;}
.ns-slider input[type="range"]::-webkit-slider-thumb:hover{transform:scale(1.15);}
.ns-slider input[type="range"]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid var(--nova-accent);box-shadow:0 1px 4px rgba(0,0,0,.3);}
.ns-slider-meta{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:var(--ns-sub);font-variant-numeric:tabular-nums;}
.ns-slider-meta b{color:var(--ns-text);font-weight:700;}

/* ===== background uploader ===== */
.ns-bg-drop{margin-top:9px;display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:var(--ns-card-radius,14px);border:1.5px dashed var(--ns-border-strong);background:var(--ns-surface);cursor:pointer;transition:border-color .2s ease,background .2s ease;}
.ns-bg-drop:hover{border-color:var(--nova-accent);background:var(--ns-hover);}
.ns-bg-icon{flex:none;width:34px;height:34px;border-radius:10px;background:var(--ns-hover);color:var(--nova-accent);display:grid;place-items:center;}
.ns-bg-icon svg{width:17px;height:17px;}
.ns-bg-texts{display:flex;flex-direction:column;min-width:0;}
.ns-bg-title{font-size:13px;font-weight:600;}
.ns-bg-sub{font-size:11.5px;color:var(--ns-sub);}
.ns-bg-active{margin-top:9px;display:flex;align-items:center;gap:12px;padding:10px;border-radius:var(--ns-card-radius,14px);border:1px solid var(--ns-border);background:var(--ns-surface);}
.ns-bg-active[hidden]{display:none!important;}
.ns-bg-active img{width:74px;height:46px;object-fit:cover;border-radius:9px;border:1px solid var(--ns-border-strong);flex:none;}
.ns-bg-active-info{display:flex;flex-direction:column;gap:7px;min-width:0;}

/* ===== buttons ===== */
.ns-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 14px;border-radius:10px;border:1px solid var(--ns-border);background:var(--ns-surface);color:var(--ns-text);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;transition:transform .16s ease,box-shadow .16s ease,background .16s ease,border-color .16s ease,color .16s ease;}
.ns-btn svg{width:14px;height:14px;flex:none;}
.ns-btn:hover{transform:translateY(-1px);box-shadow:0 4px 12px var(--ns-shadow-soft);border-color:var(--ns-border-strong);}
.ns-btn:active{transform:translateY(0);box-shadow:none;}
.ns-btn.primary{background:var(--nova-accent);border-color:transparent;color:var(--ns-on-accent);}
.ns-btn.primary:hover{box-shadow:0 6px 18px var(--ns-focus-ring);}
.ns-btn.quiet{background:transparent;border-color:transparent;color:var(--ns-sub);}
.ns-btn.quiet:hover{color:var(--ns-danger);background:var(--ns-hover);border-color:transparent;box-shadow:none;}
.ns-btn.block{width:100%;justify-content:flex-start;}

/* ===== data & privacy ===== */
.ns-note{margin:0 2px 10px;font-size:11.5px;color:var(--ns-sub);line-height:1.45;}
.ns-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.ns-storage{margin-top:12px;padding:12px 14px;border-radius:var(--ns-card-radius,14px);background:var(--ns-surface);border:1px solid var(--ns-border);}
.ns-storage-bar{height:5px;border-radius:99px;background:var(--ns-border);overflow:hidden;}
.ns-storage-bar i{display:block;height:100%;width:0%;border-radius:99px;background:var(--nova-accent);transition:width .5s cubic-bezier(.22,1,.36,1);}
.ns-storage-text{margin-top:7px;font-size:11.5px;color:var(--ns-sub);font-variant-numeric:tabular-nums;}

/* ===== footer + toast ===== */
.ns-footer{flex:none;display:flex;align-items:center;gap:10px;padding:13px 20px calc(13px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--ns-border);background:var(--ns-footer);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}
.ns-status{position:absolute;right:18px;bottom:78px;max-width:75%;padding:9px 15px;border-radius:999px;background:var(--ns-text);color:var(--ns-bg);font-size:12.5px;font-weight:600;box-shadow:0 10px 30px var(--ns-shadow);opacity:0;transform:translateY(8px) scale(.96);pointer-events:none;transition:opacity .3s ease,transform .3s cubic-bezier(.22,1,.36,1);z-index:5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ns-status.visible{opacity:1;transform:none;}

.nova-settings :focus-visible,#novaSettingsClose:focus-visible{outline:2px solid var(--nova-accent);outline-offset:2px;}
html.nova-high-contrast .ns-group,html.nova-high-contrast .ns-card{border-width:1.5px;}

@media (max-width:520px){
  #novaSettingsPanel{top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;border-radius:0!important;border:none!important;transform:translateX(100%);}
}
@media (prefers-reduced-motion:reduce){
  #novaSettingsPanel,#novaSettingsBackdrop,.ns-status{transition:none!important;}
  #novaSettingsPanel.show .ns-body > *{animation:none!important;}
}

/* ===== Nova 27 settings navigation ===== */
#novaSettingsPanel{width:min(880px,calc(100vw - 24px))!important;}
.ns-settings-layout{display:flex;flex:1 1 auto;min-height:0;overflow:hidden;border-top:1px solid var(--ns-border-soft);}
.ns-settings-nav{display:flex;flex:0 0 184px;flex-direction:column;gap:4px;width:184px;min-height:0;overflow-y:auto;padding:14px 10px;border-right:1px solid var(--ns-border);background:var(--ns-surface);scrollbar-width:thin;}
.ns-nav-heading{margin:2px 9px 8px;color:var(--ns-sub);font-size:9px;font-weight:800;letter-spacing:.15em;text-transform:uppercase;}
.ns-nav-tabs{display:contents;}
.ns-nav-button{display:flex;align-items:center;gap:10px;width:100%;min-height:39px;margin:0;padding:8px 10px;border:1px solid transparent!important;border-radius:9px!important;background:transparent!important;color:var(--ns-sub)!important;box-shadow:none!important;text-align:left;font:600 12px/1.2 ui-sans-serif,system-ui,sans-serif!important;cursor:pointer;transition:background .16s ease,color .16s ease,border-color .16s ease;}
.ns-nav-button svg{width:16px;height:16px;flex:none;opacity:.82;}
.ns-nav-button:hover{background:var(--ns-hover)!important;color:var(--ns-text)!important;transform:none!important;}
.ns-nav-button[aria-selected=true]{border-color:color-mix(in srgb,var(--nova-accent) 20%,transparent)!important;background:color-mix(in srgb,var(--nova-accent) 11%,var(--ns-bg))!important;color:var(--nova-accent)!important;font-weight:750!important;}
.ns-nav-button[aria-selected=true] svg{opacity:1;}
.ns-body{flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 26px;scrollbar-width:thin;scrollbar-color:var(--ns-border-strong) transparent;}
.ns-settings-page{display:none;max-width:680px;margin:0 auto;}
.ns-settings-page.active{display:block;animation:nsPageIn .18s ease-out both;}
.ns-page-title{margin:0 0 5px;color:var(--ns-text);font-size:21px;font-weight:760;letter-spacing:-.035em;line-height:1.2;}
.ns-page-description{margin:0 0 20px;color:var(--ns-sub);font-size:12px;line-height:1.5;}
.ns-page-empty{padding:14px 15px;border:1px dashed var(--ns-border-strong);border-radius:12px;color:var(--ns-sub);font-size:12px;line-height:1.5;}
.ns-settings-page .ns-section-title:first-child{margin-top:8px;}
@keyframes nsPageIn{from{opacity:.5;transform:translateY(4px)}to{opacity:1;transform:none}}
@media(max-width:680px){
  #novaSettingsPanel{top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;border-radius:0!important;border:0!important;transform:translateX(100%);}
  .ns-settings-layout{flex-direction:column;}
  .ns-settings-nav{display:flex;flex:0 0 auto;flex-direction:row;gap:5px;width:100%;max-height:62px;overflow-x:auto;overflow-y:hidden;padding:8px 10px;border-right:0;border-bottom:1px solid var(--ns-border);scrollbar-width:none;}
  .ns-settings-nav::-webkit-scrollbar{display:none;}
  .ns-nav-heading{display:none;}
  .ns-nav-button{flex:0 0 auto;width:auto;min-height:38px;gap:7px;padding:7px 9px;font-size:11px!important;white-space:nowrap;}
  .ns-nav-button svg{width:14px;height:14px;}
  .ns-body{padding:14px 15px 22px;}
  .ns-themes{grid-template-columns:repeat(4,minmax(0,1fr));}
  .ns-duo{grid-template-columns:1fr;}
}
@media(prefers-reduced-motion:reduce){.ns-settings-page.active{animation:none!important;}}
`;
    document.head.appendChild(style);
  }

  function installLiteModeStyles() {
    if (document.getElementById("nova-lite-mode-styles")) return;
    const style = document.createElement("style");
    style.id = "nova-lite-mode-styles";
    style.textContent = [
      "html.nova-lite-mode *,html.nova-lite-mode *::before,html.nova-lite-mode *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;text-shadow:none!important}",
      "html.nova-lite-mode body{background-attachment:scroll!important}",
      "html.nova-lite-mode #novaSettingsBackdrop{background:rgba(6,20,34,.76)!important}",
      "html.nova-lite-mode .ns-footer{background:var(--ns-bg,#fff)!important}",
      "html.nova-lite-mode #novaOfflineOverlay{background:rgba(3,15,26,.96)!important}",
      "html.nova-lite-mode .nova-offline-card{background:#092638!important}",
      "html.nova-lite-mode .nova-connection-overlay{background:rgba(3,15,26,.96)!important}"
    ].join(" ");
    document.head.appendChild(style);
  }

  /* ---------- tactile feedback ---------- */
  function tactileSound(kind){
    try{
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return;
      const ctx=window.__novaAudio||(window.__novaAudio=new C());
      if(ctx.state==="suspended"&&ctx.resume)ctx.resume().catch(function(){});
      const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
      o.type="sine";
      o.frequency.setValueAtTime(kind==="focus"?560:300,now);
      o.frequency.exponentialRampToValueAtTime(kind==="focus"?700:240,now+.07);
      g.gain.setValueAtTime(.0001,now);
      g.gain.exponentialRampToValueAtTime(kind==="focus"?.018:.012,now+.01);
      g.gain.exponentialRampToValueAtTime(.0001,now+.085);
      o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+.09);
    }catch(err){}
  }

  function tactile(element,kind){
    const cfg=loadSettings();
    if(!cfg.tactileFeedback||!element||element.disabled)return;
    if(cfg.animations){
      element.classList.remove("nova-tactile-pulse");void element.offsetWidth;
      element.classList.add("nova-tactile-pulse");
      setTimeout(function(){element.classList.remove("nova-tactile-pulse");},190);
    }
    if(navigator.vibrate&&kind!=="focus"){try{navigator.vibrate(6);}catch(err){}}
    tactileSound(kind);
  }

  function installTactile(){
    if(window.__novaTactileReady)return;
    document.addEventListener("pointerdown",function(event){
      const t=event.target;
      const el=t&&t.closest?t.closest("button,.ns-row,.ns-swatch,.ns-bg-drop,.nova-tab"):null;
      if(el&&!el.disabled)tactile(el,"tap");
    },true);
    document.addEventListener("focusin",function(event){
      const el=event.target;
      if(el&&el.id==="urlInput"){
        const cfg=loadSettings();
        if(cfg.tactileFeedback){
          tactileSound("focus");
          if(navigator.vibrate){try{navigator.vibrate(4);}catch(err){}}
        }
      }
    },true);
    window.__novaTactileReady=true;
  }

  /* ---------- apply settings ---------- */
  function applySettings(s) {
    installStyles();
    installLiteModeStyles();

    const theme = THEMES[s.theme] || THEMES.classic;
    const pal = PANEL[s.theme] || PANEL.classic;
    const rs = document.documentElement.style;
    const activeAccent=(s.smartUI&&s.dynamicAccent&&s.wallpaperAccent)?s.wallpaperAccent:s.accent;
    const activePageText=(s.smartUI&&s.background&&Number.isFinite(s.wallpaperLuminance))
      ?(s.wallpaperLuminance>=0.56?"#10202a":"#ffffff")
      :(s.smartUI?readableOn(theme.bg):theme.text);
    installTactile();

    rs.setProperty("--nova-accent",activeAccent);
    rs.setProperty("--nova-accent-light",activeAccent+"66");
    rs.setProperty("--nova-on-accent",readableOn(activeAccent));
    rs.setProperty("--nova-page-text",activePageText);
    rs.setProperty("--nova-input-text","#122c40");
    rs.setProperty("--ns-on-accent",readableOn(activeAccent));
    rs.setProperty("--ns-focus-ring",activeAccent+"55");
    rs.setProperty("--ns-scheme", s.theme === "dark" ? "dark" : "light");
    rs.setProperty("--ns-panel-radius", s.theme === "retro" ? "6px" : "20px");
    rs.setProperty("--ns-card-radius", s.theme === "retro" ? "6px" : "14px");

    rs.setProperty("--ns-bg", pal.bg);
    rs.setProperty("--ns-surface", pal.surface);
    rs.setProperty("--ns-hover", pal.hover);
    rs.setProperty("--ns-text", pal.text);
    rs.setProperty("--ns-sub", pal.sub);
    rs.setProperty("--ns-border", pal.border);
    rs.setProperty("--ns-border-soft", pal.borderSoft);
    rs.setProperty("--ns-border-strong", pal.borderStrong);
    rs.setProperty("--ns-shadow", pal.shadow);
    rs.setProperty("--ns-shadow-soft", pal.shadowSoft);
    rs.setProperty("--ns-footer", pal.footer);
    rs.setProperty("--ns-switch-off", pal.switchOff);
    rs.setProperty("--ns-danger", pal.danger);

    document.documentElement.style.fontSize = s.fontSize + "px";
    document.body.style.backgroundColor = theme.bg;
    document.body.style.color = activePageText;

    if (s.background) {
      document.body.style.backgroundImage = 'url("' + s.background.replace(/"/g, "%22") + '")';
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundPosition = "center";
      document.body.style.backgroundAttachment = "fixed";
    } else {
      document.body.style.backgroundImage = "";
      document.body.style.backgroundSize = "";
      document.body.style.backgroundPosition = "";
      document.body.style.backgroundAttachment = "";
    }

    document.documentElement.classList.toggle("nova-no-motion", !s.animations);
    document.documentElement.classList.toggle("nova-lite-mode", !!s.liteMode);
    document.documentElement.classList.toggle("nova-compact", !!s.compact);
    document.documentElement.classList.toggle("nova-high-contrast", !!s.highContrast);
    document.documentElement.classList.toggle("nova-no-tabs", !s.showTabs);
    document.documentElement.classList.toggle("nova-custom-background", !!s.background);
    document.body.style.scrollBehavior = s.smoothScroll ? "smooth" : "auto";

    const tabs = document.getElementById("novaTabsBar");
    if (tabs) tabs.style.display = s.showTabs ? "" : "none";
    document.documentElement.classList.toggle("nova-smart-ui",!!s.smartUI);
    if(s.background)updateWallpaperMeta(s);
    if (window.NovaAdvancedAppearance && typeof window.NovaAdvancedAppearance.apply === "function") {
      window.NovaAdvancedAppearance.apply(s);
    }
  }

  /* ---------- data helpers (unchanged) ---------- */
  function clearHistory() { localStorage.removeItem("nova_history"); }

  function clearSuggestionCache() {
    Object.keys(localStorage).filter(function (k) { return k.indexOf("wiki_suggest_") === 0; })
      .forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(sessionStorage).filter(function (k) { return k.indexOf("wiki_suggest_") === 0; })
      .forEach(function (k) { sessionStorage.removeItem(k); });
    localStorage.removeItem("novaWebResultCacheV1");
    if (window.NovaClearWebSearchCache && typeof window.NovaClearWebSearchCache === "function") {
      window.NovaClearWebSearchCache();
    }
  }

  function storageSize() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || "";
      total += key.length + (localStorage.getItem(key) || "").length;
    }
    return total;
  }

  function prettyBytes(n) {
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / (1024 * 1024)).toFixed(2) + " MB";
  }

  function exportBackup() {
    let advancedAppearance = null;
    let advancedAppearanceProfiles = [];
    try { advancedAppearance = JSON.parse(localStorage.getItem("novaAdvancedAppearanceV1") || "null"); } catch (err) {}
    try { advancedAppearanceProfiles = JSON.parse(localStorage.getItem("novaAdvancedAppearanceProfilesV1") || "[]"); } catch (err) {}
    const data = {
      novaBackupVersion: 6,
      exportedAt: new Date().toISOString(),
      settings: loadSettings(),
      searchConfig: window.NovaSearchConfig && typeof window.NovaSearchConfig.get === "function" ? window.NovaSearchConfig.get() : null,
      history: JSON.parse(localStorage.getItem("nova_history") || "[]"),
      advancedAppearance: advancedAppearance,
      advancedAppearanceProfiles: Array.isArray(advancedAppearanceProfiles) ? advancedAppearanceProfiles : []
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nova-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function importBackup(file, notify) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const data = JSON.parse(String(reader.result || ""));
        const incoming = data.settings || data;
        if (data.searchConfig && window.NovaSearchConfig && typeof window.NovaSearchConfig.save === "function") {
          window.NovaSearchConfig.save(data.searchConfig);
        }

        if (incoming.theme && THEMES[incoming.theme]) localStorage.setItem(STORAGE.theme, incoming.theme);
        if (incoming.accent) localStorage.setItem(STORAGE.accent, incoming.accent);
        if (typeof incoming.background === "string") localStorage.setItem(STORAGE.background, incoming.background);
        if (Number.isFinite(Number(incoming.fontSize))) localStorage.setItem(STORAGE.fontSize, String(incoming.fontSize));
        if(incoming.wallpaperAccent)localStorage.setItem(STORAGE.wallpaperAccent,incoming.wallpaperAccent);
        if(Number.isFinite(Number(incoming.wallpaperLuminance)))localStorage.setItem(STORAGE.wallpaperLuminance,String(incoming.wallpaperLuminance));
        if(incoming.wallpaperSignature)localStorage.setItem(STORAGE.wallpaperSignature,incoming.wallpaperSignature);

        ["audioPreview","animations","compact","highContrast","suggestions","webResults",
         "autoFocus","openLinksNewTab","saveHistory","restoreSearch","smoothScroll","showTabs",
         "smartUI","dynamicAccent","tactileFeedback","liteMode",
          "seasonalEnabled","seasonalSnow","seasonalGreeting","seasonalGreetingOnStartup","seasonalWinterStyle"
        ].forEach(function (key) {
          if (typeof incoming[key] === "boolean") localStorage.setItem(STORAGE[key], String(incoming[key]));
        });

        if (Array.isArray(data.history)) localStorage.setItem("nova_history", JSON.stringify(data.history));
        if (data.advancedAppearance && typeof data.advancedAppearance === "object" && !Array.isArray(data.advancedAppearance)) {
          localStorage.setItem("novaAdvancedAppearanceV1", JSON.stringify(data.advancedAppearance));
        }
        if (Array.isArray(data.advancedAppearanceProfiles)) {
          localStorage.setItem("novaAdvancedAppearanceProfilesV1", JSON.stringify(data.advancedAppearanceProfiles.slice(0, 20)));
        }

        notify("Backup imported — reloading…");
        setTimeout(function () { location.reload(); }, 800);
      } catch (err) {
        notify("Invalid Nova backup.");
      }
    };
    reader.readAsText(file);
  }

  function resetEverything(notify) {
    if (!confirm("Reset Nova settings, history, and local preferences?")) return;
    localStorage.clear();
    sessionStorage.clear();
    notify("Everything cleared — reloading…");
    setTimeout(function () { location.reload(); }, 800);
  }

  /* ---------- render ---------- */
  function rowHTML(id, title, desc) {
    return '<label class="ns-row">' +
      '<span class="ns-row-text"><span class="ns-row-title">' + title + '</span>' +
      (desc ? '<span class="ns-row-desc">' + desc + '</span>' : '') +
      '</span><span class="ns-switch"><input type="checkbox" id="' + id + '"><i></i></span></label>';
  }

  function themeCardHTML(key) {
    const t = THEMES[key];
    return '<button type="button" class="ns-theme-card" data-theme="' + key + '" ' +
      'style="--tc-bg:' + t.bg + ';--tc-fg:' + t.text + ';--tc-accent:' + THEME_ACCENTS[key] + '">' +
      '<span class="ns-theme-preview"><span class="ns-theme-dot"></span><span class="ns-theme-line"></span><span class="ns-theme-line short"></span></span>' +
      '<span class="ns-theme-name">' + t.name + '</span></button>';
  }

  function renderSettings(container) {
    if (!container) return;

    const s = loadSettings();

    container.innerHTML = `
<div class="nova-settings">
  <header class="ns-header">
    <span class="ns-logo">${I.spark}</span>
    <span class="ns-heading">
      <h2>Nova Settings</h2>
      <p>Made by Dylan.H&nbsp;:3</p>
    </span>
    <span class="ns-version">V3</span>
  </header>

  <div class="ns-body">
    <div class="ns-section-title">${I.sliders} Appearance</div>
    <div class="ns-themes">${["classic","dark","light","retro"].map(themeCardHTML).join("")}</div>

    <div class="ns-duo">
      <div class="ns-card">
        <div class="ns-card-label">Accent</div>
        <div class="ns-accents" id="ns-accents"></div>
      </div>
      <div class="ns-card">
        <div class="ns-card-label">Font size</div>
        <div class="ns-font-row">
          <span class="ns-font-aa" id="ns-font-aa">Aa</span>
          <span class="ns-slider">
            <input type="range" id="ns-font" min="10" max="48" step="1">
            <span class="ns-slider-meta"><span>10</span><b id="ns-font-val"></b><span>48</span></span>
          </span>
        </div>
      </div>
    </div>

    <label class="ns-bg-drop" id="ns-bg-drop">
      <input type="file" id="ns-bg-file" accept="image/*" hidden>
      <span class="ns-bg-icon">${I.image}</span>
      <span class="ns-bg-texts">
        <span class="ns-bg-title" id="ns-bg-title">Add a background image</span>
        <span class="ns-bg-sub">Stored locally — never uploaded</span>
      </span>
    </label>

    <div class="ns-bg-active" id="ns-bg-active" hidden>
      <img id="ns-bg-img" alt="Current background">
      <span class="ns-bg-active-info">
        <span class="ns-row-title">Custom background</span>
        <span><button type="button" class="ns-btn" id="ns-clear-bg">${I.trash} Remove</button></span>
      </span>
    </div>

    <div class="ns-section-title">${I.spark} Advanced customization</div>
    <div class="ns-group" style="padding:12px 14px">
      <p class="ns-note">For users who want more control over Nova's colors, shapes, and visual effects.</p>
      <button type="button" class="ns-btn block" id="ns-advanced-appearance">${I.sliders} Open Advanced Appearance</button>
    </div>

    <div class="ns-group" style="margin-top:9px">
      ${rowHTML("ns-compact", "Compact mode", "Tighter spacing and smaller media")}
      ${rowHTML("ns-motion", "Animations & effects", "Transitions across the interface")}
      ${rowHTML("ns-contrast", "High contrast", "Bolder borders for readability")}
      ${rowHTML("ns-lite-mode", "Nova Lite Mode", "Remove blur and heavy visual effects for faster performance")}
    </div>

    <div class="ns-section-title">${I.search} Search &amp; behavior</div>
    <div class="ns-group">
      ${rowHTML("ns-suggestions", "Search suggestions", "Wikipedia suggestions while you type")}
      ${rowHTML("ns-web-results", "Web search results", "Show matching links from the web")}
      ${rowHTML("ns-autofocus", "Focus search on startup", "Cursor ready in the search box")}
      ${rowHTML("ns-newtab", "Open sites in a new tab", "Keep Nova running in this tab")}
      ${rowHTML("ns-lastsearch", "Remember last search", "Restore your previous query")}
      ${rowHTML("ns-history", "Save search history", "Keep a local list of searches")}
      ${rowHTML("ns-smooth", "Smooth scrolling", "Animated page scrolling")}
      ${rowHTML("ns-tabs", "Show tab bar", "Display the Nova tab strip")}
    </div>

    <div class="ns-section-title">❄ Seasonal</div>
    <div class="ns-group" id="ns-seasonal-group">
      ${rowHTML("ns-seasonal-enabled", "Seasonal features", "Master switch for seasonal effects")}
      ${rowHTML("ns-seasonal-snow", "Falling snow", "Snow falls on the home screen until you submit a search")}
      ${rowHTML("ns-seasonal-greeting", "Holiday greeting", "Show the Merry Christmas / Happy Holidays message")}
      ${rowHTML("ns-seasonal-startup", "Greeting on startup", "Show the greeting the first time Nova opens this season")}
      ${rowHTML("ns-seasonal-winter-style", "Winter styling", "Add subtle winter details across the interface")}
      <div class="ns-actions" style="padding:10px 12px 12px">
        <button type="button" class="ns-btn block" id="ns-seasonal-preview">Show holiday greeting again</button>
      </div>
    </div>

    <div class="ns-section-title">${I.shield} Troubleshooting</div>
    <div class="ns-group" style="padding:12px 14px">
      <p class="ns-note">Check the browser connection signal and the search services Nova relies on. The test uses a generic query, not your current search.</p>
      <button type="button" class="ns-btn primary block" id="ns-connection-test">Run Connection Test</button>
    </div>

    <div class="ns-section-title">${I.shield} Data &amp; privacy</div>
    <p class="ns-note">Preferences and history are stored on this device. Your search terms are sent to enabled search providers, and location is shared with map services only when a nearby search needs it.</p>
    <div class="ns-actions">
      <button type="button" class="ns-btn block" id="ns-clear-history">${I.trash} Clear history</button>
      <button type="button" class="ns-btn block" id="ns-clear-cache">${I.eraser} Clear cache</button>
      <button type="button" class="ns-btn block" id="ns-backup">${I.download} Export backup</button>
      <button type="button" class="ns-btn block" id="ns-import-btn">${I.upload} Import backup</button>
      <input type="file" id="ns-import" accept="application/json,.json" hidden>
    </div>
    <div class="ns-storage">
      <div class="ns-storage-bar"><i id="ns-storage-fill"></i></div>
      <div class="ns-storage-text" id="ns-storage"></div>
    </div>

    <div class="ns-section-title">${I.volume} Audio</div>
    <div class="ns-group">
      ${rowHTML("ns-audio", "Audio previews", "Play samples directly from results")}
    </div>
    <div style="height:6px"></div>
  </div>

  <footer class="ns-footer">
    <button type="button" class="ns-btn primary" id="ns-save">${I.check} Save settings</button>
    <button type="button" class="ns-btn quiet" id="ns-reset">${I.undo} Reset</button>
  </footer>

  <span class="ns-status" id="ns-status" role="status" aria-live="polite"></span>
</div>`;

    const q = function (sel) { return container.querySelector(sel); };
    const qa = function (sel) { return container.querySelectorAll(sel); };

    (function addAdaptiveControls(){
      if(q("#ns-smart-ui"))return;
      const body=q(".ns-body"),anchor=q("#ns-bg-active");
      if(!body||!anchor)return;
      const section=document.createElement("div");
      section.className="ns-section-title";
      section.innerHTML=I.spark+" Smart UI";
      const group=document.createElement("div");
      group.className="ns-group";
      group.innerHTML=
        rowHTML("ns-smart-ui","Smart UI","Automatically adapt text and theme colors")+
        rowHTML("ns-dynamic-accent","Wallpaper accent","Match the accent to the uploaded background")+
        rowHTML("ns-tactile","Tactile feedback","Glow, subtle sound, and touch feedback");
      anchor.insertAdjacentElement("afterend",section);
      section.insertAdjacentElement("afterend",group);
    })();

    const font = q("#ns-font");
    const status = q("#ns-status");
    const storage = q("#ns-storage");
    const bgFile = q("#ns-bg-file");
    const bgTitle = q("#ns-bg-title");
    const bgActive = q("#ns-bg-active");
    const bgImg = q("#ns-bg-img");
    const clearBg = q("#ns-clear-bg");
    const save = q("#ns-save");
    const reset = q("#ns-reset");

    /* --- toast --- */
    let statusTimer = null;
    function msg(text) {
      status.textContent = text;
      status.classList.add("visible");
      if (statusTimer) clearTimeout(statusTimer);
      statusTimer = setTimeout(function () { status.classList.remove("visible"); }, 1800);
    }

    if (window.NovaSearchConfig && typeof window.NovaSearchConfig.attachSettings === "function") {
      window.NovaSearchConfig.attachSettings(container, msg);
    }

    /* --- accent swatches --- */
    const accentsWrap = q("#ns-accents");
    accentsWrap.innerHTML =
      ACCENT_PRESETS.map(function (c) {
        return '<button type="button" class="ns-swatch" data-color="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>';
      }).join("") +
      '<label class="ns-swatch ns-swatch-custom" title="Custom color">' +
      '<input type="color" id="ns-accent" value="' + s.accent + '">' + I.plus + '</label>';

    const accentInput = q("#ns-accent");

    function refreshAccentsUI() {
      const lower = String(s.accent).toLowerCase();
      let presetHit = false;
      qa(".ns-swatch[data-color]").forEach(function (sw) {
        const hit = sw.dataset.color.toLowerCase() === lower;
        if (hit) presetHit = true;
        sw.classList.toggle("is-active", hit);
      });
      const custom = q(".ns-swatch-custom");
      if (custom) {
        custom.classList.toggle("is-active", !presetHit);
        custom.style.background = s.accent;
        custom.style.color = readableOn(s.accent);
        if (accentInput && accentInput.value.toLowerCase() !== lower) accentInput.value = s.accent;
      }
    }
    refreshAccentsUI();

    /* --- font slider --- */
    function syncFont() {
      const v = s.fontSize;
      font.style.setProperty("--fill", ((v - 10) / 38 * 100) + "%");
      q("#ns-font-val").textContent = v + "px";
      q("#ns-font-aa").style.fontSize = Math.min(26, v) + "px";
    }
    font.value = s.fontSize;
    syncFont();

    /* --- theme cards --- */
    qa(".ns-theme-card").forEach(function (card) {
      card.classList.toggle("is-active", card.dataset.theme === s.theme);
      card.addEventListener("click", function () {
        s.theme = card.dataset.theme;
        s.accent = THEME_ACCENTS[s.theme] || s.accent;
        qa(".ns-theme-card").forEach(function (c) { c.classList.toggle("is-active", c === card); });
        refreshAccentsUI();
        applySettings(s);
        saveSettings(s);
        msg((THEMES[s.theme] || THEMES.classic).name + " applied");
      });
    });

    /* --- swatch + custom picker --- */
    qa(".ns-swatch[data-color]").forEach(function (sw) {
      sw.addEventListener("click", function () {
        s.accent = sw.dataset.color;
        refreshAccentsUI();
        applySettings(s);
        saveSettings(s);
      });
    });
    accentInput.addEventListener("input", function () {
      s.accent = accentInput.value;
      refreshAccentsUI();
      applySettings(s);
      saveSettings(s);
    });

    /* --- font --- */
    font.addEventListener("input", function () {
      s.fontSize = Math.max(10, Math.min(48, parseInt(font.value, 10) || 16));
      font.value = s.fontSize;
      syncFont();
      applySettings(s);
      saveSettings(s);
    });

    /* --- toggles --- */
    function toggle(id, key, after) {
      const el = q(id);
      if (!el) return;
      el.checked = !!s[key];
      el.addEventListener("change", function () {
        s[key] = el.checked;
        saveSettings(s);
        if (after) after();
      });
    }
    toggle("#ns-compact", "compact", function () { applySettings(s); });
    toggle("#ns-motion", "animations", function () { applySettings(s); });
    toggle("#ns-contrast", "highContrast", function () { applySettings(s); });
    toggle("#ns-lite-mode", "liteMode", function () { applySettings(s); });
    toggle("#ns-suggestions", "suggestions");
    toggle("#ns-web-results", "webResults", function () {
      const box = document.getElementById("webSearchContainer");
      if (box && !s.webResults) box.classList.remove("visible");
    });
    toggle("#ns-autofocus", "autoFocus");
    toggle("#ns-newtab", "openLinksNewTab");
    toggle("#ns-lastsearch", "restoreSearch");
    toggle("#ns-history", "saveHistory");
    toggle("#ns-smooth", "smoothScroll", function () { applySettings(s); });
    toggle("#ns-tabs", "showTabs", function () { applySettings(s); });
    toggle("#ns-audio", "audioPreview");

    function syncSeasonalControls() {
      const master = q("#ns-seasonal-enabled");
      const masterOn = !!(master && master.checked);
      const greeting = q("#ns-seasonal-greeting");
      const controls = [
        ["#ns-seasonal-snow", !masterOn],
        ["#ns-seasonal-greeting", !masterOn],
        ["#ns-seasonal-startup", !masterOn || !(greeting && greeting.checked)],
        ["#ns-seasonal-winter-style", !masterOn]
      ];
      controls.forEach(function (entry) {
        const el = q(entry[0]);
        if (!el) return;
        el.disabled = entry[1];
        const row = el.closest(".ns-row");
        if (row) row.classList.toggle("ns-smart-disabled", el.disabled);
      });
      const preview = q("#ns-seasonal-preview");
      if (preview) preview.disabled = !masterOn || !(greeting && greeting.checked);
    }

    function refreshSeasonal() {
      syncSeasonalControls();
      if (window.NovaSeasonal && typeof window.NovaSeasonal.refresh === "function") {
        window.NovaSeasonal.refresh();
      }
    }

    toggle("#ns-seasonal-enabled", "seasonalEnabled", refreshSeasonal);
    toggle("#ns-seasonal-snow", "seasonalSnow", refreshSeasonal);
    toggle("#ns-seasonal-greeting", "seasonalGreeting", refreshSeasonal);
    toggle("#ns-seasonal-startup", "seasonalGreetingOnStartup", refreshSeasonal);
    toggle("#ns-seasonal-winter-style", "seasonalWinterStyle", refreshSeasonal);
    syncSeasonalControls();

    function syncAdaptiveControls(){
      const smart=q("#ns-smart-ui"),dynamic=q("#ns-dynamic-accent"),tact=q("#ns-tactile");
      if(smart)smart.checked=!!s.smartUI;
      if(dynamic){
        dynamic.checked=!!s.dynamicAccent;
        dynamic.disabled=!s.smartUI||!s.background;
        const row=dynamic.closest(".ns-row");
        if(row)row.classList.toggle("ns-smart-disabled",dynamic.disabled);
      }
      if(tact)tact.checked=!!s.tactileFeedback;
    }
    toggle("#ns-smart-ui","smartUI",function(){syncAdaptiveControls();applySettings(s);saveSettings(s);});
    toggle("#ns-dynamic-accent","dynamicAccent",function(){applySettings(s);saveSettings(s);});
    toggle("#ns-tactile","tactileFeedback",function(){saveSettings(s);});
    syncAdaptiveControls();

    /* --- background --- */
    function syncBg() {
      if (s.background) {
        bgActive.hidden = false;
        bgImg.src = s.background;
        bgTitle.textContent = "Replace background image";
      } else {
        bgActive.hidden = true;
        bgImg.removeAttribute("src");
        bgTitle.textContent = "Add a background image";
      }
    }
    syncBg();

    // Analyze each uploaded wallpaper once; stale results cannot overwrite a newer selection.
    bgFile.addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async function () {
        const data = String(reader.result || "");
        const signature = wallpaperSignature(data);
        s.background = data;
        s.wallpaperAccent = "";
        s.wallpaperLuminance = null;
        s.wallpaperSignature = signature;

        try {
          const meta = await analyzeWallpaper(data);
          if (s.background !== data) return;
          s.wallpaperAccent = meta.accent;
          s.wallpaperLuminance = meta.luminance;
        } catch (error) {
          // Keep the wallpaper even if color analysis fails; use the selected accent.
          console.warn("Nova wallpaper color analysis failed:", error);
        }

        if (s.background !== data) return;
        applySettings(s);
        saveSettings(s);
        syncBg();
        syncAdaptiveControls();
        msg("Background updated");
      };
      reader.readAsDataURL(file);
    });

    clearBg.addEventListener("click", function () {
      s.background = "";
      s.dynamicAccent = false;
      s.wallpaperAccent = "";
      s.wallpaperLuminance = null;
      s.wallpaperSignature = "";
      applySettings(s);
      saveSettings(s);
      syncBg();
      syncAdaptiveControls();
      msg("Background removed — wallpaper accent turned off");
    });

    /* --- storage meter --- */
    function updateStorage() {
      let historyCount = 0;
      try { historyCount = JSON.parse(localStorage.getItem("nova_history") || "[]").length; } catch (err) {}
      const total = storageSize();
      storage.textContent = prettyBytes(total) + " of local storage used · " +
        historyCount + (historyCount === 1 ? " history entry" : " history entries");
      const fill = q("#ns-storage-fill");
      if (fill) fill.style.width = Math.max(2, Math.min(100, (total / (5 * 1024 * 1024)) * 100)).toFixed(1) + "%";
    }

    applySettings(s);
    updateStorage();

    const seasonalPreviewButton = q("#ns-seasonal-preview");
    if (seasonalPreviewButton) {
      seasonalPreviewButton.addEventListener("click", function () {
        if (window.NovaSeasonal && typeof window.NovaSeasonal.showGreeting === "function") {
          window.NovaSeasonal.showGreeting();
        } else {
          msg("Seasonal features did not load. Reload Nova and try again.");
        }
      });
    }

    /* --- actions --- */
    const connectionTestButton = q("#ns-connection-test");
    if (connectionTestButton) {
      connectionTestButton.addEventListener("click", function () {
        if (window.NovaConnectionTest && typeof window.NovaConnectionTest.open === "function") {
          window.NovaConnectionTest.open();
        } else {
          msg("Connection Test did not load. Reload Nova and try again.");
        }
      });
    }
    const advancedAppearanceButton = q("#ns-advanced-appearance");
    if (advancedAppearanceButton) {
      advancedAppearanceButton.addEventListener("click", function () {
        if (window.NovaAdvancedAppearance && typeof window.NovaAdvancedAppearance.open === "function") {
          window.NovaAdvancedAppearance.open();
        } else {
          msg("Advanced Appearance did not load. Reload Nova and try again.");
        }
      });
    }
    q("#ns-clear-history").addEventListener("click", function () {
      clearHistory(); updateStorage(); msg("History cleared");
    });
    q("#ns-clear-cache").addEventListener("click", function () {
      clearSuggestionCache(); updateStorage(); msg("Search and suggestion caches cleared");
    });
    q("#ns-backup").addEventListener("click", function () {
      exportBackup(); msg("Backup exported");
    });
    q("#ns-import-btn").addEventListener("click", function () {
      q("#ns-import").click();
    });
    q("#ns-import").addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      if (file) importBackup(file, msg);
    });
    save.addEventListener("click", function () {
      saveSettings(s); updateStorage(); msg("Saved ✓");
    });
    reset.addEventListener("click", function () { resetEverything(msg); });

    /* --- Nova 27 category navigation --- */
    function buildSettingsNavigation() {
      const body = q(".ns-body");
      if (!body || body.dataset.novaNavigationBuilt === "true") return;
      const definitions = [
        { id:"general", label:"General", icon:I.home, description:"Everyday browsing preferences and startup behavior." },
        { id:"appearance", label:"Appearance", icon:I.image, description:"Themes, colors, backgrounds, typography and interface effects." },
        { id:"search", label:"Search", icon:I.search, description:"Search behavior, providers, language preferences and result settings." },
        { id:"tabs", label:"Tabs", icon:I.tabs, description:"Tab strip visibility and tab organization preferences." },
        { id:"maps", label:"Maps", icon:I.map, description:"Location preferences for nearby searches and map experiences." },
        { id:"privacy", label:"Privacy & Data", icon:I.shield, description:"Local history, stored data, backups and privacy information." },
        { id:"audio", label:"Audio", icon:I.volume, description:"Sound and audio preview preferences." },
        { id:"seasonal", label:"Seasonal", icon:I.spark, description:"Seasonal decorations, greetings and effects." },
        { id:"advanced", label:"Advanced", icon:I.wrench, description:"Power-user customization and troubleshooting tools." }
      ];
      const originalNodes = Array.from(body.children);
      originalNodes.forEach(function (node) { node.remove(); });
      const nav = document.createElement("nav");
      nav.className = "ns-settings-nav";
      nav.setAttribute("aria-label", "Settings navigation");
      const navHeading = document.createElement("div");
      navHeading.className = "ns-nav-heading";
      navHeading.textContent = "Preferences";
      const tabList = document.createElement("div");
      tabList.className = "ns-nav-tabs";
      tabList.setAttribute("role", "tablist");
      tabList.setAttribute("aria-label", "Settings categories");
      tabList.setAttribute("aria-orientation", "vertical");
      nav.append(navHeading, tabList);
      const pages = new Map(), navButtons = new Map();
      definitions.forEach(function (definition, index) {
        const page = document.createElement("section");
        page.className = "ns-settings-page" + (index === 0 ? " active" : "");
        page.id = "ns-settings-page-" + definition.id;
        page.dataset.settingsPage = definition.id;
        page.setAttribute("role", "tabpanel");
        page.setAttribute("aria-labelledby", "ns-settings-tab-" + definition.id);
        page.setAttribute("aria-hidden", String(index !== 0));
        const title = document.createElement("h3");
        title.className = "ns-page-title";
        title.textContent = definition.label;
        const description = document.createElement("p");
        description.className = "ns-page-description";
        description.textContent = definition.description;
        page.append(title, description);
        pages.set(definition.id, page);
        body.appendChild(page);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ns-nav-button";
        button.id = "ns-settings-tab-" + definition.id;
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", page.id);
        button.setAttribute("aria-selected", String(index === 0));
        button.tabIndex = index === 0 ? 0 : -1;
        button.innerHTML = definition.icon + "<span>" + definition.label + "</span>";
        button.addEventListener("click", function () { activateSettingsPage(definition.id); });
        navButtons.set(definition.id, button);
        tabList.appendChild(button);
      });
      function activateSettingsPage(id) {
        definitions.forEach(function (definition) {
          const active = definition.id === id;
          const page = pages.get(definition.id), button = navButtons.get(definition.id);
          page.classList.toggle("active", active);
          page.setAttribute("aria-hidden", String(!active));
          button.setAttribute("aria-selected", String(active));
          button.tabIndex = active ? 0 : -1;
        });
        const activeButton = navButtons.get(id);
        if (activeButton && activeButton.scrollIntoView && window.matchMedia && window.matchMedia("(max-width: 680px)").matches) {
          activeButton.scrollIntoView({ block:"nearest", inline:"nearest" });
        }
        body.scrollTop = 0;
      }
      tabList.addEventListener("keydown", function (event) {
        if (["ArrowDown","ArrowUp","ArrowRight","ArrowLeft","Home","End"].indexOf(event.key) < 0) return;
        event.preventDefault();
        const current = definitions.findIndex(function (definition) { return navButtons.get(definition.id) === document.activeElement; });
        if (current < 0) return;
        let next = current;
        if (event.key === "Home") next = 0;
        else if (event.key === "End") next = definitions.length - 1;
        else if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (current + 1) % definitions.length;
        else next = (current - 1 + definitions.length) % definitions.length;
        const target = navButtons.get(definitions[next].id);
        target.focus();
        target.click();
      });
      const layout = document.createElement("div");
      layout.className = "ns-settings-layout";
      body.parentNode.insertBefore(layout, body);
      layout.append(nav, body);
      body.dataset.novaNavigationBuilt = "true";
      function pageFor(id) { return pages.get(id); }
      function appendNodes(id, nodes) { nodes.forEach(function (node) { pageFor(id).appendChild(node); }); }
      function sectionHeading(label) {
        const heading = document.createElement("div");
        heading.className = "ns-section-title";
        heading.textContent = label;
        return heading;
      }
      function groupFromRows(id, label, rows) {
        if (!rows.length) return;
        const group = document.createElement("div");
        group.className = "ns-group";
        rows.forEach(function (row) { group.appendChild(row); });
        pageFor(id).append(sectionHeading(label), group);
      }
      function distributeSearchExtension(wrapper) {
        let destination = "search", pending = [];
        function flush() { if (pending.length) appendNodes(destination, pending); pending = []; }
        Array.from(wrapper.children).forEach(function (node) {
          if (node.classList && node.classList.contains("ns-section-title")) {
            flush();
            const title = node.textContent.toLowerCase();
            destination = title.indexOf("location") >= 0 ? "maps"
              : title.indexOf("advanced") >= 0 ? "advanced" : "search";
          }
          pending.push(node);
        });
        flush();
        wrapper.remove();
      }
      function distributeSearchBehavior(nodes) {
        const rowGroup = nodes.find(function (node) { return node.classList && node.classList.contains("ns-group"); });
        const extension = nodes.find(function (node) { return node.id === "ns-search-customization"; });
        if (rowGroup) {
          const routes = {
            "ns-autofocus":"general", "ns-newtab":"general", "ns-lastsearch":"general", "ns-smooth":"general",
            "ns-suggestions":"search", "ns-web-results":"search", "ns-tabs":"tabs", "ns-history":"privacy"
          };
          const rowsByPage = { general:[], search:[], tabs:[], privacy:[] };
          Array.from(rowGroup.querySelectorAll(".ns-row")).forEach(function (row) {
            const control = row.querySelector("input");
            const destination = control && routes[control.id] ? routes[control.id] : "search";
            rowsByPage[destination].push(row);
          });
          groupFromRows("general", "Startup & browsing", rowsByPage.general);
          groupFromRows("search", "Search behavior", rowsByPage.search);
          groupFromRows("tabs", "Tab bar", rowsByPage.tabs);
          groupFromRows("privacy", "History", rowsByPage.privacy);
          rowGroup.remove();
        }
        nodes.forEach(function (node) {
          if (node === rowGroup || node === extension) return;
          if (node.classList && node.classList.contains("ns-section-title")) return;
          pageFor("search").appendChild(node);
        });
        if (extension) distributeSearchExtension(extension);
      }
      function moveAdvancedCustomization(nodes) {
        const heading = nodes.find(function (node) { return node.classList && node.classList.contains("ns-section-title"); });
        const groups = nodes.filter(function (node) { return node.classList && node.classList.contains("ns-group"); });
        if (heading) pageFor("advanced").appendChild(heading);
        if (groups[0]) pageFor("advanced").appendChild(groups[0]);
        if (groups[1]) pageFor("appearance").append(sectionHeading("Interface effects"), groups[1]);
        nodes.forEach(function (node) {
          if (node === heading || groups.indexOf(node) >= 0) return;
          pageFor("advanced").appendChild(node);
        });
      }
      const blocks = [];
      let currentBlock = null;
      originalNodes.forEach(function (node) {
        if (node.classList && node.classList.contains("ns-section-title")) {
          currentBlock = { title: node.textContent.trim().toLowerCase(), nodes:[node] };
          blocks.push(currentBlock);
        } else if (currentBlock) currentBlock.nodes.push(node);
        else pageFor("general").appendChild(node);
      });
      blocks.forEach(function (block) {
        const title = block.title;
        if (title === "search & behavior") distributeSearchBehavior(block.nodes.slice(1));
        else if (title === "advanced customization") moveAdvancedCustomization(block.nodes);
        else if (title === "appearance" || title === "smart ui") appendNodes("appearance", block.nodes);
        else if (title.indexOf("seasonal") >= 0) appendNodes("seasonal", block.nodes);
        else if (title.indexOf("troubleshooting") >= 0) appendNodes("advanced", block.nodes);
        else if (title.indexOf("data & privacy") >= 0) appendNodes("privacy", block.nodes);
        else if (title === "audio") appendNodes("audio", block.nodes);
        else appendNodes("general", block.nodes);
      });
      if (!pageFor("maps").querySelector(".ns-section-title")) {
        const note = document.createElement("p");
        note.className = "ns-page-empty";
        note.textContent = "Map preferences will appear here as Nova's Maps settings are added.";
        pageFor("maps").appendChild(note);
      }
      if (!pageFor("tabs").querySelector(".ns-group")) {
        const note = document.createElement("p");
        note.className = "ns-page-empty";
        note.textContent = "Tab organization preferences will appear here as more tab controls are added.";
        pageFor("tabs").appendChild(note);
      }
      if (!pageFor("general").querySelector(".ns-group")) {
        const note = document.createElement("p");
        note.className = "ns-page-empty";
        note.textContent = "General browsing preferences will appear here.";
        pageFor("general").appendChild(note);
      }
    }
    buildSettingsNavigation();
  }

  /* ---------- open / close ---------- */
  function ensureBackdrop() {
    let bd = document.getElementById("novaSettingsBackdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "novaSettingsBackdrop";
      bd.addEventListener("click", closeNovaSettings);
      document.body.appendChild(bd);
    }
    return bd;
  }

  function openNovaSettings() {
    const panel = document.getElementById("novaSettingsPanel");
    const content = document.getElementById("novaSettingsContent");
    if (!panel || !content) return;
    ensureBackdrop().classList.add("show");
    panel.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
    renderSettings(content);
  }

  function closeNovaSettings() {
    const panel = document.getElementById("novaSettingsPanel");
    if (!panel) return;
    panel.classList.remove("show");
    panel.setAttribute("aria-hidden", "true");
    const bd = document.getElementById("novaSettingsBackdrop");
    if (bd) bd.classList.remove("show");
  }

  /* ---------- exports ---------- */
  window.NovaSettings = {
    loadSettings: loadSettings,
    applySettings: applySettings,
    saveSettings: saveSettings
  };
  window.renderNovaSettings = renderSettings;
  window.openNovaSettings = openNovaSettings;
  window.closeNovaSettings = closeNovaSettings;

  const closeBtn = document.getElementById("novaSettingsClose");
  if (closeBtn) closeBtn.addEventListener("click", closeNovaSettings);

  document.addEventListener("keydown", function (event) {
    const panel = document.getElementById("novaSettingsPanel");
    if (event.key === "Escape" && panel && panel.classList.contains("show")) {
      closeNovaSettings();
      return;
    }
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      openNovaSettings();
    }
  });

  ensureBackdrop();
  applySettings(loadSettings());
})();
