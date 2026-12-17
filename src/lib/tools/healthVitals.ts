// Eduvelto — Blood pressure + blood sugar checkers logic (2 Dec 2026).
//
// HEALTH INFORMATION ONLY: these functions classify a reading against
// published ranges. They never diagnose anyone — a doctor's diagnosis
// is what counts, and a crisis blood-pressure reading means seeking
// urgent care.
//
// Verified facts baked in here:
// - Blood pressure (American Heart Association guideline, 2025 — same
//   categories as 2017): Normal <120 and <80; Elevated 120–129 and <80;
//   Stage 1: 130–139 or 80–89; Stage 2: >=140 or >=90; Hypertensive
//   crisis: >180 and/or >120. When systolic and diastolic disagree,
//   the higher category wins.
// - Blood sugar (American Diabetes Association): Fasting: normal <100,
//   prediabetes 100–125, diabetes >=126 mg/dL. 2-hour OGTT: normal
//   <140, prediabetes 140–199, diabetes >=200 mg/dL. HbA1c: normal
//   <5.7%, prediabetes 5.7–6.4%, diabetes >=6.5%.
// - Unit conversion: mg/dL ↔ mmol/L — divide / multiply by 18.
// Pure logic: no React, no network, no storage.

export type BloodPressureCategory = 'low' | 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis';

export const BP_CATEGORY_LABELS: Record<BloodPressureCategory, { bn: string; en: string }> = {
  low: { bn: 'কম রক্তচাপ', en: 'Low blood pressure' },
  normal: { bn: 'স্বাভাবিক', en: 'Normal' },
  elevated: { bn: 'কিছুটা উচ্চ (এলিভেটেড)', en: 'Elevated' },
  stage1: { bn: 'স্টেজ ১ উচ্চ রক্তচাপ', en: 'Stage 1 hypertension' },
  stage2: { bn: 'স্টেজ ২ উচ্চ রক্তচাপ', en: 'Stage 2 hypertension' },
  crisis: { bn: 'সংকটজনক — জরুরি চিকিৎসা নিন', en: 'Hypertensive crisis — seek urgent care' },
};

/** Plain-language meaning shown with each blood-pressure category. */
export const BP_CATEGORY_MEANINGS: Record<BloodPressureCategory, { bn: string; en: string }> = {
  low: {
    bn: 'এই রিডিং স্বাভাবিকের চেয়ে কম (৯০/৬০-এর নিচে)। মাথা ঘোরা, দুর্বলতা বা অজ্ঞান ভাব থাকলে ডাক্তারের পরামর্শ নিন; সংখ্যা দুটো উল্টে লিখেছেন কিনা যাচাই করুন।',
    en: 'This reading is below the usual range (under 90/60). If you feel dizzy, weak or faint, see a doctor; also check the two numbers are not swapped.',
  },
  normal: {
    bn: 'আপনার রক্তচাপ স্বাভাবিক সীমার মধ্যে আছে। স্বাস্থ্যকর খাবার ও নিয়মিত হাঁটাচলা চালিয়ে যান।',
    en: 'Your blood pressure is within the normal range. Keep up healthy eating and regular walking.',
  },
  elevated: {
    bn: 'রক্তচাপ স্বাভাবিকের চেয়ে কিছুটা বেশি — এখনো উচ্চ রক্তচাপ নয়, তবে লবণ কমানো ও নিয়মিত মাপা ভালো।',
    en: 'Blood pressure is a little above normal — not hypertension yet, but cutting salt and checking regularly helps.',
  },
  stage1: {
    bn: 'স্টেজ ১ উচ্চ রক্তচাপ — জীবনযাপনে পরিবর্তন দরকার; ডাক্তারের সঙ্গে কথা বলে পরবর্তী পদক্ষেপ ঠিক করুন।',
    en: 'Stage 1 hypertension — lifestyle changes are needed; talk to a doctor about the next steps.',
  },
  stage2: {
    bn: 'স্টেজ ২ উচ্চ রক্তচাপ — ডাক্তারের পরামর্শ নিন; ওষুধ লাগতে পারে। নিজে থেকে ওষুধ শুরু করবেন না।',
    en: 'Stage 2 hypertension — see a doctor; medicine may be needed. Do not start medicine on your own.',
  },
  crisis: {
    bn: 'এই রিডিং সংকটজনক — জরুরি চিকিৎসা নিন। বুকে ব্যথা, শ্বাসকষ্ট বা মাথা ঘোরার মতো লক্ষণ থাকলে দেরি করবেন না।',
    en: 'This reading is a crisis — seek urgent care. Do not wait if there is chest pain, breathlessness or dizziness.',
  },
};

export interface BloodPressureResult {
  systolic: number;
  diastolic: number;
  category: BloodPressureCategory;
  /** Systolic − diastolic (mmHg). */
  pulsePressure: number;
  /** Diastolic + pulse pressure ÷ 3 (mmHg, 2 decimals). */
  meanArterialPressure: number;
}

/**
 * Classify a blood-pressure reading (mmHg). The higher category wins
 * when systolic and diastolic disagree.
 * Hand-checks: 118/76 → normal; 135/85 → stage 1 (diastolic 85);
 * 185/110 → crisis (systolic > 180).
 */
export function classifyBloodPressure(systolic: number, diastolic: number): BloodPressureResult {
  if (!Number.isFinite(systolic) || systolic <= 0 || systolic > 400) {
    throw new Error('systolic must be a number above 0');
  }
  if (!Number.isFinite(diastolic) || diastolic <= 0 || diastolic > 300) {
    throw new Error('diastolic must be a number above 0');
  }
  if (!Number.isInteger(systolic) || !Number.isInteger(diastolic)) {
    throw new Error('blood pressure readings are whole numbers (mmHg)');
  }
  if (systolic <= diastolic) {
    throw new Error('systolic (upper number) must be higher than diastolic (lower number) — check the numbers are not swapped');
  }
  let category: BloodPressureCategory;
  if (systolic > 180 || diastolic > 120) {
    category = 'crisis';
  } else if (systolic >= 140 || diastolic >= 90) {
    category = 'stage2';
  } else if (systolic >= 130 || diastolic >= 80) {
    category = 'stage1';
  } else if (systolic >= 120) {
    category = 'elevated';
  } else if (systolic < 90 || diastolic < 60) {
    category = 'low';
  } else {
    category = 'normal';
  }
  const pulsePressure = systolic - diastolic;
  const meanArterialPressure = Math.round((diastolic + pulsePressure / 3 + Number.EPSILON) * 100) / 100;
  return { systolic, diastolic, category, pulsePressure, meanArterialPressure };
}

export type SugarTestType = 'fasting' | 'ogtt' | 'hba1c';

export type SugarCategory = 'low' | 'normal' | 'prediabetes' | 'diabetes';

export const SUGAR_CATEGORY_LABELS: Record<SugarCategory, { bn: string; en: string }> = {
  low: { bn: 'কম সুগার (লো)', en: 'Low sugar' },
  normal: { bn: 'স্বাভাবিক', en: 'Normal' },
  prediabetes: { bn: 'প্রি-ডায়াবেটিস সীমা', en: 'Prediabetes range' },
  diabetes: { bn: 'ডায়াবেটিস সীমা', en: 'Diabetes range' },
};

/** Plain-language meaning shown with each blood-sugar category. */
export const SUGAR_CATEGORY_MEANINGS: Record<SugarCategory, { bn: string; en: string }> = {
  low: {
    bn: 'এই মাত্রা কম সুগারের সীমায় (৭০ mg/dL-এর নিচে)। কাঁপুনি, ঘাম বা দুর্বলতা থাকলে দ্রুত কিছু মিষ্টি খান এবং ডাক্তারের পরামর্শ নিন।',
    en: 'This level is in the low-sugar range (below 70 mg/dL). If you feel shaky, sweaty or weak, take something sweet quickly and see a doctor.',
  },
  normal: {
    bn: 'আপনার সুগার স্বাভাবিক সীমার মধ্যে আছে।',
    en: 'Your sugar is within the normal range.',
  },
  prediabetes: {
    bn: 'আপনার সুগার প্রি-ডায়াবেটিস সীমায় — এখনো ডায়াবেটিস নয়, তবে ডাক্তারের পরামর্শ ও জীবনযাপনে পরিবর্তন দরকার।',
    en: 'Your sugar is in the prediabetes range — not diabetes yet, but see a doctor and change daily habits.',
  },
  diabetes: {
    bn: 'আপনার সুগার ডায়াবেটিস সীমায় — ল্যাব টেস্ট দিয়ে নিশ্চিত করুন এবং ডাক্তারের পরামর্শ নিন।',
    en: 'Your sugar is in the diabetes range — confirm with a lab test and see a doctor.',
  },
};

/** mg/dL ↔ mmol/L conversion factor (ADA). */
export const MG_DL_PER_MMOL_L = 18;

/** mg/dL → mmol/L (divide by 18). Hand-check: 180 mg/dL → 10 mmol/L. */
export function mgDlToMmolL(mgDl: number): number {
  if (!Number.isFinite(mgDl) || mgDl < 0) {
    throw new Error('mg/dL value must be a number of 0 or more');
  }
  return Math.round((mgDl / MG_DL_PER_MMOL_L + Number.EPSILON) * 100) / 100;
}

/** mmol/L → mg/dL (multiply by 18). Hand-check: 10 mmol/L → 180 mg/dL. */
export function mmolLToMgDl(mmolL: number): number {
  if (!Number.isFinite(mmolL) || mmolL < 0) {
    throw new Error('mmol/L value must be a number of 0 or more');
  }
  return Math.round((mmolL * MG_DL_PER_MMOL_L + Number.EPSILON) * 100) / 100;
}

export interface BloodSugarResult {
  testType: SugarTestType;
  /** Value in mg/dL (or % for HbA1c). */
  valueMgDl: number;
  /** Same value in mmol/L for fasting / OGTT; null for HbA1c. */
  valueMmolL: number | null;
  category: SugarCategory;
}

/**
 * Classify a blood-sugar reading. `value` is in mg/dL for fasting and
 * OGTT, and in % for HbA1c. Pass `unit: 'mmolL'` to enter fasting/OGTT
 * in mmol/L — it is converted to mg/dL first.
 * Hand-checks: fasting 110 mg/dL → prediabetes; HbA1c 6.5% → diabetes.
 */
export function classifyBloodSugar(
  testType: SugarTestType,
  value: number,
  unit: 'mgDl' | 'mmolL' = 'mgDl',
): BloodSugarResult {
  if (testType !== 'fasting' && testType !== 'ogtt' && testType !== 'hba1c') {
    throw new Error('unknown blood-sugar test type');
  }
  // Zero is not a reading — a blank field used to become 0 and was
  // reported as "low sugar".
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('value must be a number above 0');
  }
  if (testType === 'hba1c') {
    if (unit !== 'mgDl') {
      throw new Error('HbA1c is entered as a percentage');
    }
    if (value > 20) {
      throw new Error('HbA1c must be a percentage above 0 and below 20');
    }
    const category: SugarCategory = value >= 6.5 ? 'diabetes' : value >= 5.7 ? 'prediabetes' : 'normal';
    return { testType, valueMgDl: value, valueMmolL: null, category };
  }
  const valueMgDl = unit === 'mmolL' ? mmolLToMgDl(value) : value;
  // Meters top out far below this; a bigger figure is a typo (or a
  // unit mix-up), not a reading to classify.
  if (!Number.isFinite(valueMgDl) || valueMgDl > 2000) {
    throw new Error('value looks too high — check the number and the unit');
  }
  let category: SugarCategory;
  // Below 70 mg/dL is the standard low-sugar alert level — it must
  // never be reported as "normal".
  if (valueMgDl < 70) {
    category = 'low';
  } else if (testType === 'fasting') {
    category = valueMgDl >= 126 ? 'diabetes' : valueMgDl >= 100 ? 'prediabetes' : 'normal';
  } else {
    category = valueMgDl >= 200 ? 'diabetes' : valueMgDl >= 140 ? 'prediabetes' : 'normal';
  }
  return { testType, valueMgDl, valueMmolL: mgDlToMmolL(valueMgDl), category };
}
