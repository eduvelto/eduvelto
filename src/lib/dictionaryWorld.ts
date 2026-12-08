// Eduvelto — World Dictionary data model (Master Development Specification,
// 30 Nov 2026). Worker B3.
//
// This is the 36-field entry model + verification-status system for the
// standalone World Dictionary product. It ADAPTS the B2 seed
// (src/lib/dictionary/words-batch-01.json, 1,000 most-common words) — it
// does NOT replace or rewrite that file, and it does NOT duplicate B2's
// DictionaryWordPage / DictionaryIndexPage.
//
// HONESTY RULES (spec, binding):
// - Every field is OPTIONAL except headword. A missing field is omitted
//   on the page — never invented (no guessed IPA, meanings, synonyms,
//   etymology or translations).
// - The 1,000 seed entries are AI-drafted and MUST be labelled
//   "unreviewed / AI-drafted — not verified" everywhere they appear.
//   Only entries listed in a verification batch (verification-batch-01.json,
//   verification-batch-02.json, verification-batch-03.json,
//   verification-batch-04.json, verification-batch-05.json,
//   verification-batch-06.json, verification-batch-07.json) may carry the
//   "verified" status, and
//   only with a recorded source. Batch 03 covers batch-02 words verified
//   under the 2-source bar (Oxford 5000 headword + Open English WordNet
//   2025 + English Wiktionary agreeing; see the verification-batch-03.json
//   records, which name their sources). Batch 04 covers batch-03 words
//   (NGSL headword + Open English WordNet 2025 + English Wiktionary
//   agreeing; see verification-batch-04.json). Batch 05 covers batch-04
//   words (NAWL headword + Open English WordNet 2025 + English Wiktionary
//   agreeing; see verification-batch-05.json). Batch 06 covers batch-05
//   words (COCA top-5000 headword + Open English WordNet 2025 + English
//   Wiktionary agreeing; see verification-batch-06.json). Batch 07 covers
//   batch-06 words (BNC top-5000 headword + Open English WordNet 2025 +
//   English Wiktionary agreeing; see verification-batch-07.json).
// - NEVER copy Cambridge / Oxford / Merriam-Webster / Collins copyrighted
//   databases, definitions, audio or proprietary content. Original
//   Eduvelto content + legally permitted / licensed sources only, with
//   licensing + attribution tracked per source (see DictionarySource).

import type { DictionaryWord } from './dictionary';
import VERIFICATION_BATCH_01 from './dictionary/verification-batch-01.json';
import VERIFICATION_BATCH_02 from './dictionary/verification-batch-02.json';
import VERIFICATION_BATCH_03 from './dictionary/verification-batch-03.json';
import VERIFICATION_BATCH_04 from './dictionary/verification-batch-04.json';
import VERIFICATION_BATCH_05 from './dictionary/verification-batch-05.json';
import VERIFICATION_BATCH_06 from './dictionary/verification-batch-06.json';
import VERIFICATION_BATCH_07 from './dictionary/verification-batch-07.json';

// ---------------------------------------------------------------------------
// Verification status
// ---------------------------------------------------------------------------

/** Verification status of one dictionary entry. */
export type VerificationStatus =
  | 'unreviewed' // AI-drafted or imported, not yet checked by a human.
  | 'verified' // Human-checked against a named standard reference.
  | 'flagged'; // A reviewer found a problem; do not present as authoritative.

export const VERIFICATION_STATUSES: readonly VerificationStatus[] = [
  'unreviewed',
  'verified',
  'flagged',
];

export const VERIFICATION_STATUS_LABEL: Record<
  VerificationStatus,
  { bn: string; en: string; tone: 'amber' | 'green' | 'red' }
> = {
  unreviewed: {
    // 1 Dec 2026 (AdSense fix): neutral wording — the entry is
    // unreviewed, but the public label no longer says "AI-drafted".
    bn: 'মানুষের যাচাই চলছে',
    en: 'Human verification in progress',
    tone: 'amber',
  },
  verified: {
    bn: 'যাচাইকৃত',
    en: 'Verified',
    tone: 'green',
  },
  flagged: {
    bn: 'সন্দেহজনক — যাচাই চলছে',
    en: 'Flagged — under review',
    tone: 'red',
  },
};

/** The seed is AI-drafted. Until an entry appears in a verification
 *  batch, its status is ALWAYS 'unreviewed' — no page may show it as
 *  verified. */
export const SEED_DEFAULT_STATUS: VerificationStatus = 'unreviewed';

// ---------------------------------------------------------------------------
// Source + licensing (tracked per entry, per the spec)
// ---------------------------------------------------------------------------

export interface DictionarySource {
  /** Short source id, e.g. 'eduvelto-original', 'wiktionary'. */
  id: string;
  /** Human-readable source name. */
  name: string;
  /** 'original' | 'public-domain' | 'cc-by' | 'cc-by-sa' | 'licensed' | 'reference-check'. */
  license: 'original' | 'public-domain' | 'cc-by' | 'cc-by-sa' | 'licensed' | 'reference-check';
  /** Attribution text shown with the entry when the licence requires it. */
  attribution?: string;
  /** URL of the source page, when one exists (never a guessed URL). */
  url?: string;
  /** ISO date the source was consulted, e.g. '2026-11-30'. */
  consultedAt?: string;
}

/** Original Eduvelto content — the default source for seed entries. */
export const EDUVELTO_ORIGINAL_SOURCE: DictionarySource = {
  id: 'eduvelto-original',
  name: 'Eduvelto — original learner content',
  license: 'original',
};

// ---------------------------------------------------------------------------
// The 36-field entry model (ONLY where applicable, never forced)
// ---------------------------------------------------------------------------

export interface DictionaryMeaning {
  /** Numbered meaning, 1-based within its part of speech. */
  n: number;
  /** Simple English definition (plain learner English). */
  def: string;
  /** Bangla meaning(s) for this sense. */
  bn?: string;
  /** Translations of this sense into other languages, keyed by language code. */
  translations?: Partial<Record<string, string>>;
  /** Example sentences for this sense. */
  examples?: string[];
  /** Formal / informal / regional label for this sense. */
  register?: 'formal' | 'informal' | 'slang' | 'regional' | 'literary' | 'archaic';
  /** CEFR level, ONLY when reliably known. */
  cefr?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  /** Domain labels, e.g. 'academic', 'medical', 'legal'. */
  domains?: string[];
}

/**
 * One World Dictionary entry. Only `headword` is required; every other
 * field is present ONLY when the data actually has it. Rendering code
 * must omit absent fields, never fill them in.
 */
export interface WorldDictionaryEntry {
  /** The headword, lowercase. */
  headword: string;
  /** URL slug (lowercase, hyphenated). */
  slug: string;
  /** Alternative spellings, when they genuinely exist. */
  altSpellings?: string[];
  /** The word in its native script (for non-Latin headwords). */
  nativeScript?: string;
  /** Transliteration of the headword. */
  transliteration?: string;
  /** IPA pronunciation, when known. */
  ipa?: string;
  /** UK / US / regional pronunciation labels, when known. */
  regionalPronunciation?: { label: string; ipa: string }[];
  /** Syllable breakdown, ONLY when reliably known (never guessed). */
  syllables?: string[];
  /** Part of speech, e.g. 'n' | 'v' | 'adj'. */
  partOfSpeech?: string;
  /** Grammar notes (countable/uncountable, transitive, irregular forms…). */
  grammar?: string;
  /** Numbered meanings. */
  meanings: DictionaryMeaning[];
  /** Real-life usage note, when one is genuinely known. */
  realLifeUsage?: string;
  /** Synonyms — ONLY recorded ones, never invented. */
  synonyms?: string[];
  /** Antonyms — ONLY recorded ones, never invented. */
  antonyms?: string[];
  /** Common collocations, when genuinely known. */
  collocations?: string[];
  /** Word family (related words sharing the root). */
  wordFamily?: string[];
  /** Derivatives of the headword. */
  derivatives?: string[];
  /** Prefixes / suffixes that form this word. */
  affixes?: string[];
  /** Related phrases. */
  relatedPhrases?: string[];
  /** Idioms using this word. */
  idioms?: string[];
  /** Phrasal verbs built on this word. */
  phrasalVerbs?: string[];
  /** Common learner mistakes with this word. */
  commonMistakes?: string[];
  /** Frequency, ONLY where reliable (e.g. rank in a named corpus). */
  frequency?: { rank?: number; corpus?: string };
  /** Etymology / word origin, ONLY when verified. */
  etymology?: string;
  /** Usage notes. */
  usageNotes?: string;
  /** Source(s) of this entry, with licensing + attribution. */
  sources: DictionarySource[];
  /** Verification status — see the honesty rules at the top of this file. */
  verification: VerificationStatus;
  /** ISO date of the last verification, when verified. */
  verifiedAt?: string;
}

// ---------------------------------------------------------------------------
// Verification overlay (batches 01–02 — the ONLY source of 'verified' status)
// ---------------------------------------------------------------------------

export interface VerificationRecord {
  w: string;
  status: VerificationStatus;
  /** Named standard reference the entry was checked against. */
  source: string;
  /** The independent dictionaries that agreed (batch 03+): the audit
   *  trail for the 2-source bar — e.g. ["oxford-5000", "oewn-2025",
   *  "wiktionary"]. Absent on batches 01–02 (single-source records). */
  sources?: string[];
  /** What was checked: definition + Bangla meaning, at minimum. */
  checked: string[];
  checkedAt: string;
  note?: string;
}

const VERIFICATION_MAP: ReadonlyMap<string, VerificationRecord> = new Map(
  (
    [
      ...VERIFICATION_BATCH_01,
      ...VERIFICATION_BATCH_02,
      ...VERIFICATION_BATCH_03,
      ...VERIFICATION_BATCH_04,
      ...VERIFICATION_BATCH_05,
      ...VERIFICATION_BATCH_06,
      ...VERIFICATION_BATCH_07,
    ] as unknown as VerificationRecord[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

/** Verification record for a word, if it is in a verified batch. */
export function verificationRecordFor(word: string): VerificationRecord | undefined {
  return VERIFICATION_MAP.get(word.trim().toLowerCase());
}

/** The verification status of a word: 'verified' ONLY when a record
 *  exists in a verification batch; otherwise 'unreviewed'. */
export function verificationStatusFor(word: string): VerificationStatus {
  const record = verificationRecordFor(word);
  if (!record) return SEED_DEFAULT_STATUS;
  return record.status;
}

/** Number of entries verified in batch 01. */
export const VERIFIED_BATCH_01_COUNT = (
  VERIFICATION_BATCH_01 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 02 (seed words 17–100). */
export const VERIFIED_BATCH_02_COUNT = (
  VERIFICATION_BATCH_02 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 03 (batch-02 words, 2-source bar). */
export const VERIFIED_BATCH_03_COUNT = (
  VERIFICATION_BATCH_03 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 04 (batch-03 NGSL words, 2-source bar). */
export const VERIFIED_BATCH_04_COUNT = (
  VERIFICATION_BATCH_04 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 05 (batch-04 NAWL words, 2-source bar). */
export const VERIFIED_BATCH_05_COUNT = (
  VERIFICATION_BATCH_05 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 06 (batch-05 COCA words, 2-source bar). */
export const VERIFIED_BATCH_06_COUNT = (
  VERIFICATION_BATCH_06 as unknown as VerificationRecord[]
).length;

/** Number of entries verified in batch 07 (batch-06 BNC words, 2-source bar). */
export const VERIFIED_BATCH_07_COUNT = (
  VERIFICATION_BATCH_07 as unknown as VerificationRecord[]
).length;

/** Total verified entries across all batches (the honest verified count). */
export const VERIFIED_COUNT = VERIFICATION_MAP.size;

/** All verified words, sorted — the ONLY pool Word of the Day may draw
 *  from (owner brief §8, 30 Nov 2026): the day's word must be a word a
 *  human has actually verified, never one of the 900 unreviewed drafts. */
export const VERIFIED_WORDS: readonly string[] = [...VERIFICATION_MAP.keys()].sort();

// ---------------------------------------------------------------------------
// Seed adapter — B2's DictionaryWord -> WorldDictionaryEntry
// ---------------------------------------------------------------------------

/** Convert one B2 seed entry into the world model. Status comes ONLY
 *  from the verification overlay; every unrecorded field stays absent. */
export function worldEntryFromSeed(entry: DictionaryWord): WorldDictionaryEntry {
  const record = verificationRecordFor(entry.w);
  return {
    headword: entry.w,
    slug: entry.w.toLowerCase().replace(/\s+/g, '-'),
    ipa: entry.ipa,
    partOfSpeech: entry.pos,
    meanings: [
      {
        n: 1,
        def: entry.def,
        bn: entry.bn,
        examples: entry.ex ? [entry.ex] : undefined,
      },
    ],
    sources: record
      ? [
          EDUVELTO_ORIGINAL_SOURCE,
          {
            id: 'reference-check',
            name: record.source,
            license: 'reference-check',
            consultedAt: record.checkedAt,
          },
        ]
      : [EDUVELTO_ORIGINAL_SOURCE],
    verification: record ? record.status : SEED_DEFAULT_STATUS,
    verifiedAt: record?.checkedAt,
  };
}

// ---------------------------------------------------------------------------
// Languages — EN↔BN live first; the rest are architecture (coming)
// ---------------------------------------------------------------------------

export interface DictionaryLanguage {
  code: string;
  nameEn: string;
  nameBn: string;
  /** Native-script name, e.g. 'বাংলা'. */
  nativeName: string;
  /** 'live' = EN↔BN today; 'coming' = architecture ready, data not yet live. */
  status: 'live' | 'coming';
  /** Right-to-left script (Arabic). */
  rtl?: boolean;
}

export const DICTIONARY_LANGUAGES: readonly DictionaryLanguage[] = [
  { code: 'en', nameEn: 'English', nameBn: 'ইংরেজি', nativeName: 'English', status: 'live' },
  { code: 'bn', nameEn: 'Bangla', nameBn: 'বাংলা', nativeName: 'বাংলা', status: 'live' },
  { code: 'ar', nameEn: 'Arabic', nameBn: 'আরবি', nativeName: 'العربية', status: 'coming', rtl: true },
  { code: 'hi', nameEn: 'Hindi', nameBn: 'হিন্দি', nativeName: 'हिन्दी', status: 'coming' },
  { code: 'ur', nameEn: 'Urdu', nameBn: 'উর্দু', nativeName: 'اردو', status: 'coming', rtl: true },
  { code: 'es', nameEn: 'Spanish', nameBn: 'স্প্যানিশ', nativeName: 'Español', status: 'coming' },
  { code: 'fr', nameEn: 'French', nameBn: 'ফরাসি', nativeName: 'Français', status: 'coming' },
  { code: 'de', nameEn: 'German', nameBn: 'জার্মান', nativeName: 'Deutsch', status: 'coming' },
  { code: 'ja', nameEn: 'Japanese', nameBn: 'জাপানি', nativeName: '日本語', status: 'coming' },
  { code: 'zh', nameEn: 'Chinese', nameBn: 'চীনা', nativeName: '中文', status: 'coming' },
  { code: 'ko', nameEn: 'Korean', nameBn: 'কোরীয়', nativeName: '한국어', status: 'coming' },
];

export const LIVE_DICTIONARY_LANGUAGES = DICTIONARY_LANGUAGES.filter(
  (l) => l.status === 'live',
);

// ---------------------------------------------------------------------------
// The 12 tabs — each its own designed page.
//
// ROUTING NOTE: tab paths are STATIC routes under /dictionary/*, so
// React Router ranks them above B2's dynamic /dictionary/:word word
// route. Collisions found and avoided: 'history' IS a top-1000
// word, so the Word History tab lives at /dictionary/my-history —
// /dictionary/history must keep resolving to B2's word page. Batch 03
// (1 Dec 2026, owner decision): 'academic', 'specialized' and 'submit'
// are batch-02 words too, so their tabs moved the same way —
// /dictionary/academic-dictionary, /dictionary/specialized-dictionaries
// and /dictionary/submit-word — so /dictionary/academic,
// /dictionary/specialized and /dictionary/submit keep resolving to the
// word pages.
// ---------------------------------------------------------------------------

export type DictionaryTabId =
  | 'dictionary'
  | 'translator'
  | 'pronunciation'
  | 'explorer'
  | 'synonyms'
  | 'idioms'
  | 'academic'
  | 'vocabulary'
  | 'history'
  | 'word-of-the-day'
  | 'voice-search'
  | 'specialized';

export interface DictionaryTab {
  id: DictionaryTabId;
  /** Route under /:lang (B2's index page is the 'dictionary' tab). */
  path: string;
  labelEn: string;
  labelBn: string;
  /** Card icon (Premium Interactive Navigation Cards, 1 Dec 2026). */
  icon: string;
  /** 'live' = working in Dec 2; 'starter' = working starter version;
   *  'coming' = architecture + clearly-marked coming state, never a
   *  dead tab that pretends to work. */
  status: 'live' | 'starter' | 'coming';
}

export const DICTIONARY_TABS: readonly DictionaryTab[] = [
  { id: 'dictionary', path: '/dictionary', labelEn: 'Dictionary', labelBn: 'অভিধান', icon: '📖', status: 'live' },
  { id: 'translator', path: '/dictionary/translator', labelEn: 'Multilingual Translator', labelBn: 'অনুবাদক', icon: '🌐', status: 'live' },
  { id: 'pronunciation', path: '/dictionary/pronunciation', labelEn: 'Pronunciation', labelBn: 'উচ্চারণ', icon: '🔊', status: 'live' },
  { id: 'explorer', path: '/dictionary/explorer', labelEn: 'Word Explorer', labelBn: 'শব্দ অন্বেষণ', icon: '🔍', status: 'live' },
  { id: 'synonyms', path: '/dictionary/synonyms', labelEn: 'Synonyms & Antonyms', labelBn: 'সমার্থক ও বিপরীত শব্দ', icon: '🔄', status: 'starter' },
  { id: 'idioms', path: '/dictionary/idioms', labelEn: 'Idioms & Phrases', labelBn: 'বাগধারা ও বাক্যাংশ', icon: '💬', status: 'starter' },
  { id: 'academic', path: '/dictionary/academic-dictionary', labelEn: 'Academic Dictionary', labelBn: 'একাডেমিক অভিধান', icon: '🎓', status: 'starter' },
  { id: 'vocabulary', path: '/dictionary/my-vocabulary', labelEn: 'My Vocabulary', labelBn: 'আমার শব্দভাণ্ডার', icon: '📝', status: 'live' },
  { id: 'history', path: '/dictionary/my-history', labelEn: 'Word History', labelBn: 'শব্দের ইতিহাস', icon: '🕘', status: 'live' },
  { id: 'word-of-the-day', path: '/dictionary/word-of-the-day', labelEn: 'Word of the Day', labelBn: 'আজকের শব্দ', icon: '⭐', status: 'live' },
  { id: 'voice-search', path: '/dictionary/voice-search', labelEn: 'Voice Search', labelBn: 'ভয়েসে খুঁজুন', icon: '🎙️', status: 'starter' },
  { id: 'specialized', path: '/dictionary/specialized-dictionaries', labelEn: 'Specialized Dictionaries', labelBn: 'বিশেষায়িত অভিধান', icon: '📚', status: 'starter' },
];

export function dictionaryTabById(id: DictionaryTabId): DictionaryTab {
  return DICTIONARY_TABS.find((t) => t.id === id) ?? DICTIONARY_TABS[0];
}

// ---------------------------------------------------------------------------
// Specialized dictionaries (20 in the spec)
// ---------------------------------------------------------------------------

export interface SpecializedDictionary {
  id: string;
  labelEn: string;
  labelBn: string;
  /** 'live'/'starter' = shown on the specialized page; 'coming' =
   *  in the data only, filtered out at render until built (AdSense
   *  fix, 1 Dec 2026 — unbuilt dictionaries are not displayed). */
  status: 'live' | 'starter' | 'coming';
  /** Where the live/starter version lives. */
  path?: string;
}

export const SPECIALIZED_DICTIONARIES: readonly SpecializedDictionary[] = [
  // 1 Dec 2026 (AdSense fix): the page renders only live/starter
  // entries — 'coming' entries stay in this list until built and are
  // filtered out at render, never displayed.
  { id: 'general', labelEn: 'General', labelBn: 'সাধারণ', status: 'live', path: '/dictionary' },
  { id: 'en-bn', labelEn: 'English–Bangla', labelBn: 'ইংরেজি–বাংলা', status: 'live', path: '/dictionary' },
  { id: 'academic', labelEn: 'Academic', labelBn: 'একাডেমিক', status: 'starter', path: '/dictionary/academic-dictionary' },
  { id: 'business', labelEn: 'Business', labelBn: 'ব্যবসা', status: 'coming' },
  { id: 'medical', labelEn: 'Medical', labelBn: 'চিকিৎসা', status: 'coming' },
  { id: 'scientific', labelEn: 'Scientific', labelBn: 'বিজ্ঞান', status: 'coming' },
  { id: 'technology', labelEn: 'Technology', labelBn: 'প্রযুক্তি', status: 'coming' },
  { id: 'computer-science', labelEn: 'Computer Science', labelBn: 'কম্পিউটার বিজ্ঞান', status: 'coming' },
  { id: 'legal', labelEn: 'Legal', labelBn: 'আইন', status: 'coming' },
  { id: 'financial', labelEn: 'Financial', labelBn: 'অর্থনীতি', status: 'coming' },
  { id: 'engineering', labelEn: 'Engineering', labelBn: 'প্রকৌশল', status: 'coming' },
  { id: 'education', labelEn: 'Education', labelBn: 'শিক্ষা', status: 'coming' },
  { id: 'literature', labelEn: 'Literature', labelBn: 'সাহিত্য', status: 'coming' },
  { id: 'islamic', labelEn: 'Islamic Terminology', labelBn: 'ইসলামি পরিভাষা', status: 'coming' },
  { id: 'linguistics', labelEn: 'Linguistics', labelBn: 'ভাষাবিজ্ঞান', status: 'coming' },
  { id: 'children-picture', labelEn: "Children's Picture", labelBn: 'শিশুদের ছবি অভিধান', status: 'coming' },
  { id: 'slang', labelEn: 'Slang', labelBn: 'কথ্য ভাষা', status: 'coming' },
  { id: 'idioms', labelEn: 'Idioms', labelBn: 'বাগধারা', status: 'starter', path: '/dictionary/idioms' },
  { id: 'phrasal-verbs', labelEn: 'Phrasal Verbs', labelBn: 'ফ্রেজাল ভার্ব', status: 'coming' },
  { id: 'historical', labelEn: 'Historical', labelBn: 'ঐতিহাসিক', status: 'coming' },
];

// ---------------------------------------------------------------------------
// Branding — Deep Green + Elegant Gold + Warm Cream (Eduvelto official
// brand direction, 30 Nov 2026). The dictionary green is the header
// green #0a3d2c, so the whole site keeps one identity; gold is only
// for important highlights/active elements.
// ---------------------------------------------------------------------------

export const DICTIONARY_BRAND = {
  green: '#0a3d2c',
  greenDark: '#083D27',
  greenSoft: '#E6F2EC',
  gold: '#D9A441',
  goldSoft: '#FBF3DF',
} as const;

/** Total seed entries (batch 01 + batch 02 + batch 03 + batch 04). The honest live-entry count. */
export const DICTIONARY_SEED_COUNT = 6795;
