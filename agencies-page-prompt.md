# Agency partner site: build, audit and push (no approvals needed)

You have my approval to do this whole job from start to finish without asking me questions or stopping for approval. When you need to make a choice, pick the most sensible option, write it down in `REVIEW-NOTES.md`, and keep going.

Only two things may need me:
- a GitHub sign-in window when you push;
- a missing tool you can't install yourself.

**Order of work:** 1 Setup → 2 Build → 3 Large screens and mobile → 4 SEO → 5 Audit (fix until everything passes) → 6 Push to `main` → 7 Report.

## The site

- **What it is:** a one-page site (the homepage, `/`) that wins **white-label Shopify work from agencies in the UK, Australia, New Zealand and the US**. An agency owner should understand three things in 30 seconds: what I do, how working with me works, and how to start.
- **Look and feel:** premium and interactive, with 3D, motion and scroll storytelling like award-style sites. It must also be **fast**. I sell speed and Core Web Vitals work, and agencies will run PageSpeed on this page.
- **Who I am:** Joffrey Getalada, Senior Shopify Plus developer in Cebu, Philippines (GMT+8). Source of truth for every fact: `Joffrey-Getalada-CV.pdf` in this folder.
- **My main portfolio** (a separate site): https://portfolio-lyart-tau-55.vercel.app/. Link to it as "Full portfolio" in the header and footer, next to "Download CV".
- **GitHub repo** (already created, empty): https://github.com/joffgetalada-v2/joffrey-agency-partner

## Ground rules (these override everything else)

1. **Never invent anything:** no metrics, scores, testimonials, quotes, client logos, dates, prices, policies or project details.
   - Numbers come only from the CV, for example 100+ stores, 12+ years, 6+ years on Timex & Guess Watches.
   - **No visible placeholders on the page.** If a fact is missing, write copy that doesn't need it, and list what you left out in `REVIEW-NOTES.md`.
2. **Text lives in HTML.** Every heading, line of copy and button is real HTML text. The 3D is decoration only (`aria-hidden`).
3. **Speed beats effects.** If an effect breaks the performance budget and you can't fix it after 3 tries, simplify it or remove it.
4. **Brand:**
   - Fonts: Geist (body) and Instrument Serif italic (display).
   - Colours: ink `#151513`, muted `#5d5d58`, gold `#8a6a2f`, hairline `#d9d5cc`, warm off-white background.
5. **Availability wording stays modest:** "usually" and "often". Never "guaranteed" or "online now".
6. **Git:**
   - Commit locally in small steps.
   - Push **once, at the end** (Step 6), and only after the full audit passes.
   - Never force-push or rewrite history.

## Step 1: Setup

1. Check that Node.js (LTS) and git are installed. If one is missing and you can't install it, stop and tell me exactly what to install.
2. Create a Next.js app (latest stable, App Router, TypeScript, ESLint) **in this folder**. Keep `CLAUDE.md`, this prompt, the CV and the `.claude/` folder. If `create-next-app` refuses because the folder isn't empty, scaffold in a temporary folder and move the files in.
3. Load the fonts with `next/font`: Geist (from the `geist` package) and Instrument Serif italic (Google Fonts).
4. Move `Joffrey-Getalada-CV.pdf` into `public/`.
5. Set up git:
   - `git init`
   - `git branch -M main`
   - `git remote add origin https://github.com/joffgetalada-v2/joffrey-agency-partner.git`
   - `.gitignore` must cover `node_modules`, `.next`, `.env*`, `audit/` and `REVIEW-NOTES.md`.
6. **This computer is Windows on ARM64.** If Playwright's browsers won't install, use the installed Chrome or Edge instead: set `CHROME_PATH`, or use Playwright's `channel: "msedge"` or `"chrome"`. Use them for Lighthouse, screenshots and the PDF.

## Step 2: Build the page

### Design direction
- **Hero, the "night" scene:**
  - a deep charcoal background (`#151513`) with a slowly rotating 3D globe of warm grey dots;
  - gold markers on Cebu and on London, Manchester, Sydney, Melbourne, Auckland and New York;
  - soft gold arcs from Cebu to each city;
  - the headline in Instrument Serif italic, off-white.
- **After the hero**, the page switches to a warm light theme.
- **Motion:** calm and precise. Short easing (200–600 ms), transform and opacity only, no bouncing.
- **Touch:** every hover interaction also works with a tap.

### Sections, in this order

1. **Hero (3D globe).**
   - Headline: choose the strongest of these and put the others in `REVIEW-NOTES.md`:
     - "A senior Shopify developer your agency can hand tickets to."
     - "Extra Shopify hands for your agency, without hiring."
     - one of your own in the same spirit.
   - Subhead: "White-label Shopify and Shopify Plus development: theme builds, fixes, migrations, speed and tracking. 100+ stores, 12+ years, 6 years in-house on Timex & Guess Watches."
   - Buttons: "Send me a ticket" (`mailto:joffgetalada@gmail.com`) and "See how it works" (scrolls to section 3).
   - The globe can be dragged to rotate. Hovering or tapping a marker shows a label, for example "London: your morning is my afternoon".

2. **Time-zone band.**
   - Show a 24-hour band for London, Sydney, Auckland, New York and Cebu, with each city's business hours and my agency hours highlighted.
   - Show the visitor's local time with `Intl.DateTimeFormat`.
   - My hours come from `config/availability.ts` (default 13:00–21:00, Asia/Manila).
   - Use IANA time zones so daylight saving is right.
   - Never show "online now".

3. **"How it works": a pinned scroll story with four steps.**
   1. You send a ticket (Jira, Slack or email; I work in your tools).
   2. I confirm scope and price or hours.
   3. I build on a preview theme and QA on mobile and desktop. Show a mock browser frame and a phone frame.
   4. You review and ship, or I ship on your go-ahead.

   With reduced motion, show a plain numbered list instead.

4. **What I take on: an interactive bento grid.**
   - Tiles: theme builds and sections; fixes and app conflicts; migrations; speed and Core Web Vitals sprints; tracking setups (GA4, GTM, Meta Pixel); landing pages and HTML emails; ongoing support.
   - Each tile reveals a one-line example taken from my CV projects.

5. **Proof.**
   - Count-up stats from the CV only: 100+ Shopify stores, 12+ years in e-commerce, 6+ years on Timex & Guess Watches.
   - Three project cards with no numbers, each linking to my full portfolio:
     - Atomic Golf (Framer → Shopify);
     - Timex & Guess Watches (say it was team work);
     - The Artisan Collective (WooCommerce rebuild, SEO kept).
   - Testimonials: render only from `content/testimonials.json`, and leave the file empty. Hide the section while it's empty.

6. **Ways to work together.**
   - Cards from `content/offers.ts`: paid trial ticket, monthly dev retainer, Shopify Fix Pack, Speed Sprint, Tracking Audit + Fix.
   - Describe what each includes. Leave every price empty; an empty price shows "Ask for a quote".

7. **White-label promises.**
   - I never contact your client unless you ask.
   - I'm happy to sign your NDA.
   - Your client's work stays off my portfolio unless you say so in writing.
   - You keep all code and access.

8. **How I use AI.** "AI-accelerated, human-reviewed. I use AI coding tools such as Claude Code to draft code and changes, then I review and test every change on a preview theme or staging site before it ships."

9. **FAQ (accordion).** Cover rates (packages, retainers, or "ask for a quote"), store access (collaborator or staff access, or your Git workflow), NDAs, turnaround ("usually"), time zones, and what happens before anything goes live (preview theme and your review). Use only facts from this prompt and the CV. Don't invent payment terms, guarantees or refund policies.

10. **Final CTA and footer.**
    - Email button.
    - A booking button, shown only if `NEXT_PUBLIC_BOOKING_URL` is set.
    - "Download the agency one-pager (PDF)", "Download CV", "Full portfolio".
    - LinkedIn (linkedin.com/in/joffreygetalada), GitHub (github.com/joffgetalada-v2) and Upwork (upwork.com/freelancers/joffreyanthonyg) links, all from the CV.

### 3D globe: technical spec
- **Library:** use the lightest option that looks good. Try a tiny WebGL globe library such as `cobe` first. Use React Three Fiber/three.js only if the look really needs it and it fits the budget. Record the choice and its gzipped size in `REVIEW-NOTES.md`.
- **Loading:**
  - The hero text renders first and is the LCP element.
  - Load the globe with a dynamic import (`ssr: false`) after first paint, when the hero is in view and the browser is idle. Fade it in.
- **Running cost:**
  - Pause rendering when the hero is off-screen or the tab is hidden.
  - Cap device pixel ratio at 2 (1.5 on phones).
  - Cap the canvas drawing size, for example at about 1600 × 1600 px, so 4K and 5K screens don't overload the GPU.
- **Fallback:** show a static SVG globe when any of these is true:
  - `prefers-reduced-motion`;
  - WebGL is unavailable;
  - Save-Data is on;
  - the device is low-end (`deviceMemory <= 2` or `hardwareConcurrency <= 4`).

### One-page PDF
- Add print CSS (no canvas, nav or animation) and `npm run pdf`, which prints the page with headless Chrome or Edge to `public/Joffrey-Getalada-Agency-Partner.pdf`.
- The PDF must be exactly 1 page. Commit it.

## Step 3: Mobile and large screens (must not break anywhere)

- **Layout:**
  - Content sits in a centred container (about 1280–1440 px max).
  - Backgrounds stay full-bleed.
  - Type scales with `clamp()` and has sensible maximums, so it doesn't grow huge on 4K screens or shrink too small on phones.
- **Hero:** height is based on `100svh` with a minimum and maximum. Size the globe with `min()` against both width and height, so it never overflows and never looks tiny on ultrawide screens.
- **Images:** use `next/image` with correct `sizes`. Never upscale or stretch an image.
- **Required viewports** (CSS pixels):
  - Phones: 320×568, 360×800, 390×844, 430×932, and landscape 844×390.
  - Tablets and laptops: 768×1024, 1024×768, 1280×800, 1440×900.
  - Desktops: 1920×1080, 2560×1440.
  - Ultrawide and high-resolution: 3440×1440, 3840×2160 (4K), 5120×1440, 5120×2880 (5K).
- **At every viewport:**
  - no horizontal scrolling;
  - no overlapping or cut-off text;
  - the globe stays inside the hero;
  - tap targets are at least 44 px on touch screens;
  - the pinned scroll story works and doesn't trap scrolling.
- **Browser zoom at 200%** still works.

## Step 4: SEO

- **Title:** "White-label Shopify developer for agencies | Joffrey Getalada".
- **Meta description** (under 160 characters): "Senior Shopify Plus developer for agencies in the UK, Australia, NZ and US. White-label theme builds, fixes, migrations, speed and tracking. 100+ stores."
- **Keywords:** use these phrases naturally, without stuffing, in the H1/H2s, the intro copy, image alt text and the FAQ:
  - white-label Shopify developer; Shopify developer for agencies; Shopify Plus developer;
  - outsourced Shopify development; overflow Shopify developer;
  - Shopify theme development; Shopify migration; Shopify speed optimisation / Core Web Vitals;
  - GA4 and Meta Pixel tracking for Shopify;
  - UK, Australia, New Zealand, US.

  You can add a short `keywords` meta tag, but Google ignores it, so the real value comes from titles, headings, copy and alt text.
- **Structured data:** JSON-LD for `Person` and `ProfessionalService`.
  - `areaServed`: United Kingdom, Australia, New Zealand, United States.
  - `knowsAbout`: Shopify, Shopify Plus, Liquid, theme development, migrations, Core Web Vitals, GA4, Google Tag Manager.
  - `sameAs`: LinkedIn, GitHub, Upwork and the portfolio.
  - Add `WebSite` too. Facts from the CV only.
- **Sharing previews:** Open Graph and Twitter card tags, plus a generated 1200×630 OG image (`app/opengraph-image.tsx`) in the brand style with the headline and my name.
- **Icons:** favicon set, apple-touch-icon, web app manifest and `theme-color`.
- **Canonical:** set `metadataBase` from `NEXT_PUBLIC_SITE_URL`, falling back to `https://joffrey-agency-partner.vercel.app`, plus a canonical URL.
- **Crawling:** `app/sitemap.ts` and `app/robots.ts`.
- **Structure:**
  - `<html lang="en">` with semantic landmarks;
  - exactly one H1, with a logical heading order;
  - descriptive link text;
  - a custom 404 page.
- **Security headers** in `next.config`: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`.
- **No third-party scripts.** Analytics only if `NEXT_PUBLIC_GTM_ID` is set; load nothing otherwise.

## Step 5: Audit (everything must pass before you push)

Write the checks as scripts in `scripts/`, save outputs in `audit/` (gitignored), and run them against a **production build** (`npm run build` then `npm run start`).

1. **Build:** `npm run build`, lint and type-check finish with zero errors.
2. **Responsive check:** a Playwright script visits every Step 3 viewport, both normally and with reduced motion.
   - Assert there's no horizontal overflow (`scrollWidth <= clientWidth`).
   - Assert the hero headline is visible and the globe canvas or fallback sits inside the hero.
   - Save full-page screenshots to `audit/screenshots/`. **Open and look at the screenshots yourself**, and fix anything that looks broken, cramped or empty, especially at 320 px, 3840 px and 5120 px wide.
3. **Lighthouse** (mobile and desktop) on `/`: Performance ≥ 90 on mobile (aim for 95), Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. Also LCP < 2.5 s, CLS < 0.1 and TBT < 200 ms on mobile.
4. **Accessibility:** axe-core (`@axe-core/playwright`) reports zero serious or critical issues. Keyboard tab order works, including the accordion and the city list. Contrast passes WCAG AA, on the dark hero too.
5. **Links:** all internal anchors work. `/Joffrey-Getalada-CV.pdf` and the agency PDF load. External links (portfolio, LinkedIn, GitHub, Upwork) answer without errors. The mailto link is correct.
6. **SEO:**
   - one H1;
   - title and description lengths OK;
   - canonical present;
   - `/sitemap.xml`, `/robots.txt` and `/opengraph-image` load;
   - the JSON-LD parses.
7. **Content:** search the shipped code for `[JOFFREY`, `TODO`, `lorem` and `placeholder` text. None of them may be on the page.
8. **Fallbacks:** with WebGL disabled, the static globe shows. On a slow network profile the page is still usable.
9. **PDF:** `npm run pdf` makes a 1-page PDF.

If any check fails, fix it and run the checks again. **Never push** with a failing build, horizontal overflow, broken links or serious accessibility issues.

## Step 6: Push to `main`

1. Commit everything that should ship, with a clear final message.
2. Run `git push -u origin main`. If a GitHub sign-in window opens, wait for me to finish it.
3. If the push is rejected because GitHub already has commits, run `git pull origin main --allow-unrelated-histories`, keep our files when there are conflicts, run the build again, then push. **Never force-push.**

## Step 7: Report

Write `REVIEW-NOTES.md` (local only, gitignored) with:
- what you built, and the libraries with their gzipped sizes;
- your decisions, including the headline you chose and the alternatives;
- the audit results: Lighthouse scores (mobile and desktop), Core Web Vitals, JS sizes, and the screenshot list;
- **things for me to do or confirm:**
  - facts you left out;
  - prices to fill in `content/offers.ts`;
  - agency hours in `config/availability.ts`;
  - `NEXT_PUBLIC_BOOKING_URL` if I want a booking button;
- **how to publish on Vercel:**
  1. Import the GitHub repo.
  2. Set `NEXT_PUBLIC_SITE_URL` to the final address (and `NEXT_PUBLIC_BOOKING_URL` if needed).
  3. Deploy.
  4. Run Lighthouse on the live URL.

Then print a short summary in the terminal.
