import { describe, expect, it } from 'vitest';
import {
  CEO_REVIEW_QUEUE,
  loadCeoDecisions,
  pendingCeoItems,
  saveCeoDecision,
} from '../ceoReviewQueue';

describe('ceoReviewQueue', () => {
  it('has unique ids and bn+en text on every item', () => {
    const ids = CEO_REVIEW_QUEUE.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of CEO_REVIEW_QUEUE) {
      expect(item.titleBn.length).toBeGreaterThan(0);
      expect(item.titleEn.length).toBeGreaterThan(0);
      expect(item.detailBn.length).toBeGreaterThan(0);
      expect(item.detailEn.length).toBeGreaterThan(0);
    }
  });

  it('covers guide review, gated books, deploy, store swaps and decisions', () => {
    const ids = new Set(CEO_REVIEW_QUEUE.map((i) => i.id));
    for (const id of [
      'guide-teacher-review',
      'guide-gated-books',
      'deploy-package-jan1',
      'store-swaps',
      'keystore-backup',
    ]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('round-trips decisions through storage and filters pending', () => {
    let stored = '';
    const storage = {
      getItem: () => stored || null,
      setItem: (_k: string, v: string) => {
        stored = v;
      },
    };
    const map = saveCeoDecision({}, 'dictionary-du', 'approved', '2026-12-27T23:50:00+06:00', storage);
    expect(loadCeoDecisions(storage)).toEqual(map);
    const pending = pendingCeoItems(CEO_REVIEW_QUEUE, map);
    expect(pending.some((i) => i.id === 'dictionary-du')).toBe(false);
    expect(pending.length).toBe(CEO_REVIEW_QUEUE.length - 1);
  });

  it('ignores corrupt storage', () => {
    expect(loadCeoDecisions({ getItem: () => '{broken' })).toEqual({});
    expect(loadCeoDecisions(undefined)).toEqual({});
  });
});
