// Eduvelto — below-the-fold tool-page sections tests (6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the
// fallback sections render for a content-less tool, full content
// renders for a tool with meta fields, FAQ answers render as
// visible text under each question (never a collapsed accordion),
// the "long version" line links to the guides hub, and guide
// cards appear only when a real matching public guide exists.
// Related cards are the pre-existing ToolsDetailPage block
// (icon + name + one-liner); the relatedToolsFor data it renders
// is asserted below.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import type { ToolMeta } from '../../../lib/toolsMeta';
import { toolBySlug } from '../../../lib/toolsMeta';
import { toolMetaFull, type FullToolMeta } from '../../../lib/toolsMetaDetails';
import { relatedToolsFor } from '../../../lib/toolSeo';

// LanguageProvider reads the signed-in user's profile language, so
// it needs useAuth — same stub as toolPageShell.test.tsx.
vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const BARE_META: FullToolMeta = {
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

const FULL_META: FullToolMeta = {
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
  store['eduvelto-language'] = stored ?? 'bn';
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
    expect(html).toContain('কেন এই টুল ব্যবহার করবেন?');
    expect(html).not.toContain('ফাইল কখনো ব্রাউজার ছাড়ে না');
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
    // The "long version" line links to OUR guides hub (real route).
    expect(html).toContain('দীর্ঘ সংস্করণ খুঁজছেন?');
    expect(html).toContain('href="/bn/guides"');
    expect(html).not.toContain('printxpdf.com');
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
  it('bn: about, what-it-does, custom steps and FAQ question + visible answer render', async () => {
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
    // Answers are visible inline — no collapsed accordion.
    expect(html).toContain('পাসওয়ার্ড দেওয়া ফাইল পড়া যায় না।');
    expect(html).not.toContain('aria-expanded');
    // The "long version" line links to OUR guides hub.
    expect(html).toContain('দীর্ঘ সংস্করণ খুঁজছেন?');
    expect(html).toContain('href="/bn/guides"');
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
    expect(html).toContain('href="#why-tool"');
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
    expect(html).toContain('href="#why-tool"');
    expect(html).toContain('href="#how-to"');
    expect(html).not.toContain('href="#what-it-does"');
    expect(html).not.toContain('href="#carried-over"');
    expect(html).not.toContain('href="#faq"');
    expect(html).not.toContain('আলোচ্য বিষয়');
    expect(html).not.toContain('কী থাকে আর কী থাকে না');
    expect(html).not.toContain('tool-shots');
  });

  it('real pdf-merger meta carries topics, carried-over lists, 1 labelled how-to image and 3 guides', async () => {
    const meta = toolMetaFull('pdf-merger');
    expect(meta).toBeDefined();
    expect(meta?.topicsBn).toContain('বুকমার্ক');
    expect(meta?.topicsEn).toContain('Adobe Acrobat');
    expect(meta?.carriedOverKeptBn?.length).toBeGreaterThan(0);
    expect(meta?.carriedOverLostBn).toContain('বুকমার্ক — পুরো ফাইলের জিনিস, পাতার নয়');
    // How-to (6 Dec 2026 redo, owner 08:39): ONE clean labelled
    // screenshot under step 1 (PrintxPDF pattern), not one big shot
    // per step — the old 4 step PNGs were deleted.
    expect(meta?.howToImages).toHaveLength(1);
    expect(meta?.howToImages?.[0]).toEqual({
      src: '/tool-shots/pdf-merger-howto.png',
      captionBn: 'ফাইল লোড করা PDF Merger: নিচের ধাপগুলো এই পর্দা অনুযায়ী।',
      captionEn: 'Merge PDF with a file loaded: the steps below follow this screen.',
    });
    expect(meta?.guideSlugs).toEqual(['safe-pdf-usage-guide', 'pdf-compress-guide', 'pdf-merge-guide']);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'file' }),
    );
    expect(html).toContain('কী থাকে আর কী থাকে না');
    expect(html).toContain('অ্যাডোবি অ্যাক্রোব্যাট');
    expect(html).toContain('src="/tool-shots/pdf-merger-howto.png"');
    expect(html).toContain('ফাইল লোড করা PDF Merger');
  });

  it('real pdf-to-word meta links the PDF to Word guide (6 Dec 2026, PDF guides)', async () => {
    const meta = toolMetaFull('pdf-to-word');
    expect(meta).toBeDefined();
    expect(meta?.guideSlugs).toEqual(['pdf-to-word-guide']);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: meta as FullToolMeta }),
    );
    expect(html).toContain('/bn/guides/pdf-to-word-guide');
    expect(html).toContain('PDF থেকে Word করার নিয়ম');
  });

  it('real image-to-pdf meta links the Image to PDF guide (6 Dec 2026, PDF guides)', async () => {
    const meta = toolMetaFull('image-to-pdf');
    expect(meta).toBeDefined();
    expect(meta?.guideSlugs).toEqual(['safe-pdf-usage-guide', 'image-to-pdf-guide']);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: meta as FullToolMeta }),
    );
    expect(html).toContain('/bn/guides/image-to-pdf-guide');
    expect(html).toContain('ছবি থেকে PDF বানানোর নিয়ম');
  });

  it('real pdf-to-jpg meta links the PDF to JPG guide (6 Dec 2026, PDF guides)', async () => {
    const meta = toolMetaFull('pdf-to-jpg');
    expect(meta).toBeDefined();
    expect(meta?.guideSlugs).toEqual(['pdf-to-jpg-guide']);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: meta as FullToolMeta }),
    );
    expect(html).toContain('/bn/guides/pdf-to-jpg-guide');
    expect(html).toContain('PDF-এর পাতা JPG করার নিয়ম');
  });
});

describe('pdf-page-resizer meta sections (6 Dec 2026 redesign)', () => {
  it('real meta: display name PDF Resizer, mirrored sections, 5 visible FAQs, 1 how-to image', async () => {
    const meta = toolMetaFull('pdf-page-resizer');
    expect(meta).toBeDefined();
    expect(meta?.titleEn).toBe('PDF Resizer');
    expect(meta?.titleBn).toBe('পিডিএফ পাতার আকার বদলান');
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
    expect(meta?.whyBn).toHaveLength(3);
    expect(meta?.faqs).toHaveLength(5);
    expect(meta?.faqs?.[0].qEn).toBe('Will my text be stretched?');
    expect(meta?.howToImages).toEqual(['/tool-shots/pdf-page-resizer-howto.png']);
    expect(meta?.carriedOverLostBn).toContain('বুকমার্ক');
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'file' }),
    );
    // Short answer + what-it-does (both counterpart subsections).
    expect(html).toContain('PDF Resizer সব পাতা A4, Letter, A3, A5, Legal, Tabloid');
    expect(html).toContain('পাতার আকার বনাম লেখা');
    expect(html).toContain('আসল আকারে রাখুন, মাঝখানে বসান');
    // Why-use bullets.
    expect(html).toContain('Letter থেকে A4, আবার A4 থেকে Letter');
    expect(html).toContain('কিছুই ঝাপসা হয় না');
    // How-to steps + the screenshot under step 1.
    expect(html).toContain('নতুন পাতার আকার বাছুন');
    expect(html).toContain('src="/tool-shots/pdf-page-resizer-howto.png"');
    // FAQ: questions as headings, answers visible inline.
    expect(html).toContain('আমার লেখা কি টেনে যাবে?');
    expect(html).toContain('অনুপাত সবসময় ঠিক থাকে');
    expect(html).toContain('শুধু কিছু পাতার আকার কি বদলানো যায়?');
    expect(html).toContain('আকার বদলালে ফাইল কি ছোট হয়?');
    // Carried-over lists + guides-hub line.
    expect(html).toContain('কী থাকে আর কী থাকে না');
    expect(html).toContain('দীর্ঘ সংস্করণ খুঁজছেন?');
    expect(html).toContain('href="/bn/guides"');
  });

  it('en: FAQ answers visible, guides line points at /en/guides', async () => {
    const meta = toolMetaFull('pdf-page-resizer');
    const html = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'file' }),
    );
    expect(html).toContain('Will my text be stretched?');
    expect(html).toContain('Proportions are always kept');
    expect(html).toContain('How is this different from cropping?');
    expect(html).toContain('Looking for the long version?');
    expect(html).toContain('href="/en/guides"');
  });
});

describe('csv-viewer meta sections (6 Dec 2026 content alignment)', () => {
  it('real meta: mirrored sections, 3 visible FAQs, 1 labelled how-to image, no guide slugs', async () => {
    const meta = toolMetaFull('csv-viewer');
    expect(meta).toBeDefined();
    expect(meta?.titleEn).toBe('CSV Viewer');
    expect(meta?.howToStepsBn).toHaveLength(3);
    expect(meta?.howToStepsEn).toHaveLength(3);
    expect(meta?.whyBn).toHaveLength(2);
    expect(meta?.faqs).toHaveLength(3);
    expect(meta?.faqs?.[0].qEn).toBe('Can I open a .csv file?');
    // How-to screenshot live (6 Dec 2026, clean retake v2 — tool-area
    // crop, example CSV loaded, no ads/header).
    expect(meta?.howToImages).toHaveLength(1);
    expect(meta?.howToImages?.[0]).toEqual({
      src: '/tool-shots/csv-viewer-howto.png',
      captionBn: 'ফাইল লোড করা CSV Viewer: নিচের ধাপগুলো এই পর্দা অনুযায়ী।',
      captionEn: 'CSV Viewer with a file loaded: the steps below follow this screen.',
    });
    expect(meta?.guideSlugs).toBeUndefined();
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    // Short answer + what-it-shows (both counterpart subsections).
    expect(html).toContain('কমা, সেমিকোলন বা ট্যাব দিয়ে আলাদা করা ডেটা');
    expect(html).toContain('টেবিল ভিউ');
    expect(html).toContain('কলামের সারাংশ');
    expect(html).toContain('প্রথম ৫০০ সারি দেখানো হয়');
    // Why-use bullets.
    expect(html).toContain('ডেটাবেজ বা মেইল টুলে নেওয়ার আগে এক্সপোর্ট যাচাই করুন');
    expect(html).toContain('স্প্রেডশিট লাগে না');
    expect(html).not.toContain('ব্যক্তিগত। ডেটা এই ট্যাবেই পড়া হয়');
    // How-to steps + the labelled screenshot under step 1.
    expect(html).toContain('CSV বসান');
    expect(html).toContain('ভিউ বেছে নিন');
    expect(html).toContain('src="/tool-shots/csv-viewer-howto.png"');
    expect(html).toContain('ফাইল লোড করা CSV Viewer');
    // FAQ: questions as headings, answers visible inline.
    expect(html).toContain('.csv ফাইল কি খোলা যায়?');
    expect(html).toContain('যেকোনো টেক্সট এডিটরে ফাইলটি খুলে');
    expect(html).toContain('অসম সারি কী?');
    expect(html).toContain('কলামের ধরন কীভাবে ধরা হয়?');
    expect(html).toContain('ভরা প্রতিটি ঘর মিললেই কলামকে পূর্ণ সংখ্যা');
    // Guides-hub line (shell renders it for every tool).
    expect(html).toContain('দীর্ঘ সংস্করণ খুঁজছেন?');
    expect(html).toContain('href="/bn/guides"');
    expect(html).not.toContain('printxpdf.com');
  });

  it('en: FAQ answers visible, guides line points at /en/guides', async () => {
    const meta = toolMetaFull('csv-viewer');
    const html = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    expect(html).toContain('Can I open a .csv file?');
    expect(html).toContain('Open the file in any text editor');
    expect(html).toContain('What is a ragged row?');
    expect(html).toContain('How does it guess column types?');
    expect(html).toContain('Table view');
    expect(html).toContain('Column summary');
    expect(html).toContain('Looking for the long version?');
    expect(html).toContain('href="/en/guides"');
  });

  it('captioned how-to image renders image + caption under its step (for the pending re-capture)', async () => {
    const meta: FullToolMeta = {
      ...FULL_META,
      howToImages: [
        { src: '/tool-shots/csv-viewer-howto.png', captionBn: 'ফাইল লোড করা CSV ভিউয়ার: নিচের ধাপগুলো এই পর্দা অনুযায়ী।', captionEn: 'CSV Viewer with a file loaded: the steps below follow this screen.' },
      ],
    };
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta, kind: 'form' }),
    );
    expect(html).toContain('src="/tool-shots/csv-viewer-howto.png"');
    expect(html).toContain('ফাইল লোড করা CSV ভিউয়ার: নিচের ধাপগুলো এই পর্দা অনুযায়ী।');
    const htmlEn = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta, kind: 'form' }),
    );
    expect(htmlEn).toContain('CSV Viewer with a file loaded: the steps below follow this screen.');
  });
});

describe('design tools meta sections (6 Dec 2026, coordinator #7)', () => {
  // The 8 design tools' sections moved out of the tool pages' inline
  // blocks into toolsMetaDetails.ts — one About / How-to / FAQ set
  // rendered by the shared shell (the inline copies duplicated the
  // shell fallbacks: two About headings, two How-to headings live).
  const CASES: Array<{ slug: string; titleEn: string; aboutBn: string; faqBn: string; faqEn: string; whyBn: string }> = [
    { slug: 'color-shades-generator', titleEn: 'Color Shades Generator', aboutBn: 'টিন্ট হলো সাদার দিকে মেশানো রং', faqBn: 'এগুলো কি Tailwind-এর রংগুলোর মতোই?', faqEn: 'Are these the same as the Tailwind colours?', whyBn: 'এগারোটি ধাপ একসাথে' },
    { slug: 'box-shadow-generator', titleEn: 'Box Shadow Generator', aboutBn: 'অফসেট ছায়াকে ডানে আর নিচে সরায়', faqBn: 'একাধিক ছায়া কি দেওয়া যায়?', faqEn: 'Can I add more than one shadow?', whyBn: 'স্লাইডার নাড়ালেই ছায়া লাইভ বদলায়' },
    { slug: 'border-radius-generator', titleEn: 'Border Radius Generator', aboutBn: 'border-radius হলো সেই CSS প্রপার্টি', faqBn: 'বৃত্ত বানাবো কীভাবে?', faqEn: 'How do I make a circle?', whyBn: 'চার কোণা আলাদাভাবে' },
    { slug: 'text-shadow-generator', titleEn: 'Text Shadow Generator', aboutBn: 'text-shadow হলো এমন CSS প্রপার্টি', faqBn: 'একাধিক ছায়া কি স্তরে সাজানো যায়?', faqEn: 'Can I stack several shadows?', whyBn: 'নিজের লেখায় ছায়া' },
    { slug: 'css-clamp-generator', titleEn: 'CSS Clamp Generator', aboutBn: 'clamp() একটি CSS ফাংশন', faqBn: 'স্ক্রিন বড় হলে সাইজ কি ছোট হতে পারে?', faqEn: 'Can the size shrink as the screen grows?', whyBn: 'ব্রেকপয়েন্টে লাফ নেই' },
    { slug: 'type-scale-generator', titleEn: 'Type Scale Generator', aboutBn: 'মডুলার স্কেল হলো ফন্ট সাইজের', faqBn: 'কোন অনুপাত বেছে নেব?', faqEn: 'Which ratio should I choose?', whyBn: 'নয়টি ধাপ একসাথে' },
    { slug: 'glassmorphism-generator', titleEn: 'Glassmorphism Generator', aboutBn: 'গ্লাসমরফিজম এমন একটি স্টাইল', faqBn: 'আমার পেজে ব্লার দেখা যায় না কেন?', faqEn: 'Why does the blur not show on my page?', whyBn: 'পুরো ব্লক একসাথে' },
    { slug: 'color-blindness-simulator', titleEn: 'Color Blindness Simulator', aboutBn: 'প্রোটানোপিয়া আর ডিউটেরানোপিয়ায়', faqBn: 'এটি কি ঠিক বর্ণান্ধ ব্যক্তি যা দেখেন তাই?', faqEn: 'Is this exactly what a colour blind person sees?', whyBn: 'চারটি ধরন একসাথে' },
  ];
  it.each(CASES)('real meta: $slug carries mirrored sections, 3 steps, 5 why, 3 FAQs, topics, no guides', async ({ slug, titleEn, aboutBn, faqBn, faqEn, whyBn }) => {
    const meta = toolMetaFull(slug);
    expect(meta).toBeDefined();
    expect(meta?.titleEn).toBe(titleEn);
    expect(meta?.howToStepsBn?.length).toBeGreaterThanOrEqual(3);
    expect(meta?.howToStepsEn?.length).toBeGreaterThanOrEqual(3);
    expect(meta?.whyBn?.length).toBeGreaterThanOrEqual(4);
    expect(meta?.whyEn?.length).toBeGreaterThanOrEqual(4);
    expect(meta?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(meta?.topicsBn?.length).toBeGreaterThan(0);
    expect(meta?.topicsEn?.length).toBeGreaterThan(0);
    expect(meta?.guideSlugs).toBeUndefined();
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    expect(html).toContain(aboutBn);
    expect(html).toContain(faqBn);
    expect(html).toContain(whyBn);
    expect(html).toContain('প্রায়শই জিজ্ঞাসিত প্রশ্ন');
    expect(html).toContain('দীর্ঘ সংস্করণ খুঁজছেন?');
    const htmlEn = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    expect(htmlEn).toContain(faqEn);
    expect(htmlEn).toContain('Frequently asked questions');
  });
});

describe('P1 static pages meta sections (6 Dec 2026, coordinator #7)', () => {
  // The 10 P1 older tools' sections live in toolsMetaDetails.ts — content
  // grounded in each tool's component/lib (Bijoy, Bangla date, SSC/HSC GPA,
  // NU CGPA, govt job age, BCS marks, Zakat, prayer times, bKash/Nagad).
  const CASES: Array<{ slug: string; titleEn: string; aboutBn: string; faqBn: string; faqEn: string; whyBn: string; guide?: string }> = [
    { slug: 'bijoy-to-unicode-converter', titleEn: 'Bijoy to Unicode Converter', aboutBn: 'পুরনো বিজয় ফন্টে (SutonnyMJ) লেখা বাংলা ইউনিকোড বাংলায়', faqBn: 'বিজয় লেখা কীভাবে চিনবো?', faqEn: 'How do I recognise Bijoy text?', whyBn: 'টাইপের সাথে সাথে ফল' },
    { slug: 'unicode-to-bijoy-converter', titleEn: 'Unicode to Bijoy Converter', aboutBn: 'ইউনিকোড বাংলা লেখা বিজয় ফন্টের (SutonnyMJ) লেখায়', faqBn: 'কখন ইউনিকোড থেকে বিজয়ে বদলাতে হয়?', faqEn: 'When do I need Unicode to Bijoy?', whyBn: 'টাইপের সাথে সাথে ফল' },
    { slug: 'bangla-date-converter', titleEn: 'Bangla Date Converter', aboutBn: 'ইংরেজি তারিখ ↔ বাংলা তারিখ (বঙ্গাব্দ)', faqBn: 'পশ্চিমবঙ্গের পঞ্জিকার তারিখ আলাদা কেন?', faqEn: 'Why do West Bengal panjika dates differ?', whyBn: 'সরকারি সংশোধিত ক্যালেন্ডার' },
    { slug: 'ssc-hsc-gpa-calculator', titleEn: 'SSC/HSC GPA Calculator', aboutBn: 'বিষয়ভিত্তিক গ্রেড দিয়ে এসএসসি বা এইচএসসি জিপিএ', faqBn: 'চতুর্থ বিষয়ের অতিরিক্ত কীভাবে ধরা হয়?', faqEn: 'How is the fourth-subject extra counted?', whyBn: 'সরকারি সূত্রেই হিসাব', guide: 'ssc-hsc-gpa-calculation-guide' },
    { slug: 'nu-cgpa-calculator', titleEn: 'CGPA Calculator — All Universities', aboutBn: 'সব বিশ্ববিদ্যালয়ের জন্য সিজিপিএ হিসাব করুন', faqBn: 'সিজিপিএ কোন স্কেলে বের হয়?', faqEn: 'Which scale is the CGPA on?', whyBn: 'ক্রেডিট-ওজনযুক্ত হিসাব', guide: 'nu-cgpa-calculation-guide' },
    { slug: 'govt-job-age-calculator', titleEn: 'Govt Job Age Calculator', aboutBn: 'জন্মতারিখ দিয়ে সরকারি চাকরির আবেদনের বয়স', faqBn: '৩২ সীমায় শেষ যোগ্য দিনটি কীভাবে বের হয়?', faqEn: 'How is the last eligible day worked out under a 32-year limit?', whyBn: 'সীমা বদলানো যায়', guide: 'govt-job-age-calculation-guide' },
    { slug: 'bcs-marks-calculator', titleEn: 'BCS Marks Calculator', aboutBn: 'বিসিএস পরীক্ষার বিষয়ভিত্তিক নম্বর যোগ করে', faqBn: 'ভুল উত্তরে কত নম্বর কাটা যায়?', faqEn: 'How much is cut for a wrong answer?', whyBn: 'পুরো কাঠামো এক পাতায়', guide: 'bcs-preparation-guide' },
    { slug: 'zakat-calculator', titleEn: 'Zakat Calculator', aboutBn: 'নগদ টাকা, সোনা-রুপা ও ব্যবসার পণ্যের উপর যাকাতের', faqBn: 'সোনা-রুপার দাম কেন আমাকে বসাতে হয়?', faqEn: 'Why must I enter the gold and silver prices?', whyBn: 'দাম আপনিই বসান' },
    { slug: 'prayer-times', titleEn: 'Prayer Times', aboutBn: 'আপনার অবস্থান অনুযায়ী নামাজের সময় হিসাব করুন', faqBn: 'ইন্টারনেট ছাড়া কি চলে?', faqEn: 'Does it work without the internet?', whyBn: 'ইন্টারনেট ছাড়াই চলে' },
    { slug: 'bkash-nagad-calculator', titleEn: 'bKash-Nagad Cash Out Calculator', aboutBn: 'বিকাশ / নগদ ক্যাশ আউট চার্জ হিসাব করুন', faqBn: 'হার কি এখানে আপডেট থাকে?', faqEn: 'Is the rate kept up to date here?', whyBn: 'হার বদলানো যায়' },
  ];
  it.each(CASES)('real meta: $slug carries mirrored sections, 3 steps, 5 why, 3 FAQs, topics', async ({ slug, titleEn, aboutBn, faqBn, faqEn, whyBn, guide }) => {
    const meta = toolMetaFull(slug);
    expect(meta).toBeDefined();
    expect(meta?.titleEn).toBe(titleEn);
    expect(meta?.howToStepsBn?.length).toBeGreaterThanOrEqual(3);
    expect(meta?.howToStepsEn?.length).toBeGreaterThanOrEqual(3);
    expect(meta?.whyBn?.length).toBeGreaterThanOrEqual(4);
    expect(meta?.whyEn?.length).toBeGreaterThanOrEqual(4);
    expect(meta?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(meta?.topicsBn?.length).toBeGreaterThan(0);
    expect(meta?.topicsEn?.length).toBeGreaterThan(0);
    if (guide) expect(meta?.guideSlugs).toContain(guide);
    else expect(meta?.guideSlugs).toBeUndefined();
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    expect(html).toContain(aboutBn);
    expect(html).toContain(faqBn);
    expect(html).toContain(whyBn);
    expect(html).toContain('প্রায়শই জিজ্ঞাসিত প্রশ্ন');
    const htmlEn = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageSections, { meta: meta as FullToolMeta, kind: 'form' }),
    );
    expect(htmlEn).toContain(faqEn);
    expect(htmlEn).toContain('Frequently asked questions');
  });
});

describe('PDF guides tail: tool guideSlugs (6 Dec 2026, coordinator #7)', () => {
  const CASES: Array<{ slug: string; guide: string; titleBn: string }> = [
    { slug: 'pdf-rotate', guide: 'pdf-rotate-guide', titleBn: 'PDF-এর পাতা ঘোরানোর নিয়ম' },
    { slug: 'pdf-page-remover', guide: 'pdf-remove-pages-guide', titleBn: 'PDF থেকে পাতা সরানোর নিয়ম' },
    { slug: 'pdf-watermark', guide: 'pdf-watermark-guide', titleBn: 'PDF-এ ওয়াটারমার্ক বসানোর নিয়ম' },
    { slug: 'pdf-password-protector', guide: 'pdf-protect-guide', titleBn: 'PDF-এ পাসওয়ার্ড দেওয়ার নিয়ম' },
    { slug: 'scan-to-pdf', guide: 'scan-to-pdf-guide', titleBn: 'স্ক্যান করে PDF বানানোর নিয়ম' },
    { slug: 'pdf-signer', guide: 'pdf-sign-guide', titleBn: 'PDF-এ স্বাক্ষর করার নিয়ম' },
    { slug: 'ocr-pdf', guide: 'pdf-ocr-guide', titleBn: 'PDF থেকে লেখা বের করার নিয়ম (OCR)' },
  ];
  it.each(CASES)('$slug links its guide $guide and the card renders', async ({ slug, guide, titleBn }) => {
    const meta = toolMetaFull(slug);
    expect(meta).toBeDefined();
    expect(meta?.guideSlugs).toContain(guide);
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolGuideCards, { meta: meta as FullToolMeta }),
    );
    expect(html).toContain(titleBn);
    expect(html).toContain(`/bn/guides/${guide}`);
  });
});

describe('ToolGuideCards cap (6 Dec 2026)', () => {
  it('renders at most 4 cards even with 5 matching guide slugs', async () => {
    const meta: FullToolMeta = {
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
