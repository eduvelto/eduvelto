// Eduvelto — shared Tesseract worker factory (Lane B2, 21 Dec 2026).
//
// Why: tesseract.js defaults load the worker script and the WASM core
// from cdn.jsdelivr.net at runtime. If that CDN is blocked/slow (seen
// in the sandbox e2e, Lane B), every OCR tool fails even though the
// page itself loaded. Self-hosting worker+core under /tesseract/
// (copied from node_modules by scripts/copy-tesseract-assets.mjs at
// build time) removes that dependency. Language traineddata still
// loads on demand from the tessdata CDN (eng/ben/hin/ara/spa are
// 2–5 MB each; self-hosting all five is a separate owner decision) —
// callers already show a clear "needs internet first time" error.
//
// Fallback: if the self-hosted worker fails to start (assets missing
// in an old deploy), retry once with library defaults so OCR still
// works wherever the CDN is reachable. Never fake a result.

type Logger = (m: { status: string; progress: number }) => void;

export interface OcrBlockWord {
  text?: string;
  bbox?: { x0?: number; y0?: number; x1?: number; y1?: number };
  confidence?: number;
}

export interface OcrBlock {
  paragraphs?: Array<{ lines?: Array<{ words?: OcrBlockWord[] }> }>;
}

export interface OcrWorker {
  recognize: (
    image: string,
    options?: Record<string, unknown>,
    output?: Record<string, unknown>,
  ) => Promise<{ data: { text?: string; blocks?: OcrBlock[] | null } }>;
  terminate: () => Promise<unknown>;
}

const SELF_HOSTED = {
  workerPath: '/tesseract/worker.min.js',
  // Directory must contain tesseract-core{,-simd,-relaxedsimd}-lstm.wasm.js
  corePath: '/tesseract',
  workerBlobURL: false,
} as const;

export async function createOcrWorker(
  language: string,
  opts: { logger?: Logger } = {},
): Promise<OcrWorker> {
  const { createWorker } = await import('tesseract.js');
  try {
    return (await createWorker(language, undefined, {
      ...SELF_HOSTED,
      logger: opts.logger,
    })) as unknown as OcrWorker;
  } catch {
    // Self-hosted assets unavailable — one retry with CDN defaults.
    return (await createWorker(language, undefined, {
      logger: opts.logger,
    })) as unknown as OcrWorker;
  }
}
