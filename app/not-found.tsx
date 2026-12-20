import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/config/site';

export const metadata: Metadata = {
  title: 'Page not found | Joffrey Getalada',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="not-found">
      <div className="not-found-inner">
        <p className="kicker">404</p>
        <h1 className="display">This page doesn’t exist</h1>
        <p className="lead">
          The link may be old or mistyped. Everything about working with me is on the home page.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/">
            Go to the home page
          </Link>
          <a className="btn btn-ghost" href={`mailto:${site.email}`}>
            Email me
          </a>
        </div>
      </div>
    </main>
  );
}
