// Eduvelto — page PDF text builders (22 Dec 2026, Lane D). The PDF
// bodies must carry exactly the facts the page shows — official
// source link and verification state for circulars, questions before
// the answer key for practice, source + verified date per current
// affairs bullet.
import { describe, expect, it } from 'vitest';
import {
  circularPdfText,
  currentAffairsPdfText,
  pdfFileName,
  practicePdfText,
} from '../pagePdfText';
import { CURRENT_AFFAIRS_ITEMS } from '../currentAffairs';

describe('circularPdfText', () => {
  it('includes rows, eligibility, excerpt, verification and official URL', () => {
    const text = circularPdfText({
      title: 'সহকারী শিক্ষক নিয়োগ',
      rows: [
        { label: 'সার্কুলার নম্বর', value: '১২৩/২০২৬' },
        { label: 'আবেদনের শেষ তারিখ', value: '২০ জানুয়ারি ২০২৭' },
        { label: 'খালি', value: '  ' },
      ],
      eligibilityHeading: 'যোগ্যতার সারাংশ',
      eligibility: 'স্নাতক পাস।',
      excerptHeading: 'বিজ্ঞপ্তির মূল অংশ',
      excerpt: 'মূল অংশের লেখা।',
      verificationLine: 'সরকারি উৎসে যাচাইকৃত',
      officialUrl: 'https://example.gov.bd/circular.pdf',
      lang: 'bn',
    });
    expect(text).toContain('সার্কুলার নম্বর: ১২৩/২০২৬');
    expect(text).toContain('যোগ্যতার সারাংশ\nস্নাতক পাস।');
    expect(text).toContain('মূল অংশের লেখা।');
    expect(text).toContain('সরকারি উৎসে যাচাইকৃত');
    expect(text).toContain('https://example.gov.bd/circular.pdf');
    expect(text).not.toContain('খালি:');
  });

  it('omits the excerpt section when there is no stored copy', () => {
    const text = circularPdfText({
      title: 'Post',
      rows: [],
      eligibilityHeading: 'Eligibility summary',
      eligibility: 'Graduate.',
      excerpt: null,
      verificationLine: 'Not verified',
      officialUrl: 'https://example.gov.bd/x',
      lang: 'en',
    });
    expect(text).toContain('Not verified');
    expect(text).toContain('Original circular (official source): https://example.gov.bd/x');
  });
});

describe('practicePdfText', () => {
  const questions = [
    {
      questionText: 'বাংলাদেশের রাজধানী কোনটি?',
      options: [
        { letter: 'A', text: 'ঢাকা' },
        { letter: 'B', text: 'চট্টগ্রাম' },
      ],
      correctLetter: 'A',
      explanation: 'ঢাকা বাংলাদেশের রাজধানী।',
    },
  ];

  it('puts questions before the answer key with explanations (bn)', () => {
    const text = practicePdfText({ badge: 'অনুশীলন প্রশ্ন', questions, lang: 'bn' });
    const qAt = text.indexOf('প্রশ্ন ১: বাংলাদেশের রাজধানী কোনটি?');
    const keyAt = text.indexOf('উত্তরমালা ও ব্যাখ্যা');
    expect(qAt).toBeGreaterThanOrEqual(0);
    expect(keyAt).toBeGreaterThan(qAt);
    expect(text).toContain('A. ঢাকা');
    expect(text).toContain('সঠিক উত্তর: A — ঢাকা');
    expect(text).toContain('ব্যাখ্যা: ঢাকা বাংলাদেশের রাজধানী।');
    // The answer must not leak into the question section.
    expect(text.slice(0, keyAt)).not.toContain('সঠিক উত্তর');
  });

  it('renders the English variant', () => {
    const text = practicePdfText({ badge: 'Practice', questions, lang: 'en' });
    expect(text).toContain('Question 1:');
    expect(text).toContain('Answer key and explanations');
  });
});

describe('currentAffairsPdfText', () => {
  it('carries every bullet with its source and verified date', () => {
    const text = currentAffairsPdfText({
      dateLabel: '২২ ডিসেম্বর ২০২৬',
      items: CURRENT_AFFAIRS_ITEMS,
      lang: 'bn',
    });
    for (const item of CURRENT_AFFAIRS_ITEMS) {
      expect(text).toContain(item.headlineBn);
      expect(text).toContain(item.sourceUrl);
      expect(text).toContain(`যাচাই: ${item.verifiedDate}`);
    }
  });
});

describe('pdfFileName', () => {
  it('makes a safe ascii .pdf name', () => {
    expect(pdfFileName('eduvelto-practice-acad-class-6-eng-unit-1')).toBe(
      'eduvelto-practice-acad-class-6-eng-unit-1.pdf',
    );
    expect(pdfFileName('Eduvelto Circular / 123')).toBe('eduvelto-circular-123.pdf');
    expect(pdfFileName('বাংলা')).toBe('eduvelto.pdf');
  });
});
