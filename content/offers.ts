// "Ways to work together" cards.
//
// Prices: leave `price` as an empty string and the card shows only its button.
// Fill it with plain text when you are ready, for example "£450" or "AUD 600 / month":
// the card then shows "From £450". Anything from the first " for " on (as in
// "US$700/month for 20 hours") shows on a second, smaller line under the amount.
// Keep the FAQ answer "What do you charge?" in content/faq.ts in step with these.

export type Offer = {
  id: string;
  name: string;
  summary: string;
  includes: string[];
  price: string;
  /** Button text, e.g. 'Ask about the Speed Sprint'. */
  cta: string;
};

export const offers: Offer[] = [
  {
    id: 'trial-ticket',
    name: 'Paid trial ticket',
    summary: 'One real ticket from your backlog, so you can see how I work before you commit to more.',
    includes: [
      'Scope and price or hours confirmed before I start',
      'Built on a preview theme or your staging site',
      'QA on mobile and desktop',
      'Handover notes in your ticket',
    ],
    price: 'US$99',
    cta: 'Ask about a paid trial ticket',
  },
  {
    id: 'retainer',
    name: 'Monthly dev retainer',
    summary: 'Development time set aside each month for your agency’s Shopify tickets.',
    includes: [
      'Tickets through your Jira, Slack or email',
      'Theme fixes, new sections, landing pages and small builds',
      'Preview theme or staging review before anything ships',
      'White-label: your client only sees your agency',
    ],
    price: 'US$700/month for 20 hours',
    cta: 'Ask about a monthly retainer',
  },
  {
    id: 'fix-pack',
    name: 'Shopify Fix Pack',
    summary: 'A batch of bugs, layout issues and app conflicts, cleared in one go.',
    includes: [
      'Bug fixes and app conflicts traced to the root cause',
      'Each fix tested on a preview theme first',
      'Checks on mobile and desktop',
      'A short note on what was wrong and what changed',
    ],
    price: 'US$199 for up to 5 small fixes',
    cta: 'Ask about the Shopify Fix Pack',
  },
  {
    id: 'speed-sprint',
    name: 'Speed Sprint',
    summary: 'A focused Shopify speed optimisation and Core Web Vitals pass on one store.',
    includes: [
      'Lighthouse and PageSpeed checks to find the bottlenecks',
      'Front-end asset, script and image fixes',
      'Small, tested releases that protect carts, filters and menus',
      'Before-and-after checks on mobile and desktop',
    ],
    price: 'US$600',
    cta: 'Ask about the Speed Sprint',
  },
  {
    id: 'tracking-audit',
    name: 'Tracking Audit + Fix',
    summary: 'GA4, Google Tag Manager and Meta Pixel tracking for Shopify, checked and fixed.',
    includes: [
      'Review of the current GA4, GTM and Meta Pixel setup',
      'Fixes for missing or broken tags and events',
      'Klaviyo and app tracking checked where relevant',
      'Checks after the fixes go live',
    ],
    price: 'US$300',
    cta: 'Ask about the Tracking Audit + Fix',
  },
];
