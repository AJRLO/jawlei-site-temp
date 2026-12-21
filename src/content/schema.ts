/**
 * Content schema for the jawlei site.
 *
 * The live site loads `public/content/site.json` at runtime, and the control
 * panel (../control-panel) imports this file to edit the same structure.
 * Keep it free of React / DOM imports so both sides can use it.
 */

export type ArtKind = 'made' | 'wordmark' | 'mono' | 'type' | 'palette';

export const ART_KINDS: { id: ArtKind; label: string }[] = [
  { id: 'made', label: 'made® pattern (navy)' },
  { id: 'wordmark', label: 'Liquid wordmark (gold)' },
  { id: 'mono', label: 'J monogram grid (charcoal)' },
  { id: 'type', label: 'Blob type (ink)' },
  { id: 'palette', label: 'Colour stripes (beige)' },
];

/* ---------------- scroll presets ---------------- */

export interface PresetInfo {
  id: string;
  label: string;
  description: string;
}

/** Every section's available scroll presets. The first one is the default. */
export const PRESETS = {
  hero: [
    { id: 'fly', label: 'Fly into heading', description: 'The big name shrinks and flies into “I’m ___” in the intro.' },
    { id: 'fade', label: 'Drift & fade', description: 'The name drifts up and fades out as you scroll.' },
    { id: 'zoom', label: 'Zoom through', description: 'The name grows towards you and fades, like flying through it.' },
  ],
  intro: [
    { id: 'lines', label: 'Masked lines', description: 'Each heading line slides up from behind a mask.' },
    { id: 'fade', label: 'Soft fade', description: 'Text fades up gently.' },
    { id: 'none', label: 'No animation', description: 'Everything is simply there.' },
  ],
  work: [
    { id: 'wipe', label: 'Wipe up', description: 'Each project wipes up over the last, with parallax.' },
    { id: 'slide', label: 'Slide across', description: 'Each project slides in from the right.' },
    { id: 'fade', label: 'Crossfade', description: 'Projects dissolve into each other.' },
    { id: 'zoom', label: 'Zoom in', description: 'Each project zooms in from large while fading in.' },
  ],
  services: [
    { id: 'scrub', label: 'Scroll highlight', description: 'Words light up one by one as you scroll (pinned).' },
    { id: 'stagger', label: 'Staggered reveal', description: 'Words rise in one after another when the list appears.' },
    { id: 'static', label: 'Static', description: 'A plain list, no animation.' },
  ],
  footer: [
    { id: 'lines', label: 'Masked lines', description: 'Text slides up from behind a mask.' },
    { id: 'fade', label: 'Soft fade', description: 'Text fades up gently.' },
    { id: 'none', label: 'No animation', description: 'Everything is simply there.' },
  ],
  expand: [
    { id: 'expand', label: 'Frame expands', description: 'A framed image opens up to full screen as you scroll (pinned).' },
    { id: 'parallax', label: 'Parallax', description: 'Full-width image that moves slower than the page.' },
    { id: 'static', label: 'Static', description: 'Full-width image, no motion.' },
  ],
  statement: [
    { id: 'scrub', label: 'Scroll reveal', description: 'Lines appear one by one as you scroll (pinned).' },
    { id: 'fade', label: 'Staggered fade', description: 'Lines fade in one after another when visible.' },
    { id: 'static', label: 'Static', description: 'Plain text, no animation.' },
  ],
} as const satisfies Record<string, readonly PresetInfo[]>;

export type PresetSection = keyof typeof PRESETS;
export type PresetId<S extends PresetSection> = (typeof PRESETS)[S][number]['id'];

/* ---------------- content ---------------- */

export interface Social {
  label: string;
  short: string;
  href: string;
}

export interface Project {
  /** Stable id, never shown. */
  id: string;
  /** URL part: #/work/<slug> */
  slug: string;
  title: string;
  category: string;
  year: string;
  client: string;
  role: string;
  /** One line under the title on the project page. */
  lede: string;
  /** Paragraph on the project page. */
  body: string;
  /** Generated artwork used when there is no cover image. */
  art: ArtKind;
  /** Optional cover image, path relative to the site root (content/images/...). */
  cover?: string;
  /** Optional gallery images for the project page. */
  gallery: string[];
  /** Hidden projects stay in the panel but are not shown on the site. */
  hidden?: boolean;
}

export interface Content {
  version: 1;
  site: {
    name: string;
    role: string;
    email: string;
    since: string;
    year: string;
    socials: Social[];
  };
  motion: {
    /** Smooth (eased) wheel scrolling. */
    smoothScroll: boolean;
    /** 1 (heavy / slow) to 10 (light / fast). */
    smoothness: number;
    /** Show the counting loader on first visit. */
    loader: boolean;
  };
  sections: {
    hero: { preset: PresetId<'hero'>; welcome: string; tagline: string; taglineAccent: string };
    intro: {
      enabled: boolean;
      preset: PresetId<'intro'>;
      line2: string;
      line3: string;
      copy: string;
      /** Optional image beside the intro; falls back to the wordmark artwork. */
      image?: string;
    };
    work: { enabled: boolean; preset: PresetId<'work'> };
    services: { enabled: boolean; preset: PresetId<'services'>; eyebrow: string; items: string[] };
    footer: { preset: PresetId<'footer'>; ask: string; bigWord: string };
    project: {
      expand: PresetId<'expand'>;
      statement: PresetId<'statement'>;
      statementEyebrow: string;
      statementLines: string[];
    };
  };
  projects: Project[];
}

/** Fill gaps in older or hand-edited content so the site never crashes. */
export function normalizeContent(raw: Partial<Content>): Content {
  const d = DEFAULTS;
  const s = (raw.sections ?? {}) as Partial<Content['sections']>;
  return {
    version: 1,
    site: { ...d.site, ...raw.site, socials: raw.site?.socials ?? d.site.socials },
    motion: { ...d.motion, ...raw.motion },
    sections: {
      hero: { ...d.sections.hero, ...s.hero },
      intro: { ...d.sections.intro, ...s.intro },
      work: { ...d.sections.work, ...s.work },
      services: { ...d.sections.services, ...s.services },
      footer: { ...d.sections.footer, ...s.footer },
      project: { ...d.sections.project, ...s.project },
    },
    projects: (raw.projects ?? d.projects).map((p) => ({ ...p, gallery: p.gallery ?? [] })),
  };
}

export const DEFAULTS: Content = {
  version: 1,
  site: {
    name: 'jawlei',
    role: 'graphic designer',
    email: 'jawlei@aspectratio.agency',
    since: '2024',
    year: '2027',
    socials: [
      { label: 'Instagram', short: 'Ig', href: '#' },
      { label: 'Behance', short: 'Be', href: '#' },
      { label: 'Pinterest', short: 'Pn', href: '#' },
    ],
  },
  motion: { smoothScroll: true, smoothness: 5, loader: true },
  sections: {
    hero: { preset: 'fly', welcome: 'Welcome', tagline: 'Bringing brands to life through', taglineAccent: 'shape, type & colour' },
    intro: {
      enabled: true,
      preset: 'lines',
      line2: 'a graphic',
      line3: 'designer',
      copy: 'Crafting identities, logotypes and colour systems that feel alive. Every mark starts by hand and is refined until it holds up at any size.',
    },
    work: { enabled: true, preset: 'wipe' },
    services: {
      enabled: true,
      preset: 'scrub',
      eyebrow: 'You need it? I make it',
      items: ['branding', 'logo design', 'typography', 'illustration', 'art direction'],
    },
    footer: { preset: 'lines', ask: 'Ready to work together?', bigWord: 'made®' },
    project: {
      expand: 'expand',
      statement: 'scrub',
      statementEyebrow: 'Design details',
      statementLines: ['Visuals that', 'leave', 'a lasting', 'impression'],
    },
  },
  projects: [
    {
      id: 'p1',
      slug: 'jawlei-made',
      title: 'Jawlei Made®',
      category: 'Brand Identity',
      year: '2026',
      client: 'jawlei®',
      role: 'Design & direction',
      art: 'made',
      lede: 'A maker’s seal for everything that leaves the studio',
      body: 'The liquid wordmark paired with a steady geometric “made®” - a stamp of authorship that sits on prints, packaging and screens alike.',
      gallery: [],
    },
    {
      id: 'p2',
      slug: 'liquid-wordmark',
      title: 'Liquid Wordmark',
      category: 'Logotype',
      year: '2025',
      client: 'jawlei®',
      role: 'Design & direction',
      art: 'wordmark',
      lede: 'Lettering that moves like ink poured on paper',
      body: 'Hand-drawn, then refined curve by curve: a signature that swells and tapers, ending in an orbit that holds the whole name together.',
      gallery: [],
    },
    {
      id: 'p3',
      slug: 'j-monogram',
      title: 'The J Monogram',
      category: 'Symbol Design',
      year: '2025',
      client: 'jawlei®',
      role: 'Design & direction',
      art: 'mono',
      lede: 'Two planes, one letter, built to work at any size',
      body: 'A folded, architectural J made of two flat planes. It holds up as a favicon and as a six-metre wall graphic.',
      gallery: [],
    },
    {
      id: 'p4',
      slug: 'blob-type',
      title: 'Blob Type',
      category: 'Typography',
      year: '2025',
      client: 'jawlei®',
      role: 'Design & direction',
      art: 'type',
      lede: 'A soft display alphabet with heavy, rounded forms',
      body: 'Puddled, rounded letterforms set tight enough to read as one shape: playful from a distance, precise up close.',
      gallery: [],
    },
    {
      id: 'p5',
      slug: 'colour-system',
      title: 'Colour System',
      category: 'Visual System',
      year: '2026',
      client: 'jawlei®',
      role: 'Design & direction',
      art: 'palette',
      lede: 'Regal navy, beige, charcoal brown, royal gold, ink black',
      body: 'Five colours set on a shared slant. Beige and charcoal carry the fields, gold is the accent, and navy and ink add depth.',
      gallery: [],
    },
  ],
};
