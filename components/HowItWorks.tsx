// "How it works": a pinned scroll story. The steps are a real ordered list.
// The sticky stage beside them is decoration (aria-hidden). Without JS, with
// reduced motion or on short screens it is hidden and the list stays plain.

import { steps } from '@/content/steps';

function SceneTicket() {
  return (
    <div className="scene" data-scene="0">
      <div className="mock-card">
        <div className="mock-tabs">
          <span className="mock-chip is-on">Jira</span>
          <span className="mock-chip">Slack</span>
          <span className="mock-chip">Email</span>
        </div>
        <p className="mock-heading">
          Ticket <span className="mock-badge">New</span>
        </p>
        <span className="sk sk-title" />
        <span className="sk" />
        <span className="sk sk-80" />
        <span className="sk sk-60" />
        <div className="mock-row">
          <span className="mock-avatar">J</span> Assigned to Joffrey
        </div>
      </div>
    </div>
  );
}

function SceneScope() {
  return (
    <div className="scene" data-scene="1">
      <div className="mock-card">
        <p className="mock-heading">
          Scope <span className="mock-badge is-gold">Confirmed</span>
        </p>
        <ul className="mock-checks">
          <li>
            <i className="mock-check" />
            <span className="sk sk-80" />
          </li>
          <li>
            <i className="mock-check" />
            <span className="sk sk-60" />
          </li>
          <li>
            <i className="mock-check" />
            <span className="sk" />
          </li>
        </ul>
        <div className="mock-quote">
          <span>Price or hours</span>
          <span className="mock-chip is-on">Agreed before work starts</span>
        </div>
      </div>
    </div>
  );
}

function MockPage() {
  return (
    <div className="mock-page">
      <div className="mock-nav">
        <span className="sk sk-40" />
        <span className="sk sk-40" />
      </div>
      <i className="mock-hero-block" />
      <div className="mock-grid">
        {[0, 1, 2].map((i) => (
          <span key={i} className="mock-product">
            <i />
            <span className="sk sk-80" />
          </span>
        ))}
      </div>
    </div>
  );
}

function SceneBuild() {
  return (
    <div className="scene scene-build" data-scene="2">
      <div className="mock-browser">
        <div className="mock-bar">
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-url">Preview theme · not live</span>
        </div>
        <MockPage />
      </div>
      <div className="mock-phone">
        <div className="mock-notch" />
        <MockPage />
      </div>
      <div className="mock-qa">
        <span className="mock-chip is-on">Mobile QA</span>
        <span className="mock-chip is-on">Desktop QA</span>
      </div>
    </div>
  );
}

function SceneShip() {
  return (
    <div className="scene" data-scene="3">
      <div className="mock-card">
        <p className="mock-heading">
          Ready for your review <span className="mock-badge">Preview</span>
        </p>
        <span className="sk sk-title" />
        <span className="sk" />
        <span className="sk sk-60" />
        <div className="mock-actions">
          <span className="mock-btn is-ghost">Request changes</span>
          <span className="mock-btn">Approve and publish</span>
        </div>
        <p className="mock-live">Goes live on your go-ahead</p>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section className="section story" id="how-it-works" aria-labelledby="how-title" data-story data-step="0" suppressHydrationWarning>
      <div className="container">
        <div className="section-head" data-reveal suppressHydrationWarning>
          <p className="kicker">How it works</p>
          <h2 id="how-title" className="display h2">
            Outsourced Shopify development that fits your process
          </h2>
          <p className="lead">
            Four steps from ticket to live, the same way an in-house developer would work, without the hire.
          </p>
        </div>
        <div className="story-grid">
          <ol className="story-steps">
            {steps.map((step, i) => (
              <li key={step.title} className={`story-step${i === 0 ? ' is-active' : ''}`} data-story-step={i} suppressHydrationWarning>
                <span className="story-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="story-stage" aria-hidden="true">
            <div className="story-progress">
              <span />
              <span />
              <span />
              <span />
            </div>
            <SceneTicket />
            <SceneScope />
            <SceneBuild />
            <SceneShip />
          </div>
        </div>
      </div>
    </section>
  );
}
