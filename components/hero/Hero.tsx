import { site, siteUrl } from '@/config/site';
import { ArrowRight } from '@/components/icons';
import { HeroGlobe } from './HeroGlobe';
import { StaticGlobe } from './StaticGlobe';

// "https://www.example.com/path/" -> "example.com/path", for the printed letterhead.
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export function Hero() {
  return (
    <section className="hero night" id="top" data-hero aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-inner">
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
            <strong>{site.name}</strong> · {site.role} · {site.location} ({site.utcOffsetLabel})
          </p>
        </div>
        <HeroGlobe staticGlobe={<StaticGlobe />} />
      </div>
    </section>
  );
}
