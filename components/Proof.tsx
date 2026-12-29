import Image from 'next/image';
import { site } from '@/config/site';
import { projects } from '@/content/projects';
import { CountUp } from '@/components/CountUp';
import { ArrowUpRight } from '@/components/icons';
import { Words } from '@/components/Words';

// Numbers come only from the CV.
const stats = [
  { value: 100, suffix: '+', label: 'Shopify and Shopify Plus stores delivered' },
  { value: 12, suffix: '+', label: 'years in e-commerce' },
  { value: 6, suffix: '+', label: 'years on the Timex & Guess Watches storefronts' },
];

/**
 * "Recent work": the CV's selected projects as a gallery. On wide, tall
 * screens the row is pinned and scrolling down moves the cards sideways (the
 * reveal script sets the height and the offset); everywhere else it is a
 * swipeable row with scroll-snap. With reduced motion nothing is pinned.
 */
export function Proof() {
  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="container work-head">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">Recent work</p>
          <h2 id="work-title" className="display h2" data-split>
            <Words text="A Shopify Plus developer with the miles on the clock" />
          </h2>
          <p className="lead">
            Brands in the US, Europe, Australia, New Zealand and Singapore, from new builds to migrations, speed work
            and root-cause fixes.
          </p>
        </div>
        <ul className="stats" data-reveal suppressHydrationWarning>
          {stats.map((s) => (
            <li key={s.label} className="stat">
              <span className="stat-value">
                <CountUp value={s.value} suffix={s.suffix} />
              </span>
              <span className="stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="gallery" data-gallery suppressHydrationWarning>
        <div className="gallery-sticky">
          <ul className="gallery-track" aria-label="Selected projects" data-reveal suppressHydrationWarning>
            {projects.map((p) => (
              <li key={p.id} className={`work-card${p.image ? '' : ' work-card--text'}`}>
                {p.image ? (
                  <div className="work-shot">
                    <Image
                      src={p.image.src}
                      width={p.image.width}
                      height={p.image.height}
                      alt={p.image.alt}
                      sizes="(min-width: 3200px) 32rem, (min-width: 2400px) 26rem, (min-width: 1024px) clamp(17rem, 23vw, 23rem), min(80vw, 22rem)"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="work-shot work-shot--text" aria-hidden="true">
                    <span>{p.platform}</span>
                  </div>
                )}
                <div className="work-body">
                  <p className="work-platform">{p.platform}</p>
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  {p.note ? <p className="work-note">{p.note}</p> : null}
                  {p.url ? (
                    <a className="text-link work-link" href={p.url}>
                      <span>
                        Visit{' '}
                        <span className="nowrap">
                          {p.urlLabel}
                          <ArrowUpRight />
                        </span>
                      </span>
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container work-foot">
        <p className="work-credit">Homepage screenshots from my portfolio. Each card says what I worked on.</p>
        <a className="text-link" href={site.portfolioUrl}>
          <span>
            More in my full{' '}
            <span className="nowrap">
              portfolio
              <ArrowUpRight />
            </span>
          </span>
        </a>
      </div>
      <div className="container product-feature-wrap">
        <article className="product-feature" aria-labelledby="shoppable-gallery-title">
          <div className="product-preview">
            <Image
              src="/work/shoppable-gallery-pro.webp"
              width={1100}
              height={711}
              alt="Shoppable Gallery Pro demo storefront showing responsive art print tiles with prices and product links"
              sizes="(min-width: 900px) min(44vw, 38rem), calc(100vw - 4rem)"
              loading="lazy"
            />
            <p className="product-preview-caption">Demo storefront · Shoppable Gallery Pro</p>
          </div>
          <div className="product-feature-copy">
            <p className="kicker">Reusable Shopify sections</p>
            <h3 id="shoppable-gallery-title" className="display h2">Shoppable Gallery Pro</h3>
            <p>
              A standalone Liquid section I built for product galleries and lookbooks. It includes responsive layouts,
              product links, optional prices and badges, with no monthly app subscription.
            </p>
            <p className="product-feature-note">Tested on Dawn and Horizon · US$9 one-time · Single-store licence</p>
            <a className="text-link product-feature-link" href="https://payhip.com/b/tz3SP">
              Explore Shoppable Gallery Pro <ArrowUpRight />
            </a>
          </div>
        </article>
        <article className="product-feature product-feature--compact" aria-labelledby="profit-calculator-title">
          <div className="product-feature-copy">
            <p className="kicker">Shopify planning tools</p>
            <h3 id="profit-calculator-title" className="display">Shopify Profit &amp; Break-even Calculator</h3>
            <p>
              An editable Excel workbook to estimate per-order margin, break-even ROAS and monthly sales targets
              from your own cost assumptions. For educational planning, not financial advice.
            </p>
            <p className="product-feature-note">US$7 one-time · Digital workbook (.xlsx)</p>
          </div>
          <a className="text-link product-feature-link" href="https://payhip.com/b/hvuEY">
            View the calculator <ArrowUpRight />
          </a>
        </article>
        <p className="product-store-link">
          <a className="text-link" href="https://payhip.com/ShoppableGalleryPro">
            Browse Joffrey’s Commerce Studio <ArrowUpRight />
          </a>
        </p>
      </div>
    </section>
  );
}
