// Eduvelto — static filter taxonomy for Library + Directory (Phase 2).
//
// GENERATED from the 170-book content inventory (content packs parsed
// 21 Nov 2026, same logic as scripts/load-library-content.mjs) —
// Honours removed 30 Nov 2026 (owner order), 609 -> 170 books.
// WHY STATIC: Firestore has no DISTINCT query, so the filter dropdown
// options cannot be read from the database without fetching all 170
// books — which is exactly the read cost pagination removes. These
// values are the fixed curriculum taxonomy, so they change only when a
// NEW book with a NEW value is published. When that happens, regenerate
// this file from the content packs (see ~/workspace/eduorbit/team/
// pagination-test-report.md §6) — a stale list only hides the new
// value from the dropdowns; it never hides the book itself from
// browsing, and search still finds it.
//
// Counts: 170 books — Technical 72, HSC 37, Madrasa 35,
// SSC 26. 9 class levels, 7 departments, 3 boards, 10 programs.
//
// UPDATE 22 Dec 2026 (Lane5 NCTB Class 1–7 audit): the live index
// (scripts/fixtures/books.json, exported 4 Dec 2026) holds 182 books —
// the 170 above plus 12 Class 8 books (educationType 'Class 8',
// classLevel 'Class 8'). This file had never been regenerated for
// them, so the Library type dropdown and the Directory cascade could
// not select the Class 6–8 level at all. 'Class 8' / 'Class 6' /
// 'Class 7' are now listed: Class 8 is backed by the 12 live rows;
// Class 6/7 are matcher-ready values with ZERO live rows (no NCTB
// metadata manifest has been imported yet — see
// docs/nctb-class6-7-activation.md). Selecting Class 6/7 therefore
// shows the honest empty state, never fake books. Classes 1–5 stay
// absent: removed from the platform 27 Nov 2026 (owner order); their
// Question Maker primary pools are a separate surface.
//
// --- CASCADING FILTERS v2 (21 Nov 2026) ---
// Source of truth: the live 170-book inventory (content packs in
// ~/workspace/eduorbit/content). NO option
// exists here without backing data.
// Owner decisions (21 Nov 2026, BINDING):
//  - NO Board/University step ("board dite hobe na tyle").
//  - NO Book Type step, NO Subject step (subject = department), NO author search.
//  - Drop every option with no backing data ("ja nai bad diba") — not backfilled,
//    not invented.
//  - Cascade: General = 5 steps
//      Education Type → Program / Level → Class / Year / Semester →
//      Group / Department / Trade → Search
//    Madrasa/Technical = 3 steps (Type → Program / Level → Search) — their
//    Class and Group values are IDENTICAL to the Level values, so steps 3–4
//    collapse.
//  - Every filter has an All option. Step-by-step activation (N+1 enables
//    after N); changing an earlier selection resets later inconsistent filters.
//  - ONLY real books from the database — no demo or fake books.
// Live-data note (plan correction, see team/cascading-filter-build-report.md):
// live `books` / `educationDirectory` rows do NOT yet carry stream/level/group
// (live writes need separate owner approval). The loader stores them (see
// scripts/load-library-content.mjs, deriveCascadeFields) and the app queries
// translate cascade selections to the LEGACY fields (type / program /
// classLevel / department) — see src/lib/content.ts cascadeToDirectoryFilters.
// When live rows carry the new fields, flip the one-line switch there to
// query them directly.

export const EDUCATION_TYPES: string[] = ['Primary', 'Class 8', 'HSC', 'Madrasa', 'SSC', 'Technical'];

export const ALL_CLASS_LEVELS: string[] = ['Alim', 'Bmt', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Dakhil', 'Fazil', 'HSC', 'Hsc Vocational', 'Kamil', 'SSC', 'Ssc Vocational'];

export const ALL_DEPARTMENTS: string[] = ['Bmt', 'Commerce', 'Hsc Vocational', 'Humanities', 'Madrasa', 'Science', 'Ssc Vocational'];

// Library: educationType -> classLevel -> departments.
export const LIBRARY_CLASSES: Record<string, string[]> = {
  // NCTB primary textbooks (owner order 24 Dec 2026, NCTB credit).
  'Primary': ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
  // 'Class 8' is the educationType the 12 live Class 8 books carry and
  // the value scripts/import-nctb-metadata.mjs assigns to future
  // Class 6/7 NCTB rows (ALLOWED_PAIRS) — one type, three classLevels.
  'Class 8': ['Class 6', 'Class 7', 'Class 8'],
  'HSC': ['HSC'],
  'Madrasa': ['Alim', 'Dakhil', 'Fazil', 'Kamil'],
  'SSC': ['SSC'],
  'Technical': ['Bmt', 'Hsc Vocational', 'Ssc Vocational'],
};

export const LIBRARY_DEPARTMENTS: Record<string, Record<string, string[]>> = {
  'Primary': {
    'Class 1': ['English', 'গণিত', 'বাংলা'],
    'Class 2': ['English', 'গণিত', 'বাংলা'],
    'Class 3': ['English', 'ইসলাম শিক্ষা', 'খ্রিষ্টধর্ম শিক্ষা', 'গণিত', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম শিক্ষা', 'হিন্দুধর্ম শিক্ষা'],
    'Class 4': ['English', 'ইসলাম শিক্ষা', 'খ্রিষ্টধর্ম শিক্ষা', 'গণিত', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম শিক্ষা', 'হিন্দুধর্ম শিক্ষা'],
    'Class 5': ['English', 'ইসলাম শিক্ষা', 'খ্রিষ্টধর্ম শিক্ষা', 'গণিত', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম শিক্ষা', 'হিন্দুধর্ম শিক্ষা'],
  },
  // Department values are the subject names themselves on the live
  // Class 8 rows (scripts/fixtures/books.json). Class 6/7 reuse the
  // same list as matcher-ready values only — 0 live rows today; the
  // import manifest must confirm each department against the official
  // NCTB list before any Class 6/7 row is written.
  'Class 8': {
    'Class 6': ['English', 'ইসলাম ও নৈতিক শিক্ষা', 'কৃষিশিক্ষা', 'গণিত', 'গার্হস্থ্য বিজ্ঞান', 'তথ্য ও যোগাযোগ প্রযুক্তি', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম ও নৈতিক শিক্ষা', 'খ্রিষ্টধর্ম ও নৈতিক শিক্ষা', 'হিন্দুধর্ম ও নৈতিক শিক্ষা'],
    'Class 7': ['English', 'ইসলাম ও নৈতিক শিক্ষা', 'কৃষিশিক্ষা', 'গণিত', 'গার্হস্থ্য বিজ্ঞান', 'তথ্য ও যোগাযোগ প্রযুক্তি', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম ও নৈতিক শিক্ষা', 'খ্রিষ্টধর্ম ও নৈতিক শিক্ষা', 'হিন্দুধর্ম ও নৈতিক শিক্ষা'],
    'Class 8': ['English', 'ইসলাম ও নৈতিক শিক্ষা', 'কৃষিশিক্ষা', 'গণিত', 'গার্হস্থ্য বিজ্ঞান', 'তথ্য ও যোগাযোগ প্রযুক্তি', 'বাংলা', 'বাংলাদেশ ও বিশ্বপরিচয়', 'বিজ্ঞান', 'বৌদ্ধধর্ম ও নৈতিক শিক্ষা', 'খ্রিষ্টধর্ম ও নৈতিক শিক্ষা', 'হিন্দুধর্ম ও নৈতিক শিক্ষা'],
  },
  'HSC': {
    'HSC': ['Commerce', 'Humanities', 'Science'],
  },
  'Madrasa': {
    'Alim': ['Madrasa'],
    'Dakhil': ['Madrasa'],
    'Fazil': ['Madrasa'],
    'Kamil': ['Madrasa'],
  },
  'SSC': {
    'SSC': ['Commerce', 'Humanities', 'Science'],
  },
  'Technical': {
    'Bmt': ['Bmt'],
    'Hsc Vocational': ['Hsc Vocational'],
    'Ssc Vocational': ['Ssc Vocational'],
  },
};

// Cascading helpers: each level narrows the next; an empty parent means "all".
export function libraryClassOptions(typeFilter: string): string[] {
  if (!typeFilter) return ALL_CLASS_LEVELS;
  return LIBRARY_CLASSES[typeFilter] ?? [];
}

export function libraryDepartmentOptions(typeFilter: string, classFilter: string): string[] {
  if (!typeFilter && !classFilter) return ALL_DEPARTMENTS;
  const out = new Set<string>();
  const types = typeFilter ? [typeFilter] : Object.keys(LIBRARY_DEPARTMENTS);
  for (const t of types) {
    const byClass = LIBRARY_DEPARTMENTS[t] ?? {};
    const classes = classFilter ? [classFilter] : Object.keys(byClass);
    for (const c of classes) for (const dep of byClass[c] ?? []) out.add(dep);
  }
  return [...out].sort();
}

// ---------------------------------------------------------------------------
// Cascading filter taxonomy v2 (Directory) — replaces the old
// DIRECTORY_BOARDS / DIRECTORY_PROGRAMS / DIRECTORY_CLASSES /
// DIRECTORY_DEPARTMENTS tables and the directory*Options helpers.
// The Board step was dropped by the owner (21 Nov 2026), and the
// Program / Class / Group steps are now driven by stream, not by type.
// ---------------------------------------------------------------------------

export type CascadeStream = 'general' | 'madrasa' | 'technical' | 'higher';

export interface CascadeOption {
  /** Stored value (matches the legacy field value it translates to). */
  value: string;
  bn: string;
  en: string;
}

export interface CascadeLevel {
  value: string;
  bn: string;
  en: string;
  /** Step-3 values under this level. Empty = step 3 collapses (Madrasa/Technical). */
  classes: CascadeOption[];
  /** Step-4 values. Flat list, same for every class of this level. */
  groups?: CascadeOption[];
  /** Step-4 values per class. */
  groupsByClass?: Record<string, CascadeOption[]>;
}

export interface CascadeStreamDef {
  stream: CascadeStream;
  bn: string;
  en: string;
  levels: CascadeLevel[];
}

const GENERAL_GROUPS: CascadeOption[] = [
  { value: 'Science', bn: 'বিজ্ঞান', en: 'Science' },
  { value: 'Commerce', bn: 'বাণিজ্য', en: 'Commerce' },
  { value: 'Humanities', bn: 'মানবিক', en: 'Humanities' },
];

/**
 * The full cascade, derived from the live inventory:
 *  - General: Lower Secondary (12 Class 8 books live; Class 6/7
 *    matcher-ready, 0 rows) + SSC (26) + HSC (37); groups
 *    Science/Commerce/Humanities for SSC/HSC only — Lower Secondary
 *    has no group step (department == subject on its rows).
 *  - Madrasa: Dakhil/Alim/Fazil/Kamil = 35 books; class == group == level.
 *  - Technical: Bmt / Hsc Vocational / Ssc Vocational = 72 books; class == group == level.
 * (Honours removed 30 Nov 2026, owner order — the Higher stream is gone.)
 * Class 1–5 have ZERO books and were removed 27 Nov 2026 (owner
 * order) — they are NOT cascade options here. Class 6–8 IS an option
 * since 22 Dec 2026: 12 Class 8 books are live, Class 6/7 select to
 * the honest empty state until the NCTB metadata import lands.
 */
export const CASCADE_STREAMS: CascadeStreamDef[] = [
  {
    stream: 'general',
    bn: 'সাধারণ শিক্ষা',
    en: 'General Education',
    levels: [
      {
        value: 'Primary',
        bn: 'প্রাথমিক',
        en: 'Primary',
        classes: [
          { value: 'Class 1', bn: 'শ্রেণি ১', en: 'Class 1' },
          { value: 'Class 2', bn: 'শ্রেণি ২', en: 'Class 2' },
          { value: 'Class 3', bn: 'শ্রেণি ৩', en: 'Class 3' },
          { value: 'Class 4', bn: 'শ্রেণি ৪', en: 'Class 4' },
          { value: 'Class 5', bn: 'শ্রেণি ৫', en: 'Class 5' },
        ],
      },
      {
        value: 'Lower Secondary',
        bn: 'নিম্ন মাধ্যমিক',
        en: 'Lower Secondary',
        classes: [
          { value: 'Class 6', bn: 'শ্রেণি ৬', en: 'Class 6' },
          { value: 'Class 7', bn: 'শ্রেণি ৭', en: 'Class 7' },
          { value: 'Class 8', bn: 'শ্রেণি ৮', en: 'Class 8' },
        ],
        // No group step: department/program on these rows is the
        // subject name itself, so a group list would duplicate the
        // book list. cascadeGroups() returns [] and the step collapses.
      },
      {
        value: 'Secondary',
        bn: 'মাধ্যমিক',
        en: 'Secondary',
        classes: [{ value: 'SSC', bn: 'এসএসসি', en: 'SSC' }],
        groups: GENERAL_GROUPS,
      },
      {
        value: 'Higher Secondary',
        bn: 'উচ্চ মাধ্যমিক',
        en: 'Higher Secondary',
        classes: [{ value: 'HSC', bn: 'এইচএসসি', en: 'HSC' }],
        groups: GENERAL_GROUPS,
      },
    ],
  },
  {
    stream: 'madrasa',
    bn: 'মাদ্রাসা শিক্ষা',
    en: 'Madrasa Education',
    levels: [
      { value: 'Dakhil', bn: 'দাখিল', en: 'Dakhil', classes: [] },
      { value: 'Alim', bn: 'আলিম', en: 'Alim', classes: [] },
      { value: 'Fazil', bn: 'ফাজিল', en: 'Fazil', classes: [] },
      { value: 'Kamil', bn: 'কামিল', en: 'Kamil', classes: [] },
    ],
  },
  {
    stream: 'technical',
    bn: 'কারিগরি শিক্ষা',
    en: 'Technical Education',
    levels: [
      { value: 'Bmt', bn: 'বিএমটি', en: 'BMT', classes: [] },
      { value: 'Hsc Vocational', bn: 'এইচএসসি (ভোকেশনাল)', en: 'HSC (Vocational)', classes: [] },
      { value: 'Ssc Vocational', bn: 'এসএসসি (ভোকেশনাল)', en: 'SSC (Vocational)', classes: [] },
    ],
  },
];

export function cascadeStreamDef(stream: CascadeStream): CascadeStreamDef | undefined {
  return CASCADE_STREAMS.find((s) => s.stream === stream);
}

export function cascadeLevelDef(stream: CascadeStream, levelValue: string): CascadeLevel | undefined {
  return cascadeStreamDef(stream)?.levels.find((l) => l.value === levelValue);
}

/** Step-3 options for a (stream, level). Empty array = step 3 collapses. */
export function cascadeClasses(stream: CascadeStream, levelValue: string): CascadeOption[] {
  return cascadeLevelDef(stream, levelValue)?.classes ?? [];
}

/** Step-4 options for a (stream, level, class). Empty array = step 4 collapses. */
export function cascadeGroups(stream: CascadeStream, levelValue: string, classValue: string): CascadeOption[] {
  const level = cascadeLevelDef(stream, levelValue);
  if (!level) return [];
  if (level.groupsByClass) return level.groupsByClass[classValue] ?? [];
  return level.groups ?? [];
}
