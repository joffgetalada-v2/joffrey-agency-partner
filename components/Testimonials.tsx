// Renders only real testimonials from content/testimonials.json.
// The file ships empty, so this section stays hidden until it has entries.

import testimonials from '@/content/testimonials.json';

type Testimonial = { quote: string; name: string; role?: string; company?: string };

const items = (testimonials as Testimonial[]).filter((t) => t && t.quote && t.name);

export function Testimonials() {
  if (items.length === 0) return null;
  return (
    <section className="section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="section-head" data-reveal suppressHydrationWarning>
          <p className="kicker">Testimonials</p>
          <h2 id="testimonials-title" className="display h2">
            What agencies say
          </h2>
        </div>
        <ul className="quotes">
          {items.map((t) => (
            <li key={`${t.name}-${t.quote.slice(0, 24)}`}>
              <figure className="quote" data-reveal suppressHydrationWarning>
                <blockquote>
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption>
                  {t.name}
                  {t.role ? `, ${t.role}` : ''}
                  {t.company ? `, ${t.company}` : ''}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
