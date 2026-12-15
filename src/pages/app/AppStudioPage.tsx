// Eduvelto app — Edu Studio editor (v0.2.8, owner-sent mockup 3, 10 Dec 2026).
//
// REAL poster/banner maker: a <canvas> at design resolution, tap to
// select, drag to move, corner handle to resize, working toolbar
// (Edit Text / Font / Color / BG Remove / Size / Opacity / Layers),
// bottom tabs (Templates / Elements / Text / Uploads + AI Art link),
// PNG/JPG/PDF export through downloadBlobInApp + a copy into My
// Files, and draft autosave to localStorage.
//
// BG Remove is the SIMPLE solid-colour remover (the same engine as
// the website Background Remover tool): it makes pixels close to one
// chosen colour transparent. It is labelled "BG Remove" — never "AI":
// the ONNX model file does not exist, so no AI removal runs here.
// AI Art generation stays disabled on its own screen; the "Create
// with AI" strip only navigates there. English-only UI; Bangla
// appears only as design content (user text, font samples, templates).
//
// Held bundle (11 Dec 2026): 12 starter templates; Brand Kit tab
// (local-only brand name/colours/fonts/logo, applied to the design);
// multi-size PNG export (scale-to-fit, centred); transparent PNG
// export; per-photo filters (brightness/contrast/saturate/grayscale/
// sepia via canvas filter — never AI enhancement).

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../../components/LangLink';
import './appStudioFonts.css';
import { APP_COLORS, APP_GRADIENT_MAIN } from './appStyles';
import { downloadBlobInApp } from '../../lib/nativeFileDownload';
import { clearBrandLogo, loadBrandLogo, saveBrandLogo, saveLibraryFile } from '../../lib/appDocumentLibrary';
import { downloadBlob } from '../../lib/tools/pdfSample';
import {
  applyBrandKitToDesign,
  defaultBrandKit,
  loadBrandKit,
  saveBrandKit,
  type BrandKit,
} from '../../lib/appBrandKit';
import {
  parseHexColor,
  removeBackgroundPixels,
  toleranceSliderToDistance,
} from '../../lib/tools/backgroundRemover';
import {
  addLayer,
  bulkDesignVariants,
  canRedo,
  canUndo,
  clearStudioDraft,
  chartToText,
  createChartLayer,
  createDesign,
  createDrawLayer,
  createTableLayer,
  createHistory,
  createImageLayer,
  createShapeLayer,
  createStickerLayer,
  createTextLayer,
  DEFAULT_STUDIO_IMAGE_FILTER,
  deserialiseDesign,
  duplicateLayer,
  findLayer,
  fitLayersInside,
  hitTestLayer,
  loadStudioDraft,
  parseChartText,
  parseTableText,
  mockupLayout,
  moveLayer,
  pushHistory,
  redoHistory,
  removeLayer,
  renderDesign,
  renderDesignFitted,
  renderDesignMockup,
  saveStudioDraft,
  serialiseDesign,
  setLayerVisible,
  STUDIO_SIZES,
  studioExportFileName,
  tableToText,
  undoHistory,
  updateLayer,
  type StudioDesign,
  type StudioHistory,
  type StudioImageFilter,
  type StudioImageLayer,
  type StudioChartLayer,
  type StudioDrawLayer,
  type StudioLayer,
  type StudioTableLayer,
  type StudioShapeKind,
  type StudioSize,
  type StudioTextLayer,
} from '../../lib/appStudio';
import {
  findStudioFont,
  loadDesignFonts,
  loadStudioFont,
  STUDIO_FONT_GROUPS,
  STUDIO_FONTS,
} from '../../lib/appStudioFonts';
import { findStudioTemplate, STUDIO_TEMPLATES } from '../../lib/appStudioTemplates';

const TOOLBAR = [
  { key: 'edit-text', label: 'Edit Text', icon: '✏️' },
  { key: 'font', label: 'Font', icon: '🔤' },
  { key: 'color', label: 'Color', icon: '🎨' },
  { key: 'bg-remove', label: 'BG Remove', icon: '✂️' },
  { key: 'size', label: 'Size', icon: '📐' },
  { key: 'opacity', label: 'Opacity', icon: '◐' },
  { key: 'filters', label: 'Filters', icon: '🔆' },
  { key: 'draw', label: 'Draw', icon: '✒️' },
  { key: 'layers', label: 'Layers', icon: '🗂️' },
] as const;

type ToolKey = (typeof TOOLBAR)[number]['key'];

const TABS = [
  { key: 'templates', label: 'Templates' },
  { key: 'elements', label: 'Elements' },
  { key: 'text', label: 'Text' },
  { key: 'uploads', label: 'Uploads' },
  { key: 'brand', label: 'Brand' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

const SHAPES: { shape: StudioShapeKind; label: string; glyph: string }[] = [
  { shape: 'rect', label: 'Rectangle', glyph: '▬' },
  { shape: 'circle', label: 'Circle', glyph: '●' },
  { shape: 'triangle', label: 'Triangle', glyph: '▲' },
  { shape: 'star', label: 'Star', glyph: '★' },
  { shape: 'line', label: 'Line', glyph: '—' },
];

const STICKERS = ['🎉', '🎂', '🎈', '🎁', '⭐', '❤️', '📚', '✏️', '🏆', '🌸'];

/** Uploads are downscaled to this long edge (plan §1). */
const MAX_UPLOAD_EDGE = 2048;

const toolBtn = (active: boolean): CSSProperties => ({
  flexShrink: 0,
  background: active ? APP_COLORS.blue : APP_COLORS.surface,
  color: active ? '#ffffff' : APP_COLORS.ink,
  border: `1px solid ${active ? APP_COLORS.blue : APP_COLORS.border}`,
  borderRadius: 12,
  padding: '10px 12px',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
  minHeight: 44,
});

const chipBtn: CSSProperties = {
  background: APP_COLORS.surface,
  color: APP_COLORS.ink,
  border: `1px solid ${APP_COLORS.border}`,
  borderRadius: 10,
  padding: '10px 12px',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
  minHeight: 44,
};

function layerLabel(layer: StudioLayer): string {
  if (layer.kind === 'text') return layer.text.trim().slice(0, 24) || 'Text';
  if (layer.kind === 'shape') return `Shape: ${layer.shape}`;
  if (layer.kind === 'draw') return 'Drawing';
  if (layer.kind === 'table') return 'Table';
  if (layer.kind === 'chart') return 'Chart';
  return 'Photo';
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), type, quality);
    } catch {
      resolve(null);
    }
  });
}

export default function AppStudioPage() {
  const [params] = useSearchParams();
  const [design, setDesign] = useState<StudioDesign>(() => loadStudioDraft() ?? createDesign());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tool, setTool] = useState<ToolKey>('edit-text');
  const [tab, setTab] = useState<TabKey>('templates');
  const [exportOpen, setExportOpen] = useState(false);
  const [exportNote, setExportNote] = useState('');
  const [proOpen, setProOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [bgTolerance, setBgTolerance] = useState(20);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [bgNote, setBgNote] = useState('');
  const [canUndoState, setCanUndoState] = useState(false);
  const [canRedoState, setCanRedoState] = useState(false);
  const [imgTick, setImgTick] = useState(0);
  /** Held bundle (11 Dec 2026): Brand Kit — saved on-device only. */
  const [brandKit, setBrandKit] = useState<BrandKit>(() => loadBrandKit() ?? defaultBrandKit());
  const [brandLogoSrc, setBrandLogoSrc] = useState<string | null>(null);
  const [brandLogoName, setBrandLogoName] = useState('');
  const [brandNote, setBrandNote] = useState('');
  /** D12 (12 Dec 2026): freehand draw tool state. */
  const [drawColor, setDrawColor] = useState('#2563eb');
  const [drawWidth, setDrawWidth] = useState(8);
  const [dataDraft, setDataDraft] = useState('');
  const [bulkDraft, setBulkDraft] = useState('');
  const drawStrokeRef = useRef<{ x: number; y: number }[] | null>(null);

  const brandLogoRef = useRef<HTMLInputElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const imagesRef = useRef(new Map<string, HTMLImageElement>());
  const historyRef = useRef<StudioHistory | null>(null);
  const appliedTemplateRef = useRef<string | null>(null);
  const dragRef = useRef<null | {
    mode: 'move' | 'resize';
    id: string;
    startDx: number;
    startDy: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origSize: number;
    moved: boolean;
  }>(null);
  const designRef = useRef(design);
  designRef.current = design;
  if (!historyRef.current) historyRef.current = createHistory(design);

  const selected = findLayer(design, selectedId);
  const selectedText: StudioTextLayer | null = selected?.kind === 'text' ? selected : null;
  const selectedTable: StudioTableLayer | null = selected?.kind === 'table' ? selected : null;
  const selectedChart: StudioChartLayer | null = selected?.kind === 'chart' ? selected : null;
  const selectedDraw: StudioDrawLayer | null = selected?.kind === 'draw' ? selected : null;
  const selectedImage: StudioImageLayer | null = selected?.kind === 'image' ? selected : null;

  /** Held bundle (11 Dec 2026): photo filters for the selected image layer. */
  function setImageFilter(patch: Partial<StudioImageFilter>): void {
    if (!selectedImage) return;
    const current = selectedImage.filter ?? DEFAULT_STUDIO_IMAGE_FILTER;
    commit(updateLayer(design, selectedImage.id, { filter: { ...current, ...patch } }));
  }

  function syncHistory(h: StudioHistory): void {
    setCanUndoState(canUndo(h));
    setCanRedoState(canRedo(h));
  }

  /** Commit a finished edit: new history snapshot + new design. */
  function commit(next: StudioDesign): void {
    if (!historyRef.current) return;
    historyRef.current = pushHistory(historyRef.current, next);
    syncHistory(historyRef.current);
    setDesign(next);
  }

  function doUndo(): void {
    if (!historyRef.current) return;
    const r = undoHistory(historyRef.current);
    if (!r.design) return;
    historyRef.current = r.history;
    syncHistory(r.history);
    setDesign(r.design);
    setSelectedId(null);
  }

  function doRedo(): void {
    if (!historyRef.current) return;
    const r = redoHistory(historyRef.current);
    if (!r.design) return;
    historyRef.current = r.history;
    syncHistory(r.history);
    setDesign(r.design);
    setSelectedId(null);
  }

  // Template deep link (?template=<id>): load once, then it is the draft.
  useEffect(() => {
    const id = params.get('template');
    if (!id || appliedTemplateRef.current === id) return;
    const tpl = findStudioTemplate(id);
    if (!tpl) return;
    appliedTemplateRef.current = id;
    const loaded = deserialiseDesign(serialiseDesign(tpl.design));
    if (!loaded) return;
    historyRef.current = createHistory(loaded);
    syncHistory(historyRef.current);
    setDesign(loaded);
    setSelectedId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Draft autosave (debounced) — a killed app must not lose work.
  useEffect(() => {
    const t = window.setTimeout(() => {
      saveStudioDraft(design);
    }, 500);
    return () => window.clearTimeout(t);
  }, [design]);

  // Brand Kit logo: load the saved logo bytes once, as a data URL
  // the image layers can use. The small kit fields already loaded
  // from localStorage in the useState initialiser above.
  useEffect(() => {
    let alive = true;
    void loadBrandLogo().then((rec) => {
      if (!alive || !rec) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (alive && typeof reader.result === 'string') {
          setBrandLogoSrc(reader.result);
          setBrandLogoName(rec.name);
        }
      };
      reader.readAsDataURL(rec.blob);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Keep the table/chart data editor in sync with the selection.
  useEffect(() => {
    const l = findLayer(designRef.current, selectedId);
    if (l?.kind === 'table') setDataDraft(tableToText(l.rows));
    else if (l?.kind === 'chart') setDataDraft(chartToText(l.bars));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // Draw the preview whenever the design or a loaded image changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = design.size.w;
    canvas.height = design.size.h;
    let alive = true;
    void (async () => {
      await loadDesignFonts(
        design.layers
          .filter((l): l is StudioTextLayer => l.kind === 'text')
          .map((l) => ({ font: l.font, bold: l.bold, size: l.size })),
      );
      if (!alive) return;
      for (const l of design.layers) {
        if (l.kind === 'image' && l.src && !imagesRef.current.has(l.src)) {
          const im = new Image();
          im.onload = () => {
            imagesRef.current.set(l.src, im);
            setImgTick((t) => t + 1);
          };
          im.src = l.src;
        }
      }
      renderDesign(ctx, design, 1, { get: (src) => imagesRef.current.get(src) ?? null });
    })();
    return () => {
      alive = false;
    };
  }, [design, imgTick]);

  // ---- pointer interaction: tap-select, drag-move, corner resize ----
  function designCoords(e: React.PointerEvent): { x: number; y: number } | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * designRef.current.size.w,
      y: ((e.clientY - rect.top) / rect.height) * designRef.current.size.h,
    };
  }

  function onCanvasPointerDown(e: React.PointerEvent): void {
    const p = designCoords(e);
    if (!p) return;
    if (tool === 'draw') {
      drawStrokeRef.current = [p];
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      return;
    }
    const d = designRef.current;
    const sel = findLayer(d, selectedId);
    // Resize handle: bottom-right corner of the selection (24px on screen).
    if (sel) {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const hx = rect.left + ((sel.x + sel.w) / d.size.w) * rect.width;
        const hy = rect.top + ((sel.y + sel.h) / d.size.h) * rect.height;
        if (Math.abs(e.clientX - hx) <= 24 && Math.abs(e.clientY - hy) <= 24) {
          dragRef.current = {
            mode: 'resize', id: sel.id, startDx: p.x, startDy: p.y,
            origX: sel.x, origY: sel.y, origW: sel.w, origH: sel.h,
            origSize: sel.kind === 'text' ? sel.size : 0, moved: false,
          };
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          return;
        }
      }
    }
    const hit = hitTestLayer(d, p.x, p.y);
    if (hit) {
      setSelectedId(hit.id);
      dragRef.current = {
        mode: 'move', id: hit.id, startDx: p.x, startDy: p.y,
        origX: hit.x, origY: hit.y, origW: hit.w, origH: hit.h, origSize: 0, moved: false,
      };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    } else {
      setSelectedId(null);
    }
  }

  function onCanvasPointerMove(e: React.PointerEvent): void {
    if (drawStrokeRef.current) {
      const p = designCoords(e);
      if (!p) return;
      const pts = drawStrokeRef.current;
      const last = pts[pts.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) < 3) return;
      pts.push(p);
      // Live preview: draw just the new segment on the preview canvas;
      // the committed layer re-renders cleanly on pointer-up.
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.strokeStyle = drawColor;
        ctx.lineWidth = drawWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }
    const drag = dragRef.current;
    if (!drag) return;
    const p = designCoords(e);
    if (!p) return;
    const d = designRef.current;
    const layer = findLayer(d, drag.id);
    if (!layer) return;
    drag.moved = true;
    if (drag.mode === 'move') {
      const nx = Math.max(0, Math.min(drag.origX + (p.x - drag.startDx), d.size.w - 40));
      const ny = Math.max(0, Math.min(drag.origY + (p.y - drag.startDy), d.size.h - 40));
      setDesign(updateLayer(d, drag.id, { x: nx, y: ny }));
    } else {
      const nw = Math.max(40, drag.origW + (p.x - drag.startDx));
      const nh = Math.max(40, drag.origH + (p.y - drag.startDy));
      if (layer.kind === 'text') {
        const ratio = nh / drag.origH;
        const size = Math.max(12, Math.round(drag.origSize * ratio));
        setDesign(updateLayer(d, drag.id, { w: nw, h: nh, size }));
      } else {
        setDesign(updateLayer(d, drag.id, { w: nw, h: nh }));
      }
    }
  }

  function onCanvasPointerUp(): void {
    if (drawStrokeRef.current) {
      const pts = drawStrokeRef.current;
      drawStrokeRef.current = null;
      const layer = createDrawLayer(pts, drawColor, drawWidth);
      commit(addLayer(designRef.current, layer));
      setSelectedId(layer.id);
      return;
    }
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.moved && historyRef.current) {
      historyRef.current = pushHistory(historyRef.current, designRef.current);
      syncHistory(historyRef.current);
    }
  }

  // ---- adding content ----
  function addText(kind: 'title' | 'subtitle' | 'body'): void {
    const layer =
      kind === 'title'
        ? createTextLayer({ text: 'Your Title', size: 84, y: 120, font: 'Poppins' })
        : kind === 'subtitle'
          ? createTextLayer({ text: 'Your subtitle here', size: 48, y: 300, font: 'Hind Siliguri', bold: false })
          : createTextLayer({ text: 'Write your text here.', size: 34, y: 480, font: 'Hind Siliguri', bold: false });
    commit(addLayer(design, layer));
    setSelectedId(layer.id);
    setTool('edit-text');
  }

  function addShape(shape: StudioShapeKind): void {
    const layer = createShapeLayer(shape, {
      x: 120 + Math.floor(Math.random() * 200),
      y: 200 + Math.floor(Math.random() * 200),
      fill: '#2563eb',
    });
    commit(addLayer(design, layer));
    setSelectedId(layer.id);
  }

  function addSticker(emoji: string): void {
    const layer = createStickerLayer(emoji, {
      x: 200 + Math.floor(Math.random() * 200),
      y: 200 + Math.floor(Math.random() * 200),
    });
    commit(addLayer(design, layer));
    setSelectedId(layer.id);
  }

  function addTable(): void {
    const layer = createTableLayer({ y: Math.min(300, design.size.h - 500) });
    commit(addLayer(design, layer));
    setSelectedId(layer.id);
    setDataDraft(tableToText(layer.rows));
    setTool('edit-text');
  }

  function addChart(): void {
    const layer = createChartLayer({ y: Math.min(300, design.size.h - 640) });
    commit(addLayer(design, layer));
    setSelectedId(layer.id);
    setDataDraft(chartToText(layer.bars));
    setTool('edit-text');
  }

  async function onUploadFile(file: File): Promise<void> {
    if (!file.type.startsWith('image/')) {
      setExportNote('That file is not an image — pick a photo to add it to your design.');
      return;
    }
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('Could not read that image'));
        im.src = url;
      });
      const scale = Math.min(1, MAX_UPLOAD_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const src = c.toDataURL('image/png');
      const fittedW = Math.min(720, design.size.w - 120);
      const fittedH = Math.round((fittedW * h) / w);
      const layer = createImageLayer(src, { x: 60, y: 120, w: fittedW, h: fittedH });
      const loaded = new Image();
      loaded.onload = () => {
        imagesRef.current.set(src, loaded);
        setImgTick((t) => t + 1);
      };
      loaded.src = src;
      commit(addLayer(design, layer));
      setSelectedId(layer.id);
      setExportNote('');
    } catch {
      setExportNote('Could not add that photo — try a different image.');
    }
  }

  // ---- BG Remove (simple solid-colour remover — NOT AI) ----
  async function applyBgRemove(): Promise<void> {
    const layer = findLayer(design, selectedId);
    if (!layer || layer.kind !== 'image') {
      setBgNote('Select an uploaded photo first, then remove its background.');
      return;
    }
    const img = imagesRef.current.get(layer.src);
    if (!img) {
      setBgNote('The photo is still loading — try again in a moment.');
      return;
    }
    let target;
    try {
      target = parseHexColor(bgColor);
    } catch {
      setBgNote('Pick a valid background colour first.');
      return;
    }
    try {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, c.width, c.height);
      const out = removeBackgroundPixels(
        imageData.data,
        c.width,
        c.height,
        target,
        toleranceSliderToDistance(bgTolerance),
      );
      ctx.putImageData(new ImageData(new Uint8ClampedArray(out), c.width, c.height), 0, 0);
      const src = c.toDataURL('image/png');
      const loaded = new Image();
      loaded.onload = () => {
        imagesRef.current.set(src, loaded);
        setImgTick((t) => t + 1);
      };
      loaded.src = src;
      commit(updateLayer(design, layer.id, { src }));
      setBgNote('Background removed — pixels close to that colour are now transparent.');
    } catch {
      setBgNote('Could not remove the background from this photo.');
    }
  }

  // ---- export ----
  async function loadImageIntoCache(src: string): Promise<void> {
    if (!src || imagesRef.current.has(src)) return;
    await new Promise<void>((resolve) => {
      const im = new Image();
      im.onload = () => {
        imagesRef.current.set(src, im);
        resolve();
      };
      im.onerror = () => resolve();
      im.src = src;
    });
  }

  // Held bundle (11 Dec 2026): transparent PNG (background skipped,
  // the canvas keeps its alpha channel) and multi-size export (the
  // design scales to fit the target size, centred on its own
  // background — nothing cropped or stretched; see renderDesignFitted).
  // JPG has no transparency, so `transparent` only applies to PNG;
  // PDF always exports the current size.
  async function doExport(
    format: 'png' | 'jpg' | 'pdf',
    opts: { transparent?: boolean; size?: StudioSize } = {},
  ): Promise<void> {
    setExportNote('Preparing your file…');
    try {
      const target = opts.size ?? design.size;
      const transparent = format === 'png' && (opts.transparent ?? false);
      const canvas = document.createElement('canvas');
      canvas.width = target.w;
      canvas.height = target.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      await loadDesignFonts(
        design.layers
          .filter((l): l is StudioTextLayer => l.kind === 'text')
          .map((l) => ({ font: l.font, bold: l.bold, size: l.size })),
      );
      for (const l of design.layers) {
        if (l.kind === 'image') await loadImageIntoCache(l.src);
      }
      const images = { get: (src: string) => imagesRef.current.get(src) ?? null };
      if (opts.size) {
        renderDesignFitted(ctx, design, target, images, { transparent });
      } else {
        renderDesign(ctx, design, 1, images, { transparent });
      }
      const filename = studioExportFileName(
        design,
        format,
        opts.size ? opts.size.label : transparent ? 'Transparent' : undefined,
      );
      let blob: Blob | null = null;
      if (format === 'pdf') {
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF({
          unit: 'px',
          format: [design.size.w, design.size.h],
          orientation: design.size.w > design.size.h ? 'landscape' : 'portrait',
        });
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, design.size.w, design.size.h);
        blob = pdf.output('blob');
      } else if (format === 'jpg') {
        blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      } else {
        blob = await canvasToBlob(canvas, 'image/png');
      }
      if (!blob) throw new Error('Export failed');
      const inApp = await downloadBlobInApp(blob, filename);
      if (!inApp) downloadBlob(filename, blob);
      // A copy goes into My Files — a library failure must not break the export.
      await saveLibraryFile(filename, blob, 'design');
      setExportNote(`Exported ${filename} — a copy is saved in My Files.`);
    } catch {
      setExportNote('Export failed — try again.');
    }
  }

  async function prepareExportCanvas(): Promise<{ images: { get: (src: string) => HTMLImageElement | null } }> {
    await loadDesignFonts(
      design.layers
        .filter((l): l is StudioTextLayer => l.kind === 'text')
        .map((l) => ({ font: l.font, bold: l.bold, size: l.size })),
    );
    for (const l of design.layers) {
      if (l.kind === 'image') await loadImageIntoCache(l.src);
    }
    return { images: { get: (src: string) => imagesRef.current.get(src) ?? null } };
  }

  /** Phone-mockup PNG export (D12). */
  async function doMockupExport(): Promise<void> {
    setExportNote('Preparing your mockup…');
    try {
      const { canvas: size } = mockupLayout();
      const canvas = document.createElement('canvas');
      canvas.width = size.w;
      canvas.height = size.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      const { images } = await prepareExportCanvas();
      renderDesignMockup(ctx, design, images);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (!blob) throw new Error('Export failed');
      const filename = studioExportFileName(design, 'png', 'Mockup');
      const inApp = await downloadBlobInApp(blob, filename);
      if (!inApp) downloadBlob(filename, blob);
      await saveLibraryFile(filename, blob, 'design');
      setExportNote(`Exported ${filename} — a copy is saved in My Files.`);
    } catch {
      setExportNote('Mockup export failed — try again.');
    }
  }

  /** Bulk create (D12): one PNG per line (headline replaced), as a ZIP. */
  async function doBulkExport(): Promise<void> {
    const variants = bulkDesignVariants(design, bulkDraft.split('\n'));
    if (variants.length === 0) {
      setExportNote('Type one headline per line first, then bulk create.');
      return;
    }
    setExportNote(`Creating ${variants.length} designs…`);
    try {
      const { images } = await prepareExportCanvas();
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      for (let i = 0; i < variants.length; i++) {
        const canvas = document.createElement('canvas');
        canvas.width = design.size.w;
        canvas.height = design.size.h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas is not available');
        renderDesign(ctx, variants[i], 1, images);
        const blob = await canvasToBlob(canvas, 'image/png');
        if (!blob) throw new Error('Export failed');
        zip.file(studioExportFileName(variants[i], 'png'), blob);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const filename = studioExportFileName(design, 'png', 'Bulk').replace(/\.png$/, '.zip');
      const inApp = await downloadBlobInApp(blob, filename);
      if (!inApp) downloadBlob(filename, blob);
      await saveLibraryFile(filename, blob, 'design');
      setExportNote(`Exported ${filename} with ${variants.length} designs — a copy is saved in My Files.`);
    } catch {
      setExportNote('Bulk create failed — try again.');
    }
  }

  function loadTemplate(id: string): void {
    const tpl = findStudioTemplate(id);
    if (!tpl) return;
    const loaded = deserialiseDesign(serialiseDesign(tpl.design));
    if (!loaded) return;
    appliedTemplateRef.current = id;
    historyRef.current = createHistory(loaded);
    syncHistory(historyRef.current);
    setDesign(loaded);
    setSelectedId(null);
    setExportNote('');
  }

  // ---- Brand Kit (held bundle, 11 Dec 2026) ----
  /** Logo upload: downscaled to 512px, stored as PNG bytes in the
   *  on-device brand store + kept as a data URL for the canvas. */
  async function onBrandLogoFile(file: File): Promise<void> {
    if (!file.type.startsWith('image/')) {
      setBrandNote('That file is not an image — pick a logo image.');
      return;
    }
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('Could not read that image'));
        im.src = url;
      });
      const maxEdge = 512;
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const blob = await canvasToBlob(c, 'image/png');
      if (!blob) throw new Error('Could not read that image');
      const dataUrl = c.toDataURL('image/png');
      const saved = await saveBrandLogo(blob, file.name);
      setBrandLogoSrc(dataUrl);
      setBrandLogoName(file.name);
      setBrandNote(
        saved ? 'Logo saved on this device.' : 'Logo loaded for this design, but it could not be saved.',
      );
    } catch {
      setBrandNote('Could not add that logo — try a different image.');
    }
  }

  /** Apply the saved kit to the current design (colours, fonts, logo). */
  function applyBrandKit(): void {
    const next = applyBrandKitToDesign(design, brandKit, brandLogoSrc);
    if (brandLogoSrc) {
      const im = new Image();
      im.onload = () => {
        imagesRef.current.set(brandLogoSrc, im);
        setImgTick((t) => t + 1);
      };
      im.src = brandLogoSrc;
    }
    commit(next);
    setBrandNote('Brand kit applied — colours, fonts and logo.');
  }

  /** Save the kit fields (name, colours, fonts) on this device. */
  function saveBrandKitNow(): void {
    const ok = saveBrandKit(brandKit);
    setBrandNote(
      ok
        ? 'Brand kit saved on this device — no account, no cloud.'
        : 'Could not save the brand kit — storage is unavailable.',
    );
  }

  function newDesign(): void {
    const blank = createDesign();
    historyRef.current = createHistory(blank);
    syncHistory(historyRef.current);
    setDesign(blank);
    setSelectedId(null);
    clearStudioDraft();
    setExportNote('');
  }

  function commitRename(): void {
    const name = renameDraft.trim() || 'Untitled Design';
    commit({ ...design, name });
    setRenaming(false);
  }

  const selectedFont = selectedText ? findStudioFont(selectedText.font) : null;

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <Link to="/app" aria-label="Back to home" style={{ fontSize: 20, fontWeight: 800, color: APP_COLORS.ink, textDecoration: 'none', minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            ←
          </Link>
          <div style={{ minWidth: 0 }}>
            {renaming ? (
              <input
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                }}
                aria-label="Design name"
                autoFocus
                style={{ fontSize: 18, fontWeight: 800, padding: '4px 8px', borderRadius: 8, border: `1px solid ${APP_COLORS.blue}`, outline: 'none', width: '100%', boxSizing: 'border-box' }}
              />
            ) : (
              <h1
                onClick={() => {
                  setRenameDraft(design.name);
                  setRenaming(true);
                }}
                title="Tap to rename"
                style={{ fontSize: 20, fontWeight: 800, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }}
              >
                {design.name}
              </h1>
            )}
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '2px 0 0' }}>
              {design.size.label} • {design.size.w}×{design.size.h} • Autosaves
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <button type="button" onClick={doUndo} disabled={!canUndoState} aria-label="Undo" style={{ ...chipBtn, opacity: canUndoState ? 1 : 0.45, minWidth: 44 }}>
            ↩
          </button>
          <button type="button" onClick={doRedo} disabled={!canRedoState} aria-label="Redo" style={{ ...chipBtn, opacity: canRedoState ? 1 : 0.45, minWidth: 44 }}>
            ↪
          </button>
          <button type="button" onClick={() => setProOpen(true)} aria-label="Eduvelto Pro" style={{ ...chipBtn, minWidth: 44 }}>
            👑
          </button>
          <button
            type="button"
            onClick={() => {
              setExportOpen(true);
              setExportNote('');
            }}
            style={{ background: APP_COLORS.blue, color: '#ffffff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 800, cursor: 'pointer', minHeight: 44 }}
          >
            Export
          </button>
        </div>
      </header>

      {proOpen ? (
        <div role="status" style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12, fontSize: 13, color: APP_COLORS.muted, lineHeight: 1.5 }}>
          <strong style={{ color: APP_COLORS.ink }}>Eduvelto Pro is coming soon.</strong> There are no paid
          features yet — everything in Studio is free for now.
          <div style={{ marginTop: 8 }}>
            <button type="button" onClick={() => setProOpen(false)} style={chipBtn}>
              Close
            </button>
          </div>
        </div>
      ) : null}

      {/* Canvas — real <canvas> at design resolution, CSS-scaled to fit */}
      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: 520, aspectRatio: `${design.size.w} / ${design.size.h}`, background: '#e2e8f0', borderRadius: 16, overflow: 'hidden' }}>
          <canvas
            ref={canvasRef}
            width={design.size.w}
            height={design.size.h}
            aria-label="Design canvas — tap a layer to select it, drag to move it"
            onPointerDown={onCanvasPointerDown}
            onPointerMove={onCanvasPointerMove}
            onPointerUp={onCanvasPointerUp}
            style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }}
          />
          {selected ? (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: `${(selected.x / design.size.w) * 100}%`,
                top: `${(selected.y / design.size.h) * 100}%`,
                width: `${(selected.w / design.size.w) * 100}%`,
                height: `${(selected.h / design.size.h) * 100}%`,
                border: `2px solid ${APP_COLORS.blue}`,
                borderRadius: 4,
                pointerEvents: 'none',
                boxSizing: 'border-box',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  right: -14,
                  bottom: -14,
                  width: 28,
                  height: 28,
                  background: APP_COLORS.blue,
                  borderRadius: '50%',
                  border: '2px solid #ffffff',
                  display: 'block',
                }}
              />
            </div>
          ) : null}
        </div>
      </div>
      <p style={{ marginTop: 8, fontSize: 12, color: APP_COLORS.muted, textAlign: 'center' }}>
        {selected ? `Selected: ${layerLabel(selected)} — drag to move, use the blue corner to resize.` : 'Tap a layer to select it, then drag to move it.'}
      </p>

      {/* Export sheet */}
      {exportOpen ? (
        <div style={{ marginTop: 12, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 14 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Export design</h2>
          <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '6px 0 0', lineHeight: 1.5 }}>
            {design.size.w}×{design.size.h} px • {design.size.label}. In the app the file opens in the
            share sheet so you can save it; a copy is also saved in My Files.
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => void doExport('png')} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
              PNG
            </button>
            <button type="button" onClick={() => void doExport('jpg')} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
              JPG
            </button>
            <button type="button" onClick={() => void doExport('pdf')} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
              PDF
            </button>
            <button type="button" onClick={() => void doExport('png', { transparent: true })} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
              Transparent PNG
            </button>
            <button type="button" onClick={() => setExportOpen(false)} style={chipBtn}>
              Close
            </button>
          </div>
          <p style={{ fontSize: 12, color: APP_COLORS.muted, margin: '8px 0 0', lineHeight: 1.5 }}>
            Transparent PNG skips the background — the file keeps its see-through areas.
          </p>
          <h3 style={{ fontSize: 14, fontWeight: 800, margin: '14px 0 8px' }}>Other sizes</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {STUDIO_SIZES.filter((s) => s.label !== design.size.label).map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => void doExport('png', { size: s })}
                style={chipBtn}
              >
                {s.label} {s.w}×{s.h}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: APP_COLORS.muted, margin: '8px 0 0', lineHeight: 1.5 }}>
            Each size is a separate PNG. The design scales to fit, centred on its own
            background — nothing is cropped or stretched.
          </p>
          <h3 style={{ fontSize: 14, fontWeight: 800, margin: '14px 0 8px' }}>Phone mockup</h3>
          <button type="button" onClick={() => void doMockupExport()} style={chipBtn}>
            📱 Export phone mockup PNG
          </button>
          <h3 style={{ fontSize: 14, fontWeight: 800, margin: '14px 0 8px' }}>Bulk create</h3>
          <p style={{ fontSize: 12, color: APP_COLORS.muted, margin: '0 0 8px', lineHeight: 1.5 }}>
            One headline per line (up to 20). Each line becomes a copy of this design with that
            headline — all exported together as one ZIP of PNGs.
          </p>
          <textarea
            aria-label="Bulk headlines, one per line"
            value={bulkDraft}
            onChange={(e) => setBulkDraft(e.target.value)}
            rows={4}
            placeholder={'Admission Open\nResult Published\nNew Batch Starts'}
            style={{ width: '100%', boxSizing: 'border-box', fontSize: 15, padding: '8px 10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, outline: 'none' }}
          />
          <button type="button" onClick={() => void doBulkExport()} style={{ ...chipBtn, marginTop: 8 }}>
            Bulk create ZIP
          </button>
          {exportNote ? (
            <div role="status" style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>
              {exportNote}
            </div>
          ) : null}
        </div>
      ) : null}
      {!exportOpen && exportNote ? (
        <div role="status" style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>
          {exportNote}
        </div>
      ) : null}

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingBottom: 4, marginTop: 12 }} role="toolbar" aria-label="Editor tools">
        {TOOLBAR.map((t) => (
          <button key={t.key} type="button" onClick={() => setTool(t.key)} style={toolBtn(tool === t.key)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Active tool panel */}
      <div style={{ marginTop: 8, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}>
        {tool === 'edit-text' ? (
          <div>
            <label htmlFor="studio-text" style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Edit Text
            </label>
            {selectedTable || selectedChart ? (
              <>
                <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 8px', lineHeight: 1.5 }}>
                  {selectedTable
                    ? 'One row per line, cells separated by |. The first row is the header.'
                    : 'One bar per line, like "English: 78".'}
                </p>
                <textarea
                  id="studio-text"
                  aria-label={selectedTable ? 'Table data' : 'Chart data'}
                  value={dataDraft}
                  onChange={(e) => setDataDraft(e.target.value)}
                  rows={6}
                  style={{ width: '100%', boxSizing: 'border-box', fontSize: 15, padding: '8px 10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, outline: 'none' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}
                    onClick={() => {
                      if (selectedTable) commit(updateLayer(design, selectedTable.id, { rows: parseTableText(dataDraft) }));
                      else if (selectedChart) commit(updateLayer(design, selectedChart.id, { bars: parseChartText(dataDraft) }));
                    }}
                  >
                    Apply {selectedTable ? 'table' : 'chart'} data
                  </button>
                  <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {selectedTable ? 'Header colour' : 'Bar colour'}
                    <input
                      type="color"
                      aria-label={selectedTable ? 'Header colour' : 'Bar colour'}
                      value={selectedTable ? selectedTable.headerColor : (selectedChart as StudioChartLayer).barColor}
                      onChange={(e) => {
                        if (selectedTable) commit(updateLayer(design, selectedTable.id, { headerColor: e.target.value }));
                        else if (selectedChart) commit(updateLayer(design, selectedChart.id, { barColor: e.target.value }));
                      }}
                      style={{ width: 44, height: 36, padding: 2 }}
                    />
                  </label>
                </div>
              </>
            ) : selectedDraw ? (
              <div>
                <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 8px', lineHeight: 1.5 }}>
                  Drawing selected — drag to move it, use the blue corner to resize. Pick the Draw
                  tool below to add another stroke.
                </p>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  Stroke colour
                  <input
                    type="color"
                    aria-label="Stroke colour"
                    value={selectedDraw.stroke}
                    onChange={(e) => commit(updateLayer(design, selectedDraw.id, { stroke: e.target.value }))}
                    style={{ width: 44, height: 36, padding: 2 }}
                  />
                </label>
              </div>
            ) : selectedText ? (
              <>
                <textarea
                  id="studio-text"
                  value={selectedText.text}
                  onChange={(e) => commit(updateLayer(design, selectedText.id, { text: e.target.value }))}
                  rows={3}
                  style={{ width: '100%', boxSizing: 'border-box', fontSize: 15, padding: '8px 10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, outline: 'none' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => commit(updateLayer(design, selectedText.id, { bold: !selectedText.bold }))} style={chipBtn}>
                    {selectedText.bold ? 'Bold: On' : 'Bold: Off'}
                  </button>
                  {(['left', 'center', 'right'] as const).map((a) => (
                    <button key={a} type="button" onClick={() => commit(updateLayer(design, selectedText.id, { align: a }))} style={{ ...chipBtn, background: selectedText.align === a ? APP_COLORS.blue : APP_COLORS.surface, color: selectedText.align === a ? '#fff' : APP_COLORS.ink }}>
                      {a[0].toUpperCase() + a.slice(1)}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div>
                <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 8px', lineHeight: 1.5 }}>
                  Select a text layer on the canvas, or add new text below.
                </p>
                <button type="button" onClick={() => addText('title')} style={chipBtn}>
                  + Add text
                </button>
              </div>
            )}
          </div>
        ) : null}

        {tool === 'font' ? (
          <div>
            <label htmlFor="studio-font" style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Font
            </label>
            {selectedText ? (
              <>
                <select
                  id="studio-font"
                  value={selectedText.font}
                  onChange={(e) => {
                    const name = e.target.value;
                    void loadStudioFont(name, selectedText.bold, selectedText.size);
                    commit(updateLayer(design, selectedText.id, { font: name }));
                  }}
                  style={{ width: '100%', fontSize: 15, padding: '10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: APP_COLORS.surface }}
                >
                  {STUDIO_FONT_GROUPS.map((g) => (
                    <optgroup key={g} label={g}>
                      {STUDIO_FONTS.filter((f) => f.group === g).map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <div
                  style={{
                    marginTop: 10,
                    border: `1px dashed ${APP_COLORS.border}`,
                    borderRadius: 12,
                    padding: 10,
                    background: '#f8fafc',
                    fontSize: 19,
                    minHeight: 46,
                    fontFamily: `"${selectedText.font}", sans-serif`,
                    wordBreak: 'break-word',
                  }}
                >
                  {selectedText.text || selectedFont?.sample || 'Preview'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                  <label htmlFor="studio-size" style={{ fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                    Size: {selectedText.size}px
                  </label>
                  <input
                    id="studio-size"
                    type="range"
                    min={16}
                    max={200}
                    value={selectedText.size}
                    onChange={(e) => commit(updateLayer(design, selectedText.id, { size: Number(e.target.value) }))}
                    style={{ flex: 1 }}
                  />
                </div>
              </>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: 0, lineHeight: 1.5 }}>
                Select a text layer on the canvas to change its font.
              </p>
            )}
          </div>
        ) : null}

        {tool === 'color' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Color</div>
            {selectedText ? (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  Text
                  <input type="color" aria-label="Text color" value={selectedText.color} onChange={(e) => commit(updateLayer(design, selectedText.id, { color: e.target.value }))} style={{ width: 44, height: 36, padding: 2 }} />
                </label>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  Shadow
                  <input type="color" aria-label="Shadow color" value={selectedText.shadowColor} onChange={(e) => commit(updateLayer(design, selectedText.id, { shadowColor: e.target.value }))} style={{ width: 44, height: 36, padding: 2 }} />
                </label>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 160 }}>
                  Shadow blur: {selectedText.shadowBlur}px
                  <input type="range" aria-label="Shadow blur" min={0} max={24} value={selectedText.shadowBlur} onChange={(e) => commit(updateLayer(design, selectedText.id, { shadowBlur: Number(e.target.value) }))} style={{ flex: 1 }} />
                </label>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 10px', lineHeight: 1.5 }}>
                Select a text layer to change its colour, or change the background below.
              </p>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => commit({ ...design, background: { type: 'solid', color: '#ffffff' } })} style={chipBtn}>
                White background
              </button>
              <button type="button" onClick={() => commit({ ...design, background: { type: 'gradient', from: '#2563eb', to: '#7c3aed' } })} style={chipBtn}>
                Blue → Violet
              </button>
              <button type="button" onClick={() => commit({ ...design, background: { type: 'gradient', from: '#1e293b', to: '#2563eb' } })} style={chipBtn}>
                Navy → Blue
              </button>
              <button type="button" onClick={() => commit({ ...design, background: { type: 'gradient', from: '#7c3aed', to: '#ec4899' } })} style={chipBtn}>
                Violet → Pink
              </button>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              {design.background.type === 'solid' ? (
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  Background
                  <input type="color" aria-label="Background color" value={design.background.color} onChange={(e) => commit({ ...design, background: { type: 'solid', color: e.target.value } })} style={{ width: 44, height: 36, padding: 2 }} />
                </label>
              ) : (
                <>
                  <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                    Gradient from
                    <input type="color" aria-label="Gradient start color" value={design.background.from} onChange={(e) => commit({ ...design, background: { type: 'gradient', from: e.target.value, to: design.background.type === 'gradient' ? design.background.to : '#7c3aed' } })} style={{ width: 44, height: 36, padding: 2 }} />
                  </label>
                  <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                    Gradient to
                    <input type="color" aria-label="Gradient end color" value={design.background.to} onChange={(e) => commit({ ...design, background: { type: 'gradient', from: design.background.type === 'gradient' ? design.background.from : '#2563eb', to: e.target.value } })} style={{ width: 44, height: 36, padding: 2 }} />
                  </label>
                </>
              )}
            </div>
          </div>
        ) : null}

        {tool === 'bg-remove' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>BG Remove</div>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 10px', lineHeight: 1.5 }}>
              Removes one solid colour from a photo (for example a white background). This is a
              simple colour remover, not AI — the AI model is not published yet.
            </p>
            {selected?.kind === 'image' ? (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                  Colour to remove
                  <input type="color" aria-label="Background colour to remove" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: 44, height: 36, padding: 2 }} />
                </label>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 160 }}>
                  Tolerance: {bgTolerance}
                  <input type="range" aria-label="Background removal tolerance" min={0} max={100} value={bgTolerance} onChange={(e) => setBgTolerance(Number(e.target.value))} style={{ flex: 1 }} />
                </label>
                <button type="button" onClick={() => void applyBgRemove()} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
                  Remove background
                </button>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: 0, lineHeight: 1.5 }}>
                Select an uploaded photo on the canvas first.
              </p>
            )}
            {bgNote ? (
              <div role="status" style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>
                {bgNote}
              </div>
            ) : null}
          </div>
        ) : null}

        {tool === 'size' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Size</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STUDIO_SIZES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => commit(fitLayersInside({ ...design, size: s }))}
                  style={{ ...chipBtn, background: design.size.label === s.label ? APP_COLORS.blue : APP_COLORS.surface, color: design.size.label === s.label ? '#fff' : APP_COLORS.ink }}
                >
                  {s.label} {s.w}×{s.h}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '8px 0 0', lineHeight: 1.5 }}>
              Changing size keeps your layers and fits them inside the new canvas.
            </p>
          </div>
        ) : null}

        {tool === 'opacity' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Opacity</div>
            {selected ? (
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 10 }}>
                {Math.round(selected.opacity * 100)}%
                <input
                  type="range"
                  aria-label="Layer opacity"
                  min={0}
                  max={100}
                  value={Math.round(selected.opacity * 100)}
                  onChange={(e) => commit(updateLayer(design, selected.id, { opacity: Number(e.target.value) / 100 }))}
                  style={{ flex: 1 }}
                />
              </label>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: 0, lineHeight: 1.5 }}>
                Select a layer on the canvas to change its transparency.
              </p>
            )}
          </div>
        ) : null}

        {tool === 'filters' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Filters</div>
            {selectedImage ? (
              <div>
                {(
                  [
                    { key: 'brightness', label: 'Brightness', min: 0, max: 200 },
                    { key: 'contrast', label: 'Contrast', min: 0, max: 200 },
                    { key: 'saturate', label: 'Saturation', min: 0, max: 200 },
                    { key: 'grayscale', label: 'Grayscale', min: 0, max: 100 },
                    { key: 'sepia', label: 'Sepia', min: 0, max: 100 },
                  ] as const
                ).map((f) => {
                  const current = selectedImage.filter ?? DEFAULT_STUDIO_IMAGE_FILTER;
                  const value = current[f.key];
                  return (
                    <label
                      key={f.key}
                      style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}
                    >
                      <span style={{ flexShrink: 0, width: 84 }}>
                        {f.label}: {value}%
                      </span>
                      <input
                        type="range"
                        aria-label={`${f.label} filter`}
                        min={f.min}
                        max={f.max}
                        value={value}
                        onChange={(e) => setImageFilter({ [f.key]: Number(e.target.value) })}
                        style={{ flex: 1 }}
                      />
                    </label>
                  );
                })}
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    onClick={() => setImageFilter({ ...DEFAULT_STUDIO_IMAGE_FILTER })}
                    style={chipBtn}
                  >
                    Reset filters
                  </button>
                </div>
                <p style={{ fontSize: 12, color: APP_COLORS.muted, margin: '8px 0 0', lineHeight: 1.5 }}>
                  Filters apply when the design is drawn — the photo itself is not changed.
                </p>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: 0, lineHeight: 1.5 }}>
                Select a photo on the canvas to adjust its brightness, contrast, saturation,
                grayscale or sepia.
              </p>
            )}
          </div>
        ) : null}

        {tool === 'draw' ? (
          <div>
            <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6 }}>Draw</label>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 10px', lineHeight: 1.5 }}>
              Draw with your finger or mouse directly on the design above. Each stroke becomes its
              own layer you can move, resize or delete.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                Pen colour
                <input type="color" aria-label="Pen colour" value={drawColor} onChange={(e) => setDrawColor(e.target.value)} style={{ width: 44, height: 36, padding: 2 }} />
              </label>
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 180 }}>
                Pen width: {drawWidth}px
                <input type="range" aria-label="Pen width" min={2} max={40} value={drawWidth} onChange={(e) => setDrawWidth(Number(e.target.value))} style={{ flex: 1 }} />
              </label>
            </div>
          </div>
        ) : null}

        {tool === 'layers' ? (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Layers</div>
            {design.layers.length === 0 ? (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: 0, lineHeight: 1.5 }}>
                No layers yet — add text, a shape or a photo.
              </p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
                {[...design.layers].reverse().map((l) => (
                  <li key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: selectedId === l.id ? '#eff6ff' : 'transparent', border: `1px solid ${APP_COLORS.border}`, borderRadius: 8, padding: '6px 8px' }}>
                    <button type="button" onClick={() => setSelectedId(l.id)} style={{ flex: 1, textAlign: 'left', background: 'transparent', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer', minHeight: 36, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: APP_COLORS.ink }}>
                      {layerLabel(l)}
                    </button>
                    <button type="button" aria-label={`Move ${layerLabel(l)} up`} onClick={() => commit(moveLayer(design, l.id, 'up'))} style={{ ...chipBtn, padding: '6px 10px', minHeight: 36 }}>
                      ↑
                    </button>
                    <button type="button" aria-label={`Move ${layerLabel(l)} down`} onClick={() => commit(moveLayer(design, l.id, 'down'))} style={{ ...chipBtn, padding: '6px 10px', minHeight: 36 }}>
                      ↓
                    </button>
                    <button type="button" aria-label={`${l.visible ? 'Hide' : 'Show'} ${layerLabel(l)}`} onClick={() => commit(setLayerVisible(design, l.id, !l.visible))} style={{ ...chipBtn, padding: '6px 10px', minHeight: 36 }}>
                      {l.visible ? '👁' : '🚫'}
                    </button>
                    <button type="button" aria-label={`Duplicate ${layerLabel(l)}`} onClick={() => commit(duplicateLayer(design, l.id))} style={{ ...chipBtn, padding: '6px 10px', minHeight: 36 }}>
                      ⧉
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${layerLabel(l)}`}
                      onClick={() => {
                        commit(removeLayer(design, l.id));
                        if (selectedId === l.id) setSelectedId(null);
                      }}
                      style={{ ...chipBtn, padding: '6px 10px', minHeight: 36, color: '#b3261e' }}
                    >
                      🗑
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      {/* Bottom tabs */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16, overflowX: 'auto', paddingBottom: 4 }} role="tablist" aria-label="Studio panels">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            style={{
              flexShrink: 0,
              background: tab === t.key ? APP_COLORS.surface : 'transparent',
              color: APP_COLORS.ink,
              border: `1px solid ${tab === t.key ? APP_COLORS.blue : APP_COLORS.border}`,
              borderRadius: 20,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 40,
            }}
          >
            {t.label}
          </button>
        ))}
        <Link
          to="/app/ai-art"
          style={{ flexShrink: 0, background: 'transparent', color: APP_COLORS.ink, border: `1px solid ${APP_COLORS.border}`, borderRadius: 20, padding: '8px 14px', fontSize: 13, fontWeight: 700, textDecoration: 'none', minHeight: 40, display: 'flex', alignItems: 'center' }}
        >
          AI Art
        </Link>
      </div>

      {/* Active tab panel */}
      <div style={{ marginTop: 8, paddingBottom: 24 }}>
        {tab === 'templates' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>Templates</h2>
              <button type="button" onClick={newDesign} style={chipBtn}>
                + New design
              </button>
            </div>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '6px 0 10px', lineHeight: 1.5 }}>
              Tap a template to load it — every layer stays editable.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {STUDIO_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => loadTemplate(t.id)}
                  style={{ textAlign: 'left', background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12, cursor: 'pointer', minHeight: 44 }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: APP_COLORS.ink }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: APP_COLORS.muted, marginTop: 4, lineHeight: 1.4 }}>{t.about}</div>
                  <div style={{ fontSize: 12, color: APP_COLORS.blue, marginTop: 6, fontWeight: 700 }}>
                    {t.design.size.label} • {t.design.size.w}×{t.design.size.h}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'elements' ? (
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>Elements</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SHAPES.map((s) => (
                <button key={s.shape} type="button" onClick={() => addShape(s.shape)} style={chipBtn}>
                  {s.glyph} {s.label}
                </button>
              ))}
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 800, margin: '16px 0 8px' }}>Stickers</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STICKERS.map((s) => (
                <button key={s} type="button" aria-label={`Add ${s} sticker`} onClick={() => addSticker(s)} style={{ ...chipBtn, fontSize: 22, minWidth: 52 }}>
                  {s}
                </button>
              ))}
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 800, margin: '16px 0 8px' }}>Table, chart &amp; draw</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={addTable} style={chipBtn}>▦ Add Table</button>
              <button type="button" onClick={addChart} style={chipBtn}>📊 Add Chart</button>
              <button type="button" onClick={() => setTool('draw')} style={chipBtn}>✒️ Draw on design</button>
            </div>
            <p style={{ fontSize: 12, color: APP_COLORS.muted, marginTop: 8, lineHeight: 1.5 }}>
              Tables and charts stay editable — tap one on the canvas, then edit its data in the
              Edit Text panel. Draw adds freehand strokes with your finger.
            </p>
            <Link to="/app/ai-art" style={{ display: 'block', marginTop: 16, background: APP_GRADIENT_MAIN, color: '#ffffff', fontWeight: 800, fontSize: 14, padding: '12px 18px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' }}>
              ✨ Create with AI… — opens AI Art
            </Link>
            <p style={{ fontSize: 12, color: APP_COLORS.muted, marginTop: 8, lineHeight: 1.5 }}>
              AI image generation is not available yet — AI Art explains why.
            </p>
          </div>
        ) : null}

        {tab === 'text' ? (
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>Text</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => addText('title')} style={chipBtn}>
                Add Title
              </button>
              <button type="button" onClick={() => addText('subtitle')} style={chipBtn}>
                Add Subtitle
              </button>
              <button type="button" onClick={() => addText('body')} style={chipBtn}>
                Add Body Text
              </button>
            </div>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, marginTop: 10, lineHeight: 1.5 }}>
              Tap the text on the canvas to edit it, change its font, colour or size.
            </p>
          </div>
        ) : null}

        {tab === 'uploads' ? (
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>Uploads</h2>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              aria-label="Upload a photo"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onUploadFile(f);
                e.target.value = '';
              }}
            />
            <button type="button" onClick={() => fileRef.current?.click()} style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}>
              Upload a photo
            </button>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, marginTop: 10, lineHeight: 1.5 }}>
              Photos are added as a layer (downscaled to 2048px) and stay on your device. Select
              a photo to remove its solid-colour background with BG Remove.
            </p>
          </div>
        ) : null}

        {tab === 'brand' ? (
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, margin: '0 0 10px' }}>Brand Kit</h2>
            <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 12px', lineHeight: 1.5 }}>
              Your brand, saved on this device only — no account, no cloud. Applying it sets
              the background gradient from your two brand colours, the headline font (and
              accent colour, when set) on the biggest text, the body font on the rest, and
              adds your logo at the top-left.
            </p>
            <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Brand name
            </label>
            <input
              value={brandKit.name}
              onChange={(e) => setBrandKit({ ...brandKit, name: e.target.value })}
              placeholder="Your brand name"
              aria-label="Brand name"
              style={{ width: '100%', boxSizing: 'border-box', fontSize: 15, padding: '10px 12px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, outline: 'none' }}
            />
            <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                Colour 1
                <input
                  type="color"
                  aria-label="Brand colour 1"
                  value={brandKit.colors[0]}
                  onChange={(e) =>
                    setBrandKit({ ...brandKit, colors: [e.target.value, brandKit.colors[1], brandKit.colors[2]].filter((c): c is string => typeof c === 'string') })
                  }
                  style={{ width: 44, height: 36, padding: 2 }}
                />
              </label>
              <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                Colour 2
                <input
                  type="color"
                  aria-label="Brand colour 2"
                  value={brandKit.colors[1]}
                  onChange={(e) =>
                    setBrandKit({ ...brandKit, colors: [brandKit.colors[0], e.target.value, brandKit.colors[2]].filter((c): c is string => typeof c === 'string') })
                  }
                  style={{ width: 44, height: 36, padding: 2 }}
                />
              </label>
              {brandKit.colors[2] ? (
                <>
                  <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                    Accent
                    <input
                      type="color"
                      aria-label="Brand accent colour"
                      value={brandKit.colors[2]}
                      onChange={(e) =>
                        setBrandKit({ ...brandKit, colors: [brandKit.colors[0], brandKit.colors[1], e.target.value] })
                      }
                      style={{ width: 44, height: 36, padding: 2 }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setBrandKit({ ...brandKit, colors: [brandKit.colors[0], brandKit.colors[1]] })}
                    style={chipBtn}
                  >
                    Remove accent
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setBrandKit({ ...brandKit, colors: [brandKit.colors[0], brandKit.colors[1], '#fbbf24'] })}
                  style={chipBtn}
                >
                  + Accent colour
                </button>
              )}
            </div>
            <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>
                Heading font
                <select
                  value={brandKit.headingFont}
                  onChange={(e) => setBrandKit({ ...brandKit, headingFont: e.target.value })}
                  aria-label="Heading font"
                  style={{ width: '100%', fontSize: 15, padding: '10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: APP_COLORS.surface, marginTop: 6 }}
                >
                  {STUDIO_FONT_GROUPS.map((g) => (
                    <optgroup key={g} label={g}>
                      {STUDIO_FONTS.filter((f) => f.group === g).map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: 13, fontWeight: 700 }}>
                Body font
                <select
                  value={brandKit.bodyFont}
                  onChange={(e) => setBrandKit({ ...brandKit, bodyFont: e.target.value })}
                  aria-label="Body font"
                  style={{ width: '100%', fontSize: 15, padding: '10px', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: APP_COLORS.surface, marginTop: 6 }}
                >
                  {STUDIO_FONT_GROUPS.map((g) => (
                    <optgroup key={g} label={g}>
                      {STUDIO_FONTS.filter((f) => f.group === g).map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 800, margin: '16px 0 8px' }}>Logo</h3>
            {brandLogoSrc ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <img
                  src={brandLogoSrc}
                  alt={brandLogoName || 'Brand logo'}
                  style={{ width: 72, height: 72, objectFit: 'contain', borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: '#f8fafc' }}
                />
                <span style={{ fontSize: 13, color: APP_COLORS.muted, wordBreak: 'break-all' }}>
                  {brandLogoName || 'Saved logo'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void clearBrandLogo();
                    setBrandLogoSrc(null);
                    setBrandLogoName('');
                    setBrandNote('Logo removed.');
                  }}
                  style={chipBtn}
                >
                  Remove logo
                </button>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 8px', lineHeight: 1.5 }}>
                No logo saved yet — upload one to add it to your designs.
              </p>
            )}
            <input
              ref={brandLogoRef}
              type="file"
              accept="image/*"
              aria-label="Upload a brand logo"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onBrandLogoFile(f);
                e.target.value = '';
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => brandLogoRef.current?.click()} style={chipBtn}>
                Upload logo
              </button>
              <button
                type="button"
                onClick={saveBrandKitNow}
                style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}
              >
                Save brand kit
              </button>
              <button
                type="button"
                onClick={applyBrandKit}
                style={{ ...chipBtn, background: APP_COLORS.blue, color: '#fff', border: 'none' }}
              >
                Apply to design
              </button>
            </div>
            {brandNote ? (
              <div role="status" style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>
                {brandNote}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div style={{ marginTop: 4, paddingBottom: 24 }}>
        <Link to="/app/ai-art" style={{ display: 'block', background: APP_GRADIENT_MAIN, color: '#ffffff', fontWeight: 800, fontSize: 14, padding: '12px 18px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' }}>
          ✨ View AI Art Studio
        </Link>
      </div>
    </div>
  );
}
