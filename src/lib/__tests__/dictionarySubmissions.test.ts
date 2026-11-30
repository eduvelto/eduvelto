// Eduvelto — dictionary submission statuses (owner 30 Nov 2026).
//
// The Missing Word queue has four states: pending → under-review →
// approved / rejected. Under Review is a non-final transition (an
// admin picked the item up, no decision yet) — it must never be
// recorded as a decision with reviewedBy / reviewNote.
//
// Firestore functions are not unit-tested here (they need the
// emulator); like HomePillars.test.tsx this asserts on source.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SRC = readFileSync(resolve(__dirname, '../dictionarySubmissions.ts'), 'utf8');

describe('dictionary submission statuses', () => {
  it('has the four statuses, under-review second', () => {
    expect(SRC).toContain(
      "export type SubmissionStatus = 'pending' | 'under-review' | 'approved' | 'rejected';",
    );
    expect(SRC).toContain("  'pending',\n  'under-review',\n  'approved',\n  'rejected',");
  });

  it('under-review is a separate non-final transition, not a decision', () => {
    expect(SRC).toContain('export async function markSubmissionUnderReview(');
    expect(SRC).toContain("status: 'under-review',");
    // Final decisions exclude both pending and under-review.
    expect(SRC).toContain("Exclude<SubmissionStatus, 'pending' | 'under-review'>");
  });

  it('under-review does not set reviewedBy or a decision note', () => {
    const fn = SRC.match(/export async function markSubmissionUnderReview\([\s\S]*?\n\}/);
    expect(fn, 'markSubmissionUnderReview not found').not.toBeNull();
    expect(fn![0]).not.toContain('reviewedBy');
    expect(fn![0]).not.toContain('reviewNote');
  });
});
