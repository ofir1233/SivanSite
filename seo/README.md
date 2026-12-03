# SEO landing pages

One template, one JSON file per page. `python3 seo/build.py` turns every `seo/pages/<slug>.json`
into `<slug>.html` in the site root, in the same look as the hand-made workshop pages.

```bash
python3 seo/build.py --check   # check only
python3 seo/build.py           # check, then write the pages
```

The build also:
- refreshes the footer link list (`footer_links` in `seo/site.json`) on every workshop page, so each new page gets links from the whole site;
- adds or updates the page in `sitemap.xml` (with its image and `lastmod`);
- lists it in `llms.txt` for AI assistants;
- writes Google's structured data: `WebPage` + breadcrumbs, `Service` (or `Article` for a guide) and `FAQPage`.

## Adding a page

1. Copy one of the files in `seo/pages/` and rename it: the file name is the address (`kids.json` becomes `kids.html`). Use English, lowercase, hyphens.
2. Fill it in. `kind` is `service` (something people book) or `guide` (an article that answers a question).
3. Add the page to `footer_links` in `seo/site.json` if it should appear in the footer.
4. Run the build. Fix what it reports, then commit and push.

Text fields take `[words](page.html)` for a link and `**words**` for bold. In `sections[].body`, each string is a paragraph;
a string whose lines all start with `- ` is a bulleted list.

## The checks (why a page can be refused)

Google demotes sites that publish many near-identical pages, so the build refuses to write anything if a page:
- has the same `primary_keyword` as another page (existing hand-made pages are listed in `seo/site.json` under `handmade_pages`). One keyword, one page;
- does not have its primary keyword in the title, the H1, and the lead or first section;
- has fewer than 350 words of its own copy, or fewer than 4 questions;
- shares more than 12% of its phrases with any other page (copy-paste with the city name swapped fails here);
- has a title over 70 characters, a description outside 110-170 characters, or a title/H1/description already used elsewhere;
- links to a page or image that does not exist.

Only write facts that are true about the studio. Prices, ages and group sizes that are not on the site should be checked with Sivan first.

Generated pages start with a comment saying they come from the JSON: edit the JSON, not the HTML, or the next build overwrites the change.
