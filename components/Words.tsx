import { Fragment } from 'react';

/**
 * A heading's text split into words, each inside its own mask, for the
 * line-by-line reveal. The text stays one run of real HTML text with normal
 * spaces, so search engines and screen readers read it as usual. The reveal
 * script groups the words into lines once, when the heading is about to come
 * on screen. Without JavaScript or with reduced motion the words sit still.
 */
export function Words({ text }: { text: string }) {
  const words = text.split(' ');
  return words.map((word, i) => (
    <Fragment key={i}>
      <span className="w">
        <span className="wi">{word}</span>
      </span>
      {i < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
}
