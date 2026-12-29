# leslieschreiber.com

Static redesign of the Leslie Schreiber, P.A. website.

- `docs/` is the finished site. Any static host can serve it as is.
- `content/` holds the practice pages, blog posts and legal disclaimer, imported from the previous WordPress site.
- `src/` holds the styles, script, fonts and images.
- `src/live.js` runs the moving parts of the home page: the paper mobile, the family map, the birth counter and the thread. The page still works without it.
- `build.mjs` holds the page templates, home page copy, phone, email and FAQ.

After changing anything, rebuild `docs/` (Node 18 or later, no packages needed):

```bash
node build.mjs
```

Page addresses match the previous site, so existing links and search results keep working.
Motion stops for visitors who ask their device for reduced motion, and anyone can pause it with the button on the home page.
Fonts are Libre Caslon Condensed and Instrument Sans (SIL Open Font License, see `src/fonts/LICENSE.txt`).
