export interface ProductItem {
  id: 'corrugated' | 'duplex' | 'labels';
  index: string;
  name: string;
  optionValue: string;
  ctaLabel: string;
  description: string;
  specs: string[];
}

export interface ServiceEntry {
  index: string;
  title: string;
  description: string;
}

export interface WhyEntry {
  index: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  timing: string;
  description: string;
}

export interface HeroBeat {
  id: string;
  chapter: string;
  label: string;
  kicker: string;
  headline: string;
  body: string;
  range: [number, number];
}

export const BRAND = {
  name: 'Sriom Print & Packaging',
  logoSrc: '/assets/sriom-logo.png',
  phoneDisplay: '+91 7517348880',
  phoneHref: 'tel:+917517348880',
  email: 'sriomprints@gmail.com',
  emailHref: 'mailto:sriomprints@gmail.com',
  websiteDisplay: 'www.sriomprints.com',
  websiteHref: 'https://www.sriomprints.com',
  addressLines: [
    '17 Section, Behind JLaxmi Mobiles',
    'Ulhasnagar, Maharashtra 421003, India',
  ],
  hours: 'Mon–Sat, 9:30 AM – 6:30 PM',
  copyright: '© 2027 Sriom Print & Packaging',
};

export const NAV_LINKS = [
  { label: 'Products', href: '#products' },
  { label: 'Services', href: '#services' },
  { label: 'Why Sriom', href: '#why' },
  { label: 'Process', href: '#process' },
];

export const HERO_BEATS: HeroBeat[] = [
  {
    id: 'packaging',
    chapter: '01',
    label: 'Board',
    kicker: 'Ulhasnagar manufacturing · Direct press supply',
    headline: 'Quality packaging,\ndelivered on time.',
    body: 'We manufacture the labels, boxes and cartons your production line depends on, designed, printed and dispatched on a date you can plan around.',
    range: [0, 0.28],
  },
  {
    id: 'structure',
    chapter: '02',
    label: 'Structure',
    kicker: '3 · 5 · 7-ply board & 300 GSM duplex',
    headline: 'Engineered folds\nbuilt for transit.',
    body: 'Precision die-cuts, scored creases, and interlocking structural strength tuned to your exact product dimensions and load weight.',
    range: [0.28, 0.56],
  },
  {
    id: 'print',
    chapter: '03',
    label: 'Print',
    kicker: 'Four-colour offset · Spot-UV · Colour-matched',
    headline: 'Press-ready colour\nmatched to artwork.',
    body: 'Sharp offset runs, matt or gloss lamination, and die-cut paper or PP sticker rolls calibrated so every batch matches your proof.',
    range: [0.56, 0.82],
  },
  {
    id: 'dispatch',
    chapter: '04',
    label: 'Dispatch',
    kicker: '98%+ on-time dispatch · 4-stage inspection',
    headline: 'Packed, checked,\ndispatched on schedule.',
    body: 'Every batch clears board, print, size and finish inspection before loading — with tracking shared the same day it leaves the floor.',
    range: [0.82, 1.0],
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'corrugated',
    index: '01',
    name: 'Corrugated cartons',
    optionValue: 'Corrugated cartons',
    ctaLabel: 'Request carton rates',
    description:
      '3-ply, 5-ply and 7-ply cartons built for transit. Strong board, clean die-cuts, print that survives the journey.',
    specs: [
      '3 · 5 · 7-ply board',
      '180 GSM liner options',
      'Custom dimensions',
      '4-colour offset print',
    ],
  },
  {
    id: 'duplex',
    index: '02',
    name: 'Duplex boxes',
    optionValue: 'Duplex boxes',
    ctaLabel: 'Request box rates',
    description:
      'Printed duplex boxes for retail and gifting. Matt laminated, spot-UV ready, sharp on the shelf.',
    specs: [
      '300 GSM duplex board',
      'Matt or gloss lamination',
      'UV spot finishing',
      'Window die-cutting',
    ],
  },
  {
    id: 'labels',
    index: '03',
    name: 'Sticker labels',
    optionValue: 'Sticker labels',
    ctaLabel: 'Request label rates',
    description:
      'Die-cut labels on paper and PP, in rolls or sheets, colours matched to your artwork and wound ready for your line.',
    specs: [
      'Paper and PP stock',
      'Die-cut any shape',
      'Roll or sheet supply',
      'Colour-matched print',
    ],
  },
];

export const DESIGN_SERVICES: ServiceEntry[] = [
  {
    index: '01',
    title: 'Brand identity',
    description:
      'Logo design, brand guidelines, colour and typography systems, brand storytelling',
  },
  {
    index: '02',
    title: 'Branding kit',
    description:
      'Visiting card, letterhead, stationery set, social avatars and cover art',
  },
  {
    index: '03',
    title: 'Packaging design',
    description:
      'Product packaging and labels, structural dielines, mockups, print-ready artwork',
  },
  {
    index: '04',
    title: 'Brochures and catalogues',
    description: 'Product catalogue, company profile, flyers, posters, menus',
  },
  {
    index: '05',
    title: 'Websites',
    description: 'Brand information websites, ecommerce stores, landing pages',
  },
  {
    index: '06',
    title: 'Print and digital collateral',
    description:
      'Signage and exhibition graphics, social media kits, ad creatives, presentations, infographics, illustration, motion graphics',
  },
];

export const APP_SERVICES: ServiceEntry[] = [
  {
    index: '01',
    title: 'Goods dispatch labels',
    description:
      'Barcode-ready labels, batch and pallet tickets, print formats for your line',
  },
  {
    index: '02',
    title: 'Inventory management',
    description:
      'Stock in and out, low-stock alerts, batch tracking, multi-location',
  },
  {
    index: '03',
    title: 'Invoice generator',
    description: 'Quotation to GST-ready bill, with payment status',
  },
  {
    index: '04',
    title: 'Sales and marketing reports',
    description:
      'Order, lead and campaign dashboards, scheduled to your inbox',
  },
  {
    index: '05',
    title: 'CRM and scheduling',
    description: 'Customer records, follow-ups, appointments and job cards',
  },
  {
    index: '06',
    title: 'Personal AI workflow',
    description:
      'AI agents that handle reports, reminders, data entry and replies',
  },
];

export const ADDITIONAL_APPS =
  'Expense tracking · Point of sale and payments · E-signature documents · Helpdesk tickets · Payroll and attendance · Ecommerce storefronts · Delivery tracking · Client portals';

export const WHY_ITEMS: WhyEntry[] = [
  {
    index: '01',
    title: 'Quality you can check',
    description:
      'Every batch passes a four-stage check of board, print, size and finish before dispatch. Claims are handled within 48 hours.',
  },
  {
    index: '02',
    title: 'Lead times we commit to',
    description:
      'Your delivery date is stated on the quotation and counted from advance plus approved artwork.',
  },
  {
    index: '03',
    title: 'One local partner',
    description:
      'Faster revisions, easier proof approvals and a phone that gets answered. Visit the floor and see your run.',
  },
  {
    index: '04',
    title: 'The full range',
    description:
      'Labels, duplex boxes and corrugated cartons with one quotation, one contact, one schedule.',
  },
];

export const PROOF_STATS = [
  { value: 98, suffix: '%+', label: 'On-time dispatch', detail: 'Against committed quote dates' },
  { value: 7, prefix: '5–', suffix: '', label: 'Days typical lead time', detail: 'From advance & approved proof' },
  { value: 4, suffix: '', label: 'Stage quality check per batch', detail: 'Board, print, size and finish' },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Brief and quote',
    timing: 'Within 1 working day',
    description:
      'Send dimensions, board grade and quantity. Quotation with a stated lead time within one working day.',
  },
  {
    number: '02',
    title: 'Sample and approval',
    timing: 'Approve by 3 PM',
    description:
      'Physical proof for colour and fit. Approve by 3 PM to hold your committed dispatch date.',
  },
  {
    number: '03',
    title: 'Print and check',
    timing: '4-stage QA run',
    description:
      'Four-colour offset run, then the four-stage quality check.',
  },
  {
    number: '04',
    title: 'Dispatch',
    timing: 'Same-day tracking',
    description:
      'Packed, loaded and dispatched on the committed date. Tracking shared the same day.',
  },
];

export const QUOTE_PRODUCTS = [
  'Corrugated cartons',
  'Duplex boxes',
  'Sticker labels',
  'Graphic design / branding',
  'Website design',
  'App development',
  'Multiple / not sure yet',
];
