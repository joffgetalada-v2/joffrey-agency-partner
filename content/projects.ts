// Proof: project cards. No numbers on these cards; details come from the CV.

export type Project = {
  id: string;
  name: string;
  platform: string;
  summary: string;
  note?: string;
};

export const projects: Project[] = [
  {
    id: 'atomic-golf',
    name: 'Atomic Golf',
    platform: 'Framer → Shopify',
    summary:
      'Moved the store’s content from Framer to Shopify and built reusable Liquid sections and landing pages for the team to keep using.',
  },
  {
    id: 'timex-guess',
    name: 'Timex & Guess Watches',
    platform: 'Shopify and Salesforce Commerce Cloud',
    summary:
      'Product pages, navigation, content modules and checkout-related interfaces for international storefronts.',
    note: 'Team work: built in-house with product, design, marketing and QA teams.',
  },
  {
    id: 'artisan-collective',
    name: 'The Artisan Collective',
    platform: 'WooCommerce rebuild',
    summary:
      'Led a full storefront rebuild on WordPress and WooCommerce, moving products and content across while keeping its SEO and existing search traffic.',
  },
];
