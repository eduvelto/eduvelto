// PDF batch, final edit quintet (6 Dec 2026) — header/footer + Bates
// numbering. Stamps are drawn text, so pdf.js text extraction
// verifies them; positions are checked through the pure anchor
// helpers in pdfVisualCoords.test.ts.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import {
  resolveStampTemplate,
  stampPdfHeaderFooter,
  todayStampDate,
} from '../../tools/pdfHeaderFooter';
import { formatBatesNumber, stampBatesNumbers } from '../../tools/pdfBatesNumbering';
import { extractPdfText } from '../../tools/pdfToText';

async function makePdf(count: number, opts?: { rotate?: number }): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= count; i += 1) {
    const page = doc.addPage([595, 842]);
    if (opts?.rotate) page.setRotation(degrees(opts.rotate));
    page.drawText(`Page ${i}`, { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function pageTextsOf(blob: Blob): Promise<string[]> {
  const file = new File([blob], 't.pdf', { type: 'application/pdf' });
  const result = await extractPdfText(file);
  return result.perPage.map((p) => p.text);
}

describe('resolveStampTemplate', () => {
  it('fills in every code and leaves unknown braces alone', () => {
    expect(
      resolveStampTemplate('Page {page} of {total} — {date} — {file} — {other}', {
        page: 2,
        total: 5,
        date: '6 Dec 2026',
        file: 'report',
      }),
    ).toBe('Page 2 of 5 — 6 Dec 2026 — report — {other}');
  });

  it('todayStampDate matches the local date', () => {
    expect(todayStampDate(new Date(2026, 11, 6))).toBe('6 Dec 2026');
  });
});

describe('stampPdfHeaderFooter', () => {
  it('stamps header + footer on every page with codes resolved', async () => {
    const pdf = await makePdf(3);
    const out = await stampPdfHeaderFooter(pdf, {
      headerText: 'Report {file}',
      footerText: 'Page {page} of {total}',
      fileName: 'report.pdf',
      dateString: '6 Dec 2026',
    });
    expect(out.pageCount).toBe(3);
    expect(out.stampedPages).toEqual([1, 2, 3]);
    expect(out.hadNonLatin).toBe(false);
    const texts = await pageTextsOf(out.blob);
    expect(texts[0]).toContain('Report report');
    expect(texts[0]).toContain('Page 1 of 3');
    expect(texts[1]).toContain('Page 2 of 3');
    expect(texts[2]).toContain('Page 3 of 3');
  });

  it('{date} uses the given date and {page} is the file position', async () => {
    const pdf = await makePdf(3);
    const out = await stampPdfHeaderFooter(pdf, {
      footerText: '{date} - p{page}',
      dateString: '6 Dec 2026',
      skipFirstPage: true,
    });
    expect(out.stampedPages).toEqual([2, 3]);
    const texts = await pageTextsOf(out.blob);
    expect(texts[0]).not.toContain('6 Dec 2026');
    expect(texts[1]).toContain('6 Dec 2026 - p2');
    expect(texts[2]).toContain('6 Dec 2026 - p3');
  });

  it('a page list limits stamping to those pages', async () => {
    const pdf = await makePdf(4);
    const out = await stampPdfHeaderFooter(pdf, {
      headerText: 'HEAD',
      pages: [2, 4],
    });
    expect(out.stampedPages).toEqual([2, 4]);
    const texts = await pageTextsOf(out.blob);
    expect(texts[0]).not.toContain('HEAD');
    expect(texts[1]).toContain('HEAD');
    expect(texts[2]).not.toContain('HEAD');
    expect(texts[3]).toContain('HEAD');
  });

  it('non-Latin text is sanitised and reported', async () => {
    const pdf = await makePdf(1);
    const out = await stampPdfHeaderFooter(pdf, { footerText: 'ঢাকা {page}' });
    expect(out.hadNonLatin).toBe(true);
    const texts = await pageTextsOf(out.blob);
    expect(texts[0]).toContain('???? 1');
  });

  it('stamps land on a 90-degree rotated page too', async () => {
    const pdf = await makePdf(2, { rotate: 90 });
    const out = await stampPdfHeaderFooter(pdf, {
      footerText: 'Page {page} of {total}',
    });
    expect(out.stampedPages).toEqual([1, 2]);
    const texts = await pageTextsOf(out.blob);
    expect(texts[0]).toContain('Page 1 of 2');
    expect(texts[1]).toContain('Page 2 of 2');
  });

  it('rejects empty header+footer, bad sizes and bad pages', async () => {
    const pdf = await makePdf(2);
    await expect(stampPdfHeaderFooter(pdf, {})).rejects.toThrow('both are empty');
    await expect(
      stampPdfHeaderFooter(pdf, { footerText: 'x', fontSize: 100 }),
    ).rejects.toThrow('between 6 and 24');
    await expect(
      stampPdfHeaderFooter(pdf, { footerText: 'x', pages: [9] }),
    ).rejects.toThrow('out of range');
  });
});

describe('formatBatesNumber', () => {
  it('pads with zeros and adds prefix/suffix', () => {
    expect(formatBatesNumber('SMITH', 1, 6, '')).toBe('SMITH000001');
    expect(formatBatesNumber('ABC', 1501, 6, '-CONF')).toBe('ABC001501-CONF');
    expect(formatBatesNumber('', 42, 4, '')).toBe('0042');
  });

  it('rejects bad digits and negative numbers', () => {
    expect(() => formatBatesNumber('A', 1, 0, '')).toThrow('between 1 and 12');
    expect(() => formatBatesNumber('A', 1, 13, '')).toThrow('between 1 and 12');
    expect(() => formatBatesNumber('A', -1, 6, '')).toThrow('0 or more');
  });
});

describe('stampBatesNumbers', () => {
  it('numbers continuously across two files, 3 + 2 pages', async () => {
    const files = [
      { blob: await makePdf(3), name: 'file-a.pdf' },
      { blob: await makePdf(2), name: 'file-b.pdf' },
    ];
    const out = await stampBatesNumbers(files, {
      prefix: 'TEST',
      firstNumber: 1,
      digits: 6,
    });
    expect(out.totalPages).toBe(5);
    expect(out.files).toHaveLength(2);
    expect(out.files[0].firstNumber).toBe(1);
    expect(out.files[0].lastNumber).toBe(3);
    expect(out.files[1].firstNumber).toBe(4);
    expect(out.files[1].lastNumber).toBe(5);
    const textsA = await pageTextsOf(out.files[0].blob);
    expect(textsA[0]).toContain('TEST000001');
    expect(textsA[1]).toContain('TEST000002');
    expect(textsA[2]).toContain('TEST000003');
    const textsB = await pageTextsOf(out.files[1].blob);
    expect(textsB[0]).toContain('TEST000004');
    expect(textsB[1]).toContain('TEST000005');
  });

  it('resuming a production continues from the given number', async () => {
    const out = await stampBatesNumbers([{ blob: await makePdf(2), name: 'c.pdf' }], {
      prefix: 'ABC',
      firstNumber: 1501,
      digits: 6,
      suffix: '-CONF',
    });
    expect(out.files[0].firstNumber).toBe(1501);
    expect(out.files[0].lastNumber).toBe(1502);
    const texts = await pageTextsOf(out.files[0].blob);
    expect(texts[0]).toContain('ABC001501-CONF');
    expect(texts[1]).toContain('ABC001502-CONF');
  });

  it('rejects an empty file list and a non-PDF', async () => {
    await expect(stampBatesNumbers([], { prefix: 'A' })).rejects.toThrow('at least one PDF');
    await expect(
      stampBatesNumbers(
        [{ blob: new Blob(['junk'], { type: 'application/pdf' }), name: 'bad.pdf' }],
        { prefix: 'A' },
      ),
    ).rejects.toThrow('could not be read as a PDF');
  });
});
