// Eduvelto — daily horoscope helpers (3 Dec 2026, missing world-top
// tools batch 2).
//
// ENTERTAINMENT ONLY: these readings are light, original, generic
// mood-and-focus lines — never predictions, never advice about
// health, money or relationships, and never labelled verified.
// The page must always show the entertainment label; the word
// "verified" (or "যাচাইকৃত") must never appear on the page.
//
// Readings are deterministic per (date, sign): the same date and
// sign always give the same text, and a different day usually gives
// a different one (seeded PRNG over 4 rotating variants per sign).

export interface ZodiacSign {
  id: string;
  nameBn: string;
  nameEn: string;
  symbol: string;
  datesBn: string;
  datesEn: string;
  /** Inclusive start month/day and end month/day (1-based month). */
  start: { m: number; d: number };
  end: { m: number; d: number };
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { id: 'aries', nameBn: 'মেষ', nameEn: 'Aries', symbol: '♈', datesBn: '২১ মার্চ – ১৯ এপ্রিল', datesEn: 'Mar 21 – Apr 19', start: { m: 3, d: 21 }, end: { m: 4, d: 19 } },
  { id: 'taurus', nameBn: 'বৃষ', nameEn: 'Taurus', symbol: '♉', datesBn: '২০ এপ্রিল – ২০ মে', datesEn: 'Apr 20 – May 20', start: { m: 4, d: 20 }, end: { m: 5, d: 20 } },
  { id: 'gemini', nameBn: 'মিথুন', nameEn: 'Gemini', symbol: '♊', datesBn: '২১ মে – ২০ জুন', datesEn: 'May 21 – Jun 20', start: { m: 5, d: 21 }, end: { m: 6, d: 20 } },
  { id: 'cancer', nameBn: 'কর্কট', nameEn: 'Cancer', symbol: '♋', datesBn: '২১ জুন – ২২ জুলাই', datesEn: 'Jun 21 – Jul 22', start: { m: 6, d: 21 }, end: { m: 7, d: 22 } },
  { id: 'leo', nameBn: 'সিংহ', nameEn: 'Leo', symbol: '♌', datesBn: '২৩ জুলাই – ২২ আগস্ট', datesEn: 'Jul 23 – Aug 22', start: { m: 7, d: 23 }, end: { m: 8, d: 22 } },
  { id: 'virgo', nameBn: 'কন্যা', nameEn: 'Virgo', symbol: '♍', datesBn: '২৩ আগস্ট – ২২ সেপ্টেম্বর', datesEn: 'Aug 23 – Sep 22', start: { m: 8, d: 23 }, end: { m: 9, d: 22 } },
  { id: 'libra', nameBn: 'তুলা', nameEn: 'Libra', symbol: '♎', datesBn: '২৩ সেপ্টেম্বর – ২২ অক্টোবর', datesEn: 'Sep 23 – Oct 22', start: { m: 9, d: 23 }, end: { m: 10, d: 22 } },
  { id: 'scorpio', nameBn: 'বৃশ্চিক', nameEn: 'Scorpio', symbol: '♏', datesBn: '২৩ অক্টোবর – ২১ নভেম্বর', datesEn: 'Oct 23 – Nov 21', start: { m: 10, d: 23 }, end: { m: 11, d: 21 } },
  { id: 'sagittarius', nameBn: 'ধনু', nameEn: 'Sagittarius', symbol: '♐', datesBn: '২২ নভেম্বর – ২১ ডিসেম্বর', datesEn: 'Nov 22 – Dec 21', start: { m: 11, d: 22 }, end: { m: 12, d: 21 } },
  { id: 'capricorn', nameBn: 'মকর', nameEn: 'Capricorn', symbol: '♑', datesBn: '২২ ডিসেম্বর – ১৯ জানুয়ারি', datesEn: 'Dec 22 – Jan 19', start: { m: 12, d: 22 }, end: { m: 1, d: 19 } },
  { id: 'aquarius', nameBn: 'কুম্ভ', nameEn: 'Aquarius', symbol: '♒', datesBn: '২০ জানুয়ারি – ১৮ ফেব্রুয়ারি', datesEn: 'Jan 20 – Feb 18', start: { m: 1, d: 20 }, end: { m: 2, d: 18 } },
  { id: 'pisces', nameBn: 'মীন', nameEn: 'Pisces', symbol: '♓', datesBn: '১৯ ফেব্রুয়ারি – ২০ মার্চ', datesEn: 'Feb 19 – Mar 20', start: { m: 2, d: 19 }, end: { m: 3, d: 20 } },
];

// Four short rotating variants per sign (BN + EN). Light mood and
// focus lines written for this page — no predictions, no claims.
const VARIANTS: Record<string, { bn: string[]; en: string[] }> = {
  aries: {
    bn: [
      'আজ আপনার মনোযোগ এক জায়গায় রাখলে ছোট একটি কাজ সুন্দরভাবে শেষ হবে। ধীরে শুরু করুন, গতি নিজে থেকেই আসবে।',
      'আজ নতুন কিছু শেখার মেজাজে আছেন — একটি ভালো লেখা বা ভিডিও দেখে দিনটা শুরু করতে পারেন।',
      'আজ কথা বলার আগে একটু থেমে ভাবুন; আপনার একটি শান্ত উত্তর অনেক ঝামেলা কমিয়ে দেবে।',
      'আজ নিজের জন্য কিছুটা সময় রাখুন — হাঁটাহাঁটি বা পছন্দের গান শুনলে মন হালকা লাগবে।',
    ],
    en: [
      'Keeping your focus on one thing today will help a small task turn out nicely. Start slowly — the pace will follow.',
      'You are in the mood to learn something new today — a good article or video is a fine way to start the day.',
      'Pause and think before you speak today; one calm reply can save a lot of trouble.',
      'Keep a little time for yourself today — a walk or a favourite song will lighten your mood.',
    ],
  },
  taurus: {
    bn: [
      'আজ ধৈর্য আপনার সবচেয়ে ভালো বন্ধু। তাড়াহুড়ো না করে ধাপে ধাপে এগোলে কাজটা ঠিকঠাক হবে।',
      'আজ ভালো খাবার আর একটু আরাম — দিনটাকে নিজের মতো করে সাজানোর ছোট ছোট আনন্দই যথেষ্ট।',
      'আজ পুরোনো একটি কাজ গুছিয়ে নেওয়ার দিন। ডেস্ক বা নোটগুলো সাজালে মনটাও পরিষ্কার লাগবে।',
      'আজ কারো প্রশংসা করতে দ্বিধা করবেন না — একটি ভালো কথা দুজনের দিনই ভালো করে দিতে পারে।',
    ],
    en: [
      'Patience is your best friend today. Moving step by step instead of rushing will get the job done right.',
      'Good food and a little comfort today — small pleasures are enough to shape the day your way.',
      'Today suits tidying up an old task. Clearing your desk or notes will clear your mind too.',
      'Do not hold back a compliment today — one kind word can brighten two days at once.',
    ],
  },
  gemini: {
    bn: [
      'আজ আপনার কৌতূহল জেগে আছে — একটি নতুন প্রশ্নের উত্তর খুঁজতে গিয়ে মজার কিছু শিখে ফেলবেন।',
      'আজ বন্ধুর সঙ্গে আড্ডা দিনটা রঙিন করে তুলবে। একটি মজার গল্প শোনা বা শোনানোই যথেষ্ট।',
      'আজ দুটি কাজের মধ্যে একটিকে বেছে নিন; সব একসাথে ধরলে কোনোটাই শেষ হবে না।',
      'আজ লেখালেখি বা নোট নেওয়ার দিন — মাথায় ঘুরতে থাকা ভাবনাগুলো লিখে রাখলে পরে কাজে লাগবে।',
    ],
    en: [
      'Your curiosity is awake today — chasing the answer to a new question will teach you something fun.',
      'A chat with a friend will colour the day. One funny story, told or heard, is enough.',
      'Pick one of two tasks today; grabbing both at once means neither gets finished.',
      'Today suits writing things down — the ideas circling in your head will be useful later if you note them.',
    ],
  },
  cancer: {
    bn: [
      'আজ ঘর আর কাছের মানুষদের জন্য মনটা নরম হয়ে আছে — পরিবারের সঙ্গে একটু সময় কাটান।',
      'আজ পুরোনো একটি স্মৃতি মনে পড়ে হাসি আসতে পারে। ভালো লাগা মুহূর্তগুলো মনে রাখাই আনন্দ।',
      'আজ নিজের অনুভূতিকে গুরুত্ব দিন; ক্লান্ত লাগলে একটু বিশ্রাম নেওয়াই বুদ্ধিমানের কাজ।',
      'আজ কারো ছোট সাহায্যে এগিয়ে আসুন — আপনার যত্নশীল মনোভাবই আজকের সবচেয়ে ভালো দিক।',
    ],
    en: [
      'Your heart is soft towards home and close people today — spend a little time with family.',
      'An old memory may surface today and make you smile. Remembering good moments is joy in itself.',
      'Take your feelings seriously today; if you feel tired, a short rest is the wise move.',
      'Step in with a small kindness for someone today — your caring nature is your best side right now.',
    ],
  },
  leo: {
    bn: [
      'আজ আপনার আত্মবিশ্বাস চোখে পড়ার মতো — নিজের একটি ভালো কাজ সবার সামনে তুলে ধরতে দ্বিধা করবেন না।',
      'আজ সৃজনশীল কিছু করার দিন — ছবি আঁকা, লেখা বা রান্না, যেটা ভালো লাগে সেটাই করুন।',
      'আজ কেউ আপনার প্রশংসা করলে সেটা হাসিমুখে নিন; আপনার পরিশ্রমের স্বীকৃতি পাওয়া স্বাভাবিক।',
      'আজ নিজেকে একটু সাজান — ভালো লাগা পোশাক পরলে দিনটাও ভালো কাটে।',
    ],
    en: [
      'Your confidence shows today — do not hesitate to present a good piece of your work to others.',
      'Today suits making something creative — drawing, writing or cooking, whatever you enjoy.',
      'If someone praises you today, accept it with a smile; recognition for your effort is only natural.',
      'Dress up a little today — wearing something you like makes the whole day feel better.',
    ],
  },
  virgo: {
    bn: [
      'আজ আপনার গোছানো স্বভাব কাজে লাগবে — একটি তালিকা বানিয়ে কাজগুলো একে একে শেষ করুন।',
      'আজ ছোট একটি ভুল ঠিক করলেই বড় ঝামেলা এড়ানো যাবে; খুঁটিনাটি দেখার চোখই আপনার শক্তি।',
      'আজ শরীরের যত্ন নিন — পর্যাপ্ত পানি আর সময়মতো খাওয়া, এই ছোট যত্নগুলোই যথেষ্ট।',
      'আজ কারো কাজে সাহায্য করলে নিজের মনও ভালো থাকবে; আপনার পরামর্শ অনেকের কাজে লাগে।',
    ],
    en: [
      'Your organised nature pays off today — make a list and finish the tasks one by one.',
      'Fixing one small mistake today can prevent a bigger hassle; your eye for detail is your strength.',
      'Look after your body today — enough water and meals on time, those small cares are enough.',
      'Helping someone with their work will lift your own mood too; your advice is useful to many.',
    ],
  },
  libra: {
    bn: [
      'আজ ভারসাম্য রাখার দিন — কাজ আর বিশ্রাম, দুটোকেই একটু একটু সময় দিন।',
      'আজ কারো সঙ্গে মতের অমিল হলে শান্তভাবে শুনুন; মাঝামাঝি একটি সমাধান খুঁজে পাওয়া যাবে।',
      'আজ সৌন্দর্যের দিকে মন যাবে — ঘরটি একটু সাজান বা পছন্দের একটি ছবি দেখুন।',
      'আজ বন্ধুত্বের দিন — পুরোনো বন্ধুকে একটি বার্তা পাঠালে দিনটা আরও ভালো হবে।',
    ],
    en: [
      'Today is about balance — give a little time to work and a little to rest.',
      'If you disagree with someone today, listen calmly; a middle-ground solution will appear.',
      'Your mind turns to beauty today — tidy a corner of your room or look at a picture you love.',
      'Today is for friendship — a message to an old friend will make the day even better.',
    ],
  },
  scorpio: {
    bn: [
      'আজ আপনার মনোযোগ গভীর — একটি কাজে পুরোপুরি ডুবে গেলে সেরা ফল পাবেন।',
      'আজ নিজের একটি গোপন পরিকল্পনা নিয়ে ভাবার দিন; কাউকে না বলেও ধীরে ধীরে এগোনো যায়।',
      'আজ সত্য কথা বলার সাহস থাকবে — তবে নরম ভাষায় বললে সবাই ভালোভাবে নেবে।',
      'আজ একটু একা সময় কাটান; নিজের ভাবনার সঙ্গে থাকলে মন পরিষ্কার হয়।',
    ],
    en: [
      'Your focus runs deep today — diving fully into one task will bring the best result.',
      'Today suits thinking over a quiet plan of your own; you can move forward slowly without telling anyone.',
      'You will have the courage to speak plainly today — said gently, everyone will take it well.',
      'Spend a little time alone today; sitting with your own thoughts clears the mind.',
    ],
  },
  sagittarius: {
    bn: [
      'আজ নতুন কিছু জানার আগ্রহ জাগবে — একটি নতুন জায়গা, বই বা ভাবনা দিনটাকে মজাদার করে তুলবে।',
      'আজ হাসি-খুশি থাকার দিন — আপনার হাসি আশপাশের মানুষের মনও ভালো করে দেবে।',
      'আজ বড় স্বপ্ন নিয়ে ভাবুন, কিন্তু শুরুটা ছোট করে করুন; এক ধাপই যথেষ্ট।',
      'আজ বাইরে ঘুরতে যাওয়ার মেজাজ — কাছের কোনো জায়গায় একটু ঘুরে আসুন।',
    ],
    en: [
      'The urge to learn something new wakes up today — a new place, book or idea will make the day fun.',
      'Today is for laughter — your smile will lift the people around you too.',
      'Dream big today, but start small; a single step is enough.',
      'You are in the mood to go out today — take a short trip somewhere nearby.',
    ],
  },
  capricorn: {
    bn: [
      'আজ ধীরে কিন্তু দৃঢ়ভাবে এগোনোর দিন — আপনার পরিশ্রমের ফল একটু একটু করে দেখা দেবে।',
      'আজ একটি দীর্ঘদিনের কাজ শেষ করার সুযোগ আছে; মন দিয়ে বসলে আজই হবে।',
      'আজ পরিবারের বড়দের সঙ্গে কথা বলুন — তাঁদের একটি পরামর্শ আজ কাজে লাগতে পারে।',
      'আজ নিজের অর্জনের তালিকাটা মনে করুন; এতদূর আসা সহজ ছিল না।',
    ],
    en: [
      'Today is for moving slowly but firmly — the results of your hard work will show bit by bit.',
      'There is a chance to finish a long-pending task today; sit down to it with focus and it will be done.',
      'Talk with an elder in the family today — one piece of their advice may come in handy.',
      'Remember the list of what you have achieved; getting this far was not easy.',
    ],
  },
  aquarius: {
    bn: [
      'আজ আপনার ভিন্ন ভাবনা চোখে পড়বে — নতুন একটি ধারণা নিয়ে ভাবতে ভালো লাগবে।',
      'আজ বন্ধুদের সঙ্গে মিলে কিছু করার দিন — একসাথে কাজ করলে মজা দ্বিগুণ হয়।',
      'আজ প্রযুক্তি বা নতুন কোনো অ্যাপ নিয়ে খেলাধুলা করুন; মজার কিছু শিখে যাবেন।',
      'আজ নিজের মতামত স্পষ্টভাবে বলুন — আপনার ভিন্ন দৃষ্টিভঙ্গিই আলোচনাকে সমৃদ্ধ করে।',
    ],
    en: [
      'Your different way of thinking will show today — a fresh idea will be fun to explore.',
      'Today suits doing something together with friends — working together doubles the fun.',
      'Play around with some technology or a new app today; you will pick up something fun.',
      'Say your opinion plainly today — your different point of view enriches the discussion.',
    ],
  },
  pisces: {
    bn: [
      'আজ আপনার কল্পনা জেগে আছে — একটি ভালো গল্প, গান বা ছবি দিনটাকে সুন্দর করে তুলবে।',
      'আজ দয়া দেখানোর দিন — কারো পাশে দাঁড়ালে নিজের মনও শান্ত হবে।',
      'আজ স্বপ্নের কথা ভাবুন, কিন্তু পা মাটিতে রাখুন; ছোট একটি বাস্তব পদক্ষেপই যথেষ্ট।',
      'আজ পানির কাছাকাছি সময় কাটাতে ভালো লাগতে পারে — বৃষ্টি দেখা বা চা খেতে খেতে জানালায় বসা।',
    ],
    en: [
      'Your imagination is awake today — a good story, song or picture will make the day beautiful.',
      'Today is for kindness — standing by someone will calm your own mind too.',
      'Dream today, but keep your feet on the ground; one small real step is enough.',
      'You may enjoy being near water today — watching the rain or sitting by the window with tea.',
    ],
  },
};

const LUCKY_COLOURS: { bn: string; en: string }[] = [
  { bn: 'সবুজ', en: 'Green' },
  { bn: 'নীল', en: 'Blue' },
  { bn: 'হলুদ', en: 'Yellow' },
  { bn: 'সাদা', en: 'White' },
  { bn: 'কমলা', en: 'Orange' },
  { bn: 'গোলাপি', en: 'Pink' },
  { bn: 'বেগুনি', en: 'Purple' },
  { bn: 'আকাশি', en: 'Sky blue' },
];

/** FNV-1a hash of a string -> unsigned 32-bit seed. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Small seeded PRNG (mulberry32): same seed -> same sequence. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface DailyReading {
  signId: string;
  dateIso: string;
  textBn: string;
  textEn: string;
  luckyNumber: number;
  luckyColourBn: string;
  luckyColourEn: string;
  variantIndex: number;
}

/**
 * The reading for one sign on one day (dateIso "YYYY-MM-DD").
 * Deterministic: same inputs always give the same reading.
 */
export function getDailyReading(signId: string, dateIso: string): DailyReading {
  // Own-property check: "constructor"/"__proto__" must be rejected
  // as unknown signs, not read off the prototype chain.
  const variants = Object.prototype.hasOwnProperty.call(VARIANTS, signId)
    ? VARIANTS[signId]
    : undefined;
  if (!variants) throw new Error(`Unknown zodiac sign: ${signId}`);
  // The date must be a real calendar day — "2026-13-40" or free text
  // must not quietly produce a reading for a day that does not exist.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!m || !isValidMonthDay(Number(m[2]), Number(m[3])) ||
      (Number(m[2]) === 2 && Number(m[3]) === 29 &&
        !(Number(m[1]) % 4 === 0 && (Number(m[1]) % 100 !== 0 || Number(m[1]) % 400 === 0)))) {
    throw new Error(`Invalid date: ${dateIso}`);
  }
  const rand = mulberry32(hashSeed(`${dateIso}|${signId}`));
  const variantIndex = Math.floor(rand() * variants.bn.length);
  const luckyNumber = 1 + Math.floor(rand() * 99);
  const colour = LUCKY_COLOURS[Math.floor(rand() * LUCKY_COLOURS.length)];
  return {
    signId,
    dateIso,
    textBn: variants.bn[variantIndex],
    textEn: variants.en[variantIndex],
    luckyNumber,
    luckyColourBn: colour.bn,
    luckyColourEn: colour.en,
    variantIndex,
  };
}

/** Local "YYYY-MM-DD" for a Date (no UTC shift). */
export function localDateIso(date: Date = new Date()): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error('Invalid date');
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function inRange(month: number, day: number, sign: ZodiacSign): boolean {
  const start = sign.start.m * 100 + sign.start.d;
  const end = sign.end.m * 100 + sign.end.d;
  const value = month * 100 + day;
  if (start <= end) return value >= start && value <= end;
  return value >= start || value <= end; // wraps the new year (Capricorn)
}

/** True when month/day is a real calendar date (Feb has max 29 —
 *  a leap-day birthday is valid). Used by the horoscope birthday
 *  finder: Feb 30 must error, not silently map to Pisces. */
export function isValidMonthDay(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1) return false;
  const maxDay = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return day <= maxDay;
}

/** Zodiac sign for a birth month/day (1-based month). Impossible
 *  dates (Feb 30, month 13, day 0, booleans) throw instead of
 *  silently mapping onto a sign. */
export function signForDate(month: number, day: number): ZodiacSign {
  if (!isValidMonthDay(month, day)) {
    throw new Error(`No zodiac sign for ${month}/${day}`);
  }
  const found = ZODIAC_SIGNS.find((s) => inRange(month, day, s));
  if (!found) throw new Error(`No zodiac sign for ${month}/${day}`);
  return found;
}
