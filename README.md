# joffrey-agency-partner

A one-page site for Joffrey Getalada, a senior Shopify Plus developer in Cebu, Philippines, who works white-label for agencies in the UK, Australia, New Zealand and the US.

Main portfolio: https://portfolio-lyart-tau-55.vercel.app/

## Stack

- Next.js (App Router, static output), React, TypeScript
- Fonts: Geist (body) and Instrument Serif italic (display)
- Hero globe: [cobe](https://github.com/shuding/cobe) (WebGL), loaded after first paint, with a static SVG fallback for reduced motion, no WebGL, Save-Data and low-end devices
- No third-party scripts. Google Tag Manager loads only when `NEXT_PUBLIC_GTM_ID` is set.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start
```

## Edit the content

| What | Where |
| --- | --- |
| Name, email, profile links | `config/site.ts` |
| Agency hours and time zone | `config/availability.ts` |
| Services and examples | `content/services.ts` |
| Projects | `content/projects.ts` |
| Offers and prices (empty price = "Ask for a quote") | `content/offers.ts` |
| Testimonials (section hidden while empty) | `content/testimonials.json` |
| FAQ | `content/faq.ts` |
| Cities on the globe | `content/cities.ts` |

Use only facts from the CV (`public/Joffrey-Getalada-CV.pdf`) or confirmed by Joffrey.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Live address, used for the canonical URL, sitemap, sharing images and the PDF's links. Defaults to `https://joffrey-agency-partner.vercel.app`. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. Adds a "Book a call" button next to the email button. |
| `NEXT_PUBLIC_GTM_ID` | Optional. Loads Google Tag Manager. Nothing loads without it. |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks |
| `npm run pdf` | Prints the page (print CSS) to `public/Joffrey-Getalada-Agency-Partner.pdf` with headless Chrome or Edge, and checks it is exactly one page. Needs a running server or a production build. |
| `npm run audit` | Lint, type-check, build, then every check below against the production build. Results go to `audit/` (not committed). |
| `npm run audit:responsive` | 15 viewports from 320 px phones to 5K, plus 200% zoom, with and without reduced motion: no horizontal scroll, no overlaps or cut-off text, globe inside the hero, 44 px tap targets, full-page screenshots |
| `npm run audit:lighthouse` | Lighthouse mobile and desktop, median of three runs, against the budget |
| `npm run audit:a11y` | axe-core, keyboard order and focus, brand colour contrast |
| `npm run audit:links` | Anchors, PDFs, external profiles and mailto links |
| `npm run audit:seo` | Title, description, canonical, sharing tags, JSON-LD, sitemap, robots, icons, headers, 404 |
| `npm run audit:content` | No leftover markers or over-promising wording, prices and testimonials as configured |
| `npm run audit:fallbacks` | Static globe without WebGL, with reduced motion, Save-Data or a low-end device; no-JavaScript and slow-network use |
| `npm run generate:globe` | Rebuilds the static globe (`components/hero/globe-*.ts`, `public/globe-dots.svg`) |
| `npm run generate:icons` | Rebuilds the favicon set and app icons |

The scripts use the installed Chrome or Edge. Set `CHROME_PATH` to pick another Chromium-based browser.

## Deploy

1. Import the repository in Vercel.
2. Set `NEXT_PUBLIC_SITE_URL` to the live address (and `NEXT_PUBLIC_BOOKING_URL` if there is a booking page).
3. Deploy, then run Lighthouse on the live URL.
