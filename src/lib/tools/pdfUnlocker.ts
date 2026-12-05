// Eduvelto — PDF Unlocker logic (6 Dec 2026, PDF batch step 5).
//
// Removes the password/lock from a PDF the user is allowed to open,
// 100% in the browser. Two cases, exactly as the spec (§2.24):
// (a) open-password — the user supplies it; (b) permissions-only
// (opens fine, blocks printing/copying) — blank password lifts the
// limits without knowing any password.
//
// Engine: QPDF in WebAssembly (`@neslinesli93/qpdf-wasm` 0.3.1, the
// same library pdf-password-protector uses for `--encrypt`). The
// `--decrypt` path was VERIFIED before this tool was built (probe
// 6 Dec 2026, real qpdf-wasm + real PDFs): AES-256 user-password
// file decrypts with the right password (exit 0, output opens with
// no password, pages intact), wrong password fails (exit != 0),
// a permissions-only file (empty user password) decrypts with no
// password, and `--decrypt` on a plain file succeeds as a copy.
// RC4-40 and AES-128 fixtures are covered by the vitest suite.
//
// The qpdf loader below duplicates the small loader in
// pdfPasswordProtector.ts on purpose: that file's loader is not
// exported, and this slice may not edit other tools' files. The
// WASM module loads lazily (dynamic import inside the function only).
//
// Detection note (verified 6 Dec 2026): pdf-lib CANNOT be the
// encryption detector — for AES-256 (and qpdf's AES-128) output the
// xref stream itself is encrypted, so `PDFDocument.load(...,
// { ignoreEncryption: true })` throws before it can report
// `isEncrypted`. QPDF itself is the detector: `--check` (exit 0 =
// opens without a password) + `--show-encryption` (stdout says
// "File is not encrypted" for plain files). QPDF's stdout is
// captured through the Emscripten `print` hook, drained per call.
//
// Honest limits (stated in the UI, never hidden):
// - A wrong password fails immediately; an unknown open password
//   can NEVER be bypassed — no brute force, ever.
// - Only files the user owns or is allowed to open.

import { PDF_BATCH_MAX_MB } from './pdfSample';

export const PDF_UNLOCK_MAX_MB = PDF_BATCH_MAX_MB;

/** QPDF command exit codes: 0 = success, 2 = error (incl. bad password). */
const QPDF_EXIT_OK = 0;

/** Minimal Emscripten FS surface we use (the package's own .d.ts
 *  only declares mkdir/mount/unmount/readFile). */
interface QpdfFs {
  writeFile(path: string, data: Uint8Array): void;
  readFile(path: string): Uint8Array;
  unlink(path: string): void;
}

interface QpdfInstance {
  callMain(args: string[]): number;
  FS: QpdfFs;
}

/** The package's own .d.ts omits `noInitialRun`, so the factory is
 *  typed locally (verified against the README + runtime behaviour). */
type QpdfModuleFactory = (opts: {
  locateFile: () => string;
  noInitialRun?: boolean;
  print?: (line: string) => void;
}) => Promise<QpdfInstance>;

const moduleCache = new Map<string, Promise<QpdfInstance>>();

/** Current stdout sink for qpdf's `print` hook (set only around a
 *  synchronous callMain, so per-call capture is safe). */
let printSink: ((line: string) => void) | null = null;

async function loadQpdf(wasmUrl: string): Promise<QpdfInstance> {
  const cached = moduleCache.get(wasmUrl);
  if (cached) return cached;
  const loaded = (async (): Promise<QpdfInstance> => {
    const { default: createModule } = (await import('@neslinesli93/qpdf-wasm')) as unknown as {
      default: QpdfModuleFactory;
    };
    const mod = await createModule({
      locateFile: () => wasmUrl,
      noInitialRun: true,
      print: (line: string) => {
        printSink?.(line);
      },
    });
    return mod;
  })();
  moduleCache.set(wasmUrl, loaded);
  return loaded;
}

/**
 * The WASM file's URL. In the browser it is the bundled asset
 * (`?url` import, emitted by Vite); in Node tests the caller passes
 * the filesystem path explicitly.
 */
export async function defaultUnlockWasmUrl(): Promise<string> {
  if (typeof window === 'undefined') {
    throw new Error('defaultUnlockWasmUrl needs a browser — pass the qpdf.wasm path explicitly');
  }
  const { default: wasmUrl } = await import('@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url');
  return wasmUrl;
}

export interface UnlockPdfResult {
  blob: Blob;
  /** True when the input carried any encryption (open password and/or limits). */
  wasEncrypted: boolean;
  /** True when the file would not open without a password. */
  hadOpenPassword: boolean;
  pageCount: number;
}

export interface UnlockPdfOptions {
  /** Override for tests: where qpdf.wasm lives. */
  wasmUrl?: string;
}

function uniqueTag(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** Run one qpdf command, capturing its stdout. */
function runQpdf(qpdf: QpdfInstance, args: string[]): { code: number; stdout: string } {
  const lines: string[] = [];
  printSink = (line: string) => {
    lines.push(line);
  };
  try {
    const code = qpdf.callMain(args);
    return { code, stdout: lines.join('\n') };
  } finally {
    printSink = null;
  }
}

/** Page count of an (unencrypted) PDF via pdf-lib; -1 when unreadable. */
async function countPages(bytes: Uint8Array): Promise<number> {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    return doc.getPageCount();
  } catch {
    return -1;
  }
}

/**
 * Remove the password/lock from a PDF.
 *
 * @param pdf the locked (or plain) PDF as a File/Blob.
 * @param password the open password, or '' when the file only blocks
 *   printing/copying (permissions-only).
 * @returns the unlocked PDF bytes + what kind of lock it had.
 * @throws on empty/non-PDF input, an unreadable file, a wrong
 *   password, or a missing password on an open-password file.
 */
export async function unlockPdf(
  pdf: Blob,
  password: string,
  opts: UnlockPdfOptions = {},
): Promise<UnlockPdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('unlockPdf needs a non-empty PDF file');
  }
  if (pdf.size > PDF_UNLOCK_MAX_MB * 1024 * 1024) {
    throw new Error(`This PDF is larger than ${PDF_UNLOCK_MAX_MB} MB — choose a smaller file`);
  }
  if (typeof password !== 'string') {
    throw new Error('Password must be a string');
  }

  const bytes = new Uint8Array(await pdf.arrayBuffer());
  // A real PDF starts with %PDF-; anything else is not a PDF at all
  // (and must fail here, not as a "wrong password" later).
  const header = new TextDecoder('latin1').decode(bytes.subarray(0, 5));
  if (header !== '%PDF-') {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }

  // Fast path: pdf-lib CAN read plain files (and encrypted files
  // whose xref is not encrypted). A plain file never loads WASM.
  const fastCount = await countPages(bytes);
  if (fastCount >= 0) {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    if (!doc.isEncrypted) {
      return { blob: pdf, wasEncrypted: false, hadOpenPassword: false, pageCount: fastCount };
    }
    // Encrypted with a readable xref (e.g. RC4 / some AES-128):
    // still needs qpdf for the actual decrypt — fall through with
    // the known page count.
    return decryptWithQpdf(bytes, password, fastCount, opts);
  }

  // pdf-lib could not parse the file at all: AES-256-style
  // encryption (xref stream encrypted) or a damaged file. QPDF
  // decides: --check opens permissions-only files fine.
  return decryptWithQpdf(bytes, password, -1, opts);
}

async function decryptWithQpdf(
  bytes: Uint8Array,
  password: string,
  knownPageCount: number,
  opts: UnlockPdfOptions,
): Promise<UnlockPdfResult> {
  const wasmUrl = opts.wasmUrl ?? (await defaultUnlockWasmUrl());
  const qpdf = await loadQpdf(wasmUrl);
  const tag = uniqueTag();
  const inPath = `/unlock-in-${tag}.pdf`;
  const outPath = `/unlock-out-${tag}.pdf`;
  try {
    qpdf.FS.writeFile(inPath, bytes);
    // `--check` with no password: exit 0 means the file opens
    // without one (plain or permissions-only); anything else means
    // an open password is required.
    const check = runQpdf(qpdf, ['--check', inPath]);
    const hadOpenPassword = check.code !== QPDF_EXIT_OK;
    if (hadOpenPassword && password.length === 0) {
      throw new Error(
        'This PDF needs a password to open — type it in the password field (an unknown password cannot be recovered)',
      );
    }

    const decryptArgs: string[] = [];
    if (password.length > 0) decryptArgs.push(`--password=${password}`);
    decryptArgs.push('--decrypt', '--', inPath, outPath);
    const decrypted = runQpdf(qpdf, decryptArgs);
    if (decrypted.code !== QPDF_EXIT_OK) {
      throw new Error(
        'Wrong password — the file could not be unlocked. Check the password and try again (or the file may be too damaged to open).',
      );
    }
    const outBytes = qpdf.FS.readFile(outPath);
    if (outBytes.length === 0) {
      throw new Error('Could not unlock this PDF — the output was empty');
    }
    const outCount = await countPages(outBytes);
    if (outCount < 1) {
      throw new Error('Could not unlock this PDF — the output could not be read');
    }
    if (knownPageCount > 0 && outCount !== knownPageCount) {
      throw new Error('Could not unlock this PDF — the page count changed');
    }

    if (!hadOpenPassword) {
      // Opens without a password: plain file, or permissions-only.
      // `--show-encryption` stdout tells them apart.
      const show = runQpdf(qpdf, ['--show-encryption', inPath]);
      if (/File is not encrypted/i.test(show.stdout)) {
        // Plain file (pdf-lib just could not parse it): nothing to
        // unlock — hand back the original bytes, untouched.
        return {
          blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
          wasEncrypted: false,
          hadOpenPassword: false,
          pageCount: outCount,
        };
      }
    }
    return {
      blob: new Blob([outBytes as BlobPart], { type: 'application/pdf' }),
      wasEncrypted: true,
      hadOpenPassword,
      pageCount: outCount,
    };
  } finally {
    for (const p of [inPath, outPath]) {
      try {
        qpdf.FS.unlink(p);
      } catch {
        /* already gone — ignore */
      }
    }
  }
}
