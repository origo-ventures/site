/* ---------- Security guards (frame-busting, safe links, image fallbacks without inline handlers) ---------- */
(function () {
  /* never let another website show this site inside a frame (clickjacking); the control panel preview is same-origin and allowed */
  if (window.top !== window.self) {
    try { void window.top.location.href; }
    catch (e) { document.documentElement.style.display = "none"; try { window.top.location = window.self.location; } catch (_) { /* ignore */ } }
  }

  /* links may only be http(s), mailto, tel, sms or relative; anything else (javascript:, data:, vbscript:) becomes # */
  var OK = /^(https?|mailto|tel|sms):/i, SCHEME = /^[a-z][a-z0-9+.\-]*:/i;
  function unsafe(h) { var n = String(h || "").replace(/[\u0000-\u0020\u007f-\u009f]/g, ""); return SCHEME.test(n) && !OK.test(n); }
  function cleanLinks(root) {
    (root || document).querySelectorAll("a[href],area[href]").forEach(function (el) { if (unsafe(el.getAttribute("href"))) el.setAttribute("href", "#"); });
    (root || document).querySelectorAll("form[action]").forEach(function (el) { if (unsafe(el.getAttribute("action"))) el.removeAttribute("action"); });
  }
  cleanLinks();
  new MutationObserver(function () { cleanLinks(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "action"] });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a && unsafe(a.getAttribute("href"))) { e.preventDefault(); a.setAttribute("href", "#"); }
  }, true);

  /* broken photo -> placeholder (replaces inline onerror handlers, which a strict Content-Security-Policy blocks) */
  function fail(img) {
    if (img.dataset.phDone) return; img.dataset.phDone = "1";
    if (img.hasAttribute("data-ph")) { var d = document.createElement("div"); d.className = "ph"; d.textContent = img.getAttribute("data-ph"); img.replaceWith(d); }
    else if (img.hasAttribute("data-err-hide")) { img.hidden = true; }
    else if (img.dataset.err === "photo") { var p = document.createElement("div"); p.className = "ph portrait"; p.textContent = "Photo"; img.replaceWith(p); }
    else if (img.dataset.err === "qr") { var q = document.createElement("span"); q.innerHTML = "QR<br>Code"; img.replaceWith(q); }
  }
  document.addEventListener("error", function (e) { if (e.target && e.target.tagName === "IMG") fail(e.target); }, true);
  function sweep() { document.querySelectorAll("img[data-ph],img[data-err],img[data-err-hide]").forEach(function (i) { if (i.complete && i.naturalWidth === 0 && i.getAttribute("src")) fail(i); }); }
  document.addEventListener("DOMContentLoaded", sweep); window.addEventListener("load", sweep);
})();


document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");

  const updateHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 20);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 980) setOpen(false); });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        document.body.classList.remove("nav-open");
      });
    });
  }

  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  document.querySelectorAll(".nav-links a").forEach(link => {
    const href = new URL(link.href).pathname.replace(/\/+$/, "") || "/";
    if (href === path || (path === "/" && href.endsWith("/index.html"))) {
      link.classList.add("active");
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

  document.querySelectorAll("[data-year]").forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  const form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = form.querySelector("[data-form-message]");
      if (message) {
        message.textContent = "Thank you. Your message has been prepared.";
        message.hidden = false;
      }
      form.reset();
    });
  }
});
