// Eduvelto — shared canvas editor engine UI (6 Dec 2026, PDF batch
// slice 3: canvas editors).
//
// ONE interactive editor for pdf-editor, pdf-annotator, pdf-signer
// and pdf-redactor. PrintxPDF's annotate page is a verbatim copy of
// its edit page, so the two tools render this same component; the
// signer and redactor are the same engine in a narrower mode.
//
// How it works: the page is rendered with pdf.js onto a canvas (the
// page AS SEEN, rotation applied). Items live in PDF user space
// (points, origin bottom-left, unrotated) in the parent's state —
// this component maps pointer positions through the rotation-aware
// helpers in pdfCanvasEditor.ts, so a box dragged on a 90°-rotated
// page lands on the right words. Undo keeps the last 40 committed
// states; an outside change (e.g. delete page) clears the stack.
//
// The component never downloads anything and never uploads the file:
// saving happens in the tool page through applyEditorItemsToPdf /
// signPdf / redactPdf. Page preview rendering runs in effects only,
// so server rendering (renderToString) shows the toolbar + placeholder
// without touching a canvas.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { openPdfForRender } from '../../lib/tools/pdfRender';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  addItem,
  cloneItems,
  countItems,
  displaySize,
  hasNonLatinChars,
  itemsOnPage,
  makeFreehandItem,
  makeImageItem,
  makeRectItem,
  makeTextItem,
  pageRectToScreenRect,
  pageToScreen,
  popHistory,
  pushHistory,
  removeItem,
  screenRectToPageRect,
  screenToPage,
  updateItem,
  type EditorHistory,
  type EditorItem,
  type EditorPoint,
  type ImageEditorItem,
  type ItemsByPage,
  type RectEditorItem,
  type TextEditorItem,
} from '../../lib/tools/pdfCanvasEditor';
import { formatSignatureDate } from '../../lib/tools/pdfSigner';

export type CanvasEditorMode = 'edit' | 'annotate' | 'sign' | 'redact';

export interface StampImage {
  dataUrl: string;
  mime: 'image/png' | 'image/jpeg';
  width: number;
  height: number;
}

export interface PdfCanvasEditorProps {
  file: File | Blob;
  pageCount: number;
  mode: CanvasEditorMode;
  items: ItemsByPage;
  onItemsChange: (next: ItemsByPage) => void;
  /** Edit/annotate only: remove the current page from the document. */
  onDeletePage?: (pageNumber: number) => void;
  /** Sign mode: the signature image to place on click (null = none chosen). */
  stampImage?: StampImage | null;
}

type ToolId = 'select' | 'text' | 'image' | 'rect' | 'highlight' | 'freehand' | 'erase' | 'stamp';

interface PageInfo {
  width: number;
  height: number;
  rotation: number;
}

const EDITOR_CSS = `
.ev-pdfedit-wrap{display:flex;gap:16px;align-items:flex-start}
.ev-pdfedit-main{flex:1 1 auto;min-width:0}
.ev-pdfedit-side{flex:0 0 250px;min-width:0;background:#ffffff;border:1px solid var(--line);border-radius:12px;padding:14px}
@media (max-width:860px){
  .ev-pdfedit-wrap{flex-direction:column}
  .ev-pdfedit-main{width:100%}
  .ev-pdfedit-side{flex:1 1 auto;width:100%;box-sizing:border-box}
}
.ev-pdfedit-canvasbox{position:relative;display:inline-block;background:#ffffff;border:1px solid var(--line);border-radius:8px;box-shadow:var(--shadow-sm);touch-action:none;user-select:none}
`;

const toolButtonStyle = (active: boolean, disabled = false): CSSProperties => ({
  minHeight: 40,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: active ? 'var(--tool-accent, #d9a441)' : '#ffffff',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 14,
  fontWeight: active ? 700 : 600,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.55 : 1,
});

const navButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

const fieldLabelStyle: CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
  margin: '10px 0 4px',
};

const fieldInputStyle: CSSProperties = {
  width: '100%',
  minHeight: 40,
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
};

function readImageFile(file: File): Promise<StampImage> {
  return new Promise<StampImage>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onload = () =>
        resolve({
          dataUrl,
          mime: file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          width: img.naturalWidth || 1,
          height: img.naturalHeight || 1,
        });
      img.onerror = () => reject(new Error('Could not read that image'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Could not read that image'));
    reader.readAsDataURL(file);
  });
}

export function PdfCanvasEditor(props: PdfCanvasEditorProps) {
  const { t } = useLanguage();
  const { file, pageCount, mode, items, onItemsChange } = props;
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [cssSize, setCssSize] = useState<{ w: number; h: number }>({ w: 600, h: 848 });
  const [renderError, setRenderError] = useState<string | null>(null);
  const [docReady, setDocReady] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolId>(mode === 'redact' ? 'rect' : mode === 'sign' ? 'stamp' : 'select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [style, setStyle] = useState({
    textSize: 18,
    color: 'var(--tool-primary, #0a3d2c)',
    bold: false,
    lineWidth: 2,
    opacity: 1,
    filled: false,
  });
  const [pendingImage, setPendingImage] = useState<StampImage | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [draftRect, setDraftRect] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const [draftStroke, setDraftStroke] = useState<EditorPoint[] | null>(null);
  const [undoDepth, setUndoDepth] = useState(0);
  const [drag, setDrag] = useState<
    | { kind: 'move'; id: string; start: EditorPoint; orig: EditorItem }
    | { kind: 'resize'; id: string; start: EditorPoint; orig: RectEditorItem | ImageEditorItem }
    | null
  >(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const docRef = useRef<Awaited<ReturnType<typeof openPdfForRender>>['doc'] | null>(null);
  const historyRef = useRef<EditorHistory>([]);
  const lastCommittedRef = useRef<ItemsByPage | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const renderTokenRef = useRef(0);

  const pageItems = itemsOnPage(items, currentPage);
  const selected = pageItems.find((it) => it.id === selectedId) ?? null;
  const totalItems = countItems(items);

  // Clamp the current page when the document shrinks (delete page).
  useEffect(() => {
    setCurrentPage((p) => Math.min(Math.max(1, p), Math.max(1, pageCount)));
  }, [pageCount]);

  // Load the pdf.js document once per file.
  useEffect(() => {
    let cancelled = false;
    setDocReady(false);
    setRenderError(null);
    setPageInfo(null);
    (async () => {
      try {
        const { doc } = await openPdfForRender(file);
        if (cancelled) {
          await doc.destroy();
          return;
        }
        docRef.current = doc;
        setDocReady(true);
      } catch (e) {
        if (!cancelled) {
          setRenderError(
            e instanceof Error ? e.message : 'Could not read this file as a PDF',
          );
        }
      }
    })();
    return () => {
      cancelled = true;
      if (docRef.current) {
        void docRef.current.destroy();
        docRef.current = null;
      }
    };
  }, [file]);

  // Render the current page into the canvas.
  useEffect(() => {
    if (!docReady || !docRef.current) return;
    const token = ++renderTokenRef.current;
    (async () => {
      const doc = docRef.current;
      if (!doc) return;
      try {
        const page = await doc.getPage(currentPage);
        if (token !== renderTokenRef.current) return;
        const vp1 = page.getViewport({ scale: 1 });
        const rotation = page.rotate;
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const availW = boxRef.current?.parentElement?.clientWidth;
        const cssW = Math.min(600, vp1.width, availW && availW > 0 ? availW - 2 : 600);
        const scale = Math.max(0.5, (cssW * dpr) / vp1.width);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        await page.render({ canvas, viewport }).promise;
        if (token !== renderTokenRef.current) return;
        setPageInfo({
          width: rotation === 90 || rotation === 270 ? vp1.height : vp1.width,
          height: rotation === 90 || rotation === 270 ? vp1.width : vp1.height,
          rotation,
        });
        setCssSize({ w: cssW, h: cssW * (vp1.height / vp1.width) });
      } catch {
        if (token === renderTokenRef.current) setRenderError('Could not show this page — the file may be damaged');
      }
    })();
  }, [docReady, currentPage, file]);

  function commit(next: ItemsByPage): void {
    historyRef.current = pushHistory(historyRef.current, itemsRef.current);
    setUndoDepth(historyRef.current.length);
    lastCommittedRef.current = next;
    onItemsChange(next);
  }

  function handleUndo(): void {
    // An outside change (delete page, clear all) invalidates the stack.
    if (lastCommittedRef.current !== itemsRef.current) {
      historyRef.current = [];
      setUndoDepth(0);
      lastCommittedRef.current = itemsRef.current;
      return;
    }
    const popped = popHistory(historyRef.current);
    if (!popped) return;
    historyRef.current = popped.history;
    setUndoDepth(popped.history.length);
    lastCommittedRef.current = popped.items;
    onItemsChange(popped.items);
    setSelectedId(null);
  }

  function pointerPoint(e: React.PointerEvent<HTMLDivElement>): EditorPoint & { w: number; h: number } {
    const rect = boxRef.current?.getBoundingClientRect();
    const w = rect?.width ?? cssSize.w;
    const h = rect?.height ?? cssSize.h;
    return { x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0), w, h };
  }

  function pdfPointAt(p: EditorPoint & { w: number; h: number }): EditorPoint | null {
    if (!pageInfo) return null;
    return screenToPage(p.x, p.y, p.w, p.h, pageInfo.width, pageInfo.height, pageInfo.rotation);
  }

  function onBoxPointerDown(e: React.PointerEvent<HTMLDivElement>): void {
    if (!pageInfo || drag) return;
    const p = pointerPoint(e);
    const pdf = pdfPointAt(p);
    if (!pdf) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture is best-effort.
    }
    if (mode === 'redact') {
      setDraftRect({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
      return;
    }
    if (mode === 'sign') {
      if (activeTool === 'stamp' && props.stampImage) {
        const stamp = props.stampImage;
        const w = 180;
        const h = (180 * stamp.height) / stamp.width;
        const item = makeImageItem({
          x: pdf.x - w / 2,
          y: pdf.y - h / 2,
          width: w,
          height: h,
          dataUrl: stamp.dataUrl,
          mime: stamp.mime,
        });
        commit(addItem(itemsRef.current, currentPage, item));
        setSelectedId(item.id);
      } else {
        setSelectedId(null);
      }
      return;
    }
    if (activeTool === 'text') {
      const item = makeTextItem({
        x: pdf.x,
        y: pdf.y,
        text: mode === 'annotate' ? 'Note' : 'Text',
        size: style.textSize,
        color: style.color,
        bold: style.bold,
      });
      commit(addItem(itemsRef.current, currentPage, item));
      setSelectedId(item.id);
      return;
    }
    if (activeTool === 'image' && pendingImage) {
      const w = 200;
      const h = (200 * pendingImage.height) / pendingImage.width;
      const item = makeImageItem({
        x: pdf.x - w / 2,
        y: pdf.y - h / 2,
        width: w,
        height: h,
        dataUrl: pendingImage.dataUrl,
        mime: pendingImage.mime,
      });
      commit(addItem(itemsRef.current, currentPage, item));
      setSelectedId(item.id);
      return;
    }
    if (activeTool === 'rect' || activeTool === 'highlight') {
      setDraftRect({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
      return;
    }
    if (activeTool === 'freehand') {
      setDraftStroke([p]);
      return;
    }
    // Select tool on empty space: deselect.
    setSelectedId(null);
  }

  function onBoxPointerMove(e: React.PointerEvent<HTMLDivElement>): void {
    if (!pageInfo) return;
    const p = pointerPoint(e);
    if (draftRect) {
      setDraftRect({ ...draftRect, x1: p.x, y1: p.y });
      return;
    }
    if (draftStroke) {
      const last = draftStroke[draftStroke.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) >= 2) setDraftStroke([...draftStroke, p]);
      return;
    }
    if (drag) {
      const pdf = pdfPointAt(p);
      const startPdf = pdfPointAt({ ...drag.start, w: p.w, h: p.h });
      if (!pdf || !startPdf) return;
      const dx = pdf.x - startPdf.x;
      const dy = pdf.y - startPdf.y;
      if (drag.kind === 'move') {
        const orig = drag.orig;
        let moved: EditorItem | null = null;
        if (orig.kind === 'text' || orig.kind === 'image') {
          moved = { ...orig, x: orig.x + dx, y: orig.y + dy } as EditorItem;
        } else if (orig.kind === 'rect' || orig.kind === 'highlight') {
          moved = { ...orig, x: orig.x + dx, y: orig.y + dy } as EditorItem;
        } else if (orig.kind === 'freehand') {
          moved = {
            ...orig,
            points: orig.points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy })),
          } as EditorItem;
        }
        if (moved) {
          const next = updateItem(itemsRef.current, currentPage, moved);
          lastCommittedRef.current = next;
          onItemsChange(next);
        }
      } else {
        const orig = drag.orig;
        const next = updateItem(itemsRef.current, currentPage, {
          ...orig,
          width: Math.max(8, orig.width + dx),
          height: Math.max(8, orig.height + dy),
        } as EditorItem);
        lastCommittedRef.current = next;
        onItemsChange(next);
      }
    }
  }

  function onBoxPointerUp(e: React.PointerEvent<HTMLDivElement>): void {
    if (!pageInfo) return;
    const p = pointerPoint(e);
    if (draftRect) {
      const rect = draftRect;
      setDraftRect(null);
      const w = Math.abs(rect.x1 - rect.x0);
      const h = Math.abs(rect.y1 - rect.y0);
      if (w < 4 || h < 4) return;
      const pr = screenRectToPageRect(
        Math.min(rect.x0, rect.x1),
        Math.min(rect.y0, rect.y1),
        w,
        h,
        p.w,
        p.h,
        pageInfo.width,
        pageInfo.height,
        pageInfo.rotation,
      );
      if (mode === 'redact') {
        const item = makeRectItem({
          kind: 'rect',
          x: pr.x,
          y: pr.y,
          width: pr.width,
          height: pr.height,
          color: '#000000',
          opacity: 1,
          lineWidth: 0,
          filled: true,
        });
        commit(addItem(itemsRef.current, currentPage, item));
        setSelectedId(item.id);
      } else {
        const kind = activeTool === 'highlight' ? 'highlight' : 'rect';
        const item = makeRectItem({
          kind,
          x: pr.x,
          y: pr.y,
          width: pr.width,
          height: pr.height,
          color: style.color,
          opacity: kind === 'highlight' ? 0.4 : style.opacity,
          lineWidth: style.lineWidth,
          filled: kind === 'highlight' ? true : style.filled,
        });
        commit(addItem(itemsRef.current, currentPage, item));
        setSelectedId(item.id);
      }
      return;
    }
    if (draftStroke) {
      const pts = draftStroke;
      setDraftStroke(null);
      if (pts.length < 2 || !pageInfo) return;
      const pdfPts = pts.map((pt) => screenToPage(pt.x, pt.y, p.w, p.h, pageInfo.width, pageInfo.height, pageInfo.rotation));
      const item = makeFreehandItem({ points: pdfPts, color: style.color, lineWidth: style.lineWidth });
      commit(addItem(itemsRef.current, currentPage, item));
      setSelectedId(item.id);
      return;
    }
    setDrag(null);
  }

  function onItemPointerDown(e: React.PointerEvent, item: EditorItem): void {
    e.stopPropagation();
    if (activeTool === 'erase' && (mode === 'edit' || mode === 'annotate')) {
      commit(removeItem(itemsRef.current, currentPage, item.id));
      setSelectedId(null);
      return;
    }
    if (activeTool === 'erase' && mode === 'redact') {
      commit(removeItem(itemsRef.current, currentPage, item.id));
      setSelectedId(null);
      return;
    }
    if (activeTool !== 'select' && activeTool !== 'stamp') return;
    setSelectedId(item.id);
    const box = boxRef.current?.getBoundingClientRect();
    const start = { x: e.clientX - (box?.left ?? 0), y: e.clientY - (box?.top ?? 0) };
    // Push history once at drag start; moves update live without new entries.
    historyRef.current = pushHistory(historyRef.current, itemsRef.current);
    setUndoDepth(historyRef.current.length);
    setDrag({ kind: 'move', id: item.id, start, orig: JSON.parse(JSON.stringify(item)) as EditorItem });
  }

  function onResizePointerDown(e: React.PointerEvent, item: RectEditorItem | ImageEditorItem): void {
    e.stopPropagation();
    const box = boxRef.current?.getBoundingClientRect();
    const start = { x: e.clientX - (box?.left ?? 0), y: e.clientY - (box?.top ?? 0) };
    historyRef.current = pushHistory(historyRef.current, itemsRef.current);
    setUndoDepth(historyRef.current.length);
    setDrag({ kind: 'resize', id: item.id, start, orig: item });
  }

  function handleImageFile(files: FileList | null): void {
    const f = files?.[0];
    if (!f) return;
    setImageError(null);
    void readImageFile(f)
      .then((img) => {
        setPendingImage(img);
        setActiveTool('image');
      })
      .catch((err: unknown) => {
        setImageError(err instanceof Error ? err.message : 'Could not read that image');
      });
  }

  function addDateStamp(): void {
    if (!pageInfo) return;
    const item = makeTextItem({
      x: Math.max(36, pageInfo.width - 220),
      y: 36,
      text: formatSignatureDate(new Date()),
      size: 12,
      color: 'var(--tool-primary, #0a3d2c)',
      bold: false,
    });
    commit(addItem(itemsRef.current, currentPage, item));
    setSelectedId(item.id);
  }

  function redactWholePage(): void {
    if (!pageInfo) return;
    const item = makeRectItem({
      kind: 'rect',
      x: 0,
      y: 0,
      width: pageInfo.width,
      height: pageInfo.height,
      color: '#000000',
      opacity: 1,
      lineWidth: 0,
      filled: true,
    });
    commit(addItem(itemsRef.current, currentPage, item));
    setSelectedId(item.id);
  }

  function clearPage(): void {
    const next = cloneItems(itemsRef.current);
    delete next[currentPage];
    commit(next);
    setSelectedId(null);
  }

  function clearAll(): void {
    commit({});
    setSelectedId(null);
  }

  function updateSelected(patch: Record<string, string | number | boolean>): void {
    if (!selected) return;
    const next = updateItem(itemsRef.current, currentPage, { ...selected, ...patch } as EditorItem);
    lastCommittedRef.current = next;
    onItemsChange(next);
  }

  function commitSelectedUpdate(patch: Record<string, string | number | boolean>): void {
    if (!selected) return;
    historyRef.current = pushHistory(historyRef.current, itemsRef.current);
    setUndoDepth(historyRef.current.length);
    updateSelected(patch);
  }

  // Screen geometry for rendering items.
  const disp = displaySize(pageInfo?.width ?? 595, pageInfo?.height ?? 842, pageInfo?.rotation ?? 0);
  const scaleX = cssSize.w / disp.width;
  const scaleY = cssSize.h / disp.height;

  function itemScreenRect(item: RectEditorItem | ImageEditorItem): { x: number; y: number; width: number; height: number } {
    if (!pageInfo) return { x: 0, y: 0, width: 0, height: 0 };
    return pageRectToScreenRect(item.x, item.y, item.width, item.height, cssSize.w, cssSize.h, pageInfo.width, pageInfo.height, pageInfo.rotation);
  }

  function itemScreenPoint(item: TextEditorItem): EditorPoint {
    if (!pageInfo) return { x: 0, y: 0 };
    return pageToScreen(item.x, item.y, cssSize.w, cssSize.h, pageInfo.width, pageInfo.height, pageInfo.rotation);
  }

  const toolButtons: Array<{ id: ToolId; bn: string; en: string; show: boolean; disabled?: boolean }> =
    mode === 'redact'
      ? []
      : mode === 'sign'
        ? [
            { id: 'select', bn: 'সরান', en: 'Move', show: true },
            { id: 'stamp', bn: 'স্বাক্ষর বসান', en: 'Place signature', show: true, disabled: !props.stampImage },
          ]
        : [
            { id: 'select', bn: 'সরান', en: 'Move', show: true },
            { id: 'text', bn: 'লেখা যোগ', en: 'Add text', show: true },
            { id: 'image', bn: 'ছবি বসান', en: 'Place image', show: true },
            { id: 'rect', bn: 'আয়তক্ষেত্র', en: 'Rectangle', show: true },
            { id: 'highlight', bn: 'হাইলাইট', en: 'Highlight', show: true },
            { id: 'freehand', bn: 'হাতে আঁকা', en: 'Freehand', show: true },
            { id: 'erase', bn: 'মোছা', en: 'Erase', show: true },
          ];

  return (
    <div>
      <style>{EDITOR_CSS}</style>
      {/* Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        {toolButtons.map((b) => (
          <button
            key={b.id}
            type="button"
            style={toolButtonStyle(activeTool === b.id, b.disabled)}
            disabled={b.disabled}
            onClick={() => setActiveTool(b.id)}
          >
            {t({ bn: b.bn, en: b.en })}
          </button>
        ))}
        <button type="button" style={toolButtonStyle(false, undoDepth === 0)} onClick={handleUndo} disabled={undoDepth === 0}>
          {t({ bn: 'পূর্বাবস্থা', en: 'Undo' })}
        </button>
        {mode === 'sign' ? (
          <button type="button" style={toolButtonStyle(false)} onClick={addDateStamp}>
            {t({ bn: 'আজকের তারিখ বসান', en: "Insert today's date" })}
          </button>
        ) : null}
        {mode === 'redact' ? (
          <>
            <button type="button" style={toolButtonStyle(false)} onClick={redactWholePage}>
              {t({ bn: 'পুরো পাতা মুছুন', en: 'Redact whole page' })}
            </button>
            <button type="button" style={toolButtonStyle(false)} onClick={clearPage}>
              {t({ bn: 'এই পাতা পরিষ্কার', en: 'Clear page' })}
            </button>
            <button type="button" style={toolButtonStyle(false)} onClick={clearAll}>
              {t({ bn: 'সব মুছুন', en: 'Clear all' })}
            </button>
          </>
        ) : null}
        {(mode === 'edit' || mode === 'annotate') && props.onDeletePage ? (
          <button
            type="button"
            style={{ ...toolButtonStyle(false), borderColor: '#b3261e', color: '#b3261e' }}
            onClick={() => props.onDeletePage?.(currentPage)}
          >
            {t({ bn: 'এই পাতা মুছুন', en: 'Delete page' })}
          </button>
        ) : null}
      </div>

      {/* Page navigation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <button type="button" style={navButtonStyle} disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
          {t({ bn: '← আগের পাতা', en: '← Previous page' })}
        </button>
        <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' }}>
          {t({ bn: `পাতা ${currentPage} / ${pageCount}`, en: `Page ${currentPage} of ${pageCount}` })}
        </span>
        <button type="button" style={navButtonStyle} disabled={currentPage >= pageCount} onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}>
          {t({ bn: 'পরের পাতা →', en: 'Next page →' })}
        </button>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>
          {mode === 'redact'
            ? t({ bn: `${pageItems.length}টি বাক্স এই পাতায় — মোট ${totalItems}টি`, en: `${pageItems.length} box(es) on this page — ${totalItems} total` })
            : t({ bn: `${pageItems.length}টি জিনিস এই পাতায় — মোট ${totalItems}টি`, en: `${pageItems.length} item(s) on this page — ${totalItems} total` })}
        </span>
      </div>

      <div className="ev-pdfedit-wrap">
        <div className="ev-pdfedit-main">
          {renderError ? (
            <p style={{ color: '#b3261e', fontSize: 14 }} role="alert">{renderError}</p>
          ) : null}
          <div
            ref={boxRef}
            className="ev-pdfedit-canvasbox"
            style={{ width: cssSize.w, height: cssSize.h, maxWidth: '100%' }}
            onPointerDown={onBoxPointerDown}
            onPointerMove={onBoxPointerMove}
            onPointerUp={onBoxPointerUp}
            onPointerLeave={() => {
              if (draftRect || draftStroke) {
                // Treat leaving the page like lifting the pen.
                setDraftRect(null);
                setDraftStroke(null);
              }
            }}
          >
            <canvas ref={canvasRef} style={{ display: 'block', width: cssSize.w, height: cssSize.h, maxWidth: '100%' }} />
            <svg
              width={cssSize.w}
              height={cssSize.h}
              viewBox={`0 0 ${cssSize.w} ${cssSize.h}`}
              style={{ position: 'absolute', left: 0, top: 0, width: cssSize.w, height: cssSize.h, maxWidth: '100%', pointerEvents: 'none' }}
            >
              {pageItems.map((item) => {
                const isSelected = item.id === selectedId;
                if (item.kind === 'text') {
                  const pt = itemScreenPoint(item);
                  const approxW = item.text.length * item.size * 0.55 * scaleX;
                  return (
                    <g
                      key={item.id}
                      onPointerDown={(e) => onItemPointerDown(e, item)}
                      style={{ pointerEvents: 'auto', cursor: activeTool === 'erase' ? 'pointer' : 'move' }}
                    >
                      <text
                        x={pt.x}
                        y={pt.y}
                        fontSize={item.size * scaleY}
                        fontWeight={item.bold ? 700 : 400}
                        fill={item.color}
                        fontFamily="Helvetica, Arial, sans-serif"
                      >
                        {item.text}
                      </text>
                      {isSelected ? (
                        <rect
                          x={pt.x - 3}
                          y={pt.y - item.size * scaleY - 3}
                          width={approxW + 6}
                          height={item.size * scaleY + 6}
                          fill="none"
                          stroke="#d9a441"
                          strokeWidth={1.5}
                          strokeDasharray="4 3"
                        />
                      ) : null}
                    </g>
                  );
                }
                if (item.kind === 'rect' || item.kind === 'highlight') {
                  const r = itemScreenRect(item);
                  const isHighlight = item.kind === 'highlight';
                  return (
                    <g
                      key={item.id}
                      onPointerDown={(e) => onItemPointerDown(e, item)}
                      style={{ pointerEvents: 'auto', cursor: activeTool === 'erase' ? 'pointer' : 'move' }}
                    >
                      <rect
                        x={r.x}
                        y={r.y}
                        width={r.width}
                        height={r.height}
                        fill={item.filled || isHighlight ? item.color : 'none'}
                        fillOpacity={item.filled || isHighlight ? item.opacity : 0}
                        stroke={isHighlight ? 'none' : item.color}
                        strokeWidth={isHighlight ? 0 : Math.max(1, item.lineWidth)}
                        strokeOpacity={isHighlight ? 0 : item.opacity}
                      />
                      {isSelected ? (
                        <rect x={r.x - 2} y={r.y - 2} width={r.width + 4} height={r.height + 4} fill="none" stroke="#d9a441" strokeWidth={1.5} strokeDasharray="4 3" />
                      ) : null}
                    </g>
                  );
                }
                if (item.kind === 'freehand') {
                  const pts = item.points
                    .map((pt) => {
                      if (!pageInfo) return '0,0';
                      const s = pageToScreen(pt.x, pt.y, cssSize.w, cssSize.h, pageInfo.width, pageInfo.height, pageInfo.rotation);
                      return `${s.x},${s.y}`;
                    })
                    .join(' ');
                  return (
                    <g
                      key={item.id}
                      onPointerDown={(e) => onItemPointerDown(e, item)}
                      style={{ pointerEvents: 'auto', cursor: activeTool === 'erase' ? 'pointer' : 'move' }}
                    >
                      <polyline
                        points={pts}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={Math.max(1, item.lineWidth)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                }
                // image
                if (item.kind !== 'image') return null;
                const r = itemScreenRect(item);
                return (
                  <g
                    key={item.id}
                    onPointerDown={(e) => onItemPointerDown(e, item)}
                    style={{ pointerEvents: 'auto', cursor: activeTool === 'erase' ? 'pointer' : 'move' }}
                  >
                    <image href={item.dataUrl} x={r.x} y={r.y} width={r.width} height={r.height} preserveAspectRatio="none" />
                    {isSelected ? (
                      <rect x={r.x - 2} y={r.y - 2} width={r.width + 4} height={r.height + 4} fill="none" stroke="#d9a441" strokeWidth={1.5} strokeDasharray="4 3" />
                    ) : null}
                  </g>
                );
              })}
              {/* In-progress rectangle */}
              {draftRect && pageInfo ? (
                <rect
                  x={Math.min(draftRect.x0, draftRect.x1)}
                  y={Math.min(draftRect.y0, draftRect.y1)}
                  width={Math.abs(draftRect.x1 - draftRect.x0)}
                  height={Math.abs(draftRect.y1 - draftRect.y0)}
                  fill={mode === 'redact' ? '#000000' : activeTool === 'highlight' ? style.color : 'none'}
                  fillOpacity={mode === 'redact' ? 0.7 : activeTool === 'highlight' ? 0.4 : 0}
                  stroke={mode === 'redact' ? '#000000' : style.color}
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
              ) : null}
              {/* In-progress freehand stroke */}
              {draftStroke && draftStroke.length > 1 ? (
                <polyline
                  points={draftStroke.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                  fill="none"
                  stroke={style.color}
                  strokeWidth={Math.max(1, style.lineWidth)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </svg>
            {/* Resize handle for the selected rect/image (HTML overlay, easier to grab) */}
            {selected && (selected.kind === 'rect' || selected.kind === 'highlight' || selected.kind === 'image') && pageInfo ? (
              <span
                role="button"
                aria-label={t({ bn: 'আকার বদলান', en: 'Resize' })}
                onPointerDown={(e) => onResizePointerDown(e, selected as RectEditorItem | ImageEditorItem)}
                style={{
                  position: 'absolute',
                  left: itemScreenRect(selected as RectEditorItem | ImageEditorItem).x + itemScreenRect(selected as RectEditorItem | ImageEditorItem).width - 9,
                  top: itemScreenRect(selected as RectEditorItem | ImageEditorItem).y + itemScreenRect(selected as RectEditorItem | ImageEditorItem).height - 9,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: 'var(--tool-accent, #d9a441)',
                  border: '2px solid #ffffff',
                  cursor: 'nwse-resize',
                  touchAction: 'none',
                }}
              />
            ) : null}
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>
            {mode === 'redact'
              ? t({ bn: 'গোপন জায়গার ওপর বাক্স টানুন। ডাউনলোডের সময় চিহ্নিত পাতা ছবি হয়ে যাবে — নিচের লেখা আর ফাইলে থাকবে না।', en: 'Drag a box over each private spot. On download the marked pages become pictures — the words underneath will no longer exist in the file.' })
              : mode === 'sign'
                ? t({ bn: 'স্বাক্ষর বেছে নিন, তারপর পাতায় ক্লিক করে বসান। টেনে সরান, কোণের হাতল ধরে ছোট-বড় করুন।', en: 'Choose a signature, then click the page to place it. Drag to move, pull the corner handle to resize.' })
                : t({ bn: 'টুল বেছে পাতায় ক্লিক করুন বা টেনে আঁকুন। কোনো জিনিসে ক্লিক করলে তা বাছাই হয় — টেনে সরানো যায়, পাশের প্যানেল থেকে বদলানো বা মোছা যায়।', en: 'Pick a tool, then click or drag on the page. Clicking an item selects it — drag to move it, change or delete it from the side panel.' })}
          </p>
        </div>

        {/* Side panel */}
        <div className="ev-pdfedit-side">
          {(mode === 'edit' || mode === 'annotate') && (activeTool === 'text' || (selected && selected.kind === 'text')) ? (
            <div>
              <label style={fieldLabelStyle} htmlFor="pdfedit-text">
                {t({ bn: 'লেখা', en: 'Text' })}
              </label>
              <input
                id="pdfedit-text"
                type="text"
                style={fieldInputStyle}
                value={selected && selected.kind === 'text' ? selected.text : ''}
                placeholder={t({ bn: 'এখানে লিখুন', en: 'Type here' })}
                onChange={(e) => {
                  if (selected && selected.kind === 'text') updateSelected({ text: e.target.value });
                }}
              />
              <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>
                {t({ bn: 'শুধু ইংরেজি অক্ষর বসবে — বাংলা বা অন্য ভাষার অক্ষর ? হয়ে যাবে।', en: 'Only English letters will appear — Bangla or other scripts become ?.' })}
              </p>
              {selected && selected.kind === 'text' && hasNonLatinChars(selected.text) ? (
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#b3261e' }} role="alert">
                  {t({ bn: 'এই লেখায় এমন অক্ষর আছে যা ? হয়ে যাবে।', en: 'This text has characters that will become ?.' })}
                </p>
              ) : null}
              <label style={fieldLabelStyle} htmlFor="pdfedit-text-size">
                {t({ bn: 'অক্ষরের আকার (৬–৭২)', en: 'Text size (6–72)' })}
              </label>
              <input
                id="pdfedit-text-size"
                type="text"
                inputMode="numeric"
                style={fieldInputStyle}
                value={selected && selected.kind === 'text' ? selected.size : style.textSize}
                onChange={(e) => {
                  const v = Math.min(72, Math.max(6, parseLocalizedNumber(e.target.value) || 18));
                  setStyle((s) => ({ ...s, textSize: v }));
                  if (selected && selected.kind === 'text') commitSelectedUpdate({ size: v });
                }}
              />
            </div>
          ) : null}

          {(mode === 'edit' || mode === 'annotate') && (activeTool === 'rect' || activeTool === 'highlight' || activeTool === 'freehand' || (selected && (selected.kind === 'rect' || selected.kind === 'highlight' || selected.kind === 'freehand'))) ? (
            <div>
              <label style={fieldLabelStyle} htmlFor="pdfedit-line-width">
                {t({ bn: 'রেখার মোটা ভাব', en: 'Line width' })}
              </label>
              <input
                id="pdfedit-line-width"
                type="text"
                inputMode="numeric"
                style={fieldInputStyle}
                value={selected && (selected.kind === 'rect' || selected.kind === 'highlight' || selected.kind === 'freehand') ? selected.lineWidth : style.lineWidth}
                onChange={(e) => {
                  const v = Math.min(12, Math.max(1, parseLocalizedNumber(e.target.value) || 2));
                  setStyle((s) => ({ ...s, lineWidth: v }));
                  if (selected && (selected.kind === 'rect' || selected.kind === 'highlight' || selected.kind === 'freehand')) {
                    commitSelectedUpdate({ lineWidth: v });
                  }
                }}
              />
              {activeTool === 'rect' || (selected && selected.kind === 'rect') ? (
                <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, fontSize: 14, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selected && selected.kind === 'rect' ? selected.filled : style.filled}
                    onChange={(e) => {
                      setStyle((s) => ({ ...s, filled: e.target.checked }));
                      if (selected && selected.kind === 'rect') commitSelectedUpdate({ filled: e.target.checked });
                    }}
                    style={{ accentColor: 'var(--tool-primary, #0a3d2c)' }}
                  />
                  {t({ bn: 'ভরাট আয়তক্ষেত্র', en: 'Filled rectangle' })}
                </label>
              ) : null}
            </div>
          ) : null}

          {(mode === 'edit' || mode === 'annotate') ? (
            <div>
              <label style={fieldLabelStyle} htmlFor="pdfedit-color">
                {t({ bn: 'রং', en: 'Colour' })}
              </label>
              <input
                id="pdfedit-color"
                type="color"
                style={{ ...fieldInputStyle, padding: 4, height: 44 }}
                value={selected && 'color' in selected ? selected.color : style.color}
                onChange={(e) => {
                  setStyle((s) => ({ ...s, color: e.target.value }));
                  if (selected && 'color' in selected) updateSelected({ color: e.target.value });
                }}
              />
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, fontSize: 14, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selected && selected.kind === 'text' ? selected.bold : style.bold}
                  onChange={(e) => {
                    setStyle((s) => ({ ...s, bold: e.target.checked }));
                    if (selected && selected.kind === 'text') commitSelectedUpdate({ bold: e.target.checked });
                  }}
                  style={{ accentColor: 'var(--tool-primary, #0a3d2c)' }}
                />
                {t({ bn: 'মোটা অক্ষর (লেখার জন্য)', en: 'Bold (for text)' })}
              </label>
              <label style={fieldLabelStyle} htmlFor="pdfedit-image">
                {t({ bn: 'ছবি বসান (PNG/JPG)', en: 'Place an image (PNG/JPG)' })}
              </label>
              <input
                id="pdfedit-image"
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                style={{ fontSize: 14 }}
                onChange={(e) => handleImageFile(e.target.files)}
              />
              {pendingImage ? (
                <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {t({ bn: 'ছবি তৈরি — পাতায় ক্লিক করে বসান।', en: 'Image ready — click the page to place it.' })}
                </p>
              ) : null}
              {imageError ? (
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#b3261e' }} role="alert">{imageError}</p>
              ) : null}
            </div>
          ) : null}

          {mode === 'sign' ? (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.7 }}>
                {props.stampImage
                  ? t({ bn: 'স্বাক্ষর তৈরি — পাতায় ক্লিক করে বসান।', en: 'Signature ready — click the page to place it.' })
                  : t({ bn: 'ওপরে স্বাক্ষর তৈরি করুন — আঁকুন, টাইপ করুন বা আপলোড করুন।', en: 'Create a signature above — draw it, type it, or upload one.' })}
              </p>
              <p style={{ margin: '0', fontSize: 13, lineHeight: 1.7, color: 'var(--muted)' }}>
                {t({ bn: 'এটি চোখে দেখা ইলেকট্রনিক স্বাক্ষর — সার্টিফিকেটভিত্তিক ডিজিটাল স্বাক্ষর নয়, তাই জালিয়াতি-প্রমাণ সিল দেয় না।', en: 'This is a visible electronic signature — not a certificate-based digital signature, so it carries no tamper-proof seal.' })}
              </p>
            </div>
          ) : null}

          {mode === 'redact' ? (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.7 }}>
                {t({ bn: 'চিহ্নিত পাতা ডাউনলোডের সময় ছবি হয়ে যাবে — নিচের লেখা আর ফাইলে থাকবে না। চিহ্ন না দেওয়া পাতা হুবহু একই থাকবে।', en: 'Marked pages become pictures on download — the words underneath will no longer exist in the file. Unmarked pages stay exactly as they are.' })}
              </p>
              <p style={{ margin: '0', fontSize: 13, lineHeight: 1.7, color: 'var(--muted)' }}>
                {t({ bn: 'লুকানো তথ্য, বুকমার্ক বা সংযুক্তি মুছে যায় না — পাঠানোর আগে ফলাফলে মেটাডেটা সরানোর টুল চালান।', en: 'Hidden details, bookmarks and attachments are not removed — run the metadata remover on the result before sending it.' })}
              </p>
            </div>
          ) : null}

          {selected ? (
            <div style={{ marginTop: 14, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
              <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>
                {t({ bn: 'বাছাই করা জিনিস', en: 'Selected item' })}
              </p>
              <button
                type="button"
                style={{ ...navButtonStyle, borderColor: '#b3261e', color: '#b3261e' }}
                onClick={() => {
                  commit(removeItem(itemsRef.current, currentPage, selected.id));
                  setSelectedId(null);
                }}
              >
                {t({ bn: 'এই জিনিসটি মুছুন', en: 'Delete this item' })}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
