// Eduvelto — the 14 question banks on the store (4 Dec 2026, owner
// order "14 ta store a tule"): p12–p25 at ৳150 each (বাজার মূল্য
// ৳500, the 70% rule, exact), in the listing order the owner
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
  ['p12', '১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক', null, null, 'p12-f33fce637082113781d7bd9b.pdf'],
  ['p13', 'বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক', '২০০ নম্বর', '200 marks', 'p13-680fc38cbb40d64a96a3edd8.pdf'],
  ['p14', 'ব্যাংক নিয়োগ প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p14-f91fa997113aec0ff992d5ed.pdf'],
  ['p15', 'এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p15-2bd61c2a138f30ea0dd65ec3.pdf'],
  ['p16', 'মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p16-809905105ede6d64c7cd80f7.pdf'],
  ['p17', 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p17-4b15d3944b20f33783551f39.pdf'],
  ['p18', 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p18-a888e9e296336152b09006a4.pdf'],
  ['p19', 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p19-b56c7987e0e89b23b3c17729.pdf'],
  ['p20', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', '৯০ নম্বর', '90 marks', 'p20-93f3f3332fdc3a09cb3e2089.pdf'],
  ['p21', 'গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p21-4b5225001a599abd270fa402.pdf'],
  ['p22', 'কুয়েট (KUET) ভর্তি প্রশ্নব্যাংক', '৫০০ নম্বর', '500 marks', 'p22-ed58ce41a45c4141ed27d5a0.pdf'],
  ['p23', 'মেডিকেল (MBBS/BDS) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p23-f62ccfb364e9d5463199a44f.pdf'],
  ['p24', 'নার্সিং (বিএসসি) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p24-01f323c73b8b152597021735.pdf'],
  ['p25', 'জাতীয় বিশ্ববিদ্যালয় (NU) অনার্স (বিজ্ঞান) ভর্তি প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p25-71da82d1e31c7a814f3ccc39.pdf'],
];

describe('the 14 question banks (p12–p25)', () => {
  it('are listed in the approved order, ৳150 each, market ৳500', () => {
    expect(STORE_PRODUCTS).toHaveLength(30);
    const ids = STORE_PRODUCTS.map((p) => p.id);
    expect(ids.slice(7, 21)).toEqual(BANKS.map(([id]) => id));
    for (const [id] of BANKS) {
      expect(STORE_BDT[id]).toBe(150);
      expect(storeProductById(id).marketPriceBdt).toBe(500);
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
    expect(order).toEqual(['p34', 'p31', 'p32', 'p33', 'p9', 'p10', 'p11', 'p3', 'p5', 'p7', 'p8',
      'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20',
      'p21', 'p22', 'p23', 'p24', 'p25', 'p26', 'p27', 'p28', 'p29', 'p30']);
  });

  // The homepage used to feature the three newest banks (p12–p14);
  // since the 5 written banks listed (4 Dec 2026) it features
  // p26–p28 instead — those assertions now live in
  // storeWrittenBanks.test.ts.
});
