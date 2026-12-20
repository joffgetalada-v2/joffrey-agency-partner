// Globe markers. Labels describe clock-time differences only, so they stay
// true whatever my agency hours are and through daylight saving.
// Keep ids and locations in sync with scripts/generate-globe.mjs.

export type City = {
  id: string;
  name: string;
  location: [number, number];
  label: string;
  detail: string;
  home?: boolean;
};

export const cities: City[] = [
  {
    id: 'cebu',
    name: 'Cebu',
    location: [10.3157, 123.8854],
    label: 'Cebu: home base, GMT+8',
    detail: 'Cebu, Philippines: my home base, GMT+8 all year with no daylight saving.',
    home: true,
  },
  {
    id: 'london',
    name: 'London',
    location: [51.5074, -0.1278],
    label: 'London: your morning is my afternoon',
    detail: 'London: Cebu is 7–8 hours ahead, so your morning is my afternoon.',
  },
  {
    id: 'manchester',
    name: 'Manchester',
    location: [53.4808, -2.2426],
    label: 'Manchester: your morning is my afternoon',
    detail: 'Manchester: Cebu is 7–8 hours ahead, so your morning is my afternoon.',
  },
  {
    id: 'sydney',
    name: 'Sydney',
    location: [-33.8688, 151.2093],
    label: 'Sydney: 2–3 hours ahead of me',
    detail: 'Sydney: 2–3 hours ahead of Cebu, depending on daylight saving.',
  },
  {
    id: 'melbourne',
    name: 'Melbourne',
    location: [-37.8136, 144.9631],
    label: 'Melbourne: 2–3 hours ahead of me',
    detail: 'Melbourne: 2–3 hours ahead of Cebu, depending on daylight saving.',
  },
  {
    id: 'auckland',
    name: 'Auckland',
    location: [-36.8485, 174.7633],
    label: 'Auckland: your afternoon is my morning',
    detail: 'Auckland: 4–5 hours ahead of Cebu, so your afternoon is my morning.',
  },
  {
    id: 'new-york',
    name: 'New York',
    location: [40.7128, -74.006],
    label: 'New York: your evening is my morning',
    detail: 'New York: 12–13 hours behind Cebu, so your evening is my morning and overnight turnaround is often possible.',
  },
];
