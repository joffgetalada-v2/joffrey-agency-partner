// Shared renderer for the Open Graph and Twitter images (1200 × 630).

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/config/site';
import { GLOBE_ARCS, GLOBE_DOT_LAYERS } from '@/components/hero/globe-dots';
import { GLOBE_MARKERS } from '@/components/hero/globe-view';

export const ogSize = { width: 1200, height: 630 };
export const ogAlt =
  'Joffrey Getalada, white-label Shopify developer for agencies: a senior Shopify developer your agency can hand tickets to.';

const fontDir = join(process.cwd(), 'assets/fonts');

// Read once at module scope: the image doesn't depend on the request, so it is prerendered at build time.
const [serif, regular, medium] = await Promise.all([
  readFile(join(fontDir, 'InstrumentSerif-Italic.woff')),
  readFile(join(fontDir, 'Geist-Regular.ttf')),
  readFile(join(fontDir, 'Geist-Medium.ttf')),
]);

function globeSvg(): string {
  const dots = GLOBE_DOT_LAYERS.map((l) => `<path d="${l.d}" opacity="${l.opacity}"/>`).join('');
  const arcs = GLOBE_ARCS.map((a) => `<path d="${a.d}"/>`).join('');
  const markers = GLOBE_MARKERS.filter((m) => m.visible)
    .map((m) => `<circle cx="${m.x}" cy="${m.y}" r="${m.id === 'cebu' ? 12 : 9}" fill="#dcb874"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
<defs><radialGradient id="b" cx="40%" cy="36%" r="66%"><stop offset="0%" stop-color="#27261f"/><stop offset="100%" stop-color="#141412"/></radialGradient>
<radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="70%" stop-color="#d6b46f" stop-opacity="0.12"/><stop offset="100%" stop-color="#d6b46f" stop-opacity="0"/></radialGradient></defs>
<circle cx="500" cy="500" r="500" fill="url(#g)"/>
<circle cx="500" cy="500" r="400" fill="url(#b)"/>
<circle cx="500" cy="500" r="400" fill="none" stroke="#d6b46f" stroke-opacity="0.2" stroke-width="2"/>
<g fill="none" stroke="#c4bdae" stroke-linecap="round" stroke-width="6">${dots}</g>
<g fill="none" stroke="#c9a35b" stroke-linecap="round" stroke-width="3" opacity="0.85">${arcs}</g>
${markers}
</svg>`;
}

export function renderOgImage() {
  const globe = `data:image/svg+xml;base64,${Buffer.from(globeSvg()).toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#151513',
          fontFamily: 'Geist',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={globe} width={600} height={600} style={{ position: 'absolute', right: -40, top: 15 }} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 700,
            height: '100%',
            padding: '64px 0 60px 72px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                color: '#d6b46f',
                fontSize: 21,
                fontWeight: 500,
                letterSpacing: 2.5,
                textTransform: 'uppercase',
              }}
            >
              White-label Shopify developer for agencies
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 28,
                color: '#f4f0e7',
                fontFamily: 'Instrument Serif',
                fontStyle: 'italic',
                fontSize: 74,
                lineHeight: 1.04,
                letterSpacing: -0.5,
              }}
            >
              {site.headline}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', width: 64, height: 2, background: '#8a6a2f', marginBottom: 22 }} />
            <div style={{ display: 'flex', color: '#f4f0e7', fontSize: 30, fontWeight: 500 }}>{site.name}</div>
            <div style={{ display: 'flex', marginTop: 6, color: '#b9b4a8', fontSize: 22 }}>
              Senior Shopify Plus developer · Cebu, Philippines (GMT+8)
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Instrument Serif', data: serif, style: 'italic', weight: 400 },
        { name: 'Geist', data: regular, style: 'normal', weight: 400 },
        { name: 'Geist', data: medium, style: 'normal', weight: 500 },
      ],
    },
  );
}
