// Chapter -> lessons link (26 Dec 2026): Class 8 chapters hold part
// lessons whose ids are `<chapterId>--part-a/b/c`, so a chapter page
// must fetch lessons by chapterId and show them A, B, C.
import { describe, expect, it } from 'vitest';
import { sortChapterLessons, type Lesson } from '../content';

function lesson(id: string, part: string, set = 1): Lesson {
  return {
    id,
    bookId: 'c8-agriculture',
    chapterId: 'c8-agriculture--ch-01',
    title: id,
    part,
    set,
    body: '',
    questions: [],
    questionCount: 0,
    reviewStatus: 'Published',
    isPreview: false,
  };
}

describe('sortChapterLessons', () => {
  it('orders part lessons A, B, C regardless of fetch order', () => {
    const sorted = sortChapterLessons([
      lesson('c8-agriculture--ch-01--part-c', 'C'),
      lesson('c8-agriculture--ch-01--part-a', 'A'),
      lesson('c8-agriculture--ch-01--part-b', 'B'),
    ]);
    expect(sorted.map((l) => l.part)).toEqual(['A', 'B', 'C']);
  });

  it('keeps a single legacy lesson (id == chapter id) as-is', () => {
    const sorted = sortChapterLessons([lesson('hsc-bangla-1st-paper--part-a', 'A')]);
    expect(sorted).toHaveLength(1);
  });

  it('orders by set before part', () => {
    const sorted = sortChapterLessons([
      lesson('x--part-a-set2', 'A', 2),
      lesson('x--part-c', 'C', 1),
      lesson('x--part-a', 'A', 1),
    ]);
    expect(sorted.map((l) => l.id)).toEqual(['x--part-a', 'x--part-c', 'x--part-a-set2']);
  });
});
