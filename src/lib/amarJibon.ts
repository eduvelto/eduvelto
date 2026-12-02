// "আমার জীবন" — visual idle-tycoon life simulator (2 Dec 2026,
// owner order). REBUILT exactly from the Google AI Mode code
// (share https://share.google/aimode/ucY2HNRyxlYUqPLh0 — recovered
// verbatim in ~/workspace/eduorbit/render-check-2026-12-02-life-sim-rebuild/life-sim-ai-code-spec.md).
//
// The code's values are the law here: marriage level 10 + ৳10,000,
// children after marriage only (৳15,000, no level gate), a random
// event every 50 seconds, happiness income multiplier 1.15× / 0.6×,
// offline income at 50% capped at 24h, XP = 100 × 1.22^(lvl−1),
// business cost = baseCost × 1.18^count. Nothing is "improved".
//
// TWO quirks from the source code are replicated as written (see the
// flags in the verification report, do not silently "fix"):
//   (1) the children card text says +10 সম্মান but the action gives
//       reputation += 15 — label +10, effect +15.
//   (2) RESOLVED 2 Dec 18:39 (second-link read): the tea-shop icon is
//       confirmed ☕ (not 🍵 as the first read rendered it).
//
// Pure logic only — no window access at module load; the React page
// (src/pages/games/AmarJibonGamePage.tsx) owns the canvas, timers
// and localStorage calls. No Firestore, no login, no paid service.

export type AmarLang = 'bn' | 'en';
export type AmarWeather = 'sunny' | 'rain' | 'storm';
export type AmarTab = 'business' | 'family' | 'home' | 'country';

export const AMAR_JIBON_KEY = 'eduvelto_real_life_v1';
export const AMAR_JIBON_KEY_EN = 'eduvelto_real_life_en_v1';

export function storageKey(lang: AmarLang): string {
  return lang === 'en' ? AMAR_JIBON_KEY_EN : AMAR_JIBON_KEY;
}

/** Currency symbol — ৳ in the Bengali code, $ in the English code. */
export function currency(lang: AmarLang): string {
  return lang === 'en' ? '$' : '৳';
}
export const AMAR_MAX_LEVEL = 100;

export interface AmarBusinessDef {
  id: number;
  nameBn: string;
  nameEn: string;
  /** BN icon; iconEn when the English code uses a different one. */
  icon: string;
  iconEn?: string;
  baseCost: number;
  income: number;
  reqLvl: number;
}

export function businessIcon(def: AmarBusinessDef, lang: AmarLang): string {
  return lang === 'en' ? (def.iconEn ?? def.icon) : def.icon;
}

/** FULL businesses array, in order — exact from the code.
 *  EN names/icons are the English code's own strings (second-link
 *  read): the restaurant is 🍔 "Family Restaurant & Diner" in EN,
 *  🍛 "রেস্টুরেন্ট ও ক্যাটারিং" in BN. */
export const AMAR_BUSINESSES: readonly AmarBusinessDef[] = [
  { id: 0, nameBn: 'ছোট চায়ের দোকান', nameEn: 'Street Coffee & Snack Stall', icon: '☕', baseCost: 50, income: 2, reqLvl: 1 },
  { id: 1, nameBn: 'মুদি ও স্টেশনারি দোকান', nameEn: 'Neighborhood Grocery Store', icon: '🏪', baseCost: 500, income: 18, reqLvl: 5 },
  { id: 2, nameBn: 'ফার্মেসি ও ডায়াগনস্টিক', nameEn: 'Pharmacy & Health Clinic', icon: '💊', baseCost: 4500, income: 120, reqLvl: 15 },
  { id: 3, nameBn: 'রেস্টুরেন্ট ও ক্যাটারিং', nameEn: 'Family Restaurant & Diner', icon: '🍛', iconEn: '🍔', baseCost: 35000, income: 850, reqLvl: 28 },
  { id: 4, nameBn: 'গার্মেন্টস ফ্যাক্টরি', nameEn: 'Manufacturing Factory', icon: '🏭', baseCost: 300000, income: 6500, reqLvl: 45 },
  { id: 5, nameBn: 'আইটি ও সফটওয়্যার কোম্পানি', nameEn: 'Global Tech & AI Company', icon: '💻', baseCost: 2500000, income: 48000, reqLvl: 65 },
  { id: 6, nameBn: 'বেসরকারি হাসপাতাল ও ব্যাংক', nameEn: 'International Bank & Hospital', icon: '🏦', baseCost: 25000000, income: 400000, reqLvl: 85 },
];

export interface AmarHomeDef {
  nameBn: string;
  nameEn: string;
  cost: number;
  happyBonus: number;
}

/** FULL homes array — exact from the code (index 0 is never buyable).
 *  EN names are the English code's own strings. */
export const AMAR_HOMES: readonly AmarHomeDef[] = [
  { nameBn: 'ছোট ভাড়া বাসা', nameEn: 'Tiny Rented Room', cost: 0, happyBonus: 0 },
  { nameBn: 'নিজের টিনের ঘর', nameEn: 'Cozy Suburban Cottage', cost: 2000, happyBonus: 10 },
  { nameBn: 'শহরের পাকা ফ্ল্যাট', nameEn: 'Modern City Apartment', cost: 25000, happyBonus: 20 },
  { nameBn: 'বিলাসবহুল ডুপ্লেক্স বাড়ি', nameEn: 'Luxury Duplex Villa', cost: 400000, happyBonus: 35 },
  { nameBn: 'বিশাল বাগানবাড়ি ও এস্টেট', nameEn: 'Grand Mansion & Estate', cost: 5000000, happyBonus: 50 },
];

export interface AmarLogEntry {
  bn: string;
  en: string;
  kind: 'good' | 'bad' | 'info';
}

export interface AmarState {
  money: number;
  debt: number;
  xp: number;
  level: number;
  day: number;
  happiness: number;
  reputation: number;
  /** 0 ভাড়া, 1 টিনের ঘর, 2 পাকা বাড়ি, 3 ডুপ্লেক্স, 4 বাগানবাড়ি. */
  homeLevel: number;
  married: boolean;
  children: number;
  parentsCared: number;
  weather: AmarWeather;
  crisisActive: boolean;
  lastSave: number;
  /** Business counts, index-aligned with AMAR_BUSINESSES. */
  counts: number[];
  log: AmarLogEntry[];
}

/** State defaults — exact from the code. */
export function newAmarState(now: number = Date.now()): AmarState {
  return {
    money: 100,
    debt: 0,
    xp: 0,
    level: 1,
    day: 1,
    happiness: 85,
    reputation: 10,
    homeLevel: 0,
    married: false,
    children: 0,
    parentsCared: 0,
    weather: 'sunny',
    crisisActive: false,
    lastSave: now,
    counts: AMAR_BUSINESSES.map(() => 0),
    log: [
      {
        bn: '📖 <b>জীবনের ডায়েরি:</b> মাত্র ৳১০০ পকেটে নিয়ে মা-বাবার দোয়া সাথে করে জীবনযুদ্ধ শুরু হলো...',
        en: "📖 <b>Life diary:</b> With just $100 in my pocket and my parents' blessings, the battle of life begins...",
        kind: 'info',
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Formatting — exact from the code. BN: কোটি / লক্ষ / bn-BD. EN (English
// code's own formatNum): B / M / K, else en-US. The currency symbol is
// composed by the caller (৳ BN, $ EN).
// ---------------------------------------------------------------------------

export function formatNum(num: number, lang: AmarLang = 'bn'): string {
  if (lang === 'en') {
    if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 10_000) return `${(num / 1_000).toFixed(2)}K`;
    return Math.floor(num).toLocaleString('en-US');
  }
  if (num >= 10_000_000) return `${(num / 10_000_000).toFixed(2)} কোটি`;
  if (num >= 100_000) return `${(num / 100_000).toFixed(2)} লক্ষ`;
  return Math.floor(num).toLocaleString('bn-BD');
}

/** Bangla digits for Bangla UI strings (ages, days, counts). */
export function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export function num(n: number, lang: AmarLang): string {
  return lang === 'bn' ? toBnDigits(n) : String(n);
}

// ---------------------------------------------------------------------------
// Formulas — exact from the code.
// ---------------------------------------------------------------------------

export function requiredXP(lvl: number): number {
  return Math.floor(100 * Math.pow(1.22, lvl - 1));
}

export function levelTitle(level: number, lang: AmarLang): string {
  const bn =
    level < 15 ? 'সংগ্রামী যুবক' : level < 40 ? 'উদীয়মান ব্যবসায়ী' : level < 75 ? 'প্রতিষ্ঠিত শিল্পপতি' : 'দেশের শীর্ষ টাইকুন';
  // English code's own titles (second-link read).
  const en =
    level < 15
      ? 'Struggling Youth'
      : level < 40
        ? 'Rising Entrepreneur'
        : level < 75
          ? 'Business Tycoon'
          : 'Global Empire Builder';
  return lang === 'bn' ? bn : en;
}

export function ageOf(state: AmarState): number {
  return 18 + Math.floor(state.day / 365);
}

export function incomePerSec(state: AmarState): number {
  let total = 0;
  for (let i = 0; i < AMAR_BUSINESSES.length; i++) {
    total += (state.counts[i] ?? 0) * AMAR_BUSINESSES[i].income;
  }
  let mult = 1.0;
  if (state.happiness >= 70) mult = 1.15;
  else if (state.happiness < 35) mult = 0.6;
  if (state.weather === 'storm') mult *= 0.5;
  return Math.floor(total * mult);
}

export function clickEarn(state: AmarState): number {
  return Math.max(5, Math.floor(incomePerSec(state) * 0.25) + state.level * 3);
}

export function buyCost(def: AmarBusinessDef, count: number): number {
  return Math.floor(def.baseCost * Math.pow(1.18, count));
}

export function totalBusinesses(state: AmarState): number {
  return state.counts.reduce((a, b) => a + (b ?? 0), 0);
}

export function reputationTitle(rep: number, lang: AmarLang): string {
  if (rep > 200) return lang === 'bn' ? 'জাতীয় বীর' : 'National Hero';
  if (rep > 50) return lang === 'bn' ? 'সম্মানিত নাগরিক' : 'Respected Citizen';
  return lang === 'bn' ? 'সাধারণ নাগরিক' : 'Ordinary Citizen';
}

export const AMAR_WEATHER_LABEL: Record<AmarWeather, { bn: string; en: string }> = {
  sunny: { bn: '☀️ রৌদ্রোজ্জ্বল দিন (স্বাভাবিক)', en: '☀️ Sunny Day (Normal Economy)' },
  rain: { bn: '🌧️ বৃষ্টি ও মন্দা (খরচ বেশি)', en: '🌧️ Recession & Rain (Higher Costs)' },
  storm: { bn: '⛈️ কঠিন বিপদ! (আয় অর্ধেক)', en: '⛈️ Major Crisis! (Income 50%)' },
};

export const AMAR_SKY: Record<AmarWeather, string> = {
  storm: '#475569',
  rain: '#64748b',
  sunny: '#7dd3fc',
};

// ---------------------------------------------------------------------------
// XP — exact from the code. Returns the new state; level-up log entries
// are appended to the state's log.
// ---------------------------------------------------------------------------

function appendLog(state: AmarState, entry: AmarLogEntry): AmarState {
  return { ...state, log: [entry, ...state.log] };
}

export function gainXP(state: AmarState, amount: number): AmarState {
  let next: AmarState = { ...state, xp: state.xp + amount };
  while (next.xp >= requiredXP(next.level) && next.level < AMAR_MAX_LEVEL) {
    const req = requiredXP(next.level);
    next = { ...next, xp: next.xp - req, level: next.level + 1 };
    next = { ...next, day: next.day + Math.floor(next.level / 3) + 1 };
    const lvl = next.level;
    next = appendLog(next, {
      bn: `🎉 অভিনন্দন! আপনি লেভেল ${toBnDigits(lvl)}-এ উন্নীত হয়েছেন!`,
      en: `🎉 Congratulations! You have advanced to level ${lvl}!`,
      kind: 'good',
    });
  }
  return next;
}

// ---------------------------------------------------------------------------
// Actions — exact from the code (guards included: an action that cannot
// be afforded returns the state unchanged).
// ---------------------------------------------------------------------------

export function workClick(state: AmarState): AmarState {
  const earned = clickEarn(state);
  let next: AmarState = { ...state, money: state.money + earned };
  next = gainXP(next, 5 + Math.floor(state.level * 0.5));
  return next;
}

export function buyBusiness(state: AmarState, idx: number): AmarState {
  const def = AMAR_BUSINESSES[idx];
  if (!def) return state;
  if (state.level < def.reqLvl) return state;
  const cost = buyCost(def, state.counts[idx] ?? 0);
  if (state.money < cost) return state;
  const counts = [...state.counts];
  counts[idx] = (counts[idx] ?? 0) + 1;
  let next: AmarState = { ...state, money: state.money - cost, counts };
  next = gainXP(next, 15 * (idx + 1));
  next = appendLog(next, {
    bn: `💼 নতুন "${def.nameBn}" চালু করেছেন!`,
    en: `💼 You have started a new "${def.nameEn}"!`,
    kind: 'good',
  });
  return next;
}

export function careParents(state: AmarState): AmarState {
  if (state.money < 300) return state;
  let next: AmarState = {
    ...state,
    money: state.money - 300,
    parentsCared: state.parentsCared + 1,
    happiness: Math.min(100, state.happiness + 10),
    reputation: state.reputation + 5,
  };
  next = gainXP(next, 20);
  next = appendLog(next, {
    bn: '❤️ মা-বাবার সেবা করেছেন, তারা প্রাণভরে দোয়া দিয়েছেন।',
    en: '❤️ You served your parents; they blessed you wholeheartedly.',
    kind: 'good',
  });
  return next;
}

export function marry(state: AmarState): AmarState {
  if (state.married || state.level < 10 || state.money < 10000) return state;
  let next: AmarState = {
    ...state,
    money: state.money - 10000,
    married: true,
    happiness: 100,
    reputation: state.reputation + 25,
  };
  next = gainXP(next, 150);
  next = appendLog(next, {
    bn: '💍 আলহামদুলিল্লাহ! নতুন জীবনসঙ্গীর সাথে সংসার শুরু হলো।',
    en: '💍 Alhamdulillah! A household has begun with a new life partner.',
    kind: 'good',
  });
  return next;
}

export function raiseChild(state: AmarState): AmarState {
  if (!state.married || state.money < 15000) return state;
  let next: AmarState = {
    ...state,
    money: state.money - 15000,
    children: state.children + 1,
    happiness: Math.min(100, state.happiness + 15),
    // SOURCE QUIRK (replicated as written): the card text says +10
    // সম্মান, but the action gives reputation += 15.
    reputation: state.reputation + 15,
  };
  next = gainXP(next, 200);
  next = appendLog(next, {
    bn: '👶 ঘরে নতুন অতিথির আগমন ও পড়াশোনার দায়িত্ব নিলেন!',
    en: "👶 A new guest has arrived at home and you have taken on the responsibility of their education!",
    kind: 'good',
  });
  return next;
}

export function buyHome(state: AmarState, idx: number): AmarState {
  const home = AMAR_HOMES[idx];
  if (!home || idx === 0) return state;
  if (state.money < home.cost || state.homeLevel >= idx) return state;
  let next: AmarState = {
    ...state,
    money: state.money - home.cost,
    homeLevel: idx,
    happiness: Math.min(100, state.happiness + home.happyBonus),
  };
  next = gainXP(next, 100 * idx);
  next = appendLog(next, {
    bn: `🏡 স্বপ্নের "${home.nameBn}" কিনে পরিবার নিয়ে উঠলেন!`,
    en: `🏡 You bought your dream "${home.nameEn}" and moved in with your family!`,
    kind: 'good',
  });
  return next;
}

export function payDebt(state: AmarState): AmarState {
  if (state.debt <= 0 || state.money < state.debt) return state;
  let next: AmarState = {
    ...state,
    money: state.money - state.debt,
    debt: 0,
    happiness: Math.min(100, state.happiness + 10),
  };
  next = appendLog(next, {
    bn: '✅ সব ঋণ পরিশোধ করে মানসিকভাবে হালকা হলেন!',
    en: '✅ You repaid all debts and feel mentally lighter!',
    kind: 'good',
  });
  return next;
}

export function donate(state: AmarState, amount: number, rep: number, msgBn: string, msgEn: string): AmarState {
  if (state.money < amount) return state;
  let next: AmarState = {
    ...state,
    money: state.money - amount,
    reputation: state.reputation + rep,
  };
  next = gainXP(next, amount / 50);
  next = appendLog(next, {
    bn: `🇧🇩 সমাজসেবা: আপনি ${msgBn}! (+${toBnDigits(rep)} সম্মান)`,
    en: `🇧🇩 Social service: you ${msgEn}! (+${rep} respect)`,
    kind: 'good',
  });
  return next;
}

// ---------------------------------------------------------------------------
// 1-second tick — exact from the code.
// ---------------------------------------------------------------------------

export function tick(state: AmarState, rng: () => number = Math.random): AmarState {
  const rate = incomePerSec(state);
  let next: AmarState = { ...state };
  if (rate > 0) {
    next = { ...next, money: next.money + rate };
    next = gainXP(next, 1 + Math.floor(state.level * 0.2));
  }
  if (next.debt > 0 && rng() < 0.1) {
    next = { ...next, debt: Math.floor(next.debt * 1.01) };
  }
  return next;
}

// ---------------------------------------------------------------------------
// Life events — EXACT, the full lifeEvents array (4 events).
// ---------------------------------------------------------------------------

export type AmarEventType = 'bad' | 'good';

export interface AmarEventDef {
  id: string;
  type: AmarEventType;
  icon: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  minLvl: number;
  /** Milliseconds until the weather returns to sunny (bad weather events only). */
  weatherMs?: number;
}

export const AMAR_EVENTS: readonly AmarEventDef[] = [
  {
    id: 'father-ill',
    type: 'bad',
    icon: '🏥',
    titleBn: 'বাবার হঠাৎ অসুস্থতা!',
    titleEn: "Dad's Medical Emergency",
    descBn: 'বাবার বুকে ব্যথা উঠেছে, জরুরি ভিত্তিতে হাসপাতালে নিতে হবে। চিকিৎসার জন্য ৳১,৫০০ প্রয়োজন।',
    descEn: 'Dad has chest pain, he must be taken to hospital urgently. $1,500 is needed for treatment.',
    minLvl: 3,
  },
  {
    id: 'business-loss',
    type: 'bad',
    icon: '📉',
    titleBn: 'ব্যবসায় বড় লোকসান ও প্রতারণা!',
    titleEn: 'Market Crash & Fraud',
    descBn: 'বাজারে মন্দা এবং এক কর্মচারীর প্রতারণায় আপনার জমানো টাকার ৪০% নষ্ট হয়ে গেছে!',
    descEn: 'Recession in the market and an employee’s fraud destroyed 40% of your saved money!',
    minLvl: 8,
    weatherMs: 45000,
  },
  {
    id: 'disaster',
    type: 'bad',
    icon: '🌊',
    titleBn: 'প্রাকৃতিক দুর্যোগ ও দ্রব্যমূল্য বৃদ্ধি!',
    titleEn: 'Severe Storm & Inflation',
    descBn: 'টানা বৃষ্টি ও বন্যায় দোকানে কাস্টমার কমে গেছে এবং সংসারের খরচ বেড়ে গেছে।',
    descEn: 'Continuous rain and flooding have reduced customers in the shop and increased household expenses.',
    minLvl: 5,
    weatherMs: 35000,
  },
  {
    id: 'honesty',
    type: 'good',
    icon: '🤝',
    titleBn: 'সততার পুরস্কার!',
    titleEn: 'Act of Honesty',
    descBn: 'আপনি এক কাস্টমারের হারানো ব্যাগ ফিরিয়ে দিয়েছেন। এলাকার মানুষ আপনাকে নিয়ে গর্ব করছে!',
    descEn: 'You returned a customer’s lost bag. People in the area are proud of you!',
    minLvl: 2,
  },
];

export function pickRandomEvent(state: AmarState, rng: () => number = Math.random): AmarEventDef | null {
  if (state.crisisActive || state.level < 2) return null;
  const eligible = AMAR_EVENTS.filter((e) => state.level >= e.minLvl);
  if (eligible.length === 0) return null;
  return eligible[Math.floor(rng() * eligible.length)];
}

/** The event's action — exact from the code. Returns the new state. */
export function applyEvent(state: AmarState, event: AmarEventDef): AmarState {
  let next: AmarState = { ...state };
  if (event.id === 'father-ill') {
    if (next.money >= 1500) {
      next = {
        ...next,
        money: next.money - 1500,
        happiness: Math.min(100, next.happiness + 10),
      };
      next = appendLog(next, {
        bn: '🏥 বাবার চিকিৎসা করানো হয়েছে। বাবা সুস্থ আছেন (+১০% সুখ)।',
        en: '🏥 Dad’s treatment is done. Dad is well (+10% happiness).',
        kind: 'good',
      });
    } else {
      next = {
        ...next,
        debt: next.debt + 1500,
        happiness: Math.max(10, next.happiness - 15),
      };
      next = appendLog(next, {
        bn: '💔 হাতে টাকা না থাকায় ৳১,৫০০ ঋণ করে বাবার চিকিৎসা করতে হলো!',
        en: '💔 With no money in hand, I had to borrow $1,500 for Dad’s treatment!',
        kind: 'bad',
      });
    }
  } else if (event.id === 'business-loss') {
    const loss = Math.floor(next.money * 0.4);
    next = {
      ...next,
      money: next.money - loss,
      happiness: Math.max(10, next.happiness - 20),
      weather: 'storm',
    };
    next = appendLog(next, {
      bn: `📉 ব্যবসায় ধস! ৳${formatNum(loss, 'bn')} লোকসান হয়েছে। হাল ছাড়বেন না, আবার ঘুরে দাঁড়ান!`,
      en: `📉 Business collapse! Lost $${formatNum(loss, 'en')}. Don’t give up, stand up again!`,
      kind: 'bad',
    });
  } else if (event.id === 'disaster') {
    const cost = Math.min(next.money, 500 * next.level);
    next = { ...next, money: next.money - cost, weather: 'rain' };
    next = appendLog(next, {
      bn: `🌧️ দুর্যোগের কারণে সংসার চালাতে ৳${formatNum(cost, 'bn')} খরচ হয়ে গেল।`,
      en: `🌧️ Because of the disaster, $${formatNum(cost, 'en')} was spent running the household.`,
      kind: 'bad',
    });
  } else if (event.id === 'honesty') {
    next = {
      ...next,
      reputation: next.reputation + 15,
      happiness: Math.min(100, next.happiness + 10),
    };
    next = appendLog(next, {
      bn: '⭐ আপনার সততায় সমাজে সম্মান বেড়েছে (+১৫ সম্মান)।',
      en: '⭐ Because of your honesty, respect in society has increased (+15 respect).',
      kind: 'good',
    });
  }
  return next;
}

// ---------------------------------------------------------------------------
// Persistence — exact from the code (loadGame / saveGame).
// ---------------------------------------------------------------------------

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

export function loadAmarGame(lang: AmarLang = 'bn', now: number = Date.now()): AmarState {
  const fresh = newAmarState(now);
  try {
    if (typeof window === 'undefined') return fresh;
    const raw = window.localStorage.getItem(storageKey(lang));
    if (!raw) return fresh;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fresh;
    let state: AmarState = { ...fresh, ...parsed } as AmarState;
    // The code's diary log is DOM-only — it is NOT in the saved state,
    // so on reload the diary resets to the initial entry (the offline
    // entry below is appended after it, exactly as loadGame does).
    state = { ...state, log: fresh.log };
    // Counts: the code's state carries businesses[] with a count each;
    // accept that shape too (an old hand-written save), else zeros.
    const parsedCounts = parsed.counts;
    const parsedBusinesses = parsed.businesses;
    if (Array.isArray(parsedCounts)) {
      state = { ...state, counts: AMAR_BUSINESSES.map((_, i) => Number(parsedCounts[i]) || 0) };
    } else if (Array.isArray(parsedBusinesses)) {
      state = {
        ...state,
        counts: AMAR_BUSINESSES.map((_, i) => {
          const b = parsedBusinesses[i];
          return isRecord(b) ? Number(b.count) || 0 : 0;
        }),
      };
    } else {
      state = { ...state, counts: AMAR_BUSINESSES.map(() => 0) };
    }
    // Offline income — exact from the code: 50% of the live rate,
    // capped at 24h, only when away more than 10 seconds.
    const lastSave = typeof parsed.lastSave === 'number' ? parsed.lastSave : now;
    const offlineSec = Math.floor((now - lastSave) / 1000);
    if (offlineSec > 10) {
      const rate = incomePerSec(state);
      const earned = Math.floor(rate * Math.min(offlineSec, 86400) * 0.5);
      if (earned > 0) {
        state = { ...state, money: state.money + earned };
        state = appendLog(state, {
          bn: `⏳ আপনি অফলাইনে থাকাকালীন আপনার ব্যবসা থেকে ৳${formatNum(earned, 'bn')} আয় হয়েছে!`,
          en: `⏳ While you were offline, your business earned $${formatNum(earned, 'en')}!`,
          kind: 'good',
        });
      }
    }
    return { ...state, lastSave: now };
  } catch {
    return fresh;
  }
}

export function saveAmarGame(state: AmarState, lang: AmarLang = 'bn', now: number = Date.now()): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey(lang), JSON.stringify({ ...state, lastSave: now }));
  } catch {
    // Storage full / private mode — the game still works, the save
    // just is not kept. Never crash the game over storage.
  }
}

// ---------------------------------------------------------------------------
// Share — exact from the code.
// ---------------------------------------------------------------------------

export function shareText(state: AmarState, lang: AmarLang): string {
  const home = AMAR_HOMES[state.homeLevel] ?? AMAR_HOMES[0];
  if (lang === 'bn') {
    return `🌱 আমি Eduvelto-র "আমার জীবন" গেমে লেভেল ${toBnDigits(state.level)}-এ পৌঁছেছি!\n💰 সম্পদ: ৳${formatNum(state.money, 'bn')}\n🏡 বাড়ি: ${home.nameBn}\n⭐ সম্মান: ${toBnDigits(state.reputation)}\nতুমিও শূন্য থেকে জীবন শুরু করো: https://eduvelto.com`;
  }
  return `🌱 I reached level ${state.level} in Eduvelto's "My Life" game!\n💰 Wealth: $${formatNum(state.money, 'en')}\n🏡 Home: ${home.nameEn}\n⭐ Respect: ${state.reputation}\nStart your life from zero too: https://eduvelto.com`;
}

export const SHARE_COPIED_ALERT: Record<AmarLang, string> = {
  bn: 'আপনার জীবনের গল্প কপি হয়েছে! এখন ফেসবুক বা হোয়াটসঅ্যাপে পেস্ট করে বন্ধুদের চ্যালেঞ্জ দিন।',
  en: 'Your life story has been copied! Now paste it on Facebook or WhatsApp and challenge your friends.',
};
