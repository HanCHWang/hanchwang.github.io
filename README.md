# Han Wang · Academic homepage

Astro static site for [hanchwang.github.io](https://hanchwang.github.io/).

## Development

- Install dependencies with `npm ci` using Node.js 20.3 or newer on an Astro 5 supported release.
- Run `npm run dev` to work locally or `npm run build` for the production files in `dist/`.
- Run `npm run preview:offline` and open `offline/index.html` for a local file preview. Keep the preview folder together. Use `dist/` for HTTP hosting.
- The existing Pages workflow builds on pushes to main or master. A regular build uses the checked-in publication data.

## Languages

English uses the existing URLs. Chinese pages use the same components under `/zh/`, with routes in `src/pages/zh/[...path].astro`. The local Chinese preview starts at `offline/zh.html`. When adding a news item, include its date, English text in `text` and Chinese text in `zh`. Paper titles and citations remain in the original language.

## Editing content

- Profile, email and social links live in `src/components/Profile.astro`. The footer has a separate email link. Check the structured data and experience section in `src/pages/index.astro` when updating affiliations.
- Edit `src/data/news.json`, `research-pillars.json` and `supervision.json` for their respective sections.
- See [publication data](src/data/publications.README.md) for the ORCID refresh command and manual edits. The selected IDs in `src/pages/index.astro` refer to the same merged data as the publication list.
- The skiing and climbing animation in `public/alpine.js` respects reduced motion and pauses when the page is hidden. Its desktop margins match the 800px reading column in `src/styles/global.css`.

## CV and pinned news

- Add `"pinned": true` to an item in `src/data/news.json` to show it above the five most recent regular updates. Pinned items follow the file order. Remove the field to unpin.
- `npm run build` generates `dist/cv.pdf` and both CV pages from the merged publication list. Never copy a static PDF into `public/cv.pdf`. An accepted journal paper awaiting publication uses `"category": "journal"` and `"note": "Accepted"` without a publication year. When the issue is available, remove that note and set the year, volume, article number and DOI.
- CV-only manuscripts, category assignments and equal contributions live in `src/data/cv.ts`. Service and supervision use the same data as the website. The PDF template is `src/pages/cv.pdf.ts`.
- Publish the source to `main` and the built site including `cv.pdf` and `.nojekyll` to the existing Pages branch `master`.

## Credits

The layout, glass styling and mountain footer are adapted from
[Rongsheng Wang’s homepage](https://github.com/w-r-s/w-r-s.github.io).
The locally hosted Outfit fonts are distributed with their [OFL license](public/fonts/Outfit-OFL.txt).

Mobile pages use two self-hosted [LXGW WenKai Regular v1.530](https://github.com/lxgw/LxgwWenKai/releases/tag/v1.530) web subsets under the [SIL OFL](public/fonts/WenKai-OFL.txt). Desktops prefer the original system KaiTi when available. After adding Chinese characters, install `fonttools[woff]` in a Python environment and run `python3 scripts/subset-wenkai.py /path/to/LXGWWenKai-Regular.ttf` before building. Commit both updated WOFF2 files with the content.
