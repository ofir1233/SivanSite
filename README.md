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
- **Sivan's photos:** `images/sivan.jpg` (the small round one), `images/sivan-studio.jpg` (About) and `images/sivan-flowers.jpg` (next to the contact details).
- **Texts:** all texts are in `index.html`.
- **FAQ:** each question and its answer are written in the list near the bottom of `index.html`, in the FAQPage block near the top (for Google), and in `llms.txt`. Change all three.
- **Phone / WhatsApp number:** `WHATSAPP` in `site.js`, and in `index.html` search for `9049` and change the number in every match (call links, the visible number and the Google block at the top, each written a little differently).
- **WhatsApp messages:** the ready text of each button is its `data-wa` in `index.html`; `&#10;` starts a new line.

## Analytics and Google

- **Google Analytics 4:** paste the Measurement ID (looks like `G-AB12CD34EF`) into `GA4_ID` at the top of `site.js`.
  While it is empty nothing is loaded. Events sent: `whatsapp_click` and `phone_click` (with `link_location`, the part of the page),
  `generate_lead` for both (mark it as a key event in GA4), and `heard_about_us` when a visitor answers "איך שמעת עלינו?".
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
