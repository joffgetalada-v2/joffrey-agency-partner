import Link from 'next/link';
import { site } from '@/config/site';

const nav = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#services', label: 'Services' },
  { href: '/#proof', label: 'Proof' },
  { href: '/#faq', label: 'FAQ' },
];

export function SiteHeader() {
  return (
    <header className="site-header" data-theme="night" suppressHydrationWarning>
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
        <ul className="header-actions" aria-label="Portfolio and CV">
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
          <li>
            <a className="btn header-cta" href={`mailto:${site.email}`}>
              Send me a ticket
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
