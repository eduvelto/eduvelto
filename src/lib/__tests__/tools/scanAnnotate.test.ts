// Scanner annotations — render pass unit tests (v0.2.8, Phase 2).
// A recording fake 2D context proves each kind draws the right
// calls in working-view coordinates; the real canvas behaviour is
// covered by the live probe (annotation survives PDF + JPG export).
import { describe, it, expect } from 'vitest';
import {
  drawScanAnnotations,
  isDrawableAnnotation,
  makeAnnotationId,
  type ScanAnnotation,
} from '../../tools/scanAnnotate';

interface Call {
  method: string;
  args: unknown[];
}

function fakeCtx(): { ctx: CanvasRenderingContext2D; calls: Call[] } {
  const calls: Call[] = [];
  const ctx = new Proxy(
    {},
    {
      get: (_t, prop: string | symbol) => {
        if (prop === 'lineWidth') return 1;
        return (...args: unknown[]) => {
          calls.push({ method: String(prop), args });
        };
      },
      set: (_t, prop: string | symbol, value: unknown) => {
        calls.push({ method: `set:${String(prop)}`, args: [value] });
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

function hasCall(calls: Call[], method: string): boolean {
  return calls.some((c) => c.method === method);
}

function ann(over: Partial<ScanAnnotation> = {}): ScanAnnotation {
  return {
    id: makeAnnotationId(),
    kind: 'pen',
    points: [
      { x: 0.1, y: 0.1 },
      { x: 0.2, y: 0.2 },
    ],
    color: '#dc2626',
    size: 0.01,
    ...over,
  };
}

describe('isDrawableAnnotation', () => {
  it('needs 2 points for pen/highlight/rect/arrow/signature', () => {
    expect(isDrawableAnnotation(ann({ points: [{ x: 0.1, y: 0.1 }] }))).toBe(false);
    expect(isDrawableAnnotation(ann())).toBe(true);
    expect(isDrawableAnnotation(ann({ kind: 'rect' }))).toBe(true);
    expect(isDrawableAnnotation(ann({ kind: 'text', points: [{ x: 0.1, y: 0.1 }], text: '  ' }))).toBe(false);
    expect(isDrawableAnnotation(ann({ kind: 'text', points: [{ x: 0.1, y: 0.1 }], text: 'Hi' }))).toBe(true);
  });
});

describe('drawScanAnnotations', () => {
  it('draws a pen stroke as a path in pixel coordinates', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(ctx, [ann()], 1000, 500);
    expect(hasCall(calls, 'beginPath')).toBe(true);
    expect(hasCall(calls, 'moveTo')).toBe(true);
    expect(hasCall(calls, 'lineTo')).toBe(true);
    expect(hasCall(calls, 'stroke')).toBe(true);
    const moveTo = calls.find((c) => c.method === 'moveTo');
    expect(moveTo?.args).toEqual([100, 50]);
  });

  it('draws highlight with translucent alpha and a thick line', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(ctx, [ann({ kind: 'highlight', size: 0.03 })], 1000, 500);
    const alpha = calls.find((c) => c.method === 'set:globalAlpha');
    expect(alpha?.args).toEqual([0.35]);
    const width = calls.find((c) => c.method === 'set:lineWidth');
    expect(width?.args).toEqual([30]);
  });

  it('draws a rect with strokeRect at the normalised box', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(
      ctx,
      [ann({ kind: 'rect', points: [{ x: 0.1, y: 0.2 }, { x: 0.4, y: 0.6 }] })],
      1000,
      500,
    );
    const rect = calls.find((c) => c.method === 'strokeRect');
    expect(rect?.args).toEqual([100, 100, 300, 200]);
  });

  it('draws an arrow as a line plus a filled head', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(ctx, [ann({ kind: 'arrow' })], 1000, 500);
    expect(hasCall(calls, 'lineTo')).toBe(true);
    expect(hasCall(calls, 'fill')).toBe(true);
  });

  it('draws text with fillText at the anchor', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(
      ctx,
      [ann({ kind: 'text', points: [{ x: 0.5, y: 0.25 }], text: 'Hello', size: 0.04 })],
      1000,
      500,
    );
    const text = calls.find((c) => c.method === 'fillText');
    expect(text?.args[0]).toBe('Hello');
    expect(text?.args[1]).toBe(500);
    expect(text?.args[2]).toBe(125);
  });

  it('draws a signature only when its image resolves', () => {
    const { ctx, calls } = fakeCtx();
    const img = { naturalWidth: 100, naturalHeight: 40 } as unknown as CanvasImageSource;
    drawScanAnnotations(
      ctx,
      [ann({ kind: 'signature', points: [{ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.2 }], signatureId: 'sig-1' })],
      1000,
      500,
      new Map([['sig-1', img]]),
    );
    const drawn = calls.find((c) => c.method === 'drawImage');
    expect(drawn?.args[0]).toBe(img);
    expect(drawn?.args.slice(1)).toEqual([100, 50, 300, 50]);
  });

  it('skips a signature whose id has no image', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(
      ctx,
      [ann({ kind: 'signature', points: [{ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.2 }], signatureId: 'missing' })],
      1000,
      500,
      new Map(),
    );
    expect(hasCall(calls, 'drawImage')).toBe(false);
  });

  it('skips undrawable annotations and draws nothing on a zero-size page', () => {
    const { ctx, calls } = fakeCtx();
    drawScanAnnotations(ctx, [ann({ points: [] })], 1000, 500);
    expect(calls).toEqual([]);
    drawScanAnnotations(ctx, [ann()], 0, 0);
    expect(calls).toEqual([]);
  });
});
