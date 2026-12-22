# Sivan Nave Ceramics – website

A one-page site in Hebrew for Sivan Nave's ceramics studio in Meitar. Plain HTML, CSS and a
little JavaScript: no build step, it runs on any static host.

## Preview on this PC

```bash
python -m http.server 8780
```

Then open http://127.0.0.1:8780

## Easy edits

- **Prices:** open `site.js` and fill in `PRICES`. `null` shows "מחיר לפי בקשה" (price on request).
  After filling a price, change that card's button "לפרטים ומחיר" to "לפרטים ולהרשמה" in `index.html`, and in its `data-wa` text "ואשמח לפרטים ולמחיר" to "ואשמח לפרטים".
- **Opening videos:** phones play `media/studio.mp4` with `media/studio-poster.jpg` as its still; wider screens play `media/walk-1.mp4`, `walk-2.mp4` and `walk-3.mp4` side by side,
  with `walk-1.jpg` to `walk-3.jpg` as stills. To swap one, save the new file under the same name. Visitors can stop them with the pause button in the corner of the opening.
- **Gallery:** real photos from the studio in `images/studio/`. To swap one, save a new photo under the same name.
  Each photo has a short caption and a longer `alt` description (read aloud to blind visitors), both in `index.html`. Tapping a photo opens it large, so a new photo looks best at about 1080px on its long side.
- **Sivan's photos:** `images/sivan.jpg` (the small round one), `images/sivan-studio.jpg` (About), shown as a stack of film prints with `images/studio/glazes.jpg` and `images/studio/piece-blue-bowl.jpg` (swap a print in `index.html`; the date stamps and captions are there too) and `images/sivan-flowers.jpg` (next to the contact details).
- **Texts:** all texts are in `index.html`.
- **FAQ:** each question and its answer are written in the list near the bottom of `index.html`, in the FAQPage block near the top (for Google), and in `llms.txt`. Change all three.
- **Phone / WhatsApp number:** `WHATSAPP` in `site.js`, and in `index.html` search for `9049` and change the number in every match (call links, the visible number and the Google block at the top, each written a little differently).
- **WhatsApp messages:** the ready text of each button is its `data-wa` in `index.html`; `&#10;` starts a new line.

## Announcement bar and newsletter

- **Announcement bar (the thin line at the top):** `PROMO_BAR` in `site.js` holds its text, the link words and the WhatsApp message it opens.
  Change `id` whenever you change the text, so visitors who closed the old one see the new one. `PROMO_BAR = null` hides it.
- **Newsletter popup:** `NEWSLETTER` in `site.js`. It stays off until `formUrl` holds the address of the Brevo signup form.
  To see it before that, open the site with `?nl-preview` at the end of the address. It shows after 8 seconds or half a page of scrolling,
  never to someone who already tapped WhatsApp or the phone, and not again for 14 days after it was closed.
- **Spam law:** the consent box is not ticked in advance, and Brevo should be set to double opt-in. Every newsletter needs the word
  "פרסומת" at the start of its subject, the studio's name and address, and an unsubscribe link.
- **Events sent:** `promo_bar_click`, `popup_view`, `newsletter_signup` (mark it as a key event in GA4), and `generate_lead` with `method: newsletter`.

## Online booking (Cal.com)

- Settings and code: `booking.js` (loaded by `index.html` after `site.js`, and by `landing.js` on the workshop pages).
- While `BOOKING.username` is empty, nothing changes: every button opens WhatsApp as before.
- Put Sivan's Cal.com username there to switch it on. On the home page the buttons marked `data-book` open her
  calendar over the page (`data-book="workshop"` opens that event type, `data-book=""` the list of all of them).
  On the workshop pages a "לבחירת מועד" button is added before the WhatsApp button, by `BOOKING.pages`.
- The slug of each event type is in `BOOKING.events` and must match its URL in Cal.com. If one is wrong,
  the window closes and the visitor goes to WhatsApp with that workshop's message (event `booking_unavailable`).
- If the calendar script is blocked (an ad blocker), the button opens the Cal.com booking page in a new tab.
- The answer to "איך שמעת עלינו?" is put into the booking's notes.
- Before switching on, try it with `?book-preview=USERNAME` at the end of any page's address.
- Events sent: `booking_open`, `booking_request` plus `generate_lead` with `method: booking`, `booking_unavailable`.

## Analytics and Google

- **Google Analytics 4:** paste the Measurement ID (looks like `G-AB12CD34EF`) into `GA4_ID` at the top of `site.js`.
  While it is empty nothing is loaded. Events sent: `whatsapp_click` and `phone_click` (with `link_location`, the part of the page),
  `generate_lead` for both (mark it as a key event in GA4), and `heard_about_us` when a visitor answers "איך שמעת עלינו?".
- **Our own visits are not measured:** open `https://heresbysivan.com/?sivan-us=1` once in each browser we use (`?sivan-us=0` undoes it). Automated browsers
  and local previews are never measured. A private window keeps no mark. Never send this link to a customer. The rule (`OURS`) is written in `site.js`, `landing.js` and `thanks.html`.
- **"איך שמעת עלינו?":** the choice in the contact section is added to the end of every WhatsApp message ("שמעתי עלייך דרך: ...").
- **Search Console:** `robots.txt` and `sitemap.xml` are in the root. Verify the site with a DNS record (Domain property),
  or paste Google's HTML tag where the comment in the `<head>` of `index.html` says. Update `<lastmod>` in `sitemap.xml` after big changes.
- **Instagram bio link:** `https://heresbysivan.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio`

## Google and AI assistants (SEO)

- **Google block at the top of `index.html`:** describes the studio, Sivan and the four workshops for Google and AI assistants. If a workshop, the phone or the address changes, change it there too.
- **`llms.txt`:** a short plain-text summary of the studio for AI assistants (ChatGPT, Claude, Perplexity and others). Keep it in step with the site: workshops, FAQ, phone and address.
- **`robots.txt`:** lets every search engine and AI assistant read the site. Do not add `Disallow` lines for them, or the studio stops showing up in their answers.

## Live site

The site is live on GitHub Pages at https://heresbysivan.com/. A change pushed to the `main` branch goes online
within a few minutes, and browsers may keep showing the old version for up to 10 minutes, so reload (or open a private window)
to check. A custom domain (for example `sivan-ceramics.co.il`) can be connected in the repository's Pages settings; then change
the three full addresses at the top of `index.html` (canonical, og:url and og:image).

## Workshop pages (for Google and AI search)

Each workshop has its own page, so Google and AI assistants find the studio when people search for a specific thing ("סדנת אובניים לזוג", "יום הולדת קרמיקה", "שובר מתנה סדנת קרמיקה"):
`couples.html`, `beginners.html`, `birthday.html`, `bachelorette.html`, `team.html`, `gift-voucher.html`, and `en.html` in English.
They share `landing.css` (look) and `landing.js` (Google Analytics clicks). Each page has its questions written twice: in the visible list and in the block at the top (`FAQPage`). Change both.
When prices are decided, add them to these pages too: AI assistants answer "how much does it cost" from pages that state a price.
