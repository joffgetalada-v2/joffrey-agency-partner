# joffrey-agency-partner

A standalone site: Joffrey Getalada's white-label Shopify developer page for agencies in the UK, Australia, New Zealand and the US.

- Main portfolio (a separate site and repo): https://portfolio-lyart-tau-55.vercel.app/
- GitHub repo: https://github.com/joffgetalada-v2/joffrey-agency-partner (remote `origin`, branch `main`)
- Build brief: `agencies-page-prompt.md`
- Source of truth for facts: `Joffrey-Getalada-CV.pdf` (moved to `public/` during setup)

## How to work in this repo

- **Work on your own** from start to finish. Joffrey has approved the whole job, so don't stop to ask. Make sensible choices and record them in `REVIEW-NOTES.md`, which is local only and gitignored.
- **Git:**
  - Commit locally in small steps.
  - Push to `main` only after the full audit in `agencies-page-prompt.md` passes.
  - Never force-push or rewrite history.

## Rules for every session

- **Facts:** use only the CV or content files that Joffrey fills in. Never invent metrics, scores, testimonials, quotes, client logos, dates, prices, policies or project details.
- **No visible placeholders on the live page.** If a fact is missing, write copy that doesn't need it, and list it in `REVIEW-NOTES.md`.
- **Text:** all copy is real HTML text. Canvas and 3D are decoration only.
- **Speed beats effects.**
  - Lighthouse mobile ≥ 90 (aim for 95).
  - LCP < 2.5 s, CLS < 0.1, TBT < 200 ms.
  - If something breaks the budget, cut the effect, not the speed.
- **Layout:** it must work from 320 px phones up to 5K monitors, with no horizontal scrolling, overlaps or stretched images.
- **Accessibility:** full keyboard use, WCAG AA contrast, and static fallbacks for `prefers-reduced-motion`.
- **Brand:**
  - Fonts: Geist for body text, Instrument Serif italic for display text.
  - Colours: ink `#151513`, muted `#5d5d58`, gold `#8a6a2f`, hairline `#d9d5cc`, warm off-white background.
- **Availability wording** stays modest: "usually" and "often". Never "guaranteed" or "online now".
