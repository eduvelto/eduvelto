// Eduvelto — the 14 question banks on the store (4 Dec 2026, owner
// order "14 ta store a tule"): p12–p25 at ৳150 each (reference
// price removed 22 Dec 2026), in the listing order the owner
// approved. Every file is the final watermarked PDF copied from the
// Batch 1 dir (md5-verified); every lineBn opens with the exact
// Bangla bank title from the bank's SHOW-DOC.md. Practice questions
// only — never "বোর্ড প্রশ্ন" / "বিগত বছরের প্রশ্ন", never a
// verification label, never a pass guarantee. NO QUESTION COUNTS
// (owner rule 4 Dec 2026): no bank's copy states how many questions
// it holds — counts stay internal; prices + exam-pattern marks stay.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STORE_BDT, STORE_PRODUCTS, storeProductById, type StoreProductId } from '../store';

// A digit next to প্রশ্ন/MCQ/ব্যাংক/প্রোডাক্ট is a question/bank count
// (bn digits); a digit next to MCQs/questions/banks/products/papers/
// sets is one (ASCII digits). Digits next to নম্বর/marks/minutes are
// exam-pattern marks and times — those stay.
const BN_COUNT = /[০-৯]+\s*(টি\s*)?(প্রশ্ন|MCQ|ব্যাংক|প্রোডাক্ট)/;
const EN_COUNT = /[0-9]+\s*(MCQs?|questions?|banks?|products?|papers?|sets?)/i;

// id, Bangla title (SHOW-DOC), total exam-pattern marks (bn/en —
// null where the bank has no official pattern), pdf file.
const BANKS: [StoreProductId, string, string | null, string | null, string][] = [
  ['p12', '১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক', null, null, 'p12-841440bec27e90e2a136.pdf'],
  ['p13', 'বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক', '২০০ নম্বর', '200 marks', 'p13-7f98558130ae7b5153cf.pdf'],
  ['p14', 'ব্যাংক নিয়োগ প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p14-23bc17f4723948cf2080.pdf'],
  ['p15', 'এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p15-878c22e49f46ca0101e4.pdf'],
  ['p16', 'মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p16-39beb015a164a85f3751.pdf'],
  ['p17', 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p17-3a31b8fc232fdf965955.pdf'],
  ['p18', 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p18-137e1cc9b0a2ca3b25f1.pdf'],
  ['p19', 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p19-08c4fe33ae1e29431e71.pdf'],
  ['p20', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '৯০ নম্বর', '90 marks', 'p20-6636057ce677f7d89eb0.pdf'],
  ['p21', 'গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p21-6e1ba0af78df465a1407.pdf'],
  ['p22', 'কুয়েট (KUET) ভর্তি প্রশ্নব্যাংক', '৫০০ নম্বর', '500 marks', 'p22-b3d81aa8c640b106e0af.pdf'],
  ['p23', 'মেডিকেল (MBBS/BDS) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p23-c24233cbcd8dc058f203.pdf'],
  ['p24', 'নার্সিং (বিএসসি) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p24-e2af94e40e067da54b10.pdf'],
  ['p25', 'জাতীয় বিশ্ববিদ্যালয় (NU) অনার্স (বিজ্ঞান) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p25-e041176e3882748a7759.pdf'],
];

describe('the 14 question banks (p12–p25)', () => {
  it('are listed in the approved order, ৳150 each, no market price', () => {
    expect(STORE_PRODUCTS).toHaveLength(118);
    const ids = STORE_PRODUCTS.map((p) => p.id);
    expect(ids.slice(7, 21)).toEqual(BANKS.map(([id]) => id));
    for (const [id] of BANKS) {
      expect(STORE_BDT[id]).toBe(150);
      expect(storeProductById(id)).not.toHaveProperty('marketPriceBdt');
    }
  });

  it('each sells its own watermarked PDF file, which exists', () => {
    for (const [id, , , , file] of BANKS) {
      const p = storeProductById(id);
      expect(p.pdfPath).toBe(`/products/${file}`);
      expect(p.pdfFilename.endsWith('.pdf')).toBe(true);
      expect(existsSync(resolve(__dirname, `../../../public${p.pdfPath}`))).toBe(true);
    }
  });

  it('each lineBn opens with the exact Bangla bank title + pattern marks', () => {
    for (const [id, title, marksBn, marksEn] of BANKS) {
      const p = storeProductById(id);
      expect(p.lineBn.startsWith(title)).toBe(true);
      if (marksBn) expect(p.lineBn).toContain(marksBn);
      if (marksEn) expect(p.lineEn).toContain(marksEn);
    }
  });

  it('never states a question count or a bank count', () => {
    for (const [id] of BANKS) {
      const p = storeProductById(id);
      const text = p.nameEn + p.lineBn + p.lineEn;
      expect(text).not.toMatch(BN_COUNT);
      expect(text).not.toMatch(EN_COUNT);
    }
  });

  it('never uses the forbidden wording or a verification label', () => {
    for (const [id] of BANKS) {
      const p = storeProductById(id);
      const text = p.nameEn + p.lineBn + p.lineEn;
      expect(text).not.toContain('বোর্ড প্রশ্ন');
      expect(text).not.toContain('বিগত বছরের প্রশ্ন');
      expect(text).not.toContain('যাচাইকৃত');
      expect(text).not.toContain('Verified');
      expect(text).not.toContain('পাসের নিশ্চয়তা');
    }
  });

  it('the store display order appends p12–p25 after the existing seven', () => {
    const src = readFileSync(resolve(__dirname, '../../pages/StorePage.tsx'), 'utf8');
    const m = src.match(/STORE_DISPLAY_ORDER[^=]*=\s*\[([^\]]+)\]/);
    expect(m).not.toBeNull();
    const order = (m?.[1] ?? '').replace(/['\s]/g, '').split(',').filter(Boolean);
    expect(order).toEqual(['p115', 'p116', 'p117', 'p118', 'p119', 'p120', 'p121', 'p122', 'p123', 'p124', 'p125', 'p126', 'p127', 'p128', 'p129', 'p111', 'p112', 'p113', 'p114', 'p110', 'p109', 'p108', 'p107', 'p106', 'p105', 'p104', 'p103', 'p102', 'p101', 'p100', 'p99', 'p98', 'p97', 'p96', 'p95', 'p94', 'p93', 'p92', 'p91', 'p83', 'p82', 'p81', 'p80', 'p79', 'p78', 'p77', 'p76', 'p75', 'p74', 'p73', 'p72', 'p71', 'p70', 'p69', 'p68', 'p67', 'p66', 'p65', 'p64', 'p63', 'p62', 'p61', 'p60', 'p59', 'p53', 'p54', 'p55', 'p56', 'p57', 'p58', 'p49', 'p50', 'p51', 'p52', 'p48', 'p46', 'p47', 'p34', 'p41', 'p42', 'p43', 'p44', 'p45', 'p40', 'p37', 'p38', 'p39', 'p35', 'p36', 'p31', 'p32', 'p33', 'p9', 'p10', 'p11', 'p3', 'p5', 'p7', 'p8',
      'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20',
      'p21', 'p22', 'p23', 'p24', 'p25', 'p26', 'p27', 'p28', 'p29', 'p30']);
  });

  // The homepage used to feature the three newest banks (p12–p14);
  // since the 5 written banks listed (4 Dec 2026) it features
  // p26–p28 instead — those assertions now live in
  // storeWrittenBanks.test.ts.
});
