// Eduvelto — Type Scale Generator engine (Design batch, 6 Dec 2026,
// PrintxPDF replication). Builds a modular font-size scale from a base
// size and a ratio: each step is the one before multiplied by the same
// ratio. Nine steps — two below the base and six above — in pixels and
// rem, or as CSS variables (--step-n2 to --step-6). Pure functions
// only — no DOM, no browser APIs.

export interface TypeScaleStep {
  /** Step number: -2, -1, 0 (the base), 1 .. 6. */
  step: number;
  /** CSS variable name, e.g. --step-n2, --step-0, --step-3. */
  name: string;
  /** Size in px, rounded to 2 decimals. */
  px: number;
  /** Size in rem, rounded to 4 decimals. */
  rem: number;
}

export interface TypeRatio {
  id: string;
  labelEn: string;
  labelBn: string;
  value: number;
}

/** Ratios from the minor second to the golden ratio. */
export const TYPE_RATIOS: TypeRatio[] = [
  { id: 'minor-second', labelEn: 'Minor second (1.067)', labelBn: 'মাইনর সেকেন্ড (১.০৬৭)', value: 1.067 },
  { id: 'major-second', labelEn: 'Major second (1.125)', labelBn: 'মেজর সেকেন্ড (১.১২৫)', value: 1.125 },
  { id: 'minor-third', labelEn: 'Minor third (1.2)', labelBn: 'মাইনর থার্ড (১.২)', value: 1.2 },
  { id: 'major-third', labelEn: 'Major third (1.25)', labelBn: 'মেজর থার্ড (১.২৫)', value: 1.25 },
  { id: 'perfect-fourth', labelEn: 'Perfect fourth (1.333)', labelBn: 'পারফেক্ট ফোর্থ (১.৩৩৩)', value: 1.333 },
  { id: 'augmented-fourth', labelEn: 'Augmented fourth (1.414)', labelBn: 'অগমেন্টেড ফোর্থ (১.৪১৪)', value: 1.414 },
  { id: 'perfect-fifth', labelEn: 'Perfect fifth (1.5)', labelBn: 'পারফেক্ট ফিফথ (১.৫)', value: 1.5 },
  { id: 'golden-ratio', labelEn: 'Golden ratio (1.618)', labelBn: 'গোল্ডেন রেশিও (১.৬১৮)', value: 1.618 },
];

export function stepName(step: number): string {
  return step < 0 ? `--step-n${-step}` : `--step-${step}`;
}

/**
 * Build the nine steps (-2..6). Throws when the base size, ratio or
 * root size is not positive.
 */
export function buildTypeScale(basePx: number, ratio: number, rootPx = 16): TypeScaleStep[] {
  if (!(basePx > 0)) throw new Error('বেজ সাইজ ০-এর বেশি হতে হবে।');
  if (!(ratio > 1)) throw new Error('রেশিও ১-এর বেশি হতে হবে।');
  if (!(rootPx > 0)) throw new Error('রুট ফন্ট সাইজ ০-এর বেশি হতে হবে।');
  const steps: TypeScaleStep[] = [];
  for (let step = -2; step <= 6; step++) {
    const rawPx = basePx * Math.pow(ratio, step);
    if (!Number.isFinite(rawPx)) throw new Error('রেশিও অনেক বড় — ছোট রেশিও দিন।');
    const px = Number(rawPx.toFixed(2));
    const rem = Number((rawPx / rootPx).toFixed(4));
    steps.push({ step, name: stepName(step), px, rem });
  }
  return steps;
}

/** The scale as a :root block of CSS variables with px values. */
export function typeScaleToCss(steps: TypeScaleStep[]): string {
  const lines = steps.map((s) => `  ${s.name}: ${Number(s.px.toFixed(2))}px;`);
  return `:root {\n${lines.join('\n')}\n}`;
}

/** The scale as CSV: step, px, rem. */
export function typeScaleToCsv(steps: TypeScaleStep[]): string {
  const lines = ['step,px,rem', ...steps.map((s) => `${s.step},${s.px},${s.rem}`)];
  return lines.join('\n');
}
