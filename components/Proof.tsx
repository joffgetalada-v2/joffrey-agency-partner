import { site } from '@/config/site';
import { projects } from '@/content/projects';
import { CountUp } from '@/components/CountUp';
import { ArrowUpRight } from '@/components/icons';

// Numbers come only from the CV.
const stats = [
  { value: 100, suffix: '+', label: 'Shopify and Shopify Plus stores delivered' },
  { value: 12, suffix: '+', label: 'years in e-commerce' },
  { value: 6, suffix: '+', label: 'years on the Timex & Guess Watches storefronts' },
];

export function Proof() {
  return (
    <section className="section" id="proof" aria-labelledby="proof-title">
      <div className="container">
        <div className="section-head" data-reveal suppressHydrationWarning>
          <p className="kicker">Track record</p>
          <h2 id="proof-title" className="display h2">
            A Shopify Plus developer with the miles on the clock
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
        <ul className="projects">
          {projects.map((p) => (
            <li key={p.id} className="project" data-reveal suppressHydrationWarning>
              <p className="project-platform">{p.platform}</p>
              <h3>{p.name}</h3>
              <div>
                <p>{p.summary}</p>
                {p.note ? <p className="project-note">{p.note}</p> : null}
              </div>
              <a className="text-link" href={site.portfolioUrl}>
                <span>
                  See {p.name} in my full{' '}
                  <span className="nowrap">
                    portfolio
                    <ArrowUpRight />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
