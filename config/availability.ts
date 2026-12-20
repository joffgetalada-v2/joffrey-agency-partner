// Agency hours and the time-zone band.
//
// `agencyHours` are the hours I usually take agency work, in my own time zone.
// Change start/end here and the band, the FAQ and the one-pager follow.
// Times are 24-hour "HH:MM" strings. IANA zone names keep daylight saving right.

export const agencyHours = {
  timeZone: 'Asia/Manila',
  city: 'Cebu',
  start: '13:00',
  end: '21:00',
} as const;

/** Typical office hours used for each city's row in the band. */
export const cityBusinessHours = {
  start: '09:00',
  end: '17:00',
} as const;

export type BandZone = {
  id: string;
  city: string;
  country: string;
  timeZone: string;
  home?: boolean;
};

/** Rows of the 24-hour band, in display order. */
export const bandZones: BandZone[] = [
  { id: 'london', city: 'London', country: 'United Kingdom', timeZone: 'Europe/London' },
  { id: 'sydney', city: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', timeZone: 'Pacific/Auckland' },
  { id: 'new-york', city: 'New York', country: 'United States', timeZone: 'America/New_York' },
  { id: 'cebu', city: 'Cebu', country: 'Philippines', timeZone: 'Asia/Manila', home: true },
];
