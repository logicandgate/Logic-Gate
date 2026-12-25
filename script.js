/* Logic & Gate — site script v3. No backend, no tracking, no storage. */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Footer copyright: 2026, or 2026–<this year> once a new one has begun. */
  (function copyrightYear() {
    var year = new Date().getFullYear();
    if (year <= 2026) return;
    document.querySelectorAll(".site-footer p").forEach(function (p) {
      if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.nodeValue = p.firstChild.nodeValue.replace("\u00A9 2026", "\u00A9 2026\u2013" + year);
    });
  })();

  /* ------------------------------------------------------------------ */
  /* Active nav link — works for both bottom-nav and desktop .desk-nav   */
  /* ------------------------------------------------------------------ */
  (function setActiveLinks() {
    var page = window.location.pathname.split("/").pop() || "index.html";

    /* bottom nav */
    document.querySelectorAll(".bn-item").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      a.classList.toggle("active",
        href === page || (page === "" && href === "index.html")
      );
    });

    /* desktop nav */
    document.querySelectorAll(".desk-nav a").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      a.classList.toggle("active",
        href === page || (page === "" && href === "index.html")
      );
    });
  })();

  /* ------------------------------------------------------------------ */
  /* Header: scroll shadow + scroll-progress bar                         */
  /* ------------------------------------------------------------------ */
  var header   = document.querySelector(".site-header");
  var progress = document.querySelector(".scroll-progress");
  var backBtn  = document.querySelector(".back-to-top");

  function onScroll() {
    var y    = window.scrollY || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;

    if (header)  header.classList.toggle("is-scrolled", y > 8);
    if (progress) progress.style.width = (docH > 0 ? Math.min(100, (y / docH) * 100) : 0) + "%";
    if (backBtn)  backBtn.classList.toggle("is-visible", y > 440);
  }

  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ */
  /* Back to top                                                          */
  /* ------------------------------------------------------------------ */
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Toast + copy-to-clipboard                                            */
  /* ------------------------------------------------------------------ */
  var toastEl   = document.querySelector(".toast");
  var toastTimer;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 1900);
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () { showToast("Copied — " + value); },
          function () { showToast("Select & copy manually"); }
        );
      } else {
        showToast("Select & copy manually");
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* FAQ: only one open at a time                                         */
  /* ------------------------------------------------------------------ */
  var faqItems = document.querySelectorAll("details.faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* Tanzanite morph page transition                                     */
  /* Intercept internal link clicks -> morph the cover in -> navigate.   */
  /* The destination page's CSS auto-plays the reveal on arrival.        */
  /* ------------------------------------------------------------------ */
  (function pageTransition() {
    var leaving = false;
    var ORIGIN  = window.location.origin;

    // The studio's sign, shown centred while leaving a page: it switches on once per click.
    var fx = document.createElement("div");
    fx.className = "pt-fx";
    fx.setAttribute("aria-hidden", "true");
    document.body.appendChild(fx);

    function targetUrl(a) {
      if (!a) return null;
      var href = a.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#") return null;                 // in-page anchor
      if (a.target === "_blank" || a.hasAttribute("download")) return null;
      if (/^(mailto:|tel:|sms:|javascript:)/i.test(href)) return null;
      if ((a.getAttribute("rel") || "").match(/external/i)) return null;
      var url;
      try { url = new URL(a.href, window.location.href); } catch (e) { return null; }
      if (url.origin !== ORIGIN) return null;                           // external site
      if (url.href === window.location.href) return null;               // same page
      if (url.pathname === window.location.pathname && url.hash) return null;
      return url;
    }

    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest("a") : null;
      var url = targetUrl(a);
      if (!url) return;                    // external / download / anchor -> behave normally
      e.preventDefault();
      if (leaving) return;                 // ignore double-clicks during a transition
      leaving = true;

      // Warm the destination in cache (static pages are tiny; failure is harmless).
      try { fetch(url.href, { credentials: "same-origin" }).catch(function () {}); } catch (_) {}

      document.body.classList.add("tz-leaving");   // blur + slide the overlay over
      fx.innerHTML = lgSign("p");
      fx.classList.add("pt-on");                    // the sign lights up
      document.documentElement.style.overflow = "hidden";

      var wait = reducedMotion ? 180 : 520;               // ~= tz-cover duration
      setTimeout(function () { window.location.assign(url.href); }, wait);

      // Safety net: never trap the user if navigation stalls.
      setTimeout(function () {
        document.body.classList.remove("tz-leaving");
        fx.classList.remove("pt-on");
        document.documentElement.style.overflow = "";
        leaving = false;
      }, 4000);
    }, false);

    // Restored from the back/forward (bfcache) — make sure nothing stays covering.
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted) {
        document.body.classList.remove("tz-leaving");
        fx.classList.remove("pt-on");
        document.documentElement.style.overflow = "";
        leaving = false;
      }
    });
  })();

})();

/* ================================================================= *
 * The splash of the homepage: the sign of 2027 switches itself on as  *
 * in the games (two inputs, the AND gate, the output, L and G, the    *
 * name) and then glides into the homepage's own logo.                 *
 * The small script in index.html's <head> decides whether it plays    *
 * (once per browser session, never for a link to a part of the page)  *
 * and keeps the page dark until this file is here (html.lg-wait).     *
 * ================================================================= */
(function splash() {
  "use strict";
  var html = document.documentElement;
  if (!html.classList.contains("lg-wait")) return;
  try { sessionStorage.setItem("lg_splash_2027", "1"); } catch (e) {}

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.createElement("div");
  root.className = "lg-splash";
  root.setAttribute("aria-hidden", "true");          // a picture only: the page under it can be read all the time
  root.innerHTML = lgSign("s", true);
  document.body.appendChild(root);
  html.classList.add("lg-in", "lg-fly", "lg-hold");

  var WAYS = ["pointerdown", "keydown", "wheel", "touchmove"];
  var timer = setTimeout(leave, calm ? 1100 : 2500);
  WAYS.forEach(function (w) { window.addEventListener(w, leave, { passive: true }); });

  function leave() {
    clearTimeout(timer);
    WAYS.forEach(function (w) { window.removeEventListener(w, leave); });
    html.classList.remove("lg-wait");
    root.classList.add("lg-off");
    setTimeout(function () { html.classList.remove("lg-hold"); }, calm ? 0 : 400);      // the texts rise when the sign has passed them
    var sign = root.firstChild, logo = document.querySelector(".studio-hero-logo--xl");
    var a = sign.getBoundingClientRect(), b = logo && logo.getBoundingClientRect();
    if (calm || !b || !sign.animate || b.top < 0 || b.bottom > window.innerHeight) {
      root.classList.add("lg-fade");
      html.classList.remove("lg-fly");
      setTimeout(land, 400);
      return;
    }
    // The mark inside the sign (viewBox 130 140 1276 705) and inside site-logo.png (512 x 512, the mark fills 8..504 by 79..432).
    var k = (b.width * 496 / 512) / (a.width * 719 / 1276);
    var x = b.left + b.width * 0.5 - (a.left + a.width * 0.48785);
    var y = b.top + b.height * 0.49902 - (a.top + a.height * 0.38546);
    sign.animate([{ transform: "none" }, { transform: "translate(" + x + "px," + y + "px) scale(" + k + ")" }],
                 { duration: 720, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
    setTimeout(land, 720);
  }
  function land() {
    html.classList.remove("lg-fly");                  // the real logo comes up under the sign ...
    setTimeout(function () { root.remove(); }, 260);  // ... before the sign goes
  }
})();

/* The studio's sign, drawn from the corners of the logo (One More Scroll, tools/make_brand.py). id: keeps the colours of two signs apart. sky: with horizon and stars. */
function lgSign(id, sky) {
  var LG = '<path d="M650 156 547.5 238 393 667.5H673L737 604.5H481Z"/><path d="M784 274H1112L1048 337.5H784L682 378Z"/><path d="M975 462H1100L1009.5 667.5H720L784 604.5H971L1007 517.5H940Z"/>';
  var GATE = '<path fill-rule="evenodd" d="M676 392H743A92 78.5 0 0 1 743 549H676ZM690 406V535H743A78 64.5 0 0 0 743 406Z"/><path d="M629 428h48v13.5h-48zM629 500.5h48V514h-48zM829 462h107v14H829z"/>';
  var LINE = "M28 698 C521 335,1015 532,1508 294";
  function dot(n, x, y, c) {
    return '<g class="lg-' + n + '" fill="' + c + '"><circle cx="' + x + '" cy="' + y + '" r="92" fill="url(#lg-' + n + id + ')"/><circle cx="' + x + '" cy="' + y + '" r="25"/></g>';
  }
  function glow(n, c) {
    return '<radialGradient id="lg-' + n + id + '"><stop offset=".2" stop-color="' + c + '" stop-opacity=".5"/><stop offset=".55" stop-color="' + c + '" stop-opacity=".13"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
  }
  return '<svg class="lg-sign" viewBox="130 140 1276 705" width="220" height="122" focusable="false"><defs>' + glow("a", "#0df1fe") + glow("b", "#7f3cf5") + glow("c", "#7f3cf5") +
    (sky ? '<linearGradient id="lg-sky" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="1508" y2="0"><stop offset="0" stop-color="#338cea" stop-opacity="0"/><stop offset=".25" stop-color="#338cea"/><stop offset=".4" stop-color="#4673e6" stop-opacity=".1"/><stop offset=".57" stop-color="#5a5fe3" stop-opacity=".1"/><stop offset=".72" stop-color="#6b4de0"/><stop offset="1" stop-color="#6b4de0" stop-opacity="0"/></linearGradient>' + glow("tip", "#5aa8ff") : '') + '</defs>' +
    (sky ? '<g class="lg-out"><g class="lg-stars" fill="#cfe0ff"><circle cx="476" cy="289" r="2.4"/><circle cx="1194" cy="251" r="2.4"/><circle cx="374" cy="443" r="2"/><circle cx="1133" cy="522" r="2"/><circle cx="355" cy="640" r="1.7"/><circle cx="902" cy="200" r="1.7"/></g>' +
      '<g class="lg-line" fill="none" stroke="url(#lg-sky)"><path pathLength="1" stroke-width="26" opacity=".05" d="' + LINE + '"/><path pathLength="1" stroke-width="10" opacity=".12" d="' + LINE + '"/><path pathLength="1" stroke-width="3" d="' + LINE + '"/></g>' +
      '<ellipse class="lg-tip" rx="70" ry="16" fill="url(#lg-tip' + id + ')"/></g>' : '') +
    '<g fill="#dbe6ff" opacity=".17">' + LG + GATE + '<circle cx="604" cy="434" r="25"/><circle cx="604" cy="507" r="25"/><circle cx="960.5" cy="468.5" r="25"/></g>' +
    '<g class="lg-gate" fill="#fff">' + GATE + '</g><g class="lg-lg" fill="#fff">' + LG + '</g>' +
    '<g class="lg-run" fill="none" stroke-width="13.5"><path pathLength="1" stroke="#8ff6ff" d="M629 434.7H677"/><path pathLength="1" stroke="#8ff6ff" d="M629 507.2H677"/><path pathLength="1" stroke="#c4a4ff" d="M829 469H936"/></g>' +
    dot("a", 604, 434, "#0df1fe") + dot("b", 604, 507, "#7f3cf5") + dot("c", 960.5, 468.5, "#7f3cf5") +
    '<g class="lg-out"><image class="lg-name" href="site-name.webp" x="130" y="725" width="1276" height="120"/></g></svg>';
}
