// Structured data: WebSite, Person and ProfessionalService. Facts from the CV only.

import { site, siteUrl } from '@/config/site';
import { offers } from '@/content/offers';

const knowsAbout = [
  'Shopify',
  'Shopify Plus',
  'Liquid',
  'Theme development',
  'Migrations',
  'Core Web Vitals',
  'GA4',
  'Google Tag Manager',
];

const areaServed = ['United Kingdom', 'Australia', 'New Zealand', 'United States'].map((name) => ({
  '@type': 'Country',
  name,
}));

const sameAs = [site.social.linkedin, site.social.github, site.social.upwork, site.portfolioUrl];

export function JsonLd() {
  const home = `${siteUrl}/`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        url: home,
        name: 'Joffrey Getalada, white-label Shopify developer for agencies',
        description: site.description,
        inLanguage: 'en',
        publisher: { '@id': `${home}#person` },
      },
      {
        '@type': 'Person',
        '@id': `${home}#person`,
        name: site.name,
        alternateName: site.legalName,
        jobTitle: 'Senior Shopify Plus Developer',
        url: home,
        email: `mailto:${site.email}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Cebu',
          addressCountry: 'PH',
        },
        knowsAbout,
        knowsLanguage: ['English', 'Filipino'],
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'University of Cebu – Banilad',
        },
        sameAs,
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${home}#service`,
        name: 'Joffrey Getalada – White-label Shopify development',
        description: site.description,
        url: home,
        email: `mailto:${site.email}`,
        image: `${siteUrl}/opengraph-image`,
        founder: { '@id': `${home}#person` },
        employee: { '@id': `${home}#person` },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Cebu',
          addressCountry: 'PH',
        },
        areaServed,
        knowsAbout,
        sameAs,
        serviceType: 'White-label Shopify and Shopify Plus development',
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Ways to work together',
          itemListElement: offers.map((o) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: o.name, description: o.summary },
          })),
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
