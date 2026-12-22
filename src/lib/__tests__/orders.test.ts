// Eduvelto — ৳149 suggestion-PDF order validation tests (Phase 3,
// 25 Nov 2026, feature/ssg-bilingual-support).
//
// Guards the sales gate and the order shape: the gate is ON for the
// Ministries PDF only (verified 400-question PDF, owner approved the
// sale in writing 5 Dec 2026 10:22) — SUGGESTION_PDF_SALES_ENABLED
// must stay true, and the card stays hidden for every exam whose
// PDF does not exist yet (22 Dec 2026 AdSense audit — no
// sales-not-started placeholder).

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ORDER_TRXID_MAX,
  SUGGESTION_PDF_PRICE,
  SUGGESTION_PDF_PRODUCT_ID,
  SUGGESTION_PDF_SALES_ENABLED,
  validateOrderInput,
} from '../orders';

const VALID = {
  userId: 'buyer-1',
  productId: 'suggestion-pdf',
  amount: 149,
  trxId: '9HX7K2M4P1',
  status: 'pending',
};

describe('suggestion-PDF sales gate', () => {
  it('sales are ON for the Ministries PDF — verified content + owner approval 5 Dec 2026', () => {
    expect(SUGGESTION_PDF_SALES_ENABLED).toBe(true);
    expect(SUGGESTION_PDF_PRODUCT_ID).toBe('suggestion-pdf');
    expect(SUGGESTION_PDF_PRICE).toBe(149);
  });

  it('the card is hidden for exams without a PDF yet (no sales-not-started placeholder)', () => {
    const src = readFileSync(resolve(__dirname, '../../components/SuggestionPdfCard.tsx'), 'utf8');
    expect(src).toContain('if (!salesOn) return null;');
    expect(src).not.toContain('sales have not started');
    expect(src).not.toContain('বিক্রি শুরু হয়নি');
    expect(src).toContain('SUGGESTION_PDF_SALES_ENABLED');
    // The card never claims a PDF is ready to download.
    expect(src).not.toContain('ডাউনলোড করুন');
  });

  it('the card only enables the order button for an available product', () => {
    const src = readFileSync(resolve(__dirname, '../../components/SuggestionPdfCard.tsx'), 'utf8');
    expect(src).toContain('available');
    expect(src).toContain('SUGGESTION_PDF_SALES_ENABLED && available === true');
    // The topics preview shows subject names only — never a count.
    expect(src).toContain('SUGGESTION_PDF_TOPICS');
  });

  it('the probe marker is on a plain DOM div, not on <Card>', () => {
    // Regression guard (25 Nov 2026): Card (ui.tsx) does not forward
    // unknown props, so data-suggestion-pdf-card on <Card> never
    // reaches the rendered page — the rendered probe found 0.
    const src = readFileSync(resolve(__dirname, '../../components/SuggestionPdfCard.tsx'), 'utf8');
    expect(src).toContain('<div data-suggestion-pdf-card>');
    expect(src).not.toContain('<Card\n      data-suggestion-pdf-card');
    expect(src).not.toContain('<Card data-suggestion-pdf-card');
  });
});

describe('validateOrderInput (mirrors the firestore.rules orders create rule)', () => {
  it('accepts a well-formed ৳149 order', () => {
    expect(validateOrderInput(VALID)).toEqual({ ok: true, errors: [] });
  });

  it('rejects a missing buyer (signed-in only)', () => {
    expect(validateOrderInput({ ...VALID, userId: '' }).errors).toContain('signin-required');
    expect(validateOrderInput({ ...VALID, userId: null }).errors).toContain('signin-required');
  });

  it('rejects any product but suggestion-pdf and any amount but ৳149', () => {
    expect(validateOrderInput({ ...VALID, productId: 'other-pdf' }).errors).toContain('product-invalid');
    for (const amount of [100, 150, 0, '149', null]) {
      expect(validateOrderInput({ ...VALID, amount }).errors).toContain('amount-invalid');
    }
  });

  it('rejects an empty TrxID and one over 50 chars', () => {
    expect(validateOrderInput({ ...VALID, trxId: '' }).errors).toContain('trxid-required');
    expect(validateOrderInput({ ...VALID, trxId: 'X'.repeat(ORDER_TRXID_MAX + 1) }).errors).toContain(
      'trxid-too-long',
    );
  });

  it('rejects any status but pending at create', () => {
    expect(validateOrderInput({ ...VALID, status: 'paid' }).errors).toContain('status-invalid');
    expect(validateOrderInput({ ...VALID, status: 'delivered' }).errors).toContain('status-invalid');
  });
});
