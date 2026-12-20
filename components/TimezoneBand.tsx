'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { agencyHours, bandZones, cityBusinessHours } from '@/config/availability';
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

// --- Static config -----------------------------------------------------------
const agencyStart = hhmmToHours(agencyHours.start);
const agencyLength = mod24(hhmmToHours(agencyHours.end) - agencyStart) || 24;
const businessStart = hhmmToHours(cityBusinessHours.start);
const businessLength = mod24(hhmmToHours(cityBusinessHours.end) - businessStart) || 24;
const pct = (h: number) => `${((h / 24) * 100).toFixed(3)}%`;

const AXIS = [0, 6, 12, 18, 24];

export function TimezoneBand() {
  const minute = useSyncExternalStore(subscribeMinute, getMinute, getServerMinute);
  const visitorZone = useSyncExternalStore(noopSubscribe, getVisitorZone, getServerZone);
  const now = minute === null ? null : new Date(minute * MINUTE);

  let visitorOffset = 0;
  let visitorNow = 0;
  let agencyOffset = 8;
  let visitorLabel = '';
  if (now) {
    visitorOffset = offsetHours(visitorZone, now);
    const vp = zoneParts(visitorZone, now);
    visitorNow = vp.hour + vp.minute / 60;
    agencyOffset = offsetHours(agencyHours.timeZone, now);
    visitorLabel = new Intl.DateTimeFormat('en-GB', {
      timeZone: visitorZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(now);
  }

  // Agency hours in UTC, then on the visitor's own 24-hour dial.
  const agencyUtcStart = agencyStart - agencyOffset;
  const agencySegs = now ? wrapSegments(agencyUtcStart + visitorOffset, agencyLength) : [];

  return (
    <div className="tz-panel" data-reveal suppressHydrationWarning>
      <div className="tz-top">
        <p className="tz-you">
          Your local time: <strong>{visitorLabel}</strong>
          {visitorZone && now ? <span className="tz-zone"> ({visitorZone.replace(/_/g, ' ')})</span> : null}
        </p>
        <ul className="tz-legend" aria-label="Key">
          <li>
            <span className="swatch swatch-business" aria-hidden="true" /> Business hours (9 to 5 local)
          </li>
          <li>
            <span className="swatch swatch-agency" aria-hidden="true" /> My agency hours
          </li>
          <li>
            <span className="swatch swatch-now" aria-hidden="true" /> Now
          </li>
        </ul>
      </div>

      <ul className="tz-rows">
        {bandZones.map((zone) => {
          let clock = '';
          let note: ReactNode = zone.home
            ? `My agency hours: ${agencyHours.start}–${agencyHours.end} ${agencyHours.city} time (GMT+8).`
            : `Business hours ${cityBusinessHours.start}–${cityBusinessHours.end} local time.`;
          let businessSegs: Array<[number, number]> = [];

          if (now) {
            const zoneOffset = offsetHours(zone.timeZone, now);
            const zp = zoneParts(zone.timeZone, now);
            clock = `${String(zp.hour).padStart(2, '0')}:${String(zp.minute).padStart(2, '0')} · ${shortOffsetName(zone.timeZone, now)}`;
            if (!zone.home) {
              const businessUtcStart = businessStart - zoneOffset;
              businessSegs = wrapSegments(businessUtcStart + visitorOffset, businessLength);
              const overlap = dailyOverlap(businessUtcStart, businessLength, agencyUtcStart, agencyLength);
              if (overlap) {
                const hours = Math.round(overlap.length * 10) / 10;
                note = (
                  <>
                    Overlap with my hours: <strong>{formatHours(overlap.start + zoneOffset)}–{formatHours(overlap.start + overlap.length + zoneOffset)}</strong>{' '}
                    {zone.city} time ({hours} h).
                  </>
                );
              } else {
                note = 'My hours fall outside your 9 to 5, so work moves while you’re offline.';
              }
            }
          }

          return (
            <li key={zone.id} className="tz-row" data-home={zone.home ? 'true' : undefined}>
              <p className="tz-label">
                <span className="tz-city">{zone.city}</span>
                <span className="tz-clock">{clock}</span>
              </p>
              <div className="tz-track" aria-hidden="true">
                {businessSegs.map(([s, e], i) => (
                  <span key={`b${i}`} className="tz-seg tz-seg-business" style={{ left: pct(s), width: pct(e - s) }} />
                ))}
                {agencySegs.map(([s, e], i) => (
                  <span key={`a${i}`} className="tz-seg tz-seg-agency" style={{ left: pct(s), width: pct(e - s) }} />
                ))}
                {now ? <span className="tz-now" style={{ left: pct(visitorNow) }} /> : null}
              </div>
              <p className="tz-note">{note}</p>
            </li>
          );
        })}
      </ul>

      <div className="tz-axis-wrap" aria-hidden="true">
        <div className="tz-axis">
          {AXIS.map((h) => (
            <span key={h} style={{ left: pct(h) }}>
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
      </div>
      <p className="tz-foot">
        The band runs midnight to midnight in your own time zone. Daylight saving is handled automatically.
      </p>
    </div>
  );
}
