// Worker4 NCTB/QM fixes (23 Dec 2026): practice pools never surface
// as verified, library payloads carry no counts + a preview chapter,
// book summary has no duplicate h1, hub cards link canonical.
import { describe, expect, it, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as prerender from '../../../scripts/prerender.mjs';
import { qpgLibraryChaptersFor, loadQpgLibraryQuestions } from '../qpgLibrary';
import { qpgPracticeChaptersFor } from '../qpgPractice';
import { qpgPrimaryChaptersFor } from '../qpgPrimary';
import { qpgSecondaryChaptersFor } from '../qpgSecondary';
import { QPG_LIBRARY_MANIFEST } from '../qpgLibraryManifest';
import { qpgChapterMcqCount } from '../questionPaper';

const FIXTURE = join(process.cwd(), 'scripts/fixtures/books.json');

describe('practice pools never verified (23 Dec 2026)', () => {
  it('all four practice chapter builders carry practiceCount, verifiedCount 0', () => {
    const sets = [
      qpgLibraryChaptersFor('general', 'class-8', 'bangla'),
      qpgPracticeChaptersFor('general', 'class-11', 'english'),
      qpgPrimaryChaptersFor('general', 'class-3', 'bangla'),
      qpgSecondaryChaptersFor('general', 'class-7', 'science'),
    ];
    for (const chapters of sets) {
      expect(chapters.length).toBeGreaterThan(0);
      for (const ch of chapters) {
        expect(ch.countKind).toBe('practice');
        expect(ch.verifiedCount).toBe(0);
        expect(ch.cqVerifiedCount ?? 0).toBe(0);
        expect(qpgChapterMcqCount(ch)).toBe(ch.practiceCount ?? 0);
        for (const t of ch.topics) expect(t.verifiedCount).toBe(0);
      }
    }
  });

  afterEach(() => vi.unstubAllGlobals());

  it('loader forces verified:false even when the chunk says true', async () => {
    const chunk = QPG_LIBRARY_MANIFEST[0];
    const chapterId = chunk.chapters[0].id;
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      json: async () => ({
        questions: [{ id: 'x1', chapterId, verified: true, questionText: 'Q?' }],
      }),
    }));
    const qs = await loadQpgLibraryQuestions([chapterId]);
    expect(qs).toHaveLength(1);
    expect(qs[0].verified).toBe(false);
  });
});

describe('library payloads (23 Dec 2026)', () => {
  const raw = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  const { books } = prerender.normalizeBooksFixture(raw);
  const { chapters } = prerender.normalizeChaptersFixture(raw);

  it('previewChaptersByBook gives every fixture book a preview chapter', () => {
    const byBook = prerender.previewChaptersByBook(chapters);
    expect(byBook.size).toBe(books.length);
    for (const book of books) {
      const preview = byBook.get(book.id);
      expect(preview?.length, book.id).toBeGreaterThan(0);
      expect(preview?.[0]?.isPreview).toBe(true);
    }
  });

  it('book/library/home/class payloads contain no question/chapter counts', () => {
    const byBook = prerender.previewChaptersByBook(chapters);
    const book = books[0];
    const payloads = [
      prerender.buildBookPayload(`/bn/books/${book.id}`, book, byBook.get(book.id)),
      prerender.buildLibraryPayload('/bn/library', books),
      prerender.buildHomePayload('/bn', books),
      prerender.buildClassDetailPayload('/bn/class/hsc', 'hsc', books),
    ];
    for (const p of payloads) {
      const json = JSON.stringify(p);
      expect(json).not.toContain('questionCount');
      expect(json).not.toContain('chapterCount');
      expect(json).not.toContain('totalQuestions');
    }
    const bookPayload = prerender.buildBookPayload(`/bn/books/${book.id}`, book, byBook.get(book.id));
    expect(bookPayload.chapters.length).toBeGreaterThan(0);
    expect(typeof bookPayload.book.hasMoreChapters).toBe('boolean');
  });

  it('book summary HTML has no h1 and lists preview chapter titles', () => {
    const byBook = prerender.previewChaptersByBook(chapters);
    const book = books.find((b) => b.id === 'c8-agriculture');
    expect(book).toBeDefined();
    const html = prerender.buildBookSummaryHtml(book!, 'bn', byBook.get(book!.id));
    expect(html).not.toContain('<h1');
    expect(html).toContain(byBook.get(book!.id)![0].title);
  });

  it('library hub cards link to canonical /books/<id>', () => {
    const src = readFileSync(join(process.cwd(), 'src/pages/LibraryPage.tsx'), 'utf8');
    expect(src).not.toContain('to={`/library/${');
    expect(src).toContain('to={`/books/${b.bookId}`}');
  });
});
