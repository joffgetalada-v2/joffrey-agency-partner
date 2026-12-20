// Decorative inline icons. All are aria-hidden: the text next to them carries the meaning.

import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  'aria-hidden': true,
  focusable: false,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function ArrowRight(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" {...base} strokeWidth={1.75} {...props}>
      <path d="M4 10h11M11 5.5 15.5 10 11 14.5" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" {...base} strokeWidth={1.75} {...props}>
      <path d="M6 14 14 6M7.5 6H14v6.5" />
    </svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" {...base} strokeWidth={1.75} {...props}>
      <path d="M10 3.5v9M6 8.5l4 4 4-4M4 16h12" />
    </svg>
  );
}

const serviceIcons = {
  theme: (
    <>
      <rect x="6" y="8" width="36" height="32" rx="4" />
      <path d="M6 15h36M12 21h24M12 27h10M26 27h10M12 33h24" />
    </>
  ),
  fix: (
    <>
      <path d="M29 9.5a8 8 0 0 0-9.9 10.1L8.6 30.1a3.5 3.5 0 0 0 5 5l10.6-10.5A8 8 0 0 0 34.3 14.8l-4.8 4.8-4.4-1-1-4.4 4.9-4.7Z" />
    </>
  ),
  migrate: (
    <>
      <rect x="5" y="10" width="15" height="12" rx="2.5" />
      <rect x="28" y="26" width="15" height="12" rx="2.5" />
      <path d="M12.5 22v5.5a4 4 0 0 0 4 4H28M24 27.5l4 4-4 4" />
    </>
  ),
  speed: (
    <>
      <path d="M8 32a16 16 0 1 1 32 0" />
      <path d="M24 32 31 21" />
      <circle cx="24" cy="32" r="2.2" />
      <path d="M12.5 21.5l2 1.5M24 13.5V16M35.5 21.5l-2 1.5" />
    </>
  ),
  track: (
    <>
      <path d="M7 38h34" />
      <path d="M11 32l8-9 7 5 11-13" />
      <circle cx="37" cy="15" r="2.5" />
      <circle cx="19" cy="23" r="2" />
      <circle cx="26" cy="28" r="2" />
    </>
  ),
  landing: (
    <>
      <rect x="6" y="7" width="36" height="34" rx="4" />
      <path d="M6 14h36M12 20h18M12 25h12" />
      <rect x="12" y="30" width="11" height="5" rx="2.5" />
      <path d="M33 22l6 4-6 4" />
    </>
  ),
  support: (
    <>
      <circle cx="24" cy="24" r="16" />
      <circle cx="24" cy="24" r="6.5" />
      <path d="M12.7 12.7l6.7 6.7M28.6 28.6l6.7 6.7M35.3 12.7l-6.7 6.7M19.4 28.6l-6.7 6.7" />
    </>
  ),
} as const;

export function ServiceIcon({ name, ...props }: IconProps & { name: keyof typeof serviceIcons }) {
  return (
    <svg viewBox="0 0 48 48" {...base} {...props}>
      {serviceIcons[name]}
    </svg>
  );
}

const promiseIcons = {
  contact: (
    <>
      <path pathLength={1} d="M8 12h24a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H18l-7 6v-6H8a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3Z" />
      <path pathLength={1} d="M33 9 9 33" />
    </>
  ),
  nda: (
    <>
      <path pathLength={1} d="M11 6h14l7 7v21a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
      <path pathLength={1} d="M25 6v7h7M14 20h12M14 25h8" />
      <path pathLength={1} d="M15 31c2-2.5 3.5-2.5 4.5 0s2.5 2.5 4.5 0" />
    </>
  ),
  portfolio: (
    <>
      <rect pathLength={1} x="5" y="10" width="30" height="22" rx="3" />
      <path pathLength={1} d="M5 16h30" />
      <path pathLength={1} d="M14 21l12 7M26 21l-12 7" />
    </>
  ),
  keys: (
    <>
      <circle pathLength={1} cx="13" cy="26" r="7" />
      <path pathLength={1} d="M18 21 33 6M28 11l4 4M24 15l3 3" />
    </>
  ),
} as const;

export function PromiseIcon({ name, ...props }: IconProps & { name: keyof typeof promiseIcons }) {
  return (
    <svg viewBox="0 0 40 40" {...base} {...props}>
      {promiseIcons[name]}
    </svg>
  );
}

/** Stacked "sections" artwork for the large theme tile. */
export function SectionsArt(props: IconProps) {
  return (
    <svg viewBox="0 0 260 260" {...base} strokeWidth={1.25} {...props}>
      <rect x="20" y="20" width="220" height="220" rx="16" />
      <rect x="40" y="44" width="180" height="46" rx="8" />
      <rect x="40" y="104" width="84" height="64" rx="8" />
      <rect x="136" y="104" width="84" height="64" rx="8" />
      <rect x="40" y="182" width="180" height="34" rx="8" />
      <path d="M56 62h70M56 74h42" />
    </svg>
  );
}
