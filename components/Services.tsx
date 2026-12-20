import Image from 'next/image';
import { siteUrl } from '@/config/site';
import { services } from '@/content/services';
import { themeTileProject, themeTileShot } from '@/content/projects';
import { ArrowUpRight, ServiceIcon } from '@/components/icons';
import { Words } from '@/components/Words';

/** PageSpeed Insights for this page, built from the site URL (no score is stored here). */
const speedTestUrl = `https://pagespeed.web.dev/report?url=${encodeURIComponent(`${siteUrl.replace(/\/$/, '')}/`)}`;

/**
 * "What I take on" bento. Each tile's example shows on hover, with its button,
 * or, on touch screens, by itself when the tile reaches the middle of the
 * screen (one at a time). The reveal script owns the toggles, so this stays a
 * Server Component: no React on the client for the tiles.
 */
export function Services() {
  const shot = themeTileShot;
  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">What I take on</p>
          <h2 id="services-title" className="display h2" data-split>
            <Words text="Shopify theme development, fixes, migrations, speed and tracking" />
          </h2>
          <p className="lead">
            The overflow work your team doesn’t have hours for. Hover, tap or use the example button on a tile to
            see real work from my CV.
          </p>
        </div>
        <ul className="bento">
          {services.map((s) => {
            const exampleId = `example-${s.id}`;
            const sizeClass = s.size === 'hero' ? ' tile--hero' : s.size === 'wide' ? ' tile--wide' : '';
            return (
              <li key={s.id} className={`tile${sizeClass}`} data-open="false" data-reveal suppressHydrationWarning>
                <ServiceIcon name={s.icon} className="tile-icon" />
                <h3 className="tile-title">{s.title}</h3>
                <div className="tile-body">
                  <p className="tile-blurb">{s.blurb}</p>
                  <div className="tile-example" id={exampleId}>
                    <span className="tile-example-label">Example</span>
                    <p>{s.example}</p>
                  </div>
                </div>
                <div className="tile-actions">
                  <button
                    type="button"
                    className="tile-toggle"
                    aria-expanded="false"
                    aria-controls={exampleId}
                    suppressHydrationWarning
                  >
                    <span className="tile-toggle-icon" aria-hidden="true" />
                    Example<span className="sr-only">: {s.title}</span>
                  </button>
                  {s.id === 'speed' ? (
                    <a className="text-link tile-link" href={speedTestUrl}>
                      <span>
                        Test this page’s speed{' '}
                        <span className="nowrap">
                          yourself
                          <ArrowUpRight />
                        </span>
                      </span>
                    </a>
                  ) : null}
                </div>
                {s.size === 'hero' && shot ? (
                  <figure className="tile-shot">
                    <div className="tile-shot-frame">
                      <Image
                        src={shot.src}
                        width={shot.width}
                        height={shot.height}
                        alt={shot.alt}
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 1px"
                        loading="lazy"
                      />
                    </div>
                    <figcaption>{themeTileProject.name}: theme customisation</figcaption>
                  </figure>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
