import Link from 'next/link';
import { site } from '@/config/site';

const nav = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#services', label: 'Services' },
  { href: '/#work', label: 'Work' },
  { href: '/#faq', label: 'FAQ' },
];

/**
 * Fixed header. Its height never changes. The reveal script switches it
 * between the night and light themes, draws the reading-progress bar where
 * scroll-driven animations aren't supported, and shows "Send me a ticket" once
 * the hero's own button has scrolled away. On narrow screens that button takes
 * the place of the portfolio and CV links; from 768 px it sits beside them.
 */
export function SiteHeader() {
  return (
    <header className="site-header" data-theme="night" data-cta="off" suppressHydrationWarning>
      <div className="progress" aria-hidden="true">
        <span className="progress-bar" />
      </div>
      <div className="container header-inner">
        <Link className="wordmark" href="/#top" prefetch={false}>
          Joffrey Getalada
        </Link>
        <nav className="header-nav" aria-label="Sections">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link className="header-link" href={item.href} prefetch={false}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          <ul className="header-links" aria-label="Portfolio and CV">
            <li>
              <a className="header-link" href={site.portfolioUrl}>
                <span className="nav-long">Full&nbsp;</span>
                <span className="nav-short-cap">portfolio</span>
              </a>
            </li>
            <li>
              <a className="header-link" href={site.cvPath} download>
                <span className="nav-long">Download&nbsp;</span>CV
              </a>
            </li>
          </ul>
          <a className="btn header-cta" href={`mailto:${site.email}`}>
            Send me a ticket
          </a>
        </div>
      </div>
    </header>
  );
}
