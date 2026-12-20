// "What I take on" bento tiles. Each example is taken from the CV.

export type Service = {
  id: string;
  title: string;
  blurb: string;
  example: string;
  size: 'hero' | 'wide' | 'regular';
  icon: 'theme' | 'fix' | 'migrate' | 'speed' | 'track' | 'landing' | 'support';
};

export const services: Service[] = [
  {
    id: 'themes',
    title: 'Theme builds and sections',
    blurb:
      'Shopify theme development in Liquid: new themes, custom sections and templates built from your designs and Figma handoffs.',
    example: 'Gameology (Shopify, Australia): theme customisation with custom sections, templates and front-end changes.',
    size: 'hero',
    icon: 'theme',
  },
  {
    id: 'fixes',
    title: 'Fixes and app conflicts',
    blurb: 'Bugs, broken layouts and app conflicts traced to the root cause, not patched over.',
    example:
      'Production issues on live stores, traced across theme code, JavaScript, app conflicts and platform settings.',
    size: 'regular',
    icon: 'fix',
  },
  {
    id: 'migrations',
    title: 'Migrations',
    blurb: 'Shopify migration from another platform or theme, with products and content moved across.',
    example: 'Atomic Golf (Shopify): Framer to Shopify content migration, with reusable Liquid sections.',
    size: 'regular',
    icon: 'migrate',
  },
  {
    id: 'speed',
    title: 'Speed and Core Web Vitals sprints',
    blurb:
      'Shopify speed optimisation in small, tested releases that protect carts, filters and menus.',
    example: 'Malbon Golf / Buckets Club (Shopify Plus): front-end and mobile enhancements, speed work and support.',
    size: 'wide',
    icon: 'speed',
  },
  {
    id: 'tracking',
    title: 'Tracking setups',
    blurb: 'GA4, Google Tag Manager and Meta Pixel tracking for Shopify, set up from scratch or fixed.',
    example: 'Set up and troubleshot GA4, GTM and Meta Pixel tracking; integrated Klaviyo and marketing apps.',
    size: 'regular',
    icon: 'track',
  },
  {
    id: 'landing',
    title: 'Landing pages and HTML emails',
    blurb: 'Campaign landing pages built as reusable sections, and HTML email templates.',
    example: 'City Mazda (Australia): dealer website and campaign landing pages.',
    size: 'regular',
    icon: 'landing',
  },
  {
    id: 'support',
    title: 'Ongoing support',
    blurb: 'A steady pair of hands for your Shopify tickets, as one-off tickets or a monthly retainer.',
    example: 'Timex & Guess Watches: 6+ years building and maintaining live storefronts with an in-house team.',
    size: 'wide',
    icon: 'support',
  },
];
