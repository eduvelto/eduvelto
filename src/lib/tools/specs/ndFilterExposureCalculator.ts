// Eduvelto — ND Filter Exposure Calculator (generated tool, 17 Dec 2026).
//
// Each ND stop halves the light, so the shutter must stay open twice
// as long per stop: new shutter time = base time × 2^stops. The ND
// number is 2^stops (ND64 = 6 stops). Standard shutter speeds are
// nominal camera markings, so shifting along the standard scale
// gives the nominal result a camera dial shows (1/60 + 6 stops = 1s);
// the exact seconds are shown in a tile as well.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth23B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

// Nominal standard shutter scale, fastest to slowest. `seconds` is
// the nominal value of the marking (1/60 = 1/60 s, 15 = 15 s).
const STANDARD_SPEEDS: { key: string; label: string; seconds: number }[] = [
  { key: '1/8000', label: '1/8000s', seconds: 1 / 8000 },
  { key: '1/4000', label: '1/4000s', seconds: 1 / 4000 },
  { key: '1/2000', label: '1/2000s', seconds: 1 / 2000 },
  { key: '1/1000', label: '1/1000s', seconds: 1 / 1000 },
  { key: '1/500', label: '1/500s', seconds: 1 / 500 },
  { key: '1/250', label: '1/250s', seconds: 1 / 250 },
  { key: '1/125', label: '1/125s', seconds: 1 / 125 },
  { key: '1/60', label: '1/60s', seconds: 1 / 60 },
  { key: '1/30', label: '1/30s', seconds: 1 / 30 },
  { key: '1/15', label: '1/15s', seconds: 1 / 15 },
  { key: '1/8', label: '1/8s', seconds: 1 / 8 },
  { key: '1/4', label: '1/4s', seconds: 1 / 4 },
  { key: '1/2', label: '1/2s', seconds: 1 / 2 },
  { key: '1', label: '1s', seconds: 1 },
  { key: '2', label: '2s', seconds: 2 },
  { key: '4', label: '4s', seconds: 4 },
  { key: '8', label: '8s', seconds: 8 },
  { key: '15', label: '15s', seconds: 15 },
  { key: '30', label: '30s', seconds: 30 },
  { key: '60', label: '60s', seconds: 60 },
];

function fmt(n: number, digits = 2): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth23B).
  const a = Math.abs(n);
  const d =
    n !== 0 && a < 10 ** -digits
      ? Math.min(15, Math.max(digits, Math.ceil(-Math.log10(a)) + 2))
      : digits;
  return n.toLocaleString('en-US', { maximumFractionDigits: d });
}

/** Human shutter label for an exact time in seconds. */
export function formatShutterTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  if (seconds <= 0.5) return `1/${Math.round(1 / seconds)}s`;
  if (seconds < 60) return `${fmt(seconds)}s`;
  // Round the leftover seconds first and carry 60s into the minutes,
  // so 119.6s reads "2 min", never "1 min 60s" (depth23B).
  let minutes = Math.floor(seconds / 60);
  let rest = Math.round(seconds - minutes * 60);
  if (rest === 60) {
    minutes += 1;
    rest = 0;
  }
  if (minutes < 60) {
    return rest === 0 ? `${minutes} min` : `${minutes} min ${rest}s`;
  }
  const hours = Math.floor(minutes / 60);
  const restMin = minutes - hours * 60;
  return restMin === 0 ? `${hours} hr` : `${hours} hr ${restMin} min`;
}

export const ndFilterExposureCalculatorSpec: GeneratedToolSpec = {
  slug: 'nd-filter-exposure-calculator',
  category: 'image',
  titleBn: 'ND ফিল্টার এক্সপোজার ক্যালকুলেটর',
  titleEn: 'ND Filter Exposure Calculator',
  descriptionBn: 'ক্যামেরার শাটার স্পিড ও ND ফিল্টারের স্টপ বসিয়ে নতুন শাটার স্পিড ও ND নম্বর বের করুন।',
  descriptionEn: 'Enter your base shutter speed and ND filter stops to get the new shutter speed and ND number.',
  crumbBn: 'ND ফিল্টার এক্সপোজার',
  crumbEn: 'ND Filter Exposure',
  relatedSlugs: ['aspect-ratio-calculator', 'image-resizer', 'image-compressor'],
  icon: 'filter',
  keywords: [
    'nd filter calculator', 'nd filter shutter speed calculator', 'long exposure calculator',
    'ND ফিল্টার ক্যালকুলেটর', 'লং এক্সপোজার শাটার স্পিড', 'ND64 কত স্টপ',
  ],
  sourceNote: {
    bn: 'সূত্র: নতুন শাটার সময় = আগের সময় × ২^স্টপ; ND নম্বর = ২^স্টপ (ডিসেম্বর ২০২৬)।',
    en: 'Formula: new shutter time = base time × 2^stops; ND number = 2^stops (December 2026).',
  },
  fields: [
    {
      key: 'baseSpeed',
      kind: 'select',
      label: { bn: 'ফিল্টার ছাড়া শাটার স্পিড', en: 'Shutter speed without the filter' },
      hint: {
        bn: 'ক্যামেরায় মাপা স্পিড বেছে নিন; তালিকায় না থাকলে শেষের অপশন বেছে সেকেন্ডে লিখুন।',
        en: 'Pick the metered speed, or choose the last option and type it in seconds.',
      },
      // 1/60 first so the page opens on the worked example.
      options: [
        ...STANDARD_SPEEDS.filter((s) => s.key === '1/60').map((s) => ({
          value: s.key,
          label: { bn: s.label, en: s.label },
        })),
        ...STANDARD_SPEEDS.filter((s) => s.key !== '1/60').map((s) => ({
          value: s.key,
          label: { bn: s.label, en: s.label },
        })),
        { value: 'custom', label: { bn: 'নিজে সেকেন্ডে লিখব', en: 'Type it in seconds' } },
      ],
    },
    {
      key: 'customSeconds',
      kind: 'number',
      label: { bn: 'নিজের শাটার সময় (সেকেন্ড)', en: 'Your shutter time (seconds)' },
      hint: {
        bn: 'শুধু ওপরের তালিকায় “নিজে সেকেন্ডে লিখব” বাছলেই লাগবে; যেমন ০.৫ মানে আধা সেকেন্ড।',
        en: 'Only used when you pick “Type it in seconds” above; 0.5 means half a second.',
      },
      min: 0,
      max: 3600,
      step: 0.001,
      defaultValue: 0,
    },
    {
      key: 'stops',
      kind: 'select',
      label: { bn: 'ND ফিল্টারের স্টপ', en: 'ND filter stops' },
      hint: {
        bn: 'ফিল্টারে ND64 লেখা থাকলে ৬ স্টপ, ND1000 হলে প্রায় ১০ স্টপ।',
        en: 'A filter marked ND64 is 6 stops; ND1000 is about 10 stops.',
      },
      // 6 stops first so the page opens on the worked example.
      options: [6, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => ({
        value: String(n),
        label: { bn: `${n} স্টপ (ND${2 ** n})`, en: `${n} stops (ND${2 ** n})` },
      })),
    },
  ],
  example: {
    inputs: { baseSpeed: '1/60', customSeconds: 0, stops: '6' },
    headline: '1s',
  },
  compute: (inputs) => {
    const baseSpeed = typeof inputs.baseSpeed === 'string' ? inputs.baseSpeed : '';
    const customSeconds = num(inputs.customSeconds);
    const stops = num(inputs.stops);
    if (!Number.isInteger(stops) || stops < 1 || stops > 16) {
      return {
        ok: false,
        error: {
          bn: 'স্টপ ১ থেকে ১৬-এর মধ্যে বেছে নিন।',
          en: 'Choose stops between 1 and 16.',
        },
      };
    }
    const factor = 2 ** stops;
    let baseSeconds: number;
    let headline: string;
    if (baseSpeed === 'custom') {
      if (!Number.isFinite(customSeconds) || customSeconds <= 0 || customSeconds > 3600) {
        return {
          ok: false,
          error: {
            bn: 'শাটার সময় সেকেন্ডে ০-এর বেশি ও ৩৬০০-এর মধ্যে লিখুন।',
            en: 'Enter a shutter time in seconds, above 0 and up to 3600.',
          },
        };
      }
      baseSeconds = customSeconds;
      headline = formatShutterTime(baseSeconds * factor);
    } else {
      const index = STANDARD_SPEEDS.findIndex((s) => s.key === baseSpeed);
      if (index === -1) {
        return {
          ok: false,
          error: {
            bn: 'শাটার স্পিডের তালিকা থেকে একটি বেছে নিন।',
            en: 'Pick a shutter speed from the list.',
          },
        };
      }
      baseSeconds = STANDARD_SPEEDS[index].seconds;
      const shifted = STANDARD_SPEEDS[index + stops];
      headline = shifted ? shifted.label : formatShutterTime(baseSeconds * factor);
    }
    const exactSeconds = baseSeconds * factor;
    const lightPercent = 100 / factor;
    return {
      ok: true,
      headline,
      headlineLabel: { bn: 'ফিল্টারসহ নতুন শাটার স্পিড', en: 'New shutter speed with the filter' },
      tiles: [
        { label: { bn: 'ND নম্বর', en: 'ND number' }, value: `ND${factor}` },
        { label: { bn: 'হুবহু সময় (সেকেন্ড)', en: 'Exact time (seconds)' }, value: `${fmt(exactSeconds, exactSeconds < 1 ? 4 : 2)}s` },
        { label: { bn: 'আলো কমবে', en: 'Light reduced to' }, value: `${fmt(lightPercent)}%` },
        { label: { bn: 'অপটিক্যাল ডেনসিটি', en: 'Optical density' }, value: fmt(stops * 0.30103, 1) },
      ],
      note: {
        bn: 'ক্যামেরার স্ট্যান্ডার্ড স্পিডগুলো নামমাত্র মান — ১/৬০-এর সঙ্গে ৬ স্টপ যোগ হলে ক্যামেরায় ১ সেকেন্ডই বসাবেন, যদিও হুবহু হিসাব ১.০৭ সেকেন্ড। লম্বা এক্সপোজারে ট্রাইপড ব্যবহার করুন এবং ক্যামেরার বাল্ব মোড লাগলে টাইমার ধরে রাখুন।',
        en: 'Standard camera speeds are nominal markings — 1/60 plus 6 stops is set as 1 second on the camera, even though the exact figure is 1.07 seconds. Use a tripod for long exposures and a timer if your camera needs bulb mode.',
      },
      copyText: `ND filter: base ${baseSpeed === 'custom' ? `${fmt(baseSeconds, 4)}s` : `${baseSpeed}s`} + ${stops} stops (ND${factor}) = ${headline} (exact ${fmt(exactSeconds)}s).`,
    };
  },
};
