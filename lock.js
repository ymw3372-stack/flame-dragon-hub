/*
 * FLAME DRAGON HUB — site curtain.
 *
 * Included by every page. When SITE_LOCKED is true the page is covered by a
 * full-screen panel (dragon mark, one short line, one note pinned to the bottom
 * of the screen) and the site is closed for every visitor. The panel keeps a
 * language picker so visitors can read the notice in their own language; the
 * choice is stored in the same flameDragonLanguage key the site's own dock uses.
 *
 * The curtain is built while <head> is still parsing, not on DOMContentLoaded:
 * waiting for the DOM let the page paint first and the curtain looked like it
 * jumped over the content.
 *
 * To open the site again for everyone, change SITE_LOCKED to false.
 * unlock.html only reopens the site in the browser that entered the passcode.
 */
(function () {
  "use strict";

  var BUILD = "lock-2026-12-08-r3";
  var SITE_LOCKED = true;
  var UNLOCK_KEY = "flameDragonSiteUnlocked";
  var LANG_KEY = "flameDragonLanguage";
  var CURTAIN_ID = "fdh-site-curtain";
  var LOGO = "/assets/logo.png";

  var LANGS = {
    en: {
      label: "🇬🇧 English", lang: "SITE LANGUAGE", dir: "ltr",
      main: "The program is not available",
      sub: "Maybe it will be available in the future."
    },
    ar: {
      label: "🇸🇦 العربية", lang: "لغة الموقع", dir: "rtl",
      main: "البرنامج غير متاح",
      sub: "ربما سيكون متاح في المستقبل"
    },
    de: {
      label: "🇩🇪 Deutsch", lang: "WEBSITE-SPRACHE", dir: "ltr",
      main: "Das Programm ist nicht verfügbar",
      sub: "Vielleicht ist es in Zukunft verfügbar."
    },
    ru: {
      label: "🇷🇺 Русский", lang: "ЯЗЫК САЙТА", dir: "ltr",
      main: "Программа недоступна",
      sub: "Возможно, она станет доступна в будущем."
    },
    hi: {
      label: "🇮🇳 हिन्दी", lang: "साइट की भाषा", dir: "ltr",
      main: "प्रोग्राम उपलब्ध नहीं है",
      sub: "शायद यह भविष्य में उपलब्ध होगा।"
    },
    es: {
      label: "🇪🇸 Español", lang: "IDIOMA DEL SITIO", dir: "ltr",
      main: "El programa no está disponible",
      sub: "Quizá esté disponible en el futuro."
    },
    tr: {
      label: "🇹🇷 Türkçe", lang: "SİTE DİLİ", dir: "ltr",
      main: "Program kullanılamıyor",
      sub: "Belki gelecekte kullanılabilir olacak."
    }
  };

  var LANG_ORDER = ["en", "ar", "de", "ru", "hi", "es", "tr"];
  var DEFAULT_LANG = "ar";

  var STYLE = [
    "#fdh-curtain-hide{visibility:hidden!important}",
    "#" + CURTAIN_ID + "{position:fixed;inset:0;z-index:2147483000;display:flex;",
    "align-items:center;justify-content:center;padding:32px 22px;overflow:hidden;",
    "background:radial-gradient(circle at 50% 44%,rgba(255,77,90,.15),transparent 58%),",
    "radial-gradient(circle at 50% 108%,rgba(124,58,237,.12),transparent 62%),#0b070c;",
    "font-family:'Segoe UI',Tahoma,'Noto Kufi Arabic',Arial,sans-serif;",
    "-webkit-user-select:none;user-select:none;overscroll-behavior:contain}",
    "#" + CURTAIN_ID + " *{box-sizing:border-box;margin:0;padding:0}",
    "#" + CURTAIN_ID + " .fdh-curtain-inner{position:relative;display:flex;flex-direction:column;",
    "align-items:center;text-align:center;max-width:420px}",
    "#" + CURTAIN_ID + " .fdh-curtain-halo{position:absolute;top:clamp(60px,14vmin,110px);",
    "width:clamp(190px,44vmin,320px);height:clamp(190px,44vmin,320px);border-radius:50%;",
    "background:radial-gradient(circle,rgba(255,60,80,.22),transparent 68%);",
    "filter:blur(18px);animation:fdh-curtain-breathe 7s ease-in-out infinite;pointer-events:none}",
    "#" + CURTAIN_ID + " .fdh-curtain-mark{position:relative;width:clamp(170px,40vmin,290px);",
    "height:auto;display:block;filter:drop-shadow(0 0 30px rgba(255,60,80,.42));",
    "animation:fdh-curtain-breathe 7s ease-in-out infinite}",
    "#" + CURTAIN_ID + " .fdh-curtain-title{position:relative;margin-top:clamp(26px,4vmin,36px);",
    "font-size:clamp(19px,2.8vmin,23px);font-weight:300;line-height:1.85;letter-spacing:.3px;",
    "color:rgba(255,246,247,.8);text-align:center;max-width:26ch}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang{position:relative;display:flex;align-items:center;",
    "gap:9px;margin-top:clamp(24px,4vmin,32px);padding:7px 13px;border-radius:12px;",
    "border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.045);",
    "transition:border-color .18s ease}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang:focus-within{border-color:rgba(255,77,90,.5)}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang-label{font-size:11px;font-weight:700;letter-spacing:1px;",
    "color:rgba(255,246,247,.5);white-space:nowrap}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang select{background:transparent;border:0;outline:0;",
    "color:rgba(255,246,247,.85);font:600 12.5px 'Segoe UI',Tahoma,Arial,sans-serif;",
    "cursor:pointer;padding:2px 4px;max-width:16ch}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang select option{color:#17111d;background:#fff}",
    "#" + CURTAIN_ID + " .fdh-curtain-note{position:absolute;left:0;right:0;",
    "bottom:clamp(26px,6vh,52px);padding:0 22px;font-size:14px;font-weight:300;",
    "line-height:1.8;letter-spacing:.2px;color:rgba(255,246,247,.5);text-align:center}",
    "@keyframes fdh-curtain-breathe{0%,100%{opacity:.72}50%{opacity:1}}",
    "@media (prefers-reduced-motion:reduce){#" + CURTAIN_ID + " *{animation:none!important}}"
  ].join("");

  function isUnlocked() {
    try {
      return localStorage.getItem(UNLOCK_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function shouldLock() {
    if (!SITE_LOCKED || isUnlocked()) return false;
    return !/\/unlock\.html$/i.test(location.pathname);
  }

  function pickLang() {
    var stored = "";
    try {
      stored = localStorage.getItem(LANG_KEY) || "";
    } catch (error) {
      // Storage blocked: fall through to the browser language.
    }
    if (LANGS[stored]) return stored;
    var fromBrowser = (navigator.language || "").slice(0, 2).toLowerCase();
    return LANGS[fromBrowser] ? fromBrowser : DEFAULT_LANG;
  }

  function buildCurtain() {
    var style = document.createElement("style");
    style.id = "fdh-curtain-style";
    style.textContent = STYLE;
    (document.head || document.documentElement).appendChild(style);

    var curtain = document.createElement("div");
    curtain.id = CURTAIN_ID;
    curtain.setAttribute("role", "alertdialog");
    curtain.setAttribute("aria-modal", "true");

    var inner = document.createElement("div");
    inner.className = "fdh-curtain-inner";

    var halo = document.createElement("div");
    halo.className = "fdh-curtain-halo";

    var mark = document.createElement("img");
    mark.className = "fdh-curtain-mark";
    mark.src = LOGO;
    mark.alt = "FLAME DRAGON HUB";
    mark.draggable = false;

    var title = document.createElement("p");
    title.className = "fdh-curtain-title";

    var langRow = document.createElement("div");
    langRow.className = "fdh-curtain-lang";
    var langLabel = document.createElement("span");
    langLabel.className = "fdh-curtain-lang-label";
    var langSelect = document.createElement("select");
    langSelect.id = "fdhCurtainLanguage";
    langSelect.setAttribute("aria-label", "Select language");
    LANG_ORDER.forEach(function (code) {
      var option = document.createElement("option");
      option.value = code;
      option.textContent = LANGS[code].label;
      langSelect.appendChild(option);
    });
    langRow.appendChild(langLabel);
    langRow.appendChild(langSelect);

    var note = document.createElement("p");
    note.className = "fdh-curtain-note";

    inner.appendChild(halo);
    inner.appendChild(mark);
    inner.appendChild(title);
    inner.appendChild(langRow);
    curtain.appendChild(inner);
    curtain.appendChild(note);

    function applyLang(code) {
      var pack = LANGS[code] || LANGS[DEFAULT_LANG];
      title.textContent = pack.main;
      title.dir = pack.dir;
      note.textContent = pack.sub;
      note.dir = pack.dir;
      langLabel.textContent = pack.lang;
      langSelect.value = code;
      curtain.setAttribute("aria-label", pack.main);
      document.title = /[\u0600-\u06FF]/.test(pack.main)
        ? pack.main + " — FLAME DRAGON HUB"
        : "FLAME DRAGON HUB — " + pack.main;
    }

    applyLang(pickLang());

    langSelect.addEventListener("change", function (event) {
      var code = event.target.value;
      applyLang(code);
      try {
        localStorage.setItem(LANG_KEY, code);
      } catch (error) {
        // The picker still works for this page view.
      }
    });

    (document.body || document.documentElement).appendChild(curtain);
    return curtain;
  }

  if (!shouldLock()) return;

  var root = document.documentElement;

  // Hide the document now, while <head> is still parsing, so not a single
  // frame of the real page can be painted before the curtain is in place.
  var hideStyle = document.createElement("style");
  hideStyle.textContent = "#fdh-curtain-hide{visibility:hidden!important}";
  (document.head || root).appendChild(hideStyle);
  root.classList.add("fdh-curtain-hide");

  var preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = LOGO;
  (document.head || root).appendChild(preload);

  // Keep the page behind the curtain out of the tab order and the a11y tree,
  // including nodes that late scripts (skins grid, favourites) add.
  var curtain;

  function shield() {
    if (!document.body || !curtain) return;
    var children = document.body.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i] !== curtain) children[i].inert = true;
    }
  }

  function attachToBody() {
    if (!document.body || !curtain) return;
    if (curtain.parentNode !== document.body) document.body.appendChild(curtain);
    document.body.style.overflow = "hidden";
    shield();
    new MutationObserver(shield).observe(document.body, { childList: true });
    root.classList.remove("fdh-curtain-hide");
  }

  try {
    curtain = buildCurtain();
    if (document.body) {
      attachToBody();
    } else {
      root.classList.remove("fdh-curtain-hide");
      document.addEventListener("DOMContentLoaded", attachToBody, { once: true });
    }
  } catch (error) {
    // A broken curtain must not leave a blank page behind.
    root.classList.remove("fdh-curtain-hide");
  }
})();
