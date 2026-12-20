import { faqs } from '@/content/faq';
import { Words } from '@/components/Words';

// Answers open and close with a short height animation (the reveal script),
// or at once with reduced motion. Plain <details>, so they work without JS.

export function Faq() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="container faq-layout">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">FAQ</p>
          <h2 id="faq-title" className="display h2" data-split>
            <Words text="Questions agencies ask before the first ticket" />
          </h2>
          <p className="lead">Rates, access, NDAs, turnaround and time zones for outsourced Shopify development.</p>
        </div>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.id} className="faq-item" id={`faq-${f.id}`}>
              <summary>
                <h3 className="faq-question">{f.question}</h3>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <div className="faq-body">
                {f.answer.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
