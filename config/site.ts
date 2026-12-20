// Facts here come from Joffrey-Getalada-CV.pdf. Edit with care.

export const site = {
  name: 'Joffrey Getalada',
  legalName: 'Joffrey Anthony Getalada',
  role: 'Senior Shopify Plus developer',
  location: 'Cebu, Philippines',
  utcOffsetLabel: 'GMT+8',
  email: 'joffgetalada@gmail.com',
  portfolioUrl: 'https://portfolio-lyart-tau-55.vercel.app/',
  cvPath: '/Joffrey-Getalada-CV.pdf',
  onePagerPath: '/Joffrey-Getalada-Agency-Partner.pdf',
  social: {
    linkedin: 'https://www.linkedin.com/in/joffreygetalada',
    github: 'https://github.com/joffgetalada-v2',
    upwork: 'https://www.upwork.com/freelancers/joffreyanthonyg',
  },
  title: 'White-label Shopify developer for agencies | Joffrey Getalada',
  description:
    'Senior Shopify Plus developer for agencies in the UK, Australia, NZ and US. White-label theme builds, fixes, migrations, speed and tracking. 100+ stores.',
  headline: 'A senior Shopify developer your agency can hand tickets to.',
  subhead:
    'White-label Shopify and Shopify Plus development: theme builds, fixes, migrations, speed and tracking. 100+ stores, 12+ years, 6 years in-house on Timex & Guess Watches.',
} as const;

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://joffrey-agency-partner.vercel.app').replace(
  /\/+$/,
  '',
);

/** Shown as a "Book a call" button only when set. */
export const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || '';

/** Google Tag Manager loads only when this is set. */
export const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || '';

export const mailto = (subject?: string) =>
  `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
