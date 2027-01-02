import { scriptTagNotice } from '@/content/notice';
import { ArrowRight } from '@/components/icons';

/**
 * The one-line notice under the header. Both texts are rendered; the script in
 * <head> sets .script-tags-stopped on <html> from the day script tags stop, and
 * app/sections.css shows the matching one.
 */
export function ScriptTagNotice() {
  return (
    <p className="notice">
      <a className="container notice-link" href={`#${scriptTagNotice.offerId}`}>
        <span className="notice-before">{scriptTagNotice.before}</span>
        <span className="notice-after">{scriptTagNotice.after}</span>
        <ArrowRight className="notice-arrow" />
      </a>
    </p>
  );
}
