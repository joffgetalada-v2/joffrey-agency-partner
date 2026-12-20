import { mailto } from '@/config/site';
import { offers } from '@/content/offers';

export function Offers() {
  const allQuote = offers.every((offer) => !offer.price.trim());
  return (
    <section className="section" id="work-together" aria-labelledby="offers-title">
      <div className="container">
        <div className="section-head" data-reveal suppressHydrationWarning>
          <p className="kicker">Ways to work together</p>
          <h2 id="offers-title" className="display h2">
            Start with one ticket, or keep me on retainer
          </h2>
          <p className="lead">
            Pick the shape that suits your agency. Every option starts with scope and a price or hours agreed up
            front.
          </p>
          {allQuote ? <p className="print-only print-note">Prices on request: ask for a quote.</p> : null}
        </div>
        <ul className="offers" data-all-quote={allQuote || undefined}>
          {offers.map((offer) => (
            <li key={offer.id} className="offer" data-reveal suppressHydrationWarning>
              <h3>{offer.name}</h3>
              <p className="offer-summary">{offer.summary}</p>
              <ul className="offer-includes" aria-label={`${offer.name} includes`}>
                {offer.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="offer-price">{offer.price.trim() ? offer.price : 'Ask for a quote'}</p>
              <a className="btn btn-ghost" href={mailto(offer.name)}>
                {offer.cta}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
