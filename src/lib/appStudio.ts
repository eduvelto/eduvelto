// Eduvelto app — Edu Studio design model (v0.2.8).
//
// Pure, testable core of the poster/banner maker: the design model
// (background + layers), the single render function used for BOTH the
// on-screen preview and the export bitmap, snapshot undo/redo history,
// serialise/deserialise and draft autosave.
//
// No React, no DOM, no network here — the page component owns the
// canvas element, font loading and file downloads. Images are drawn
// from a caller-supplied cache (Map src -> image source); a layer
// whose image is not loaded yet is skipped, never a crash.

export interface StudioSize {
  w: number;
  h: number;
  label: string;
}

export const STUDIO_SIZES: StudioSize[] = [
  { w: 1080, h: 1350, label: 'Poster' },
  { w: 1080, h: 1080, label: 'Square' },
  { w: 1080, h: 1920, label: 'Story' },
  { w: 1200, h: 628, label: 'Banner' },
];

export function findStudioSize(label: string): StudioSize {
  return STUDIO_SIZES.find((s) => s.label === label) ?? STUDIO_SIZES[0];
}

export type StudioBackground =
  | { type: 'solid'; color: string }
  | { type: 'gradient'; from: string; to: string };

export type StudioShapeKind = 'rect' | 'circle' | 'triangle' | 'star' | 'line';

interface StudioLayerBase {
  id: string;
  kind: 'text' | 'image' | 'shape';
  /** Top-left corner in design pixels. */
  x: number;
  y: number;
  /** Box size in design pixels. For text, w is the wrap width. */
  w: number;
  h: number;
  rotation: number;
  /** 0–1. */
  opacity: number;
  visible: boolean;
}

export interface StudioTextLayer extends StudioLayerBase {
  kind: 'text';
  text: string;
  font: string;
  /** Font size in design pixels. */
  size: number;
  color: string;
  bold: boolean;
  align: 'left' | 'center' | 'right';
  shadowColor: string;
  shadowBlur: number;
  lineHeight: number;
}

export interface StudioImageLayer extends StudioLayerBase {
  kind: 'image';
  /** Data URL (downscaled on upload, max 2048px edge). */
  src: string;
  /** Photo filters, applied via ctx.filter at render time (held
   *  bundle, 11 Dec 2026). Absent = default (no change). */
  filter?: StudioImageFilter;
}

/** Per-image-layer photo filters (percent values). 100/100/100/0/0 is
 *  the unchanged default. Applied with the canvas `filter` property
 *  at render time — never baked into the pixels, never AI. */
export interface StudioImageFilter {
  /** 0–200, 100 = unchanged. */
  brightness: number;
  /** 0–200, 100 = unchanged. */
  contrast: number;
  /** 0–200, 100 = unchanged. */
  saturate: number;
  /** 0–100, 0 = unchanged. */
  grayscale: number;
  /** 0–100, 0 = unchanged. */
  sepia: number;
}

export const DEFAULT_STUDIO_IMAGE_FILTER: StudioImageFilter = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
};

function clampFilterValue(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.min(max, Math.max(min, n));
}

/** Canvas `ctx.filter` string for an image layer's filters. Empty
 *  string when the filter is the default (a no-op). Sanitised — a
 *  corrupt stored filter never breaks the render. Pure. */
export function studioImageFilterString(filter?: StudioImageFilter | null): string {
  if (!filter || typeof filter !== 'object') return '';
  const b = clampFilterValue(filter.brightness, 0, 200, 100);
  const c = clampFilterValue(filter.contrast, 0, 200, 100);
  const s = clampFilterValue(filter.saturate, 0, 200, 100);
  const g = clampFilterValue(filter.grayscale, 0, 100, 0);
  const p = clampFilterValue(filter.sepia, 0, 100, 0);
  const parts: string[] = [];
  if (b !== 100) parts.push(`brightness(${b / 100})`);
  if (c !== 100) parts.push(`contrast(${c / 100})`);
  if (s !== 100) parts.push(`saturate(${s / 100})`);
  if (g !== 0) parts.push(`grayscale(${g / 100})`);
  if (p !== 0) parts.push(`sepia(${p / 100})`);
  return parts.join(' ');
}

export interface StudioShapeLayer extends StudioLayerBase {
  kind: 'shape';
  shape: StudioShapeKind;
  fill: string;
}

export type StudioLayer = StudioTextLayer | StudioImageLayer | StudioShapeLayer;

export interface StudioDesign {
  id: string;
  name: string;
  size: StudioSize;
  background: StudioBackground;
  layers: StudioLayer[];
}

let layerCounter = 0;

/** Unique layer id (timestamp + counter + random — collision-proof in practice). */
export function newLayerId(): string {
  layerCounter += 1;
  return `layer-${Date.now().toString(36)}-${layerCounter}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function newDesignId(): string {
  return `design-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function baseLayer<K extends StudioLayer['kind']>(
  kind: K,
  x: number,
  y: number,
  w: number,
  h: number,
): StudioLayerBase & { kind: K } {
  return { id: newLayerId(), kind, x, y, w, h, rotation: 0, opacity: 1, visible: true };
}

export function createTextLayer(partial: Partial<StudioTextLayer> & { text: string }): StudioTextLayer {
  const size = partial.size ?? 48;
  return {
    ...baseLayer('text', partial.x ?? 60, partial.y ?? 60, partial.w ?? 960, partial.h ?? size * 1.3),
    text: partial.text,
    font: partial.font ?? 'Hind Siliguri',
    size,
    color: partial.color ?? '#ffffff',
    bold: partial.bold ?? true,
    align: partial.align ?? 'center',
    shadowColor: partial.shadowColor ?? '#0f172a',
    shadowBlur: partial.shadowBlur ?? 0,
    lineHeight: partial.lineHeight ?? 1.25,
  };
}

export function createShapeLayer(
  shape: StudioShapeKind,
  partial: Partial<StudioShapeLayer> = {},
): StudioShapeLayer {
  return {
    ...baseLayer('shape', partial.x ?? 60, partial.y ?? 60, partial.w ?? 240, partial.h ?? 240),
    shape,
    fill: partial.fill ?? '#2563eb',
  };
}

export function createImageLayer(src: string, partial: Partial<StudioImageLayer> = {}): StudioImageLayer {
  return {
    ...baseLayer('image', partial.x ?? 60, partial.y ?? 60, partial.w ?? 480, partial.h ?? 480),
    ...partial,
    src,
  };
}

/** A sticker is a text layer holding one emoji / glyph — drawn with fillText, never an image asset. */
export function createStickerLayer(emoji: string, partial: Partial<StudioTextLayer> = {}): StudioTextLayer {
  const size = partial.size ?? 120;
  return createTextLayer({
    text: emoji,
    font: 'Inter',
    size,
    color: '#ffffff',
    bold: false,
    align: 'center',
    shadowColor: '#0f172a',
    shadowBlur: 0,
    w: size * 1.4,
    h: size * 1.4,
    ...partial,
  });
}

export function createDesign(name = 'Untitled Design', size: StudioSize = STUDIO_SIZES[0]): StudioDesign {
  return {
    id: newDesignId(),
    name,
    size,
    background: { type: 'gradient', from: '#1e293b', to: '#7c3aed' },
    layers: [],
  };
}

// ---------------------------------------------------------------------------
// Layer list operations (all pure — return a NEW design, never mutate).
// ---------------------------------------------------------------------------

export function addLayer(design: StudioDesign, layer: StudioLayer): StudioDesign {
  return { ...design, layers: [...design.layers, layer] };
}

export function updateLayer(
  design: StudioDesign,
  id: string,
  patch: Partial<StudioLayer>,
): StudioDesign {
  return {
    ...design,
    layers: design.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as StudioLayer) : l)),
  };
}

export function removeLayer(design: StudioDesign, id: string): StudioDesign {
  return { ...design, layers: design.layers.filter((l) => l.id !== id) };
}

export function duplicateLayer(design: StudioDesign, id: string): StudioDesign {
  const idx = design.layers.findIndex((l) => l.id === id);
  if (idx < 0) return design;
  const copy = { ...design.layers[idx], id: newLayerId(), x: design.layers[idx].x + 32, y: design.layers[idx].y + 32 };
  const layers = [...design.layers];
  layers.splice(idx + 1, 0, copy);
  return { ...design, layers };
}

/** Move a layer one step up (towards the top) or down. Out-of-range moves are no-ops. */
export function moveLayer(design: StudioDesign, id: string, direction: 'up' | 'down'): StudioDesign {
  const idx = design.layers.findIndex((l) => l.id === id);
  if (idx < 0) return design;
  const swap = direction === 'up' ? idx + 1 : idx - 1;
  if (swap < 0 || swap >= design.layers.length) return design;
  const layers = [...design.layers];
  [layers[idx], layers[swap]] = [layers[swap], layers[idx]];
  return { ...design, layers };
}

export function setLayerVisible(design: StudioDesign, id: string, visible: boolean): StudioDesign {
  return updateLayer(design, id, { visible });
}

export function findLayer(design: StudioDesign, id: string | null): StudioLayer | null {
  if (!id) return null;
  return design.layers.find((l) => l.id === id) ?? null;
}

/** Topmost layer whose box contains (x, y) — layers later in the array are on top. */
export function hitTestLayer(design: StudioDesign, x: number, y: number): StudioLayer | null {
  for (let i = design.layers.length - 1; i >= 0; i--) {
    const l = design.layers[i];
    if (!l.visible) continue;
    if (x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h) return l;
  }
  return null;
}

/** Clamp every layer inside the canvas after a size change. */
export function fitLayersInside(design: StudioDesign): StudioDesign {
  const { w, h } = design.size;
  return {
    ...design,
    layers: design.layers.map((l) => ({
      ...l,
      x: Math.max(0, Math.min(l.x, Math.max(0, w - 40))),
      y: Math.max(0, Math.min(l.y, Math.max(0, h - 40))),
      w: Math.min(l.w, w),
      h: Math.min(l.h, h),
    })),
  };
}

// ---------------------------------------------------------------------------
// Rendering — one pure function for preview AND export.
// ---------------------------------------------------------------------------

export interface StudioRenderImages {
  get(src: string): CanvasImageSource | null | undefined;
}

type RenderCtx = CanvasRenderingContext2D;

function fontString(layer: StudioTextLayer, scale: number): string {
  const weight = layer.bold ? 700 : 400;
  return `${weight} ${Math.max(1, layer.size * scale)}px "${layer.font}", sans-serif`;
}

/** Wrap text to lines that fit `maxWidth` (design px). Falls back to a
 *  character-width estimate when ctx.measureText is unavailable. */
export function wrapText(
  ctx: Pick<RenderCtx, 'measureText'> | null,
  text: string,
  maxWidth: number,
  size: number,
): string[] {
  const measure = (s: string): number => {
    try {
      const w = ctx?.measureText(s).width;
      if (typeof w === 'number' && Number.isFinite(w) && w > 0) return w;
    } catch {
      // Fall through to the estimate below.
    }
    return s.length * size * 0.55;
  };
  const out: string[] = [];
  for (const hard of text.split('\n')) {
    const words = hard.split(/\s+/).filter((w) => w.length > 0);
    if (words.length === 0) {
      out.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (measure(trial) <= maxWidth || !line) {
        line = trial;
      } else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

function drawStar(ctx: RenderCtx, cx: number, cy: number, rOuter: number, rInner: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawShape(ctx: RenderCtx, layer: StudioShapeLayer, scale: number): void {
  const x = layer.x * scale;
  const y = layer.y * scale;
  const w = layer.w * scale;
  const h = layer.h * scale;
  ctx.fillStyle = layer.fill;
  ctx.strokeStyle = layer.fill;
  switch (layer.shape) {
    case 'rect':
      ctx.fillRect(x, y, w, h);
      break;
    case 'circle':
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    case 'star':
      drawStar(ctx, x + w / 2, y + h / 2, Math.min(w, h) / 2, Math.min(w, h) / 4);
      ctx.fill();
      break;
    case 'line':
      ctx.lineWidth = Math.max(2, h);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y + h / 2);
      ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      break;
  }
}

function drawText(ctx: RenderCtx, layer: StudioTextLayer, scale: number): void {
  const x = layer.x * scale;
  const y = layer.y * scale;
  const w = layer.w * scale;
  ctx.font = fontString(layer, scale);
  ctx.fillStyle = layer.color;
  ctx.textAlign = layer.align;
  ctx.textBaseline = 'top';
  ctx.shadowColor = layer.shadowBlur > 0 ? layer.shadowColor : 'transparent';
  ctx.shadowBlur = layer.shadowBlur * scale;
  ctx.shadowOffsetX = layer.shadowBlur > 0 ? 2 * scale : 0;
  ctx.shadowOffsetY = layer.shadowBlur > 0 ? 2 * scale : 0;
  const lines = wrapText(ctx, layer.text, w, layer.size * scale);
  const lineHeight = layer.size * scale * layer.lineHeight;
  const anchorX = layer.align === 'left' ? x : layer.align === 'right' ? x + w : x + w / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, anchorX, y + i * lineHeight);
  });
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

export interface StudioRenderOptions {
  /** Skip the background fill — the canvas stays transparent
   *  (transparent PNG export, held bundle 11 Dec 2026). */
  transparent?: boolean;
}

/** Fill a w×h (already scaled) rect with the design's background. */
function drawDesignBackground(
  ctx: RenderCtx,
  w: number,
  h: number,
  background: StudioBackground,
): void {
  if (background.type === 'solid') {
    ctx.fillStyle = background.color;
    ctx.fillRect(0, 0, w, h);
  } else {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, background.from);
    grad.addColorStop(1, background.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

/** Draw every visible layer at `scale` (no background, no clear). */
function drawDesignLayers(
  ctx: RenderCtx,
  design: StudioDesign,
  scale: number,
  images?: StudioRenderImages,
): void {
  for (const layer of design.layers) {
    if (!layer.visible) continue;
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    if (layer.rotation !== 0) {
      ctx.translate((layer.x + layer.w / 2) * scale, (layer.y + layer.h / 2) * scale);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.translate(-((layer.x + layer.w / 2) * scale), -((layer.y + layer.h / 2) * scale));
    }
    if (layer.kind === 'text') {
      drawText(ctx, layer, scale);
    } else if (layer.kind === 'shape') {
      drawShape(ctx, layer, scale);
    } else if (layer.kind === 'image') {
      const img = images?.get(layer.src);
      if (img) {
        const filter = studioImageFilterString(layer.filter);
        if (filter) ctx.filter = filter;
        ctx.drawImage(img, layer.x * scale, layer.y * scale, layer.w * scale, layer.h * scale);
        if (filter) ctx.filter = 'none';
      }
    }
    ctx.restore();
  }
}

/**
 * Draw the whole design onto `ctx` at design resolution times `scale`.
 * The canvas must already be sized to design.size * scale. Layers with
 * `visible: false` are skipped; an image layer whose image is not in
 * `images` is skipped (the page loads it, then redraws). With
 * `opts.transparent` the background fill is skipped, so the canvas
 * keeps its alpha channel (transparent PNG export).
 */
export function renderDesign(
  ctx: RenderCtx,
  design: StudioDesign,
  scale = 1,
  images?: StudioRenderImages,
  opts: StudioRenderOptions = {},
): void {
  const { w, h } = design.size;
  ctx.save();
  ctx.clearRect(0, 0, w * scale, h * scale);
  if (!opts.transparent) drawDesignBackground(ctx, w * scale, h * scale, design.background);
  drawDesignLayers(ctx, design, scale, images);
  ctx.restore();
}

/** Fit a design into a different canvas size, pure geometry: the
 *  design scales to fit inside the target, centred, never cropped
 *  or stretched. The target background shows around it. Pure. */
export function fitRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): { scale: number; dx: number; dy: number; w: number; h: number } {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    throw new Error('fitRect needs positive dimensions');
  }
  const scale = Math.min(dstW / srcW, dstH / srcH);
  const w = srcW * scale;
  const h = srcH * scale;
  return { scale, dx: (dstW - w) / 2, dy: (dstH - h) / 2, w, h };
}

/**
 * Render a design onto a target-size canvas (multi-size export, held
 * bundle 11 Dec 2026): the design's own background fills the whole
 * target, the design itself scales to fit, centred — the honest fit
 * strategy, layers never cropped or stretched. The canvas must be
 * sized to the target. With `opts.transparent` the background fill
 * is skipped on the target too.
 */
export function renderDesignFitted(
  ctx: RenderCtx,
  design: StudioDesign,
  target: StudioSize,
  images?: StudioRenderImages,
  opts: StudioRenderOptions = {},
): void {
  const { w: tw, h: th } = target;
  ctx.save();
  ctx.clearRect(0, 0, tw, th);
  if (!opts.transparent) drawDesignBackground(ctx, tw, th, design.background);
  const { scale, dx, dy } = fitRect(design.size.w, design.size.h, tw, th);
  ctx.translate(dx, dy);
  drawDesignLayers(ctx, design, scale, images);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Serialise / deserialise (drafts + history snapshots).
// ---------------------------------------------------------------------------

export function serialiseDesign(design: StudioDesign): string {
  return JSON.stringify(design);
}

export function deserialiseDesign(json: string): StudioDesign | null {
  try {
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const d = parsed as Partial<StudioDesign>;
    if (typeof d.name !== 'string' || !Array.isArray(d.layers)) return null;
    const size =
      d.size && typeof d.size.w === 'number' && typeof d.size.h === 'number'
        ? { w: d.size.w, h: d.size.h, label: typeof d.size.label === 'string' ? d.size.label : 'Poster' }
        : STUDIO_SIZES[0];
    const background: StudioBackground =
      d.background?.type === 'solid' && typeof d.background.color === 'string'
        ? { type: 'solid', color: d.background.color }
        : d.background?.type === 'gradient' &&
            typeof d.background.from === 'string' &&
            typeof d.background.to === 'string'
          ? { type: 'gradient', from: d.background.from, to: d.background.to }
          : { type: 'gradient', from: '#1e293b', to: '#7c3aed' };
    const layers = (d.layers as unknown[]).filter(
      (l): l is StudioLayer =>
        typeof l === 'object' &&
        l !== null &&
        typeof (l as StudioLayer).id === 'string' &&
        ['text', 'image', 'shape'].includes((l as StudioLayer).kind) &&
        typeof (l as StudioLayer).x === 'number',
    );
    return {
      id: typeof d.id === 'string' ? d.id : newDesignId(),
      name: d.name,
      size,
      background,
      layers,
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Undo / redo history — a stack of serialised snapshots, capped at 50.
// Push on every COMMITTED edit, never on every pointermove.
// ---------------------------------------------------------------------------

export interface StudioHistory {
  past: string[];
  future: string[];
}

export function createHistory(initial: StudioDesign): StudioHistory {
  return { past: [serialiseDesign(initial)], future: [] };
}

export function pushHistory(history: StudioHistory, design: StudioDesign): StudioHistory {
  const snapshot = serialiseDesign(design);
  const past = [...history.past, snapshot];
  if (past.length > 50) past.splice(0, past.length - 50);
  return { past, future: [] };
}

export function canUndo(history: StudioHistory): boolean {
  return history.past.length > 1;
}

export function canRedo(history: StudioHistory): boolean {
  return history.future.length > 0;
}

export function undoHistory(history: StudioHistory): { history: StudioHistory; design: StudioDesign | null } {
  if (!canUndo(history)) return { history, design: null };
  const past = [...history.past];
  const current = past.pop() as string;
  const design = deserialiseDesign(past[past.length - 1]);
  if (!design) return { history, design: null };
  return { history: { past, future: [current, ...history.future] }, design };
}

export function redoHistory(history: StudioHistory): { history: StudioHistory; design: StudioDesign | null } {
  if (!canRedo(history)) return { history, design: null };
  const [next, ...future] = history.future;
  const design = deserialiseDesign(next);
  if (!design) return { history, design: null };
  return { history: { past: [...history.past, next], future }, design };
}

// ---------------------------------------------------------------------------
// Draft autosave (localStorage). Images are data URLs, so a design with
// big uploads can exceed the ~5 MB localStorage quota — on quota failure
// the save retries with image sources stripped (layers kept, pixels
// dropped) rather than losing the whole draft. Never throws.
// ---------------------------------------------------------------------------

export const STUDIO_DRAFT_KEY = 'eduvelto-studio-draft-v1';

export interface StudioStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): StudioStorage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    return null;
  }
  return null;
}

export function saveStudioDraft(design: StudioDesign, storage: StudioStorage | null = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STUDIO_DRAFT_KEY, serialiseDesign(design));
    return true;
  } catch {
    // Quota: retry without image pixels.
    try {
      const stripped: StudioDesign = {
        ...design,
        layers: design.layers.map((l) => (l.kind === 'image' ? { ...l, src: '' } : l)),
      };
      storage.setItem(STUDIO_DRAFT_KEY, serialiseDesign(stripped));
      return true;
    } catch {
      return false;
    }
  }
}

export function loadStudioDraft(storage: StudioStorage | null = defaultStorage()): StudioDesign | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STUDIO_DRAFT_KEY);
    return raw ? deserialiseDesign(raw) : null;
  } catch {
    return null;
  }
}

export function clearStudioDraft(storage: StudioStorage | null = defaultStorage()): void {
  try {
    storage?.removeItem(STUDIO_DRAFT_KEY);
  } catch {
    // Draft already gone or storage unavailable — nothing to do.
  }
}

/** "My Poster-2026-12-11.png" — file-safe, dated export name.
 *  With a size label: "My Poster-2026-12-11-Square.png" (multi-size
 *  export, held bundle 11 Dec 2026). */
export function studioExportFileName(
  design: StudioDesign,
  ext: 'png' | 'jpg' | 'pdf',
  sizeLabel?: string,
): string {
  const date = new Date().toISOString().slice(0, 10);
  const base = design.name.trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim() || 'Untitled Design';
  const suffix = sizeLabel ? `-${sizeLabel.replace(/[^A-Za-z0-9]+/g, '')}` : '';
  return `${base}-${date}${suffix}.${ext}`;
}
