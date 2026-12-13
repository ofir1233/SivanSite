// Workshop pages: same Google Analytics property as the main site (GA4_ID in site.js),
// with the same events for WhatsApp, phone and Google-review clicks.
const GA4_ID = "G-BEPMNPRQSJ";
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
const tag = document.createElement("script");
tag.async = true;
tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
document.head.append(tag);
gtag("js", new Date());
gtag("config", GA4_ID);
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
