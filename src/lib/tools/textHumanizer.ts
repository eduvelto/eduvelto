// Eduvelto — AI Text Humanizer logic (2 Dec 2026).
//
// BINDING POSITIONING: this is a WRITING-STYLE IMPROVER only — it makes
// an AI draft read naturally by fixing robotic phrasing and reporting
// sentence-length variation. It is NEVER a "bypass Turnitin / GPTZero"
// tool: it claims no bypass rate and no "undetectable" result, because
// no humanizer can guarantee detector passes, and detector-evasion for
// students is an academic-integrity problem. The UI must carry this
// honest framing visibly. The "score" here is a READABILITY estimate
// (from sentence length), NOT a detector score.
//
// Deterministic, client-side only: a fixed cliche map (English +
// Bangla) applied as plain word-boundary replacements, plus readability
// stats, a repetition finder, and a before/after diff. No network, no
// storage, no AI call.

export interface ClicheReplacement {
  /** Robotic phrase to replace (matched case-insensitively, whole words only). */
  from: string;
  /** Natural replacement. */
  to: string;
}

/** Over-used AI-draft phrases in English, with natural replacements. */
export const CLICHE_MAP_EN: ClicheReplacement[] = [
  { from: 'it is important to note that', to: 'remember that' },
  { from: "it's important to note that", to: 'remember that' },
  { from: 'in today’s fast-paced world', to: 'today' },
  { from: "in today's fast-paced world", to: 'today' },
  { from: 'it is worth noting that', to: 'note that' },
  { from: 'it is important to note', to: 'remember' },
  { from: "it's important to note", to: 'remember' },
  { from: 'a testament to', to: 'proof of' },
  { from: 'a wide range of', to: 'many' },
  { from: 'in conclusion', to: 'to finish' },
  { from: 'furthermore', to: 'also' },
  { from: 'in addition', to: 'also' },
  { from: 'consequently', to: 'so' },
  { from: 'nevertheless', to: 'still' },
  { from: 'moreover', to: 'also' },
  { from: 'in order to', to: 'to' },
  { from: 'delve into', to: 'look into' },
  { from: 'utilize', to: 'use' },
  { from: 'leverage', to: 'use' },
  { from: 'tapestry', to: 'mix' },
  { from: 'delve', to: 'explore' },
];

/** Robotic / overly formal Bangla phrases, with natural replacements. */
export const CLICHE_MAP_BN: ClicheReplacement[] = [
  { from: 'উপসংহারে বলা যায়', to: 'সব মিলিয়ে' },
  { from: 'এটি উল্লেখ করা প্রয়োজন', to: 'মনে রাখা দরকার' },
  { from: 'আজকের দ্রুত পরিবর্তনশীল বিশ্বে', to: 'আজকাল' },
  { from: 'অধিকন্তু', to: 'তাছাড়া' },
  { from: 'উপরন্তু', to: 'এছাড়া' },
  { from: 'পরিশেষে', to: 'শেষে' },
  { from: 'সারসংক্ষেপে', to: 'সংক্ষেপে' },
  { from: 'অতএব', to: 'তাই' },
];

/** A sentence longer than this many words counts as "long". */
export const LONG_SENTENCE_WORDS = 25;

/** Longest input accepted (characters) — keeps the tool instant. */
export const MAX_INPUT_LENGTH = 10000;

export type SentenceVariation = 'single' | 'uniform' | 'varied';

export interface ReadabilityStats {
  wordCount: number;
  sentenceCount: number;
  /** Words per sentence, rounded to 1 decimal. */
  averageSentenceLength: number;
  /** Share (0-1) of sentences longer than LONG_SENTENCE_WORDS words. */
  longSentenceShare: number;
  /**
   * Readability estimate, 0-100 (higher = easier to read).
   * From average sentence length + long-sentence share only.
   * NOT a detector score, NOT a quality grade.
   */
  readabilityScore: number;
  /** How varied the sentence lengths are: one sentence / all alike / mixed. */
  variation: SentenceVariation;
}

export interface ChangeRecord {
  from: string;
  to: string;
  /** How many times this replacement was applied. */
  count: number;
}

export interface RepeatedWord {
  word: string;
  count: number;
}

export interface RepeatedPhrase {
  phrase: string;
  count: number;
}

export interface HumanizeResult {
  original: string;
  rewritten: string;
  /** Exactly which phrases changed, in application order. Empty when nothing changed. */
  changes: ChangeRecord[];
  statsBefore: ReadabilityStats;
  statsAfter: ReadabilityStats;
  /** Most repeated content words (stopwords excluded), most frequent first. */
  repeatedWords: RepeatedWord[];
  /** Most repeated 3-word phrases (count >= 2), most frequent first. */
  repeatedPhrases: RepeatedPhrase[];
}

const STOPWORDS_EN = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'for', 'with',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am', 'it', 'its', 'this',
  'that', 'these', 'those', 'as', 'at', 'by', 'from', 'i', 'you', 'he', 'she',
  'we', 'they', 'not', 'no', 'so', 'if', 'then', 'than', 'when', 'while',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could',
  'should', 'my', 'your', 'his', 'her', 'our', 'their', 'me', 'him', 'us',
  'them', 'who', 'what', 'which', 'there', 'here', 'all', 'any', 'some',
  'more', 'most', 'other', 'into', 'over', 'after', 'before', 'about',
  'between', 'through', 'during', 'under', 'again', 'once', 'very', 'just',
  'also', 'only', 'own', 'same', 'such', 'each', 'few', 'nor', 'too', 'out',
  'up', 'down', 'off', 'per', 'via', 'yet',
]);

const STOPWORDS_BN = new Set([
  'আমি', 'তুমি', 'আপনি', 'সে', 'তারা', 'আমরা', 'এই', 'সেই', 'যা', 'যে', 'কি',
  'কী', 'এবং', 'আর', 'বা', 'কিন্তু', 'যদি', 'তবে', 'তাই', 'হয়', 'হবে',
  'ছিল', 'আছে', 'নেই', 'না', 'থেকে', 'দিয়ে', 'করে', 'করা', 'জন্য', 'মধ্যে',
  'পরে', 'আগে', 'সব', 'অনেক', 'খুব', 'একটি', 'একটা', 'তার', 'তাদের',
  'আমার', 'তোমার', 'আপনার', 'এর', 'ও', 'এ', 'যেমন', 'যাতে', 'কারণ',
  'যখন', 'তখন', 'এখন', 'সেখানে', 'এখানে', 'হতে', 'হয়ে', 'করতে', 'করেন',
  'করি', 'হলো', 'হচ্ছে', 'যায়', 'আসে', 'দেয়', 'নিয়ে', 'পর্যন্ত', 'সহ',
  'ছাড়া', 'প্রতি', 'মতো', 'মত',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validateInput(input: string): string {
  if (typeof input !== 'string' || input.trim() === '') {
    throw new Error('text must not be empty');
  }
  if (input.length > MAX_INPUT_LENGTH) {
    throw new Error(`text must be ${MAX_INPUT_LENGTH} characters or fewer`);
  }
  return input;
}

/** Split text into words: lowercased letter-only tokens, punctuation stripped. */
export function tokenizeWords(text: string): string[] {
  return text
    .split(/\s+/)
    .map((token) => token.replace(/[^\p{L}\p{M}]/gu, '').toLowerCase())
    .filter((word) => word.length > 0);
}

/** Split text into sentences on . ! ? … and the Bangla danda । (and newlines). */
function splitSentences(text: string): string[] {
  return text
    .split(/[.!?…।\n]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function variationOf(lengths: number[]): SentenceVariation {
  if (lengths.length <= 1) return 'single';
  const mean = lengths.reduce((sum, n) => sum + n, 0) / lengths.length;
  const variance =
    lengths.reduce((sum, n) => sum + (n - mean) * (n - mean), 0) / lengths.length;
  // Sentences within ~3 words of each other read as one flat rhythm.
  return Math.sqrt(variance) < 3 ? 'uniform' : 'varied';
}

/**
 * Readability stats for a text. Hand-checkable maths:
 *   averageSentenceLength = words / sentences (1 decimal)
 *   longSentenceShare     = sentences over 25 words / sentences
 *   readabilityScore      = clamp(0-100, round(105 - 2.5 x avg - 25 x longShare))
 * A 12-word average with no long sentences scores 105 - 30 = 75.
 */
export function analyzeReadability(text: string): ReadabilityStats {
  validateInput(text);
  const sentences = splitSentences(text);
  const lengths = sentences.map((sentence) => tokenizeWords(sentence).length);
  const wordCount = lengths.reduce((sum, n) => sum + n, 0);
  const sentenceCount = sentences.length;
  const averageSentenceLength =
    sentenceCount === 0 ? 0 : Math.round((wordCount / sentenceCount) * 10) / 10;
  const longCount = lengths.filter((n) => n > LONG_SENTENCE_WORDS).length;
  const longSentenceShare = sentenceCount === 0 ? 0 : longCount / sentenceCount;
  const raw = 105 - 2.5 * (sentenceCount === 0 ? 0 : wordCount / sentenceCount) - 25 * longSentenceShare;
  return {
    wordCount,
    sentenceCount,
    averageSentenceLength,
    longSentenceShare,
    readabilityScore: Math.max(0, Math.min(100, Math.round(raw))),
    variation: variationOf(lengths),
  };
}

/**
 * Most repeated content words (top 5) and 3-word phrases (top 3) in the
 * user's own text. Stopwords are excluded from words; a phrase counts
 * unless every word in it is a stopword. Ties break by first appearance.
 */
export function findRepetitions(text: string): {
  words: RepeatedWord[];
  phrases: RepeatedPhrase[];
} {
  validateInput(text);
  const words = tokenizeWords(text);

  const wordCounts = new Map<string, { count: number; first: number }>();
  words.forEach((word, index) => {
    if (word.length < 2 || STOPWORDS_EN.has(word) || STOPWORDS_BN.has(word)) return;
    const seen = wordCounts.get(word);
    if (seen) seen.count += 1;
    else wordCounts.set(word, { count: 1, first: index });
  });
  const repeatedWords = [...wordCounts.entries()]
    .filter(([, info]) => info.count >= 2)
    .sort((a, b) => b[1].count - a[1].count || a[1].first - b[1].first)
    .slice(0, 5)
    .map(([word, info]) => ({ word, count: info.count }));

  const phraseCounts = new Map<string, { count: number; first: number }>();
  for (let i = 0; i + 2 < words.length; i += 1) {
    const triple = words.slice(i, i + 3);
    if (triple.every((w) => STOPWORDS_EN.has(w) || STOPWORDS_BN.has(w))) continue;
    const phrase = triple.join(' ');
    const seen = phraseCounts.get(phrase);
    if (seen) seen.count += 1;
    else phraseCounts.set(phrase, { count: 1, first: i });
  }
  const repeatedPhrases = [...phraseCounts.entries()]
    .filter(([, info]) => info.count >= 2)
    .sort((a, b) => b[1].count - a[1].count || a[1].first - b[1].first)
    .slice(0, 3)
    .map(([phrase, info]) => ({ phrase, count: info.count }));

  return { words: repeatedWords, phrases: repeatedPhrases };
}

/**
 * Apply the cliche maps as plain replacements. Longer phrases go first
 * ("delve into" before "delve") so a short entry cannot eat part of a
 * longer one. Case: a capitalised match keeps its capital
 * ("Furthermore" -> "Also"). Returns the rewritten text + the diff.
 */
export function applyReplacements(text: string): { rewritten: string; changes: ChangeRecord[] } {
  const entries = [...CLICHE_MAP_EN, ...CLICHE_MAP_BN].sort(
    (a, b) => b.from.length - a.from.length,
  );
  let rewritten = text;
  const changes: ChangeRecord[] = [];
  for (const entry of entries) {
    const pattern = new RegExp(
      `(?<![\\p{L}\\p{M}])${escapeRegExp(entry.from)}(?![\\p{L}\\p{M}])`,
      'giu',
    );
    let count = 0;
    rewritten = rewritten.replace(pattern, (match) => {
      count += 1;
      const first = match[0];
      if (first !== undefined && first !== first.toLowerCase()) {
        return entry.to[0].toUpperCase() + entry.to.slice(1);
      }
      return entry.to;
    });
    if (count > 0) {
      changes.push({ from: entry.from, to: entry.to, count });
    }
  }
  return { rewritten, changes };
}

/** Full humanize pass: rewrite + stats before/after + repetitions. */
export function humanizeText(input: string): HumanizeResult {
  const original = validateInput(input);
  const { rewritten, changes } = applyReplacements(original);
  const { words, phrases } = findRepetitions(original);
  return {
    original,
    rewritten,
    changes,
    statsBefore: analyzeReadability(original),
    statsAfter: analyzeReadability(rewritten),
    repeatedWords: words,
    repeatedPhrases: phrases,
  };
}
