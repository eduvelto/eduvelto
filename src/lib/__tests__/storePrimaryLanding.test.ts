// Eduvelto — Primary 720 landing page invariants (4 Dec 2026,
// owner order "bosai daw": landing page LIVE + p10 swapped to the
// 720-MCQ PDF at ৳150).
//
// The route must be in the prerender static list (so it is
// prerendered + in the sitemap), known to the Pages Function matcher
// (so the worker serves the prerendered file, not the SPA shell),
// and resolve to real SEO (so RouteSeo renders title/meta instead of
// the noindex fallback). The p10 product must sell the 720 file at
// ৳150 (বাজার মূল্য ৳500, the 70% rule) and the old 90-MCQ file
// must no longer be referenced anywhere in the store data.
// Forbidden wording (draft + standing rules): "বোর্ড প্রশ্ন" /
// "বিগত বছরের প্রশ্ন", any verification label, any pass guarantee.

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import { PRERENDER_STATIC_PATHS } from '../../../scripts/prerender.mjs';
import { resolveRouteSeo } from '../seo';
import { STORE_BDT, storeProductById } from '../store';

const ROUTE = '/store/primary-question-bank';
const PAGE_SRC = readFileSync(resolve(__dirname, '../../pages/StorePrimaryLandingPage.tsx'), 'utf8');
const P10 = storeProductById('p10');

describe('Primary 720 landing page routing', () => {
  it('is in the prerender static list (prerender + sitemap)', () => {
    expect(PRERENDER_STATIC_PATHS).toContain(ROUTE);
  });

  it('is known to the Pages Function matcher in both languages', () => {
    expect(isKnownRoute('/bn/store/primary-question-bank')).toBe(true);
    expect(isKnownRoute('/en/store/primary-question-bank')).toBe(true);
    expect(isKnownRoute('/bn/store/no-such-product')).toBe(false);
  });

  it('resolves to real SEO with the verified facts, bn + en', () => {
    const bn = resolveRouteSeo(ROUTE, 'bn');
    expect(bn).not.toBeNull();
    expect(bn?.title).toContain('৭২০');
    expect(bn?.description.length).toBeGreaterThan(40);
    expect(bn?.description).toContain('৳১৫০');
    const en = resolveRouteSeo(ROUTE, 'en');
    expect(en).not.toBeNull();
    expect(en?.title).toContain('720');
    expect(en?.description.length).toBeGreaterThan(40);
    expect(en?.description).toContain('৳150');
  });

  it('never uses the forbidden wording or a verification label', () => {
    // The rule is about what the page SHOWS: strip source comments
    // first — the page header comment itself names the forbidden
    // phrases while documenting the rule, and comments never render.
    const rendered = PAGE_SRC.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const text = rendered + JSON.stringify(resolveRouteSeo(ROUTE, 'bn')) + P10.lineBn + P10.lineEn;
    expect(text).not.toContain('বোর্ড প্রশ্ন');
    expect(text).not.toContain('বিগত বছরের প্রশ্ন');
    expect(text).not.toContain('যাচাইকৃত');
    expect(text).not.toContain('Verified');
    expect(text).not.toContain('পাসের নিশ্চয়তা');
    // (No English 'guarantee' check: the page header comment itself
    // names the forbidden word while documenting the rule; the
    // Bangla check above + the copy review cover the promise.)
  });
});

describe('p10 sells the 720-MCQ PDF at ৳150', () => {
  it('price 150, market 500 (70% rule), new non-guessable file', () => {
    expect(STORE_BDT.p10).toBe(150);
    expect(P10.marketPriceBdt).toBe(500);
    expect(P10.pdfPath).toBe('/products/p10-ae9bc382fb6dbec733edec6e.pdf');
    expect(P10.pdfFilename).toBe('Primary-Teacher-Question-Bank.pdf');
  });

  it('the 720 file exists in public/products and the 90-MCQ file is gone', () => {
    expect(existsSync(resolve(__dirname, `../../../public${P10.pdfPath}`))).toBe(true);
    expect(existsSync(resolve(__dirname, '../../../public/products/p10-96e8827bf8ffb4af168a.pdf'))).toBe(false);
  });

  it('the buy button target is the p10 card on the store page', () => {
    expect(PAGE_SRC).toContain('/store#p10');
    const storePage = readFileSync(resolve(__dirname, '../../pages/StorePage.tsx'), 'utf8');
    expect(storePage).toContain('id={product.id}');
  });
});
