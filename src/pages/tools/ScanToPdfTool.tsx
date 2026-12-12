// Eduvelto — Doc Scanner tool UI (PDF batch 4, 6 Dec 2026; P11 upgrade 9 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Camera capture via getUserMedia (rear camera on phones) and/or
// dropped photos (JPG/PNG/WebP/HEIC), per-page rotate / crop / erase /
// filters / brightness / contrast, reorder/delete, then assembly with
// buildImagesPdf() from textPdf.ts (image-to-pdf's engine — page size,
// fit and margin are reused, not duplicated). v2 Phase 1 adds smart
// scan: the camera finds the document edges and straightens the page
// (perspective warp, stored as edit.quad); no OCR yet: output pages are
// pictures, text is not searchable. The camera is switched off on Stop
// and on leaving the page. Edits are non-destructive — the original
// photo is never changed, and pages can still be edited after the first export.
// 100% in-browser; nothing is uploaded.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { isNativeApp, nativeScanToFiles } from '../../lib/appNativeScanner';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { recordAppScan } from '../../lib/appRecentFiles';
import { saveLibraryFile, saveScannedDocument } from '../../lib/appDocumentLibrary';
import type { ImageDataLike } from '../../lib/tools/pdfRender';
import { detectDocumentQuad, type VisionQuad } from '../../lib/tools/scanVision';
import { buildImagesPdf, pdfPagesLayout, type ImagePdfFit, type ImagePdfPageSize, type PdfImageInput } from '../../lib/tools/textPdf';
import { convertImage, fileToDataUrl, realImageDeps } from '../../lib/tools/imageConvert';
import { convertHeicToJpg, isHeicFile } from '../../lib/tools/heicToJpg';
import {
  exportScanCollage,
  exportScanPagesZip,
  pageImageBlob,
  scanImageFileName,
  scanImagesZipName,
  type ScanImageFormat,
} from '../../lib/tools/scanExport';
import {
  ANNOTATION_COLORS,
  ANNOTATION_DEFAULT_COLOR,
  ANNOTATION_DEFAULT_HIGHLIGHT_SIZE,
  ANNOTATION_DEFAULT_PEN_SIZE,
  ANNOTATION_DEFAULT_TEXT_SIZE,
  drawScanAnnotations,
  makeAnnotationId,
  resolveSignatureImages,
  type AnnotationKind,
  type ScanAnnotation,
} from '../../lib/tools/scanAnnotate';
import { SCAN_PRESETS, scanPresetById, type ScanPresetId } from '../../lib/tools/scanModes';
import {
  buildScanOcrText,
  ocrScanPage,
  ocrScanPageImageWords,
  SCAN_OCR_DEFAULT_LANGUAGE,
  SCAN_OCR_LANGUAGES,
  scanOcrTextFileName,
  type ScanOcrLanguage,
} from '../../lib/tools/scanOcr';
import {
  addSearchableTextLayer,
  type SearchablePageWords,
} from '../../lib/tools/scanSearchablePdf';
import { buildScanDocx, scanDocxFileName } from '../../lib/tools/scanDocx';
import { importPdfAsPages } from '../../lib/tools/scanPdfImport';
import { createDefaultRecognizer, createWordsRecognizer } from '../../lib/tools/pdfOcr';
import {
  getPdfPageCount,
  mergePdfs,
  stampPdfPageNumbers,
} from '../../lib/tools/pdfPageOps';
import { parsePageSelection, splitPdf } from '../../lib/tools/pdfSplitter';
import { compressPdf } from '../../lib/tools/pdfCompressor';
import { protectPdf } from '../../lib/tools/pdfPasswordProtector';
import {
  loadSavedSignatures,
  saveSignature,
  type SavedSignature,
} from '../../lib/tools/pdfSigner';
import ScanLibraryPanel from './ScanLibraryPanel';
import {
  DEFAULT_SCAN_EDIT,
  applyEraseStrokes,
  capCaptureSize,
  normalizeRotation,
  processScanImage,
  renderScanPageCanvas,
  renderWorkingView,
  SCAN_MAX_EDGE,
  type EraseStroke,
  type ScanEditState,
  type ScanFilter,
} from '../../lib/tools/scanToPdf';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  fontSize: 15,
  lineHeight: 1.6,
  cursor: 'pointer',
};

const optionGroupTitleStyle: CSSProperties = {
  margin: '12px 0 2px',
  fontSize: 14,
  fontWeight: 700,
  color: 'var(--tool-primary, #0a3d2c)',
};

const smallButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
  boxSizing: 'border-box',
};

const editorPanelStyle: CSSProperties = {
  marginTop: 14,
  padding: '16px',
  borderRadius: 12,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
};

/** Capture feedback (v0.2.4, owner 10 Dec 2026: a taken picture gave
 * no sign it had saved — it vanished below the fold). The flash is a
 * white overlay that fades over the viewfinder on every shot; the
 * toast is a "Page N saved" pill over the viewfinder, auto-dismissed
 * after ~2 s; the filmstrip below the camera shows every captured
 * page at once, with a count and a Done button. Scoped class names,
 * so the website tool gets the same feedback. */
const SCAN_CAPTURE_CSS = `
.ev-scan-flash{position:absolute;inset:0;background:#ffffff;pointer-events:none;z-index:2;animation:ev-scan-flash .45s ease-out forwards}
@keyframes ev-scan-flash{from{opacity:.85}to{opacity:0}}
.ev-scan-toast{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(15,23,42,.93);color:#ffffff;padding:8px 16px;border-radius:999px;font-size:14px;font-weight:700;line-height:1.4;white-space:nowrap;pointer-events:none;z-index:3;box-shadow:0 4px 16px rgba(0,0,0,.35)}
.ev-scan-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:thin}
.ev-scan-thumb{flex:0 0 auto;position:relative;padding:0;border:2px solid var(--line);border-radius:10px;overflow:hidden;background:#000000}
.ev-scan-thumb:focus-visible{outline:3px solid var(--tool-primary, #0a3d2c);outline-offset:2px}
.ev-scan-thumb-open{display:block;padding:0;border:0;background:none;cursor:pointer}
.ev-scan-thumb-open:focus-visible{outline:3px solid var(--tool-primary, #0a3d2c);outline-offset:-3px}
.ev-scan-thumb-del{position:absolute;right:4px;top:4px;width:28px;height:28px;border-radius:999px;border:2px solid #ffffff;background:rgba(15,23,42,.88);color:#ffffff;font-size:15px;font-weight:800;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;z-index:2;box-shadow:0 1px 6px rgba(0,0,0,.4)}
.ev-scan-thumb-del:focus-visible{outline:3px solid var(--tool-primary, #0a3d2c);outline-offset:2px}
.ev-scan-thumb-num{position:absolute;left:4px;top:4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:rgba(15,23,42,.85);color:#ffffff;font-size:11px;font-weight:800;line-height:20px;text-align:center}
`;

const doneButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--tool-accent, #d9a441)',
  color: 'var(--tool-on-accent, #0a3d2c)',
  fontSize: 15,
  fontWeight: 800,
  cursor: 'pointer',
  flexShrink: 0,
};

interface ScanPage extends PdfImageInput {
  id: string;
  name: string;
  edit: ScanEditState;
}

let pageSeq = 0;

/** v0.2.6 — shared scan session (app only). The scanner page and the
 *  dedicated camera route (/app/scan/camera) are separate routes, so
 *  each mounts its own ScanToPdfTool — but the owner wants the pages
 *  captured on the camera page to still be there when he comes back
 *  to the scanner. The session holds the pages in memory (plus a
 *  best-effort sessionStorage copy, so a reload keeps them too) and
 *  any instance with shareSession=true hydrates from it on mount and
 *  writes back on every change + on unmount. The website tool never
 *  opts in, so its behaviour is untouched. */
let scanSessionPages: ScanPage[] = [];
const SCAN_SESSION_KEY = 'eduvelto-scan-session-v026';
export function getScanSessionPages(): ScanPage[] {
  return [...scanSessionPages];
}
export function setScanSessionPages(pages: ScanPage[]): void {
  scanSessionPages = [...pages];
  try {
    if (typeof window === 'undefined') return;
    const raw = JSON.stringify(scanSessionPages);
    if (raw.length < 4_000_000) window.sessionStorage.setItem(SCAN_SESSION_KEY, raw);
    else window.sessionStorage.removeItem(SCAN_SESSION_KEY);
  } catch {
    // Storage full/unavailable — memory still holds the pages.
  }
}
export function clearScanSessionPages(): void {
  scanSessionPages = [];
  try {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(SCAN_SESSION_KEY);
  } catch {
    // Ignore — memory is already cleared.
  }
}
function loadScanSessionPages(): ScanPage[] {
  if (scanSessionPages.length > 0) return [...scanSessionPages];
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.sessionStorage.getItem(SCAN_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScanPage[];
    if (!Array.isArray(parsed)) return [];
    scanSessionPages = parsed.filter(
      (p) => p && typeof p.id === 'string' && typeof p.dataUrl === 'string',
    );
    return [...scanSessionPages];
  } catch {
    return [];
  }
}

/** Largest corner drift between two normalised quads (0..~1.4). Pure —
 *  shared by the stability check and the v0.2.5 auto-capture re-arm. */
export function quadDrift(a: VisionQuad, b: VisionQuad): number {
  return Math.max(
    Math.abs(a.tl.x - b.tl.x),
    Math.abs(a.tl.y - b.tl.y),
    Math.abs(a.tr.x - b.tr.x),
    Math.abs(a.tr.y - b.tr.y),
    Math.abs(a.br.x - b.br.x),
    Math.abs(a.br.y - b.br.y),
    Math.abs(a.bl.x - b.bl.x),
    Math.abs(a.bl.y - b.bl.y),
  );
}

function freshEdit(presetId: ScanPresetId = 'document'): ScanEditState {
  const pr = scanPresetById(presetId);
  return {
    ...DEFAULT_SCAN_EDIT,
    erase: [],
    annotations: [],
    ocrText: null,
    ocrLang: null,
    mode: presetId,
    filter: pr.filter,
    shadowRemoval: pr.shadowRemoval,
  };
}

/** One per-page editor: crop (drag a rectangle) or erase (white-out brush). */
/** ID card aspect ratio (85.6 × 54 mm, ISO/IEC 7810 ID-1) — the
 *  v0.2.7 ID Card scan-mode crop preset. */
export const ID_CARD_ASPECT = 1.586;

/**
 * Centred crop rectangle for an aspect ratio, normalised 0..1.
 * Pure — shared by applyPreset() and the ID Card mode's initial crop.
 */
export function cropRectForAspect(
  width: number,
  height: number,
  aspect: number,
): { x: number; y: number; w: number; h: number } {
  const imgAspect = height / width;
  let rectH = 0.9;
  let rectW = 0.9 * aspect * imgAspect;
  if (rectW > 0.9) {
    rectW = 0.9;
    rectH = 0.9 / (aspect * imgAspect);
  }
  return { x: (1 - rectW) / 2, y: (1 - rectH) / 2, w: rectW, h: rectH };
}

function ScanPageEditor(props: {
  page: ScanPage;
  onDone: (patch: Partial<ScanEditState>) => void;
  onCancel: () => void;
  /** v0.2.5: delete this page from the editor too (owner 10 Dec 13:36). */
  onDelete: () => void;
  /**
   * v0.2.7 (A3): ID Card mode pre-applies this crop aspect when the
   * page has no crop and no detected quad yet (camera-found edges
   * always win — they are the card's real outline).
   */
  initialCropAspect?: number;
}) {
  const { page, onDone, onCancel, onDelete, initialCropAspect } = props;
  const { t } = useLanguage();
  const [mode, setMode] = useState<'crop' | 'erase' | 'annotate'>('crop');
  const [crop, setCrop] = useState(
    () =>
      page.edit.crop ??
      (page.edit.quad || initialCropAspect === undefined
        ? null
        : cropRectForAspect(page.width, page.height, initialCropAspect)),
  );
  const [quad, setQuad] = useState(page.edit.quad);
  const [detectBusy, setDetectBusy] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);
  const [strokes, setStrokes] = useState<EraseStroke[]>(page.edit.erase);
  const [brush, setBrush] = useState(0.04);
  const [trim, setTrim] = useState(page.edit.trimWhiteMargin);
  const [view, setView] = useState<{ dataUrl: string; width: number; height: number } | null>(null);
  const [viewBusy, setViewBusy] = useState(false);
  // v0.2.8 (Phase 2): annotations drawn on the working view, rendered
  // into the export pipeline after enhance.
  const [annotations, setAnnotations] = useState<ScanAnnotation[]>(page.edit.annotations);
  const [annTool, setAnnTool] = useState<AnnotationKind>('pen');
  const [annColor, setAnnColor] = useState<string>(ANNOTATION_DEFAULT_COLOR);
  const [annText, setAnnText] = useState('');
  const [savedSigs, setSavedSigs] = useState<SavedSignature[]>(() => loadSavedSignatures());
  const [selectedSigId, setSelectedSigId] = useState<string | null>(null);
  const [sigImages, setSigImages] = useState<Map<string, HTMLImageElement>>(new Map());
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sigStrokeRef = useRef<{ x: number; y: number }[][]>([]);
  const [sigDrawn, setSigDrawn] = useState(false);
  const annDraftRef = useRef<ScanAnnotation | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef<HTMLImageElement | null>(null);
  const viewImgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ start: { x: number; y: number }; current: { x: number; y: number } } | null>(null);
  const strokeRef = useRef<EraseStroke | null>(null);

  // Load the original photo once (crop mode shows it unrotated).
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      baseRef.current = img;
      drawRef.current?.();
    };
    img.src = page.dataUrl;
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.dataUrl]);

  // Erase + annotate modes show the cropped + rotated working view.
  useEffect(() => {
    if (mode !== 'erase' && mode !== 'annotate') return;
    let alive = true;
    setViewBusy(true);
    void renderWorkingView(page.dataUrl, {
      ...page.edit,
      crop,
      trimWhiteMargin: trim,
      erase: [],
      filter: 'original',
      brightness: 0,
      contrast: 0,
      sharpen: false,
      shadowRemoval: false,
    })
      .then((v) => {
        if (!alive) return;
        setView(v);
        setViewBusy(false);
        const img = new Image();
        img.onload = () => {
          if (!alive) return;
          viewImgRef.current = img;
          drawRef.current?.();
        };
        img.src = v.dataUrl;
      })
      .catch(() => {
        if (alive) setViewBusy(false);
      });
    return () => {
      alive = false;
    };
  }, [mode, crop, trim, page]);

  // v0.2.8: load saved-signature images for the annotate canvas
  // (placement preview + export render share this map).
  useEffect(() => {
    let alive = true;
    void resolveSignatureImages(annotations).then((map) => {
      if (alive) {
        setSigImages(map);
        drawRef.current?.();
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annotations]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const base = mode === 'crop' ? baseRef.current : viewImgRef.current;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    if (!base) return;
    ctx.drawImage(base, 0, 0, w, h);
    if (mode === 'crop') {
      const rect = dragRef.current
        ? {
            x: Math.min(dragRef.current.start.x, dragRef.current.current.x),
            y: Math.min(dragRef.current.start.y, dragRef.current.current.y),
            w: Math.abs(dragRef.current.current.x - dragRef.current.start.x),
            h: Math.abs(dragRef.current.current.y - dragRef.current.start.y),
          }
        : crop;
      if (rect) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 61, 44, 0.45)';
        ctx.fillRect(0, 0, w, rect.y * h);
        ctx.fillRect(0, (rect.y + rect.h) * h, w, h - (rect.y + rect.h) * h);
        ctx.fillRect(0, rect.y * h, rect.x * w, rect.h * h);
        ctx.fillRect((rect.x + rect.w) * w, rect.y * h, w - (rect.x + rect.w) * w, rect.h * h);
        ctx.strokeStyle = '#d9a441';
        ctx.lineWidth = 2;
        ctx.strokeRect(rect.x * w, rect.y * h, rect.w * w, rect.h * h);
        ctx.restore();
      }
    } else if (mode === 'erase') {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const paint = (s: EraseStroke) => {
        if (s.points.length === 0) return;
        const r = Math.max(1, (s.size * w) / 2);
        ctx.lineWidth = Math.max(2, s.size * w);
        ctx.beginPath();
        ctx.moveTo(s.points[0].x * w, s.points[0].y * h);
        for (const p of s.points.slice(1)) ctx.lineTo(p.x * w, p.y * h);
        ctx.stroke();
        for (const p of s.points) {
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      for (const s of strokes) paint(s);
      if (strokeRef.current) paint(strokeRef.current);
      ctx.restore();
    } else {
      // Annotate: the working view already excludes erase, so paint
      // the saved white-outs first, then the annotations on top.
      if (page.edit.erase.length > 0) {
        applyEraseStrokes(ctx, page.edit.erase, w, h);
      }
      const all = annDraftRef.current ? [...annotations, annDraftRef.current] : annotations;
      drawScanAnnotations(ctx, all, w, h, sigImages);
    }
  }, [mode, crop, strokes, annotations, sigImages, page]);

  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    draw();
  }, [draw, view]);

  const displayW = 560;
  const aspectSource = mode !== 'crop' && view ? view : page;
  const displayH = Math.max(1, Math.round((displayW * aspectSource.height) / aspectSource.width));

  function pointerPos(e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = pointerPos(e);
    if (mode === 'crop') {
      dragRef.current = { start: pos, current: pos };
    } else if (mode === 'annotate') {
      if (annTool === 'text') {
        const text = annText.trim();
        if (text) {
          setAnnotations((prev) => [
            ...prev,
            { id: makeAnnotationId(), kind: 'text', points: [pos], color: annColor, size: ANNOTATION_DEFAULT_TEXT_SIZE, text },
          ]);
        }
      } else if (annTool === 'signature') {
        const img = selectedSigId ? sigImages.get(selectedSigId) : undefined;
        if (img) {
          const canvas = canvasRef.current;
          const canvasAspect = canvas && canvas.height > 0 ? canvas.width / canvas.height : 1;
          const imgAspect = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 0.25;
          const boxW = 0.35;
          const boxH = boxW * canvasAspect * imgAspect;
          setAnnotations((prev) => [
            ...prev,
            {
              id: makeAnnotationId(),
              kind: 'signature',
              points: [pos, { x: Math.min(1, pos.x + boxW), y: Math.min(1, pos.y + boxH) }],
              color: '#111827',
              size: 0,
              signatureId: selectedSigId ?? undefined,
            },
          ]);
        }
      } else if (annTool === 'pen' || annTool === 'highlight') {
        annDraftRef.current = {
          id: makeAnnotationId(),
          kind: annTool,
          points: [pos],
          color: annColor,
          size: annTool === 'highlight' ? ANNOTATION_DEFAULT_HIGHLIGHT_SIZE : ANNOTATION_DEFAULT_PEN_SIZE,
        };
      } else {
        annDraftRef.current = {
          id: makeAnnotationId(),
          kind: annTool,
          points: [pos, pos],
          color: annColor,
          size: ANNOTATION_DEFAULT_PEN_SIZE,
        };
      }
    } else {
      strokeRef.current = { points: [pos], size: brush };
    }
    draw();
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const pos = pointerPos(e);
    if (mode === 'crop' && dragRef.current) {
      dragRef.current.current = pos;
      draw();
    } else if (mode === 'annotate' && annDraftRef.current) {
      const draft = annDraftRef.current;
      if (draft.kind === 'pen' || draft.kind === 'highlight') {
        const last = draft.points[draft.points.length - 1];
        if (Math.abs(pos.x - last.x) + Math.abs(pos.y - last.y) > 0.002) {
          draft.points.push(pos);
          draw();
        }
      } else {
        draft.points[1] = pos;
        draw();
      }
    } else if (mode === 'erase' && strokeRef.current) {
      const last = strokeRef.current.points[strokeRef.current.points.length - 1];
      if (Math.abs(pos.x - last.x) + Math.abs(pos.y - last.y) > 0.002) {
        strokeRef.current.points.push(pos);
        draw();
      }
    }
  }

  function onPointerUp(): void {
    if (mode === 'crop' && dragRef.current) {
      const { start, current } = dragRef.current;
      dragRef.current = null;
      const w = Math.abs(current.x - start.x);
      const h = Math.abs(current.y - start.y);
      if (w > 0.02 && h > 0.02) {
        setCrop({ x: Math.min(start.x, current.x), y: Math.min(start.y, current.y), w, h });
        setQuad(null);
      }
      draw();
    } else if (mode === 'annotate' && annDraftRef.current) {
      const done = annDraftRef.current;
      annDraftRef.current = null;
      const drawable =
        (done.kind === 'pen' || done.kind === 'highlight') ? done.points.length >= 2 : Math.abs(done.points[1].x - done.points[0].x) + Math.abs(done.points[1].y - done.points[0].y) > 0.01;
      if (drawable) setAnnotations((prev) => [...prev, done]);
      draw();
    } else if (mode === 'erase' && strokeRef.current) {
      const done = strokeRef.current;
      strokeRef.current = null;
      if (done.points.length > 0) setStrokes((prev) => [...prev, done]);
      draw();
    }
  }

  /** Signature pad: draw the signature once, save it, reuse it on any page. */
  function sigPointerPos(e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  }

  function drawSigPad(): void {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#111827';
    ctx.fillStyle = '#111827';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    for (const stroke of sigStrokeRef.current) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * canvas.width, stroke[0].y * canvas.height);
      for (const p of stroke.slice(1)) ctx.lineTo(p.x * canvas.width, p.y * canvas.height);
      ctx.stroke();
    }
  }

  function onSigPointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    e.currentTarget.setPointerCapture(e.pointerId);
    sigStrokeRef.current.push([sigPointerPos(e)]);
    drawSigPad();
  }

  function onSigPointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const current = sigStrokeRef.current[sigStrokeRef.current.length - 1];
    if (!current) return;
    const pos = sigPointerPos(e);
    const last = current[current.length - 1];
    if (Math.abs(pos.x - last.x) + Math.abs(pos.y - last.y) > 0.002) {
      current.push(pos);
      drawSigPad();
    }
  }

  function onSigPointerUp(): void {
    if (sigStrokeRef.current.length > 0 && sigStrokeRef.current[sigStrokeRef.current.length - 1].length > 0) {
      setSigDrawn(true);
    }
  }

  function saveDrawnSignature(): void {
    const canvas = sigCanvasRef.current;
    if (!canvas || !sigDrawn) return;
    const dataUrl = canvas.toDataURL('image/png');
    const saved: SavedSignature = {
      id: `sig-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6)}`,
      name: `Signature ${savedSigs.length + 1}`,
      dataUrl,
      mime: 'image/png',
      createdAt: Date.now(),
    };
    const next = saveSignature(saved);
    setSavedSigs(next);
    setSelectedSigId(saved.id);
    // Load the image so it can be placed at once.
    const img = new Image();
    img.onload = () => {
      setSigImages((prev) => new Map(prev).set(saved.id, img));
    };
    img.src = dataUrl;
  }

  function clearSigPad(): void {
    sigStrokeRef.current = [];
    setSigDrawn(false);
    drawSigPad();
  }

  function applyPreset(aspect: number | null): void {
    if (aspect === null) {
      setCrop(null);
      return;
    }
    setCrop(cropRectForAspect(page.width, page.height, aspect));
    setQuad(null);
  }

  /** Smart crop (v2 Phase 1): find the document outline in the original photo. */
  async function detectQuad(): Promise<void> {
    if (detectBusy) return;
    setDetectBusy(true);
    setDetectError(null);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('unreadable'));
        im.src = page.dataUrl;
      });
      const scale = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no canvas');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const found = detectDocumentQuad(imageData as unknown as ImageDataLike);
      if (found) {
        setQuad(found);
        setCrop(null);
      } else {
        setDetectError(t({ bn: 'ডকুমেন্টের কিনারা পাওয়া যায়নি — হাতে ক্রপ করুন।', en: 'No document edges found — crop by hand.' }));
      }
    } catch {
      setDetectError(t({ bn: 'শনাক্ত করা যায়নি — হাতে ক্রপ করুন।', en: 'Could not detect — crop by hand.' }));
    } finally {
      setDetectBusy(false);
    }
  }

  return (
    <div style={editorPanelStyle}>
      <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>
        {t({ bn: `পাতা সম্পাদনা করুন`, en: `Edit page` })}
      </p>
      <ButtonRow>
        <button
          type="button"
          style={{ ...smallButtonStyle, background: mode === 'crop' ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: mode === 'crop' ? '#ffffff' : 'var(--heading)' }}
          onClick={() => setMode('crop')}
        >
          {t({ bn: 'ক্রপ করুন', en: 'Crop' })}
        </button>
        <button
          type="button"
          style={{ ...smallButtonStyle, background: mode === 'erase' ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: mode === 'erase' ? '#ffffff' : 'var(--heading)' }}
          onClick={() => setMode('erase')}
        >
          {t({ bn: 'মুছে ফেলুন', en: 'Erase' })}
        </button>
        <button
          type="button"
          style={{ ...smallButtonStyle, background: mode === 'annotate' ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: mode === 'annotate' ? '#ffffff' : 'var(--heading)' }}
          onClick={() => setMode('annotate')}
        >
          {t({ bn: 'অ্যানোটেশন', en: 'Annotate' })}
        </button>
      </ButtonRow>
      {mode === 'crop' ? (
        <div style={{ marginTop: 10 }}>
          <p style={noteStyle}>{t({ bn: 'ছবির উপর টেনে ক্রপ করুন, বা নিচের অনুপাত বাছুন।', en: 'Drag on the photo to crop, or pick a ratio below.' })}</p>
          <ButtonRow>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(null)}>{t({ bn: 'মুক্ত', en: 'Free' })}</button>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(1)}>{t({ bn: 'বর্গাকার', en: 'Square' })}</button>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(4 / 3)}>4:3</button>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(3 / 4)}>3:4</button>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(1 / 1.414)}>A4</button>
            <button type="button" style={smallButtonStyle} onClick={() => applyPreset(ID_CARD_ASPECT)}>{t({ bn: 'আইডি কার্ড', en: 'ID Card' })}</button>
            <button type="button" style={smallButtonStyle} onClick={() => setCrop(null)}>{t({ bn: 'ক্রপ মুছুন', en: 'Clear crop' })}</button>
          </ButtonRow>
          <ButtonRow>
            <button type="button" style={smallButtonStyle} disabled={detectBusy} onClick={() => void detectQuad()}>
              {detectBusy ? t({ bn: 'খুঁজছি…', en: 'Detecting…' }) : t({ bn: 'স্বয়ংক্রিয় ক্রপ', en: 'Auto crop' })}
            </button>
            {quad ? (
              <button type="button" style={smallButtonStyle} onClick={() => setQuad(null)}>
                {t({ bn: 'স্মার্ট ক্রপ মুছুন', en: 'Clear smart crop' })}
              </button>
            ) : null}
          </ButtonRow>
          {quad ? <p style={noteStyle}>{t({ bn: 'স্মার্ট ক্রপ প্রয়োগ করা হয়েছে — পাতা সোজা করা হয়েছে।', en: 'Smart crop applied — the page is straightened.' })}</p> : null}
          {detectError ? <p style={errorStyle} role="alert">{detectError}</p> : null}
          <label style={{ ...optionRowStyle, marginTop: 4 }}>
            <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
            <span>{t({ bn: 'সাদা মার্জিন ছাঁটুন (খালি কিনারা কাটা হবে)', en: 'Trim white margins (cuts empty edges)' })}</span>
          </label>
        </div>
      ) : mode === 'erase' ? (
        <div style={{ marginTop: 10 }}>
          <p style={noteStyle}>{t({ bn: 'মুছতে চাওয়া জায়গার উপর ব্রাশ টানুন — সাদা হয়ে যাবে।', en: 'Drag the brush over what to remove — it turns white.' })}</p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              {t({ bn: 'ব্রাশ', en: 'Brush' })}
              <select
                style={{ ...inputStyle, width: 'auto', minHeight: 40 }}
                value={brush}
                onChange={(e) => setBrush(Number(e.target.value))}
                aria-label={t({ bn: 'ব্রাশের আকার', en: 'Brush size' })}
              >
                <option value={0.02}>{t({ bn: 'ছোট', en: 'Small' })}</option>
                <option value={0.04}>{t({ bn: 'মাঝারি', en: 'Medium' })}</option>
                <option value={0.08}>{t({ bn: 'বড়', en: 'Large' })}</option>
              </select>
            </label>
            <button type="button" style={smallButtonStyle} disabled={strokes.length === 0} onClick={() => setStrokes((prev) => prev.slice(0, -1))}>
              {t({ bn: 'পূর্বাবস্থায়', en: 'Undo' })}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          <p style={noteStyle}>{t({ bn: 'পাতায় লিখুন, হাইলাইট করুন বা স্বাক্ষর বসান — এগুলো PDF ও ছবি দুটোতেই থাকবে।', en: 'Write, highlight or place a signature on the page — it stays in the PDF and in image exports.' })}</p>
          <ButtonRow>
            {(
              [
                ['pen', t({ bn: 'কলম', en: 'Pen' })],
                ['highlight', t({ bn: 'হাইলাইট', en: 'Highlight' })],
                ['text', t({ bn: 'লেখা', en: 'Text' })],
                ['rect', t({ bn: 'বাক্স', en: 'Box' })],
                ['arrow', t({ bn: 'তীর', en: 'Arrow' })],
                ['signature', t({ bn: 'স্বাক্ষর', en: 'Signature' })],
              ] as [AnnotationKind, string][]
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                style={{ ...smallButtonStyle, background: annTool === kind ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: annTool === kind ? '#ffffff' : 'var(--heading)' }}
                onClick={() => setAnnTool(kind)}
              >
                {label}
              </button>
            ))}
          </ButtonRow>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}>
            <span style={{ fontSize: 14 }}>{t({ bn: 'রং', en: 'Colour' })}</span>
            {ANNOTATION_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => setAnnColor(c)}
                style={{ width: 28, height: 28, borderRadius: 999, border: annColor === c ? '3px solid var(--tool-primary, #0a3d2c)' : '2px solid var(--line)', background: c, cursor: 'pointer', padding: 0 }}
              />
            ))}
            <button type="button" style={smallButtonStyle} disabled={annotations.length === 0} onClick={() => setAnnotations((prev) => prev.slice(0, -1))}>
              {t({ bn: 'পূর্বাবস্থায়', en: 'Undo' })}
            </button>
            <button type="button" style={smallButtonStyle} disabled={annotations.length === 0} onClick={() => setAnnotations([])}>
              {t({ bn: 'সব মুছুন', en: 'Clear all' })}
            </button>
          </div>
          {annTool === 'text' ? (
            <div style={{ marginTop: 10 }}>
              <input
                style={{ ...inputStyle, width: '100%' }}
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                placeholder={t({ bn: 'লেখাটি লিখুন, তারপর পাতায় চাপ দিন', en: 'Type the text, then tap the page' })}
                aria-label={t({ bn: 'অ্যানোটেশন লেখা', en: 'Annotation text' })}
              />
            </div>
          ) : null}
          {annTool === 'signature' ? (
            <div style={{ marginTop: 10 }}>
              {savedSigs.length > 0 ? (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>{t({ bn: 'সংরক্ষিত স্বাক্ষর', en: 'Saved signatures' })}</span>
                  {savedSigs.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSigId(s.id)}
                      style={{ padding: 4, borderRadius: 8, border: selectedSigId === s.id ? '3px solid var(--tool-primary, #0a3d2c)' : '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
                      aria-label={s.name}
                    >
                      <img src={s.dataUrl} alt={s.name} style={{ display: 'block', height: 36, width: 'auto' }} />
                    </button>
                  ))}
                </div>
              ) : null}
              <p style={noteStyle}>{t({ bn: 'নিচে স্বাক্ষর আঁকুন, সংরক্ষণ করুন, তারপর পাতায় চাপ দিয়ে বসান। স্বাক্ষর এই ডিভাইসেই থাকে।', en: 'Draw your signature below, save it, then tap the page to place it. The signature stays on this device.' })}</p>
              <canvas
                ref={sigCanvasRef}
                width={320}
                height={120}
                style={{ display: 'block', width: '100%', maxWidth: 320, height: 'auto', border: '1px solid var(--line)', borderRadius: 8, touchAction: 'none', cursor: 'crosshair', background: '#ffffff' }}
                onPointerDown={onSigPointerDown}
                onPointerMove={onSigPointerMove}
                onPointerUp={onSigPointerUp}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                <button type="button" style={smallButtonStyle} onClick={clearSigPad}>{t({ bn: 'মুছুন', en: 'Clear' })}</button>
                <button type="button" style={smallButtonStyle} disabled={!sigDrawn} onClick={saveDrawnSignature}>
                  {t({ bn: 'স্বাক্ষর সংরক্ষণ করুন', en: 'Save signature' })}
                </button>
              </div>
              {selectedSigId ? <p style={noteStyle}>{t({ bn: 'স্বাক্ষর বাছা হয়েছে — পাতায় চাপ দিন।', en: 'Signature picked — tap the page to place it.' })}</p> : null}
            </div>
          ) : null}
        </div>
      )}
      <div style={{ marginTop: 12, maxWidth: displayW }}>
        {mode !== 'crop' && viewBusy ? <p style={noteStyle}>{t({ bn: 'তৈরি হচ্ছে…', en: 'Preparing…' })}</p> : null}
        <canvas
          ref={canvasRef}
          width={displayW}
          height={displayH}
          style={{ display: 'block', width: '100%', height: 'auto', border: '1px solid var(--line)', borderRadius: 8, touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        />
      </div>
      <ButtonRow>
        <button
          type="button"
          style={{ ...smallButtonStyle, background: 'var(--tool-primary, #0a3d2c)', color: '#ffffff' }}
          onClick={() => onDone({ crop: quad ? null : crop, quad, erase: strokes, trimWhiteMargin: trim, annotations })}
        >
          {t({ bn: 'সম্পন্ন', en: 'Done' })}
        </button>
        <button type="button" style={smallButtonStyle} onClick={onCancel}>
          {t({ bn: 'বাতিল', en: 'Cancel' })}
        </button>
        <button
          type="button"
          style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }}
          onClick={onDelete}
        >
          {t({ bn: 'পাতা মুছুন', en: 'Delete page' })}
        </button>
      </ButtonRow>
    </div>
  );
}

export function ScanToPdfTool({
  autoStartCamera = false,
  /** Eduvelto app (v0.2.4): compact capture screen — no website hero
   * (the app page carries its own header), shorter viewfinder, so the
   * auto-capture row, filmstrip and Done button fit a 390×844 phone. */
  compact = false,
  /** v0.2.6 (owner 10 Dec 16:58): the camera must open on a SEPARATE
   *  page, like the native camera — NOT embedded inside the scanner
   *  page. With hideCamera the scanner page shows no viewfinder at
   *  all, only the native ML Kit scanner entry point (primary, its
   *  own full-screen native screen). Held bundle (11 Dec 2026,
   *  owner phone-test feedback): the "Open camera" link is REMOVED
   *  — the scanner page goes straight to the camera page, so there
   *  is nothing to tap here; the website tool never passes this —
   *  its embedded camera is unchanged. */
  hideCamera = false,
  /** v0.2.6: the dedicated camera route renders only the capture UI
   *  (taller viewfinder, capture/stop, filmstrip, Done) — no export
   *  options; Done returns to the scanner via onDoneCapture. */
  cameraOnly = false,
  /** v0.2.6: share captured pages with the other app scan route
   *  through the module session (see above). App only. */
  shareSession = false,
  /** v0.2.6: cameraOnly Done action — returns to the scanner page. */
  onDoneCapture,
  /**
   * v0.2.7 (A3): ID Card scan mode — the editor pre-applies this crop
   * aspect to pages that have no crop/quad yet. The website tool
   * never passes this.
   */
  initialCropAspect,
  /**
   * v0.2.8 (Phase 2): scan preset for new pages — sets the camera
   * overlay's target aspect + the page's initial filter/crop. The
   * app passes its mode; the website tool manages it from its own
   * preset picker.
   */
  initialPreset,
}: {
  autoStartCamera?: boolean;
  compact?: boolean;
  hideCamera?: boolean;
  cameraOnly?: boolean;
  shareSession?: boolean;
  onDoneCapture?: () => void;
  initialCropAspect?: number;
  initialPreset?: ScanPresetId;
} = {}) {
  const { t, lang } = useLanguage();
  // v0.2.6: app scan routes hydrate from the shared session (pages
  // captured on the camera route are already here when the scanner
  // page mounts). pageSeq is bumped past any hydrated id so new
  // captures never reuse an id from the other route's instance.
  const [pages, setPages] = useState<ScanPage[]>(() => {
    if (!shareSession) return [];
    const saved = loadScanSessionPages();
    for (const p of saved) {
      const m = /-(\d+)$/.exec(p.id);
      if (m) pageSeq = Math.max(pageSeq, Number(m[1]));
    }
    return saved;
  });
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [nativeBusy, setNativeBusy] = useState(false);
  /** v0.2.4 capture feedback: "Page N saved" toast + shutter flash. */
  const [captureToast, setCaptureToast] = useState<{ message: string; key: number } | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  /** v0.2.4 review mode: Done ends capture and shows the pages list
   * (editor/export) in place of the camera, instead of leaving it
   * buried below the fold. */
  const [reviewMode, setReviewMode] = useState(false);
  const reviewRef = useRef<HTMLDivElement | null>(null);
  /** Mirror of pages.length for the toast number — capturePage runs
   * from the vision loop's stale closure, so pages.length there is
   * not reliable; the ref is synced from an effect below. */
  const pagesCountRef = useRef(0);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>('a4');
  const [fit, setFit] = useState<ImagePdfFit>('fit');
  const [marginMm, setMarginMm] = useState('13');
  /** Held bundle (11 Dec 2026): embed an invisible OCR text layer
   *  in the exported PDF when on — off by default (takes seconds
   *  per page, Bangla words are skipped). */
  const [searchablePdf, setSearchablePdf] = useState(false);
  const [watermarkText, setWatermarkText] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [autoCapture, setAutoCapture] = useState(true);
  const [quadDetected, setQuadDetected] = useState(false);
  /** v0.2.8 (Phase 2): scan preset — new pages take its filter /
   *  crop; the camera overlay guides by its aspect. */
  const [preset, setPreset] = useState<ScanPresetId>(initialPreset ?? 'document');
  const presetRef = useRef<ScanPresetId>(initialPreset ?? 'document');
  const presetAspectRef = useRef<number | null>(scanPresetById(initialPreset ?? 'document').aspect);
  useEffect(() => {
    presetRef.current = preset;
    presetAspectRef.current = scanPresetById(preset).aspect;
  }, [preset]);
  /** v0.2.8 (Phase 2/3): OCR + text exports. */
  const [ocrLang, setOcrLang] = useState<ScanOcrLanguage>(SCAN_OCR_DEFAULT_LANGUAGE);
  const [ocrBusyId, setOcrBusyId] = useState<string | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  /** v0.2.8 (Phase 3): library panel refresh + explicit save. */
  const [libraryTick, setLibraryTick] = useState(0);
  const [libraryTitle, setLibraryTitle] = useState('scan.pdf');
  const [libraryNote, setLibraryNote] = useState('');
  /** v0.2.8 (Phase 3): PDF tools on the built PDF. */
  const [pdfOpsBusy, setPdfOpsBusy] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);
  const [splitInput, setSplitInput] = useState('');
  const [protectPw, setProtectPw] = useState('');
  const [protectConfirm, setProtectConfirm] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const visionRef = useRef<VisionQuad | null>(null);
  const stableRef = useRef<{ quad: VisionQuad | null; count: number }>({ quad: null, count: 0 });
  const cooldownRef = useRef(0);
  const autoCaptureRef = useRef(true);
  const quadDetectedRef = useRef(false);
  /** v0.2.5 continuous batch: auto-capture is ARMED until a capture,
   *  then disarmed until the scene changes (a new page is presented).
   *  Without this, the same held-still page would be captured again
   *  every ~3 s (2 s cooldown + ~1 s stability) — the owner's
   *  screenshot showed two identical thumbnails from exactly that.
   *  `capturedQuadRef` is the quad of the last shot; `lostRef`
   *  counts consecutive frames with no quad at all (a sustained loss
   *  means the user moved the phone away / flipped the page). */
  const armedRef = useRef(true);
  const capturedQuadRef = useRef<VisionQuad | null>(null);
  const lostRef = useRef(0);

  function toggleAutoCapture(checked: boolean): void {
    setAutoCapture(checked);
    autoCaptureRef.current = checked;
  }

  function stopCamera(): void {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const overlay = overlayRef.current;
    if (overlay) {
      const ctx = overlay.getContext('2d');
      ctx?.clearRect(0, 0, overlay.width, overlay.height);
    }
    visionRef.current = null;
    stableRef.current = { quad: null, count: 0 };
    armedRef.current = true;
    capturedQuadRef.current = null;
    lostRef.current = 0;
    if (quadDetectedRef.current) {
      quadDetectedRef.current = false;
      setQuadDetected(false);
    }
    setCameraOn(false);
  }

  // Privacy: always release the camera when the page is left.
  useEffect(() => () => stopCamera(), []);

  // v0.2.4: keep the toast's page-number mirror in sync (capturePage
  // reads this ref because the vision loop holds a stale closure).
  // v0.2.6: and write the pages back to the shared session, so the
  // other app scan route picks them up (deletes included).
  useEffect(() => {
    pagesCountRef.current = pages.length;
    if (shareSession) setScanSessionPages(pages);
  }, [pages, shareSession]);

  // v0.2.4: the "Page N saved" toast dismisses itself after ~2 s.
  useEffect(() => {
    if (!captureToast) return;
    const id = window.setTimeout(() => setCaptureToast(null), 2000);
    return () => window.clearTimeout(id);
  }, [captureToast]);

  // v0.2.4: entering review mode brings the pages list into view.
  useEffect(() => {
    if (reviewMode) reviewRef.current?.scrollIntoView?.({ block: 'start' });
  }, [reviewMode]);

  // Smart scan (v2 Phase 1): live quad detection over the viewfinder.
  // Runs ~7 fps on a downscaled frame; a quad that holds still for ~1 s
  // triggers auto-capture (with a 2 s cooldown). Detection must never
  // break the camera — errors are swallowed and retried next frame.
  useEffect(() => {
    if (!cameraOn) return;
    let raf = 0;
    let lastRun = 0;
    let alive = true;
    const offscreen = document.createElement('canvas');
    const drawOverlay = (quad: VisionQuad | null, locked: boolean): void => {
      const canvas = overlayRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const cw = video.clientWidth;
      const ch = video.clientHeight;
      if (cw === 0 || ch === 0) return;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!quad) {
        // v0.2.8: a fixed-aspect preset guides by size — a dashed
        // rectangle in the preset's ratio, so the user can line the
        // card/passport up. It is a guide only, never "detected".
        const aspect = presetAspectRef.current;
        if (aspect) {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          if (vw > 0 && vh > 0) {
            const scale = Math.min(cw / vw, ch / vh);
            const fw = vw * scale;
            const fh = vh * scale;
            const ox = (cw - fw) / 2;
            const oy = (ch - fh) / 2;
            let gw = fw * 0.9;
            let gh = gw / aspect;
            if (gh > fh * 0.9) {
              gh = fh * 0.9;
              gw = gh * aspect;
            }
            ctx.save();
            ctx.strokeStyle = '#d9a441';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 8]);
            ctx.strokeRect(ox + (fw - gw) / 2, oy + (fh - gh) / 2, gw, gh);
            ctx.restore();
          }
        }
        return;
      }
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (vw === 0 || vh === 0) return;
      const scale = Math.min(cw / vw, ch / vh);
      const ox = (cw - vw * scale) / 2;
      const oy = (ch - vh * scale) / 2;
      const pts = [quad.tl, quad.tr, quad.br, quad.bl].map((p) => ({
        x: ox + p.x * vw * scale,
        y: oy + p.y * vh * scale,
      }));
      ctx.save();
      ctx.strokeStyle = locked ? '#ffffff' : '#d9a441';
      ctx.lineWidth = locked ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#d9a441';
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    };
    const detectFrame = (): void => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || video.readyState < 2) return;
      const scale = Math.min(1, 480 / Math.max(video.videoWidth, video.videoHeight));
      offscreen.width = Math.max(1, Math.round(video.videoWidth * scale));
      offscreen.height = Math.max(1, Math.round(video.videoHeight * scale));
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
      const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
      const found = detectDocumentQuad(imageData as unknown as ImageDataLike);
      const now = Date.now();
      if (found) {
        visionRef.current = found;
        lostRef.current = 0;
        const prev = stableRef.current.quad;
        const drift = prev ? quadDrift(found, prev) : 1;
        stableRef.current = { quad: found, count: drift < 0.02 ? stableRef.current.count + 1 : 1 };
        // v0.2.5 continuous batch: after a capture, auto-capture stays
        // disarmed until the scene changes — a quad that moved clearly
        // away from the captured one means a NEW page is presented.
        // The stability count restarts for the new scene, so frames
        // that tracked the old page never count toward the next shot.
        // A manual capture with no quad detected re-arms at once (the
        // 2 s cooldown still guards the next auto shot).
        if (!armedRef.current) {
          const captured = capturedQuadRef.current;
          if (!captured || quadDrift(found, captured) > 0.08) {
            armedRef.current = true;
            stableRef.current = { quad: found, count: 1 };
          }
        }
        const locked = stableRef.current.count >= 6;
        drawOverlay(found, locked);
        if (!quadDetectedRef.current) {
          quadDetectedRef.current = true;
          setQuadDetected(true);
        }
        if (armedRef.current && locked && autoCaptureRef.current && now >= cooldownRef.current) {
          capturePage(found);
        }
      } else {
        visionRef.current = null;
        stableRef.current = { quad: null, count: 0 };
        drawOverlay(null, false);
        if (quadDetectedRef.current) {
          quadDetectedRef.current = false;
          setQuadDetected(false);
        }
        // v0.2.5: a SUSTAINED loss (the user moved the phone away or
        // flipped the page) re-arms auto-capture; a single missed
        // frame does not — detection flicker must never re-capture
        // the same held-still page.
        lostRef.current += 1;
        if (lostRef.current >= 5) {
          armedRef.current = true;
          capturedQuadRef.current = null;
        }
      }
    };
    const tick = (t: number): void => {
      if (!alive) return;
      if (t - lastRun > 150) {
        lastRun = t;
        try {
          detectFrame();
        } catch {
          // Detection must never break the camera.
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      visionRef.current = null;
      stableRef.current = { quad: null, count: 0 };
      armedRef.current = true;
      capturedQuadRef.current = null;
      lostRef.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraOn]);

  /** A page changed — the old "PDF ready" download must not stay. */
  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
    setPdfPageCount(null);
  }

  async function startCamera(): Promise<void> {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t({ bn: 'এই ব্রাউজারে ক্যামেরা চালু করা যায় না — ছবি ছেড়ে দিন।', en: 'This browser cannot start a camera — drop photos instead.' }));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      // The <video> mounts only when cameraOn is true (see the
      // viewfinder below), so the stream is attached by the
      // attach-stream effect once the element exists — attaching here
      // would silently do nothing (videoRef is null while off).
      setCameraOn(true);
    } catch {
      setCameraError(t({ bn: 'ক্যামেরা চালু হয়নি — অনুমতি দেওয়া হয়নি বা ক্যামেরা ব্যস্ত আছে। ছবি ছেড়ে PDF বানাতে পারবেন।', en: 'The camera did not start — permission was not given or the camera is busy. You can still make a PDF from photos.' }));
    }
  }

  // Attach the live stream once the <video> element has mounted
  // (cameraOn just turned true). Without this, getUserMedia succeeds
  // but the viewfinder stays black — the owner's v0.2.0 report
  // ("camera on hoi na"): startCamera ran while videoRef was null.
  useEffect(() => {
    if (!cameraOn) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => {
      setCameraError(
        t({
          bn: 'ক্যামেরা চালু হয়েছে কিন্তু ছবি দেখা যাচ্ছে না — আবার চেষ্টা করুন।',
          en: 'The camera started but the preview is not showing — please try again.',
        }),
      );
    });
  }, [cameraOn]);

  // Eduvelto app (v0.2.1): the scanner opens with the camera already
  // on — the owner reported the camera "does not turn on" because the
  // app waited for a tap on "Start camera". Website use keeps the
  // manual start (autoStartCamera defaults to false).
  const autoStartTriedRef = useRef(false);
  useEffect(() => {
    if (!autoStartCamera || autoStartTriedRef.current) return;
    autoStartTriedRef.current = true;
    void startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartCamera]);

  /** Native ML Kit scanner (app only): opens Google's scanner UI with
   *  automatic edge detection and feeds the pages into this same
   *  pipeline. Falls back to the web camera when it cannot start. */
  async function scanWithNativeCamera(): Promise<void> {
    if (nativeBusy) return;
    setNativeBusy(true);
    setCameraError(null);
    try {
      const files = await nativeScanToFiles();
      if (files && files.length > 0) await handleFiles(files);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : t({
              bn: 'নেটিভ স্ক্যানার চালু হয়নি — ক্যামেরা বোতাম বা ছবি ছাড়ুন।',
              en: 'The native scanner did not start — use the camera button or drop photos instead.',
            }),
      );
    } finally {
      setNativeBusy(false);
    }
  }

  function capturePage(quad?: VisionQuad | null): void {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const found = quad ?? visionRef.current;
    const size = capCaptureSize(video.videoWidth, video.videoHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, size.width, size.height);
    pageSeq += 1;
    // v0.2.5: every capture (auto or manual) disarms auto-capture
    // until the scene changes and starts the 2 s cooldown — the next
    // auto shot needs a NEW page, never the same held-still one.
    // Stability restarts too, so the new page must hold still ~1 s.
    cooldownRef.current = Date.now() + 2000;
    armedRef.current = false;
    capturedQuadRef.current = found ?? null;
    stableRef.current = { quad: found ?? null, count: 0 };
    // v0.2.4: the shot must be VISIBLE at once — shutter flash over
    // the viewfinder + "Page N saved" toast (auto-dismiss ~2 s) +
    // the filmstrip below the camera (rendered from `pages`).
    const n = pagesCountRef.current + 1;
    pagesCountRef.current = n;
    setFlashKey((k) => k + 1);
    setCaptureToast({
      key: pageSeq,
      message: t({ bn: `পাতা ${n} সংরক্ষিত হয়েছে`, en: `Page ${n} saved` }),
    });
    setPages((prev) => [
      ...prev,
      {
        id: `capture-${pageSeq}`,
        dataUrl: canvas.toDataURL('image/jpeg', 0.92),
        width: size.width,
        height: size.height,
        name: t({ bn: `ক্যাপচার ${prev.length + 1}`, en: `Capture ${prev.length + 1}` }),
        // v0.2.8: the preset's filter/crop apply to the new page;
        // without a detected quad, a fixed-aspect preset pre-crops
        // by size (the user still confirms it in Edit).
        edit: (() => {
          const edit = freshEdit(presetRef.current);
          const aspect = scanPresetById(presetRef.current).aspect;
          if (!found && aspect) edit.crop = cropRectForAspect(size.width, size.height, aspect);
          edit.quad = found ?? null;
          return edit;
        })(),
      },
    ]);
    clearResult();
  }

  /** Read one dropped photo into a ScanPage (HEIC converted, other non-JPEG/PNG re-encoded, capped at 2400 px). */
  async function readPhoto(file: File): Promise<ScanPage | null> {
    let dataUrl: string;
    let dims: { width: number; height: number };
    let blob: Blob = file;
    if (isHeicFile(file, file.name)) {
      blob = await convertHeicToJpg(file);
    }
    if (blob.type === 'image/jpeg' || blob.type === 'image/png') {
      dataUrl = await fileToDataUrl(blob);
      const img = new Image();
      dims = await new Promise((resolve, reject) => {
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error('unreadable'));
        img.src = dataUrl;
      });
    } else {
      const converted = await convertImage(blob, { format: 'image/jpeg', quality: 0.92 }, realImageDeps());
      dataUrl = await fileToDataUrl(converted.blob);
      dims = { width: converted.width, height: converted.height };
    }
    // Cap long edges at 2400 px through a canvas pass. The cap pass
    // must stay neutral (Document preset = original filter, no crop)
    // so it only resizes — the preset's filter/crop apply to the
    // stored edit state below, never baked into the photo.
    const capped = capCaptureSize(dims.width, dims.height);
    if (capped.width !== dims.width || capped.height !== dims.height) {
      const processed = await processScanImage(dataUrl, freshEdit('document'));
      dataUrl = processed.dataUrl;
      dims = { width: processed.width, height: processed.height };
    }
    pageSeq += 1;
    // v0.2.8: the preset's filter/crop apply to the new page; a
    // fixed-aspect preset pre-crops by size (confirmed in Edit).
    const edit = freshEdit(presetRef.current);
    const aspect = scanPresetById(presetRef.current).aspect;
    if (aspect) edit.crop = cropRectForAspect(dims.width, dims.height, aspect);
    return {
      id: `photo-${pageSeq}`,
      dataUrl,
      width: dims.width,
      height: dims.height,
      name: file.name,
      edit,
    };
  }

  async function handleFiles(list: FileList | File[] | null): Promise<void> {
    if (!list || list.length === 0) return;
    setError(null);
    const added: ScanPage[] = [];
    for (const file of Array.from(list)) {
      if (!file.type.startsWith('image/') && !isHeicFile(file, file.name)) {
        setError(t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা HEIC)।', en: 'Choose an image file (JPG, PNG, WebP or HEIC).' }));
        continue;
      }
      try {
        const page = await readPhoto(file);
        if (page) added.push(page);
      } catch {
        setError(t({ bn: 'একটি ছবি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'One image could not be read — it may be corrupt or unsupported.' }));
      }
    }
    if (added.length > 0) {
      const total = pagesCountRef.current + added.length;
      pagesCountRef.current = total;
      // v0.2.4: dropped photos confirm too — same toast as a shot.
      setCaptureToast({
        key: pageSeq,
        message:
          added.length === 1
            ? t({ bn: `1টি ছবি যোগ হয়েছে — মোট ${total} পাতা`, en: `1 photo added — ${total} ${total === 1 ? 'page' : 'pages'} total` })
            : t({ bn: `${added.length}টি ছবি যোগ হয়েছে — মোট ${total} পাতা`, en: `${added.length} photos added — ${total} pages total` }),
      });
      setPages((prev) => [...prev, ...added]);
      clearResult();
    }
  }

  function move(index: number, dir: -1 | 1): void {
    setPages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
    clearResult();
  }

  function removePage(index: number): void {
    const target = pages[index];
    const next = pages.filter((_, j) => j !== index);
    setPages(next);
    if (editingId && target && editingId === target.id) setEditingId(null);
    clearResult();
    // v0.2.5: deleting the last page returns cleanly to the camera
    // with an empty filmstrip — never a stuck empty review screen.
    if (next.length === 0 && reviewMode) exitReview();
  }

  function setEdit(index: number, patch: Partial<ScanEditState>): void {
    setPages((prev) => prev.map((p, i) => (i === index ? { ...p, edit: { ...p.edit, ...patch } } : p)));
    clearResult();
  }

  function setAllEdit(patch: Partial<ScanEditState>): void {
    setPages((prev) => prev.map((p) => ({ ...p, edit: { ...p.edit, ...patch } })));
    clearResult();
  }

  function rotatePage(index: number): void {
    setPages((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, edit: { ...p.edit, rotation: normalizeRotation(p.edit.rotation + 90) } } : p,
      ),
    );
    clearResult();
  }

  function rotateAll(): void {
    setPages((prev) =>
      prev.map((p) => ({ ...p, edit: { ...p.edit, rotation: normalizeRotation(p.edit.rotation + 90) } })),
    );
    clearResult();
  }

  function resetAll(): void {
    setPages((prev) => prev.map((p) => ({ ...p, edit: freshEdit(presetRef.current) })));
    clearResult();
  }

  function removeFiles(): void {
    setPages([]);
    setEditingId(null);
    setError(null);
    setDone(null);
    setProgress('');
    setResultBlob(null);
    // v0.2.5: same clean return as deleting the last page.
    if (reviewMode) exitReview();
  }

  /** v0.2.4: Done ends capture — the camera stops and the pages list
   * (review/edit + export) takes the camera's place, so the user
   * lands on it instead of hunting below the fold. */
  function enterReview(): void {
    if (pages.length === 0) return;
    stopCamera();
    setReviewMode(true);
  }

  /** Back to the camera to keep scanning more pages. v0.2.6: on the
   *  scanner page (hideCamera) there is no embedded camera to return
   *  to — review just closes back to the scanner's entry panel. */
  function exitReview(): void {
    setEditingId(null);
    setReviewMode(false);
    if (!hideCamera) void startCamera();
  }

  /** Tapping a filmstrip thumbnail opens that page for review/edit. */
  function openPageForEdit(index: number): void {
    const page = pages[index];
    if (!page) return;
    setEditingId(page.id);
    if (!reviewMode) {
      stopCamera();
      setReviewMode(true);
    }
  }

  async function handleBuild(): Promise<void> {
    if (pages.length === 0) return;
    setBusy(true);
    setError(null);
    setDone(null);
    setResultBlob(null);
    try {
      const margin = Number(marginMm);
      const inputs: PdfImageInput[] = [];
      for (let i = 0; i < pages.length; i += 1) {
        const page = pages[i];
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${i + 1} / ${pages.length}`,
            en: `Preparing pages… ${i + 1} / ${pages.length}`,
          }),
        );
        inputs.push(await processScanImage(page.dataUrl, page.edit));
      }
      setProgress('');
      const blob = await buildImagesPdf(inputs, {
        pageSize,
        fit,
        marginMm: Number.isFinite(margin) ? margin : undefined,
      });
      if (searchablePdf) {
        // Searchable PDF: OCR the SAME rendered pixels the PDF
        // shows, then layer the words invisibly over them. Any
        // failure here falls back to the plain PDF — the build
        // itself never fails because of the text layer.
        try {
          const recognizer = await createWordsRecognizer(ocrLang);
          try {
            const pagesWords: SearchablePageWords[] = [];
            for (let i = 0; i < inputs.length; i += 1) {
              setProgress(
                t({
                  bn: `লেখা পড়া হচ্ছে… ${i + 1} / ${inputs.length}`,
                  en: `Reading text… ${i + 1} / ${inputs.length}`,
                }),
              );
              const result = await ocrScanPageImageWords(
                inputs[i].dataUrl,
                ocrLang,
                recognizer.recognizeWords,
                inputs[i].width,
                inputs[i].height,
              );
              pagesWords.push({ words: result.words, width: result.width, height: result.height });
            }
            setProgress('');
            const layout = pdfPagesLayout(inputs, {
              pageSize,
              fit,
              marginMm: Number.isFinite(margin) ? margin : undefined,
            });
            const layered = await addSearchableTextLayer(blob, pagesWords, layout);
            setResultBlob(layered.pdf);
            setPdfPageCount(await getPdfPageCount(layered.pdf));
            setDone(
              t({
                bn: `${pages.length} পাতার PDF তৈরি হয়েছে — ${layered.wordsAdded}টি শব্দ খোঁজা যাবে${layered.wordsSkipped > 0 ? `, ${layered.wordsSkipped}টি শব্দ বাদ গেছে (বাংলা)` : ''}।`,
                en: `Your ${pages.length}-page PDF is ready — ${layered.wordsAdded} words are searchable${layered.wordsSkipped > 0 ? `, ${layered.wordsSkipped} words skipped (Bangla)` : ''}.`,
              }),
            );
            return;
          } finally {
            await recognizer.close();
          }
        } catch {
          setProgress('');
          setResultBlob(blob);
          setPdfPageCount(await getPdfPageCount(blob));
          setDone(
            t({
              bn: `${pages.length} পাতার PDF তৈরি হয়েছে — লেখার স্তর যোগ করা যায়নি, তাই সাধারণ PDF দেওয়া হলো।`,
              en: `Your ${pages.length}-page PDF is ready — the text layer could not be added, so here is the plain PDF.`,
            }),
          );
          return;
        }
      }
      setResultBlob(blob);
      setPdfPageCount(await getPdfPageCount(blob));
      setDone(
        t({
          bn: `${pages.length} পাতার PDF তৈরি হয়েছে — বিনামূল্যে ডাউনলোড করুন।`,
          en: `Your ${pages.length}-page PDF is ready — download it free.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'PDF বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the PDF — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** v0.2.8 (audit Phase 1 / S1): save one page as JPG/PNG — the
   *  finished pixels, exactly what the PDF would contain. downloadBlob
   *  already routes through the native share sheet inside the app. */
  async function exportPageAsImage(index: number, format: ScanImageFormat): Promise<void> {
    const page = pages[index];
    if (!page || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      setProgress(
        t({
          bn: `পাতা ${index + 1} ছবি হচ্ছে…`,
          en: `Making image for page ${index + 1}…`,
        }),
      );
      const blob = await pageImageBlob(page.dataUrl, page.edit, format, watermarkText);
      const name = scanImageFileName('scan', index + 1, format);
      setProgress('');
      downloadBlob(name, blob);
      recordAppScan(name, blob.size);
      void saveLibraryFile(name, blob, 'image').catch(() => undefined);
      setDone(
        t({
          bn: `পাতা ${index + 1} ${format.toUpperCase()} হিসেবে সংরক্ষিত হয়েছে।`,
          en: `Page ${index + 1} saved as ${format.toUpperCase()}.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the image — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** v0.2.8: all pages as JPG/PNG, one file per page inside a ZIP. */
  async function exportAllAsImages(format: ScanImageFormat): Promise<void> {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const blob = await exportScanPagesZip(pages, format, 'scan', (doneCount, total) =>
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${doneCount} / ${total}`,
            en: `Preparing pages… ${doneCount} / ${total}`,
          }),
        ),
        watermarkText,
      );
      const name = scanImagesZipName('scan', format);
      setProgress('');
      downloadBlob(name, blob);
      recordAppScan(name, blob.size);
      void saveLibraryFile(name, blob, 'image').catch(() => undefined);
      setDone(
        t({
          bn: `${pages.length} পাতার ছবি ZIP-এ সংরক্ষিত হয়েছে।`,
          en: `${pages.length} ${pages.length === 1 ? 'page' : 'pages'} saved as images in a ZIP.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the images — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** Audit S13: all pages combined into one collage image. */
  async function exportCollage(format: ScanImageFormat): Promise<void> {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const blob = await exportScanCollage(pages, format, watermarkText, (doneCount, total) =>
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${doneCount} / ${total}`,
            en: `Preparing pages… ${doneCount} / ${total}`,
          }),
        ),
      );
      const name = `scan-collage.${format}`;
      setProgress('');
      downloadBlob(name, blob);
      recordAppScan(name, blob.size);
      void saveLibraryFile(name, blob, 'image').catch(() => undefined);
      setDone(
        t({
          bn: `${pages.length} পাতা এক ছবিতে সংরক্ষিত হয়েছে।`,
          en: `${pages.length} ${pages.length === 1 ? 'page' : 'pages'} saved as one collage image.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the image — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** Held bundle (11 Dec 2026): explicit "Save to library" for one
   *  page image — the same finished pixels the JPG/PNG export
   *  writes, saved with { explicit: true } so it bypasses the
   *  /app-path guard exactly like the PDF button. The automatic
   *  save in exportPageAsImage is UNCHANGED (website exports still
   *  do not auto-save); only this tap saves. */
  async function savePageImageToLibrary(index: number, format: ScanImageFormat): Promise<void> {
    const page = pages[index];
    if (!page || busy) return;
    setBusy(true);
    setError(null);
    try {
      setProgress(
        t({
          bn: `পাতা ${index + 1} ছবি হচ্ছে…`,
          en: `Making image for page ${index + 1}…`,
        }),
      );
      const blob = await pageImageBlob(page.dataUrl, page.edit, format, watermarkText);
      const name = scanImageFileName('scan', index + 1, format);
      setProgress('');
      const id = await saveLibraryFile(name, blob, 'image', { explicit: true });
      if (id) {
        setLibraryNote(t({ bn: 'লাইব্রেরিতে সংরক্ষিত হয়েছে।', en: 'Saved to the library.' }));
        setLibraryTick((v) => v + 1);
      } else {
        setLibraryNote(t({ bn: 'লাইব্রেরিতে সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not save to the library — try again.' }));
      }
    } catch {
      setProgress('');
      setError(t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the image — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** Held bundle (11 Dec 2026): explicit "Save to library" for the
   *  all-pages image ZIP — same file exportAllAsImages downloads,
   *  saved with { explicit: true }. The library accepts ZIPs
   *  (ScannedDocument source 'image'). */
  async function saveAllImagesToLibrary(format: ScanImageFormat): Promise<void> {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await exportScanPagesZip(pages, format, 'scan', (doneCount, total) =>
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${doneCount} / ${total}`,
            en: `Preparing pages… ${doneCount} / ${total}`,
          }),
        ),
        watermarkText,
      );
      const name = scanImagesZipName('scan', format);
      setProgress('');
      const id = await saveLibraryFile(name, blob, 'image', { explicit: true });
      if (id) {
        setLibraryNote(t({ bn: 'লাইব্রেরিতে সংরক্ষিত হয়েছে।', en: 'Saved to the library.' }));
        setLibraryTick((v) => v + 1);
      } else {
        setLibraryNote(t({ bn: 'লাইব্রেরিতে সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not save to the library — try again.' }));
      }
    } catch {
      setProgress('');
      setError(t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the images — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** v0.2.8 (Phase 3): import an existing PDF — its pages become scanner pages. */
  async function handlePdfImport(list: FileList | File[] | null): Promise<void> {
    if (!list || list.length === 0 || importBusy) return;
    setImportBusy(true);
    setError(null);
    try {
      for (const file of Array.from(list)) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          setError(t({ bn: 'একটি PDF ফাইল বাছুন।', en: 'Choose a PDF file.' }));
          continue;
        }
        setProgress(t({ bn: `${file.name} পড়া হচ্ছে…`, en: `Reading ${file.name}…` }));
        const imported = await importPdfAsPages(file, {
          onProgress: (doneCount, total) =>
            setProgress(
              t({
                bn: `পাতা তৈরি হচ্ছে… ${doneCount} / ${total}`,
                en: `Preparing pages… ${doneCount} / ${total}`,
              }),
            ),
        });
        const added: ScanPage[] = imported.map((p, i) => {
          pageSeq += 1;
          return {
            id: `pdf-${pageSeq}`,
            dataUrl: p.dataUrl,
            width: p.width,
            height: p.height,
            name: `${file.name} · ${t({ bn: `পাতা ${i + 1}`, en: `page ${i + 1}` })}`,
            edit: freshEdit(presetRef.current),
          };
        });
        pagesCountRef.current += added.length;
        setPages((prev) => [...prev, ...added]);
        setCaptureToast({
          key: pageSeq,
          message:
            added.length === 1
              ? t({ bn: `PDF থেকে 1 পাতা যোগ হয়েছে`, en: `1 page added from the PDF` })
              : t({ bn: `PDF থেকে ${added.length} পাতা যোগ হয়েছে`, en: `${added.length} pages added from the PDF` }),
        });
        clearResult();
      }
    } catch {
      setError(t({ bn: 'PDF পড়া যায়নি — ফাইলটি পাসওয়ার্ড-সুরক্ষিত বা নষ্ট হতে পারে।', en: 'Could not read this PDF — it may be password-protected or corrupt.' }));
    } finally {
      setProgress('');
      setImportBusy(false);
    }
  }

  /** v0.2.8 (Phase 2): extract the text of one page. Tesseract's
   *  language data downloads on first use (needs internet, cached
   *  after) — never on tool load. */
  async function extractPageText(index: number): Promise<void> {
    const page = pages[index];
    if (!page || ocrBusyId) return;
    setOcrBusyId(page.id);
    setOcrError(null);
    try {
      const text = await ocrScanPage(page.dataUrl, page.edit, ocrLang);
      setEdit(index, { ocrText: text, ocrLang });
    } catch {
      setOcrError(
        t({
          bn: 'লেখা বের করা যায়নি — প্রথমবার ভাষার ডেটা নামতে ইন্টারনেট লাগে। আবার চেষ্টা করুন।',
          en: 'Could not extract the text — the first use downloads language data and needs internet. Try again.',
        }),
      );
    } finally {
      setOcrBusyId(null);
    }
  }

  /** v0.2.8 (Phase 2): extract text from every page that has none yet, sharing one worker. */
  async function extractAllText(): Promise<void> {
    if (pages.length === 0 || ocrBusyId) return;
    setOcrBusyId('all');
    setOcrError(null);
    let recognizer: Awaited<ReturnType<typeof createDefaultRecognizer>> | null = null;
    try {
      for (let i = 0; i < pages.length; i += 1) {
        if (pages[i].edit.ocrText !== null) continue;
        if (!recognizer) recognizer = await createDefaultRecognizer(ocrLang);
        setProgress(
          t({
            bn: `লেখা বের হচ্ছে… ${i + 1} / ${pages.length}`,
            en: `Extracting text… ${i + 1} / ${pages.length}`,
          }),
        );
        const text = await ocrScanPage(pages[i].dataUrl, pages[i].edit, ocrLang, {
          recognize: recognizer.recognize,
        });
        setEdit(i, { ocrText: text, ocrLang });
      }
    } catch {
      setOcrError(
        t({
          bn: 'লেখা বের করা যায়নি — প্রথমবার ভাষার ডেটা নামতে ইন্টারনেট লাগে। আবার চেষ্টা করুন।',
          en: 'Could not extract the text — the first use downloads language data and needs internet. Try again.',
        }),
      );
    } finally {
      setProgress('');
      setOcrBusyId(null);
      await recognizer?.close().catch(() => undefined);
    }
  }

  async function copyText(text: string, id: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      setOcrError(t({ bn: 'কপি হয়নি — লেখাটি সিলেক্ট করে কপি করুন।', en: 'Could not copy — select the text and copy it.' }));
    }
  }

  /** v0.2.8 (Phase 3): TXT from the OCR text — pages without text
   *  are OCR'd first (one shared worker), then all pages join. */
  async function exportTxt(): Promise<void> {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    let recognizer: Awaited<ReturnType<typeof createDefaultRecognizer>> | null = null;
    try {
      const texts: { page: number; text: string }[] = [];
      for (let i = 0; i < pages.length; i += 1) {
        let text = pages[i].edit.ocrText;
        if (text === null) {
          if (!recognizer) recognizer = await createDefaultRecognizer(ocrLang);
          setProgress(
            t({
              bn: `লেখা বের হচ্ছে… ${i + 1} / ${pages.length}`,
              en: `Extracting text… ${i + 1} / ${pages.length}`,
            }),
          );
          text = await ocrScanPage(pages[i].dataUrl, pages[i].edit, ocrLang, {
            recognize: recognizer.recognize,
          });
          setEdit(i, { ocrText: text, ocrLang });
        }
        texts.push({ page: i + 1, text });
      }
      const blob = new Blob([buildScanOcrText(texts)], { type: 'text/plain;charset=utf-8' });
      const name = scanOcrTextFileName('scan');
      setProgress('');
      downloadBlob(name, blob);
      recordAppScan(name, blob.size);
      void saveLibraryFile(name, blob, 'scan').catch(() => undefined);
      setDone(
        t({
          bn: `${pages.length} পাতার লেখা TXT হিসেবে সংরক্ষিত হয়েছে।`,
          en: `Text from ${pages.length} ${pages.length === 1 ? 'page' : 'pages'} saved as TXT.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'TXT বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the TXT — please try again.' }));
    } finally {
      setBusy(false);
      await recognizer?.close().catch(() => undefined);
    }
  }

  /** v0.2.8 (Phase 3): DOCX — scanned pages as images + OCR text
   *  underneath, honestly labelled (not a retyped document). */
  async function exportDocx(): Promise<void> {
    if (pages.length === 0 || busy) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const inputs: { image: Blob; width: number; height: number; ocrText?: string }[] = [];
      for (let i = 0; i < pages.length; i += 1) {
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${i + 1} / ${pages.length}`,
            en: `Preparing pages… ${i + 1} / ${pages.length}`,
          }),
        );
        const { canvas, width, height } = await renderScanPageCanvas(pages[i].dataUrl, pages[i].edit);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
        if (!blob) throw new Error('Could not render the page as an image');
        inputs.push({ image: blob, width, height, ocrText: pages[i].edit.ocrText ?? undefined });
      }
      const blob = await buildScanDocx(inputs);
      const name = scanDocxFileName('scan');
      setProgress('');
      downloadBlob(name, blob);
      recordAppScan(name, blob.size);
      void saveLibraryFile(name, blob, 'scan').catch(() => undefined);
      setDone(
        t({
          bn: `${pages.length} পাতার Word ফাইল তৈরি হয়েছে — ছবি + OCR লেখা (আবার টাইপ করা ডকুমেন্ট নয়)।`,
          en: `${pages.length}-page Word file ready — images + OCR text (not a retyped document).`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'Word ফাইল বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the Word file — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  /** v0.2.8 (Phase 3): one PDF operation on the built PDF — the
   *  result replaces the download, so ops chain (number, then
   *  compress, then protect). */
  async function applyPdfOp(
    run: (blob: Blob) => Promise<{ blob: Blob; noteBn: string; noteEn: string }>,
  ): Promise<void> {
    if (!resultBlob || pdfOpsBusy) return;
    setPdfOpsBusy(true);
    setError(null);
    try {
      const { blob, noteBn, noteEn } = await run(resultBlob);
      setResultBlob(blob);
      try {
        setPdfPageCount(await getPdfPageCount(blob));
      } catch {
        // An encrypted result (protect) cannot be re-read for a page
        // count — pdf-lib cannot open encrypted PDFs. The op did not
        // change the page count, so keep the previous one and still
        // report success.
      }
      setDone(t({ bn: noteBn, en: noteEn }));
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t({ bn: 'PDF-এ পরিবর্তন করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not change the PDF — please try again.' }),
      );
    } finally {
      setPdfOpsBusy(false);
    }
  }

  async function mergeWithPdf(file: File): Promise<void> {
    await applyPdfOp(async (blob) => {
      const res = await mergePdfs([
        { blob, name: 'scan.pdf' },
        { blob: file, name: file.name },
      ]);
      return {
        blob: res.blob,
        noteBn: `আরেকটি PDF মার্জ হয়েছে — মোট ${res.totalPages} পাতা।`,
        noteEn: `Merged with another PDF — ${res.totalPages} pages total.`,
      };
    });
  }

  async function splitResult(): Promise<void> {
    if (!pdfPageCount) return;
    await applyPdfOp(async (blob) => {
      const keep = parsePageSelection(splitInput, pdfPageCount);
      const out = await splitPdf(blob, keep);
      return {
        blob: out,
        noteBn: `${keep.length}টি পাতা রাখা হয়েছে (${keep.join(', ')})।`,
        noteEn: `Kept ${keep.length} ${keep.length === 1 ? 'page' : 'pages'} (${keep.join(', ')}).`,
      };
    });
  }

  async function addPageNumbers(): Promise<void> {
    await applyPdfOp(async (blob) => {
      const out = await stampPdfPageNumbers(blob, { format: 'page-n-of-p', position: 'bottom-center' });
      return {
        blob: out,
        noteBn: 'সব পাতায় পাতা নম্বর বসানো হয়েছে।',
        noteEn: 'Page numbers added to every page.',
      };
    });
  }

  async function compressResult(): Promise<void> {
    await applyPdfOp(async (blob) => {
      const res = await compressPdf(blob, { level: 'balanced' });
      return {
        blob: res.blob,
        noteBn: res.savedPercent > 0 ? `PDF ছোট হয়েছে — ${res.savedPercent}% কমেছে।` : 'এই PDF আর ছোট করা যায়নি — আসল ফাইলটিই আছে।',
        noteEn: res.savedPercent > 0 ? `PDF compressed — ${res.savedPercent}% smaller.` : 'This PDF could not be made smaller — the original file is kept.',
      };
    });
  }

  async function protectResult(): Promise<void> {
    if (protectPw.length < 4) {
      setError(t({ bn: 'পাসওয়ার্ড অন্তত ৪ অক্ষরের হতে হবে।', en: 'The password must be at least 4 characters.' }));
      return;
    }
    if (protectPw !== protectConfirm) {
      setError(t({ bn: 'দুইবারের পাসওয়ার্ড মিলছে না।', en: 'The two passwords do not match.' }));
      return;
    }
    await applyPdfOp(async (blob) => {
      const out = await protectPdf(blob, protectPw);
      return {
        blob: out,
        noteBn: 'PDF পাসওয়ার্ড দিয়ে সুরক্ষিত হয়েছে — পাসওয়ার্ড এই ডিভাইস ছাড়েনি।',
        noteEn: 'PDF protected with a password — the password never left this device.',
      };
    });
  }

  /** v0.2.8 (Phase 3): explicit "Save to library" for the built PDF
   *  (the only web-tool write into the library — deliberate, never
   *  automatic). */
  async function saveResultToLibrary(): Promise<void> {
    if (!resultBlob) return;
    const id = await saveLibraryFile(libraryTitle, resultBlob, 'scan', { explicit: true });
    if (id) {
      setLibraryNote(t({ bn: `লাইব্রেরিতে সংরক্ষিত হয়েছে।`, en: `Saved to the library.` }));
      setLibraryTick((v) => v + 1);
    } else {
      setLibraryNote(t({ bn: 'লাইব্রেরিতে সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not save to the library — try again.' }));
    }
  }

  /** v0.2.8 (Phase 3): a library PDF back into the scanner as pages. */
  async function importLibraryPdf(blob: Blob, name: string): Promise<void> {
    const file = new File([blob], name, { type: 'application/pdf' });
    await handlePdfImport([file]);
  }

  const editingPage = editingId ? pages.find((p) => p.id === editingId) ?? null : null;

  const pagesList = pages.length > 0 ? (
          <div style={{ marginTop: 14 }}>
            <p style={noteStyle}>{t({ bn: 'প্রতিটি ছবি PDF-এর এক পাতা হবে। ঘোরান, ফিল্টার দিন, সম্পাদনা দিয়ে ক্রপ বা মুছে ফেলুন, তীর চিহ্ন দিয়ে ক্রম বদলান।', en: 'Each photo becomes one PDF page. Rotate it, pick a filter, use Edit to crop or erase, and use the arrows to change the order.' })}</p>
            <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
              {pages.map((page, i) => {
                const thumbFilter = [
                  page.edit.filter === 'grayscale' || page.edit.filter === 'bw' ? 'grayscale(1)' : '',
                  page.edit.filter === 'magic' ? 'saturate(1.5)' : '',
                  page.edit.filter === 'auto' ? 'contrast(1.15)' : '',
                  page.edit.filter === 'eco' ? 'brightness(1.1) contrast(0.95)' : '',
                  `brightness(${(100 + page.edit.brightness) / 100})`,
                  `contrast(${(100 + page.edit.contrast) / 100})`,
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <li key={page.id} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', background: 'var(--surface)', flexWrap: 'wrap' }}>
                    <img
                      src={page.dataUrl}
                      alt={page.name}
                      style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, transform: page.edit.rotation !== 0 ? `rotate(${page.edit.rotation}deg)` : undefined, filter: thumbFilter || undefined }}
                    />
                    <span style={{ fontSize: 14, flex: 1, minWidth: 120, wordBreak: 'break-word' }}>
                      {t({ bn: `পাতা ${i + 1}`, en: `Page ${i + 1}` })} · {page.name} · {page.width}×{page.height}
                      {page.edit.rotation !== 0 ? ` · ${page.edit.rotation}°` : ''}
                      {page.edit.quad ? ` · ${t({ bn: 'স্মার্ট ক্রপ', en: 'Smart crop' })}` : ''}
                      {page.edit.annotations.length > 0 ? ` · ${page.edit.annotations.length} ${t({ bn: 'অ্যানোটেশন', en: 'annotations' })}` : ''}
                      {page.edit.ocrText !== null ? ` · ${t({ bn: 'লেখা বের হয়েছে', en: 'Text extracted' })}` : ''}
                    </span>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                      {t({ bn: 'ফিল্টার', en: 'Filter' })}
                      <select
                        style={{ ...inputStyle, width: 'auto', minHeight: 36, fontSize: 13 }}
                        value={page.edit.filter}
                        onChange={(e) => setEdit(i, { filter: e.target.value as ScanFilter })}
                        aria-label={t({ bn: 'ফিল্টার', en: 'Filter' })}
                      >
                        <option value="original">{t({ bn: 'আসল', en: 'Original' })}</option>
                        <option value="auto">{t({ bn: 'অটো এনহ্যান্স', en: 'Auto Enhance' })}</option>
                        <option value="magic">{t({ bn: 'ম্যাজিক কালার', en: 'Magic Color' })}</option>
                        <option value="bw">{t({ bn: 'সাদা-কালো', en: 'Black & White' })}</option>
                        <option value="grayscale">{t({ bn: 'ধূসর', en: 'Grayscale' })}</option>
                        <option value="eco">{t({ bn: 'ইকো প্রিন্ট', en: 'Eco Print' })}</option>
                      </select>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                      {t({ bn: 'উজ্জ্বলতা', en: 'Brightness' })} {page.edit.brightness}
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        value={page.edit.brightness}
                        onChange={(e) => setEdit(i, { brightness: Number(e.target.value) })}
                        aria-label={t({ bn: 'উজ্জ্বলতা', en: 'Brightness' })}
                        style={{ width: 80, accentColor: 'var(--tool-primary, #0a3d2c)' }}
                      />
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                      {t({ bn: 'কনট্রাস্ট', en: 'Contrast' })} {page.edit.contrast}
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        value={page.edit.contrast}
                        onChange={(e) => setEdit(i, { contrast: Number(e.target.value) })}
                        aria-label={t({ bn: 'কনট্রাস্ট', en: 'Contrast' })}
                        style={{ width: 80, accentColor: 'var(--tool-primary, #0a3d2c)' }}
                      />
                    </label>
                    <button type="button" onClick={() => rotatePage(i)} aria-label={t({ bn: '৯০° ঘোরান', en: 'Rotate 90°' })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      {t({ bn: '⟳ ৯০° ঘোরান', en: '⟳ Rotate 90°' })}
                    </button>
                    <button type="button" onClick={() => setEditingId(page.id)} aria-label={t({ bn: 'পাতা সম্পাদনা করুন', en: 'Edit page' })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      {t({ bn: 'সম্পাদনা', en: 'Edit' })}
                    </button>
                    <button type="button" onClick={() => void extractPageText(i)} disabled={ocrBusyId !== null} aria-label={t({ bn: `পাতা ${i + 1} থেকে লেখা বের করুন`, en: `Extract text from page ${i + 1}` })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      {ocrBusyId === page.id
                        ? t({ bn: 'লেখা বের হচ্ছে…', en: 'Extracting…' })
                        : t({ bn: 'লেখা বের করুন', en: 'Extract text' })}
                    </button>
                    <button type="button" onClick={() => void exportPageAsImage(i, 'jpg')} disabled={busy} aria-label={t({ bn: `পাতা ${i + 1} JPG হিসেবে সংরক্ষণ করুন`, en: `Save page ${i + 1} as JPG` })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      JPG
                    </button>
                    <button type="button" onClick={() => void exportPageAsImage(i, 'png')} disabled={busy} aria-label={t({ bn: `পাতা ${i + 1} PNG হিসেবে সংরক্ষণ করুন`, en: `Save page ${i + 1} as PNG` })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      PNG
                    </button>
                    <button type="button" onClick={() => void savePageImageToLibrary(i, 'jpg')} disabled={busy} aria-label={t({ bn: `পাতা ${i + 1} JPG হিসেবে লাইব্রেরিতে সংরক্ষণ করুন`, en: `Save page ${i + 1} as JPG to the library` })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      {t({ bn: 'JPG লাইব্রেরিতে', en: 'JPG to library' })}
                    </button>
                    <button type="button" onClick={() => void savePageImageToLibrary(i, 'png')} disabled={busy} aria-label={t({ bn: `পাতা ${i + 1} PNG হিসেবে লাইব্রেরিতে সংরক্ষণ করুন`, en: `Save page ${i + 1} as PNG to the library` })} style={{ ...smallButtonStyle, minHeight: 36 }}>
                      {t({ bn: 'PNG লাইব্রেরিতে', en: 'PNG to library' })}
                    </button>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t({ bn: 'ওপরে নিন', en: 'Move up' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>↑</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === pages.length - 1} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>↓</button>
                    <button type="button" onClick={() => removePage(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>✕</button>
                  </li>
                );
              })}
            </ol>
            {editingPage ? (
              <ScanPageEditor
                page={editingPage}
                initialCropAspect={scanPresetById(preset).aspect ?? initialCropAspect}
                onDone={(patch) => {
                  const idx = pages.findIndex((p) => p.id === editingPage.id);
                  if (idx >= 0) setEdit(idx, patch);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
                onDelete={() => {
                  const idx = pages.findIndex((p) => p.id === editingPage.id);
                  if (idx >= 0) removePage(idx);
                }}
              />
            ) : null}
            {ocrError ? <p style={errorStyle} role="alert">{ocrError}</p> : null}
            {pages.some((p) => p.edit.ocrText !== null) ? (
              <div style={{ marginTop: 12 }}>
                <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'বের করা লেখা', en: 'Extracted text' })}</p>
                {pages.map((page, i) =>
                  page.edit.ocrText !== null ? (
                    <div key={page.id} style={{ marginTop: 8, padding: '12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>
                      <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700 }}>
                        {t({ bn: `পাতা ${i + 1}`, en: `Page ${i + 1}` })}
                        {page.edit.ocrLang ? ` · ${SCAN_OCR_LANGUAGES[page.edit.ocrLang]?.en ?? page.edit.ocrLang}` : ''}
                      </p>
                      <textarea
                        readOnly
                        value={page.edit.ocrText}
                        rows={4}
                        aria-label={t({ bn: `পাতা ${i + 1} এর লেখা`, en: `Text from page ${i + 1}` })}
                        style={{ ...inputStyle, width: '100%', minHeight: 90, padding: '10px 12px', resize: 'vertical' }}
                      />
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <button type="button" style={smallButtonStyle} onClick={() => void copyText(page.edit.ocrText ?? '', `page-${page.id}`)}>
                          {copiedId === `page-${page.id}` ? t({ bn: 'কপি হয়েছে ✓', en: 'Copied ✓' }) : t({ bn: 'কপি করুন', en: 'Copy' })}
                        </button>
                        <button
                          type="button"
                          style={smallButtonStyle}
                          onClick={() => {
                            const blob = new Blob([buildScanOcrText([{ page: i + 1, text: page.edit.ocrText ?? '' }])], { type: 'text/plain;charset=utf-8' });
                            downloadBlob(scanOcrTextFileName(`scan-page-${i + 1}`), blob);
                          }}
                        >
                          {t({ bn: 'TXT হিসেবে সংরক্ষণ করুন', en: 'Save as TXT' })}
                        </button>
                      </div>
                    </div>
                  ) : null,
                )}
              </div>
            ) : null}
            {libraryNote ? <p style={noteStyle} role="status">{libraryNote}</p> : null}
          </div>
  ) : null;

  // v0.2.4 — capture screen (camera + filmstrip + Done) vs review
  // screen (pages list + editor/export in the camera's place).
  // v0.2.4 — capture screen (camera + filmstrip + Done).
  // v0.2.6: hideCamera (scanner page) shows NO viewfinder — only the
  // entry panel (native scanner). The camera lives on its own route;
  // this instance never starts the web camera. Held bundle (11 Dec
  // 2026): the "Open camera" link is gone — AppScannerPage navigates
  // straight to the camera page, so the panel holds only the native
  // scanner button.
  const captureBlock = (
          <div>
            {hideCamera ? (
              <div style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '18px 16px', background: 'var(--surface)' }}>
                <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800 }}>
                  {t({ bn: 'পাতা স্ক্যান করুন', en: 'Scan a page' })}
                </p>
                <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.6, color: 'var(--muted, #64748b)' }}>
                  {t({ bn: 'ক্যামেরা নিজের পাতায় খুলবে — ফোনের ক্যামেরা অ্যাপের মতো। একের পর এক পাতা স্ক্যান করুন, তারপর এখানে ফিরে PDF বানান।', en: 'The camera opens on its own screen — like your phone’s camera app. Scan page after page, then come back here to make the PDF.' })}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {isNativeApp() ? (
                    <button type="button" style={{ ...doneButtonStyle, minHeight: 48, textAlign: 'center' }} onClick={() => void scanWithNativeCamera()} disabled={nativeBusy}>
                      {nativeBusy
                        ? t({ bn: 'স্ক্যানার খুলছে…', en: 'Opening scanner…' })
                        : t({ bn: 'নেটিভ স্ক্যানার দিয়ে স্ক্যান করুন', en: 'Scan with native scanner' })}
                    </button>
                  ) : null}
                </div>
                {captureToast ? (
                  <div key={`toast-${captureToast.key}`} className="ev-scan-toast" role="status" style={{ position: 'static', marginTop: 12 }}>
                    {captureToast.message}
                  </div>
                ) : null}
              </div>
            ) : (
            <div style={{ position: 'relative', border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden', background: '#000000' }}>
              {cameraOn ? (
                <>
                  <video ref={videoRef} autoPlay playsInline muted style={{ display: 'block', width: '100%', maxHeight: cameraOnly ? 560 : compact ? 300 : 360, objectFit: 'contain' }} />
                  <canvas ref={overlayRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
                </>
              ) : (
                <div style={{ padding: '30px 18px', textAlign: 'center', color: '#ffffff', fontSize: 15, lineHeight: 1.7 }}>
                  {t({ bn: 'ক্যামেরা বন্ধ আছে — শুরু করলে এখানে পাতা দেখা যাবে।', en: 'Camera is off — start it to see your page here.' })}
                </div>
              )}
              {flashKey > 0 ? <div key={`flash-${flashKey}`} className="ev-scan-flash" aria-hidden="true" /> : null}
              {captureToast ? (
                <div key={`toast-${captureToast.key}`} className="ev-scan-toast" role="status">
                  {captureToast.message}
                </div>
              ) : null}
            </div>
            )}
            {hideCamera ? null : (
            <ButtonRow>
              {cameraOn ? (
                <>
                  <button type="button" style={smallButtonStyle} onClick={() => capturePage()}>
                    {t({ bn: 'পাতা ক্যাপচার করুন', en: 'Capture page' })}
                  </button>
                  <button type="button" style={smallButtonStyle} onClick={stopCamera}>
                    {t({ bn: 'ক্যামেরা বন্ধ করুন', en: 'Stop camera' })}
                  </button>
                </>
              ) : (
                <>
                  {isNativeApp() ? (
                    <button type="button" style={smallButtonStyle} onClick={() => void scanWithNativeCamera()} disabled={nativeBusy}>
                      {nativeBusy
                        ? t({ bn: 'স্ক্যানার খুলছে…', en: 'Opening scanner…' })
                        : t({ bn: 'নেটিভ স্ক্যানার দিয়ে স্ক্যান করুন', en: 'Scan with native scanner' })}
                    </button>
                  ) : null}
                  <button type="button" style={smallButtonStyle} onClick={() => void startCamera()}>
                    {t({ bn: 'ক্যামেরা শুরু করুন', en: 'Start camera' })}
                  </button>
                </>
              )}
            </ButtonRow>
            )}
            {cameraError ? <p style={errorStyle} role="alert">{cameraError}</p> : null}
            {cameraOn ? (
              <p style={noteStyle}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={autoCapture} onChange={(e) => toggleAutoCapture(e.target.checked)} style={{ accentColor: 'var(--tool-primary, #0a3d2c)' }} />
                  {t({ bn: 'অটো ক্যাপচার — কিনারা স্থির হলে নিজে থেকে তুলবে', en: 'Auto capture — snaps when the edges hold still' })}
                </label>
                {quadDetected ? <span> · {t({ bn: 'কিনারা পাওয়া গেছে', en: 'Edges found' })}</span> : null}
              </p>
            ) : null}
            {pages.length > 0 ? (
              <div style={{ marginTop: 12 }} aria-label={t({ bn: 'তোলা পাতা', en: 'Captured pages' })}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
                    {t({ bn: `${pages.length} পাতা · একটি PDF`, en: `${pages.length} ${pages.length === 1 ? 'page' : 'pages'} · one PDF` })}
                  </p>
                  {/* v0.2.6: on the dedicated camera route, Done returns to
                      the scanner page (pages travel via the shared
                      session) instead of opening review here — the
                      review/export step lives on the scanner page. */}
                  <button type="button" style={doneButtonStyle} onClick={cameraOnly && onDoneCapture ? onDoneCapture : enterReview}>
                    {t({ bn: `সম্পন্ন (${pages.length} পাতা)`, en: `Done (${pages.length} ${pages.length === 1 ? 'page' : 'pages'})` })}
                  </button>
                </div>
                <div className="ev-scan-strip" role="list" aria-label={t({ bn: 'তোলা পাতার থাম্বনেইল', en: 'Captured page thumbnails' })}>
                  {pages.map((page, i) => (
                    // v0.2.5: every photo has a × delete button on its
                    // corner (owner 10 Dec 13:36). The thumbnail opens
                    // the page for review/edit; the × removes it at
                    // once — two separate buttons, never nested.
                    <span key={page.id} className="ev-scan-thumb" role="listitem">
                      <button
                        type="button"
                        className="ev-scan-thumb-open"
                        onClick={() => openPageForEdit(i)}
                        aria-label={t({ bn: `পাতা ${i + 1} দেখুন ও সম্পাদনা করুন`, en: `Review and edit page ${i + 1}` })}
                      >
                        <img src={page.dataUrl} alt="" style={{ display: 'block', width: 64, height: 64, objectFit: 'cover' }} />
                        <span className="ev-scan-thumb-num" aria-hidden="true">
                          {i + 1}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="ev-scan-thumb-del"
                        onClick={() => removePage(i)}
                        aria-label={t({ bn: `পাতা ${i + 1} মুছুন`, en: `Delete page ${i + 1}` })}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <p style={noteStyle}>{t({ bn: 'থাম্বনেইলে চাপ দিলে সেই পাতা দেখা ও সম্পাদনা করা যাবে।', en: 'Tap a thumbnail to review or edit that page.' })}</p>
              </div>
            ) : null}
            <div style={{ marginTop: 14 }}>
              <PdfBatchDropZone
                inputId="scan-pdf-files"
                labelBn="অথবা পাতার ছবি এখানে ছাড়ুন"
                labelEn="Or drop photos of your pages here"
                hintBn="JPG / PNG / WebP / HEIC — একাধিক ছবি বাছা যায়। ক্যামেরা না থাকলেও ছবি দিয়ে PDF বানানো যায়।"
                hintEn="JPG / PNG / WebP / HEIC — you can pick several. Photos work even without a camera."
                accept="image/*,.heic,.heif"
                multiple
                onFiles={(files) => void handleFiles(files)}
              />
            </div>
            <div style={{ marginTop: 12 }}>
              <label style={{ ...smallButtonStyle, display: 'inline-flex', alignItems: 'center', cursor: importBusy ? 'wait' : 'pointer' }}>
                {importBusy
                  ? t({ bn: 'PDF পড়া হচ্ছে…', en: 'Reading PDF…' })
                  : t({ bn: 'PDF ইমপোর্ট করুন', en: 'Import PDF' })}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  style={{ display: 'none' }}
                  disabled={importBusy}
                  onChange={(e) => {
                    void handlePdfImport(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
              <p style={noteStyle}>{t({ bn: 'একটি PDF-এর প্রতিটি পাতা স্ক্যানার পাতা হবে — ঘোরান, ক্রম বদলান, তারপর আবার এক্সপোর্ট করুন।', en: 'Every page of a PDF becomes a scanner page — rotate, reorder, then export again.' })}</p>
            </div>
          </div>
  );

  const reviewBlock = (
    <div ref={reviewRef}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" style={smallButtonStyle} onClick={exitReview}>
          {hideCamera
            ? t({ bn: '← স্ক্যানারে ফিরুন', en: '← Back to scanner' })
            : t({ bn: '← ক্যামেরায় ফিরুন', en: '← Back to camera' })}
        </button>
        <span style={{ fontSize: 14, fontWeight: 700 }}>
          {t({ bn: `${pages.length} পাতা · একটি PDF`, en: `${pages.length} ${pages.length === 1 ? 'page' : 'pages'} · one PDF` })}
        </span>
      </div>
      {pagesList ?? (
        <p style={noteStyle}>
          {t({ bn: 'এখনো কোনো পাতা নেই — ক্যামেরায় ফিরে ছবি তুলুন।', en: 'No pages yet — go back to the camera and take a photo.' })}
        </p>
      )}
    </div>
  );

  // v0.2.6: the dedicated camera route is capture-only — the
  // viewfinder + filmstrip + Done, no options column and no export
  // step (Done returns to the scanner page, where review/export
  // live). Review (via a thumbnail tap) still works here, with its
  // own pages list + editor.
  if (cameraOnly) {
    return (
      <section className="ev-card" style={{ marginTop: 12, padding: '12px' }}>
        <style>{SCAN_CAPTURE_CSS}</style>
        {reviewMode ? reviewBlock : captureBlock}
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {!reviewMode ? pagesList : null}
      </section>
    );
  }

  return (
    <section className="ev-card" style={compact ? { marginTop: 12, padding: '12px' } : { marginTop: 16, padding: '18px 16px' }}>
      <style>{SCAN_CAPTURE_CSS}</style>
      {compact ? null : <ToolHero titleBn="ডক স্ক্যানার" titleEn="Doc Scanner" descBn="ফোনের ক্যামেরা বা ওয়েবক্যাম দিয়ে পাতার পর পাতা ছবি তুলুন — ক্যামেরা কিনারা খুঁজে পাতা সোজা করে দেয়, অথবা ছবি ছেড়ে দিন — ঘোরান, কেটে নিন, মুছে ফেলুন, পরিষ্কার করে একটাই PDF বানান।" descEn="Turn your phone camera or webcam into a scanner: the camera finds the edges and straightens each page, or drop photos — rotate, crop, erase, clean up, save one PDF." />}
      <PdfBatchLayout
        hasFile={pages.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleBuild()}
        runDisabled={pages.length === 0}
        busy={busy}
        runLabelBn="PDF হিসেবে সংরক্ষণ করুন"
        runLabelEn="Save as PDF"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn={`সবচেয়ে লম্বা দিক সর্বোচ্চ ${SCAN_MAX_EDGE} পিক্সেল রাখা হয়। ক্যামেরা বন্ধ করলে বা পাতা ছাড়লে ক্যামেরা বন্ধ হয়ে যায়।`}
        noteEn={`Captures are capped at ${SCAN_MAX_EDGE} px on the longest edge. The camera switches off when you stop it or leave the page.`}
        dropZone={reviewMode ? reviewBlock : captureBlock}
        options={
          <div>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'স্ক্যানের ধরন (আকার অনুযায়ী)', en: 'Scan preset (by size)' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'স্ক্যানের ধরন', en: 'Scan preset' })}>
              {SCAN_PRESETS.map((pr) => (
                <label key={pr.id} style={optionRowStyle}>
                  <input
                    type="radio"
                    name="scan-preset"
                    value={pr.id}
                    checked={preset === pr.id}
                    onChange={() => {
                      setPreset(pr.id);
                      if (pages.length > 0) setAllEdit({ filter: pr.filter, shadowRemoval: pr.shadowRemoval });
                    }}
                    style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
                  />
                  <span>{t({ bn: pr.labelBn, en: pr.labelEn })}</span>
                </label>
              ))}
            </div>
            <p style={noteStyle}>{t({ bn: scanPresetById(preset).noteBn, en: scanPresetById(preset).noteEn })}</p>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'পাতার আকার', en: 'Page size' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার আকার', en: 'Page size' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => setPageSize('a4')} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => setPageSize('letter')} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>Letter</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="same" checked={pageSize === 'same'} onChange={() => setPageSize('same')} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>{t({ bn: 'ছবির আকারের মতো', en: 'Fit image' })}</span>
              </label>
            </div>
            <p style={optionGroupTitleStyle}>{t({ bn: 'ছবি বসানো', en: 'Fit' })}</p>
            <select id="scan-pdf-fit" style={inputStyle} value={fit} onChange={(e) => setFit(e.target.value as ImagePdfFit)} disabled={pageSize === 'same'}>
              <option value="fit">{t({ bn: 'ভেতরে ফিট করুন', en: 'Fit inside margins' })}</option>
              <option value="fill">{t({ bn: 'পাতা ভরে দিন', en: 'Fill the page' })}</option>
              <option value="original">{t({ bn: 'আসল আকারে', en: 'Original size' })}</option>
            </select>
            <p style={optionGroupTitleStyle}>{t({ bn: 'মার্জিন (মিমি)', en: 'Margin (mm)' })}</p>
            <input id="scan-pdf-margin" style={inputStyle} type="number" min="0" max="50" value={marginMm} onChange={(e) => setMarginMm(e.target.value)} disabled={pageSize === 'same'} />
            <p style={optionGroupTitleStyle}>{t({ bn: 'খোঁজা যায় এমন PDF', en: 'Searchable PDF' })}</p>
            <label style={optionRowStyle}>
              <input
                type="checkbox"
                checked={searchablePdf}
                onChange={(e) => setSearchablePdf(e.target.checked)}
                style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
              />
              <span>{t({ bn: 'PDF-এ লেখার স্তর যোগ করুন (OCR)', en: 'Make the PDF searchable (OCR text layer)' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'প্রতি পাতায় কয়েক সেকেন্ড লাগতে পারে। বাংলা শব্দ লেখার স্তরে আসে না — শুধু ইংরেজি লেখা খোঁজা যায়।',
                en: 'Takes a few seconds per page. Bangla words are not added to the text layer — only English text becomes searchable.',
              })}
            </p>
            <p style={optionGroupTitleStyle}>{t({ bn: 'সব পাতায় একসাথে', en: 'Apply to all pages' })}</p>
            <ButtonRow>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={() => setAllEdit({ filter: 'bw' })}>
                {t({ bn: 'সবগুলো সাদা-কালো', en: 'All B&W' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={() => setAllEdit({ filter: 'auto' })}>
                {t({ bn: 'সবগুলো অটো এনহ্যান্স', en: 'All Auto Enhance' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={rotateAll}>
                {t({ bn: 'সবগুলো ৯০° ঘোরান', en: 'Rotate all 90°' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={resetAll}>
                {t({ bn: 'রিসেট', en: 'Reset' })}
              </button>
            </ButtonRow>
            <p style={optionGroupTitleStyle}>{t({ bn: 'ছবি হিসেবে সংরক্ষণ করুন', en: 'Save as image' })}</p>
            <ButtonRow>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportAllAsImages('jpg')}>
                {t({ bn: 'সব পাতা JPG (.zip)', en: 'All pages as JPG (.zip)' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportAllAsImages('png')}>
                {t({ bn: 'সব পাতা PNG (.zip)', en: 'All pages as PNG (.zip)' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void saveAllImagesToLibrary('jpg')} aria-label={t({ bn: 'সব পাতা JPG ZIP হিসেবে লাইব্রেরিতে সংরক্ষণ করুন', en: 'Save all pages as a JPG ZIP to the library' })}>
                {t({ bn: 'JPG ZIP লাইব্রেরিতে', en: 'JPG ZIP to library' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void saveAllImagesToLibrary('png')} aria-label={t({ bn: 'সব পাতা PNG ZIP হিসেবে লাইব্রেরিতে সংরক্ষণ করুন', en: 'Save all pages as a PNG ZIP to the library' })}>
                {t({ bn: 'PNG ZIP লাইব্রেরিতে', en: 'PNG ZIP to library' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportCollage('jpg')}>
                {t({ bn: 'সব পাতা এক ছবিতে (JPG)', en: 'All pages in one image (JPG)' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportCollage('png')}>
                {t({ bn: 'সব পাতা এক ছবিতে (PNG)', en: 'All pages in one image (PNG)' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: 'প্রতিটি পাতা আলাদা ছবি হবে — ঘোরানো, ক্রপ, ফিল্টার সব প্রয়োগ করা থাকবে।', en: 'Each page becomes its own image — rotation, crop and filters all applied.' })}</p>
            <p style={optionGroupTitleStyle}>{t({ bn: 'জলছাপ (ঐচ্ছিক)', en: 'Watermark (optional)' })}</p>
            <input
              id="scan-watermark"
              style={inputStyle}
              type="text"
              maxLength={60}
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder={t({ bn: 'নিজের লেখা লিখুন — খালি রাখলে জলছাপ হবে না', en: 'Type your own text — leave empty for no watermark' })}
              aria-label={t({ bn: 'জলছাপের লেখা', en: 'Watermark text' })}
            />
            <p style={noteStyle}>{t({ bn: 'লিখলে ছবি রপ্তানিতে হালকা জলছাপ বসবে। PDF-এ বসবে না।', en: 'If filled, image exports carry a light watermark. PDFs are not watermarked.' })}</p>
            <p style={optionGroupTitleStyle}>{t({ bn: 'লেখা বের করুন (OCR)', en: 'Extract text (OCR)' })}</p>
            <select
              id="scan-ocr-lang"
              style={inputStyle}
              value={ocrLang}
              onChange={(e) => setOcrLang(e.target.value as ScanOcrLanguage)}
              aria-label={t({ bn: 'OCR ভাষা', en: 'OCR language' })}
            >
              {(Object.keys(SCAN_OCR_LANGUAGES) as ScanOcrLanguage[]).map((l) => (
                <option key={l} value={l}>{SCAN_OCR_LANGUAGES[l].en}</option>
              ))}
            </select>
            <ButtonRow>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || ocrBusyId !== null} onClick={() => void extractAllText()}>
                {ocrBusyId === 'all'
                  ? t({ bn: 'লেখা বের হচ্ছে…', en: 'Extracting…' })
                  : t({ bn: 'সব পাতার লেখা বের করুন', en: 'Extract text from all pages' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: 'পরিষ্কার ছাপা লেখা ভালো পড়ে; হাতের লেখা বা ঝাপসা ছবি ভালো পড়ে না। প্রথমবার ~১০–১৫ MB ভাষার ডেটা নামে, পরে ক্যাশে থাকে।', en: 'Clean printed text reads well; handwriting or blurry photos read poorly. First use downloads ~10–15 MB of language data, cached after.' })}</p>
            <p style={optionGroupTitleStyle}>{t({ bn: 'লেখা / Word হিসেবে সংরক্ষণ করুন', en: 'Save as text / Word' })}</p>
            <ButtonRow>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportTxt()}>
                {t({ bn: 'সব লেখা TXT (.txt)', en: 'All text as TXT (.txt)' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0 || busy} onClick={() => void exportDocx()}>
                {t({ bn: 'Word (.docx) — ছবি + OCR লেখা', en: 'Word (.docx) — images + OCR text' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: 'Word ফাইলে প্রতিটি পাতা ছবি হিসেবে থাকে, নিচে OCR লেখা — আবার টাইপ করা ডকুমেন্ট নয়।', en: 'In the Word file each page is an image with OCR text underneath — not a retyped document.' })}</p>
            <p style={noteStyle}>{t({ bn: 'বাঁকা পাতা: ক্যামেরা কিনারা খুঁজে পেলে স্মার্ট ক্রপ নিজে থেকে সোজা করে দেয়; না পেলে সম্পাদনায় "স্বয়ংক্রিয় ক্রপ" চাপুন বা হাতে ক্রপ করুন।', en: 'Tilted pages: when the camera finds the edges, smart crop straightens them automatically; otherwise press "Auto crop" in Edit or crop by hand.' })}</p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {!reviewMode ? pagesList : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {resultBlob ? (
              <div style={{ marginTop: 12 }}>
                <RewardedAdButton
                  lang={lang}
                  onFreeDownload={() => {
                    // v0.2.2: the app's Recent Activity lists real exports
                    // only — record this one (no-op outside /app*).
                    recordAppScan('scan.pdf', resultBlob.size);
                    // v0.2.7 (A2): save the PDF bytes into the on-device
                    // Document Library (My Files) — fire-and-forget, a
                    // failed save must never break the export.
                    void saveScannedDocument('scan.pdf', resultBlob).catch(() => undefined);
                    downloadBlob('scan.pdf', resultBlob);
                  }}
                />
                <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    style={{ ...inputStyle, flex: 1, minWidth: 160 }}
                    value={libraryTitle}
                    onChange={(e) => setLibraryTitle(e.target.value)}
                    aria-label={t({ bn: 'লাইব্রেরির নাম', en: 'Library name' })}
                  />
                  <button type="button" style={smallButtonStyle} onClick={() => void saveResultToLibrary()}>
                    {t({ bn: 'লাইব্রেরিতে সংরক্ষণ করুন', en: 'Save to library' })}
                  </button>
                </div>
                {libraryNote ? <p style={noteStyle} role="status">{libraryNote}</p> : null}
                <div style={{ marginTop: 14 }}>
                  <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'PDF টুলস', en: 'PDF tools' })}</p>
                  {pdfPageCount !== null ? <p style={noteStyle}>{t({ bn: `এই PDF-এ ${pdfPageCount} পাতা আছে।`, en: `This PDF has ${pdfPageCount} ${pdfPageCount === 1 ? 'page' : 'pages'}.` })}</p> : null}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <label style={{ ...smallButtonStyle, display: 'inline-flex', alignItems: 'center', cursor: pdfOpsBusy ? 'wait' : 'pointer' }}>
                      {t({ bn: 'আরেকটি PDF মার্জ করুন', en: 'Merge another PDF' })}
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        style={{ display: 'none' }}
                        disabled={pdfOpsBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void mergeWithPdf(f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <button type="button" style={smallButtonStyle} disabled={pdfOpsBusy} onClick={() => void addPageNumbers()}>
                      {t({ bn: 'পাতা নম্বর বসান', en: 'Add page numbers' })}
                    </button>
                    <button type="button" style={smallButtonStyle} disabled={pdfOpsBusy} onClick={() => void compressResult()}>
                      {t({ bn: 'ছোট করুন (Compress)', en: 'Compress' })}
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                    <input
                      style={{ ...inputStyle, flex: 1, minWidth: 140 }}
                      value={splitInput}
                      onChange={(e) => setSplitInput(e.target.value)}
                      placeholder={t({ bn: 'পাতা বাছুন — যেমন 1,3-5', en: 'Pick pages — e.g. 1,3-5' })}
                      aria-label={t({ bn: 'যে পাতাগুলো রাখবেন', en: 'Pages to keep' })}
                      disabled={pdfOpsBusy}
                    />
                    <button type="button" style={smallButtonStyle} disabled={pdfOpsBusy || !splitInput.trim()} onClick={() => void splitResult()}>
                      {t({ bn: 'শুধু এগুলো রাখুন', en: 'Keep only these' })}
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                    <input
                      style={{ ...inputStyle, flex: 1, minWidth: 120 }}
                      type="password"
                      value={protectPw}
                      onChange={(e) => setProtectPw(e.target.value)}
                      placeholder={t({ bn: 'পাসওয়ার্ড (অন্তত ৪ অক্ষর)', en: 'Password (min 4 chars)' })}
                      aria-label={t({ bn: 'পাসওয়ার্ড', en: 'Password' })}
                      disabled={pdfOpsBusy}
                      autoComplete="new-password"
                    />
                    <input
                      style={{ ...inputStyle, flex: 1, minWidth: 120 }}
                      type="password"
                      value={protectConfirm}
                      onChange={(e) => setProtectConfirm(e.target.value)}
                      placeholder={t({ bn: 'পাসওয়ার্ড আবার', en: 'Password again' })}
                      aria-label={t({ bn: 'পাসওয়ার্ড নিশ্চিত করুন', en: 'Confirm password' })}
                      disabled={pdfOpsBusy}
                      autoComplete="new-password"
                    />
                    <button type="button" style={smallButtonStyle} disabled={pdfOpsBusy || protectPw.length < 4} onClick={() => void protectResult()}>
                      {t({ bn: 'পাসওয়ার্ড দিন', en: 'Protect' })}
                    </button>
                  </div>
                  {pdfOpsBusy ? <p style={noteStyle} role="status">{t({ bn: 'কাজ চলছে…', en: 'Working…' })}</p> : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <ScanLibraryPanel refreshSignal={libraryTick} onImportPdf={(blob, name) => void importLibraryPdf(blob, name)} />
    </section>
  );
}
