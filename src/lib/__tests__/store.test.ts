// Eduvelto — Digital Store unit tests (29 Nov 2026, /store).
//
// Covers the three checks (mobile, TrxID per method, duplicate is a
// Firestore transaction — rules-tested in emulator-tests/
// rules-store.test.ts, not here), the receipt helpers, the WhatsApp
// receipt link, and the complaint validation. No owner-number
// literals anywhere in this file: the forbidden digits are built by
// concatenation in the guard test below, exactly like the Bearer
// rule in AGENTS.md.

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  COMPLAINT_IMAGE_MAX_BYTES,
  COMPLAINT_UPLOAD_TIMEOUT_MS,
  buildStoreHelpMessengerUrl,
  buildStoreHelpWhatsAppUrl,
  buildStoreReceiptMessage,
  buildStoreReceiptWhatsAppUrl,
  complaintImagePath,
  isTrxIdRequiredForComplaint,
  isValidComplaintTrxId,
  isValidStoreMobile,
  isValidStoreTrxId,
  isStoreProductOnSale,
  loadStoreReceipts,
  normalizeStoreMobile,
  normalizeStoreTrxId,
  saveStoreReceipt,
  STORE_BDT,
  STORE_PRODUCTS,
  submitStoreComplaint,
  submitStoreOrder,
  uploadComplaintImage,
  validateComplaintImage,
  withTimeout,
  type StoreReceipt,
} from '../store';
import {
  STORE_LANDING,
  STORE_LANDING_PATHS,
  storeLandingFaq,
  storeLandingPath,
  storeLandingSeoDescription,
  storeLandingSeoTitle,
  storeProductByLandingSlug,
} from '../storeLanding';

describe('store prices + products', () => {
  it('BDT prices are the owner-decided figures, USD stays secondary', () => {
    expect(STORE_BDT).toEqual({ p3: 149, p5: 79, p7: 49, p8: 49, p9: 90, p10: 150, p11: 90, p12: 150, p13: 150, p14: 150, p15: 150, p16: 150, p17: 150, p18: 150, p19: 150, p20: 150, p21: 150, p22: 150, p23: 150, p24: 150, p25: 150, p26: 150, p27: 150, p28: 150, p29: 150, p30: 150, p31: 150, p32: 150, p33: 150, p34: 399, p35: 150, p36: 150, p37: 150, p38: 150, p39: 150, p40: 150, p41: 150, p42: 150, p43: 150, p44: 150, p45: 150, p46: 150, p47: 150, p48: 150, p49: 150, p50: 150, p51: 150, p52: 150, p53: 150, p54: 150, p55: 150, p56: 150, p57: 150, p58: 150, p59: 150, p60: 150, p61: 150, p62: 150, p63: 150, p64: 150, p65: 150, p66: 150, p67: 150, p68: 150, p69: 150, p70: 150, p71: 150, p72: 150, p73: 150, p74: 150, p75: 150, p76: 150, p77: 150, p78: 150, p79: 150, p80: 150, p81: 150, p82: 150, p83: 150, p91: 150, p92: 150, p93: 150, p94: 150, p95: 150, p96: 150, p97: 150, p98: 150, p99: 150, p100: 150, p101: 150, p102: 150, p103: 150, p104: 150, p105: 150, p106: 150, p107: 150, p108: 150, p109: 150, p110: 150, p111: 150, p112: 150, p113: 150, p114: 150, p115: 150, p116: 150, p117: 150, p118: 150, p119: 150, p120: 150, p121: 150, p122: 150, p123: 150, p124: 150, p125: 150, p126: 150, p127: 150, p128: 150, p129: 150 });
    expect(STORE_PRODUCTS).toHaveLength(118);
    for (const p of STORE_PRODUCTS) {
      // Gumroad products have a USD price + link; Eduvelto-made
      // products (Batch 1) have neither — never invented.
      if (p.gumroadUrl) {
        expect(p.priceUsd).toBeGreaterThan(0);
      } else {
        expect(p.priceUsd).toBeUndefined();
      }
      expect(p.pdfPath.startsWith('/products/')).toBe(true);
      // Non-guessable filename: a random hex suffix, not the bare id.
      expect(p.pdfPath).not.toBe(`/products/${p.id}.pdf`);
      expect(p.pdfPath).not.toBe(`/products/${p.id}.zip`);
      // Single PDF, or a ZIP pack for multi-file products.
      expect(p.pdfFilename.endsWith('.pdf') || p.pdfFilename.endsWith('.zip')).toBe(true);
      expect(p.lineBn.length).toBeGreaterThan(20);
      expect(p.lineEn.length).toBeGreaterThan(20);
      // No question counts anywhere (owner rule 4 Dec 2026): how many
      // questions a bank holds is never written — counts stay
      // internal. Prices + exam-pattern marks stay. A digit may sit
      // next to নম্বর/marks/minutes, never next to প্রশ্ন/MCQ/ব্যাংক.
      const copy = p.nameEn + p.lineBn + p.lineEn;
      expect(copy).not.toMatch(/[০-৯]+\s*(টি\s*)?(প্রশ্ন|MCQ|ব্যাংক|প্রোডাক্ট)/);
      expect(copy).not.toMatch(/[0-9]+\s*(MCQs?|questions?|banks?|products?|papers?|sets?)/i);
      // No reference/market price anywhere (22 Dec 2026 trust
      // fix): only the real selling price is ever shown.
      expect(p).not.toHaveProperty('marketPriceBdt');
    }
  });
});

describe('medical note kept for next year (owner 22 Dec 2026)', () => {
  it('p46 stays on sale, every product is on sale, URL stays, date honest', () => {
    const p46 = STORE_PRODUCTS.find((p) => p.id === 'p46')!;
    expect(p46.saleStatus).toBeUndefined();
    for (const p of STORE_PRODUCTS) {
      expect(isStoreProductOnSale(p), p.id).toBe(true);
    }
    expect(STORE_LANDING.p46.slug).toBe('medical-last-minute-note');
    expect(storeLandingSeoDescription(p46, 'bn')).toContain('আগামী বছর');
    expect(storeLandingSeoDescription(p46, 'en')).toContain('next year');
    expect(p46.lineEn).toContain('next year');
    expect(p46.lineBn).toContain('আগামী বছর');
    expect(p46.lineBn).not.toContain('আর বিক্রি হয় না');
    expect(p46.lineEn).not.toContain('no longer sold');
  });

  it('no store surface renders a market/reference price', () => {
    for (const rel of [
      '../../pages/StorePage.tsx',
      '../../pages/StoreProductPage.tsx',
      '../../pages/MedicalNotePage.tsx',
      '../store.ts',
      '../storeLanding.ts',
    ]) {
      const src = readFileSync(resolve(__dirname, rel), 'utf8');
      expect(src, rel).not.toContain('marketPriceBdt');
      expect(src, rel).not.toContain('বাজার মূল্য');
      expect(src, rel).not.toContain('Market price');
    }
    const medical = readFileSync(
      resolve(__dirname, '../../pages/MedicalNotePage.tsx'),
      'utf8',
    );
    expect(medical).toContain('data-buy={PRODUCT.id}');
    expect(medical).toContain('আগামী বছর');
    expect(medical).not.toContain('আর বিক্রি হয় না');
  });
});

describe('medical note page lists the other PDFs below (owner 14 Dec 2026)', () => {
  it('reuses the store cards/order for every product except p46', () => {
    const src = readFileSync(
      resolve(__dirname, '../../pages/MedicalNotePage.tsx'),
      'utf8',
    );
    // Related PDFs first (21 Dec 2026), then every remaining product.
    expect(src).toContain('relatedStoreProductIds(PRODUCT.id');
    expect(src).toContain('RELATED_PRODUCTS.map((product) => (');
    expect(src).toContain(
      'p.id !== PRODUCT.id && !RELATED_IDS.includes(p.id)',
    );
    expect(src).toContain('OTHER_PRODUCTS.map((product) => (');
    expect(src).toContain('<ProductCard');
    expect(src).toContain('onBuy={setBuyProduct}');
    // All 41 remaining products are covered by the filter above.
    expect(STORE_PRODUCTS.filter((p) => p.id !== 'p46')).toHaveLength(117);
  });
});

describe('one landing page per product (owner 15 Dec 2026)', () => {
  it('every product has a unique slug, path and short bn/en title', () => {
    expect(STORE_LANDING_PATHS).toHaveLength(118);
    expect(new Set(STORE_LANDING_PATHS).size).toBe(118);
    for (const p of STORE_PRODUCTS) {
      const meta = STORE_LANDING[p.id];
      expect(meta.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(storeLandingPath(p)).toBe(`/store/${meta.slug}`);
      expect(storeProductByLandingSlug(meta.slug)?.id).toBe(p.id);
      expect(meta.titleBn.length).toBeGreaterThan(3);
      expect(meta.titleEn.length).toBeGreaterThan(3);
      // SEO title/description rules hold for every product.
      for (const lang of ['bn', 'en'] as const) {
        expect(storeLandingSeoTitle(p, lang).length, `${p.id} ${lang} title`).toBeLessThanOrEqual(60);
        expect(storeLandingSeoDescription(p, lang).length, `${p.id} ${lang} description`).toBeLessThanOrEqual(160);
      }
      // FAQ answers carry the real price; sample wording matches reality.
      const faq = storeLandingFaq(p);
      expect(faq.length).toBeGreaterThanOrEqual(3);
      if (!p.samplePath) {
        expect(faq[1].a.en).toContain('no free sample');
      }
    }
    expect(storeProductByLandingSlug('no-such-product')).toBeNull();
    // The medical note keeps its established URL.
    expect(STORE_LANDING.p46.slug).toBe('medical-last-minute-note');
  });

  it('every product has a real free sample file (ZIP packs included, 22 Dec 2026)', () => {
    for (const p of STORE_PRODUCTS) {
      {
        expect(p.samplePath, p.id).toBe(`/samples/${p.id}-sample.pdf`);
        expect(
          existsSync(resolve(__dirname, '../../../public', p.samplePath!.slice(1))),
          p.id,
        ).toBe(true);
      }
    }
  });

  it('prerender list, Pages Function matcher and App route cover every slug', () => {
    const prerender = readFileSync(resolve(__dirname, '../../../scripts/prerender.mjs'), 'utf8');
    const fn = readFileSync(resolve(__dirname, '../../../functions/[[path]].js'), 'utf8');
    const app = readFileSync(resolve(__dirname, '../../App.tsx'), 'utf8');
    for (const p of STORE_PRODUCTS) {
      expect(prerender, p.id).toContain(`'${storeLandingPath(p)}'`);
      expect(fn, p.id).toContain(`'${STORE_LANDING[p.id].slug}'`);
    }
    expect(app).toContain('path="store/:slug"');
    expect(app).toContain('path="store/medical-last-minute-note"');
    // Store cards link every product to its own page.
    const storePage = readFileSync(resolve(__dirname, '../../pages/StorePage.tsx'), 'utf8');
    expect(storePage).toContain('to={storeLandingPath(product)}');
  });
});

describe('check (a): payment mobile', () => {
  it('accepts 11 digits starting 013–019', () => {
    for (const n of ['01312345678', '01412345678', '01512345678', '01612345678', '01712345678', '01812345678', '01912345678']) {
      expect(isValidStoreMobile(n)).toBe(true);
    }
  });

  it('rejects 010/011/012 prefixes, short, long and non-digits', () => {
    for (const n of ['01012345678', '01112345678', '01212345678', '0171234567', '017123456789', '0171234567a', '']) {
      expect(isValidStoreMobile(n)).toBe(false);
    }
  });

  it('accepts Bangla digits (normalised before the check)', () => {
    expect(isValidStoreMobile('০১৭১২৩৪৫৬৭৮')).toBe(true);
    expect(isValidStoreMobile('০১১১২৩৪৫৬৭৮')).toBe(false);
  });
});

describe('check (b): TrxID per method', () => {
  it('bKash is exactly 10 alphanumeric chars', () => {
    expect(isValidStoreTrxId('AB12CD34EF', 'bkash')).toBe(true);
    expect(isValidStoreTrxId('ab12cd34ef', 'bkash')).toBe(true);
    for (const t of ['AB12CD34E', 'AB12CD34EFG', 'AB12-CD34E', '', 'AB12CD34E ']) {
      expect(isValidStoreTrxId(t, 'bkash')).toBe(false);
    }
  });

  it('Nagad is 8–10 alphanumeric chars (typically 8)', () => {
    expect(isValidStoreTrxId('72K89Q1X', 'nagad')).toBe(true);
    expect(isValidStoreTrxId('AB12CD34E', 'nagad')).toBe(true);
    expect(isValidStoreTrxId('AB12CD34EF', 'nagad')).toBe(true);
    for (const t of ['AB12CD3', 'AB12CD34EFG', 'AB12-CD3', '']) {
      expect(isValidStoreTrxId(t, 'nagad')).toBe(false);
    }
  });

  it('TrxIDs are stored uppercase', () => {
    expect(normalizeStoreTrxId('ab12cd34ef')).toBe('AB12CD34EF');
    expect(normalizeStoreTrxId('  72k89q1x ')).toBe('72K89Q1X');
  });
});

describe('submit guards (no Firestore)', () => {
  it('submitStoreOrder with no db is unavailable, never throws', async () => {
    await expect(
      submitStoreOrder(
        { name: 'Rahim', mobile: '01712345678', method: 'bkash', productId: 'p3', trxId: 'AB12CD34EF' },
        null,
      ),
    ).resolves.toEqual({ ok: false, reason: 'unavailable' });
  });

  it('submitStoreOrder rejects invalid input before touching Firestore', async () => {
    const base = { name: 'Rahim', mobile: '01712345678', method: 'bkash' as const, productId: 'p3' as const, trxId: 'AB12CD34EF' };
    await expect(submitStoreOrder({ ...base, mobile: '0171234567' }, null)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
    });
    // Invalid input is caught even when a db IS present — pass a
    // non-null placeholder? No: null db short-circuits first, so
    // test the validators directly instead.
    expect(isValidStoreMobile('0171234567')).toBe(false);
    expect(isValidStoreTrxId('SHORT', 'bkash')).toBe(false);
  });

  it('submitStoreComplaint with no db is unavailable, never throws', async () => {
    await expect(
      submitStoreComplaint(
        {
          type: 'payment-not-downloaded',
          name: 'Rahim',
          mobile: '01712345678',
          trxId: 'AB12CD34EF',
          details: '',
          imagePath: 'store-complaints/p3/1764380000000-abcdef12.jpg',
          productId: 'p3',
        },
        null,
      ),
    ).resolves.toEqual({ ok: false, reason: 'unavailable' });
  });

  it('uploadComplaintImage with no storage is unavailable; invalid file is invalid', async () => {
    const file = { type: 'image/jpeg', size: 100 } as unknown as File;
    await expect(uploadComplaintImage(file, 'p3', null)).resolves.toEqual({
      ok: false,
      reason: 'unavailable',
    });
    const bad = { type: 'application/pdf', size: 100 } as unknown as File;
    await expect(uploadComplaintImage(bad, 'p3', null)).resolves.toEqual({
      ok: false,
      reason: 'invalid',
    });
  });
});

describe('receipt (localStorage)', () => {
  const receipt: StoreReceipt = {
    orderId: 'order-1',
    productId: 'p3',
    productName: 'BCS English Premium Question Bank — 500 Questions with Bangla Explanations',
    amount: 149,
    trxId: 'AB12CD34EF',
    name: 'Rahim Uddin',
    mobile: '01712345678',
    method: 'bkash',
    time: '2026-11-29T06:00:00.000Z',
  };

  it('saves and loads the receipt round-trip', () => {
    const mem = new Map<string, string>();
    const store = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };
    saveStoreReceipt(receipt, store);
    const list = loadStoreReceipts(store);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ orderId: 'order-1', trxId: 'AB12CD34EF', amount: 149 });
  });

  it('the WhatsApp receipt message carries product, amount, TrxID, name, number and time — never "payment verified"', () => {
    const msg = buildStoreReceiptMessage(receipt, 'bn');
    expect(msg).toContain('BCS English Premium Question Bank');
    expect(msg).toContain('৳149');
    expect(msg).toContain('AB12CD34EF');
    expect(msg).toContain('Rahim Uddin');
    expect(msg).toContain('01712345678');
    expect(msg).toContain(receipt.orderId);
    expect(msg).toContain('2026-11-29T06:00:00.000Z');
    expect(msg.toLowerCase()).not.toContain('verified');
    expect(msg).not.toContain('যাচাই হয়েছে');
    const url = buildStoreReceiptWhatsAppUrl(receipt, 'bn');
    expect(url.startsWith('https://wa.me/')).toBe(true);
    expect(url).toContain(encodeURIComponent('AB12CD34EF'));
  });
  it('the WhatsApp help link carries product and TrxID for a paid-but-not-downloaded buyer', () => {
    const url = buildStoreHelpWhatsAppUrl(
      { productName: 'Medical Admission Question Bank', trxId: 'AB12CD34EF', method: 'bkash', mobile: '01712345678', name: 'Rahim Uddin' },
      'bn',
    );
    expect(url.startsWith('https://wa.me/')).toBe(true);
    const text = decodeURIComponent(url.split('?text=')[1]);
    expect(text).toContain('Medical Admission Question Bank');
    expect(text).toContain('TrxID: AB12CD34EF');
    expect(text).toContain('01712345678');
  });
  it('Messenger help link goes to the Eduvelto Page with prefilled details (owner 22 Dec 22:29)', () => {
    const url = buildStoreHelpMessengerUrl(
      { productName: 'Medical Admission Question Bank', trxId: 'AB12CD34EF', method: 'bkash', mobile: '01712345678', name: 'Rahim Uddin', amount: 150 },
      'bn',
    );
    expect(url.startsWith('https://m.me/EduveltoBD?text=')).toBe(true);
    const text = decodeURIComponent(url.split('?text=')[1]);
    expect(text).toContain('Medical Admission Question Bank');
    expect(text).toContain('TrxID: AB12CD34EF');
    expect(text).toContain('৳150');
  });
  it('mobile/TrxID normalization accepts spaces, +880 and Bangla digits', () => {
    expect(normalizeStoreMobile('+880 1712-345678')).toBe('01712345678');
    expect(isValidStoreMobile('০১৭১২৩৪৫৬৭৮')).toBe(true);
    expect(normalizeStoreTrxId('ab12 cd34-ef')).toBe('AB12CD34EF');
    expect(isValidStoreTrxId('ab12 cd34 ef', 'bkash')).toBe(true);
  });
  it('firestore rules allow every store product id, not only p3/p5/p7/p8 (verify bug 22 Dec)', () => {
    const rules = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
    expect(rules).not.toContain("in ['p3', 'p5', 'p7', 'p8']");
    expect(rules.match(/p\[0-9\]\{1,3\}/g)).toHaveLength(3);
    for (const prod of STORE_PRODUCTS) expect(prod.id).toMatch(/^p[0-9]{1,3}$/);
  });
  it('withTimeout resolves a fast promise and rejects a slow one', async () => {
    await expect(withTimeout(Promise.resolve('ok'), 1000)).resolves.toBe('ok');
    await expect(withTimeout(new Promise(() => {}), 10)).rejects.toThrow('timeout');
  });

  it('the complaint upload fails fast (30s), never hangs on retries', () => {
    expect(COMPLAINT_UPLOAD_TIMEOUT_MS).toBe(30_000);
  });
});

describe('complaints', () => {
  it('TrxID is required for payment/download/file types only', () => {
    expect(isTrxIdRequiredForComplaint('payment-not-downloaded')).toBe(true);
    expect(isTrxIdRequiredForComplaint('wrong-file')).toBe(true);
    expect(isTrxIdRequiredForComplaint('file-broken')).toBe(true);
    expect(isTrxIdRequiredForComplaint('money-deducted-no-trxid')).toBe(false);
    expect(isTrxIdRequiredForComplaint('other')).toBe(false);
  });

  it('complaint TrxID accepts the 8–10 union (bKash or Nagad)', () => {
    expect(isValidComplaintTrxId('72K89Q1X')).toBe(true);
    expect(isValidComplaintTrxId('AB12CD34EF')).toBe(true);
    expect(isValidComplaintTrxId('SHORT')).toBe(false);
    expect(isValidComplaintTrxId('AB12CD34EFG')).toBe(false);
  });

  it('the picture is REQUIRED — missing, wrong type, or over 5 MB is rejected', () => {
    expect(validateComplaintImage(null)).toEqual({ ok: false, reason: 'missing' });
    expect(validateComplaintImage(undefined)).toEqual({ ok: false, reason: 'missing' });
    expect(validateComplaintImage({ type: 'application/pdf', size: 100 })).toEqual({
      ok: false,
      reason: 'type',
    });
    expect(validateComplaintImage({ type: 'image/gif', size: 100 })).toEqual({
      ok: false,
      reason: 'type',
    });
    expect(validateComplaintImage({ type: 'image/png', size: COMPLAINT_IMAGE_MAX_BYTES + 1 })).toEqual({
      ok: false,
      reason: 'size',
    });
    expect(validateComplaintImage({ type: 'image/jpeg', size: 1024 })).toEqual({ ok: true });
    expect(validateComplaintImage({ type: 'image/png', size: COMPLAINT_IMAGE_MAX_BYTES })).toEqual({
      ok: true,
    });
  });

  it('the image path matches the shape the rules enforce', () => {
    const path = complaintImagePath('p3', { type: 'image/jpeg', name: 'proof.jpg' });
    expect(path).toMatch(/^store-complaints\/p3\/[0-9]+-[a-f0-9]{8}\.jpg$/);
    const png = complaintImagePath('p5', { type: 'image/png', name: 'proof.png' });
    expect(png).toMatch(/^store-complaints\/p5\/[0-9]+-[a-f0-9]{8}\.png$/);
  });
});

describe('no owner-number literals in the store source', () => {
  // Built by concatenation so this file itself never contains the
  // literal digits (same discipline as the Bearer-token rule).
  const FORBIDDEN = ['880' + '1975225751', '880' + '1754267001', '880' + '1538264070'];
  const FILES = [
    '../store.ts',
    '../storeAdmin.ts',
    '../../pages/StorePage.tsx',
    '../../pages/AdminStorePage.tsx',
  ];
  for (const f of FILES) {
    it(`${f} contains no owner-number literal`, () => {
      const src = readFileSync(resolve(__dirname, f), 'utf8');
      for (const hidden of FORBIDDEN) {
        expect(src, `leaked ${hidden.slice(0, 3)}…`).not.toContain(hidden);
      }
      // No raw wa.me link with a number either — the WhatsApp URL is
      // always built from the EDUVELTO_WHATSAPP_NUMBER constant.
      expect(src).not.toContain('wa.me/880');
    });
  }

  it('no file claims a payment was verified', () => {
    for (const f of FILES) {
      const src = readFileSync(resolve(__dirname, f), 'utf8');
      expect(src).not.toContain('payment verified');
      expect(src).not.toContain('পেমেন্ট যাচাই হয়েছে');
    }
  });
});
