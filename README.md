# SIVAN NAVE – website

The site of Sivan Nave, ceramics made by hand in Meitar. Hebrew, right to left. Plain HTML, CSS and a little
JavaScript: no build step, it runs on any static host (GitHub Pages today, with the `CNAME` for heresbysivan.com).

Two rooms, one brand: the **atelier** (collection, commissions, about) comes first, and the **studio** (workshops)
has its own page. WhatsApp appears only on the studio page; the atelier uses inquiry forms.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `collection.html` | The collection, with filters |
| `piece.html?p=<id>` | One piece (filled in from `pieces.js`) |
| `commissions.html` | Commissions, with the request form and budget range |
| `about.html` | About Sivan |
| `studio.html` | The studio: workshops, how it works, gallery, testimonials, gift voucher, FAQ |
| `contact.html` | Contact: form for the atelier, WhatsApp for workshops |
| `404.html` | Page not found |

## Preview on this PC

```bash
python -m http.server 8780
```

Then open http://127.0.0.1:8780

## Easy edits

- **Pieces in the collection:** `pieces.js`. Each piece has a name, category, price, size, material, a short story and
  its photos. Instructions are at the top of the file. Use real photos of Sivan's work only.
- **Workshop prices:** `prices.js`. `null` shows "מחיר לפי בקשה".
- **Where forms are sent:** `site.js`, at the top. Put Sivan's email in `CONTACT_EMAIL`. Optionally set
  `FORM_ENDPOINT` to a form service (for example Formspree) so forms send without opening the visitor's email app.
- **WhatsApp number:** `WHATSAPP` in `site.js`, and the phone number in `contact.html` (search for `9049`).
- **WhatsApp messages:** each button's ready text is its `data-wa` attribute in `studio.html` or `contact.html`;
  `&#10;` starts a new line.
- **Header and footer** are repeated in every page. A change to the menu or footer is made in each `.html` file.
- **FAQ:** each question is written twice in `studio.html`: in the list, and in the FAQPage block in the `<head>` (for Google).

## Images

- `images/studio/`, `images/sivan-*.jpg`, `images/door.jpg`, `media/`: real photos and video from the studio.
- `images/work/`: crops of Sivan's real pieces from the studio photos, used in the collection until the photo day.
- `images/atmosphere/`: AI mood images, **not Sivan's work**. They show a small "תמונת אווירה" tag on the site.
  See `images/atmosphere/README.md` for where each one is used and how to replace it.

## Brand

Colours: chalk `#F1F0EC`, loess `#D8D1C3`, saltbush `#A3A796`, ash `#8A8A80`, basalt `#22211E`, and copper `#2E6B6C`
(studio only). Fonts: Bellefair for headings, Assistant for text (Google Fonts, OFL).

## Live site

The site is live on GitHub Pages at https://heresbysivan.com/. A change pushed to `main` goes online within a few
minutes; browsers may keep the old version for up to 10 minutes.
