/*
 * FLAME DRAGON HUB — site curtain.
 *
 * Included by every page. When SITE_LOCKED is true the page is covered by a
 * full-screen panel (dragon mark + one small line of text) and the site is
 * closed for every visitor. The panel keeps a language picker so visitors can
 * read the notice in their own language; the choice is stored in the same
 * flameDragonLanguage key the site's own dock uses.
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

  var BUILD = "lock-2026-12-08-r2";
  var SITE_LOCKED = true;
  var UNLOCK_KEY = "flameDragonSiteUnlocked";
  var LANG_KEY = "flameDragonLanguage";
  var CURTAIN_ID = "fdh-site-curtain";
  var LOGO = "/assets/logo.png";

  var LANGS = {
    en: {
      label: "🇬🇧 English", lang: "SITE LANGUAGE", dir: "ltr",
      main: "The program is not available right now.",
      sub: "It will be available again soon — maybe on the 20th, at Christmas."
    },
    ar: {
      label: "🇸🇦 العربية", lang: "لغة الموقع", dir: "rtl",
      main: "البرنامج غير متاح حاليًا",
      sub: "سيكون متاحًا قريبًا مرة أخرى، ربما في يوم الكريسمس ٢٠ القادم."
    },
    de: {
      label: "🇩🇪 Deutsch", lang: "WEBSITE-SPRACHE", dir: "ltr",
      main: "Das Programm ist derzeit nicht verfügbar.",
      sub: "Es wird bald wieder verfügbar sein – vielleicht am 20., zu Weihnachten."
    },
    ru: {
      label: "🇷🇺 Русский", lang: "ЯЗЫК САЙТА", dir: "ltr",
      main: "Программа сейчас недоступна.",
      sub: "Она снова будет доступна скоро — возможно, 20-го числа, на Рождество."
    },
    hi: {
      label: "🇮🇳 हिन्दी", lang: "साइट की भाषा", dir: "ltr",
      main: "प्रोग्राम अभी उपलब्ध नहीं है।",
      sub: "यह जल्द ही फिर उपलब्ध होगा — शायद 20 तारीख को, क्रिसमस पर।"
    },
    es: {
      label: "🇪🇸 Español", lang: "IDIOMA DEL SITIO", dir: "ltr",
      main: "El programa no está disponible ahora.",
      sub: "Volverá a estar disponible pronto — quizá el día 20, en Navidad."
    },
    tr: {
      label: "🇹🇷 Türkçe", lang: "SİTE DİLİ", dir: "ltr",
      main: "Program şu anda kullanılamıyor.",
      sub: "Yakında yeniden kullanılabilir olacak — belki 20'sinde, Christmas'ta."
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
    "#" + CURTAIN_ID + " .fdh-curtain-text{position:relative;margin-top:clamp(24px,4vmin,34px);",
    "font-size:13px;font-weight:300;line-height:2.05;letter-spacing:.2px;",
    "color:rgba(255,246,247,.6);text-align:center;max-width:30ch}",
    "#" + CURTAIN_ID + " .fdh-curtain-text b{display:block;margin-bottom:6px;font-weight:300;",
    "color:rgba(255,246,247,.8);font-size:13.5px}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang{position:relative;display:flex;align-items:center;",
    "gap:9px;margin-top:clamp(22px,4vmin,30px);padding:7px 13px;border-radius:12px;",
    "border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.045);",
    "transition:border-color .18s ease}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang:focus-within{border-color:rgba(255,77,90,.5)}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang-label{font-size:11px;font-weight:700;letter-spacing:1px;",
    "color:rgba(255,246,247,.5);white-space:nowrap}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang select{background:transparent;border:0;outline:0;",
    "color:rgba(255,246,247,.85);font:600 12.5px 'Segoe UI',Tahoma,Arial,sans-serif;",
    "cursor:pointer;padding:2px 4px;max-width:16ch}",
    "#" + CURTAIN_ID + " .fdh-curtain-lang select option{color:#17111d;background:#fff}",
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

    var text = document.createElement("p");
    text.className = "fdh-curtain-text";
    var main = document.createElement("b");
    var sub = document.createTextNode("");
    text.appendChild(main);
    text.appendChild(sub);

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

    inner.appendChild(halo);
    inner.appendChild(mark);
    inner.appendChild(text);
    inner.appendChild(langRow);
    curtain.appendChild(inner);

    function applyLang(code) {
      var pack = LANGS[code] || LANGS[DEFAULT_LANG];
      main.textContent = pack.main;
      sub.nodeValue = pack.sub;
      text.dir = pack.dir;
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
