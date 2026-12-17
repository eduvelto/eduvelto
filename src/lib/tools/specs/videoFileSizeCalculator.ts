// Eduvelto — Video File Size Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// Estimated video file size from bitrate and duration:
// size (MB) = bitrate (Mbps) × duration (seconds) ÷ 8 (8 bits per byte).
// Assumes a constant bitrate that already includes audio.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22B). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 (depth22B).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const videoFileSizeCalculatorSpec: GeneratedToolSpec = {
  slug: 'video-file-size-calculator',
  category: 'video',
  titleBn: 'ভিডিও ফাইলের আকার ক্যালকুলেটর',
  titleEn: 'Video File Size Calculator',
  descriptionBn: 'বিটরেট ও সময়কাল থেকে ভিডিও ফাইলের আনুমানিক আকার মেগাবাইট বা গিগাবাইটে হিসাব করুন।',
  descriptionEn: 'Estimate a video file’s size in MB or GB from its bitrate and duration.',
  crumbBn: 'ভিডিও ফাইলের আকার',
  crumbEn: 'Video File Size',
  relatedSlugs: ['data-storage-converter', 'video-compressor', 'video-format-converter'],
  icon: 'filmConvert',
  keywords: [
    'video file size calculator', 'bitrate to file size', 'video size estimator',
    'ভিডিও ফাইলের আকার ক্যালকুলেটর', 'বিটরেট থেকে ফাইল সাইজ', 'video MB calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: আকার (MB) = বিটরেট (Mbps) × সময় (সেকেন্ড) ÷ ৮; ধ্রুব বিটরেট ধরা হয়েছে, যাতে অডিওও ধরা আছে (ডিসেম্বর ২০২৬)।',
    en: 'Formula: size (MB) = bitrate (Mbps) × duration (seconds) ÷ 8; assumes a constant bitrate that already includes audio (December 2026).',
  },
  fields: [
    {
      key: 'bitrate',
      kind: 'number',
      label: { bn: 'বিটরেট (Mbps)', en: 'Bitrate (Mbps)' },
      min: 0,
      step: 0.1,
      defaultValue: 8,
    },
    {
      key: 'duration',
      kind: 'number',
      label: { bn: 'সময়কাল (মিনিট)', en: 'Duration (minutes)' },
      min: 0,
      step: 0.1,
      defaultValue: 10,
    },
  ],
  example: { inputs: { bitrate: 8, duration: 10 }, headline: '600 MB' },
  compute: (inputs) => {
    const bitrate = num(inputs.bitrate);
    const durationMin = num(inputs.duration);
    if (!Number.isFinite(bitrate) || !Number.isFinite(durationMin)) {
      return {
        ok: false,
        error: {
          bn: 'বিটরেট ও সময়কাল ঠিকভাবে বসান।',
          en: 'Enter the bitrate and duration correctly.',
        },
      };
    }
    if (bitrate <= 0 || durationMin <= 0) {
      return {
        ok: false,
        error: {
          bn: 'বিটরেট ও সময়কাল দুটোই ০-এর বেশি হতে হবে।',
          en: 'The bitrate and duration must both be greater than 0.',
        },
      };
    }
    const seconds = durationMin * 60;
    const sizeMB = (bitrate * seconds) / 8;
    const sizeGB = sizeMB / 1024;
    if (!Number.isFinite(sizeMB)) {
      return {
        ok: false,
        error: {
          bn: 'বিটরেট ও সময় ঠিকভাবে বসান।',
          en: 'Enter the bitrate and duration correctly.',
        },
      };
    }
    return {
      ok: true,
      headline: sizeMB >= 1024 ? `${fmt(sizeGB)} GB` : `${fmt(sizeMB)} MB`,
      headlineLabel: { bn: 'ভিডিও ফাইলের আনুমানিক আকার', en: 'Estimated video file size' },
      tiles: [
        { label: { bn: 'মেগাবাইটে', en: 'In megabytes' }, value: `${fmt(sizeMB)} MB` },
        { label: { bn: 'গিগাবাইটে', en: 'In gigabytes' }, value: `${fmt(sizeGB)} GB` },
        { label: { bn: 'সময়কাল', en: 'Duration' }, value: `${fmt(seconds)} sec` },
      ],
      note: {
        bn: 'ভ্যারিয়েবল বিটরেটের ভিডিওতে আসল আকার কিছুটা কম-বেশি হতে পারে — এটি একটি আনুমানিক হিসাব।',
        en: 'A variable-bitrate video can come out a little smaller or larger — this is an estimate.',
      },
      copyText: `Video at ${fmt(bitrate)} Mbps for ${fmt(durationMin)} minutes = ${fmt(sizeMB)} MB (${fmt(sizeGB)} GB)`,
    };
  },
};
