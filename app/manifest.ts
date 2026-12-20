import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Joffrey Getalada, white-label Shopify developer for agencies',
    short_name: 'Joffrey G.',
    description:
      'Senior Shopify Plus developer for agencies in the UK, Australia, NZ and US. White-label theme builds, fixes, migrations, speed and tracking.',
    start_url: '/',
    display: 'browser',
    background_color: '#f6f3ec',
    theme_color: '#151513',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
