// Eduvelto — tool category hub slugs (17 Dec 2026).
//
// Tiny routing map kept separate from the hub copy
// (toolCategoryHubs.ts) so App.tsx, the tools hub and tool pages can
// link to a category hub without downloading every hub's prose in
// the entry bundle. One hub per registry category, except `calc`
// (a single date tool) which sits with Daily Life & Utility instead
// of getting a one-tool duplicate page.

import type { ToolCategory } from './toolsMeta';

export const TOOL_CATEGORY_HUB_SLUG: Record<ToolCategory, string> = {
  pdf: 'pdf-tools',
  image: 'image-tools',
  finance: 'finance-calculators',
  health: 'health-calculators',
  education: 'education-tools',
  job: 'job-tools',
  teacher: 'teacher-tools',
  text: 'text-tools',
  developer: 'developer-tools',
  data: 'data-conversion-tools',
  design: 'design-tools',
  business: 'business-tools',
  privacy: 'privacy-security-tools',
  social: 'social-media-tools',
  calc: 'daily-life-tools',
  utility: 'daily-life-tools',
  video: 'video-audio-tools',
};

export const TOOL_CATEGORY_HUB_SLUGS: string[] = [
  ...new Set(Object.values(TOOL_CATEGORY_HUB_SLUG)),
];

export function toolCategoryHubPath(category: ToolCategory): string {
  return `/tools/${TOOL_CATEGORY_HUB_SLUG[category]}`;
}

/** Hub display titles by slug — must match titleBn/titleEn in
 *  toolCategoryHubs.ts (asserted in toolCategoryHubs.test.ts).
 *  Kept here so tool-page breadcrumbs match the BreadcrumbList
 *  JSON-LD without importing the hub prose. */
export const TOOL_CATEGORY_HUB_TITLES: Record<string, { bn: string; en: string }> = {
  'pdf-tools': { bn: 'পিডিএফ টুলস', en: 'PDF Tools' },
  'image-tools': { bn: 'ছবির টুলস', en: 'Image Tools' },
  'finance-calculators': { bn: 'অর্থ ও ঋণের ক্যালকুলেটর', en: 'Finance & Loan Calculators' },
  'health-calculators': { bn: 'স্বাস্থ্যের ক্যালকুলেটর', en: 'Health Calculators' },
  'education-tools': { bn: 'শিক্ষা ও শিক্ষার্থীর টুলস', en: 'Education & Student Tools' },
  'job-tools': { bn: 'চাকরি ও ক্যারিয়ারের টুলস', en: 'Job & Career Tools' },
  'teacher-tools': { bn: 'শিক্ষক ও প্রতিষ্ঠানের টুলস', en: 'Teacher & Institution Tools' },
  'text-tools': { bn: 'লেখা ও ভাষার টুলস', en: 'Text & Language Tools' },
  'developer-tools': { bn: 'ডেভেলপার ও ওয়েব টুলস', en: 'Developer & Web Tools' },
  'data-conversion-tools': { bn: 'ডেটা রূপান্তরের টুলস', en: 'Data Conversion Tools' },
  'design-tools': { bn: 'ডিজাইনের টুলস', en: 'Design Tools' },
  'business-tools': { bn: 'ব্যবসার কাগজপত্রের টুলস', en: 'Business Document Tools' },
  'privacy-security-tools': { bn: 'গোপনীয়তা ও নিরাপত্তার টুলস', en: 'Privacy & Security Tools' },
  'social-media-tools': { bn: 'সোশ্যাল মিডিয়ার টুলস', en: 'Social Media Tools' },
  'daily-life-tools': { bn: 'দৈনন্দিন জীবনের টুলস', en: 'Daily Life Tools' },
  'video-audio-tools': { bn: 'ভিডিও ও অডিওর টুলস', en: 'Video & Audio Tools' },
};

export function toolCategoryHubTitle(
  category: ToolCategory,
  lang: string,
): string {
  const titles = TOOL_CATEGORY_HUB_TITLES[TOOL_CATEGORY_HUB_SLUG[category]];
  return lang === 'bn' ? titles.bn : titles.en;
}
