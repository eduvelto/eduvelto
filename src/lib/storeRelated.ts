// Related-product recommendations for store landing pages (owner
// order 21 Dec 2026: "kew kono pdf ar link a dukce recommend korbe
// sei related onnano pdf ar jnno" — when someone opens a PDF link,
// recommend the related PDFs). Same institution/unit first (DU
// Science MCQ -> DU Ka written, other DU units as they are added),
// then same exam family (admission / written / BCS / bank /
// teacher / recruitment / medical), then the rest of the store.
// Pure data + scoring so it is unit-testable without Firebase.

import { STORE_LANDING } from './storeLandingMeta';
import type { StoreProductId } from './storePrices';

/** Exam-family tags per product. A product can sit in several
 *  families (DU written = du + admission + written). */
const TAGS: Partial<Record<StoreProductId, string[]>> = {
  p3: ['bcs', 'english'],
  p5: ['bcs', 'english', 'ielts'],
  p7: ['planner', 'study'],
  p8: ['study', 'ai'],
  p9: ['template', 'excel'],
  p10: ['teacher', 'recruitment'],
  p11: ['template', 'cv', 'job'],
  p12: ['recruitment', 'job'],
  p13: ['bcs'],
  p14: ['bank', 'recruitment'],
  p15: ['teacher', 'recruitment'],
  p16: ['recruitment', 'job'],
  p17: ['du', 'admission', 'science', 'mcq'],
  p18: ['ru', 'admission', 'mcq'],
  p19: ['cu', 'admission', 'mcq'],
  p20: ['ju', 'admission', 'mcq'],
  p21: ['gst', 'admission', 'mcq'],
  p22: ['kuet', 'admission', 'science', 'mcq'],
  p23: ['medical', 'admission', 'science', 'mcq'],
  p24: ['medical', 'nursing', 'admission', 'mcq'],
  p25: ['nu', 'admission', 'science', 'mcq'],
  p26: ['bcs', 'written'],
  p27: ['bank', 'written'],
  p28: ['teacher', 'written'],
  p29: ['du', 'admission', 'science', 'written'],
  p30: ['ru', 'admission', 'written'],
  p31: ['teacher', 'recruitment', 'note'],
  p32: ['recruitment', 'note', 'police'],
  p33: ['bank', 'recruitment', 'note'],
  p34: ['recruitment', 'note', 'bundle'],
  p35: ['recruitment', 'note', 'acc'],
  p36: ['recruitment', 'note'],
  p37: ['recruitment', 'note', 'brri'],
  p38: ['recruitment', 'note'],
  p39: ['recruitment', 'note'],
  p40: ['recruitment', 'note', 'brri'],
  p41: ['recruitment', 'note'],
  p42: ['recruitment', 'note'],
  p43: ['recruitment', 'note'],
  p44: ['recruitment', 'note', 'acc'],
  p45: ['recruitment', 'note', 'bwdb'],
  p46: ['medical', 'admission', 'note'],
  p47: ['recruitment', 'note'],
  p48: ['recruitment', 'note', 'bwdb'],
  p49: ['du', 'admission', 'arts', 'mcq', 'written'],
  p50: ['du', 'admission', 'business', 'mcq', 'written'],
  p51: ['du', 'admission', 'fine-arts', 'mcq'],
  p52: ['du', 'admission', 'iba', 'business', 'mcq', 'written'],
  p53: ['cu', 'admission', 'science', 'mcq'],
  p54: ['cu', 'admission', 'arts', 'mcq'],
  p55: ['cu', 'admission', 'arts', 'mcq'],
  p56: ['cu', 'admission', 'business', 'mcq'],
  p57: ['cu', 'admission', 'arts', 'mcq'],
  p58: ['cu', 'admission', 'mcq'],
  p59: ['admission','mcq'],
  p60: ['admission','mcq'],
  p61: ['admission','mcq'],
  p62: ['admission','mcq'],
  p63: ['admission','mcq'],
  p64: ['admission','mcq'],
  p65: ['admission','mcq'],
  p66: ['admission','mcq'],
  p67: ['admission','mcq'],
  p68: ['admission','mcq'],
  p69: ['admission','mcq'],
  p70: ['admission','mcq'],
  p71: ['admission','mcq'],
  p72: ['admission','mcq'],
  p73: ['admission','mcq'],
  p74: ['admission','mcq'],
  p75: ['admission','mcq'],
  p76: ['admission','mcq'],
  p77: ['admission','mcq'],
  p78: ['agriculture-cluster','admission','science','mcq'],
  p79: ['admission','mcq'],
  p80: ['admission','mcq'],
  p81: ['admission','mcq'],
  p82: ['admission','mcq'],
  p83: ['admission','mcq'],
  p91: ['gst','admission','science','mcq'],
  p92: ['gst','admission','business','mcq'],
  p93: ['admission','mcq'],
  p94: ['admission','mcq'],
  p95: ['admission','mcq'],
  p96: ['admission','mcq'],
  p97: ['admission','mcq'],
  p98: ['admission','mcq'],
  p99: ['admission','mcq'],
  p100: ['admission','mcq'],
  p101: ['admission','mcq'],
  p102: ['admission','mcq'],
  p103: ['admission','mcq'],
  p104: ['admission','mcq'],
  p105: ['admission','mcq'],
  p106: ['admission','mcq'],
  p107: ['admission','mcq'],
  p108: ['admission','mcq'],
  p109: ['admission','mcq'],
  p110: ['admission','mcq'],
  p111: ['admission','mcq'],
  p112: ['admission','mcq'],
  p113: ['admission','mcq'],
  p114: ['gst','admission','mcq'],
  p115: ['admission','mcq'],
  p116: ['admission','mcq'],
  p117: ['admission','mcq'],
  p118: ['admission','mcq'],
  p119: ['admission','mcq'],
  p120: ['admission','mcq'],
  p121: ['admission','mcq'],
  p122: ['admission','mcq'],
  p123: ['admission','mcq'],
  p124: ['admission','mcq'],
  p125: ['admission','mcq'],
  p126: ['admission','mcq'],
  p127: ['admission','mcq'],
  p128: ['admission','mcq'],
  p129: ['admission','mcq'],
};

/** Institution key from the landing slug, so future DU unit
 *  products (arts/business/fine-arts/IBA) group with p17/p29
 *  automatically even before a TAGS entry is added. */
export function storeInstitutionKey(id: StoreProductId): string | null {
  const slug = STORE_LANDING[id]?.slug ?? '';
  const m = slug.match(
    /^(dhaka-university|rajshahi-university|chittagong-university|jahangirnagar-university|national-university|gst|kuet|medical|nursing|bcs|bank|ntrca|bwdb|brri|acc)-/,
  );
  return m ? m[1] : (slug.split('-admission')[0] || null);
}

export function storeProductTags(id: StoreProductId): string[] {
  const tags = new Set(TAGS[id] ?? []);
  const slug = STORE_LANDING[id]?.slug ?? '';
  if (slug.startsWith('dhaka-university')) {
    tags.add('du');
    tags.add('admission');
  }
  if (slug.startsWith('chittagong-university')) {
    tags.add('cu');
    tags.add('admission');
  }
  if (slug.includes('written')) tags.add('written');
  if (slug.includes('admission')) tags.add('admission');
  if (slug.includes('recruitment')) tags.add('recruitment');
  if (slug.includes('note')) tags.add('note');
  return [...tags];
}

/** Higher = more related. Same institution dominates, then shared
 *  exam-family tags; an MCQ<->written pair of the same exam gets a
 *  bonus so the companion PDF surfaces first. */
export function storeRelatedScore(a: StoreProductId, b: StoreProductId): number {
  if (a === b) return -1;
  let score = 0;
  const instA = storeInstitutionKey(a);
  if (instA && instA === storeInstitutionKey(b)) score += 100;
  const tagsA = new Set(storeProductTags(a));
  const tagsB = storeProductTags(b);
  const SUBJECT_TAGS = new Set(['science', 'arts', 'business', 'fine-arts', 'iba', 'medical', 'nursing', 'bcs', 'bank', 'teacher']);
  for (const tag of tagsB) if (tagsA.has(tag)) score += SUBJECT_TAGS.has(tag) ? 20 : 10;
  const pair =
    (tagsA.has('mcq') && tagsB.includes('written')) ||
    (tagsA.has('written') && tagsB.includes('mcq'));
  if (pair && score >= 100) score += 25;
  return score;
}

/** Top related product ids for a landing page, best first.
 *  Zero-score products are not "related" and stay in the
 *  full-store list below. Ties keep the caller's display order. */
export function relatedStoreProductIds(
  id: StoreProductId,
  allIds: StoreProductId[],
  limit = 6,
): StoreProductId[] {
  return allIds
    .filter((other) => other !== id)
    .map((other, index) => ({ other, index, score: storeRelatedScore(id, other) }))
    .filter((row) => row.score > 0)
    .sort((x, y) => y.score - x.score || x.index - y.index)
    .slice(0, limit)
    .map((row) => row.other);
}
