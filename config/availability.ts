// Agency hours and the time-zone panels.
//
// `agencyHours` are the hours I usually take agency work, in my own time zone.
// Change start/end here and the panels, the FAQ and the one-pager follow.
// Times are 24-hour "HH:MM" strings. IANA zone names keep daylight saving right.

export const agencyHours = {
  timeZone: 'Asia/Manila',
  city: 'Cebu',
  start: '13:00',
  end: '21:00',
} as const;

/** Typical office hours used for each city's row in the panels. */
export const cityBusinessHours = {
  start: '09:00',
  end: '17:00',
} as const;

export type BandZone = {
  id: string;
  city: string;
  country: string;
  timeZone: string;
};

/** Cities with a live row in the panels. */
export const bandZones: BandZone[] = [
  { id: 'london', city: 'London', country: 'United Kingdom', timeZone: 'Europe/London' },
  { id: 'sydney', city: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', timeZone: 'Pacific/Auckland' },
  { id: 'new-york', city: 'New York', country: 'United States', timeZone: 'America/New_York' },
];

export type RegionId = 'uk' | 'anz' | 'us';

export type Region = {
  id: RegionId;
  title: string;
  /** Clock differences only, so it stays true through daylight saving. */
  summary: string;
  /** Rows from `bandZones`. */
  zones: string[];
  /** Globe markers (content/cities.ts) whose arcs light up for this region. */
  cities: string[];
};

/**
 * The three panels of the globe journey, in scroll order. Keep `cities` in
 * sync with REGIONS in scripts/generate-globe.mjs, which works out the globe
 * view for each panel.
 */
export const regions: Region[] = [
  {
    id: 'uk',
    title: 'UK and Europe',
    summary: 'Cebu is 6–8 hours ahead of the UK and Europe, so your morning is my afternoon.',
    zones: ['london'],
    cities: ['london', 'manchester'],
  },
  {
    id: 'anz',
    title: 'Australia and New Zealand',
    summary: 'Sydney and Melbourne are 2–3 hours ahead of Cebu, and Auckland is 4–5 hours ahead.',
    zones: ['sydney', 'auckland'],
    cities: ['sydney', 'melbourne', 'auckland'],
  },
  {
    id: 'us',
    title: 'United States',
    summary:
      'The US is 12–16 hours behind Cebu, so your evening is my morning and overnight turnaround is often possible.',
    zones: ['new-york'],
    cities: ['new-york'],
  },
];
