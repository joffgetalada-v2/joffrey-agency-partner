import { mailto } from '@/config/site';

const plans = [
  {
    name: 'Essential Care',
    price: 'From US$99/month',
    time: 'Up to 2 hours for one website',
    summary: 'For a small Shopify or WordPress site that needs regular attention.',
    includes: [
      'One planned monthly review of key public pages, with a short status summary.',
      'Small content, layout or theme fixes within the time allowance.',
      'WordPress updates or Shopify theme checks, as appropriate and agreed.',
    ],
  },
  {
    name: 'Priority Care',
    price: 'From US$199/month',
    time: 'Up to 4 hours for one website',
    summary: 'For a site with a recurring backlog of small updates and fixes.',
    includes: [
      'Everything in Essential Care, with additional time for planned tasks.',
      'Priority scheduling within agreed working hours.',
      'A prioritized task list, progress summary and remaining time update.',
    ],
  },
] as const;

export function WebsiteCare() {
  return (
    <section className="section" id="website-care" aria-labelledby="website-care-title">
      <div className="container">
        <div className="section-head">
          <p className="kicker">Monthly website maintenance</p>
          <h2 id="website-care-title" className="display h2">A little care, every month.</h2>
          <p className="lead">
            Ongoing Shopify and WordPress support for one small business website or store. Keep a trusted
            developer on hand for agreed checks and small improvements without an open-ended commitment.
          </p>
        </div>
        <ul className="maintenance-plans">
          {plans.map((plan) => (
            <li key={plan.name} className="maintenance-plan">
              <h3>{plan.name}</h3>
              <p className="offer-summary">{plan.summary}</p>
              <ul className="offer-includes" aria-label={`${plan.name} includes`}>
                {plan.includes.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="offer-price">
                <span className="offer-amount">{plan.price}</span>
                <span className="offer-note">{plan.time}</span>
              </p>
              <a className="btn btn-ghost" href={mailto(`Monthly Website Care: ${plan.name}`)}>
                Enquire about {plan.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="maintenance-terms">
          <h3>How monthly care works</h3>
          <ul>
            <li>Send your public site URL, platform and priorities. Please do not email passwords.</li>
            <li>Scope, access, availability, timing and price are agreed before each monthly period. No automatic billing; renew only by agreement.</li>
            <li>Checks, communication, diagnosis, backups, updates, testing and changes all count toward the cap. Unused time does not roll over; extra work needs a separate quote and approval.</li>
            <li>Changes use a preview theme or staging site with an appropriate backup and rollback plan. Live changes require your written approval.</li>
            <li>Hosting, domains, paid apps or plugins, custom builds, redesigns, migrations, incident response and emergency or after-hours support are not included.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
