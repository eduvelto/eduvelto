// Eduvelto — YouTube / TikTok Hook & Title Generator logic (2 Dec 2026).
//
// TEMPLATE-BASED ONLY: no AI call, no network, no cost. A library of
// title templates by style (curiosity gap, transformation, how-to, list,
// question, mistake-warning) in Bangla + English, each paired with a
// first-3-seconds hook line. generateHooks() fills the templates with
// the user's topic, trims titles to the platform's length limit, and
// attaches an honest SCORE ESTIMATE (0-100, computed from title length
// and curiosity signals). The score is an estimate only — it never
// promises views or virality, and the UI must label it as such.
//
// Counts: every style has 6 title templates x 2 hook lines x 2
// languages = 24 variants, so a single-style request returns 24 and
// the full library returns 144 (6 styles x 24).

export type HookStyle =
  | 'curiosity'
  | 'transformation'
  | 'how-to'
  | 'list'
  | 'question'
  | 'mistake';

export type HookPlatform = 'youtube' | 'shorts' | 'tiktok' | 'reels';

export type HookTone = 'friendly' | 'bold' | 'urgent' | 'curious';

export type HookLanguage = 'bn' | 'en';

export const HOOK_STYLES: HookStyle[] = [
  'curiosity',
  'transformation',
  'how-to',
  'list',
  'question',
  'mistake',
];

export const HOOK_PLATFORMS: HookPlatform[] = ['youtube', 'shorts', 'tiktok', 'reels'];

export const HOOK_TONES: HookTone[] = ['friendly', 'bold', 'urgent', 'curious'];

/** Recommended title length per platform so it shows fully on mobile.
 *  This is a display guideline, NOT the platform's hard limit
 *  (YouTube allows longer titles; captions allow far more). */
export const PLATFORM_TITLE_MAX_CHARS: Record<HookPlatform, number> = {
  youtube: 60,
  shorts: 45,
  tiktok: 45,
  reels: 45,
};

/** Longest topic accepted — longer topics would make every title truncate to mush. */
export const MAX_TOPIC_LENGTH = 80;

export interface GenerateHooksInput {
  /** The video's topic, e.g. "spoken English". Required, non-empty. */
  topic: string;
  /** Who the video is for, e.g. "students". Optional. */
  niche?: string;
  tone: HookTone;
  platform: HookPlatform;
  /** One style, or omitted for all six styles. */
  style?: HookStyle;
}

export interface HookVariant {
  style: HookStyle;
  language: HookLanguage;
  /** Title, trimmed to the platform limit (see `truncated`). */
  title: string;
  /** First-3-seconds hook line to say on camera. */
  hook: string;
  /** Honest estimate, 0-100, from length + curiosity signals. NOT a virality promise. */
  score: number;
  tone: HookTone;
  platform: HookPlatform;
  /** True when the title was cut to fit the platform limit. */
  truncated: boolean;
}

interface StyleTemplates {
  titles: Record<HookLanguage, string[]>;
  hooks: Record<HookLanguage, string[]>;
}

// Placeholders inside templates:
//   {topic}    — the user's topic.
//   {forNiche} — " for <niche>" (en) / " <niche>দের জন্য" (bn), or "" when no niche.
const TEMPLATES: Record<HookStyle, StyleTemplates> = {
  curiosity: {
    titles: {
      en: [
        'The {topic} secret nobody tells you',
        'What no one tells you about {topic}',
        'I tried {topic} for 30 days — here is what happened',
        'The truth about {topic}, finally explained',
        'Why {topic} is not what you think',
        'The hidden side of {topic}{forNiche}',
      ],
      bn: [
        '{topic} নিয়ে যে গোপন কথাটা কেউ বলে না',
        '{topic} সম্পর্কে যা কেউ আপনাকে বলেনি',
        '৩০ দিন {topic} চেষ্টা করে যা শিখলাম',
        '{topic}-এর আসল সত্যিটা জানুন',
        '{topic} আসলে যা ভাবছেন তা নয়',
        '{topic}-এর লুকানো দিকটি{forNiche}',
      ],
    },
    hooks: {
      en: [
        'In the next 30 seconds, you will see the part of {topic} nobody talks about.',
        'Wait — before you scroll, here is the one thing about {topic} that changes everything.',
      ],
      bn: [
        'পরের ৩০ সেকেন্ডে {topic}-এর সেই দিকটি দেখবেন যা নিয়ে কেউ কথা বলে না।',
        'একটু দাঁড়ান — স্ক্রল করার আগে {topic} নিয়ে একটি কথা শুনুন যা সব বদলে দেবে।',
      ],
    },
  },
  transformation: {
    titles: {
      en: [
        'From zero to confident in {topic}',
        'How I changed my {topic} in 30 days',
        '{topic} changed my life — here is how',
        'Before and after: my {topic} journey',
        'I was bad at {topic} until I tried this',
        'My {topic} transformation{forNiche}',
      ],
      bn: [
        'শূন্য থেকে {topic}-এ আত্মবিশ্বাসী হওয়ার গল্প',
        '৩০ দিনে আমার {topic} যেভাবে বদলে গেল',
        '{topic} আমার জীবন বদলে দিয়েছে — কীভাবে জানুন',
        'আগে আর পরে: আমার {topic} যাত্রা',
        '{topic}-এ আমি খারাপ ছিলাম, যতক্ষণ না এটা চেষ্টা করলাম',
        'আমার {topic} বদলের গল্প{forNiche}',
      ],
    },
    hooks: {
      en: [
        'Thirty days ago I could not do {topic} at all — watch what changed.',
        'This is my {topic} story, from where I started to where I am now.',
      ],
      bn: [
        '৩০ দিন আগে আমি {topic} একদমই পারতাম না — দেখুন কী বদলে গেল।',
        'এটা আমার {topic} গল্প — কোথা থেকে শুরু করেছিলাম, আর এখন কোথায় আছি।',
      ],
    },
  },
  'how-to': {
    titles: {
      en: [
        'How to learn {topic} step by step',
        'How to start {topic} from scratch',
        'Learn {topic} in 7 simple steps',
        'The easiest way to understand {topic}',
        'How to master {topic} without a teacher',
        'A simple {topic} guide{forNiche}',
      ],
      bn: [
        '{topic} ধাপে ধাপে শেখার উপায়',
        'শূন্য থেকে {topic} শুরু করবেন কীভাবে',
        '৭টি সহজ ধাপে {topic} শিখুন',
        '{topic} বোঝার সবচেয়ে সহজ উপায়',
        'শিক্ষক ছাড়াই {topic} আয়ত্ত করবেন কীভাবে',
        '{topic} শেখার সহজ গাইড{forNiche}',
      ],
    },
    hooks: {
      en: [
        'Here is the simplest way to start {topic} today, step by step.',
        'You only need three things to learn {topic} — let me show you.',
      ],
      bn: [
        'আজই {topic} শুরু করার সবচেয়ে সহজ উপায়টি ধাপে ধাপে দেখাচ্ছি।',
        '{topic} শিখতে আপনার মাত্র তিনটি জিনিস দরকার — দেখিয়ে দিচ্ছি।',
      ],
    },
  },
  list: {
    titles: {
      en: [
        '5 {topic} tips you wish you knew earlier',
        '7 {topic} mistakes to avoid',
        '10 simple {topic} ideas that work',
        '3 {topic} tricks that save time',
        '5 {topic} tools you should try',
        '8 {topic} lessons{forNiche}',
      ],
      bn: [
        '৫টি {topic} টিপস যা আগে জানলে ভালো হতো',
        '৭টি {topic} ভুল এড়িয়ে চলুন',
        '১০টি সহজ {topic} আইডিয়া যা কাজ করে',
        '৩টি {topic} কৌশল যা সময় বাঁচায়',
        '৫টি {topic} টুল যা চেষ্টা করে দেখুন',
        '৮টি {topic} শিক্ষা{forNiche}',
      ],
    },
    hooks: {
      en: [
        'I made a short list of {topic} tips that actually work — number three surprised me.',
        'Here are five {topic} ideas in one minute — save this for later.',
      ],
      bn: [
        '{topic} নিয়ে একটি ছোট তালিকা বানিয়েছি যা সত্যিই কাজ করে — তিন নম্বরটি আমাকে অবাক করেছে।',
        'এক মিনিটে পাঁচটি {topic} আইডিয়া — পরে দেখার জন্য সংরক্ষণ করে রাখুন।',
      ],
    },
  },
  question: {
    titles: {
      en: [
        'Can you learn {topic} in 30 days?',
        'Is {topic} really worth your time?',
        'Why is everyone talking about {topic}?',
        'What if {topic} is easier than you think?',
        'Are you learning {topic} the wrong way?',
        'What is the best way to learn {topic}{forNiche}?',
      ],
      bn: [
        '৩০ দিনে কি {topic} শেখা সম্ভব?',
        '{topic} কি আসলেই আপনার সময়ের যোগ্য?',
        '{topic} নিয়ে সবাই কেন কথা বলছে?',
        '{topic} যদি ভাবার চেয়ে সহজ হয়?',
        'আপনি কি ভুলভাবে {topic} শিখছেন?',
        '{topic} শেখার সেরা উপায় কোনটি{forNiche}?',
      ],
    },
    hooks: {
      en: [
        'Quick question: can you really learn {topic} in 30 days? Let us find out.',
        'Everyone asks me this about {topic} — here is the honest answer.',
      ],
      bn: [
        'একটি প্রশ্ন: ৩০ দিনে কি সত্যিই {topic} শেখা যায়? চলুন জেনে নিই।',
        '{topic} নিয়ে সবাই আমাকে এই প্রশ্নটি করে — সৎ উত্তরটি দিচ্ছি।',
      ],
    },
  },
  mistake: {
    titles: {
      en: [
        'Stop making this {topic} mistake',
        'The {topic} mistake most people make',
        'You have been doing {topic} wrong all along',
        '5 {topic} mistakes that slow you down',
        'Do not learn {topic} before watching this',
        'The biggest {topic} mistake{forNiche}',
      ],
      bn: [
        'এই {topic} ভুলটি আর করবেন না',
        'বেশিরভাগ মানুষ যে {topic} ভুলটি করে',
        'আপনি এতদিন ভুলভাবে {topic} করছিলেন',
        '৫টি {topic} ভুল যা আপনাকে পিছিয়ে দিচ্ছে',
        '{topic} শেখার আগে এটা দেখে নিন',
        'সবচেয়ে বড় {topic} ভুল{forNiche}',
      ],
    },
    hooks: {
      en: [
        'Stop — if you are learning {topic} like this, you are wasting your time.',
        'Most people get {topic} wrong in the same way. Here is the fix.',
      ],
      bn: [
        'থামুন — আপনি যদি এভাবে {topic} শিখে থাকেন, তাহলে সময় নষ্ট করছেন।',
        '{topic}-এ বেশিরভাগ মানুষ একই ভুল করে। সমাধানটি দেখে নিন।',
      ],
    },
  },
};

// Curiosity-signal words, per language. A title containing one of these
// reads as more curiosity-driven — worth a small score bonus.
const CURIOSITY_WORDS: Record<HookLanguage, string[]> = {
  en: ['secret', 'truth', 'nobody', 'no one', 'mistake', 'wrong', 'never', 'hidden', 'stop', 'why', 'what', 'how'],
  bn: ['গোপন', 'সত্যি', 'ভুল', 'কেউ', 'থামুন', 'কেন', 'কীভাবে', 'লুকানো', 'আসল'],
};

// Tones that fit each style best — a matching tone earns a small bonus.
const TONE_STYLE_AFFINITY: Record<HookTone, HookStyle> = {
  curious: 'curiosity',
  bold: 'mistake',
  friendly: 'how-to',
  urgent: 'transformation',
};

// Words that address the viewer directly.
const YOU_WORDS: Record<HookLanguage, string[]> = {
  en: ['you', 'your'],
  bn: ['তুমি', 'আপনি', 'আপনার', 'তোমার'],
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Unicode-aware whole-word check (JS \b is ASCII-only, so it misses Bangla). */
function containsWord(text: string, word: string): boolean {
  const pattern = new RegExp(`(?<![\\p{L}\\p{M}])${escapeRegExp(word)}(?![\\p{L}\\p{M}])`, 'iu');
  return pattern.test(text);
}

/** Cut a title to `max` chars at a word boundary, ending with an ellipsis. */
export function truncateTitle(title: string, max: number): string {
  if (typeof title !== 'string') throw new Error('title must be text');
  if (!Number.isInteger(max) || max < 2) {
    throw new Error('max must be a whole number of 2 or more');
  }
  if (title.length <= max) return title;
  // Cut on code points so an emoji / surrogate pair is never split
  // into a broken half-character.
  const cut = [...title].slice(0, max - 1).join('');
  const lastSpace = cut.lastIndexOf(' ');
  const kept = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd();
  return `${kept}…`;
}

/**
 * Score estimate for a title, 0-100. Hand-checkable maths:
 *   base 55
 *   +15  title length in the 30..max sweet spot (mobile-readable, not stubby)
 *   +5   title 20-29 chars
 *   -10  title under 20 chars (too little to say anything)
 *   -5   title had to be truncated to fit the platform
 *   +8   title asks a question (contains "?")
 *   +5   title contains a number (list-style titles)
 *   +5   title speaks to the viewer ("you" / "আপনি" …)
 *   +8   title contains a curiosity word ("secret", "ভুল" …)
 *   +5   tone fits the style (e.g. curious tone + curiosity style)
 * Clamped to 0-100. An estimate only — never a virality promise.
 */
export function estimateTitleScore(
  title: string,
  language: HookLanguage,
  style: HookStyle,
  tone: HookTone,
  platform: HookPlatform,
  truncated: boolean,
): number {
  if (!HOOK_PLATFORMS.includes(platform)) {
    throw new Error('platform must be youtube, shorts, tiktok or reels');
  }
  if (language !== 'bn' && language !== 'en') {
    throw new Error('language must be bn or en');
  }
  if (!HOOK_STYLES.includes(style)) {
    throw new Error('style must be curiosity, transformation, how-to, list, question or mistake');
  }
  if (!HOOK_TONES.includes(tone)) {
    throw new Error('tone must be friendly, bold, urgent or curious');
  }
  const max = PLATFORM_TITLE_MAX_CHARS[platform];
  let score = 55;
  if (title.length >= 30 && title.length <= max) score += 15;
  else if (title.length >= 20) score += 5;
  else score -= 10;
  if (truncated) score -= 5;
  if (title.includes('?')) score += 8;
  if (/\p{Nd}/u.test(title)) score += 5;
  if (YOU_WORDS[language].some((w) => containsWord(title, w))) score += 5;
  if (CURIOSITY_WORDS[language].some((w) => containsWord(title, w))) score += 8;
  if (TONE_STYLE_AFFINITY[tone] === style) score += 5;
  return Math.max(0, Math.min(100, score));
}

function fillTemplate(template: string, topic: string, forNiche: string): string {
  // Single pass: a topic that literally contains "{forNiche}" (or a
  // niche containing "{topic}") must stay literal, not be re-filled.
  return template
    .replace(/\{topic\}|\{forNiche\}/g, (m) => (m === '{topic}' ? topic : forNiche))
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateHooks(input: GenerateHooksInput): HookVariant[] {
  if (!input || typeof input.topic !== 'string') {
    throw new Error('topic must not be empty');
  }
  const topic = input.topic.trim().replace(/\s+/g, ' ');
  if (topic === '') {
    throw new Error('topic must not be empty');
  }
  if (topic.length > MAX_TOPIC_LENGTH) {
    throw new Error(`topic must be ${MAX_TOPIC_LENGTH} characters or fewer`);
  }
  if (!HOOK_TONES.includes(input.tone)) {
    throw new Error('tone must be friendly, bold, urgent or curious');
  }
  if (!HOOK_PLATFORMS.includes(input.platform)) {
    throw new Error('platform must be youtube, shorts, tiktok or reels');
  }
  if (input.style !== undefined && !HOOK_STYLES.includes(input.style)) {
    throw new Error('style must be curiosity, transformation, how-to, list, question or mistake');
  }

  if (input.niche !== undefined && typeof input.niche !== 'string') {
    throw new Error('niche must be text');
  }
  const niche = (input.niche ?? '').trim().replace(/\s+/g, ' ');
  if (niche.length > MAX_TOPIC_LENGTH) {
    throw new Error(`niche must be ${MAX_TOPIC_LENGTH} characters or fewer`);
  }
  const max = PLATFORM_TITLE_MAX_CHARS[input.platform];
  const styles = input.style !== undefined ? [input.style] : HOOK_STYLES;
  const languages: HookLanguage[] = ['en', 'bn'];
  const seen = new Set<string>();
  const variants: HookVariant[] = [];

  for (const style of styles) {
    const templates = TEMPLATES[style];
    for (const language of languages) {
      const forNiche =
        niche === '' ? '' : language === 'en' ? ` for ${niche}` : ` ${niche}দের জন্য`;
      for (const titleTemplate of templates.titles[language]) {
        const filled = fillTemplate(titleTemplate, topic, forNiche);
        const truncated = filled.length > max;
        const title = truncated ? truncateTitle(filled, max) : filled;
        for (const hookTemplate of templates.hooks[language]) {
          const hook = fillTemplate(hookTemplate, topic, forNiche);
          const key = `${language}|${title}|${hook}`;
          if (seen.has(key)) continue;
          seen.add(key);
          variants.push({
            style,
            language,
            title,
            hook,
            score: estimateTitleScore(title, language, style, input.tone, input.platform, truncated),
            tone: input.tone,
            platform: input.platform,
            truncated,
          });
        }
      }
    }
  }
  return variants;
}
