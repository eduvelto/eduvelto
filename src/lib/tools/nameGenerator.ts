// Eduvelto — Slogan Generator + Business Name Generator logic (2 Dec 2026).
//
// TEMPLATE-BASED ONLY: no AI, no network. Slogans come from fixed
// BN+EN template banks with a {keyword} slot, picked by style;
// business names come from prefix / core / suffix banks combined
// around the keyword, by business type and style. Generation is
// deterministic: results rotate by a seed (default 0), so the same
// seed always gives the same list and tests can pin the output.
// Label on the pages: template-based suggestions — pick and adapt;
// name ideas only — check domain, trademark and trade-licence
// availability yourself before using a name.
// Pure logic: no React, no network, no storage.

export type GeneratorLang = 'bn' | 'en';

export type SloganStyle = 'punchy' | 'trustworthy' | 'fun' | 'premium';

export type BusinessType = 'shop' | 'food' | 'fashion' | 'tech' | 'service' | 'general';

export type BusinessNameStyle = 'modern' | 'traditional' | 'premium' | 'playful';

/** How many slogans / names a generation returns by default. */
export const DEFAULT_GENERATE_COUNT = 10;

const SLOGAN_TEMPLATES: Record<SloganStyle, Record<GeneratorLang, string[]>> = {
  punchy: {
    bn: ['{keyword} — ছোট, কিন্তু মনে রাখার মতো', '{keyword}: একটাই নাম, একটাই ভরসা', '{keyword} — আজই, এখনই', '{keyword} মানেই সেরা', '{keyword} — সহজ, সরল, সেরা', '{keyword}: আপনার পছন্দ, আমাদের প্রতিশ্রুতি', '{keyword} — মনে থাকবেই', '{keyword}: সহজ পছন্দ, ঠিক পছন্দ', '{keyword} — একবার দেখলেই বুঝবেন', '{keyword} মানেই নিজের মতো'],
    en: ['{keyword} — small, but unforgettable', '{keyword}: one name, one promise', '{keyword} — today, right now', '{keyword} means the best', '{keyword} — simple, honest, best', '{keyword}: your choice, our promise', '{keyword} — hard to forget', '{keyword}: the easy choice, the right choice', '{keyword} — see it once, get it', '{keyword} means made for you'],
  },
  trustworthy: {
    bn: ['{keyword} — ভরসার আরেক নাম', '{keyword}: বিশ্বাসই আমাদের পরিচয়', '{keyword} — বছরের পর বছর ভরসা', '{keyword} মানেই নিশ্চিন্ত', '{keyword}: মানের যত্ন, প্রতিবার', '{keyword} — আপনার আস্থা, আমাদের অঙ্গীকার', '{keyword} — কথা রাখার নাম', '{keyword}: সেবায় সততা, কাজে যত্ন', '{keyword} — আপনার পাশে, সবসময়', '{keyword} মানেই নির্ভরযোগ্য সেবা'],
    en: ['{keyword} — another name for trust', '{keyword}: trust is our identity', '{keyword} — trusted year after year', '{keyword} means peace of mind', '{keyword}: quality cared for, every time', '{keyword} — your trust, our commitment', '{keyword} — a name that keeps its word', '{keyword}: honest service, careful work', '{keyword} — by your side, always', '{keyword} means service you can rely on'],
  },
  fun: {
    bn: ['{keyword} — মজা এখানেই!', '{keyword}: হাসি আর আনন্দের ঠিকানা', '{keyword} — একবার এলে বারবার আসবেন', '{keyword} মানেই উৎসব', '{keyword}: মজার শুরু এখান থেকে', '{keyword} — ভালো লাগার মতোই', '{keyword} — আনন্দের নতুন ঠিকানা', '{keyword}: মজা আর মান একসঙ্গে', '{keyword} — হাসিমুখেই ফিরবেন', '{keyword} মানেই রঙিন অভিজ্ঞতা'],
    en: ['{keyword} — the fun starts here!', '{keyword}: home of smiles and joy', '{keyword} — come once, come back again', '{keyword} means celebration', '{keyword}: where the fun begins', '{keyword} — made to make you smile', '{keyword} — a new address for joy', '{keyword}: fun and quality together', '{keyword} — you will leave smiling', '{keyword} means a colourful experience'],
  },
  premium: {
    bn: ['{keyword} — সেরাদের পছন্দ', '{keyword}: মানের শীর্ষে', '{keyword} — অভিজাত মানের ছোঁয়া', '{keyword} মানেই শ্রেষ্ঠত্ব', '{keyword}: যেখানে মানই প্রথম', '{keyword} — সেরা মানের প্রতিশ্রুতি', '{keyword} — রুচির পরিচয়', '{keyword}: যত্নে গড়া, মানে সেরা', '{keyword} — বিশেষদের জন্য বিশেষ', '{keyword} মানেই পরিশীলিত পছন্দ'],
    en: ['{keyword} — the choice of the best', '{keyword}: at the top of quality', '{keyword} — a touch of fine quality', '{keyword} means excellence', '{keyword}: where quality comes first', '{keyword} — a promise of the finest quality', '{keyword} — a mark of taste', '{keyword}: crafted with care, made to last', '{keyword} — special, for those who notice', '{keyword} means a refined choice'],
  },
};

const NAME_PREFIXES: Record<BusinessNameStyle, Record<GeneratorLang, string[]>> = {
  modern: {
    bn: ['নেক্সট', 'স্মার্ট', 'ডিজিটাল', 'নতুন', 'প্রো', 'ইজি'],
    en: ['Next', 'Smart', 'Digital', 'Neo', 'Pro', 'Easy'],
  },
  traditional: {
    bn: ['সোনার', 'ঐতিহ্য', 'গ্রাম', 'আপন', 'দেশি', 'সেরা'],
    en: ['Golden', 'Heritage', 'Classic', 'Homely', 'Deshi', 'Prime'],
  },
  premium: {
    bn: ['রয়েল', 'সেরা', 'অভিজাত', 'সোনালি', 'রাজকীয়', 'উত্তম'],
    en: ['Royal', 'Elite', 'Premium', 'Golden', 'Regal', 'Supreme'],
  },
  playful: {
    bn: ['মজার', 'রঙিন', 'ঝলমলে', 'হাসি', 'চমক', 'খুশি'],
    en: ['Funky', 'Bright', 'Zippy', 'Happy', 'Sunny', 'Jolly'],
  },
};

const NAME_SUFFIXES: Record<BusinessType, Record<GeneratorLang, string[]>> = {
  shop: {
    bn: ['স্টোর', 'বাজার', 'মার্ট', 'হাট', 'দোকান', 'পয়েন্ট'],
    en: ['Store', 'Bazaar', 'Mart', 'Hub', 'Point', 'Shop'],
  },
  food: {
    bn: ['খাবার', 'রেস্টুরেন্ট', 'ক্যাফে', 'ভোজ', 'স্বাদ', 'ডাইন'],
    en: ['Foods', 'Kitchen', 'Cafe', 'Eats', 'Bites', 'Dine'],
  },
  fashion: {
    bn: ['ফ্যাশন', 'স্টাইল', 'বুটিক', 'পরিধান', 'লুক', 'ট্রেন্ড'],
    en: ['Fashion', 'Style', 'Boutique', 'Wear', 'Look', 'Trend'],
  },
  tech: {
    bn: ['টেক', 'সফট', 'ল্যাব', 'সলিউশন', 'আইটি', 'ডিজিটাল'],
    en: ['Tech', 'Soft', 'Labs', 'Solutions', 'IT', 'Digital'],
  },
  service: {
    bn: ['সার্ভিস', 'সেবা', 'হেল্প', 'কেয়ার', 'সাপোর্ট', 'সেন্টার'],
    en: ['Services', 'Care', 'Help', 'Support', 'Centre', 'Works'],
  },
  general: {
    bn: ['এন্টারপ্রাইজ', 'ট্রেডার্স', 'হাউস', 'গ্রুপ', 'কোম্পানি', 'সেন্টার'],
    en: ['Enterprise', 'Traders', 'House', 'Group', 'Company', 'Centre'],
  },
};

/**
 * Deterministic rotation: with seed s, template i is used at position
 * (s + position) mod bank length, so the same seed always gives the
 * same list and a different seed gives a different ordering.
 */
function pickRotated<T>(bank: T[], seed: number, position: number): T {
  const index = ((seed + position) % bank.length + bank.length) % bank.length;
  return bank[index];
}

function fillKeyword(template: string, keyword: string): string {
  return template.split('{keyword}').join(keyword);
}

/** Trim + collapse inner whitespace; reject non-strings honestly. */
function cleanKeyword(keyword: string): string {
  if (typeof keyword !== 'string') throw new Error('keyword must be text');
  const clean = keyword.trim().replace(/\s+/g, ' ');
  if (clean === '') throw new Error('keyword must not be empty');
  return clean;
}

function checkCountAndSeed(count: number, seed: number): void {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error('count must be a whole number greater than 0');
  }
  // A fractional / NaN / boolean seed used to index the bank with
  // NaN and print "undefined" into the result.
  if (!Number.isInteger(seed)) {
    throw new Error('seed must be a whole number');
  }
}

/**
 * Generate slogans from the template bank for a style and language.
 *
 * Hand-check: keyword "মিষ্টি ঘর", style 'punchy', lang 'bn', count 3,
 * seed 0 → the first three punchy BN templates with the keyword filled
 * in, in bank order.
 */
export function generateSlogans(
  keyword: string,
  style: SloganStyle,
  lang: GeneratorLang,
  count: number = DEFAULT_GENERATE_COUNT,
  seed = 0,
): string[] {
  const clean = cleanKeyword(keyword);
  checkCountAndSeed(count, seed);
  // Allowlist lookup: SLOGAN_TEMPLATES.punchy['constructor'] would
  // otherwise resolve through the prototype chain to a function.
  if (!SLOGAN_STYLES.includes(style) || (lang !== 'bn' && lang !== 'en')) {
    throw new Error(`unknown slogan style or language: ${style}/${lang}`);
  }
  const bank = SLOGAN_TEMPLATES[style][lang];
  const out: string[] = [];
  // Never repeat a template in one list: cap at the bank size.
  for (let i = 0; i < Math.min(count, bank.length); i += 1) {
    out.push(fillKeyword(pickRotated(bank, seed, i), clean));
  }
  return out;
}

/**
 * Generate business-name ideas from prefix / keyword / suffix banks.
 * Even positions use "prefix + keyword", odd positions use
 * "keyword + suffix", so one generation shows both shapes.
 *
 * Hand-check: keyword "আলো", type 'shop', style 'modern', lang 'bn',
 * count 2, seed 0 → ["নেক্সট আলো", "আলো স্টোর"].
 */
export function generateBusinessNames(
  keyword: string,
  type: BusinessType,
  style: BusinessNameStyle,
  lang: GeneratorLang,
  count: number = DEFAULT_GENERATE_COUNT,
  seed = 0,
): string[] {
  const clean = cleanKeyword(keyword);
  checkCountAndSeed(count, seed);
  if (
    !BUSINESS_NAME_STYLES.includes(style)
    || !BUSINESS_TYPES.includes(type)
    || (lang !== 'bn' && lang !== 'en')
  ) {
    throw new Error(`unknown business name style or type: ${style}/${type}`);
  }
  const prefixes = NAME_PREFIXES[style][lang];
  const suffixes = NAME_SUFFIXES[type][lang];
  const out: string[] = [];
  const seen = new Set<string>();
  // Cap at the number of distinct shapes so a long list never repeats.
  for (let i = 0; i < Math.min(count, prefixes.length + suffixes.length); i += 1) {
    if (i % 2 === 0) {
      // Each shape rotates through its own bank: the first prefix is
      // bank[seed], the first suffix is bank[seed] — so seed 0, count 2
      // gives ["নেক্সট আলো", "আলো স্টোর"] for shop/modern/bn.
      const name = `${pickRotated(prefixes, seed, i / 2)} ${clean}`;
      if (!seen.has(name)) { seen.add(name); out.push(name); }
    } else {
      const name = `${clean} ${pickRotated(suffixes, seed, (i - 1) / 2)}`;
      if (!seen.has(name)) { seen.add(name); out.push(name); }
    }
  }
  return out;
}

export const SLOGAN_STYLES: SloganStyle[] = ['punchy', 'trustworthy', 'fun', 'premium'];
export const BUSINESS_TYPES: BusinessType[] = ['shop', 'food', 'fashion', 'tech', 'service', 'general'];
export const BUSINESS_NAME_STYLES: BusinessNameStyle[] = ['modern', 'traditional', 'premium', 'playful'];
