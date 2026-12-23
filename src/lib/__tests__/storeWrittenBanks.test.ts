// Eduvelto — the 5 written question banks on the store (4 Dec 2026,
// owner order, "ok" to the review): p26–p30 at ৳150 each (reference
// price removed 22 Dec 2026), in the listing order the owner
// approved. Every file is the final watermarked PDF copied from the
// Written Banks dir (md5-verified); every lineBn opens with the exact
// Bangla bank title from the bank's SHOW-DOC.md / PDF cover. Practice
// questions only — never "বোর্ড প্রশ্ন" / "বিগত বছরের প্রশ্ন", never a
// verification label, never a pass guarantee. MCQ and Written stay in
// SEPARATE PDFs (owner rule 3 Dec 2026). NO QUESTION COUNTS (owner
// rule 4 Dec 2026): no bank's copy states how many questions it
// holds — counts stay internal; prices + exam-pattern marks stay.
// The shipped PDFs are the WEB-COMPRESSED copies (pikepdf re-save,
// 4 Dec 2026 — the stamped Phase 1 PDFs were up to 41 MB, over
// Cloudflare Pages' 25 MiB single-asset limit; see
// render-check-2026-12-04-written-banks/WEB-COMPRESSION-NOTE.md).
// Same pages, same text, same watermark — only the bytes are smaller.
// WEB_MD5 pins the deployed bytes below.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STORE_BDT, STORE_PRODUCTS, storeProductById } from '../store';

// See storeBanks14.test.ts — same count patterns.
const BN_COUNT = /[০-৯]+\s*(টি\s*)?(প্রশ্ন|MCQ|ব্যাংক|প্রোডাক্ট)/;
const EN_COUNT = /[0-9]+\s*(MCQs?|questions?|banks?|products?|papers?|sets?)/i;

// id, Bangla title (SHOW-DOC / cover), exam-pattern marks (bn/en),
// pdf file (public/products/).
const BANKS: ['p26' | 'p27' | 'p28' | 'p29' | 'p30', string, string, string, string][] = [
  ['p26', 'বিসিএস লিখিত প্রশ্নব্যাংক', 'ভাইভা ২০০', 'viva 200', 'p26-ac944da896e227f595e7.pdf'],
  ['p27', 'ব্যাংক লিখিত প্রশ্নব্যাংক', '২০০ নম্বর', '200 marks', 'p27-f8034094c9b9f27a5572.pdf'],
  ['p28', 'এনটিআরসিএ লিখিত প্রশ্নব্যাংক', '১০০ নম্বর', '100 marks', 'p28-7817e416b8b7e72d46ac.pdf'],
  ['p29', 'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট লিখিত প্রশ্নব্যাংক', '৪০ নম্বর', '40 marks', 'p29-673caca81e0929e2eb7c.pdf'],
  ['p30', 'রাজশাহী বিশ্ববিদ্যালয় লিখিত প্রশ্নব্যাংক', '৫০ নম্বর', '50 marks', 'p30-fc7a3674631173bd841b.pdf'],
];

describe('the 5 written question banks (p26–p30)', () => {
  it('are listed in the approved order, ৳150 each, no market price', () => {
    expect(STORE_PRODUCTS).toHaveLength(118); // p31–p40 notes added Dec 2026 (Phase 4 fix)
    const ids = STORE_PRODUCTS.map((p) => p.id);
    expect(ids.slice(21, 26)).toEqual(BANKS.map(([id]) => id));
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

  it('each shipped PDF is byte-identical to the web-compressed file (md5)', () => {
    const WEB_MD5: Record<'p26' | 'p27' | 'p28' | 'p29' | 'p30', string> = {
      p26: 'ac944da896e227f595e73c3a6dcb4ab7',
      p27: 'f8034094c9b9f27a55722ee743ed1f53',
      p28: '7817e416b8b7e72d46acace999381db7',
      p29: 'af26036f2810a9d25b8b4b4221b60d66',
      p30: 'fc7a3674631173bd841b05053ff1d0ad',
    };
    for (const [id, , , , file] of BANKS) {
      const buf = readFileSync(resolve(__dirname, `../../../public/products/${file}`));
      expect(createHash('md5').update(buf).digest('hex')).toBe(WEB_MD5[id]);
    }
  });

  it('each lineBn opens with the exact Bangla bank title + pattern marks', () => {
    for (const [id, title, marksBn, marksEn] of BANKS) {
      const p = storeProductById(id);
      expect(p.lineBn.startsWith(title)).toBe(true);
      expect(p.lineBn).toContain(marksBn);
      expect(p.lineEn).toContain(marksEn);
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

  it('the store display order appends p26–p30 after p25, with no product count in the intro', () => {
    const src = readFileSync(resolve(__dirname, '../../pages/StorePage.tsx'), 'utf8');
    const m = src.match(/STORE_DISPLAY_ORDER[^=]*=\s*\[([^\]]+)\]/);
    expect(m).not.toBeNull();
    const order = (m?.[1] ?? '').replace(/['\s]/g, '').split(',').filter(Boolean);
    expect(order.slice(-5)).toEqual(['p26', 'p27', 'p28', 'p29', 'p30']);
    expect(order).toHaveLength(118); // p31–p40 notes added Dec 2026 (Phase 4 fix)
    expect(src).not.toContain('ছাব্বিশটি');
    expect(src).not.toContain('একুশটি');
  });

  it('the homepage features current store products with no counts', () => {
    const src = readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8');
    const m = src.match(/STORE_NEW[^=]*=\s*\[([\s\S]*?)\];/);
    expect(m).not.toBeNull();
    const block = m?.[1] ?? '';
    expect(block).toContain("id: 'p34'");
    expect(block).toContain("id: 'p32'");
    expect(block).toContain("id: 'p33'");
    expect(src).toContain('নতুনগুলো সহ');
    expect(src).not.toContain('ছাব্বিশটি');
    expect(src).not.toContain('নতুন পাঁচটি');
    expect(src).not.toContain('নতুন চৌদ্দটি');
  });
});
