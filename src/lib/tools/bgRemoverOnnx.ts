// Eduvelto — Smart AI Background Remover engine (ONNX, in-browser).
//
// Two real models ship with the site (16 Dec 2026, owner order
// "Remove.bg-এর মতো স্মার্ট করো"):
//   smart    — U²-Netp (Apache-2.0), 4.4 MB, 320×320, general salient
//              subject: people, products, pets, objects. Fast download.
//   portrait — MODNet (Apache-2.0), 24.7 MB, up to 512px keeping the
//              photo's aspect ratio; finer hair/edge matting for people.
// Both run 100% in the browser via onnxruntime-web (dynamic import of
// the '/wasm' subpath only — the full bundle emits the 29.5 MB jsep
// wasm, over Cloudflare Pages' 25 MiB single-asset limit; MODNet at
// 25,888,640 bytes is under that limit). The photo never uploads.
//
// Mask handling is remove.bg-style soft alpha: the model's per-pixel
// confidence becomes the alpha channel directly (hair strands stay
// semi-transparent instead of being chopped by a hard threshold).

export type BgModelStatus = 'not-loaded' | 'loading' | 'ready' | 'failed';
export type BgModelId = 'smart' | 'portrait';

export interface ModelProgress {
  loadedBytes: number;
  totalBytes: number | null;
}

export interface BgModelConfig {
  id: BgModelId;
  modelUrl: string;
  modelName: string;
  /** Long-edge input size fed to the model. */
  inputSize: number;
  /** true: keep aspect ratio (dims rounded to a multiple of 32). */
  keepAspect: boolean;
  mean: [number, number, number];
  std: [number, number, number];
  /** U²-Net outputs need min-max normalisation (as in rembg). */
  minMaxNormalise: boolean;
  approxBytes: number;
}

export const BG_MODELS: Record<BgModelId, BgModelConfig> = {
  smart: {
    id: 'smart',
    modelUrl: '/models/u2netp.onnx',
    modelName: 'U²-Netp',
    inputSize: 320,
    keepAspect: false,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    minMaxNormalise: true,
    approxBytes: 4_574_861,
  },
  portrait: {
    id: 'portrait',
    modelUrl: '/models/modnet.onnx',
    modelName: 'MODNet',
    inputSize: 512,
    keepAspect: true,
    mean: [0.5, 0.5, 0.5],
    std: [0.5, 0.5, 0.5],
    minMaxNormalise: false,
    approxBytes: 25_888_640,
  },
};

/** Back-compat alias (older UI/tests). */
export const BG_ONNX_CONFIG = {
  modelUrl: BG_MODELS.smart.modelUrl,
  modelName: BG_MODELS.smart.modelName,
  inputSize: BG_MODELS.smart.inputSize,
  mean: BG_MODELS.smart.mean,
  std: BG_MODELS.smart.std,
  maxInputEdgePx: 2048,
  loadTimeoutMs: 120_000,
};

const LOAD_TIMEOUT_MS = 120_000;

/** Session cache per model: each model downloads once per page load. */
const sessions = new Map<BgModelId, unknown>();
const loading = new Map<BgModelId, Promise<void>>();

export function isBgModelLoaded(id: BgModelId): boolean {
  return sessions.has(id);
}

/**
 * Load a model (dynamic onnxruntime-web/wasm import) with download
 * progress. Throws honestly on timeout / HTTP error / no WebAssembly;
 * the UI catches and offers the simple solid-colour remover.
 */
export function loadBgModel(
  onProgress: (p: ModelProgress) => void,
  id: BgModelId = 'smart',
): Promise<void> {
  if (sessions.has(id)) return Promise.resolve();
  const inFlight = loading.get(id);
  if (inFlight) return inFlight;
  const promise = (async () => {
    if (typeof WebAssembly === 'undefined') {
      throw new Error('This browser cannot run the AI model (WebAssembly is unavailable) — use the simple remover instead');
    }
    const config = BG_MODELS[id];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOAD_TIMEOUT_MS);
    let modelBytes: ArrayBuffer;
    try {
      const response = await fetch(config.modelUrl, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(
          `The AI model file is not available yet (HTTP ${response.status} for ${config.modelUrl}) — use the simple remover on this page for now`,
        );
      }
      const total = response.headers.get('content-length');
      const totalBytes = total ? Number(total) : null;
      if (!response.body) {
        modelBytes = await response.arrayBuffer();
      } else {
        const reader = response.body.getReader();
        const chunks: Uint8Array[] = [];
        let loaded = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            loaded += value.length;
            onProgress({ loadedBytes: loaded, totalBytes });
          }
        }
        const merged = new Uint8Array(loaded);
        let offset = 0;
        for (const chunk of chunks) {
          merged.set(chunk, offset);
          offset += chunk.length;
        }
        modelBytes = merged.buffer as ArrayBuffer;
      }
      onProgress({ loadedBytes: modelBytes.byteLength, totalBytes: totalBytes ?? modelBytes.byteLength });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('The AI model took too long to download — check your connection and try again, or use the simple remover');
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
    const ort = await import('onnxruntime-web/wasm');
    try {
      const session = await ort.InferenceSession.create(modelBytes, {
        executionProviders: ['wasm'],
      });
      sessions.set(id, session);
    } catch {
      throw new Error('The AI model could not start in this browser — use the simple remover on this page for now');
    }
  })();
  loading.set(id, promise);
  promise.catch(() => loading.delete(id));
  return promise;
}

/** Downscale helper: keep aspect ratio, cap the long edge. Pure math. */
export function fitWithin(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const longEdge = Math.max(width, height);
  if (longEdge <= maxEdge) return { width, height };
  const scale = maxEdge / longEdge;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Model input dims: square, or aspect-kept with both sides ×32. */
export function modelInputDims(
  width: number,
  height: number,
  config: BgModelConfig,
): { width: number; height: number } {
  if (!config.keepAspect) return { width: config.inputSize, height: config.inputSize };
  const fitted = fitWithin(width, height, config.inputSize);
  const round32 = (v: number) => Math.max(32, Math.round(v / 32) * 32);
  return { width: round32(fitted.width), height: round32(fitted.height) };
}

/**
 * Apply a model mask (0-255 per pixel) as soft alpha. Values under
 * `floor` snap to 0 so faint background haze disappears; everything
 * above keeps its confidence (smooth hair edges). Pure pixel math.
 */
export function applyMaskToImage(
  image: { data: Uint8ClampedArray; width: number; height: number },
  mask: Uint8ClampedArray,
  floor = 12,
  featherPx = 0,
): void {
  const { data, width, height } = image;
  if (mask.length !== width * height) {
    throw new Error(`Mask size (${mask.length}) does not match the image (${width}x${height})`);
  }
  const soft = featherMask(mask, width, height, featherPx);
  for (let i = 0; i < width * height; i += 1) {
    const v = soft[i];
    // Rescale floor..255 -> 0..255 so edges stay smooth, haze is gone.
    data[i * 4 + 3] = v <= floor ? 0 : Math.round(((v - floor) / (255 - floor)) * 255);
  }
}

/** Cheap box blur on a single-channel mask (2 passes, radius px). */
export function featherMask(mask: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray {
  if (radius <= 0) return mask;
  const out = new Uint8ClampedArray(mask);
  const tmp = new Uint8ClampedArray(mask);
  const blurPass = (src: Uint8ClampedArray, dst: Uint8ClampedArray, horizontal: boolean) => {
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        let sum = 0;
        let count = 0;
        for (let k = -radius; k <= radius; k += 1) {
          const nx = horizontal ? x + k : x;
          const ny = horizontal ? y : y + k;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            sum += src[ny * w + nx];
            count += 1;
          }
        }
        dst[y * w + x] = Math.round(sum / count);
      }
    }
  };
  blurPass(out, tmp, true);
  blurPass(tmp, out, false);
  return out;
}

/** Raw model output -> 0..255 mask (min-max for U²-Net, clamp else). */
export function maskFromRaw(raw: ArrayLike<number>, minMax: boolean): Uint8ClampedArray {
  const out = new Uint8ClampedArray(raw.length);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] < min) min = raw[i];
    if (raw[i] > max) max = raw[i];
  }
  const range = max - min;
  for (let i = 0; i < raw.length; i += 1) {
    const v = minMax && range > 0 ? (raw[i] - min) / range : raw[i];
    out[i] = Math.round(Math.max(0, Math.min(1, v)) * 255);
  }
  return out;
}

/**
 * Run a loaded model on a canvas; returns a new canvas (same size as
 * the source, capped at 2048px long edge) with soft-alpha cutout.
 * Requires loadBgModel() for that model first. All bytes stay local.
 */
export async function removeBackgroundAI(
  source: HTMLCanvasElement,
  opts: { model?: BgModelId; featherPx?: number } = {},
): Promise<HTMLCanvasElement> {
  const id = opts.model ?? 'smart';
  const sessionUnknown = sessions.get(id);
  if (!sessionUnknown) {
    throw new Error('The AI model is not loaded yet — load it first');
  }
  const config = BG_MODELS[id];
  const ort = await import('onnxruntime-web/wasm');
  const session = sessionUnknown as Awaited<ReturnType<typeof ort.InferenceSession.create>>;
  const dims = modelInputDims(source.width, source.height, config);
  const small = document.createElement('canvas');
  small.width = dims.width;
  small.height = dims.height;
  const sctx = small.getContext('2d');
  if (!sctx) throw new Error('Canvas is unavailable in this browser');
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(source, 0, 0, dims.width, dims.height);
  const smallData = sctx.getImageData(0, 0, dims.width, dims.height).data;
  const plane = dims.width * dims.height;
  const input = new Float32Array(3 * plane);
  const { mean, std } = config;
  for (let i = 0; i < plane; i += 1) {
    input[i] = (smallData[i * 4] / 255 - mean[0]) / std[0];
    input[plane + i] = (smallData[i * 4 + 1] / 255 - mean[1]) / std[1];
    input[2 * plane + i] = (smallData[i * 4 + 2] / 255 - mean[2]) / std[2];
  }
  const tensor = new ort.Tensor('float32', input, [1, 3, dims.height, dims.width]);
  const feeds: Record<string, unknown> = { [session.inputNames[0]]: tensor };
  const results = await session.run(feeds as never);
  const output = results[session.outputNames[0]];
  const raw = (output.data as Float32Array) ?? null;
  if (!raw || raw.length !== plane) {
    throw new Error('The AI model returned an unexpected result — use the simple remover on this page for now');
  }
  const maskSmall = maskFromRaw(raw, config.minMaxNormalise);
  // Upscale mask to output size (bilinear via canvas) = smooth edges.
  const outSize = fitWithin(source.width, source.height, BG_ONNX_CONFIG.maxInputEdgePx);
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = dims.width;
  maskCanvas.height = dims.height;
  const mctx = maskCanvas.getContext('2d');
  if (!mctx) throw new Error('Canvas is unavailable in this browser');
  const maskImage = mctx.createImageData(dims.width, dims.height);
  for (let i = 0; i < plane; i += 1) {
    maskImage.data[i * 4] = maskSmall[i];
    maskImage.data[i * 4 + 1] = maskSmall[i];
    maskImage.data[i * 4 + 2] = maskSmall[i];
    maskImage.data[i * 4 + 3] = 255;
  }
  mctx.putImageData(maskImage, 0, 0);
  const full = document.createElement('canvas');
  full.width = outSize.width;
  full.height = outSize.height;
  const fctx = full.getContext('2d');
  if (!fctx) throw new Error('Canvas is unavailable in this browser');
  fctx.imageSmoothingEnabled = true;
  fctx.imageSmoothingQuality = 'high';
  fctx.drawImage(source, 0, 0, outSize.width, outSize.height);
  const fullData = fctx.getImageData(0, 0, outSize.width, outSize.height);
  const bigMaskCanvas = document.createElement('canvas');
  bigMaskCanvas.width = outSize.width;
  bigMaskCanvas.height = outSize.height;
  const bctx = bigMaskCanvas.getContext('2d');
  if (!bctx) throw new Error('Canvas is unavailable in this browser');
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(maskCanvas, 0, 0, outSize.width, outSize.height);
  const bigMaskData = bctx.getImageData(0, 0, outSize.width, outSize.height).data;
  const bigMask = new Uint8ClampedArray(outSize.width * outSize.height);
  for (let i = 0; i < bigMask.length; i += 1) bigMask[i] = bigMaskData[i * 4];
  applyMaskToImage(fullData, bigMask, 12, opts.featherPx ?? 0);
  fctx.putImageData(fullData, 0, 0);
  return full;
}
