// Eduvelto — below-the-fold tool-page sections tests (6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the
// fallback sections render for a content-less tool, full content
// renders for a tool with meta fields, the FAQ accordion shows its
// answer only when open, and guide cards appear only when a real
// matching public guide exists. The accordion toggle logic itself
// is covered by the pure faqToggle unit tests (no DOM here).
// Related cards are the pre-existing ToolsDetailPage block
// (icon + name + one-liner); the relatedToolsFor data it renders
// is asserted below.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { faqToggle } from '../toolPageShell';
import type { ToolMeta } from '../../../lib/toolsMeta';
import { toolBySlug } from '../../../lib/toolsMeta';
import { relatedToolsFor } from '../../../lib/toolSeo';

// LanguageProvider reads the signed-in user's profile language, so
// it needs useAuth — same stub as toolPageShell.test.tsx.
vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const BARE_META: ToolMeta = {
  slug: 'word-counter',
  category: 'text',
  titleBn: 'শব্দ গণনা',
  titleEn: 'Word Counter',
  descriptionBn: 'লেখার শব্দ গুনুন।',
  descriptionEn: 'Count words in text.',
  crumbBn: 'শব্দ গণনা',
  crumbEn: 'Word Counter',
  relatedSlugs: ['character-counter'],
};

const FULL_META: ToolMeta = {
  ...BARE_META,
  slug: 'pdf-merger',
  category: 'pdf',
  titleBn: 'পিডিএফ মার্জার',
  titleEn: 'PDF Merger',
  descriptionBn: 'একাধিক PDF একত্র করুন।',
  descriptionEn: 'Combine PDFs.',
  aboutBn: 'দুই বা ততোধিক PDF একত্র করে একটি PDF বানান।',
  aboutEn: 'Combine two or more PDFs into one PDF.',
  whatItDoesBn: 'ফাইলগুলোকে আপনার ঠিক করা ক্রমে একত্র করে।',
  whatItDoesEn: 'It joins the files in the order you set.',
  howToStepsBn: ['ফাইল বাছুন', 'ক্রম ঠিক করুন', 'মার্জ করুন'],
  howToStepsEn: ['Choose files', 'Set the order', 'Merge'],
  whyBn: ['একটি ফাইল — পাঁচটি নয়', 'ক্রম আপনার হাতে'],
  whyEn: ['One attachment instead of five', 'The order you choose'],
  faqs: [
    {
      qBn: 'পাসওয়ার্ড দেওয়া PDF কি চলবে?',
      qEn: 'Does a password-protected PDF work?',
      aBn: 'না — পাসওয়ার্ড দেওয়া ফাইল পড়া যায় না।',
      aEn: 'No — a password-protected file cannot be read.',
    },
  ],
  guideSlugs: ['safe-pdf-usage-guide'],
  topicsBn: ['পিডিএফ', 'পিডিএফ পাতা', 'বুকমার্ক'],
  topicsEn: ['PDF', 'PDF pages', 'Bookmarks'],
  carriedOverKeptBn: ['পাতার লেখা, ছবি ও আঁকা — হুবহু', 'পাতার লিংক'],
  carriedOverKeptEn: ['Page text, pictures and drawings — copied whole', 'Links on the page'],
  carriedOverLostBn: ['বুকমার্ক', 'ফাইলের শিরোনাম'],
  carriedOverLostEn: ['Bookmarks', 'The file title'],
  howToImages: ['/tool-shots/pdf-merger-step1.png', '/tool-shots/pdf-merger-step2.png'],
};

async function renderWithLang(
  stored: string | null,
  element: (mod: typeof import('../toolPageShell')) => React.ReactElement,
): Promise<string> {
  const store: Record<string, string> = {};
  if (stored) store['eduvelto-language'] = stored;
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', pathname: '/', search: '', href: 'https://eduvelto.web.app/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
  vi.resetModules();
  const [shellMod, ctxMod] = await Promise.all([
    import('../toolPageShell'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, element(shellMod)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ToolPageSections fallbacks (content-less tool)', () => {
  it('bn: About falls back to the description, universal why bullets, 1-2-3 how-to, no FAQ', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: BARE_META, kind: 'form' }),
    );
    expect(html).toContain('এই টুলটি সম্পর্কে');
    expect(html).toContain('লেখার শব্দ গুনুন।');
    expect(html).toContain('ব্রাউজারেই কেন করবেন?');
    expect(html).toContain('ফাইল কখনো ব্রাউজার ছাড়ে না');
    expect(html).toContain('সম্পূর্ণ বিনামূল্যে');
    expect(html).toContain('কোনো সাইন-আপ লাগে না');
    expect(html).toContain('কোনো ওয়াটারমার্ক বসে না');
    expect(html).toContain('ধাপে ধাপে কীভাবে করবেন');
    expect(html).toContain('মান বসান');
    expect(html).toContain('বিকল্প বাছুন');
    expect(html).toContain('ফলাফল দেখুন');
    // No "What does it do?" and no FAQ section without content.
    expect(html).not.toContain('এটি কী করে?');
    expect(html).not.toContain('প্রায়শই জিজ্ঞাসিত প্রশ্ন');
  });

  it('en: file-kind fallback steps are the file 1-2-3', async () => {
    const html = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: BARE_META, kind: 'file' }),
    );
    expect(html).toContain('About this tool');
    expect(html).toContain('Count words in text.');
    expect(html).toContain('Choose a file');
    expect(html).toContain('Set the options');
    expect(html).toContain('Download the result');
    expect(html).toContain('No watermark is added to the result');
  });
});

describe('ToolPageSections full content', () => {
  it('bn: about, what-it-does, custom steps and FAQ question render; answer closed by default', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: FULL_META, kind: 'file' }),
    );
    expect(html).toContain('দুই বা ততোধিক PDF একত্র করে একটি PDF বানান।');
    expect(html).toContain('এটি কী করে?');
    expect(html).toContain('ফাইলগুলোকে আপনার ঠিক করা ক্রমে একত্র করে।');
    // Per-tool why bullets (mirrored) replace the universal ones.
    expect(html).toContain('একটি ফাইল — পাঁচটি নয়');
    expect(html).toContain('ক্রম আপনার হাতে');
    expect(html).not.toContain('ফাইল কখনো ব্রাউজার ছাড়ে না');
    expect(html).toContain('ফাইল বাছুন');
    expect(html).toContain('ক্রম ঠিক করুন');
    expect(html).toContain('মার্জ করুন');
    expect(html).toContain('প্রায়শই জিজ্ঞাসিত প্রশ্ন');
    expect(html).toContain('পাসওয়ার্ড দেওয়া PDF কি চলবে?');
    // Closed accordion: the answer is not in the DOM.
    expect(html).not.toContain('পাসওয়ার্ড দেওয়া ফাইল পড়া যায় না।');
  });

  it('bn: initialOpenFaq opens the first answer', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, {
        meta: FULL_META,
        kind: 'file',
        initialOpenFaq: 0,
      }),
    );
    expect(html).toContain('পাসওয়ার্ড দেওয়া ফাইল পড়া যায় না।');
  });
});

describe('ToolPageSections video gap-fix (6 Dec 2026)', () => {
  it('bn: on-this-page nav, topics, carried-over lists and step images render for full content', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: FULL_META, kind: 'file' }),
    );
    // On-this-page nav with anchors to the sections below.
    expect(html).toContain('এই পাতায়');
    expect(html).toContain('href="#about"');
    expect(html).toContain('href="#what-it-does"');
    expect(html).toContain('href="#carried-over"');
    expect(html).toContain('href="#why-browser"');
    expect(html).toContain('href="#how-to"');
    expect(html).toContain('href="#faq"');
    expect(html).toContain('href="#related-tools"');
    expect(html).toContain('href="#guides"');
    // Sections carry the anchor ids.
    expect(html).toContain('id="about"');
    expect(html).toContain('id="carried-over"');
    expect(html).toContain('id="how-to"');
    expect(html).toContain('id="faq"');
    // Topics chips.
    expect(html).toContain('আলোচ্য বিষয়');
    expect(html).toContain('পিডিএফ পাতা');
    expect(html).toContain('বুকমার্ক');
    // Carried-over section with both lists.
    expect(html).toContain('কী থাকে আর কী থাকে না');
    expect(html).toContain('যা থাকে');
    expect(html).toContain('যা থাকে না');
    expect(html).toContain('পাতার লিংক');
    expect(html).toContain('ফাইলের শিরোনাম');
    // Step screenshots under the first two steps only.
    expect(html).toContain('src="/tool-shots/pdf-merger-step1.png"');
    expect(html).toContain('src="/tool-shots/pdf-merger-step2.png"');
    expect(html).not.toContain('pdf-merger-step3.png');
  });

  it('bn: bare tool gets the nav without what/faq/carried-over chips, no topics, no images', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: BARE_META, kind: 'form' }),
    );
    expect(html).toContain('এই পাতায়');
    expect(html).toContain('href="#about"');
    expect(html).toContain('href="#why-browser"');
    expect(html).toContain('href="#how-to"');
    expect(html).not.toContain('href="#what-it-does"');
    expect(html).not.toContain('href="#carried-over"');
    expect(html).not.toContain('href="#faq"');
    expect(html).not.toContain('আলোচ্য বিষয়');
    expect(html).not.toContain('কী থাকে আর কী থাকে না');
    expect(html).not.toContain('tool-shots');
  });

  it('real pdf-merger meta carries topics, carried-over lists, 4 step images and 2 guides', async () => {
    const meta = toolBySlug('pdf-merger');
    expect(meta).toBeDefined();
    expect(meta?.topicsBn).toContain('বুকমার্ক');
    expect(meta?.topicsEn).toContain('Adobe Acrobat');
    expect(meta?.carriedOverKeptBn?.length).toBeGreaterThan(0);
    expect(meta?.carriedOverLostBn).toContain('বুকমার্ক — পুরো ফাইলের জিনিস, পাতার নয়');
    expect(meta?.howToImages).toHaveLength(4);
    expect(meta?.guideSlugs).toEqual(['safe-pdf-usage-guide', 'pdf-compress-guide']);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as ToolMeta, kind: 'file' }),
    );
    expect(html).toContain('কী থাকে আর কী থাকে না');
    expect(html).toContain('অ্যাডোবি অ্যাক্রোব্যাট');
    expect(html).toContain('src="/tool-shots/pdf-merger-step4.png"');
  });
});

describe('ToolGuideCards cap (6 Dec 2026)', () => {
  it('renders at most 4 cards even with 5 matching guide slugs', async () => {
    const meta: ToolMeta = {
      ...FULL_META,
      guideSlugs: [
        'safe-pdf-usage-guide',
        'pdf-compress-guide',
        'bcs-preparation-guide',
        'bank-job-preparation',
        'primary-teacher-preparation',
      ],
    };
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta }),
    );
    // "Read the guide" appears once per card.
    expect(html.match(/গাইডটি পড়ুন/g)?.length).toBe(4);
    expect(html).toContain('নিরাপদে PDF ব্যবহারের নিয়ম');
    expect(html).toContain('PDF ফাইল ছোট করার নিয়ম');
    // The 5th guide is cut off.
    expect(html).not.toContain('প্রাথমিক সহকারী শিক্ষক');
  });
});

describe('faqToggle', () => {
  it('opens a closed item, closes the open item, switches items', () => {
    expect(faqToggle(null, 0)).toBe(0);
    expect(faqToggle(0, 0)).toBeNull();
    expect(faqToggle(0, 2)).toBe(2);
  });
});

describe('ToolGuideCards', () => {
  it('renders the real matching guide card for pdf-merger', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: FULL_META }),
    );
    expect(html).toContain('সম্পর্কিত গাইড');
    expect(html).toContain('নিরাপদে PDF ব্যবহারের নিয়ম');
    expect(html).toContain('/bn/guides/safe-pdf-usage-guide');
  });

  it('renders nothing when no guide matches the tool', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: BARE_META }),
    );
    expect(html).toBe('');
  });
});

describe('related tools (ToolsDetailPage card data)', () => {
  it('pdf-merger gets 5 related tools, curated slugs first', () => {
    const meta = toolBySlug('pdf-merger');
    expect(meta).toBeDefined();
    const related = relatedToolsFor(meta as ToolMeta, 5);
    expect(related).toHaveLength(5);
    expect(related[0].slug).toBe('pdf-splitter');
    expect(related.map((m) => m.slug)).toContain('pdf-compressor');
  });
});
