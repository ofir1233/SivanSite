#!/usr/bin/env python3
"""Build the SEO landing pages from seo/pages/*.json.

    python3 seo/build.py          # check every page, then write the HTML
    python3 seo/build.py --check  # check only, write nothing

Each JSON file in seo/pages/ becomes <slug>.html in the site root, in the same
look as the hand-made workshop pages (styles.css + landing.css + landing.js).
The build also refreshes, in every page that has it, the footer link list, and
adds the new pages to sitemap.xml and llms.txt.

Before writing anything it runs quality checks so the site never gets thin or
duplicate pages (Google demotes those). If any check fails, nothing is written.
See seo/README.md.
"""
import html
import json
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEO = ROOT / "seo"
SITE = json.loads((SEO / "site.json").read_text(encoding="utf-8"))
BASE = SITE["base_url"]

MIN_WORDS = 350          # words of real copy (lead + summary + sections), FAQ not counted
MIN_FAQ = 4
MAX_SIMILARITY = 0.12    # share of 4-word phrases a page may have in common with another page
TITLE_MAX = 70
DESC_RANGE = (110, 170)

DEFAULT_AREA = [
    ["City", "מיתר"], ["City", "באר שבע"], ["City", "עומר"], ["City", "להבים"],
    ["AdministrativeArea", "הנגב"], ["AdministrativeArea", "מחוז הדרום"],
]

# ---------------------------------------------------------------- text helpers

LINK = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")
BOLD = re.compile(r"\*\*([^*]+)\*\*")


def esc(s):
    return html.escape(s, quote=True)


def inline(text):
    """Escape text, then turn [words](href) into links and **words** into bold."""
    links = []

    def keep(m):
        label, href = m.group(1), m.group(2)
        attrs = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
        links.append(f'<a href="{esc(href)}"{attrs}>{esc(label)}</a>')
        return f"\x00{len(links) - 1}\x00"

    out = BOLD.sub(r"<strong>\1</strong>", esc(LINK.sub(keep, text)))
    return re.sub("\x00(\\d+)\x00", lambda m: links[int(m.group(1))], out)


def plain(text):
    return BOLD.sub(r"\1", LINK.sub(r"\1", text))


def blocks(body):
    """A section body is a list of strings: a paragraph, or lines starting with "- " (a list)."""
    out = []
    for b in body:
        lines = [l.strip() for l in b.strip().split("\n") if l.strip()]
        if lines and all(l.startswith("- ") for l in lines):
            items = "\n".join(f"      <li>{inline(l[2:])}</li>" for l in lines)
            out.append(f"    <ul>\n{items}\n    </ul>")
        else:
            out.append(f"    <p>{inline(' '.join(lines))}</p>")
    return "\n".join(out)


def wa_link(text):
    return f"https://wa.me/{SITE['whatsapp']}?text=" + urllib.parse.quote(text, safe="")


def words(text):
    return re.findall(r"[\w֐-׿'\"-]+", text)


def shingles(text, n=4):
    w = [x.lower() for x in words(text)]
    return {" ".join(w[i:i + n]) for i in range(len(w) - n + 1)}


def strip_tags(s):
    return html.unescape(re.sub(r"<[^>]+>", " ", s))


def page_copy_from_html(src):
    """The readable copy of an existing page: the hero lead plus the article, without the FAQ."""
    lead = re.search(r'<p class="lead">(.*?)</p>', src, re.S)
    body = re.search(r'<article class="landing-body">(.*?)</article>', src, re.S)
    if not body:
        body = re.search(r"<main[^>]*>(.*?)</main>", src, re.S)
    text = (lead.group(1) if lead else "") + " " + (body.group(1) if body else "")
    text = re.sub(r'<div class="faq-list">.*?</div>\s*', " ", text, flags=re.S)
    return strip_tags(text)


HE_MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט",
             "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]


def he_date(iso):
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{d} ב{HE_MONTHS[m - 1]} {y}"


def image_size(path):
    try:
        from PIL import Image
        with Image.open(path) as im:
            return im.size
    except Exception:
        return (720, 720)

# ---------------------------------------------------------------- rendering


def ld_json(p):
    url = BASE + p["slug"] + ".html"
    img = BASE + p["image"]["src"] + ".jpg"
    graph = [{
        "@type": "WebPage",
        "@id": url,
        "url": url,
        "name": p["title"],
        "description": p["description"],
        "inLanguage": "he",
        "isPartOf": {"@id": BASE + "#website"},
        "about": {"@id": BASE + "#studio"},
        "primaryImageOfPage": img,
        "dateModified": p["lastmod"],
        "author": {"@id": BASE + "#sivan"},
        "speakable": {"@type": "SpeakableSpecification", "cssSelector": ["h1", ".landing-answer"]},
        "breadcrumb": {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": SITE["brand"], "item": BASE},
            {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url},
        ]},
    }]
    provider = {
        "@type": "LocalBusiness", "@id": BASE + "#studio", "name": "סטודיו חרס - סיוון נווה",
        "address": {"@type": "PostalAddress", "streetAddress": "צקלג 13",
                    "addressLocality": "מיתר", "addressCountry": "IL"},
        "telephone": "+972-50-980-9049", "url": BASE,
    }
    if p.get("kind", "service") == "guide":
        graph.append({
            "@type": "Article", "@id": url + "#article", "headline": p["h1"],
            "description": p["description"], "inLanguage": "he", "image": img,
            "dateModified": p["lastmod"], "mainEntityOfPage": {"@id": url},
            "author": {"@id": BASE + "#sivan"}, "publisher": {"@id": BASE + "#studio"},
        })
    else:
        area = p.get("area_served", DEFAULT_AREA)
        graph.append({
            "@type": "Service", "@id": url + "#service", "name": p["service_name"],
            "serviceType": p.get("service_type", "סדנת קרמיקה"),
            "description": p["description"], "provider": provider,
            "areaServed": [{"@type": t, "name": n} for t, n in area],
            "image": img, "url": url,
        })
        if p.get("audience"):
            graph[-1]["audience"] = {"@type": "PeopleAudience", "audienceType": p["audience"]}
    graph.append({
        "@type": "FAQPage", "@id": url + "#faq",
        "mainEntity": [{"@type": "Question", "name": plain(f["q"]),
                        "acceptedAnswer": {"@type": "Answer", "text": plain(f["a"])}}
                       for f in p["faq"]],
    })
    return json.dumps({"@context": "https://schema.org", "@graph": graph},
                      ensure_ascii=False, indent=1)


def footer_nav(indent="    "):
    lang = {"en.html": ' lang="en"'}

    def nav(label, items):
        links = "\n".join(f'{indent}  <a href="{h}"{lang.get(h, "")}>{esc(t)}</a>' for h, t in items)
        return f'{indent}<nav class="landing-foot-links" aria-label="{label}">\n{links}\n{indent}</nav>'
    out = nav("סדנאות", SITE["footer_links"])
    if SITE.get("footer_guides"):
        out += "\n" + nav("מדריכים", SITE["footer_guides"])
    return out


def facts_html(p):
    """Short label/value facts (place, length, who it suits...). Easy for Google and AI answers to quote."""
    if not p.get("facts"):
        return ""
    rows = "\n".join(f"      <div><dt>{esc(k)}</dt><dd>{inline(v)}</dd></div>" for k, v in p["facts"])
    return f'    <dl class="landing-facts">\n{rows}\n    </dl>'


def render(p):
    url = BASE + p["slug"] + ".html"
    img = p["image"]["src"]
    w, h = image_size(ROOT / (img + ".jpg"))
    wa = esc(wa_link(p["whatsapp_text"]))
    sections = "\n".join(f"    <h2>{esc(s['h2'])}</h2>\n{blocks(s['body'])}" for s in p["sections"])
    faq = "\n".join(f"      <details><summary>{esc(plain(f['q']))}</summary><p>{inline(f['a'])}</p></details>"
                    for f in p["faq"])
    names = dict(SITE["footer_links"] + SITE.get("footer_guides", []))
    related = " · ".join(f'<a href="{r}">{esc(names.get(r, r))}</a>' for r in p["related"])
    t, d = esc(p["title"]), esc(p["description"])
    return f"""<!doctype html>
<html lang="he" dir="rtl">
<head>
<!-- Built by seo/build.py from seo/pages/{p['slug']}.json. Edit the JSON, not this file. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:locale" content="he_IL">
<meta property="og:type" content="{'article' if p.get('kind') == 'guide' else 'website'}">
<meta property="og:site_name" content="סטודיו חרס - סיוון נווה">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}{img}.jpg">
<meta property="og:image:alt" content="{esc(p['image']['alt'])}">
<meta property="article:modified_time" content="{p['lastmod']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#F6EEDF">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="images/favicon.svg?v=2" type="image/svg+xml">
<link rel="icon" href="images/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="images/apple-touch-icon.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700&family=Frank+Ruhl+Libre:wght@500;700&family=Rubik:wght@400;500;600;700&family=Secular+One&display=swap">
<link rel="stylesheet" href="styles.css?v=16">
<link rel="stylesheet" href="landing.css?v=2">
<script type="application/ld+json">
{ld_json(p)}
</script>
</head>
<body>
<header class="top top-v2 top-solid is-scrolled">
  <div class="wrap top-row">
    <a class="brand" href="./" aria-label="סטודיו חרס, סיוון נווה. לדף הבית">
      <span class="logo-mark" aria-hidden="true"></span>
    </a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="תפריט">
      <span></span><span></span><span></span>
    </button>
    <nav id="site-nav" aria-label="ניווט ראשי">
      <span class="nav-side">
      <a href="./#about">עליי</a>
      <a href="./#workshops">סדנה למתחילים</a>
      <a href="./#courses">כרטיסייה</a>
      <a href="./#events">אירועים</a>
      </span>
      <span class="nav-side">
      <a href="./#couples">סדנה לשניים</a>
      <a href="./#business">לעסקים</a>
      <a href="./#gallery">גלריה</a>
      <a href="./#contact">יצירת קשר</a>
      </span>
    </nav>
    <a class="btn btn-small top-wa" href="{wa}" target="_blank" rel="noopener">וואטסאפ</a>
  </div>
</header>

<main class="landing">
  <nav class="crumbs" aria-label="מיקום באתר"><a href="./">{SITE['brand']}</a> › <span>{esc(p['crumb'])}</span></nav>
  <div class="landing-hero">
    <div>
      <p class="eyebrow">{esc(p['eyebrow'])}</p>
      <h1>{esc(p['h1'])}</h1>
      <p class="lead">{inline(p['lead'])}</p>
      <div class="actions">
        <a class="btn" href="{wa}" target="_blank" rel="noopener">לפרטים בוואטסאפ</a>
        <a class="btn btn-ghost google-reviews" href="{SITE['google_reviews']}" target="_blank" rel="noopener"><span aria-hidden="true">★★★★★</span> הביקורות בגוגל</a>
      </div>
    </div>
    <figure class="landing-photo"><picture><source srcset="{img}.webp" type="image/webp"><img src="{img}.jpg" alt="{esc(p['image']['alt'])}" width="{w}" height="{h}"></picture></figure>
  </div>

  <article class="landing-body">
    <p class="landing-answer"><strong>בקצרה:</strong> {inline(p['summary'])}</p>
{facts_html(p)}
{sections}

    <h2>שאלות נפוצות</h2>
    <div class="faq-list">
{faq}
    </div>

    <div class="landing-cta">
      <p>{esc(p['cta'])}</p>
      <a class="btn" href="{wa}" target="_blank" rel="noopener">שליחת הודעה בוואטסאפ</a>
      <a class="btn btn-ghost" href="tel:{SITE['phone_tel']}"><bdi dir="ltr">{SITE['phone_display']}</bdi></a>
    </div>
    <p class="landing-byline">נכתב על ידי <a href="./#about">סיוון נווה</a>, אמנית וקדרית, בעלת סטודיו חרס במיתר · עודכן ב-<time datetime="{p['lastmod']}">{he_date(p['lastmod'])}</time></p>
    <p class="landing-related">עוד בסטודיו: {related} · <a href="./">כל הסדנאות</a></p>
  </article>
</main>

<footer class="foot foot-full">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <img class="foot-logo" src="images/heres-logo-light.svg" alt="חרס by sivan" width="146" height="80">
      <p class="foot-motto">המקום שבו האמנות פוגשת את הנשמה</p>
      <div class="social" aria-label="רשתות חברתיות" role="group">
      <a href="https://www.instagram.com/claybysivan/" target="_blank" rel="noopener" aria-label="אינסטגרם"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg></a>
      <a href="https://www.facebook.com/profile.php?id=61577129723297" target="_blank" rel="noopener" aria-label="פייסבוק"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" fill="currentColor"/></svg></a>
      <a href="https://wa.me/972509809049" aria-label="וואטסאפ"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6z" fill="currentColor"/></svg></a>
      <a href="tel:+972509809049" aria-label="טלפון 050-9809049"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor"/></svg></a>
      <a href="https://waze.com/ul?q=%D7%A6%D7%A7%D7%9C%D7%92%2013%20%D7%9E%D7%99%D7%AA%D7%A8&amp;navigate=yes" target="_blank" rel="noopener" aria-label="ניווט ב-Waze"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8c0 1.6.5 3.1 1.3 4.3-.5.4-1.1.7-1.8.8.9 1.2 2.4 1.7 3.8 1.5A8 8 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9.5" cy="10" r="1" fill="currentColor"/><circle cx="14.5" cy="10" r="1" fill="currentColor"/><path d="M9 13.2c1.6 1.4 4.4 1.4 6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></a>
    </div>
    </div>
    <div class="foot-col" role="navigation" aria-label="ניווט בתחתית העמוד">
      <p class="foot-title">בסטודיו</p>
      <a href="./#workshops">סדנה למתחילים</a>
      <a href="./#courses">כרטיסייה ל-4 מפגשים</a>
      <a href="./#couples">סדנה לשניים</a>
      <a href="./#events">ימי הולדת וגיבוש</a>
      <a href="./#voucher">שובר מתנה</a>
      <a href="./#business">לעסקים</a>
      <a href="./#gallery">גלריה</a>
    </div>
    <div class="foot-col" role="navigation" aria-label="סדנאות לפי אירוע">
      <p class="foot-title">לפי אירוע</p>
      <a href="couples.html">סדנה לזוגות</a>
      <a href="pottery-wheel.html">סדנת אובניים</a>
      <a href="beginners.html">סדנה וחוג למתחילים</a>
      <a href="private-lesson.html">שיעור קרמיקה פרטי</a>
      <a href="kids.html">סדנת קרמיקה לילדים</a>
      <a href="family.html">סדנת הורה וילד</a>
      <a href="birthday.html">יום הולדת קרמיקה</a>
      <a href="bat-mitzvah.html">בת מצווה בקרמיקה</a>
      <a href="bachelorette.html">מסיבת רווקות</a>
      <a href="women.html">סדנה לנשים</a>
      <a href="team.html">גיבוש וערב צוות</a>
      <a href="teachers.html">גיבוש לצוות חינוך</a>
      <a href="corporate-gifts.html">מתנות קרמיקה לעובדים</a>
      <a href="gift-voucher.html">שובר מתנה</a>
      <a href="beer-sheva.html">סדנת קרמיקה באזור באר שבע</a>
      <a href="en.html" lang="en">English</a>
    </div>
    <div class="foot-col" role="navigation" aria-label="מדריכים">
      <p class="foot-title">מדריכים</p>
      <a href="first-workshop.html">מדריך לסדנה ראשונה</a>
      <a href="wheel-vs-handbuilding.html">אובניים או פיסול ביד?</a>
      <a href="price-guide.html">כמה עולה סדנת קרמיקה</a>
      <a href="kids-age.html">מגיל כמה קרמיקה</a>
      <a href="date-ideas-negev.html">רעיונות לדייט בדרום</a>
      <a href="birthday-ideas.html">רעיונות ליום הולדת</a>
      <a href="experience-gift.html">מתנה חווייתית לזוג</a>
    </div>
    <div class="foot-col">
      <p class="foot-title">מגיעים אליי</p>
      <a href="https://waze.com/ul?q=%D7%A6%D7%A7%D7%9C%D7%92%2013%20%D7%9E%D7%99%D7%AA%D7%A8&amp;navigate=yes" target="_blank" rel="noopener">צקלג 13, מיתר</a>
      <a href="tel:+972509809049"><bdi dir="ltr">050-9809049</bdi></a>
      <a href="https://wa.me/972509809049">הודעה בוואטסאפ</a>
    </div>
  </div>
  <p class="foot-copy">© <span id="year"></span> סטודיו חרס · סיוון נווה · <a class="admin-link" href="privacy.html">מדיניות פרטיות</a> · <a class="admin-link" href="/dashboard/" rel="nofollow">כניסת מנהל</a> · <a class="admin-link" href="/review/" rel="nofollow">אזור אישי</a></p>
  <p class="foot-credit">האתר נבנה על ידי <a href="https://nona-studios.com/" target="_blank" rel="noopener"><bdi>Nona Studio</bdi></a><span class="sep"> · </span><a class="site-credit" href="https://wa.me/972526923101?text=%D7%94%D7%99%D7%99%20Nonastudio%2C%20%D7%A8%D7%90%D7%99%D7%AA%D7%99%20%D7%90%D7%AA%20%D7%94%D7%90%D7%AA%D7%A8%20%D7%A9%D7%9C%20%D7%A1%D7%99%D7%95%D7%95%D7%9F%20%D7%95%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%90%D7%AA%D7%A8%20%D7%9B%D7%96%D7%94" target="_blank" rel="noopener">רוצים אתר כזה? דברו איתי בוואטסאפ</a></p>
</footer>
<script src="landing.js?v=4"></script>
</body>
</html>
"""

# ---------------------------------------------------------------- checks


REQUIRED = ["slug", "primary_keyword", "title", "description", "h1", "eyebrow", "crumb", "lead", "summary",
            "image", "whatsapp_text", "sections", "faq", "cta", "related", "lastmod"]


def check(pages):
    errors, warnings = [], []
    own = {p["slug"] + ".html" for p in pages}
    others = {f.name: f.read_text(encoding="utf-8") for f in ROOT.glob("*.html")
              if f.name not in own and 'class="landing' in f.read_text(encoding="utf-8")}
    seen_kw = {v.strip(): k for k, v in SITE["handmade_pages"].items()}
    seen_meta = {}
    for name, src in others.items():
        for tag in (r"<title>(.*?)</title>", r"<h1[^>]*>(.*?)</h1>", r'name="description" content="(.*?)"'):
            m = re.search(tag, src, re.S)
            if m:
                seen_meta[strip_tags(m.group(1)).strip()] = name
    corpus = {n: shingles(page_copy_from_html(s)) for n, s in others.items()}

    for p in pages:
        name = p.get("slug", "?") + ".html"
        e = lambda msg: errors.append(f"{name}: {msg}")
        missing = [k for k in REQUIRED if not p.get(k)]
        if p.get("kind", "service") != "guide" and not p.get("service_name"):
            missing.append("service_name")
        if missing:
            e("missing fields: " + ", ".join(missing))
            continue
        kw = p["primary_keyword"]
        if kw in seen_kw:
            e(f'primary keyword "{kw}" already belongs to {seen_kw[kw]}: two pages on one keyword compete with each other')
        seen_kw[kw] = name
        for field in ("title", "h1"):
            if kw not in p[field]:
                e(f'primary keyword "{kw}" is not in the {field}')
        if kw not in p["lead"] and kw not in " ".join(p["sections"][0]["body"]):
            e(f'primary keyword "{kw}" is not in the lead or the first section')
        if len(p["title"]) > TITLE_MAX:
            e(f"title is {len(p['title'])} characters; Google cuts it after about {TITLE_MAX}")
        if not DESC_RANGE[0] <= len(p["description"]) <= DESC_RANGE[1]:
            e(f"description is {len(p['description'])} characters; keep it {DESC_RANGE[0]}-{DESC_RANGE[1]}")
        for field in ("title", "h1", "description"):
            if p[field] in seen_meta:
                e(f"{field} is the same as on {seen_meta[p[field]]}")
            seen_meta[p[field]] = name
        copy = p["lead"] + " " + plain(p["summary"]) + " " + " ".join(plain(b) for s in p["sections"] for b in s["body"] + [s["h2"]])
        n = len(words(copy))
        if n < MIN_WORDS:
            e(f"only {n} words of copy (lead, summary, sections); write at least {MIN_WORDS} so the page is not thin")
        sw = len(words(plain(p["summary"])))
        if not 25 <= sw <= 90:
            e(f"summary is {sw} words; keep it 25-90, a direct answer AI assistants can quote")
        if kw not in p["summary"]:
            e(f'primary keyword "{kw}" is not in the summary')
        if p.get("kind", "service") != "guide" and len(p.get("facts", [])) < 3:
            e("add at least 3 facts (place, length, who it suits...)")
        if len(p["faq"]) < MIN_FAQ:
            e(f"only {len(p['faq'])} questions; add at least {MIN_FAQ}")
        sh = shingles(copy)
        for other, osh in corpus.items():
            if sh and osh:
                common = len(sh & osh) / min(len(sh), len(osh))
                if common > MAX_SIMILARITY:
                    e(f"{common:.0%} of its phrases also appear on {other}; rewrite it in its own words")
        corpus[name] = sh
        if not (ROOT / (p["image"]["src"] + ".jpg")).exists():
            e(f"image {p['image']['src']}.jpg not found")
        elif not (ROOT / (p["image"]["src"] + ".webp")).exists():
            warnings.append(f"{name}: no .webp next to {p['image']['src']}.jpg")
        text = json.dumps(p, ensure_ascii=False)
        for href in [m.group(2) for m in LINK.finditer(text)] + p["related"]:
            if href.startswith(("http", "tel:", "#")):
                continue
            target = href.split("#")[0] or "index.html"
            if not (ROOT / target).exists() and target not in own:
                e(f"link to {href}: no such page")
        if len(p["related"]) < 2:
            e("link to at least 2 related pages")
    for h, _ in SITE["footer_links"] + SITE.get("footer_guides", []):
        if not (ROOT / h).exists() and h not in own:
            errors.append(f"site.json: footer link {h} has no page")
    return errors, warnings

# ---------------------------------------------------------------- site-wide updates


def update_footers():
    pat = re.compile(r'( *)<nav class="landing-foot-links" aria-label="סדנאות">.*?</nav>'
                     r'(?:\n *<nav class="landing-foot-links" aria-label="מדריכים">.*?</nav>)?', re.S)
    changed = []
    for f in sorted(ROOT.glob("*.html")):
        src = f.read_text(encoding="utf-8")
        new = pat.sub(lambda m: footer_nav(m.group(1)), src)
        if new != src:
            f.write_text(new, encoding="utf-8")
            changed.append(f.name)
    home = ROOT / "index.html"
    src = home.read_text(encoding="utf-8")
    lang = {"en.html": ' lang="en"'}

    def col(label, title, items):
        links = "\n".join(f'      <a href="{h}"{lang.get(h, "")}>{esc(t)}</a>' for h, t in items)
        return (f'    <div class="foot-col" role="navigation" aria-label="{label}">\n'
                f'      <p class="foot-title">{title}</p>\n{links}\n    </div>')
    cols = col("סדנאות לפי אירוע", "לפי אירוע", SITE["footer_links"])
    if SITE.get("footer_guides"):
        cols += "\n" + col("מדריכים", "מדריכים", SITE["footer_guides"])
    pat = re.compile(r' *<div class="foot-col" role="navigation" aria-label="סדנאות לפי אירוע">.*?</div>'
                     r'(?:\n *<div class="foot-col" role="navigation" aria-label="מדריכים">.*?</div>)?', re.S)
    # every page carries the home page's footer columns since the 2026 redesign
    for f in sorted(ROOT.glob("*.html")):
        src = f.read_text(encoding="utf-8")
        new = pat.sub(lambda m: cols, src)
        if new != src:
            f.write_text(new, encoding="utf-8")
            changed.append(f.name)
    return changed


def update_sitemap(pages):
    path = ROOT / "sitemap.xml"
    src = path.read_text(encoding="utf-8")
    for p in pages:
        loc = BASE + p["slug"] + ".html"
        entry = (f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{p['lastmod']}</lastmod>\n"
                 f"    <image:image><image:loc>{BASE}{p['image']['src']}.jpg</image:loc></image:image>\n  </url>\n")
        old = re.compile(r"  <url>\n    <loc>" + re.escape(loc) + r"</loc>.*?</url>\n", re.S)
        src = old.sub(lambda m: entry, src) if old.search(src) else src.replace("</urlset>", entry + "</urlset>")
    path.write_text(src, encoding="utf-8")


def update_llms(pages):
    path = ROOT / "llms.txt"
    src = path.read_text(encoding="utf-8")
    lines = "\n".join(f"- [{p['crumb']}]({BASE}{p['slug']}.html): {plain(p['summary'])}" for p in pages)
    block = f"<!-- seo/build.py pages -->\n{lines}\n<!-- /seo/build.py pages -->"
    pat = re.compile(r"<!-- seo/build.py pages -->.*?<!-- /seo/build.py pages -->", re.S)
    if pat.search(src):
        src = pat.sub(lambda m: block, src)
    else:
        src = src.replace("\n\n## שאלות נפוצות", "\n" + block + "\n\n## שאלות נפוצות", 1)
    path.write_text(src, encoding="utf-8")


def write_manifest(pages):
    """seo/manifest.json: the list of landing pages that the private dashboard reads to track each one."""
    out = []
    for path, kw in SITE["handmade_pages"].items():
        if path == "index.html":
            continue
        kind = "guide" if path == "wheel-vs-handbuilding.html" else "service"
        out.append({"path": path, "name": SITE.get("handmade_names", {}).get(path, path), "kind": kind,
                    "primary": kw, "secondary": [], "src": "hand"})
    for p in pages:
        out.append({"path": p["slug"] + ".html", "name": p["crumb"], "kind": p.get("kind", "service"),
                    "primary": p["primary_keyword"], "secondary": p.get("secondary_keywords", []),
                    "geo_question": p.get("geo_question", ""), "lastmod": p["lastmod"], "src": "build"})
    data = {"site": BASE, "pages": out, "planned": SITE.get("planned", [])}
    (SEO / "manifest.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def main():
    files = sorted(f for f in (SEO / "pages").glob("*.json") if not f.name.startswith("_"))
    pages = [json.loads(f.read_text(encoding="utf-8")) for f in files]
    for f, p in zip(files, pages):
        if p.get("slug") != f.stem:
            sys.exit(f"{f.name}: slug must be \"{f.stem}\" (the file name)")
    errors, warnings = check(pages)
    for w in warnings:
        print("warning:", w)
    if errors:
        print("\n".join("error: " + x for x in errors))
        sys.exit(f"\n{len(errors)} problem(s). Nothing was written.")
    print(f"{len(pages)} page(s) passed the checks.")
    if "--check" in sys.argv:
        return
    for p in pages:
        (ROOT / f"{p['slug']}.html").write_text(render(p), encoding="utf-8")
        print("wrote", p["slug"] + ".html")
    update_sitemap(pages)
    write_manifest(pages)
    update_llms(pages)
    print("footer links refreshed in:", ", ".join(update_footers()) or "none")


if __name__ == "__main__":
    main()
