import { services } from '@/content/services';
import { SectionsArt, ServiceIcon } from '@/components/icons';
import { TileToggle } from '@/components/TileToggle';

export function Services() {
  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-head" data-reveal suppressHydrationWarning>
          <p className="kicker">What I take on</p>
          <h2 id="services-title" className="display h2">
            Shopify theme development, fixes, migrations, speed and tracking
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
                <TileToggle controls={exampleId} title={s.title} />
                {s.size === 'hero' ? <SectionsArt className="tile-art" /> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
