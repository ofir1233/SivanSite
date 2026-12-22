// A refresh opens the page at the top, not at the last scroll position (unless the address points at a section).
if ("scrollRestoration" in history && !location.hash) history.scrollRestoration = "manual";

// Workshop pages: same Google Analytics property as the main site (GA4_ID in site.js),
// with the same events for WhatsApp, phone and Google-review clicks.
const GA4_ID = "G-BEPMNPRQSJ";
// Our own visits are not measured: a device marked once with ?sivan-us=1 (?sivan-us=0 takes the mark off),
// an automated browser, and a preview that is not on the live address.
const OURS = (() => {
  let marked = false;
  try {
    const m = location.search.match(/[?&]sivan-us=([01])(&|$)/);
    if (m) m[1] === "1" ? localStorage.setItem("sivan-us", "1") : localStorage.removeItem("sivan-us");
    marked = localStorage.getItem("sivan-us") === "1";
  } catch {}
  return marked || navigator.webdriver === true || !/(^|\.)heresbysivan\.com$|\.translate\.goog$/.test(location.hostname);
})();
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
// Shown inside the Nona Studio site (?embed=nona): no analytics visit, no floating buttons or bars, nothing to tap.
const EMBED = /[?&]embed=nona(&|#|$)/.test(location.search);
if (EMBED) {
  document.documentElement.classList.add("nona-embed");
  const st = document.createElement("style");
  st.textContent = "html.nona-embed{scrollbar-width:none}html.nona-embed::-webkit-scrollbar{display:none}html.nona-embed body{pointer-events:none}html.nona-embed .wa-float,html.nona-embed .promo,html.nona-embed .nl,html.nona-embed .nl-backdrop{display:none!important}";
  document.head.append(st);
}
if (!EMBED && !OURS) {
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.append(tag);
  gtag("js", new Date());
  gtag("config", GA4_ID);
}
const page = location.pathname.split("/").pop().replace(".html", "") || "home";
document.addEventListener("click", e => {
  const link = e.target.closest("a[href]");
  if (!link) return;
  const where = `${page}_page`;
  if (link.href.includes("wa.me")) {
    gtag("event", "whatsapp_click", { link_location: where });
    gtag("event", "generate_lead", { method: "whatsapp", link_location: where });
  } else if (link.protocol === "tel:") {
    gtag("event", "phone_click", { link_location: where });
    gtag("event", "generate_lead", { method: "phone", link_location: where });
  } else if (link.matches(".google-reviews")) {
    gtag("event", "google_reviews_click", { link_location: where });
  }
});

// Online booking (settings in booking.js): adds a "pick a time" button on the workshop pages once it is on.
const bookingScript = document.createElement("script");
bookingScript.src = "booking.js?v=1";
document.body.append(bookingScript);

// The shared header and footer (2026 redesign): the year, and the phone menu.
{
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.getElementById("site-nav");
  if (menuBtn && nav) {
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
  }
}
