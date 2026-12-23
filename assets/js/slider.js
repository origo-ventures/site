/* Home slider: slide 1 = the Origo Ventures title, then the photos from slider-data.js.
   With no photos the hero looks exactly as before. You normally never edit this file. */
(function () {
  const hero = document.getElementById("home-hero");
  if (!hero) return;
  const D = window.ORIGO_SLIDER || {};
  const list = (D.slides || []).filter(s => s && s.image);
  if (!list.length) return;
  const track = hero.querySelector(".hs-track");
  const brand = hero.querySelector(".hs-brand");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const secs = reduce ? 0 : Math.max(0, parseInt(D.seconds, 10) || 0);

  const slides = [brand];
  list.forEach((s, i) => {
    const ext = /^https?:/i.test(s.link || "");
    const tag = s.link ? "a" : "div";
    const el = document.createElement(tag);
    el.className = "hs-slide hs-photo";
    el.dataset.fit = ["cover", "contain"].includes(s.fit) ? s.fit : "auto";
    if (s.link) { el.href = s.link; if (ext) { el.target = "_blank"; el.rel = "noopener"; } el.setAttribute("aria-label", s.caption || "Open"); }
    el.innerHTML =
      `<span class="hs-bg" style="background-image:url('${esc(s.image).replace(/'/g, "%27")}')"></span>` +
      `<img class="hs-img" src="${esc(s.image)}" alt="${esc(s.caption || "Origo Ventures")}" ${i > 0 ? 'loading="lazy"' : ""} decoding="async">` +
      `<span class="hs-scrim"></span>` +
      (s.caption ? `<span class="hs-cap"><span>${esc(s.caption)}</span>${s.link ? '<i aria-hidden="true">&rarr;</i>' : ""}</span>` : "");
    el.querySelector("img").addEventListener("error", () => { el.classList.add("hs-missing"); });
    track.appendChild(el);
    slides.push(el);
  });

  /* orientation: fill the screen when photo and screen are both landscape or both portrait, otherwise show it whole over a blurred copy */
  function fit() {
    const vp = hero.clientWidth / Math.max(1, hero.clientHeight);
    slides.forEach(el => {
      const img = el.querySelector && el.querySelector(".hs-img");
      if (!img || !img.naturalWidth) return;
      const mode = el.dataset.fit;
      const same = (img.naturalWidth >= img.naturalHeight) === (vp >= 1);
      el.classList.toggle("is-contain", mode === "contain" || (mode === "auto" && !same));
    });
  }
  slides.forEach(el => { const img = el.querySelector && el.querySelector(".hs-img"); if (img) { img.addEventListener("load", fit); } });
  window.addEventListener("resize", fit);
  fit();

  /* controls */
  const ctrl = document.createElement("div");
  ctrl.className = "hs-ctrl";
  ctrl.innerHTML =
    '<button type="button" class="hs-arrow hs-prev" aria-label="Previous slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<div class="hs-dots" role="tablist">' + slides.map((_, i) => `<button type="button" role="tab" aria-label="Slide ${i + 1}"><b><i></i></b></button>`).join("") + '</div>' +
    '<button type="button" class="hs-arrow hs-next" aria-label="Next slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
  hero.appendChild(ctrl);
  hero.classList.add("has-slides");
  hero.style.setProperty("--hs-dur", secs + "s");
  const dots = [...ctrl.querySelectorAll(".hs-dots button")];

  let cur = 0, timer = null, paused = false;
  function show(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach((el, i) => {
      const on = i === cur;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-hidden", on ? "false" : "true");
      if (el.inert !== undefined) el.inert = !on;
      if (dots[i]) { dots[i].classList.toggle("on", on); dots[i].setAttribute("aria-selected", on ? "true" : "false"); }
    });
    hero.classList.toggle("on-photo", cur > 0);
    restart();
  }
  function restart() {
    clearTimeout(timer);
    dots.forEach(d => { const f = d.querySelector("i"); f.style.animation = "none"; void d.offsetWidth; f.style.animation = ""; });
    if (secs && !paused && !document.hidden) timer = setTimeout(() => show(cur + 1), secs * 1000);
  }
  ctrl.querySelector(".hs-prev").addEventListener("click", () => show(cur - 1));
  ctrl.querySelector(".hs-next").addEventListener("click", () => show(cur + 1));
  dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  hero.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });

  /* pause while hovering / focused, and when the tab is hidden */
  const pause = v => { paused = v; hero.classList.toggle("is-paused", v); restart(); };
  hero.addEventListener("mouseenter", () => pause(true));
  hero.addEventListener("mouseleave", () => pause(false));
  hero.addEventListener("focusin", () => pause(true));
  hero.addEventListener("focusout", () => pause(false));
  document.addEventListener("visibilitychange", restart);

  /* swipe (touch) — vertical scrolling is left alone */
  let sx = 0, sy = 0, st = 0;
  hero.addEventListener("touchstart", e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  hero.addEventListener("touchend", e => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 700) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  show(0);
})();
