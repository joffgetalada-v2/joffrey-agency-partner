import { Words } from '@/components/Words';

export function AiNote() {
  return (
    <section className="section ai" id="ai" aria-labelledby="ai-title">
      <div className="container ai-inner">
        <div className="section-head" data-reveal="group" suppressHydrationWarning>
          <p className="kicker">How I use AI</p>
          <h2 id="ai-title" className="display ai-statement" data-split>
            <Words text="AI-accelerated, human-reviewed" />
          </h2>
        </div>
        <div className="ai-body" data-reveal suppressHydrationWarning>
          <p>
            I use AI coding tools such as Claude Code to draft code and changes, then I review and test every change on
            a preview theme or staging site before it ships.
          </p>
          <ul className="ai-steps" aria-label="The order every change follows">
            <li>AI drafts</li>
            <li>I review</li>
            <li>I test on a preview theme or staging</li>
            <li>It ships</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
