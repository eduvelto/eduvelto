// S12 PDF→Excel / PDF→PPT (12 Dec 2026) — engine tests.
// Real files in, real files out: a pdf-lib table PDF is converted,
// the .xlsx is parsed back with SheetJS, and the .pptx is unzipped
// and its slide XML read. A text-less PDF must be refused honestly.
import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { unzipSync, strFromU8 } from 'fflate';
import {
  cellValue, convertPdfToExcel, extractPdfRows, itemsToRows, xlsxFileName,
} from '../../tools/pdfToExcel';
import {
  bodyFontSize, convertPdfToPpt, pagesToSlides, pptxFileName,
} from '../../tools/pdfToPpt';

const STANDARD_FONTS = new URL(
  '../../../../node_modules/pdfjs-dist/standard_fonts/',
  import.meta.url,
).pathname;

/** Two-page PDF: page 1 a 3-column table, page 2 title + lines. */
async function makeTablePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([595, 842]);
  const rows: Array<[string, string, string]> = [
    ['Name', 'Roll', 'Marks'],
    ['Rahim Uddin', '1', '85'],
    ['Karim Ahmed', '2', '1,250'],
    ['Salma Khatun', '3', '78.5'],
  ];
  rows.forEach((row, i) => {
    const y = 780 - i * 30;
    p1.drawText(row[0], { x: 50, y, size: 12, font });
    p1.drawText(row[1], { x: 250, y, size: 12, font });
    p1.drawText(row[2], { x: 380, y, size: 12, font });
  });
  const p2 = doc.addPage([595, 842]);
  p2.drawText('Class Routine Summary', { x: 50, y: 780, size: 18, font });
  p2.drawText('First period starts at nine in the morning.', { x: 50, y: 730, size: 12, font });
  p2.drawText('Second period is mathematics for class eight.', { x: 50, y: 700, size: 12, font });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function makeBlankPdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('itemsToRows / cellValue (pure)', () => {
  it('splits cells by horizontal gap and orders rows top-down', () => {
    const rows = itemsToRows([
      { str: '85', x: 380, y: 750, width: 14, height: 12 },
      { str: 'Rahim', x: 50, y: 750, width: 34, height: 12 },
      { str: '1', x: 250, y: 750, width: 7, height: 12 },
      { str: 'Name', x: 50, y: 780, width: 30, height: 12 },
    ]);
    expect(rows).toEqual([['Name'], ['Rahim', '1', '85']]);
  });

  it('keeps close words in one cell', () => {
    const rows = itemsToRows([
      { str: 'Rahim', x: 50, y: 750, width: 34, height: 12 },
      { str: 'Uddin', x: 88, y: 750, width: 30, height: 12 },
    ]);
    expect(rows).toEqual([['Rahim Uddin']]);
  });

  it('numbers become numbers; leading-zero and % stay text', () => {
    expect(cellValue('1,250')).toBe(1250);
    expect(cellValue('78.5')).toBe(78.5);
    expect(cellValue('-3')).toBe(-3);
    expect(cellValue('01712345678')).toBe('01712345678');
    expect(cellValue('85%')).toBe('85%');
    expect(cellValue('Rahim')).toBe('Rahim');
  });

  it('file names are safe', () => {
    expect(xlsxFileName('my/report')).toBe('my_report.xlsx');
    expect(pptxFileName('')).toBe('presentation.pptx');
  });
});

describe('PDF to Excel (real conversion)', () => {
  it('extracts the table as rows/cells and writes a parseable .xlsx', async () => {
    const pdf = await makeTablePdf();
    const extracted = await extractPdfRows(pdf, { standardFontDataUrl: STANDARD_FONTS });
    expect(extracted.pageCount).toBe(2);
    expect(extracted.pages[0].rows).toEqual([
      ['Name', 'Roll', 'Marks'],
      ['Rahim Uddin', '1', '85'],
      ['Karim Ahmed', '2', '1,250'],
      ['Salma Khatun', '3', '78.5'],
    ]);
    expect(extracted.multiCellRows).toBe(4);
    expect(extracted.maxColumns).toBe(3);

    const out = await convertPdfToExcel(pdf, { standardFontDataUrl: STANDARD_FONTS });
    expect(out.blob.size).toBeGreaterThan(1000);
    const XLSX = await import('xlsx');
    const wb = XLSX.read(new Uint8Array(await out.blob.arrayBuffer()), { type: 'array' });
    expect(wb.SheetNames).toEqual(['Page 1', 'Page 2']);
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets['Page 1'], { header: 1 }) as unknown[][];
    expect(aoa[0]).toEqual(['Name', 'Roll', 'Marks']);
    // Numbers are real numbers in the sheet, not text.
    expect(aoa[1]).toEqual(['Rahim Uddin', 1, 85]);
    expect(aoa[2][2]).toBe(1250);
    expect(aoa[3][2]).toBe(78.5);
  });

  it('refuses a text-less (scanned-like) PDF instead of an empty workbook', async () => {
    const pdf = await makeBlankPdf();
    await expect(
      convertPdfToExcel(pdf, { standardFontDataUrl: STANDARD_FONTS }),
    ).rejects.toThrow(/no readable text/);
  });
});

describe('PDF to PPT (real conversion)', () => {
  it('one slide per page, title + bullets, valid OOXML parts', async () => {
    const pdf = await makeTablePdf();
    const extracted = await extractPdfRows(pdf, { standardFontDataUrl: STANDARD_FONTS });
    const slides = pagesToSlides(extracted);
    expect(slides).toHaveLength(2);
    expect(slides[0].title).toBe('Name | Roll | Marks');
    expect(slides[1].title).toBe('Class Routine Summary');
    expect(slides[1].bullets).toHaveLength(2);

    const out = await convertPdfToPpt(pdf, { standardFontDataUrl: STANDARD_FONTS });
    expect(out.slideCount).toBe(2);
    expect(out.blob.size).toBeGreaterThan(1000);
    const parts = unzipSync(new Uint8Array(await out.blob.arrayBuffer()));
    const names = Object.keys(parts);
    for (const required of [
      '[Content_Types].xml',
      '_rels/.rels',
      'ppt/presentation.xml',
      'ppt/slideMasters/slideMaster1.xml',
      'ppt/slideLayouts/slideLayout1.xml',
      'ppt/theme/theme1.xml',
      'ppt/slides/slide1.xml',
      'ppt/slides/slide2.xml',
    ]) {
      expect(names, required).toContain(required);
    }
    const slide2 = strFromU8(parts['ppt/slides/slide2.xml']);
    expect(slide2).toContain('Class Routine Summary');
    expect(slide2).toContain('First period starts at nine');
    expect(strFromU8(parts['ppt/presentation.xml'])).toContain('sldSz');
  });

  it('refuses a text-less PDF instead of empty slides', async () => {
    const pdf = await makeBlankPdf();
    await expect(
      convertPdfToPpt(pdf, { standardFontDataUrl: STANDARD_FONTS }),
    ).rejects.toThrow(/no readable text/);
  });

  it('body font shrinks for dense pages', () => {
    expect(bodyFontSize(5)).toBe(20);
    expect(bodyFontSize(30)).toBe(10);
  });
});
