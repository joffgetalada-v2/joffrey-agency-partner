import Link from 'next/link';
import { site } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer night">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link className="wordmark" href="/#top" prefetch={false}>
            Joffrey Getalada
          </Link>
          <p>
            {site.role} · {site.location} ({site.utcOffsetLabel}) · White-label Shopify development for agencies
          </p>
        </div>
        <ul className="footer-links">
          <li>
            <a href={site.portfolioUrl}>Full portfolio</a>
          </li>
          <li>
            <a href={site.cvPath} download>
              Download CV
            </a>
          </li>
          <li>
            <a href={site.social.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={site.social.github}>GitHub</a>
          </li>
          <li>
            <a href={site.social.upwork}>Upwork</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
