/**
 * Minimal frontend helpers for Smart Navigation (no backend dependency).
 */
(function () {
  "use strict";

  function smoothScrollToHash(hash) {
    if (!hash || hash === "#") return;
    var el = document.querySelector(hash);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.length < 2) return;
      if (href === "#") return;

      // Allow normal behavior if it's a different origin / full URL accidentally slipped in
      if (href.indexOf("#") !== 0) return;

      e.preventDefault();
      smoothScrollToHash(href);

      // Update URL hash without jumping
      if (history && history.pushState) {
        history.pushState(null, "", href);
      } else {
        location.hash = href;
      }
    });
  }

  function initMobileNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var panel = document.querySelector("[data-nav-panel]");
    if (!toggle || !panel) return;

    function setOpen(isOpen) {
      panel.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.classList.toggle("nav-open", isOpen);
    }

    toggle.addEventListener("click", function () {
      setOpen(!panel.classList.contains("is-open"));
    });

    panel.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.tagName === "A") setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  function initSchemeImageFallback() {
    var imgs = document.querySelectorAll("img[data-scheme-logo]");
    if (!imgs.length) return;

    // Tiny inline SVG placeholder (green leaf motif) to avoid broken icons when files are missing.
    var placeholder =
      "data:image/svg+xml," +
      encodeURIComponent(
        [
          '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">',
          '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
          '<stop offset="0" stop-color="#e9f6ed"/><stop offset="1" stop-color="#cfead8"/></linearGradient></defs>',
          '<rect width="320" height="200" rx="18" fill="url(#g)"/>',
          '<path fill="#2f7d4b" d="M86 132c18-46 58-78 110-92-8 52-34 96-74 122-12 8-26 14-41 18 10-18 17-36 21-55-44 10-78 34-98 66 14-22 34-41 58-55-52 6-96 28-126 60 28-10 58-15 90-14z"/>',
          '<text x="160" y="178" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#35524a">Scheme</text>',
          "</svg>",
        ].join("")
      );

    imgs.forEach(function (img) {
      img.addEventListener("error", function () {
        img.removeAttribute("data-scheme-logo");
        img.src = placeholder;
        img.alt = img.alt || "Scheme logo";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSmoothAnchors();
    initMobileNav();
    initSchemeImageFallback();

    // If user arrives with a hash, scroll after layout
    if (location.hash && location.hash.length > 1) {
      requestAnimationFrame(function () {
        smoothScrollToHash(location.hash);
      });
    }
  });
})();
