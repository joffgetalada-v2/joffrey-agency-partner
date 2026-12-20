// Time-zone helpers built on Intl.DateTimeFormat and IANA zone names, so
// daylight saving is always right. Browser-only values are read through
// useSyncExternalStore in the components, never during the server render.

export type ZoneParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

const formatters = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, f);
  }
  return f;
}

export function zoneParts(timeZone: string, date: Date): ZoneParts {
  const out: Record<string, number> = {};
  for (const p of partsFormatter(timeZone).formatToParts(date)) {
    if (p.type !== 'literal') out[p.type] = Number(p.value);
  }
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hour: out.hour % 24,
    minute: out.minute,
    second: out.second,
  };
}

/** UTC offset of a zone at a given instant, in hours (e.g. 8, 11, -5, 5.5). */
export function offsetHours(timeZone: string, date: Date): number {
  const p = zoneParts(timeZone, date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - date.getTime()) / 60000) / 60;
}

export const hhmmToHours = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h + (m || 0) / 60;
};

export const mod24 = (h: number): number => ((h % 24) + 24) % 24;

export function formatHours(h: number): string {
  const total = Math.round(mod24(h) * 60) % (24 * 60);
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Split a [start, start+length) window on a 24-hour dial into 1 or 2 segments. */
export function wrapSegments(start: number, length: number): Array<[number, number]> {
  const s = mod24(start);
  const e = s + length;
  return e <= 24 ? [[s, e]] : [[s, 24], [0, e - 24]];
}

/**
 * Overlap of two daily windows given in UTC hours. Returns the overlap length
 * and its start (UTC hours), or null when the windows never meet.
 */
export function dailyOverlap(
  aStart: number,
  aLen: number,
  bStart: number,
  bLen: number,
): { start: number; length: number } | null {
  let best: { start: number; length: number } | null = null;
  for (const shift of [-24, 0, 24]) {
    const s = Math.max(aStart, bStart + shift);
    const e = Math.min(aStart + aLen, bStart + shift + bLen);
    if (e - s > 0.01 && (!best || e - s > best.length)) best = { start: s, length: e - s };
  }
  return best;
}

export function shortOffsetName(timeZone: string, date: Date): string {
  try {
    const part = new Intl.DateTimeFormat('en-GB', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName');
    return part?.value ?? '';
  } catch {
    const off = offsetHours(timeZone, date);
    return off === 0 ? 'GMT' : `GMT${off > 0 ? '+' : ''}${off}`;
  }
}
