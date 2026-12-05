// PDF Unlocker — unit tests (real QPDF WASM + real PDF fixtures).
//
// `--decrypt` was verified by probe before this tool was built
// (6 Dec 2026): AES-256 user-password file decrypts with the right
// password (exit 0, output opens with no password, pages intact),
// wrong password fails, a permissions-only file decrypts with no
// password, `--decrypt` on a plain file succeeds as a copy. This
// suite locks those behaviours in, plus RC4-40 and AES-128 fixtures
// (qpdf itself encrypts them — the spec's revision matrix).
import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { checkProtectedPdf, protectPdf } from '../../tools/pdfPasswordProtector';
import { unlockPdf } from '../../tools/pdfUnlocker';

/** Filesystem path to the qpdf.wasm binary (Node tests pass it explicitly). */
const WASM_PATH = fileURLToPath(
  new URL(
    '../../../../node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm',
    import.meta.url,
  ),
);

interface QpdfFs {
  writeFile(path: string, data: Uint8Array): void;
  readFile(path: string): Uint8Array;
  unlink(path: string): void;
}
interface QpdfInstance {
  callMain(args: string[]): number;
  FS: QpdfFs;
}
type QpdfModuleFactory = (opts: {
  locateFile: () => string;
  noInitialRun?: boolean;
}) => Promise<QpdfInstance>;

async function loadQpdf(): Promise<QpdfInstance> {
  const { default: createModule } = (await import(
    '@neslinesli93/qpdf-wasm'
  )) as unknown as { default: QpdfModuleFactory };
  return createModule({ locateFile: () => WASM_PATH, noInitialRun: true });
}

/** Build a small 2-page PDF fixture. */
async function makePdf(): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 2; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Secret page ${i}`, { x: 50, y: 500, size: 24, font, color: rgb(0, 0, 0) });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/** Encrypt with qpdf directly (for revisions protectPdf cannot make: RC4, AES-128, empty user). */
async function qpdfEncrypt(
  pdf: Blob,
  args: string[],
): Promise<Blob> {
  const qpdf = await loadQpdf();
  const tag = `enc-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const inPath = `/in-${tag}.pdf`;
  const outPath = `/out-${tag}.pdf`;
  try {
    qpdf.FS.writeFile(inPath, new Uint8Array(await pdf.arrayBuffer()));
    const code = qpdf.callMain([...args, '--', inPath, outPath]);
    expect(code).toBe(0);
    const out = qpdf.FS.readFile(outPath);
    return new Blob([out as BlobPart], { type: 'application/pdf' });
  } finally {
    for (const p of [inPath, outPath]) {
      try {
        qpdf.FS.unlink(p);
      } catch {
        /* already gone */
      }
    }
  }
}

describe('unlockPdf — AES-256 user password (via protectPdf)', () => {
  it('unlocks with the right password; output opens with no password, pages intact', async () => {
    const pdf = await makePdf();
    const enc = await protectPdf(pdf, 'secret123', 'owner456', { wasmUrl: WASM_PATH });
    const result = await unlockPdf(enc, 'secret123', { wasmUrl: WASM_PATH });
    expect(result.wasEncrypted).toBe(true);
    expect(result.hadOpenPassword).toBe(true);
    expect(result.pageCount).toBe(2);
    expect(result.blob.type).toBe('application/pdf');
    expect(await checkProtectedPdf(result.blob, '', { wasmUrl: WASM_PATH })).toBe(
      'not-encrypted',
    );
    const loaded = await PDFDocument.load(new Uint8Array(await result.blob.arrayBuffer()));
    expect(loaded.getPageCount()).toBe(2);
  }, 60000);

  it('rejects a wrong password and a blank password on an open-password file', async () => {
    const pdf = await makePdf();
    const enc = await protectPdf(pdf, 'secret123', 'owner456', { wasmUrl: WASM_PATH });
    await expect(unlockPdf(enc, 'wrong-pass', { wasmUrl: WASM_PATH })).rejects.toThrow(
      /Wrong password/,
    );
    await expect(unlockPdf(enc, '', { wasmUrl: WASM_PATH })).rejects.toThrow(
      /needs a password to open/,
    );
  }, 60000);
});

describe('unlockPdf — permissions-only and other revisions (via qpdf)', () => {
  it('lifts printing/copying limits with a blank password', async () => {
    const pdf = await makePdf();
    const perm = await qpdfEncrypt(pdf, ['--encrypt', '', 'owner456', '256']);
    const result = await unlockPdf(perm, '', { wasmUrl: WASM_PATH });
    expect(result.wasEncrypted).toBe(true);
    expect(result.hadOpenPassword).toBe(false);
    expect(result.pageCount).toBe(2);
    expect(await checkProtectedPdf(result.blob, '', { wasmUrl: WASM_PATH })).toBe(
      'not-encrypted',
    );
  }, 60000);

  it('unlocks an RC4-40 file', async () => {
    const pdf = await makePdf();
    const enc = await qpdfEncrypt(pdf, ['--allow-weak-crypto', '--encrypt', 'rc4pass', 'rc4owner', '40']);
    const result = await unlockPdf(enc, 'rc4pass', { wasmUrl: WASM_PATH });
    expect(result.wasEncrypted).toBe(true);
    expect(result.hadOpenPassword).toBe(true);
    expect(await checkProtectedPdf(result.blob, '', { wasmUrl: WASM_PATH })).toBe(
      'not-encrypted',
    );
  }, 60000);

  it('unlocks an AES-128 file', async () => {
    const pdf = await makePdf();
    const enc = await qpdfEncrypt(pdf, [
      '--encrypt', 'aes128pass', 'aes128owner', '128', '--use-aes=y',
    ]);
    const result = await unlockPdf(enc, 'aes128pass', { wasmUrl: WASM_PATH });
    expect(result.wasEncrypted).toBe(true);
    expect(result.hadOpenPassword).toBe(true);
    expect(await checkProtectedPdf(result.blob, '', { wasmUrl: WASM_PATH })).toBe(
      'not-encrypted',
    );
  }, 60000);
});

describe('unlockPdf — plain and invalid input', () => {
  it('passes a plain PDF through untouched, no WASM needed', async () => {
    const pdf = await makePdf();
    const result = await unlockPdf(pdf, '');
    expect(result.wasEncrypted).toBe(false);
    expect(result.hadOpenPassword).toBe(false);
    expect(result.pageCount).toBe(2);
    expect(result.blob).toBe(pdf);
  });

  it('rejects empty and non-PDF input', async () => {
    await expect(unlockPdf(new Blob([]), '')).rejects.toThrow(/non-empty/);
    await expect(
      unlockPdf(new Blob(['not a pdf at all'], { type: 'text/plain' }), ''),
    ).rejects.toThrow(/Could not read this file as a PDF/);
  });
});
