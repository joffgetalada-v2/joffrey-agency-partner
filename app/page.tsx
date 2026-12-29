import { Hero } from '@/components/hero/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { Services } from '@/components/Services';
import { Proof } from '@/components/Proof';
import { Testimonials } from '@/components/Testimonials';
import { WebsiteCare } from '@/components/WebsiteCare';
import { Offers } from '@/components/Offers';
import { Promises } from '@/components/Promises';
import { AiNote } from '@/components/AiNote';
import { Faq } from '@/components/Faq';
import { FinalCta } from '@/components/FinalCta';
import { JsonLd } from '@/components/JsonLd';

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      {/* The hero and the time zones are one section: the globe journey. */}
      <Hero />
      <HowItWorks />
      <Services />
      <Proof />
      <Testimonials />
      <Offers />
      <WebsiteCare />
      <Promises />
      <AiNote />
      <Faq />
      <FinalCta />
      <JsonLd />
    </main>
  );
}
