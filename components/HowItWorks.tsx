// "How it works": a pinned scroll story. The steps are a real ordered list.
// Each step has a small mock that acts it out (decoration, aria-hidden). On
// wide, tall screens the mocks play in a sticky stage beside the list,
// scrubbed by scroll: the reveal script sets --p (0 to 1) on the scene in
// focus. Elsewhere each step is a card whose mock plays once as it scrolls in.
// Without JS or with reduced motion every mock shows its final state.

import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { steps } from '@/content/steps';
import { Words } from '@/components/Words';

const css = (vars: Record<string, number>) => vars as CSSProperties;

/** Text that types itself: one span per character, numbered for the CSS. */
function Typed({ text }: { text: string }) {
  const words = text.split(' ');
  const starts = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length + 1, 0));
  return (
    <span className="typed" style={css({ '--n': text.length })}>
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span className="typed-word">
            {[...word].map((ch, ci) => (
              <span key={ci} className="ch" style={css({ '--c': starts[wi] + ci })}>
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}

function Scene({ index, name, children }: { index: number; name: string; children: ReactNode }) {
  return (
    <div className={`scene scene-${name}`} data-scene={index} suppressHydrationWarning>
      {children}
    </div>
  );
}

function SceneTicket() {
  return (
    <Scene index={0} name="ticket">
      <div className="mock-card">
        <div className="mock-tabs">
          <span className="mock-chip is-on">Jira</span>
          <span className="mock-chip">Slack</span>
          <span className="mock-chip">Email</span>
        </div>
        <p className="mock-kicker">Sample ticket</p>
        <p className="mock-title">
          <Typed text="Add a size guide to product pages" />
        </p>
        <ul className="mock-lines">
          <li style={css({ '--k': 0 })}>Show a size guide link under the size picker.</li>
          <li style={css({ '--k': 1 })}>Open it in a drawer, with text from a page in the admin.</li>
          <li style={css({ '--k': 2 })}>Same on mobile.</li>
        </ul>
        <p className="mock-row">
          <span className="mock-avatar">J</span> Assigned to Joffrey
        </p>
      </div>
    </Scene>
  );
}

function SceneScope() {
  return (
    <Scene index={1} name="scope">
      <div className="mock-card">
        <p className="mock-heading">
          Scope
          <span className="mock-badge is-gold mock-confirmed">Confirmed</span>
        </p>
        <ul className="mock-checks">
          <li style={css({ '--k': 0 })}>
            <i className="mock-check" />
            Size guide link and drawer
          </li>
          <li style={css({ '--k': 1 })}>
            <i className="mock-check" />
            Drawer text editable in the admin
          </li>
          <li style={css({ '--k': 2 })}>
            <i className="mock-check" />
            QA on mobile and desktop
          </li>
        </ul>
        <div className="mock-quote">
          <span>Before work starts</span>
          <span className="mock-chip mock-agreed">Price or hours: agreed</span>
        </div>
      </div>
    </Scene>
  );
}

function MockStore({ products }: { products: number }) {
  return (
    <div className="mock-page">
      <div className="mock-block mock-nav" style={css({ '--k': 0 })}>
        <b>Store</b>
        <span>Shop</span>
        <span>Sale</span>
      </div>
      <div className="mock-block mock-hero-block" style={css({ '--k': 1 })}>
        <b>New season</b>
        <span>Shop now</span>
      </div>
      <div className="mock-grid">
        {Array.from({ length: products }, (_, i) => (
          <span key={i} className="mock-block mock-product" style={css({ '--k': 2 + i * 0.5 })}>
            <i />
            <span className="sk" />
          </span>
        ))}
      </div>
    </div>
  );
}

function SceneBuild() {
  return (
    <Scene index={2} name="build">
      <div className="mock-browser">
        <div className="mock-bar">
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-url">Preview theme · not live</span>
        </div>
        <MockStore products={3} />
      </div>
      <div className="mock-phone">
        <div className="mock-notch" />
        <MockStore products={2} />
      </div>
      <div className="mock-qa">
        <span className="mock-chip mock-qa-desktop">
          Desktop QA <i className="mock-tick" />
        </span>
        <span className="mock-chip mock-qa-mobile">
          Mobile QA <i className="mock-tick" />
        </span>
      </div>
    </Scene>
  );
}

function SceneShip() {
  return (
    <Scene index={3} name="ship">
      <div className="mock-card">
        <p className="mock-heading">
          Ready for your review
          <span className="mock-status">
            <span className="mock-badge is-preview">Preview</span>
            <span className="mock-badge is-live">Live</span>
          </span>
        </p>
        <ul className="mock-lines">
          <li>Size guide drawer on product pages</li>
          <li>Checked on mobile and desktop</li>
        </ul>
        <div className="mock-actions">
          <span className="mock-btn is-ghost">Request changes</span>
          <span className="mock-btn mock-approve">
            Approve and publish
            <i className="mock-cursor" />
          </span>
        </div>
        <p className="mock-live">Live on the store</p>
      </div>
    </Scene>
  );
}

const scenes = [SceneTicket, SceneScope, SceneBuild, SceneShip];

export function HowItWorks() {
  return (
    <section
      className="section story"
      id="how-it-works"
      aria-labelledby="how-title"
      data-story
      data-step="0"
      suppressHydrationWarning
    >
      <div className="container">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">How it works</p>
          <h2 id="how-title" className="display h2" data-split>
            <Words text="Outsourced Shopify development that fits your process" />
          </h2>
          <p className="lead">
            Four steps from ticket to live, the same way an in-house developer would work, without the hire.
          </p>
        </div>
        <div className="story-grid">
          <ol className="story-steps">
            {steps.map((step, i) => {
              const StepScene = scenes[i];
              return (
                <li
                  key={step.title}
                  className={`story-step${i === 0 ? ' is-active' : ''}`}
                  data-story-step={i}
                  data-reveal
                  suppressHydrationWarning
                >
                  <span className="story-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  {StepScene ? (
                    <div className="step-scene" aria-hidden="true">
                      <StepScene />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <div className="story-stage" aria-hidden="true" suppressHydrationWarning>
            <div className="story-progress">
              {steps.map((step, i) => (
                <span key={step.title} style={css({ '--s': i })} />
              ))}
            </div>
            {scenes.map((StageScene, i) => (
              <StageScene key={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
