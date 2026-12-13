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

// Announcement bar at the very top. Set to null to hide it.
// id: change it whenever the text changes, so visitors who closed the old one see the new one.
// href: where the bar leads (here, the "for businesses" section).
// wa: or instead, a ready WhatsApp message that the bar opens (use \n for a new line). Leave it out to use href.
// Hanukkah 2026 (Dec 4 to 12). After Hanukkah, switch back to the business bar:
//   { id: "b2b-gifts-1", text: "מתנה לעובדים שנוצרה בידיים: קרמיקה בהתאמה אישית לעסקים, מ-10 יחידות", cta: "לפרטים ←", href: "#business" }
const PROMO_BAR = {
  id: "hanukkah-2026",
  text: "מתנה לחנוכה שלא נגמרת עם הסופגנייה: שובר לסדנת קרמיקה, ומי שמקבל בוחר מועד",
  cta: "להזמנת שובר ←",
  wa: "היי סיוון, ראיתי באתר את שובר המתנה לחנוכה ואשמח לפרטים.\nלאיזו סדנה (למתחילים / לשניים / כרטיסייה):\nלמי השובר:\nעד מתי צריך אותו:",
};

// Newsletter popup. It stays off until formUrl holds the address of the Brevo signup form
// (Brevo > Forms > your form > Share > the form's action address, it starts with https://...sibforms.com/serve/).
// To preview it before that, open the site with ?nl-preview at the end of the address.
const NEWSLETTER = {
  formUrl: "https://e2f024a9.sibforms.com/serve/MUIFACo7NFSdCNCHZ3rk6sQV0JHyjYeGvaZF7pnHgfZtLRMMpwtYcQDZXjj-jtkwSlRVcOp9MxWYikwP02KWb1YDUDSCN4LD8BcYimBfo1zS37nDsoceui7lYl0vlFAado_MN3a6fYa3019NjrGUJnftmnac7u--vugPx_WqpbT4We6CScCK9rNezBslwd7__eeYOT_I32W58cTwHw==",
  title: "10% הנחה על הסדנה הראשונה שלך",
  text: "הצטרפו לרשימת הסטודיו וקבלו למייל קוד של 10% הנחה לסדנה הראשונה, וגם מועדי סדנאות חדשים לפני כולם.",
  button: "אני רוצה להצטרף",
  thanks: "שלחתי לך מייל לאישור ההרשמה. כדאי לבדוק גם בתיקיית הספאם. קוד ההנחה יגיע מיד אחרי האישור.",
  delaySeconds: 8,     // shows after this many seconds, or when the visitor scrolls half the page
  quietDays: 14,       // a visitor who closed it does not see it again for this many days
};

// Online booking with Cal.com (free plan). It stays OFF while username is empty: every button keeps
// opening WhatsApp, exactly as before. Once Sivan has a Cal.com account, put her username here
// (the word after cal.com/ in her booking link). The workshop buttons then open a calendar where the
// visitor picks a free time; Sivan approves the request with one click and the visitor gets an email.
// events: the "URL" (slug) of each event type in Cal.com. "" opens the page that lists all of them.
// To try it before switching it on, open the site with ?book-preview=USERNAME at the end of the address.
const BOOKING = {
  username: "",
  events: {
    workshop: "beginners",      // סדנה למתחילים
    course: "four-sessions",    // כרטיסייה ל-4 מפגשים (קובעים את המפגש הראשון)
    event: "group-event",       // ימי הולדת וגיבוש
    couples: "wheel-for-two",   // סדנת אובניים לשניים
  },
  button: "לבחירת מועד",          // the text on the workshop buttons when booking is on
};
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
  : el.closest(".promo") ? "promo_bar"
  : el.closest(".top") ? "header" : el.closest(".foot") ? "footer"
  : el.closest(".offer[id]")?.id || el.closest("section[id]")?.id || "page";

document.documentElement.classList.add("js");

document.querySelectorAll("[data-price]").forEach(el => {
  const price = PRICES[el.dataset.price];
  el.textContent = price ? `מחיר: ${price}` : "מחיר לפי בקשה";
});

// Announcement bar: filled from PROMO_BAR, and stays closed for a visitor who closed it.
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
const promo = document.querySelector(".promo");
if (promo && PROMO_BAR && store.get("promo-closed") !== PROMO_BAR.id) {
  promo.querySelector(".promo-text").textContent = PROMO_BAR.text;
  promo.querySelector(".promo-cta").textContent = PROMO_BAR.cta;
  const promoLink = promo.querySelector(".promo-link");
  if (PROMO_BAR.wa) promoLink.dataset.wa = PROMO_BAR.wa;
  else if (PROMO_BAR.href) promoLink.href = PROMO_BAR.href;
  promoLink.addEventListener("click", () => track("promo_bar_click", { promo_id: PROMO_BAR.id }));
  promo.querySelector(".promo-close").addEventListener("click", () => {
    promo.hidden = true;
    store.set("promo-closed", PROMO_BAR.id);
  });
  promo.hidden = false;
}

// Online booking (see BOOKING above). When it is on, buttons with data-book open the Cal.com calendar
// in a window over the page instead of WhatsApp. Without JavaScript, or before the calendar loads,
// the link opens the booking page in a new tab.
const bookUser = (BOOKING.username || new URLSearchParams(location.search).get("book-preview") || "").trim().replace(/^@/, "");
if (bookUser && /^[\w.-]+$/.test(bookUser)) {
  (function (C, A, L) { const p = (a, ar) => a.q.push(ar); const d = C.document; C.Cal = C.Cal || function () { const cal = C.Cal; const ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
  Cal("init", "studio", { origin: "https://cal.com" });
  Cal.ns.studio("ui", {
    theme: "light",
    hideEventTypeDetails: false,
    layout: "month_view",
    cssVarsPerTheme: { light: { "cal-brand": "#a8552f", "cal-brand-emphasis": "#8e4526", "cal-brand-text": "#ffffff" } },
  });
  document.querySelectorAll("[data-book]").forEach(el => {
    const kind = el.dataset.book;
    const slug = kind ? BOOKING.events[kind] : "";
    const link = slug ? `${bookUser}/${slug}` : bookUser;
    el.removeAttribute("data-wa");
    el.hidden = false;
    el.href = `https://cal.com/${link}`;
    el.target = "_blank";
    el.rel = "noopener";
    if (el.dataset.bookText) el.textContent = el.dataset.bookText;
    else if (kind && BOOKING.button) el.textContent = BOOKING.button;
    el.addEventListener("click", e => {
      track("booking_open", { booking_type: kind || "all", link_location: placeOf(el) });
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab, as asked
      e.preventDefault();
      Cal.ns.studio("modal", { calLink: link, config: { layout: "month_view", theme: "light" } });
      // If the calendar could not load (a blocker, a bad connection), open the booking page instead.
      setTimeout(() => { if (!document.querySelector("cal-modal-box")) open(el.href, "_blank", "noopener"); }, 6000);
    });
  });
  document.querySelectorAll("[data-book-lead]").forEach(el => { el.textContent = el.dataset.bookLead; });
  Cal.ns.studio("on", {
    action: "bookingSuccessfulV2",
    callback: () => {
      track("booking_request");
      track("generate_lead", { method: "booking" });
    },
  });
}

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
  // The site credit in the footer goes to the site builder, not to Sivan: tracked on its own, not as a lead.
  if (link.matches(".site-credit")) {
    track("site_credit_click", { link_location: "footer_credit" });
  } else if (link.matches("[data-wa], a[href*='wa.me']")) {
    track("whatsapp_click", { link_location: where, heard_from: heardFrom || "not_answered" });
    track("generate_lead", { method: "whatsapp", link_location: where });
  } else if (link.protocol === "tel:") {
    track("phone_click", { link_location: where });
    track("generate_lead", { method: "phone", link_location: where });
  } else if (link.matches(".google-reviews")) {
    track("google_reviews_click", { link_location: where });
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

// Newsletter popup: one email field and a consent box (the Israeli spam law asks for consent in advance).
// The address goes to the Brevo form in NEWSLETTER.formUrl, and Brevo sends the confirmation email.
const nl = document.querySelector(".nl");
const nlBackdrop = document.querySelector(".nl-backdrop");
const nlPreview = new URLSearchParams(location.search).has("nl-preview");
if (nl && (NEWSLETTER.formUrl || nlPreview)) {
  const DAY = 864e5;
  const closedAt = Number(store.get("nl-closed")) || 0;
  const done = store.get("nl-joined") === "1";
  const form = nl.querySelector(".nl-form");
  const msg = nl.querySelector(".nl-msg");
  nl.querySelector(".nl-title").textContent = NEWSLETTER.title;
  nl.querySelector(".nl-text").textContent = NEWSLETTER.text;
  form.querySelector("button[type=submit]").textContent = NEWSLETTER.button;
  let shown = false, contacted = false;
  const open = () => {
    if (shown || contacted || nav.classList.contains("open") || (lightbox && lightbox.open)) return;
    shown = true;
    nl.hidden = false;
    nlBackdrop.hidden = false;
    requestAnimationFrame(() => nl.classList.add("in"));
    // On a computer it opens in the middle of the screen, so the email field gets the focus.
    // On a phone it is a sheet at the bottom, and the keyboard should not jump up by itself.
    if (!phoneQuery.matches) form.EMAIL.focus({ preventScroll: true });
    track("popup_view", { popup: "newsletter" });
    removeEventListener("scroll", onScroll);
  };
  const close = () => {
    nl.classList.remove("in");
    nl.hidden = true;
    nlBackdrop.hidden = true;
    store.set("nl-closed", String(Date.now()));
  };
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 0 && scrollY / max > 0.5) open();
  };
  // Someone who already tapped WhatsApp or the phone is on their way: no popup for them.
  document.addEventListener("click", e => { const link = e.target.closest("[data-wa], a[href*='wa.me'], a[href^='tel:']"); if (link && !link.matches(".site-credit")) contacted = true; });
  const doneBtn = nl.querySelector(".nl-done");
  nl.querySelector(".nl-close").addEventListener("click", close);
  doneBtn.addEventListener("click", close);
  nlBackdrop.addEventListener("click", close);
  nl.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const email = form.EMAIL.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = "נראה שחסר משהו בכתובת המייל."; form.EMAIL.focus(); return; }
    if (!form.OPT_IN.checked) { msg.textContent = "כדי להצטרף צריך לסמן את תיבת ההסכמה."; form.OPT_IN.focus(); return; }
    if (form.email_address_check.value) return; // a bot
    if (!NEWSLETTER.formUrl) { msg.textContent = "תצוגה מקדימה: הטופס עוד לא מחובר ל-Brevo, אז לא נשלח כלום."; return; }
    const data = new URLSearchParams({ EMAIL: email, email_address_check: "", locale: "he", html_type: "simple" });
    form.querySelector("button[type=submit]").disabled = true;
    try {
      // Brevo does not let the site read its answer (no-cors), so a sent request counts as success.
      await fetch(NEWSLETTER.formUrl, { method: "POST", mode: "no-cors", body: data });
      // After signing up: a short thank-you with a clear close button in place of the form.
      [...form.children].forEach(el => { el.hidden = el !== msg && el !== doneBtn; });
      nl.querySelector(".nl-title").textContent = "תודה שנרשמת!";
      nl.querySelector(".nl-text").hidden = true;
      msg.textContent = NEWSLETTER.thanks;
      doneBtn.hidden = false;
      doneBtn.focus();
      store.set("nl-joined", "1");
      track("newsletter_signup", { method: "popup" });
      track("generate_lead", { method: "newsletter", link_location: "newsletter_popup" });
    } catch {
      msg.textContent = "משהו השתבש בשליחה. אפשר לנסות שוב, או לכתוב לי בוואטסאפ.";
      form.querySelector("button[type=submit]").disabled = false;
    }
  });
  if (nlPreview || (!done && Date.now() - closedAt > NEWSLETTER.quietDays * DAY)) {
    setTimeout(open, (nlPreview ? 1 : NEWSLETTER.delaySeconds) * 1000);
    addEventListener("scroll", onScroll, { passive: true });
  }
}
