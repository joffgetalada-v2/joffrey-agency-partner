// The one-line notice under the header. It links to the "Script Tag and
// Tracking Rescue" card in content/offers.ts.
//
// Both texts are in the page's HTML. A script in <head> (see
// components/EnhanceScript.tsx) picks one by the visitor's own date, before the
// first paint: no rebuild is needed on the day, and nothing flashes or shifts.
// Without JavaScript the "before" text shows.
//
// The date is Shopify's:
// https://shopify.dev/changelog/posts/online-store-script-tags-deprecation

export const scriptTagNotice = {
  /** First day the "after" text shows, in the visitor's own time zone (YYYY-MM-DD). */
  changesOn: '2027-03-01',
  before: 'Script tags stop on Shopify storefronts on 1 March 2027. I can check your clients’ stores.',
  after:
    'Script tags have stopped on Shopify storefronts. Something missing from a client’s store? I can find it.',
  /** The card it links to: an offer's id in content/offers.ts. */
  offerId: 'script-tag-rescue',
};
