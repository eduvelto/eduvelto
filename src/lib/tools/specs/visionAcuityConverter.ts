// Eduvelto — Vision Acuity Converter (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Snellen 20/x converts to decimal acuity = 20 / x, and logMAR =
// −log10(decimal). For example, 20/40 gives decimal 0.50 and
// logMAR 0.30. This is a unit conversion only — not a substitute
// for an eye test.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const visionAcuityConverterSpec: GeneratedToolSpec = {
  slug: 'vision-acuity-converter',
  category: 'health',
  titleBn: 'দৃষ্টিশক্তি রূপান্তরকারী',
  titleEn: 'Vision Acuity Converter',
  descriptionBn: 'স্নেলেন ভগ্নাংশ বসিয়ে দৃষ্টিশক্তিকে দশমিক ও লগমার এককে রূপান্তর করুন।',
  descriptionEn: 'Enter a Snellen fraction to convert your vision acuity into decimal and logMAR values.',
  crumbBn: 'দৃষ্টিশক্তি',
  crumbEn: 'Vision Acuity',
  relatedSlugs: ['lab-test-result-checker', 'bmi-calculator', 'ideal-weight-calculator'],
  icon: 'gauge',
  keywords: [
    'vision acuity converter', 'Snellen to logMAR', 'Snellen to decimal acuity',
    'দৃষ্টিশক্তি রূপান্তর', 'স্নেলেন লগমার',
  ],
  sourceNote: {
    bn: 'সূত্র: স্নেলেন ২০/x থেকে দশমিক = ২০ ÷ x, লগমার = −log10(দশমিক) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: from Snellen 20/x, decimal = 20 ÷ x and logMAR = −log10(decimal) (December 2026).',
  },
  fields: [
    {
      key: 'snellenDenominator',
      kind: 'select',
      label: { bn: 'স্নেলেন ভগ্নাংশের হর (২০/x)', en: 'Snellen denominator (20/x)' },
      options: [
        { value: '20', label: { bn: '২০ (২০/২০)', en: '20 (20/20)' } },
        { value: '25', label: { bn: '২৫ (২০/২৫)', en: '25 (20/25)' } },
        { value: '30', label: { bn: '৩০ (২০/৩০)', en: '30 (20/30)' } },
        { value: '40', label: { bn: '৪০ (২০/৪০)', en: '40 (20/40)' } },
        { value: '50', label: { bn: '৫০ (২০/৫০)', en: '50 (20/50)' } },
        { value: '60', label: { bn: '৬০ (২০/৬০)', en: '60 (20/60)' } },
        { value: '70', label: { bn: '৭০ (২০/৭০)', en: '70 (20/70)' } },
        { value: '80', label: { bn: '৮০ (২০/৮০)', en: '80 (20/80)' } },
        { value: '100', label: { bn: '১০০ (২০/১০০)', en: '100 (20/100)' } },
        { value: '200', label: { bn: '২০০ (২০/২০০)', en: '200 (20/200)' } },
      ],
    },
  ],
  example: { inputs: { snellenDenominator: '40' }, headline: '0.50' },
  compute: (inputs) => {
    const denom =
      typeof inputs.snellenDenominator === 'number'
        ? inputs.snellenDenominator
        : (parseLocalizedNumber(typeof inputs.snellenDenominator === 'string' ? inputs.snellenDenominator : '') ?? Number.NaN);
    const allowed = [20, 25, 30, 40, 50, 60, 70, 80, 100, 200];
    if (!Number.isFinite(denom) || !allowed.includes(denom)) {
      return {
        ok: false,
        error: {
          bn: 'তালিকা থেকে একটি স্নেলেন মান বাছুন।',
          en: 'Pick a Snellen value from the list.',
        },
      };
    }
    const decimal = 20 / denom;
    const logMar = -Math.log10(decimal);
    return {
      ok: true,
      headline: decimal.toFixed(2),
      headlineLabel: { bn: 'দশমিক দৃষ্টিশক্তি', en: 'Decimal acuity' },
      tiles: [
        { label: { bn: 'দশমিক দৃষ্টিশক্তি', en: 'Decimal acuity' }, value: decimal.toFixed(2) },
        { label: { bn: 'লগমার', en: 'logMAR' }, value: logMar.toFixed(2) },
        { label: { bn: 'স্নেলেন ভগ্নাংশ', en: 'Snellen fraction' }, value: `20/${fmt(denom)}` },
      ],
      note: {
        bn: 'এটি শুধু এককের রূপান্তর — চোখের পরীক্ষার বিকল্প নয়। চোখ নিয়ে কোনো চিন্তা থাকলে চক্ষু চিকিৎসকের কাছে যান।',
        en: 'This is only a unit conversion — not a substitute for an eye test. If you have any concern about your eyes, see an eye doctor.',
      },
      copyText: `Vision acuity: Snellen 20/${fmt(denom)} = decimal ${decimal.toFixed(2)}, logMAR ${logMar.toFixed(2)}.`,
    };
  },
};
