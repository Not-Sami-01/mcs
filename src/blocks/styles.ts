/**
 * Layout styles for every block (docs/BLOCK-STYLES.md).
 *
 * One list drives four consumers: the Payload `style` select, the content box
 * preview cards, the add-section picker and the renderer's accepted values.
 * Adding a style is one entry here plus one branch in the block component; the
 * tests walk this map so the three surfaces cannot drift apart.
 */

export type StyleTone = 'surface' | 'alt' | 'brand' | 'panel';

export type BlockStyle = {
  value: string;
  label: string;
  /** One line shown under the preview card. */
  description: string;
  tone: StyleTone;
  /** Where the optional image sits in this style. */
  image: 'none' | 'side' | 'background';
};

/**
 * Sample copy for the preview cards. It is deliberately generic marketing copy
 * — the point is to judge the shape, not to ship text — and is never saved with
 * a block.
 */
export type BlockSample = {
  eyebrow?: string;
  headline: string;
  body: string;
  items: string[];
};

const IMAGE_DESCRIPTION = 'Text beside a framed image on wide screens, stacked on phones.';

export const BLOCK_STYLES: Record<string, BlockStyle[]> = {
  hero: [
    {
      value: 'split',
      label: 'Split',
      description: 'Headline and buttons beside the image.',
      tone: 'surface',
      image: 'side',
    },
    {
      value: 'centered',
      label: 'Centred',
      description: 'Centred copy above a wide image.',
      tone: 'surface',
      image: 'side',
    },
    {
      value: 'banner',
      label: 'Banner',
      description: 'Copy over a full-width image.',
      tone: 'brand',
      image: 'background',
    },
    {
      value: 'carousel',
      label: 'Carousel',
      description: 'Slides that rotate automatically, with dots and a pause control.',
      tone: 'brand',
      image: 'background',
    },
  ],
  trustStrip: [
    {
      value: 'bar',
      label: 'Bar',
      description: 'One row of figures between hairlines.',
      tone: 'alt',
      image: 'none',
    },
    {
      value: 'cards',
      label: 'Cards',
      description: 'Each figure in its own bordered card.',
      tone: 'surface',
      image: 'none',
    },
  ],
  servicesGrid: [
    {
      value: 'cards',
      label: 'Cards',
      description: 'Photo cards in a grid.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'rows',
      label: 'Rows',
      description: 'A list with a short summary per service.',
      tone: 'alt',
      image: 'none',
    },
  ],
  whyChoose: [
    {
      value: 'cards',
      label: 'Cards',
      description: 'Three to six small cards.',
      tone: 'alt',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'surface',
      image: 'side',
    },
  ],
  ourDifference: [
    {
      value: 'split',
      label: 'Split',
      description: 'Intro beside the list of points.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'alt',
      image: 'side',
    },
  ],
  howItWorks: [
    {
      value: 'steps',
      label: 'Steps',
      description: 'Numbered steps across the page.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'alt',
      image: 'side',
    },
  ],
  warrantyPromise: [
    {
      value: 'panel',
      label: 'Panel',
      description: 'A bordered promise panel with its link.',
      tone: 'alt',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'surface',
      image: 'side',
    },
  ],
  whoWeServe: [
    {
      value: 'cards',
      label: 'Cards',
      description: 'One card per audience.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'alt',
      image: 'side',
    },
  ],
  beforeAfter: [
    {
      value: 'pairs',
      label: 'Side by side',
      description: 'Before and after next to each other.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'stacked',
      label: 'Stacked',
      description: 'Before above after, with a caption strip.',
      tone: 'alt',
      image: 'none',
    },
  ],
  reviews: [
    {
      value: 'cards',
      label: 'Cards',
      description: 'Review cards in a grid.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'quotes',
      label: 'Quotes',
      description: 'Larger quotes with the reviewer underneath.',
      tone: 'alt',
      image: 'none',
    },
  ],
  certificates: [
    {
      value: 'grid',
      label: 'Grid',
      description: 'Certificate cards in a grid.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'row',
      label: 'Row',
      description: 'A single row of certificate marks.',
      tone: 'alt',
      image: 'none',
    },
  ],
  inspectionForm: [
    {
      value: 'panel',
      label: 'Panel',
      description: 'The form in its own bordered panel.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: 'The form beside an image on wide screens.',
      tone: 'alt',
      image: 'side',
    },
  ],
  faq: [
    {
      value: 'list',
      label: 'List',
      description: 'Questions in one bordered list.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'alt',
      image: 'side',
    },
  ],
  cta: [
    {
      value: 'band',
      label: 'Dark band',
      description: 'A deep brand panel with both buttons.',
      tone: 'brand',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: 'The band beside a framed image.',
      tone: 'surface',
      image: 'side',
    },
    {
      value: 'light',
      label: 'Light',
      description: 'A quiet bordered panel on the page background.',
      tone: 'alt',
      image: 'none',
    },
  ],
  textBlocks: [
    {
      value: 'split',
      label: 'Split',
      description: 'Heading beside the paragraphs.',
      tone: 'surface',
      image: 'none',
    },
    {
      value: 'image',
      label: 'With image',
      description: IMAGE_DESCRIPTION,
      tone: 'alt',
      image: 'side',
    },
    {
      value: 'centered',
      label: 'Centred',
      description: 'A narrow centred column of text.',
      tone: 'surface',
      image: 'none',
    },
  ],
  contactDetails: [
    {
      value: 'cards',
      label: 'Cards',
      description: 'Contact details in bordered cards.',
      tone: 'alt',
      image: 'none',
    },
    {
      value: 'band',
      label: 'Band',
      description: 'Contact details on a deep brand band.',
      tone: 'brand',
      image: 'none',
    },
  ],
};

/** The style a block starts with, matching the Payload field default. */
export function defaultStyle(blockType: string): string {
  return BLOCK_STYLES[blockType]?.[0]?.value ?? 'default';
}

/** Accepted values for a block; used by the renderer and the tests. */
export function styleValues(blockType: string): string[] {
  return (BLOCK_STYLES[blockType] ?? []).map((style) => style.value);
}

/** Resolve a saved value to a known style, falling back to the default. */
export function resolveStyle(blockType: string, value: unknown): BlockStyle | undefined {
  const styles = BLOCK_STYLES[blockType];
  if (!styles || styles.length === 0) return undefined;
  return styles.find((style) => style.value === value) ?? styles[0];
}

/** Blocks whose image-bearing styles need their own upload field. */
export const IMAGE_STYLE_BLOCKS = new Set([
  'cta',
  'faq',
  'howItWorks',
  'inspectionForm',
  'ourDifference',
  'textBlocks',
  'warrantyPromise',
  'whoWeServe',
  'whyChoose',
]);

export const SAMPLE_COPY: Record<string, BlockSample> = {
  hero: {
    eyebrow: 'Inspection first',
    headline: 'Pest control in Lahore, done carefully',
    body: 'A written quote before work starts and a follow-up visit included.',
    items: ['Inspection before treatment', 'Written quote', 'Follow-up included'],
  },
  trustStrip: {
    headline: 'Why families call us',
    body: 'Figures we can prove.',
    items: ['12 years', '4,800 visits', '98% return free'],
  },
  servicesGrid: {
    headline: 'What we treat',
    body: 'Termites, cockroaches, rodents and more.',
    items: ['Termite control', 'Cockroach control', 'Rodent control', 'Bed bugs'],
  },
  whyChoose: {
    headline: 'Why choose us',
    body: 'Careful work, clear pricing.',
    items: ['Written quotes', 'Safe products', 'Follow-up included'],
  },
  ourDifference: {
    headline: 'What makes us different',
    body: 'We inspect first and treat only what needs treating.',
    items: ['Inspection before treatment', 'No hidden charges', 'Local team'],
  },
  howItWorks: {
    headline: 'How a visit works',
    body: 'Five simple steps from call to follow-up.',
    items: ['Call us', 'Inspection', 'Written quote', 'Treatment', 'Follow-up'],
  },
  warrantyPromise: {
    headline: 'Our warranty, in plain words',
    body: 'If the pests come back inside the warranty window, so do we.',
    items: ['Free return visits', 'Written terms', 'No small print'],
  },
  whoWeServe: {
    headline: 'Who we look after',
    body: 'Homes, shops and commercial sites.',
    items: ['Homes', 'Shops', 'Offices', 'Warehouses'],
  },
  beforeAfter: {
    headline: 'Before and after',
    body: 'Real visits, with the customer’s permission.',
    items: ['Kitchen', 'Store room', 'Garden'],
  },
  reviews: {
    headline: 'What customers say',
    body: 'Verified reviews only.',
    items: [
      '“Turned up on time and explained everything.”',
      '“No smell, no mess.”',
      '“Came back for the follow-up.”',
    ],
  },
  certificates: {
    headline: 'Licensed and insured',
    body: 'Documents we can show on request.',
    items: ['Pest control licence', 'Insurance', 'Safe handling'],
  },
  inspectionForm: {
    headline: 'Book a free inspection',
    body: 'Tell us what you have seen and we will call you back.',
    items: ['Name', 'Phone', 'What you have seen'],
  },
  faq: {
    headline: 'Common questions',
    body: 'The things people ask before booking.',
    items: [
      'Is the treatment safe for children and pets?',
      'How long does a visit take?',
      'What does it cost?',
    ],
  },
  cta: {
    headline: 'Ready to book a visit?',
    body: 'Call, message us on WhatsApp or book a free inspection today.',
    items: ['Call now', 'WhatsApp us'],
  },
  textBlocks: {
    headline: 'About our approach',
    body: 'We start with an inspection so the treatment matches the problem, not a template.',
    items: ['Inspection first', 'Written quote', 'Follow-up included'],
  },
  contactDetails: {
    headline: 'Talk to a person',
    body: 'Phone, WhatsApp and email, answered during working hours.',
    items: ['Phone', 'WhatsApp', 'Email', 'Address'],
  },
};
