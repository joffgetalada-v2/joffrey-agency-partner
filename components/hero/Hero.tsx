import { site, siteUrl } from '@/config/site';
import { agencyHours } from '@/config/availability';
import { ArrowRight } from '@/components/icons';
import { ScriptTagNotice } from '@/components/ScriptTagNotice';
import { Words } from '@/components/Words';
import { LocalTime, TimezoneBand } from '@/components/TimezoneBand';
import { HeroGlobe } from './HeroGlobe';
import { StaticGlobe } from './StaticGlobe';

// "https://www.example.com/path/" -> "example.com/path", for the printed letterhead.
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/**
 * The hero and the time zones as one scroll story, the "globe journey".
 * From 1024 px wide the globe stays pinned on the right while the three region
 * panels scroll past on the left; the reveal script marks the active panel and
 * the globe turns to it. Below 1024 px, with reduced motion and without
 * JavaScript nothing is pinned: the panels are plain cards under a static globe.
 * The hero headline and intro never animate in.
 */
export function Hero() {
  return (
    <section
      className="hero journey night"
      id="top"
      data-hero
      data-journey
      aria-labelledby="hero-title"
      suppressHydrationWarning
    >
      <div className="hero-bg" aria-hidden="true" />
      <ScriptTagNotice />
      <div className="container journey-grid">
        <div className="print-only print-letterhead">
          <p className="print-name">{site.name}</p>
          <p className="print-contact">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={siteUrl}>{bare(siteUrl)}</a>
            <a href={site.portfolioUrl}>{bare(site.portfolioUrl)}</a>
            <a href={site.social.linkedin}>{bare(site.social.linkedin)}</a>
          </p>
        </div>
        <div className="hero-copy">
          <p className="hero-eyebrow">
            White-label Shopify developer for agencies in the UK, Australia, New Zealand and the US
          </p>
          <h1 id="hero-title" className="display hero-title">
            {site.headline}
          </h1>
          <p className="hero-sub">{site.subhead}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={`mailto:${site.email}`}>
              Send me a ticket
              <ArrowRight className="btn-arrow" />
            </a>
            <a className="btn btn-ghost" href="#how-it-works">
              See how it works
            </a>
          </div>
          <p className="hero-meta">
            <strong>{site.name}</strong> · {site.role}
          </p>
        </div>

        <div className="journey-visual">
          <div className="journey-sticky">
            <HeroGlobe staticGlobe={<StaticGlobe />} />
            <div className="journey-intro">
              <p className="journey-where">
                I’m in {site.location} ({site.utcOffsetLabel}). My usual agency hours are{' '}
                <strong className="nowrap">
                  {agencyHours.start}–{agencyHours.end}
                </strong>{' '}
                {agencyHours.city} time.
              </p>
              <LocalTime />
            </div>
          </div>
        </div>

        <div className="journey-body" id="time-zones">
          <div className="section-head journey-head" data-reveal="group" suppressHydrationWarning>
            <p className="kicker">Time zones</p>
            <h2 id="tz-title" className="display h2" data-split>
              <Words text="An overflow Shopify developer in a time zone that works for you" />
            </h2>
          </div>
          <p className="print-only print-note">
            I’m in Cebu, Philippines (GMT+8). My usual agency hours are{' '}
            <span className="nowrap">
              {agencyHours.start}–{agencyHours.end}
            </span>{' '}
            {agencyHours.city} time: that overlaps UK mornings, sits only a few hours from Australia and New
            Zealand, and US teams often get overnight turnaround.
          </p>
          <TimezoneBand />
        </div>
      </div>
    </section>
  );
}
