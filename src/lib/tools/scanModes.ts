// Eduvelto — Doc Scanner scan presets (v0.2.8, audit Phase 2 / S6).
//
// Presets are aspect + filter + crop suggestions, NOT fake
// detection: they set the camera overlay's target aspect and the
// page's initial filter/crop; the user still confirms the edges.
// Labels say "by size", never "detected" unless detection ran.
// Book spread-splitting is NOT promised — a spread is one photo.
//
// Sizes (mm, width × height): Passport 125×88 (1.42), ID / Driving
// Licence 85.6×54 (1.586, ISO/IEC 7810 ID-1), Business Card 89×51
// (1.745). Receipt is tall with a free ratio + B&W default; Book is
// a free ratio + shadow-removal default.

import type { ScanFilter } from './scanToPdf';

/** Scan preset id (also the app scanner mode). */
export type ScanPresetId = 'document' | 'id-card' | 'passport' | 'business-card' | 'receipt' | 'book';

export interface ScanPreset {
  id: ScanPresetId;
  labelBn: string;
  labelEn: string;
  /** Width ÷ height the overlay guides by size; null = free ratio. */
  aspect: number | null;
  /** Filter applied to new pages under this preset. */
  filter: ScanFilter;
  /** Shadow-removal on for new pages under this preset. */
  shadowRemoval: boolean;
  /** Honest one-line note (shown under the picker). */
  noteBn: string;
  noteEn: string;
}

export const SCAN_PRESETS: ScanPreset[] = [
  {
    id: 'document',
    labelBn: 'ডকুমেন্ট',
    labelEn: 'Document',
    aspect: null,
    filter: 'original',
    shadowRemoval: false,
    noteBn: 'যেকোনো কাগজ — মুক্ত অনুপাত।',
    noteEn: 'Any paper — free ratio.',
  },
  {
    id: 'id-card',
    labelBn: 'আইডি / ড্রাইভিং লাইসেন্স',
    labelEn: 'ID / Driving Licence',
    aspect: 85.6 / 54,
    filter: 'original',
    shadowRemoval: false,
    noteBn: 'আকার অনুযায়ী ৮৫.৬×৫৪ মিমি — কার্ডের কিনারা নিজে মিলিয়ে নিন।',
    noteEn: 'By size 85.6×54 mm — line the card edges up yourself.',
  },
  {
    id: 'passport',
    labelBn: 'পাসপোর্ট',
    labelEn: 'Passport',
    aspect: 125 / 88,
    filter: 'original',
    shadowRemoval: false,
    noteBn: 'আকার অনুযায়ী ১২৫×৮৮ মিমি — পাতার কিনারা নিজে মিলিয়ে নিন।',
    noteEn: 'By size 125×88 mm — line the page edges up yourself.',
  },
  {
    id: 'business-card',
    labelBn: 'বিজনেস কার্ড',
    labelEn: 'Business Card',
    aspect: 89 / 51,
    filter: 'original',
    shadowRemoval: false,
    noteBn: 'আকার অনুযায়ী ৮৯×৫১ মিমি — কার্ডের কিনারা নিজে মিলিয়ে নিন।',
    noteEn: 'By size 89×51 mm — line the card edges up yourself.',
  },
  {
    id: 'receipt',
    labelBn: 'রসিদ',
    labelEn: 'Receipt',
    aspect: null,
    filter: 'bw',
    shadowRemoval: false,
    noteBn: 'লম্বা রসিদ — সাদা-কালো ডিফল্ট, অনুপাত মুক্ত।',
    noteEn: 'Tall receipt — black & white by default, free ratio.',
  },
  {
    id: 'book',
    labelBn: 'বই',
    labelEn: 'Book',
    aspect: null,
    filter: 'original',
    shadowRemoval: true,
    noteBn: 'বইয়ের পাতা — ছায়া দূর করা চালু। দুই পাতার ছড়ানো ছবি এক পাতাই থাকে, আলাদা করা হয় না।',
    noteEn: 'Book page — shadow removal on. A two-page spread stays one photo, it is not split.',
  },
];

/** Look a preset up by id; unknown ids fall back to Document. Pure. */
export function scanPresetById(id: ScanPresetId | string | null | undefined): ScanPreset {
  return SCAN_PRESETS.find((p) => p.id === id) ?? SCAN_PRESETS[0];
}
