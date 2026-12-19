// Eduvelto — Question Maker draft-autosave audit (19 Dec 2026).
// Prepared while the worktree was busy; moved into
// src/lib/__tests__/ the same morning (import path fixed).
// Audit result: validateQpgDraft correctly rejects corrupt /
// old-version drafts, dedupes all four id lists (chapterIds,
// topicIds, exerciseIds, selectedIds) and drops non-finite
// numeric overrides. No bug found; this pins that behaviour.
import { describe, expect, it } from 'vitest';
import {
  QPG_DRAFT_VERSION,
  validateQpgDraft,
  type QpgDraft,
} from '../questionPaperDraft';

function validDraft(): QpgDraft {
  return {
    version: QPG_DRAFT_VERSION,
    stream: 'general',
    classId: 'class-9-10',
    subjectId: 'bangla-1st',
    chapterIds: ['ch-1', 'ch-2'],
    topicIds: ['tp-1'],
    exerciseIds: ['ex-1'],
    term: 'first',
    examKind: 'half-yearly',
    qKind: 'mcq',
    sourceFilter: 'any',
    cognitiveFilter: 'any',
    natureFilter: 'any',
    selectedIds: ['q-1', 'q-2'],
    overrides: { totalMarks: 100 },
    templateId: 'default',
    setCode: 'ক',
    seed: 42,
    includeOmrSheet: true,
    savedAt: '2026-12-19T00:19:00.000Z',
  };
}

describe('validateQpgDraft audit (19 Dec 2026)', () => {
  it('accepts a well-formed draft unchanged', () => {
    const draft = validDraft();
    expect(validateQpgDraft(draft)).toEqual(draft);
  });

  it('rejects corrupt, old-version and wrong-shaped drafts', () => {
    expect(validateQpgDraft(null)).toBeNull();
    expect(validateQpgDraft('draft')).toBeNull();
    expect(validateQpgDraft([])).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), version: 'v0' })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), stream: 'vocational' })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), setCode: 'ঙ' })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), seed: Number.NaN })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), chapterIds: 'ch-1' })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), selectedIds: [1, 2] })).toBeNull();
    expect(validateQpgDraft({ ...validDraft(), overrides: null })).toBeNull();
  });

  it('dedupes chapter, exercise and selected id lists', () => {
    const out = validateQpgDraft({
      ...validDraft(),
      chapterIds: ['ch-1', 'ch-1', 'ch-2'],
      exerciseIds: ['ex-1', 'ex-1'],
      selectedIds: ['q-1', 'q-1', 'q-2'],
    });
    expect(out?.chapterIds).toEqual(['ch-1', 'ch-2']);
    expect(out?.exerciseIds).toEqual(['ex-1']);
    expect(out?.selectedIds).toEqual(['q-1', 'q-2']);
  });

  it('dedupes topicIds like every other id list', () => {
    const out = validateQpgDraft({ ...validDraft(), topicIds: ['tp-1', 'tp-1', 'tp-2'] });
    expect(out?.topicIds).toEqual(['tp-1', 'tp-2']);
  });

  it('drops non-finite numeric overrides, keeps finite ones', () => {
    const out = validateQpgDraft({
      ...validDraft(),
      overrides: { totalMarks: Number.NaN, timeMinutes: 120, seed: Number.POSITIVE_INFINITY },
    });
    expect(out?.overrides.totalMarks).toBeUndefined();
    expect(out?.overrides.timeMinutes).toBe(120);
    expect(out?.overrides.seed).toBeUndefined();
  });
});
