// Eduvelto — IELTS Band Calculator logic (2 Dec 2026).
//
// Raw-score → band conversion tables for Listening and Reading, plus the
// overall-band rounding rule (mean of the four sections, rounded to the
// nearest 0.5: a fraction of .25 rounds up to .5, .75 rounds up to the
// next whole band). Writing and Speaking are entered directly as bands
// (0–9 in 0.5 steps) because they are marked against band descriptors,
// not raw marks.
//
// Verified facts baked in here:
// - Listening (40 questions): 39–40→9, 37–38→8.5, 35–36→8, 32–34→7.5,
//   30–31→7, 26–29→6.5, 23–25→6, 18–22→5.5, 16–17→5, 13–15→4.5,
//   10–12→4; below 10 has no published conversion (returns null).
// - Academic Reading (40 questions): 39–40→9, 37–38→8.5, 35–36→8,
//   33–34→7.5, 30–32→7, 27–29→6.5, 23–26→6, 19–22→5.5, 15–18→5,
//   13–14→4.5, 10–12→4, 8–9→3.5, 6–7→3, 4–5→2.5; below 4 has no
//   published conversion (returns null).
// - General Training Reading (40 questions): 40→9, 39→8.5, 37–38→8,
//   36→7.5, 34–35→7, 32–33→6.5, 30–31→6, 27–29→5.5, 23–26→5,
//   19–22→4.5, 15–18→4, 12–14→3.5, 9–11→3; below 9 has no published
//   conversion (returns null).
// - Source note (shown on the page): widely published average conversion
//   tables (IDP); boundaries can shift ~1 mark between test versions —
//   the official result is final.
// Pure logic: no React, no network, no storage.

export type ReadingModule = 'academic' | 'general';

interface BandRow {
  /** Lowest raw score in this row (inclusive). */
  min: number;
  /** Highest raw score in this row (inclusive). */
  max: number;
  band: number;
}

const LISTENING_TABLE: BandRow[] = [
  { min: 39, max: 40, band: 9 },
  { min: 37, max: 38, band: 8.5 },
  { min: 35, max: 36, band: 8 },
  { min: 32, max: 34, band: 7.5 },
  { min: 30, max: 31, band: 7 },
  { min: 26, max: 29, band: 6.5 },
  { min: 23, max: 25, band: 6 },
  { min: 18, max: 22, band: 5.5 },
  { min: 16, max: 17, band: 5 },
  { min: 13, max: 15, band: 4.5 },
  { min: 10, max: 12, band: 4 },
];

const ACADEMIC_READING_TABLE: BandRow[] = [
  { min: 39, max: 40, band: 9 },
  { min: 37, max: 38, band: 8.5 },
  { min: 35, max: 36, band: 8 },
  { min: 33, max: 34, band: 7.5 },
  { min: 30, max: 32, band: 7 },
  { min: 27, max: 29, band: 6.5 },
  { min: 23, max: 26, band: 6 },
  { min: 19, max: 22, band: 5.5 },
  { min: 15, max: 18, band: 5 },
  { min: 13, max: 14, band: 4.5 },
  { min: 10, max: 12, band: 4 },
  { min: 8, max: 9, band: 3.5 },
  { min: 6, max: 7, band: 3 },
  { min: 4, max: 5, band: 2.5 },
];

const GENERAL_READING_TABLE: BandRow[] = [
  { min: 40, max: 40, band: 9 },
  { min: 39, max: 39, band: 8.5 },
  { min: 37, max: 38, band: 8 },
  { min: 36, max: 36, band: 7.5 },
  { min: 34, max: 35, band: 7 },
  { min: 32, max: 33, band: 6.5 },
  { min: 30, max: 31, band: 6 },
  { min: 27, max: 29, band: 5.5 },
  { min: 23, max: 26, band: 5 },
  { min: 19, max: 22, band: 4.5 },
  { min: 15, max: 18, band: 4 },
  { min: 12, max: 14, band: 3.5 },
  { min: 9, max: 11, band: 3 },
];

/** Highest raw score possible in Listening / Reading (40 questions). */
export const IELTS_MAX_RAW = 40;
/** Highest band score possible. */
export const IELTS_MAX_BAND = 9;

function validateRaw(raw: number): void {
  if (!Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0 || raw > IELTS_MAX_RAW) {
    throw new Error('raw score must be a whole number from 0 to 40');
  }
}

function lookup(table: BandRow[], raw: number): number | null {
  validateRaw(raw);
  const row = table.find((r) => raw >= r.min && raw <= r.max);
  // No row: below the lowest published conversion — no published band.
  return row ? row.band : null;
}

/** Listening raw score (0–40) → band, or null below the published range. */
export function listeningBand(raw: number): number | null {
  return lookup(LISTENING_TABLE, raw);
}

/** Academic Reading raw score (0–40) → band, or null below the published range. */
export function academicReadingBand(raw: number): number | null {
  return lookup(ACADEMIC_READING_TABLE, raw);
}

/** General Training Reading raw score (0–40) → band, or null below the published range. */
export function generalReadingBand(raw: number): number | null {
  return lookup(GENERAL_READING_TABLE, raw);
}

/** Reading raw score → band for the chosen module. */
export function readingBand(raw: number, module: ReadingModule): number | null {
  if (module === 'academic') return academicReadingBand(raw);
  if (module === 'general') return generalReadingBand(raw);
  throw new Error(`readingModule must be 'academic' or 'general', got ${String(module)}`);
}

/** A directly entered Writing / Speaking band must be 0–9 in 0.5 steps. */
export function isValidDirectBand(band: number): boolean {
  return Number.isFinite(band) && band >= 0 && band <= IELTS_MAX_BAND && Math.round(band * 2) === band * 2;
}

function validateDirectBand(band: number, name: string): void {
  if (!isValidDirectBand(band)) {
    throw new Error(`${name} must be a band from 0 to 9 in 0.5 steps`);
  }
}

/**
 * Overall band = mean of the four section bands, rounded to the nearest
 * 0.5. A mean fraction of .25 rounds up to .5 and .75 rounds up to the
 * next whole band (Math.round on the doubled mean does exactly this).
 * Hand-check: (7 + 7 + 6.5 + 7) / 4 = 6.875 → 7.0.
 */
export function overallBand(listening: number, reading: number, writing: number, speaking: number): number {
  validateDirectBand(listening, 'listening');
  validateDirectBand(reading, 'reading');
  validateDirectBand(writing, 'writing');
  validateDirectBand(speaking, 'speaking');
  const mean = (listening + reading + writing + speaking) / 4;
  return Math.round(mean * 2) / 2;
}

export interface IeltsBandInput {
  /** Listening correct answers, 0–40. */
  listeningRaw: number;
  /** Reading correct answers, 0–40. */
  readingRaw: number;
  /** Which Reading module the raw score is for. */
  readingModule: ReadingModule;
  /** Writing band, 0–9 in 0.5 steps. */
  writingBand: number;
  /** Speaking band, 0–9 in 0.5 steps. */
  speakingBand: number;
}

export interface IeltsBandResult {
  /** Listening band, or null if below the published conversion range. */
  listening: number | null;
  /** Reading band, or null if below the published conversion range. */
  reading: number | null;
  writing: number;
  speaking: number;
  /** Overall band, or null when a section has no published band. */
  overall: number | null;
  /** Mean of the four section bands before rounding, or null with overall. */
  mean: number | null;
}

/** Full calculation: section bands from raw scores plus the overall band. */
export function calculateIeltsBand(input: IeltsBandInput): IeltsBandResult {
  validateDirectBand(input.writingBand, 'writingBand');
  validateDirectBand(input.speakingBand, 'speakingBand');
  const listening = listeningBand(input.listeningRaw);
  const reading = readingBand(input.readingRaw, input.readingModule);
  const mean =
    listening === null || reading === null
      ? null
      : (listening + reading + input.writingBand + input.speakingBand) / 4;
  const overall =
    listening === null || reading === null
      ? null
      : overallBand(listening, reading, input.writingBand, input.speakingBand);
  return { listening, reading, writing: input.writingBand, speaking: input.speakingBand, overall, mean };
}
