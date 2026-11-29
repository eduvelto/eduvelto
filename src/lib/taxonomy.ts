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

export const EDUCATION_TYPES: string[] = ['HSC', 'Madrasa', 'SSC', 'Technical'];

export const ALL_CLASS_LEVELS: string[] = ['Alim', 'Bmt', 'Dakhil', 'Fazil', 'HSC', 'Hsc Vocational', 'Kamil', 'SSC', 'Ssc Vocational'];

export const ALL_DEPARTMENTS: string[] = ['Bmt', 'Commerce', 'Hsc Vocational', 'Humanities', 'Madrasa', 'Science', 'Ssc Vocational'];

// Library: educationType -> classLevel -> departments.
export const LIBRARY_CLASSES: Record<string, string[]> = {
  'HSC': ['HSC'],
  'Madrasa': ['Alim', 'Dakhil', 'Fazil', 'Kamil'],
  'SSC': ['SSC'],
  'Technical': ['Bmt', 'Hsc Vocational', 'Ssc Vocational'],
};

export const LIBRARY_DEPARTMENTS: Record<string, Record<string, string[]>> = {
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
 *  - General: SSC (26) + HSC (37) = 63 books; groups Science/Commerce/Humanities.
 *  - Madrasa: Dakhil/Alim/Fazil/Kamil = 35 books; class == group == level.
 *  - Technical: Bmt / Hsc Vocational / Ssc Vocational = 72 books; class == group == level.
 * (Honours removed 30 Nov 2026, owner order — the Higher stream is gone.)
 * Class 1–5 and Class 6–8 have ZERO books — they are NOT cascade options here
 * (they keep their Coming Soon state in the Library).
 */
export const CASCADE_STREAMS: CascadeStreamDef[] = [
  {
    stream: 'general',
    bn: 'সাধারণ শিক্ষা',
    en: 'General Education',
    levels: [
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
