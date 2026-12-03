// Eduvelto — Graphing Calculator tool UI (3 Dec 2026, missing
// world-top tools batch 1).
//
// Function plotter: type f(x), the canvas plots the curve with axes
// + grid, zoom (buttons + wheel) and pan (drag), up to 3 functions in
// different colours, plus a table of values (x -5..5 step 1). Pure
// client-side math — the parser lives in src/lib/tools/graphing.ts
// and NEVER eval()s user input. No API, nothing uploaded.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle, errorStyle } from './eduToolUi';
import { parseFunction, formatTableValue, type FnOfX } from '../../lib/tools/graphing';

const FN_COLORS = ['#0d7a5f', '#b45309', '#166534'];
const FN_COLOR_NAMES = ['teal', 'amber', 'forest'];

interface View {
  cx: number;
  cy: number;
  scale: number; // pixels per unit
}

const DEFAULT_VIEW: View = { cx: 0, cy: 0, scale: 40 };

function gridStep(scale: number): number {
  // Keep grid lines at least ~40px apart.
  for (const step of [0.5, 1, 2, 5, 10, 20, 50, 100]) {
    if (step * scale >= 40) return step;
  }
  return 100;
}

export function GraphingCalculatorTool() {
  const { t } = useLanguage();
  const [exprs, setExprs] = useState<string[]>(['x^2', 'sin(x)', '']);
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ px: number; py: number; view: View } | null>(null);

  // Parse each non-empty expression; a bad one keeps its error message
  // and simply is not plotted (the other functions still draw).
  const parsed = useMemo(() => {
    return exprs.map((src) => {
      const trimmed = src.trim();
      if (trimmed === '') return { fn: null as FnOfX | null, error: '' };
      try {
        return { fn: parseFunction(trimmed), error: '' };
      } catch (err) {
        return { fn: null as FnOfX | null, error: err instanceof Error ? err.message : 'Invalid function.' };
      }
    });
  }, [exprs]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    const h = 320;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const toPx = (x: number) => w / 2 + (x - view.cx) * view.scale;
    const toPy = (y: number) => h / 2 - (y - view.cy) * view.scale;

    // Grid.
    const step = gridStep(view.scale);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 1;
    const x0 = view.cx - w / 2 / view.scale;
    const x1 = view.cx + w / 2 / view.scale;
    const y0 = view.cy - h / 2 / view.scale;
    const y1 = view.cy + h / 2 / view.scale;
    ctx.beginPath();
    for (let gx = Math.ceil(x0 / step) * step; gx <= x1; gx += step) {
      ctx.moveTo(toPx(gx), 0);
      ctx.lineTo(toPx(gx), h);
    }
    for (let gy = Math.ceil(y0 / step) * step; gy <= y1; gy += step) {
      ctx.moveTo(0, toPy(gy));
      ctx.lineTo(w, toPy(gy));
    }
    ctx.stroke();

    // Axes.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, toPy(0));
    ctx.lineTo(w, toPy(0));
    ctx.moveTo(toPx(0), 0);
    ctx.lineTo(toPx(0), h);
    ctx.stroke();

    // Tick labels.
    ctx.fillStyle = '#666';
    ctx.font = '11px system-ui, sans-serif';
    for (let gx = Math.ceil(x0 / step) * step; gx <= x1; gx += step) {
      if (Math.abs(gx) < 1e-9) continue;
      ctx.fillText(String(Math.round(gx * 100) / 100), toPx(gx) + 3, toPy(0) - 4);
    }
    for (let gy = Math.ceil(y0 / step) * step; gy <= y1; gy += step) {
      if (Math.abs(gy) < 1e-9) continue;
      ctx.fillText(String(Math.round(gy * 100) / 100), toPx(0) + 4, toPy(gy) - 3);
    }

    // Curves, one pixel column at a time; break the path across
    // asymptotes / undefined stretches so no vertical spike is drawn.
    parsed.forEach(({ fn }, i) => {
      if (!fn) return;
      ctx.strokeStyle = FN_COLORS[i];
      ctx.lineWidth = 2;
      ctx.beginPath();
      let penDown = false;
      let prevPy = 0;
      for (let px = 0; px <= w; px += 1) {
        const x = view.cx + (px - w / 2) / view.scale;
        const y = fn(x);
        if (!Number.isFinite(y)) {
          penDown = false;
          continue;
        }
        const py = toPy(y);
        if (!penDown || Math.abs(py - prevPy) > h * 2) {
          ctx.moveTo(px, py);
          penDown = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
    });
  }, [parsed, view]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [draw]);

  // Wheel zoom (non-passive so the page does not scroll while zooming).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      setView((v) => {
        const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2;
        const scale = Math.min(400, Math.max(5, v.scale * factor));
        // Keep the point under the cursor fixed while zooming.
        const wx = v.cx + (mx - rect.width / 2) / v.scale;
        const wy = v.cy - (my - rect.height / 2) / v.scale;
        return {
          scale,
          cx: wx - (mx - rect.width / 2) / scale,
          cy: wy + (my - rect.height / 2) / scale,
        };
      });
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    dragRef.current = { px: e.clientX, py: e.clientY, view };
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    setView({
      ...drag.view,
      cx: drag.view.cx - (e.clientX - drag.px) / drag.view.scale,
      cy: drag.view.cy + (e.clientY - drag.py) / drag.view.scale,
    });
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  function zoom(factor: number) {
    setView((v) => ({ ...v, scale: Math.min(400, Math.max(5, v.scale * factor)) }));
  }

  function setExpr(i: number, value: string) {
    setExprs((prev) => prev.map((p, j) => (j === i ? value : p)));
  }

  const activeCount = parsed.filter((p) => p.fn !== null).length;
  const tableRows = useMemo(() => {
    const fns = parsed.map((p) => p.fn);
    if (fns.every((f) => f === null)) return null;
    const rows: { x: number; ys: (number | null)[] }[] = [];
    for (let x = -5; x <= 5; x += 1) {
      rows.push({ x, ys: fns.map((f) => (f ? f(x) : null)) });
    }
    return rows;
  }, [parsed]);

  return (
    <ToolSection id="graphing-calculator-title" titleBn="গ্রাফিং ক্যালকুলেটর" titleEn="Graphing Calculator"
      descBn="f(x) লিখে গ্রাফ আঁকুন — অক্ষ, গ্রিড, জুম ও প্যানসহ। তিনটি ফাংশন একসাথে, মানের তালিকাসহ। সব হিসাব আপনার ব্রাউজারেই হয়।"
      descEn="Type f(x) and plot its graph — with axes, grid, zoom and pan. Up to three functions at once, plus a table of values. Everything is calculated in your browser.">
      <div style={gridStyle}>
        {exprs.map((expr, i) => (
          <div key={i}>
            <label style={labelStyle} htmlFor={`gc-fn-${i}`}>
              {t({ bn: `ফাংশন ${i + 1} — f(x) =`, en: `Function ${i + 1} — f(x) =` })}{' '}
              <span style={{ color: FN_COLORS[i] }}>●</span>
            </label>
            <input
              id={`gc-fn-${i}`}
              style={{ ...inputStyle, fontFamily: 'monospace' }}
              type="text"
              value={expr}
              placeholder={i === 0 ? 'x^2' : i === 1 ? 'sin(x)' : t({ bn: 'যেমন 2x+3', en: 'e.g. 2x+3' })}
              onChange={(e) => setExpr(i, e.target.value)}
            />
            {parsed[i].error ? <p style={errorStyle} role="alert">{parsed[i].error}</p> : null}
          </div>
        ))}
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'যা লেখা যায়: x, + − * / ^, বন্ধনী, sin cos tan, sqrt, log (১০ ভিত্তিক), ln, abs, e, pi — আর গুণ চিহ্ন ছাড়াই, যেমন 2x।',
          en: 'You can write: x, + − * / ^, brackets, sin cos tan, sqrt, log (base 10), ln, abs, e, pi — and multiply without a sign, like 2x.',
        })}
      </p>
      <div ref={wrapRef} style={{ marginTop: 14 }}>
        <canvas
          ref={canvasRef}
          height={320}
          style={{
            width: '100%',
            height: 320,
            display: 'block',
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--surface)',
            touchAction: 'none',
            cursor: 'grab',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          aria-label={t({ bn: 'ফাংশনের গ্রাফ', en: 'Function graph' })}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 40 }} onClick={() => zoom(1.25)}>
          {t({ bn: '+ জুম ইন', en: '+ Zoom in' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 40 }} onClick={() => zoom(1 / 1.25)}>
          {t({ bn: '− জুম আউট', en: '− Zoom out' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 40 }} onClick={() => setView(DEFAULT_VIEW)}>
          {t({ bn: 'রিসেট', en: 'Reset view' })}
        </button>
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'টেনে গ্রাফ সরান, মাউসের চাকা বা বোতামে জুম করুন।',
          en: 'Drag to move the graph, use the mouse wheel or the buttons to zoom.',
        })}
      </p>
      {activeCount === 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0 }}>{t({ bn: 'একটি সঠিক ফাংশন লিখলেই গ্রাফ এখানে আঁকা হবে।', en: 'Write a correct function and the graph will be drawn here.' })}</p>
        </div>
      ) : null}
      {tableRows ? (
        <div style={{ marginTop: 16, overflowX: 'auto' }}>
          <p style={labelStyle}>{t({ bn: 'মানের তালিকা (x −৫ থেকে ৫)', en: 'Table of values (x −5 to 5)' })}</p>
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
            <thead>
              <tr>
                <th style={{ border: '1px solid var(--line)', padding: '6px 8px', textAlign: 'left' }}>x</th>
                {parsed.map((p, i) => (
                  p.fn ? (
                    <th key={i} style={{ border: '1px solid var(--line)', padding: '6px 8px', textAlign: 'left', color: FN_COLORS[i] }}>
                      f{i + 1}(x)
                    </th>
                  ) : null
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={row.x}>
                  <td style={{ border: '1px solid var(--line)', padding: '6px 8px' }}>{row.x}</td>
                  {row.ys.map((y, i) => (
                    y !== null ? (
                      <td key={i} style={{ border: '1px solid var(--line)', padding: '6px 8px' }}>{formatTableValue(y)}</td>
                    ) : null
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p style={noteStyle}>{t({ bn: '“—” মানে ওই x-এ মান নেই (যেমন ঋণাত্মক সংখ্যার বর্গমূল)।', en: '“—” means there is no value at that x (for example, the square root of a negative number).' })}</p>
        </div>
      ) : null}
      <p style={noteStyle}>{t({ bn: `রং: ${FN_COLOR_NAMES.join(', ')} — যতগুলো ফাংশন লেখা আছে ততগুলো রেখা।`, en: `Colours: ${FN_COLOR_NAMES.join(', ')} — one line per function you entered.` })}</p>
    </ToolSection>
  );
}
