import { Hero } from '@/components/hero/Hero';
import { TimezoneBand } from '@/components/TimezoneBand';
import { HowItWorks } from '@/components/HowItWorks';
import { Services } from '@/components/Services';
import { Proof } from '@/components/Proof';
import { Testimonials } from '@/components/Testimonials';
import { Offers } from '@/components/Offers';
import { Promises } from '@/components/Promises';
import { AiNote } from '@/components/AiNote';
import { Faq } from '@/components/Faq';
import { FinalCta } from '@/components/FinalCta';
import { JsonLd } from '@/components/JsonLd';
import { agencyHours } from '@/config/availability';

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <section className="section tz" id="time-zones" aria-labelledby="tz-title">
        <div className="container">
          <div className="section-head" data-reveal suppressHydrationWarning>
            <p className="kicker">Time zones</p>
            <h2 id="tz-title" className="display h2">
              An overflow Shopify developer in a time zone that works for you
            </h2>
            <p className="lead">
              I’m in Cebu, Philippines (GMT+8). Here’s how my agency hours line up with business hours in the UK,
              Australia, New Zealand and the US today.
            </p>
            <p className="print-only print-note">
              I’m in Cebu, Philippines (GMT+8). My usual agency hours are{" "}
              <span className="nowrap">
                {agencyHours.start}–{agencyHours.end}
              </span>{" "}
              {agencyHours.city} time: that overlaps UK mornings, sits only a few hours from Australia and New
              Zealand, and US teams often get overnight turnaround.
            </p>
          </div>
          <TimezoneBand />
        </div>
      </section>
      <HowItWorks />
      <Services />
      <Proof />
      <Testimonials />
      <Offers />
      <Promises />
      <AiNote />
      <Faq />
      <FinalCta />
      <JsonLd />
    </main>
  );
}
