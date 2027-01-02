import { Fragment, type CSSProperties } from 'react';
import { mailto } from '@/config/site';
import { offers, type Offer } from '@/content/offers';
import { Words } from '@/components/Words';

/**
 * "US$700/month for 20 hours" -> amount "From US$700/month", note "for 20 hours".
 * The note goes on its own smaller line, so a long price never wraps badly.
 * Tolerates a price that already starts with "From".
 */
function splitPrice(price: string) {
  const text = price.trim().replace(/^from\s+/i, '');
  const at = text.search(/\sfor\s/);
  return at < 0
    ? { amount: `From ${text}`, note: '' }
    : { amount: `From ${text.slice(0, at)}`, note: text.slice(at + 1) };
}

function OfferPrice({ offer }: { offer: Offer }) {
  const { amount, note } = splitPrice(offer.price);
  const notes = [note, offer.priceNote].filter((text): text is string => Boolean(text));
  return (
    <p className="offer-price">
      <span className="offer-amount">{amount}</span>
      {notes.map((text) => (
        <Fragment key={text}>
          {' '}
          <span className="offer-note">{text}</span>
        </Fragment>
      ))}
    </p>
  );
}

/** The list of what's included and, where a package has limits, what isn't. */
function OfferScope({ offer }: { offer: Offer }) {
  const list = (
    <ul className="offer-includes" aria-label={`${offer.name} includes`}>
      {offer.includes.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  if (!offer.excludes) return list;
  return (
    <div className="offer-scope">
      {list}
      <p className="offer-excludes">
        <strong>Not included:</strong> {offer.excludes}
      </p>
    </div>
  );
}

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
        <ul className="offers" suppressHydrationWarning>
          {offers.map((offer, i) => (
            <li
              key={offer.id}
              id={offer.id}
              className="offer"
              style={{ '--i': i } as CSSProperties}
              data-reveal
              suppressHydrationWarning
            >
              <h3>{offer.name}</h3>
              <p className="offer-summary">{offer.summary}</p>
              <OfferScope offer={offer} />
              {offer.price.trim() ? <OfferPrice offer={offer} /> : null}
              <a className="btn btn-ghost" href={mailto(offer.subject ?? offer.name)}>
                {offer.cta}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
