# leslieschreiber.com

Static redesign of the Leslie Schreiber, P.A. website.

- `docs/` is the finished site. Any static host can serve it as is.
- `content/` holds the practice pages, blog posts and legal disclaimer, imported from the previous WordPress site.
- `src/` holds the styles, script, fonts and images.
- `src/live.js` runs the moving parts of the home page: the paper mobile, the agreement checklist, the birth counter and the thread. The page still works without it.
- `build.mjs` holds the page templates, home page copy, phone, email and FAQ.

After changing anything, rebuild `docs/` (Node 18 or later, no packages needed):

```bash
node build.mjs
```

Page addresses match the previous site, so existing links and search results keep working.
Motion stops for visitors who ask their device for reduced motion.
Fonts are Libre Caslon Condensed and Instrument Sans (SIL Open Font License, see `src/fonts/LICENSE.txt`).

## Staging

`wrangler.jsonc` tells Cloudflare to serve the `docs` folder. Each push to the working branch updates the staging site.

## Search (SEO)

- `content/seo.txt` holds the search title, description and topic for every page. A new article needs a line here.
- `content/old-addresses.txt` lists addresses from the old WordPress site. The build turns them into redirects in `docs/_redirects`, which Cloudflare Pages reads.
- Each photo in `src/img` has two smaller WebP copies (`name-700.webp`, `name-1400.webp`). A new photo needs them too.
