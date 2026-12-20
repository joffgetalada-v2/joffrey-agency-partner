import { PromiseIcon } from '@/components/icons';
import { promises } from '@/content/promises';
import { Words } from '@/components/Words';

export function Promises() {
  return (
    <section className="section" id="white-label" aria-labelledby="promises-title">
      <div className="container">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">White-label promises</p>
          <h2 id="promises-title" className="display h2" data-split>
            <Words text="Your white-label Shopify developer, invisible by default" />
          </h2>
          <p className="lead">The client relationship stays yours. These four promises hold on every ticket.</p>
        </div>
        {/* The icons draw their outlines once the list comes into view. */}
        <ul className="promises" data-reveal suppressHydrationWarning>
          {promises.map((p) => (
            <li key={p.icon} className="promise">
              <PromiseIcon name={p.icon} className="promise-icon" />
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
