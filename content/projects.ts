// "Recent work" gallery. Store names, platforms, what I did and the store
// addresses come from the CV's Selected projects, in its wording (British
// spelling). No numbers on these cards.
//
// Images: homepage screenshots from my portfolio site
// (portfolio-lyart-tau-55.vercel.app/works/*), cropped to the top of the page
// by `node scripts/work-images.mjs` into public/work/. To swap one, drop a new
// file in public/work/ and update `image` here. A freshly captured screenshot
// gets the credit "Live site, captured <Month YYYY>".
//
// The credit and summary say what I did on each store. They never suggest I
// made a store's whole current design.

export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Shown under the picture: where it comes from. */
  credit: string;
};

export type Project = {
  id: string;
  name: string;
  platform: string;
  summary: string;
  note?: string;
  /** The live store, as listed in the CV. */
  url?: string;
  urlLabel?: string;
  image?: ProjectImage;
};

const PORTFOLIO_CREDIT = 'Homepage screenshot from my portfolio';

const shot = (id: string, name: string): ProjectImage => ({
  src: `/work/${id}.webp`,
  width: 1000,
  height: 750,
  alt: `${name} homepage`,
  credit: PORTFOLIO_CREDIT,
});

export const projects: Project[] = [
  {
    id: 'malbon',
    name: 'Malbon Golf / Buckets Club',
    platform: 'Shopify Plus',
    summary: 'Front-end and mobile enhancements, speed work and support.',
    url: 'https://malbon.com',
    urlLabel: 'malbon.com',
    image: shot('malbon', 'Malbon Golf'),
  },
  {
    id: 'atomic-golf',
    name: 'Atomic Golf',
    platform: 'Shopify',
    summary: 'Framer to Shopify content migration; reusable Liquid sections and landing pages.',
    url: 'https://atomicgolf.com',
    urlLabel: 'atomicgolf.com',
    image: shot('atomicgolf', 'Atomic Golf'),
  },
  {
    id: 'timex-guess',
    name: 'Timex & Guess Watches',
    platform: 'Shopify and Salesforce Commerce Cloud',
    summary: 'Multi-market product pages, navigation and checkout-related UI.',
    note: 'Team work: built in-house with product, design, marketing and QA teams.',
    url: 'https://timex.com',
    urlLabel: 'timex.com',
    image: shot('timex', 'Timex'),
  },
  {
    id: 'dash-cams-r-us',
    name: 'Dash Cams R Us',
    platform: 'Shopify, Australia',
    summary: 'Shopify store with custom templates and a mega menu.',
    url: 'https://dashcamsrus.com.au',
    urlLabel: 'dashcamsrus.com.au',
    image: shot('dashcamsrus', 'Dash Cams R Us'),
  },
  {
    id: 'gameology',
    name: 'Gameology',
    platform: 'Shopify, Australia',
    summary: 'Theme customisation: custom sections, templates and front-end changes.',
    url: 'https://www.gameology.com.au',
    urlLabel: 'gameology.com.au',
    image: shot('gameology', 'Gameology'),
  },
  {
    id: 'artisan-collective',
    name: 'The Artisan Collective',
    platform: 'WooCommerce',
    summary: 'Led a full storefront rebuild with product and content transfer; SEO preserved.',
  },
];

/** The theme tile in "What I take on" shows this project's screenshot. */
export const themeTileProject = projects.find((p) => p.id === 'gameology')!;

/** The large "Theme builds and sections" tile shows a taller crop of the same capture. */
export const themeTileShot: ProjectImage = {
  src: '/work/gameology-tall.webp',
  width: 1000,
  height: 1600,
  alt: 'Gameology homepage',
  credit: PORTFOLIO_CREDIT,
};
