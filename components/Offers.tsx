import type { CSSProperties } from 'react';
import { mailto } from '@/config/site';
import { offers } from '@/content/offers';
import { Words } from '@/components/Words';

/** "£450" -> "From £450". Tolerates a price that already starts with "From". */
const fromPrice = (price: string) => `From ${price.trim().replace(/^from\s+/i, '')}`;

export function Offers() {
  const allQuote = offers.every((offer) => !offer.price.trim());
  return (
    <section className="section" id="work-together" aria-labelledby="offers-title">
      <div className="container">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">Ways to work together</p>
          <h2 id="offers-title" className="display h2" data-split>
            <Words text="Start with one ticket, or keep me on retainer" />
          </h2>
          <p className="lead">
            Pick the shape that suits your agency. Every option starts with scope and a price or hours agreed up
            front.
          </p>
          {allQuote ? <p className="print-only print-note">Prices on request: ask for a quote.</p> : null}
        </div>
        <ul className="offers">
          {offers.map((offer, i) => (
            <li
              key={offer.id}
              className="offer"
              style={{ '--i': i } as CSSProperties}
              data-reveal
              suppressHydrationWarning
            >
              <h3>{offer.name}</h3>
              <p className="offer-summary">{offer.summary}</p>
              <ul className="offer-includes" aria-label={`${offer.name} includes`}>
                {offer.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {offer.price.trim() ? <p className="offer-price">{fromPrice(offer.price)}</p> : null}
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
