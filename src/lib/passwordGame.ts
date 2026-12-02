// The Password Game — design blueprint (first AI Mode thread,
// turn 8): one big textbox; 15–20 conditions step by step (the
// next unlocks only when the previous is met); red box → green
// when met; victory screen. Regex checks.
//
// 18 rules, in the order they unlock. Every rule is checked
// against the password as typed; a rule only counts once all
// earlier rules are met (sequential unlock — the page hides later
// rules as 🔒). The set is winnable: the test builds a winning
// password for the current month (see passwordGame.test.ts) — the
// digit rules (sum 25, prime, exactly 4 digits) are satisfied by
// the digits 2-6-8-9, and the length rule by padding with 'z' to
// the next prime length.

export const PASSWORD_RULE_COUNT = 18;

/** The 64 districts of Bangladesh, English names (official spellings). */
export const BD_DISTRICTS: readonly string[] = [
  'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura',
  'Brahmanbaria', 'Chandpur', 'Chittagong', 'Chuadanga', 'Cumilla',
  "Cox's Bazar", 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha',
  'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokati',
  'Jhenaidah', 'Joypurhat', 'Khagrachhari', 'Khulna', 'Kishoreganj',
  'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur',
  'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj',
  'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi',
  'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh',
  'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati', 'Rangpur',
  'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet',
  'Tangail', 'Thakurgaon',
];

/** Common alternate spellings, accepted alongside the official ones. */
export const BD_DISTRICT_ALIASES: readonly string[] = [
  'Bogra', 'Barisal', 'Jessore', 'Comilla', 'Chattogram',
];

const ALL_DISTRICTS: readonly string[] = [...BD_DISTRICTS, ...BD_DISTRICT_ALIASES];

/** Lowercase letters only — so "Cox's Bazar" matches "cox's bazar". */
function normaliseLetters(s: string): string {
  return s.toLowerCase().replace(/[^a-z]/g, '');
}

const CHESS_PIECES = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'] as const;
const FRUITS = ['apple', 'banana', 'mango', 'orange', 'grape'] as const;
const ANIMALS = ['cat', 'dog', 'lion', 'tiger', 'elephant', 'bird', 'fish'] as const;
const COLOURS = ['red', 'blue', 'green', 'yellow', 'black', 'white'] as const;

/** True for 2, 3, 5, 7, 11, 13, … — used by the digit + length rules. */
export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

export function passwordDigits(pw: string): string {
  return pw.replace(/[^0-9]/g, '');
}

export function passwordDigitSum(pw: string): number {
  return passwordDigits(pw)
    .split('')
    .reduce((sum, d) => sum + Number(d), 0);
}

export function passwordHasDistrict(pw: string): boolean {
  const norm = normaliseLetters(pw);
  if (norm.length === 0) return false;
  return ALL_DISTRICTS.some((d) => norm.includes(normaliseLetters(d)));
}

export interface PasswordRuleContext {
  /** Full English month name, e.g. "December" (from the player's date). */
  monthEn: string;
}

export interface PasswordRule {
  id: string;
  labelBn: string;
  labelEn: string;
  test: (pw: string, ctx: PasswordRuleContext) => boolean;
}

function wordListRule(
  id: string,
  labelBn: string,
  labelEn: string,
  words: readonly string[],
): PasswordRule {
  return {
    id,
    labelBn,
    labelEn,
    test: (pw) => {
      const lower = pw.toLowerCase();
      return words.some((w) => lower.includes(w));
    },
  };
}

/** The 18 rules in unlock order. */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: 'length-5',
    labelBn: 'পাসওয়ার্ড কমপক্ষে ৫ অক্ষরের হতে হবে',
    labelEn: 'At least 5 characters',
    test: (pw) => pw.length >= 5,
  },
  {
    id: 'has-number',
    labelBn: 'একটি সংখ্যা থাকতে হবে',
    labelEn: 'Contains a number',
    test: (pw) => /\d/.test(pw),
  },
  {
    id: 'digit-sum-25',
    labelBn: 'সব সংখ্যার যোগফল ২৫ হতে হবে',
    labelEn: 'All digits add up to 25',
    test: (pw) => passwordDigitSum(pw) === 25,
  },
  {
    id: 'district',
    labelBn: 'বাংলাদেশের একটি জেলার নাম থাকতে হবে',
    labelEn: 'Contains a Bangladesh district name',
    test: (pw) => passwordHasDistrict(pw),
  },
  {
    id: 'roman',
    labelBn: 'একটি রোমান সংখ্যার অক্ষর থাকতে হবে (V, X, L, C, D, M)',
    labelEn: 'Contains a Roman numeral letter (V, X, L, C, D, M)',
    test: (pw) => /[VXLCDM]/.test(pw),
  },
  {
    id: 'special',
    labelBn: 'একটি বিশেষ চিহ্ন থাকতে হবে (!@#$%^&*)',
    labelEn: 'Contains a special character (!@#$%^&*)',
    test: (pw) => /[!@#$%^&*]/.test(pw),
  },
  {
    id: 'uppercase',
    labelBn: 'একটি বড় হাতের অক্ষর থাকতে হবে',
    labelEn: 'Contains an uppercase letter',
    test: (pw) => /[A-Z]/.test(pw),
  },
  {
    id: 'lowercase',
    labelBn: 'একটি ছোট হাতের অক্ষর থাকতে হবে',
    labelEn: 'Contains a lowercase letter',
    test: (pw) => /[a-z]/.test(pw),
  },
  {
    id: 'month',
    labelBn: 'চলতি মাসের ইংরেজি নাম থাকতে হবে',
    labelEn: 'Contains the current month name (English)',
    test: (pw, ctx) => pw.toLowerCase().includes(ctx.monthEn.toLowerCase()),
  },
  wordListRule(
    'chess',
    'একটি দাবার ঘুঁটির নাম থাকতে হবে (king, queen, rook, bishop, knight, pawn)',
    'Contains a chess piece name (king, queen, rook, bishop, knight, pawn)',
    CHESS_PIECES,
  ),
  wordListRule(
    'fruit',
    'একটি ফলের নাম থাকতে হবে (apple, banana, mango, orange, grape)',
    'Contains a fruit name (apple, banana, mango, orange, grape)',
    FRUITS,
  ),
  {
    id: 'digits-prime',
    labelBn: 'সব সংখ্যা একসাথে মিলে একটি মৌলিক সংখ্যা হতে হবে',
    labelEn: 'All digits together form a prime number',
    test: (pw) => {
      const digits = passwordDigits(pw);
      return digits.length > 0 && isPrime(parseInt(digits, 10));
    },
  },
  wordListRule(
    'animal',
    'একটি প্রাণীর নাম থাকতে হবে (cat, dog, lion, tiger, elephant, bird, fish)',
    'Contains an animal name (cat, dog, lion, tiger, elephant, bird, fish)',
    ANIMALS,
  ),
  wordListRule(
    'colour',
    'একটি রঙের নাম থাকতে হবে (red, blue, green, yellow, black, white)',
    'Contains a colour name (red, blue, green, yellow, black, white)',
    COLOURS,
  ),
  {
    id: 'bangla',
    labelBn: '"bangla" শব্দটি থাকতে হবে',
    labelEn: 'Contains the word "bangla"',
    test: (pw) => pw.toLowerCase().includes('bangla'),
  },
  {
    id: 'length-prime',
    labelBn: 'পাসওয়ার্ডের দৈর্ঘ্য মৌলিক সংখ্যা হতে হবে',
    labelEn: 'Password length is a prime number',
    test: (pw) => isPrime(pw.length),
  },
  {
    id: 'four-digits',
    labelBn: 'ঠিক ৪টি সংখ্যা থাকতে হবে',
    labelEn: 'Contains exactly 4 digits',
    test: (pw) => passwordDigits(pw).length === 4,
  },
  {
    id: 'book',
    labelBn: '"book" শব্দটি থাকতে হবে',
    labelEn: 'Contains the word "book"',
    test: (pw) => pw.toLowerCase().includes('book'),
  },
];

/**
 * Evaluate the password. `met[i]` is the raw result of rule i;
 * `unlocked` is how many leading rules are met in a row (the
 * sequential-unlock count) — the next rule is the one to satisfy.
 * `won` is true when all 18 are met.
 */
export function checkPassword(
  pw: string,
  ctx: PasswordRuleContext,
): { met: boolean[]; unlocked: number; won: boolean } {
  const met = PASSWORD_RULES.map((r) => r.test(pw, ctx));
  let unlocked = 0;
  while (unlocked < met.length && met[unlocked]) unlocked += 1;
  return { met, unlocked, won: unlocked === met.length };
}

/** English month name for a date (used by rule 9). */
export function currentMonthEn(date: Date = new Date()): string {
  return date.toLocaleString('en-US', { month: 'long' });
}

export const PASSWORD_BEST_KEY = 'eduvelto_password_best';

export interface PasswordBest {
  /** Most rules ever completed (0–18). */
  maxRules: number;
  /** Fastest win, ms (0 = never won). */
  bestTimeMs: number;
}

export function emptyPasswordBest(): PasswordBest {
  return { maxRules: 0, bestTimeMs: 0 };
}

export function loadPasswordBest(): PasswordBest {
  try {
    if (typeof window === 'undefined') return emptyPasswordBest();
    const raw = window.localStorage.getItem(PASSWORD_BEST_KEY);
    if (!raw) return emptyPasswordBest();
    const parsed = JSON.parse(raw) as Partial<PasswordBest>;
    return {
      maxRules: typeof parsed.maxRules === 'number' ? parsed.maxRules : 0,
      bestTimeMs: typeof parsed.bestTimeMs === 'number' ? parsed.bestTimeMs : 0,
    };
  } catch {
    return emptyPasswordBest();
  }
}

export function recordPasswordResult(best: PasswordBest, rulesMet: number, won: boolean, timeMs: number): PasswordBest {
  const next: PasswordBest = {
    maxRules: Math.max(best.maxRules, rulesMet),
    bestTimeMs: best.bestTimeMs,
  };
  if (won && timeMs > 0 && (next.bestTimeMs === 0 || timeMs < next.bestTimeMs)) {
    next.bestTimeMs = timeMs;
  }
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PASSWORD_BEST_KEY, JSON.stringify(next));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
  return next;
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — the page labels it as Eduvelto's scale).
 */
export function passwordPercentile(rulesMet: number): number {
  if (rulesMet >= 18) return 99;
  if (rulesMet >= 15) return 95;
  if (rulesMet >= 12) return 85;
  if (rulesMet >= 9) return 70;
  if (rulesMet >= 6) return 60;
  if (rulesMet >= 3) return 50;
  return 40;
}

export function passwordShareText(
  rulesMet: number,
  won: boolean,
  timeMs: number,
  lang: 'bn' | 'en',
): string {
  const secs = Math.max(1, Math.round(timeMs / 1000));
  if (lang === 'bn') {
    const time = won ? ` ⏱️ সময়: ${secs} সেকেন্ড` : '';
    return `🔐 Eduvelto পাসওয়ার্ড গেম — ১৮টি নিয়মের মধ্যে ${rulesMet}টি পূরণ করেছি!${time}\nআপনি কি সব নিয়ম মেলাতে পারবেন? খেলুন: eduvelto.com/games/password-game`;
  }
  const time = won ? ` ⏱️ Time: ${secs}s` : '';
  return `🔐 Eduvelto Password Game — I cleared ${rulesMet}/18 rules!${time}\nCan you satisfy them all? Play: eduvelto.com/games/password-game`;
}
