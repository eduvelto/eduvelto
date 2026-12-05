// Eduvelto — Sign PDF tests (6 Dec 2026, PDF batch slice 3).
//
// Date format, saved-signature storage (fake localStorage), and the
// signPdf wrapper: empty items are refused, placed items land in the
// output.

import { describe, expect, it } from 'vitest';
import {
  clearSavedSignatures,
  formatSignatureDate,
  loadSavedSignatures,
  removeSavedSignature,
  saveSignature,
  signPdf,
  type SavedSignature,
  type SignatureStorage,
} from '../../tools/pdfSigner';
import { addItem, emptyItems, makeTextItem } from '../../tools/pdfCanvasEditor';
import { extractPdfText } from '../../tools/pdfToText';

function fakeStorage(): SignatureStorage & { store: Record<string, string> } {
  const store: Record<string, string> = {};
  return {
    store,
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
    removeItem: (k: string) => {
      delete store[k];
    },
  };
}

function sig(id: string): SavedSignature {
  return { id, name: `Sig ${id}`, dataUrl: 'data:image/png;base64,AAA', mime: 'image/png', createdAt: 1 };
}

async function makeFixture(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([595, 842]);
  p1.drawText('Contract page one', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'fixture.pdf', { type: 'application/pdf' });
}

describe('formatSignatureDate', () => {
  it('writes the date out in full', () => {
    expect(formatSignatureDate(new Date(2026, 11, 6))).toBe('6 December 2026');
  });
});

describe('saved signatures', () => {
  it('round-trips through storage, newest first, capped at five', () => {
    const storage = fakeStorage();
    expect(loadSavedSignatures(storage)).toEqual([]);
    for (let i = 1; i <= 6; i++) saveSignature(sig(`s${i}`), storage);
    const loaded = loadSavedSignatures(storage);
    expect(loaded.length).toBe(5);
    expect(loaded[0].id).toBe('s6');
    expect(loaded.map((s) => s.id)).not.toContain('s1');
  });

  it('removes one signature and clears all', () => {
    const storage = fakeStorage();
    saveSignature(sig('a'), storage);
    saveSignature(sig('b'), storage);
    const afterRemove = removeSavedSignature('a', storage);
    expect(afterRemove.map((s) => s.id)).toEqual(['b']);
    clearSavedSignatures(storage);
    expect(loadSavedSignatures(storage)).toEqual([]);
  });

  it('tolerates corrupt stored data', () => {
    const storage = fakeStorage();
    storage.setItem('eduvelto-saved-signatures', '{not json');
    expect(loadSavedSignatures(storage)).toEqual([]);
  });
});

describe('signPdf', () => {
  it('refuses to sign with nothing placed', async () => {
    const fixture = await makeFixture();
    await expect(signPdf(fixture, emptyItems())).rejects.toThrow('Place a signature');
  });

  it('draws placed items into the output', async () => {
    const fixture = await makeFixture();
    const items = addItem(
      emptyItems(),
      1,
      makeTextItem({ x: 50, y: 100, text: '6 December 2026', size: 12, color: '#0a3d2c', bold: false }),
    );
    const result = await signPdf(fixture, items);
    expect(result.pageCount).toBe(1);
    expect(result.itemCount).toBe(1);
    const file = new File([result.blob], 'out.pdf', { type: 'application/pdf' });
    const text = await extractPdfText(file);
    expect(text.text).toContain('6 December 2026');
    expect(text.text).toContain('Contract page one');
  });
});
