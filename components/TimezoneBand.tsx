'use client';

// The time-zone panels of the globe journey (UK and Europe, Australia and New
// Zealand, the US) and the visitor's own local time. Each city row shows a
// 24-hour bar in that city's own time: its business hours, my agency hours and
// the overlap, worked out live so daylight saving is always right. The server
// HTML carries the clock-difference text, which is true all year; the live
// parts fill reserved space after hydration, so nothing moves.

import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { agencyHours, bandZones, cityBusinessHours, regions, type BandZone } from '@/config/availability';
import {
  dailyOverlap,
  formatHours,
  hhmmToHours,
  mod24,
  offsetHours,
  shortOffsetName,
  wrapSegments,
  zoneParts,
} from '@/lib/time';

// --- Browser-only values, read without hydration mismatches ----------------
const MINUTE = 60_000;

function subscribeMinute(onChange: () => void) {
  let interval = 0;
  const timeout = window.setTimeout(() => {
    onChange();
    interval = window.setInterval(onChange, MINUTE);
  }, MINUTE - (Date.now() % MINUTE) + 50);
  return () => {
    window.clearTimeout(timeout);
    window.clearInterval(interval);
  };
}
const getMinute = () => Math.floor(Date.now() / MINUTE);
const getServerMinute = () => null;

const noopSubscribe = () => () => {};
const getVisitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const getServerZone = () => '';

function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
  return minute === null ? null : new Date(minute * MINUTE);
}

// --- Static config -----------------------------------------------------------
const agencyStart = hhmmToHours(agencyHours.start);
const agencyLength = mod24(hhmmToHours(agencyHours.end) - agencyStart) || 24;
const businessStart = hhmmToHours(cityBusinessHours.start);
const businessLength = mod24(hhmmToHours(cityBusinessHours.end) - businessStart) || 24;
const zoneById = new Map(bandZones.map((z) => [z.id, z]));

// Segment on a 24-hour bar: positioned with left/width once, grown with a
// transform when its panel comes into play.
const seg = (start: number, end: number): CSSProperties => ({
  left: `${((start / 24) * 100).toFixed(3)}%`,
  width: `${(((end - start) / 24) * 100).toFixed(3)}%`,
});

/** "Your local time": hidden, in reserved space, until the browser knows it. */
export function LocalTime() {
  const now = useNow();
  const zone = useSyncExternalStore(noopSubscribe, getVisitorZone, getServerZone);
  const ready = Boolean(now && zone);
  const label = ready
    ? new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(now!)
    : '';
  return (
    <p className="tz-you" data-ready={ready ? 'true' : 'false'}>
      Your local time: <strong>{label}</strong>
      {ready ? <span className="tz-zone"> ({zone.replace(/_/g, ' ')})</span> : null}
    </p>
  );
}

function ZoneRow({ zone, now }: { zone: BandZone; now: Date | null }) {
  let clock = '';
  let note: ReactNode = `Business hours ${cityBusinessHours.start}–${cityBusinessHours.end} local time.`;
  let business: Array<[number, number]> = [];
  let agency: Array<[number, number]> = [];
  let overlapSegs: Array<[number, number]> = [];
  let nowAt: number | null = null;

  if (now) {
    const agencyUtcStart = agencyStart - offsetHours(agencyHours.timeZone, now);
    const zoneOffset = offsetHours(zone.timeZone, now);
    const zp = zoneParts(zone.timeZone, now);
    clock = `${String(zp.hour).padStart(2, '0')}:${String(zp.minute).padStart(2, '0')} · ${shortOffsetName(zone.timeZone, now)}`;
    nowAt = zp.hour + zp.minute / 60;
    business = wrapSegments(businessStart, businessLength);
    agency = wrapSegments(agencyUtcStart + zoneOffset, agencyLength);
    const overlap = dailyOverlap(businessStart - zoneOffset, businessLength, agencyUtcStart, agencyLength);
    if (overlap) {
      const hours = Math.round(overlap.length * 10) / 10;
      overlapSegs = wrapSegments(overlap.start + zoneOffset, overlap.length);
      note = (
        <>
          Overlap with my hours:{' '}
          <strong>
            {formatHours(overlap.start + zoneOffset)}–{formatHours(overlap.start + overlap.length + zoneOffset)}
          </strong>{' '}
          {zone.city} time ({hours} h).
        </>
      );
    } else {
      note = 'My hours fall outside your 9 to 5, so work moves while you’re offline.';
    }
  }

  return (
    <li className="zone">
      <p className="zone-label">
        <span className="zone-city">{zone.city}</span>
        <span className="zone-clock">{clock}</span>
      </p>
      <div className="zone-track" aria-hidden="true">
        {business.map(([s, e], i) => (
          <span key={`b${i}`} className="zone-seg zone-seg-business" style={seg(s, e)} />
        ))}
        {agency.map(([s, e], i) => (
          <span key={`a${i}`} className="zone-seg zone-seg-agency" style={seg(s, e)} />
        ))}
        {overlapSegs.map(([s, e], i) => (
          <span key={`o${i}`} className="zone-seg zone-seg-overlap" style={seg(s, e)} />
        ))}
        {nowAt !== null ? (
          <span className="zone-now" style={{ left: `${((nowAt / 24) * 100).toFixed(3)}%` }} />
        ) : null}
      </div>
      <p className="zone-note">{note}</p>
    </li>
  );
}

export function TimezoneBand() {
  const now = useNow();
  return (
    <div className="tz">
      <ul className="tz-legend" aria-label="Key to the bars">
        <li>
          <span className="swatch swatch-business" aria-hidden="true" /> Business hours (9 to 5 local)
        </li>
        <li>
          <span className="swatch swatch-agency" aria-hidden="true" /> My agency hours
        </li>
        <li>
          <span className="swatch swatch-overlap" aria-hidden="true" /> Overlap
        </li>
        <li>
          <span className="swatch swatch-now" aria-hidden="true" /> Now
        </li>
      </ul>
      <p className="tz-axis-note">Each bar runs midnight to midnight in that city’s own time.</p>
      <ol className="regions">
        {regions.map((region, i) => (
          <li
            key={region.id}
            className="region"
            data-region-panel={region.id}
            data-reveal
            style={{ '--i': i } as CSSProperties}
            suppressHydrationWarning
          >
            <p className="region-num" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h3 className="region-title">{region.title}</h3>
            <p className="region-summary">{region.summary}</p>
            <ul className="zones">
              {region.zones.map((id) => {
                const zone = zoneById.get(id);
                return zone ? <ZoneRow key={id} zone={zone} now={now} /> : null;
              })}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
