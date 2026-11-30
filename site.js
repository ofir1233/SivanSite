// ---- Easy edits -----------------------------------------------------------
// Prices: leave null to show "מחיר לפי בקשה" (price on request).
// To show a real price, put the text in quotes, for example: workshop: "180 ₪ למשתתף".
// Then in index.html change that card's button "לפרטים ומחיר" to "לפרטים ולהרשמה",
// and in its data-wa text change "ואשמח לפרטים ולמחיר" to "ואשמח לפרטים".
const PRICES = {
  workshop: null,   // סדנה למתחילים
  course: null,     // כרטיסייה ל-4 מפגשים
  event: null,      // ימי הולדת וגיבוש
  couples: null,    // סדנת אובניים לשניים
};
const WHATSAPP = "972509809049"; // 050-9809049 in international format
// Google Analytics 4: paste the Measurement ID between the quotes, for example "G-AB12CD34EF".
// While it is empty, nothing is loaded and nothing is tracked.
const GA4_ID = "G-BEPMNPRQSJ";
// ---------------------------------------------------------------------------

// ---- Analytics ------------------------------------------------------------
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
if (GA4_ID) {
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.append(tag);
  gtag("js", new Date());
  gtag("config", GA4_ID);
}
const track = (name, params = {}) => { if (GA4_ID) gtag("event", name, params); };
// Where on the page a link was clicked: the section id, or header / footer / floating button.
const placeOf = el => el.closest(".wa-float") ? "floating_button"
  : el.closest(".top") ? "header" : el.closest(".foot") ? "footer"
  : el.closest(".offer[id]")?.id || el.closest("section[id]")?.id || "page";

document.documentElement.classList.add("js");

document.querySelectorAll("[data-price]").forEach(el => {
  const price = PRICES[el.dataset.price];
  el.textContent = price ? `מחיר: ${price}` : "מחיר לפי בקשה";
});

// "How did you hear about us?" in the contact section: the answer is added to every WhatsApp message.
let heardFrom = "";
const waText = el => heardFrom ? `${el.dataset.wa}\nשמעתי עלייך דרך: ${heardFrom}` : el.dataset.wa;
const setWaLinks = () => document.querySelectorAll("[data-wa]").forEach(el => {
  el.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText(el))}`;
});
document.querySelectorAll("input[name='heard-from']").forEach(input => input.addEventListener("change", () => {
  heardFrom = input.value;
  setWaLinks();
  track("heard_about_us", { source: heardFrom });
}));
setWaLinks();

// Clicks on WhatsApp and phone links are counted in Google Analytics (with where on the page they were).
// Both also send generate_lead, which can be marked as a key event (conversion) in GA4.
document.addEventListener("click", e => {
  const link = e.target.closest("a[href]");
  if (!link) return;
  const where = placeOf(link);
  if (link.matches("[data-wa], a[href*='wa.me']")) {
    track("whatsapp_click", { link_location: where, heard_from: heardFrom || "not_answered" });
    track("generate_lead", { method: "whatsapp", link_location: where });
  } else if (link.protocol === "tel:") {
    track("phone_click", { link_location: where });
    track("generate_lead", { method: "phone", link_location: where });
  }
});

// Every button with data-wa opens WhatsApp with a ready message.
document.querySelectorAll("[data-wa]").forEach(el => {
  el.target = "_blank";
  el.rel = "noopener";
  // Screen readers hear that the button opens WhatsApp when its text does not say so.
  if (!el.hasAttribute("aria-label") && !el.textContent.includes("וואטסאפ")) el.insertAdjacentHTML("beforeend", '<span class="sr-only"> (בוואטסאפ)</span>');
});

// Opening videos: one full-screen video on phones, three side by side on wider screens.
// Only the set on screen loads and plays. It pauses when scrolled away, when the tab is hidden
// or with the pause button, and motion-sensitive visitors get the still frames.
const phoneQuery = matchMedia("(max-width: 900px)"); // same breakpoint as styles.css
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pauseBtn = document.querySelector(".hero-pause");
let heroOnScreen = true, stopped = false;
const syncVideos = () => document.querySelectorAll(".hero-media video").forEach(video => {
  const shown = video.matches(phoneQuery.matches ? ".hero-phone" : ".hero-reel video");
  if (shown && !video.poster) video.poster = video.dataset.poster;
  const play = shown && !calm && !stopped && heroOnScreen && !document.hidden;
  if (play && !video.getAttribute("src")) video.src = video.dataset.src;
  play ? video.play().catch(() => {}) : video.pause();
});
if (!calm) {
  pauseBtn.hidden = false;
  pauseBtn.addEventListener("click", () => { stopped = !stopped; pauseBtn.setAttribute("aria-pressed", stopped); syncVideos(); });
}
phoneQuery.addEventListener("change", syncVideos);
document.addEventListener("visibilitychange", syncVideos);
new IntersectionObserver(entries => { heroOnScreen = entries[entries.length - 1].isIntersecting; syncVideos(); })
  .observe(document.querySelector(".hero"));
syncVideos();

document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu: the button opens and closes the navigation.
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("site-nav");
const setMenu = open => {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "סגירת תפריט" : "תפריט");
};
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});
document.addEventListener("click", e => {
  if (nav.classList.contains("open") && !e.target.closest(".top")) setMenu(false);
});
// Keyboard users: the menu closes when focus moves past the header.
document.querySelector(".top").addEventListener("focusout", e => {
  if (nav.classList.contains("open") && e.relatedTarget && !e.relatedTarget.closest(".top")) setMenu(false);
});

// Highlight the menu item of the section on screen.
const links = [...nav.querySelectorAll("a[href^='#']")];
const observer = new IntersectionObserver(entries => {
  const hits = entries.filter(e => e.isIntersecting).map(e => e.target.id);
  if (!hits.length) return;
  // Side-by-side cards enter together: prefer the one that was clicked in the menu.
  const id = hits.includes(location.hash.slice(1)) ? location.hash.slice(1) : hits[0];
  links.forEach(a => a.hash === `#${id}` ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("#main > section:not(.offers), .offer[id]").forEach(el => observer.observe(el));

// Sections fade in as they scroll into view (a plain scroll check, so nothing can stay hidden).
const reveals = [...document.querySelectorAll(".about-layout, .offers-grid, .step-list, .gallery .grid, .voices-list, .faq .wrap, .contact-grid")];
reveals.forEach(el => el.classList.add("reveal"));
const reveal = () => {
  const line = innerHeight ? innerHeight * 0.92 : Infinity;
  reveals.forEach(el => { if (el.getBoundingClientRect().top < line) el.classList.add("shown"); });
};
addEventListener("scroll", reveal, { passive: true });
addEventListener("resize", reveal);
reveal();

// Gallery: tap a photo to see it large. Arrows, swipe and Esc work too.
const lightbox = document.querySelector(".lightbox");
if (lightbox && lightbox.showModal) {
  const tiles = [...document.querySelectorAll(".gallery .tile")];
  const n = tiles.length;
  const bigImg = lightbox.querySelector(".lb-img");
  const photo = i => tiles[(i + n) % n].querySelector("img");
  const srcOf = img => img.currentSrc || img.src;
  const captionOf = tile => tile.querySelector("figcaption").textContent;
  let at = 0, opener = null, x0 = null, y0 = 0;
  const show = i => {
    at = (i + n) % n;
    bigImg.src = srcOf(photo(at));
    bigImg.alt = photo(at).alt;
    lightbox.querySelector(".lb-text").textContent = captionOf(tiles[at]);
    lightbox.querySelector(".lb-count").textContent = `${at + 1} מתוך ${n}`;
    if (!lightbox.open) lightbox.showModal();
    [at - 1, at + 1].forEach(j => { new Image().src = srcOf(photo(j)); }); // the neighbours load in advance
  };
  tiles.forEach((tile, i) => {
    const btn = document.createElement("button");
    btn.className = "tile-open";
    btn.type = "button";
    btn.setAttribute("aria-label", `הגדלת התמונה: ${captionOf(tile)}`);
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6"/></svg>';
    btn.addEventListener("click", () => { opener = btn; show(i); });
    tile.append(btn);
  });
  // Right to left: "next" sits on the left.
  lightbox.querySelector(".lb-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lb-next").addEventListener("click", () => show(at + 1));
  lightbox.querySelector(".lb-prev").addEventListener("click", () => show(at - 1));
  lightbox.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(at + 1);
    else if (e.key === "ArrowRight") show(at - 1);
  });
  // A click on the dark space around the photo closes it.
  lightbox.addEventListener("click", e => { if (e.target === lightbox || e.target.classList.contains("lb-figure")) lightbox.close(); });
  // Swipe: dragging the photo to the right brings in the next one from the left. Two fingers (zoom) are ignored.
  lightbox.addEventListener("touchstart", e => {
    x0 = e.touches.length > 1 ? null : e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  lightbox.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(dx > 0 ? at + 1 : at - 1);
  }, { passive: true });
  lightbox.addEventListener("close", () => { if (opener) opener.focus(); });
}
