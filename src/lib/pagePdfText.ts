// Eduvelto — plain-text bodies for page PDF downloads (22 Dec 2026,
// Lane D). Pure string builders only: the actual PDF is produced by
// the existing engine (buildTextPdf in src/lib/tools/textPdf.ts —
// Bangla lines rendered with the Bangla canvas font) and saved via
// the existing downloadBlob (src/lib/tools/pdfSample.ts, native-app
// aware). No fabricated files: every line below comes from data the
// page already shows the visitor.

import type { CurrentAffairsItem } from './currentAffairs';

export type PagePdfLang = 'bn' | 'en';

function bnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export interface CircularPdfInput {
  title: string;
  /** Label/value rows exactly as shown on the circular page. */
  rows: { label: string; value: string }[];
  eligibilityHeading: string;
  eligibility: string;
  excerptHeading?: string;
  excerpt?: string | null;
  verificationLine: string;
  officialUrl: string;
  lang: PagePdfLang;
}

/** PDF body for one job circular — same facts as the detail page. */
export function circularPdfText(input: CircularPdfInput): string {
  const lines: string[] = [];
  for (const row of input.rows) {
    if (row.value.trim()) lines.push(`${row.label}: ${row.value}`);
  }
  lines.push('', input.eligibilityHeading, input.eligibility);
  if (input.excerpt && input.excerpt.trim()) {
    lines.push('', input.excerptHeading ?? '', input.excerpt.trim());
  }
  lines.push('', input.verificationLine);
  lines.push(
    input.lang === 'bn'
      ? `মূল বিজ্ঞপ্তি (অফিসিয়াল উৎস): ${input.officialUrl}`
      : `Original circular (official source): ${input.officialUrl}`,
  );
  lines.push(
    input.lang === 'bn'
      ? 'আবেদনের আগে মূল বিজ্ঞপ্তিটি অফিসিয়াল উৎসে দেখে নিন — এই PDF Eduvelto পেজের তথ্যের কপি মাত্র।'
      : 'Check the original circular at the official source before applying — this PDF is only a copy of the Eduvelto page.',
  );
  lines.push('', 'Eduvelto — eduvelto.com');
  return lines.join('\n');
}

export interface PracticePdfQuestion {
  questionText: string;
  options: { letter: string; text: string }[];
  correctLetter: string;
  explanation: string;
}

export interface PracticePdfInput {
  /** e.g. chapter name — shown as the PDF title by the caller. */
  badge: string;
  questions: PracticePdfQuestion[];
  lang: PagePdfLang;
}

/**
 * PDF body for one practice chapter: questions first (printable as a
 * worksheet), then a separate answer key with explanations at the
 * end so the sheet can be attempted before checking.
 */
export function practicePdfText(input: PracticePdfInput): string {
  const { lang } = input;
  const num = (n: number) => (lang === 'bn' ? bnDigits(n) : String(n));
  const lines: string[] = [input.badge, ''];
  input.questions.forEach((q, i) => {
    lines.push(`${lang === 'bn' ? 'প্রশ্ন' : 'Question'} ${num(i + 1)}: ${q.questionText}`);
    for (const o of q.options) lines.push(`  ${o.letter}. ${o.text}`);
    lines.push('');
  });
  lines.push(lang === 'bn' ? 'উত্তরমালা ও ব্যাখ্যা' : 'Answer key and explanations', '');
  input.questions.forEach((q, i) => {
    const correct = q.options.find((o) => o.letter === q.correctLetter);
    lines.push(
      `${num(i + 1)}. ${lang === 'bn' ? 'সঠিক উত্তর' : 'Correct answer'}: ${q.correctLetter}${correct ? ` — ${correct.text}` : ''}`,
    );
    if (q.explanation.trim()) {
      lines.push(`   ${lang === 'bn' ? 'ব্যাখ্যা' : 'Explanation'}: ${q.explanation.trim()}`);
    }
    lines.push('');
  });
  lines.push('Eduvelto — eduvelto.com');
  return lines.join('\n');
}

export interface CurrentAffairsPdfInput {
  /** Localised list date, e.g. "২২ ডিসেম্বর ২০২৬". */
  dateLabel: string;
  items: CurrentAffairsItem[];
  lang: PagePdfLang;
}

/** PDF body for the Daily Current Affairs list, sources included. */
export function currentAffairsPdfText(input: CurrentAffairsPdfInput): string {
  const { lang } = input;
  const lines: string[] = [
    lang === 'bn'
      ? `প্রতিদিনের সাম্প্রতিক তথ্য — ${input.dateLabel}`
      : `Daily Current Affairs — ${input.dateLabel}`,
    '',
  ];
  input.items.forEach((item, i) => {
    const n = lang === 'bn' ? bnDigits(i + 1) : String(i + 1);
    lines.push(`${n}. ${lang === 'bn' ? item.headlineBn : item.headlineEn}`);
    lines.push(`   ${lang === 'bn' ? item.summaryBn : item.summaryEn}`);
    lines.push(
      lang === 'bn'
        ? `   উৎস: ${item.sourceNameBn} (${item.sourceUrl}) · যাচাই: ${item.verifiedDate}`
        : `   Source: ${item.sourceNameEn} (${item.sourceUrl}) · Verified: ${item.verifiedDate}`,
    );
    lines.push('');
  });
  lines.push('Eduvelto — eduvelto.com');
  return lines.join('\n');
}

/** Safe ASCII file stem for a downloaded PDF. */
export function pdfFileName(stem: string): string {
  const safe = stem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${safe || 'eduvelto'}.pdf`;
}
