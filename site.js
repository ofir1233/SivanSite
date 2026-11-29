// ---------- Settings you may need to change ----------

// WhatsApp number in international format, digits only (used on the studio pages only).
const WHATSAPP = "972509809049";

// Where inquiry forms are sent. Fill CONTACT_EMAIL with Sivan's email.
// Optional: FORM_ENDPOINT can hold a form service address (for example https://formspree.io/f/xxxx);
// when it is set, forms are sent there directly without opening the visitor's email app.
const CONTACT_EMAIL = "";
const FORM_ENDPOINT = "";

// ---------- Below this line nothing needs editing ----------

document.documentElement.classList.remove("no-js");

// Year in the footer
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

// Header border once the page scrolls
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll(".mobile-nav a").forEach(a => a.addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
      document.body.classList.remove("menu-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  });
}

// WhatsApp links: any element with data-wa gets a link with that ready message
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = "_blank";
  a.rel = "noopener";
});

// ---------- Collection ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function pieceMeta(p) {
  if (p.sold) return "נמכרה";
  return [p.status, p.price].filter(Boolean).join(" · ") || (CATEGORIES[p.cat] || "");
}

function pieceCard(p) {
  return `<a class="piece reveal" href="piece.html?p=${encodeURIComponent(p.id)}" data-cat="${esc(p.cat)}">
    <div class="fig${p.mood ? " mood" : ""}"><img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy">${p.sold ? '<span class="sold">נמכרה</span>' : ""}</div>
    <span class="t">${esc(p.name)}</span>
    <span class="m num">${esc(pieceMeta(p))}</span>
  </a>`;
}

if (typeof PIECES !== "undefined") {
  // Home: featured
  const featured = document.querySelector("[data-featured]");
  if (featured) featured.innerHTML = PIECES.filter(p => p.featured).slice(0, 4).map(pieceCard).join("");

  // Collection page: grid + filters
  const grid = document.querySelector("[data-collection]");
  if (grid) {
    const breakHtml = grid.querySelector(".story-break")?.outerHTML || "";
    const render = cat => {
      const list = PIECES.filter(p => cat === "all" || p.cat === cat);
      let html = list.map(pieceCard);
      if (cat === "all" && breakHtml) html.splice(Math.min(3, html.length), 0, breakHtml);
      grid.innerHTML = html.join("") || '<p class="lede">עוד אין כאן יצירות. כתבו לי ואספר מה יוצא מהתנור בקרוב.</p>';
      observe(grid.querySelectorAll(".reveal"));
    };
    const buttons = document.querySelectorAll("[data-filter]");
    buttons.forEach(b => b.addEventListener("click", () => {
      buttons.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      render(b.dataset.filter);
    }));
    render("all");
  }

  // Piece page
  const holder = document.querySelector("[data-piece]");
  if (holder) {
    const id = new URLSearchParams(location.search).get("p");
    const p = PIECES.find(x => x.id === id) || PIECES[0];
    document.title = `${p.name} | SIVAN NAVE`;
    holder.querySelector("[data-gallery]").innerHTML = p.images.map((src, i) =>
      `<figure class="fig ${i === 0 ? "ratio-45" : "ratio-43"}${p.mood ? " mood" : ""}"><img src="${esc(src)}" alt="${esc(p.name)}${i ? ", תמונה נוספת" : ""}" ${i ? 'loading="lazy"' : ""}></figure>`).join("");
    holder.querySelector("[data-name]").textContent = p.name;
    holder.querySelector("[data-collection-name]").textContent = p.collection || CATEGORIES[p.cat] || "";
    const priceEl = holder.querySelector("[data-price]");
    priceEl.textContent = p.sold ? "נמכרה" : [p.price, p.status].filter(Boolean).join(" · ");
    priceEl.hidden = !priceEl.textContent;
    holder.querySelector("[data-story]").textContent = p.story || "";
    const specs = [["מידות", p.size], ["חומר וזיגוג", p.material], ["ייצור", "נזרק, נשרף ומזוגג ביד בסטודיו במיתר"]]
      .filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    holder.querySelector("[data-specs]").innerHTML = specs;
    const buy = holder.querySelector("[data-buy]");
    buy.href = `contact.html?piece=${encodeURIComponent(p.id)}#atelier`;
    buy.textContent = p.sold ? "לבקשת יצירה דומה" : "לרכישה";
    holder.querySelector("[data-custom]").href = `commissions.html?piece=${encodeURIComponent(p.id)}#request`;
    const more = document.querySelector("[data-more]");
    if (more) more.innerHTML = PIECES.filter(x => x.id !== p.id).slice(0, 3).map(pieceCard).join("");
  }
}

// Pre-fill forms when arriving from a piece
const fromPiece = new URLSearchParams(location.search).get("piece");
if (fromPiece && typeof PIECES !== "undefined") {
  const p = PIECES.find(x => x.id === fromPiece);
  if (p) document.querySelectorAll("textarea[data-prefill]").forEach(t => {
    t.value = t.dataset.prefill.replace("{name}", p.name);
  });
}

// ---------- Forms ----------
document.querySelectorAll("form[data-inquiry]").forEach(form => {
  const status = form.querySelector(".form-status");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = form.dataset.inquiry;
    const lines = [];
    for (const [k, v] of data.entries()) {
      if (k.startsWith("_") || !String(v).trim()) continue;
      const label = form.querySelector(`[name="${k}"]`)?.dataset.label || k;
      lines.push(`${label}: ${v}`);
    }
    const body = lines.join("\n");
    const show = (msg) => { if (status) { status.textContent = msg; status.classList.add("show"); status.focus?.(); } };

    if (FORM_ENDPOINT) {
      try {
        const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: data });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        show(form.dataset.thanks || "תודה. הפנייה התקבלה, ואחזור אליכם בתוך יומיים.");
        return;
      } catch (err) { /* fall back to email */ }
    }
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    show("נפתח חלון מייל עם הפרטים שמילאתם. נשאר רק לשלוח אותו.");
  });
});

// ---------- Reveal on scroll ----------
var io;
function observe(els) {
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
  io = io || new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(el => io.observe(el));
}
observe(document.querySelectorAll(".reveal"));
