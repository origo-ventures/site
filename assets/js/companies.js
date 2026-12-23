/* Renders companies from assets/js/companies-data.js. You normally never edit this file. */
(function () {
  const root = document.getElementById("companies-list");
  if (!root) return;
  const C = window.ORIGO_COMPANIES || [];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICONS = {
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8.5h2.8l.5-3.3H14V7.3c0-1 .4-1.7 1.8-1.7h1.6V2.8c-.3 0-1.3-.2-2.4-.2-2.6 0-4.1 1.5-4.1 4.2v2.4H8.2v3.3h2.7V21"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="5.5" width="18.4" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5v10.2a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14.5 3.5c.3 2.3 1.8 3.9 4.2 4.1"/></svg>'
  };
  const NAMES = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" };
  const fixUrl = u => { u = String(u || "").trim(); if (!u || /^[a-z][a-z0-9+.\-]*:/i.test(u) && !/^https?:\/\//i.test(u)) return ""; return /^https?:\/\//i.test(u) ? u : "https://" + u.replace(/^\/+/, ""); };
  const social = c => {
    const s = c.social || {};
    const out = Object.keys(ICONS).filter(k => fixUrl(s[k]) && s[k + "On"] !== false)
      .map(k => `<a class="co-soc co-soc-${k}" href="${esc(fixUrl(s[k]))}" target="_blank" rel="noopener" aria-label="${NAMES[k]} - ${esc(c.name)}" title="${NAMES[k]}">${ICONS[k]}</a>`);
    return out.length ? `<div class="co-social">${out.join("")}</div>` : "";
  };
  root.innerHTML = C.map((c, i) => {
    const n = String(i + 1).padStart(2, "0");
    const ext = /^https?:/i.test(c.website || "");
    window.__ph = window.__ph || ((img, label) => { const d = document.createElement("div"); d.className = "ph"; d.textContent = label; img.replaceWith(d); });
    const src = c.image || `assets/images/companies/company-${i + 1}.jpg`;
    const media = `<img class="${c.imageFit === "contain" ? "fit-contain" : ""}" src="${esc(src)}" alt="${esc(c.name)}" loading="lazy" data-ph="${n}">`;
    return `
    <article class="work-item co-item reveal">
      <div class="work-media co-media">${media}</div>
      <div class="work-body">
        <div class="co-num">${n}</div>
        <h2>${esc(c.name)}</h2>
        ${(c.tags && c.tags.length) ? `<div class="tags">${c.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        ${c.highlight ? `<p class="co-highlight"><b>${esc(c.highlight.label)}:</b> ${esc(c.highlight.value)}</p>` : ""}
        ${(c.description || []).map(p => `<p>${esc(p)}</p>`).join("")}
        ${social(c)}
        <div class="btn-row" style="margin-top:28px"><a class="btn" href="${esc(c.website || "#")}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(c.buttonText || "Visit Website")}</a></div>
      </div>
    </article>`;
  }).join("") || '<p class="lead">Companies coming soon.</p>';
})();
