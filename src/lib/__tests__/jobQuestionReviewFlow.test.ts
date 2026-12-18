// Phase 3.5 batch 2 — Job MCQ review actions mirror the existing
// firestore.rules moderator guards (no rules change).
import { describe, expect, it } from 'vitest';
import { jobReviewBlocker, jobReviewPayload } from '../jobQuestionReviewFlow';

const target = { docId: 'q1', authorId: 'author-1', duplicateCount: 0, reviewStatus: 'Under Review' };

describe('jobReviewBlocker', () => {
  it('allows a clean approve by a non-author', () => {
    expect(jobReviewBlocker('approve', target, 'mod-1', '')).toBeNull();
  });
  it('blocks self-approval and unresolved duplicates', () => {
    expect(jobReviewBlocker('approve', target, 'author-1', '')).toContain('নিজে অনুমোদন');
    expect(jobReviewBlocker('approve', { ...target, duplicateCount: 2 }, 'mod-1', '')).toContain('ডুপ্লিকেট');
  });
  it('reject/return need a 10+ char reason; wrong state blocked', () => {
    expect(jobReviewBlocker('reject', target, 'mod-1', 'short')).not.toBeNull();
    expect(jobReviewBlocker('return', target, 'mod-1', 'short')).not.toBeNull();
    expect(jobReviewBlocker('reject', target, 'mod-1', 'ভুল উত্তর দেওয়া আছে')).toBeNull();
    expect(jobReviewBlocker('approve', { ...target, reviewStatus: 'Not Started' }, 'mod-1', '')).not.toBeNull();
  });
});

describe('jobReviewPayload', () => {
  it('approve publishes with verifier = caller, only rules-allowed keys', () => {
    const p = jobReviewPayload('approve', 'mod-1', '', 'NOW');
    expect(p).toEqual({
      status: 'published', reviewStatus: 'Published', reviewerId: 'mod-1',
      verifiedBy: 'mod-1', verifiedAt: 'NOW', rejectionReason: null, updatedAt: 'NOW',
    });
  });
  it('return/reject go back to draft with reason, no verifiedAt write', () => {
    const r = jobReviewPayload('return', 'mod-1', '  অপশন ঠিক করুন  ', 'NOW');
    expect(r.reviewStatus).toBe('Not Started');
    expect(r.rejectionReason).toBe('অপশন ঠিক করুন');
    expect('verifiedAt' in r).toBe(false);
    expect(jobReviewPayload('reject', 'mod-1', 'ভুল উত্তর দেওয়া আছে', 'NOW').reviewStatus).toBe('Rejected');
  });
});
