// Eduvelto — Download Time Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Download time from file size and connection speed:
// seconds = size in MB × 8 ÷ speed in Mbps (8 bits per byte).
// 1 GB = 1,024 MB here.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth18C). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  if (n === 0) return '0';
  // Tiny non-zero results must not display as 0 (depth18C).
  if (Math.abs(n) < 0.01) return Math.abs(n) >= 1e-10 ? n.toLocaleString('en-US', { maximumFractionDigits: 10 }) : String(Number(n.toPrecision(4)));
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function fmtTime(totalSeconds: number): string {
  // Sub-second downloads must not headline as "0 sec" (depth18C).
  if (totalSeconds < 1) return `${fmt(totalSeconds)} sec`;
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h} hr ${m} min ${sec} sec`;
  if (m > 0) return `${m} min ${sec} sec`;
  return `${sec} sec`;
}

export const downloadTimeCalculatorSpec: GeneratedToolSpec = {
  slug: 'download-time-calculator',
  category: 'utility',
  titleBn: 'ডাউনলোড সময় ক্যালকুলেটর',
  titleEn: 'Download Time Calculator',
  descriptionBn: 'ফাইলের আকার ও ইন্টারনেটের গতি থেকে ডাউনলোড শেষ হতে কত সময় লাগবে, তা হিসাব করুন।',
  descriptionEn: 'Work out how long a download will take from the file size and your connection speed.',
  crumbBn: 'ডাউনলোড সময়',
  crumbEn: 'Download Time',
  relatedSlugs: ['data-transfer-speed-converter', 'data-storage-converter', 'internet-speed-test'],
  icon: 'bolt',
  keywords: [
    'download time calculator', 'how long to download', 'mbps to download time',
    'ডাউনলোড সময় ক্যালকুলেটর', 'ডাউনলোড কতক্ষণ লাগবে', 'file download time',
  ],
  sourceNote: {
    bn: 'সূত্র: সেকেন্ড = ফাইলের আকার (মেগাবাইট) × ৮ ÷ গতি (মেগাবিট/সেকেন্ড); ১ গিগাবাইট = ১,০২৪ মেগাবাইট (ডিসেম্বর ২০২৬)।',
    en: 'Formula: seconds = file size (MB) × 8 ÷ speed (Mbps); 1 GB = 1,024 MB (December 2026).',
  },
  fields: [
    {
      key: 'size',
      kind: 'number',
      label: { bn: 'ফাইলের আকার', en: 'File size' },
      min: 0,
      step: 0.01,
      defaultValue: 500,
    },
    {
      key: 'sizeUnit',
      kind: 'select',
      label: { bn: 'আকারের একক', en: 'Size unit' },
      options: [
        { value: 'MB', label: { bn: 'মেগাবাইট (MB)', en: 'Megabytes (MB)' } },
        { value: 'GB', label: { bn: 'গিগাবাইট (GB)', en: 'Gigabytes (GB)' } },
      ],
    },
    {
      key: 'speed',
      kind: 'number',
      label: { bn: 'ডাউনলোড গতি (Mbps)', en: 'Download speed (Mbps)' },
      min: 0,
      step: 0.1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { size: 500, sizeUnit: 'MB', speed: 10 }, headline: '6 min 40 sec' },
  compute: (inputs) => {
    const size = num(inputs.size);
    const speed = num(inputs.speed);
    const sizeUnit = typeof inputs.sizeUnit === 'string' ? inputs.sizeUnit : inputs.sizeUnit == null ? 'MB' : '';
    if (!Number.isFinite(size) || !Number.isFinite(speed) || (sizeUnit !== 'MB' && sizeUnit !== 'GB')) {
      return {
        ok: false,
        error: {
          bn: 'ফাইলের আকার ও গতি ঠিকভাবে বসান।',
          en: 'Enter the file size and speed correctly.',
        },
      };
    }
    if (size <= 0 || size > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'ফাইলের আকার ০-এর বেশি ও ১০,০০,০০০-এর মধ্যে হতে হবে।',
          en: 'The file size must be greater than 0 and at most 1,000,000.',
        },
      };
    }
    // Any positive speed is real (even below 0.01 Mbps); only the cap stays (depth18C).
    if (speed <= 0 || speed > 1000000) {
      return {
        ok: false,
        error: {
          bn: 'ডাউনলোড গতি ০-এর বেশি ও ১০,০০,০০০ Mbps-এর মধ্যে হতে হবে — গতি ০ হলে ডাউনলোড শেষ হবে না।',
          en: 'The download speed must be greater than 0 and at most 1,000,000 Mbps — at 0 speed the download never finishes.',
        },
      };
    }
    const sizeMB = sizeUnit === 'GB' ? size * 1024 : size;
    const seconds = (sizeMB * 8) / speed;
    if (!Number.isFinite(seconds)) {
      return {
        ok: false,
        error: {
          bn: 'গতির তুলনায় ফাইলটি অনেক বড় — ছোট ফাইল বা বেশি গতি বসান।',
          en: 'The file is too large for that speed — enter a smaller file or a higher speed.',
        },
      };
    }
    return {
      ok: true,
      headline: fmtTime(seconds),
      headlineLabel: { bn: 'ডাউনলোডের সময়', en: 'Download time' },
      tiles: [
        { label: { bn: 'মোট সেকেন্ড', en: 'Total seconds' }, value: `${fmt(seconds)} sec` },
        { label: { bn: 'ফাইলের আকার', en: 'File size' }, value: `${fmt(sizeMB)} MB` },
        { label: { bn: 'গতি', en: 'Speed' }, value: `${fmt(speed)} Mbps` },
      ],
      note: {
        bn: 'এটি একটি ধ্রুব গতির হিসাব — আসল ডাউনলোডে গতি ওঠানামা করলে সময় বেশি লাগতে পারে।',
        en: 'This assumes a steady speed — if the real speed fluctuates, the download can take longer.',
      },
      copyText: `Download of ${fmt(sizeMB)} MB at ${fmt(speed)} Mbps takes ${fmtTime(seconds)}`,
    };
  },
};
