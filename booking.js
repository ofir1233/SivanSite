// ---- Online booking (Cal.com) ---------------------------------------------
// Loaded on every page: by index.html after site.js, and by landing.js on the workshop pages.
//
// It stays OFF while username is empty: every button keeps opening WhatsApp, exactly as before.
// Once Sivan has a Cal.com account, put her username here (the word after cal.com/ in her link).
// The booking buttons then open her calendar over the page: the visitor picks a free time and sends a
// request, Sivan approves it with one click, and the visitor gets a confirmation email.
// To try it before switching it on, open any page with ?book-preview=USERNAME at the end of the address.
const BOOKING = {
  username: "",
  // The "URL" (slug) of each event type in Cal.com. Must match exactly, or the button falls back to WhatsApp.
  events: {
    workshop: "beginners",      // סדנה למתחילים
    course: "four-sessions",    // כרטיסייה ל-4 מפגשים (קובעים את המפגש הראשון)
    event: "group-event",       // ימי הולדת וגיבוש
    couples: "wheel-for-two",   // סדנת אובניים לשניים
  },
  button: "לבחירת מועד",          // text of the workshop buttons when booking is on
  // Workshop pages: which event type each page books. Pages not listed keep WhatsApp only.
  pages: {
    beginners: "workshop", "first-workshop": "workshop", "pottery-wheel": "workshop", "wheel-vs-handbuilding": "workshop",
    women: "workshop", family: "workshop", "kids-age": "workshop", "price-guide": "workshop", "beer-sheva": "workshop",
    couples: "couples", "date-ideas-negev": "couples", "private-lesson": "couples",
    birthday: "event", "birthday-ideas": "event", bachelorette: "event", "bat-mitzvah": "event",
    kids: "event", team: "event", teachers: "event",
  },
};
// ---------------------------------------------------------------------------

(() => {
  const user = (BOOKING.username || new URLSearchParams(location.search).get("book-preview") || "").trim().replace(/^@/, "");
  if (!/^[\w.-]+$/.test(user)) return; // off: nothing on the page changes

  const page = location.pathname.split("/").pop().replace(".html", "") || "index";
  const send = (name, params = {}) => { if (typeof gtag === "function") gtag("event", name, params); };
  const where = el => (typeof placeOf === "function" ? placeOf(el) : `${page}_page`);

  // Workshop pages: add a booking button before each big WhatsApp button, which becomes the second choice.
  const pageKind = BOOKING.pages[page];
  if (pageKind && !document.querySelector("[data-book]")) {
    document.querySelectorAll(".landing a.btn[href*='wa.me']:not(.btn-small)").forEach(wa => {
      const book = document.createElement("a");
      book.className = "btn";
      book.dataset.book = pageKind;
      book.href = wa.href; // the WhatsApp message stays the fallback
      book.textContent = BOOKING.button;
      wa.before(book);
      wa.classList.add("btn-ghost");
    });
    const cta = document.querySelector(".landing-cta p");
    if (cta) cta.textContent = "רוצים לקבוע? בחרו מועד פנוי ביומן ואאשר לכם במייל, או כתבו לי בוואטסאפ.";
  }
  const buttons = [...document.querySelectorAll("[data-book]")];
  if (!buttons.length) return;

  // Cal.com's own loader (from its embed code).
  (function (C, A, L) { const p = (a, ar) => a.q.push(ar); const d = C.document; C.Cal = C.Cal || function () { const cal = C.Cal; const ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
  Cal("init", "studio", { origin: "https://cal.com" });
  const cal = Cal.ns.studio;
  cal("ui", {
    theme: "light",
    hideEventTypeDetails: false,
    layout: "month_view",
    cssVarsPerTheme: { light: { "cal-brand": "#a8552f", "cal-brand-emphasis": "#8e4526", "cal-brand-text": "#ffffff" } },
  });

  // Is the calendar script there? "failed" when a blocker or a bad connection stops it.
  let state = "loading", pending = null, lastOpen = 0, current = null;
  const script = document.querySelector("script[src='https://app.cal.com/embed/embed.js']");
  script?.addEventListener("load", () => { state = "ready"; });
  script?.addEventListener("error", () => {
    state = "failed";
    send("booking_unavailable", { reason: "script_blocked" });
    if (pending) location.href = pending.href; // a visitor is waiting: take them to the booking page itself
  });

  const closeModals = () => {
    document.querySelectorAll("cal-modal-box").forEach(box => box.remove());
    document.body.style.overflow = "";
  };

  buttons.forEach(el => {
    const kind = el.dataset.book;
    const slug = kind ? BOOKING.events[kind] : "";
    const link = slug ? `${user}/${slug}` : user;
    el.dataset.waFallback = el.href.includes("wa.me") ? el.href : `https://wa.me/972509809049`;
    el.removeAttribute("data-wa");
    el.hidden = false;
    el.href = `https://cal.com/${link}`;
    el.target = "_blank";
    el.rel = "noopener";
    el.querySelectorAll(".sr-only").forEach(hint => hint.remove()); // the "(בוואטסאפ)" hint for screen readers
    if (el.dataset.bookText) el.textContent = el.dataset.bookText;
    else if (kind && BOOKING.button) el.textContent = BOOKING.button;

    el.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; // opening in a new tab, as asked
      if (state === "failed") return;                                    // the link itself opens the booking page
      e.preventDefault();
      if (Date.now() - lastOpen < 1500) return;                          // a double tap opens one window, not two
      lastOpen = Date.now();
      send("booking_open", { booking_type: kind || "all", link_location: where(el) });
      // The answer to "how did you hear about us?" goes into the booking's notes.
      const heard = typeof heardFrom === "string" && heardFrom ? `שמעתי עלייך דרך: ${heardFrom}` : "";
      current = el;
      if (state === "loading") pending = el;
      cal("modal", { calLink: link, config: { layout: "month_view", theme: "light", ...(heard && { notes: heard }) } });
    });
  });

  cal("on", { action: "linkReady", callback: () => { pending = null; } });
  // A wrong event-type address shows an error inside the window: close it and fall back to WhatsApp.
  cal("on", {
    action: "linkFailed",
    callback: () => {
      pending = null;
      closeModals();
      send("booking_unavailable", { reason: "link_failed", link_location: current ? where(current) : page });
      if (current) location.href = current.dataset.waFallback;
    },
  });
  cal("on", {
    action: "bookingSuccessfulV2",
    callback: () => {
      send("booking_request", { booking_type: current?.dataset.book || "all" });
      send("generate_lead", { method: "booking", link_location: current ? where(current) : page });
    },
  });

  document.querySelectorAll("[data-book-lead]").forEach(el => { el.textContent = el.dataset.bookLead; });
})();
