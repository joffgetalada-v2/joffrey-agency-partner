import Image from 'next/image';
import { bookingUrl, site } from '@/config/site';
import { ArrowRight, DownloadIcon } from '@/components/icons';
import { Words } from '@/components/Words';

export function FinalCta() {
  return (
    <section className="cta night" id="contact" aria-labelledby="cta-title">
      <Image className="cta-globe" src="/globe-dots.svg" alt="" width={1000} height={1000} unoptimized />
      <div className="container cta-inner">
        <div className="cta-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">Start here</p>
          <h2 id="cta-title" className="display cta-title" data-split>
            <Words text="Got Shopify tickets your team can’t get to?" />
          </h2>
        </div>
        <p className="lead">
          Email me the ticket or a short brief. I’ll confirm the scope and a price or hours before I start.
        </p>
        <div className="cta-actions">
          <a className="btn btn-primary" href={`mailto:${site.email}`}>
            Email me a ticket
            <ArrowRight className="btn-arrow" />
          </a>
          {bookingUrl ? (
            <a className="btn btn-ghost" href={bookingUrl}>
              Book a call
            </a>
          ) : null}
          <a className="text-link cta-email" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
        <ul className="cta-links">
          <li>
            <a className="text-link" href={site.onePagerPath} download>
              <DownloadIcon />
              Download the agency one-pager (PDF)
            </a>
          </li>
          <li>
            <a className="text-link" href={site.cvPath} download>
              <DownloadIcon />
              Download CV
            </a>
          </li>
          <li>
            <a className="text-link" href={site.portfolioUrl}>
              Full portfolio
            </a>
          </li>
        </ul>
        <div className="cta-social-wrap">
          <p className="cta-social-label">Find me on</p>
          <ul className="cta-social">
            <li>
              <a className="text-link" href={site.social.linkedin}>
                LinkedIn
              </a>
            </li>
            <li>
              <a className="text-link" href={site.social.github}>
                GitHub
              </a>
            </li>
            <li>
              <a className="text-link" href={site.social.upwork}>
                Upwork
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
