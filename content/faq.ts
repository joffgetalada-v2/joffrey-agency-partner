// FAQ copy. Facts only from the CV and Joffrey's briefs (prices in step with
// content/offers.ts; the 1 March 2027 date is Shopify's, see content/notice.ts):
// no payment terms, guarantees or refund policies.

import { agencyHours } from '@/config/availability';

export type Faq = { id: string; question: string; answer: string[] };

export const faqs: Faq[] = [
  {
    id: 'rates',
    question: 'What do you charge?',
    answer: [
      'Packages start at US$99 for a paid trial ticket, US$199 for a Shopify Fix Pack (up to 5 small fixes), US$250 per store for a Script Tag and Tracking Rescue (from US$500 with GA4, GTM and Meta Pixel rebuilt), US$300 for a Tracking Audit + Fix and US$600 for a Speed Sprint. A monthly retainer starts at US$700 for 20 hours. One-off tickets outside a package start at US$35 an hour. I confirm the exact price or hours before I start, so you can quote your client with confidence.',
    ],
  },
  {
    id: 'script-tags',
    question: 'What happens to my clients’ stores on 1 March 2027?',
    answer: [
      'Anything an app still loads through a script tag stops loading, unless the app’s maker moves it or someone replaces it. I can check a public store without a login. I only need store access for the fix and for checking purchase tracking.',
    ],
  },
  {
    id: 'access',
    question: 'How do you get access to the store?',
    answer: [
      'However your agency already works: collaborator or staff access on the Shopify store, or your Git workflow on GitHub, GitLab or Bitbucket.',
      'You keep all code and access, and you can remove mine whenever the work is done.',
    ],
  },
  {
    id: 'nda',
    question: 'Will you sign our NDA?',
    answer: [
      'Yes, I’m happy to sign your NDA. I never contact your client unless you ask, and your client’s work stays off my portfolio unless you say so in writing.',
    ],
  },
  {
    id: 'turnaround',
    question: 'How fast do you turn tickets around?',
    answer: [
      'It depends on the size of the ticket, and I confirm a timeline along with the scope before I start. Small fixes are usually quick.',
      'Because I work in GMT+8, US agencies often get overnight turnaround: send it at the end of your day and it has usually moved on by your morning.',
    ],
  },
  {
    id: 'time-zones',
    question: 'Which time zones do you work with?',
    answer: [
      `I’m in Cebu, Philippines (GMT+8) and work with agencies in the UK, Australia, New Zealand and the US. My usual agency hours are ${agencyHours.start}–${agencyHours.end} ${agencyHours.city} time.`,
      'GMT+8 overlaps UK mornings and sits only a few hours from Australia and New Zealand, and US teams often get overnight turnaround. The time-zone panels at the top of this page show how my hours line up with yours today.',
    ],
  },
  {
    id: 'go-live',
    question: 'What happens before anything goes live?',
    answer: [
      'Every change is built on a preview theme or your staging site and tested on mobile and desktop. You review it there.',
      'Nothing goes live until you approve it. Then you ship it, or I ship it on your go-ahead.',
    ],
  },
  {
    id: 'white-label',
    question: 'Will my client know you’re involved?',
    answer: [
      'Only if you want them to. I work white-label, inside your tickets and tools, and I never contact your client unless you ask.',
    ],
  },
  {
    id: 'platforms',
    question: 'Do you work on Shopify Plus, and on other platforms?',
    answer: [
      'Yes. I’m a Shopify Plus developer and have delivered 100+ Shopify and Shopify Plus stores for brands in the US, Europe, Australia, New Zealand and Singapore.',
      'I also build and look after WordPress and WooCommerce sites, and I’ve worked on Salesforce Commerce Cloud storefronts.',
    ],
  },
];
