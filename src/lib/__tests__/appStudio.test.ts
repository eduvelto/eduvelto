// Unit tests for the Edu Studio core (v0.2.8): model, history,
// render, serialise, templates, fonts and draft autosave — all pure,
// no React, no DOM.

import { describe, expect, it, vi } from 'vitest';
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
  fitRect,
  hitTestLayer,
  loadStudioDraft,
  mockupLayout,
  moveLayer,
  parseChartText,
  parseTableText,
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
  studioImageFilterString,
  tableToText,
  undoHistory,
  updateLayer,
  wrapText,
  type StudioDesign,
  type StudioStorage,
} from '../appStudio';
import { findStudioTemplate, STUDIO_TEMPLATES } from '../appStudioTemplates';
import {
  isStudioFont,
  loadStudioFont,
  STUDIO_FONTS,
  STUDIO_FONT_GROUPS,
} from '../appStudioFonts';

/** Minimal 2D-context stub that records calls (no node-canvas here). */
function stubCtx() {
  const gradient = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    ellipse: vi.fn(),
    arc: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    measureText: vi.fn((s: string) => ({ width: s.length * 24 })),
    fillStyle: '',
    strokeStyle: '',
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    textBaseline: 'top' as CanvasTextBaseline,
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt' as CanvasLineCap,
    translate: vi.fn(),
    clip: vi.fn(),
    rotate: vi.fn(),
    filter: '',
  };
}

function memoryStorage(): StudioStorage & { store: Record<string, string> } {
  const store: Record<string, string> = {};
  return {
    store,
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
    removeItem: (k: string) => {
      delete store[k];
    },
  };
}

describe('Studio design model', () => {
  it('creates a Poster design with a gradient background and no layers', () => {
    const d = createDesign();
    expect(d.name).toBe('Untitled Design');
    expect(d.size).toEqual({ w: 1080, h: 1350, label: 'Poster' });
    expect(d.background.type).toBe('gradient');
    expect(d.layers).toEqual([]);
    expect(STUDIO_SIZES.map((s) => s.label)).toEqual(['Poster', 'Square', 'Story', 'Banner']);
    expect(STUDIO_SIZES[3]).toEqual({ w: 1200, h: 628, label: 'Banner' });
  });

  it('adds, updates, duplicates, moves, hides and removes layers (pure)', () => {
    const base = createDesign();
    const text = createTextLayer({ text: 'Hello' });
    const shape = createShapeLayer('rect');
    const d1 = addLayer(addLayer(base, text), shape);
    expect(base.layers).toEqual([]);
    expect(d1.layers).toHaveLength(2);

    const d2 = updateLayer(d1, text.id, { text: 'Hello world' });
    expect((findLayer(d2, text.id) as { text: string }).text).toBe('Hello world');
    expect(findLayer(d1, text.id)).not.toBeNull();

    const d3 = duplicateLayer(d2, text.id);
    expect(d3.layers).toHaveLength(3);
    expect(d3.layers[1].id).not.toBe(text.id);
    expect((d3.layers[1] as { text: string }).text).toBe('Hello world');

    const d4 = moveLayer(d3, text.id, 'up');
    expect(d4.layers[1].id).toBe(text.id);
    const d5 = moveLayer(d4, text.id, 'down');
    expect(d5.layers[0].id).toBe(text.id);
    // Moving the bottom layer down / the top layer up is a no-op.
    expect(moveLayer(d5, text.id, 'down')).toBe(d5);

    const d6 = setLayerVisible(d5, text.id, false);
    expect(findLayer(d6, text.id)?.visible).toBe(false);
    const d7 = removeLayer(d6, text.id);
    expect(d7.layers).toHaveLength(2);
    expect(findLayer(d7, text.id)).toBeNull();
    expect(findLayer(d7, 'nope')).toBeNull();
  });

  it('hit-tests the topmost visible layer only', () => {
    const a = createShapeLayer('rect', { x: 0, y: 0, w: 200, h: 200 });
    const b = createTextLayer({ text: 'Top', x: 50, y: 50, w: 200, h: 100 });
    const d = addLayer(addLayer(createDesign(), a), b);
    expect(hitTestLayer(d, 60, 60)?.id).toBe(b.id);
    expect(hitTestLayer(d, 10, 10)?.id).toBe(a.id);
    expect(hitTestLayer(d, 900, 900)).toBeNull();
    const hidden = setLayerVisible(d, b.id, false);
    expect(hitTestLayer(hidden, 60, 60)?.id).toBe(a.id);
  });

  it('fits layers inside a smaller canvas on size change', () => {
    const layer = createShapeLayer('rect', { x: 1000, y: 1300, w: 400, h: 400 });
    const d = fitLayersInside({ ...addLayer(createDesign(), layer), size: STUDIO_SIZES[1] });
    expect(d.layers[0].x).toBeLessThanOrEqual(1080 - 40);
    expect(d.layers[0].w).toBeLessThanOrEqual(1080);
    expect(d.layers[0].h).toBeLessThanOrEqual(1080);
  });

  it('makes stickers as emoji text layers', () => {
    const s = createStickerLayer('🎂');
    expect(s.kind).toBe('text');
    expect(s.text).toBe('🎂');
    expect(s.size).toBe(120);
  });

  it('makes image layers with a data-URL source', () => {
    const img = createImageLayer('data:image/png;base64,xxx');
    expect(img.kind).toBe('image');
    expect(img.src).toBe('data:image/png;base64,xxx');
  });
});

describe('Studio history (undo/redo)', () => {
  it('undoes and redoes committed edits; empty stacks are no-ops', () => {
    const d0 = createDesign();
    let h = createHistory(d0);
    expect(canUndo(h)).toBe(false);
    expect(canRedo(h)).toBe(false);
    expect(undoHistory(h).design).toBeNull();
    expect(redoHistory(h).design).toBeNull();

    const d1 = addLayer(d0, createTextLayer({ text: 'One' }));
    h = pushHistory(h, d1);
    expect(canUndo(h)).toBe(true);
    const d2 = addLayer(d1, createTextLayer({ text: 'Two' }));
    h = pushHistory(h, d2);

    const u1 = undoHistory(h);
    expect(u1.design?.layers).toHaveLength(1);
    expect(canRedo(u1.history)).toBe(true);
    const u2 = undoHistory(u1.history);
    expect(u2.design?.layers).toHaveLength(0);
    expect(canUndo(u2.history)).toBe(false);

    const r1 = redoHistory(u2.history);
    expect(r1.design?.layers).toHaveLength(1);
    // A new edit clears the redo stack.
    const h2 = pushHistory(r1.history, addLayer(r1.design as StudioDesign, createTextLayer({ text: 'Three' })));
    expect(canRedo(h2)).toBe(false);
  });

  it('caps the snapshot stack at 50', () => {
    let h = createHistory(createDesign());
    for (let i = 0; i < 60; i++) {
      h = pushHistory(h, addLayer(createDesign(), createTextLayer({ text: `L${i}` })));
    }
    expect(h.past.length).toBe(50);
  });
});

describe('Studio serialise / deserialise', () => {
  it('round-trips a design with text, shape and image layers', () => {
    const d = addLayer(
      addLayer(addLayer(createDesign('My Poster'), createTextLayer({ text: 'শিক্ষা', font: 'Hind Siliguri' })), createShapeLayer('star')),
      createImageLayer('data:image/png;base64,abc'),
    );
    const back = deserialiseDesign(serialiseDesign(d));
    expect(back).not.toBeNull();
    expect(back?.name).toBe('My Poster');
    expect(back?.layers).toHaveLength(3);
    expect(back?.layers[0].kind).toBe('text');
  });

  it('rejects garbage and repairs a missing background', () => {
    expect(deserialiseDesign('not json')).toBeNull();
    expect(deserialiseDesign('{"name": 1, "layers": []}')).toBeNull();
    const partial = deserialiseDesign('{"name":"X","layers":[]}');
    expect(partial?.background.type).toBe('gradient');
    expect(partial?.size.label).toBe('Poster');
  });

  it('builds a dated, file-safe export name', () => {
    const name = studioExportFileName(createDesign('My Poster'), 'png');
    expect(name).toMatch(/^My Poster-\d{4}-\d{2}-\d{2}\.png$/);
    expect(studioExportFileName(createDesign('a/b:c'), 'pdf')).toMatch(/^a-b-c-\d{4}-\d{2}-\d{2}\.pdf$/);
  });
});

describe('Studio render', () => {
  it('draws background, text, shapes and images without throwing', () => {
    const ctx = stubCtx();
    const images = new Map([['data:image/png;base64,abc', { width: 10, height: 10 } as unknown as CanvasImageSource]]);
    const d = addLayer(
      addLayer(
        addLayer(createDesign(), createTextLayer({ text: 'শিক্ষা বিজ্ঞান', font: 'Hind Siliguri', size: 48 })),
        createShapeLayer('circle', { fill: '#ec4899' }),
      ),
      createImageLayer('data:image/png;base64,abc'),
    );
    expect(() => renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1, { get: (s) => images.get(s) ?? null })).not.toThrow();
    expect(ctx.fillText).toHaveBeenCalled();
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    expect(ctx.createLinearGradient).toHaveBeenCalled();
  });

  it('skips hidden layers and unloaded images', () => {
    const ctx = stubCtx();
    const hidden = createTextLayer({ text: 'Hidden' });
    const d = setLayerVisible(addLayer(addLayer(createDesign(), hidden), createImageLayer('data:missing')), hidden.id, false);
    expect(() => renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1, { get: () => null })).not.toThrow();
    expect(ctx.fillText).not.toHaveBeenCalled();
    expect(ctx.drawImage).not.toHaveBeenCalled();
  });

  it('paints a solid background without a gradient', () => {
    const ctx = stubCtx();
    const d = { ...createDesign(), background: { type: 'solid', color: '#ffffff' } as const };
    renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1);
    expect(ctx.createLinearGradient).not.toHaveBeenCalled();
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('wraps long text to the layer width', () => {
    const ctx = stubCtx();
    const lines = wrapText(ctx as unknown as CanvasRenderingContext2D, 'one two three four five', 100, 40);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(' ')).toBe('one two three four five');
  });

  it('transparent render skips the background fill (alpha is kept)', () => {
    const ctx = stubCtx();
    const d = addLayer(createDesign(), createTextLayer({ text: 'Hello' }));
    renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1, undefined, {
      transparent: true,
    });
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.fillRect).not.toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it('opaque render fills the background (default)', () => {
    const ctx = stubCtx();
    renderDesign(ctx as unknown as CanvasRenderingContext2D, createDesign(), 1);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('applies an image layer filter via ctx.filter and resets it', () => {
    const ctx = stubCtx();
    const images = new Map([['data:img', { width: 10, height: 10 } as unknown as CanvasImageSource]]);
    const layer = createImageLayer('data:img', {
      filter: { ...DEFAULT_STUDIO_IMAGE_FILTER, brightness: 120, grayscale: 50 },
    });
    const d = addLayer(createDesign(), layer);
    renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1, { get: (s) => images.get(s) ?? null });
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    // The filter was set for the draw and reset to 'none' afterwards.
    expect(ctx.filter).toBe('none');
  });

  it('leaves ctx.filter untouched for a default-filter image', () => {
    const ctx = stubCtx();
    const images = new Map([['data:img', { width: 10, height: 10 } as unknown as CanvasImageSource]]);
    const d = addLayer(createDesign(), createImageLayer('data:img'));
    renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1, { get: (s) => images.get(s) ?? null });
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    expect(ctx.filter).toBe('');
  });
});

describe('Studio image filters (pure)', () => {
  it('default filter is the empty string', () => {
    expect(studioImageFilterString(undefined)).toBe('');
    expect(studioImageFilterString(null)).toBe('');
    expect(studioImageFilterString(DEFAULT_STUDIO_IMAGE_FILTER)).toBe('');
  });

  it('builds a canvas filter string from non-default values only', () => {
    expect(
      studioImageFilterString({ brightness: 120, contrast: 100, saturate: 80, grayscale: 0, sepia: 30 }),
    ).toBe('brightness(1.2) saturate(0.8) sepia(0.3)');
    expect(
      studioImageFilterString({ brightness: 100, contrast: 100, saturate: 100, grayscale: 100, sepia: 0 }),
    ).toBe('grayscale(1)');
  });

  it('sanitises corrupt values instead of breaking the render', () => {
    // NaN brightness falls back to 100 (omitted); 500 contrast clamps
    // to 200; -20 saturate clamps to 0 (still non-default, so kept).
    expect(
      studioImageFilterString({ brightness: NaN, contrast: 500, saturate: -20, grayscale: 0, sepia: 0 } as never),
    ).toBe('contrast(2) saturate(0)');
    expect(studioImageFilterString('sepia' as never)).toBe('');
  });
});

describe('Studio multi-size fit (pure)', () => {
  it('fitRect scales to fit, centred, never cropped', () => {
    // Poster 1080×1350 into Square 1080×1080: height binds.
    const f = fitRect(1080, 1350, 1080, 1080);
    expect(f.scale).toBeCloseTo(0.8, 6);
    expect(f.w).toBeCloseTo(864, 6);
    expect(f.h).toBe(1080);
    expect(f.dx).toBeCloseTo(108, 6);
    expect(f.dy).toBe(0);
    // Square into Story 1080×1920: width binds, centred vertically.
    const g = fitRect(1080, 1080, 1080, 1920);
    expect(g.scale).toBe(1);
    expect(g.dx).toBe(0);
    expect(g.dy).toBe(420);
    // Same size: identity.
    expect(fitRect(1200, 628, 1200, 628)).toEqual({ scale: 1, dx: 0, dy: 0, w: 1200, h: 628 });
  });

  it('fitRect throws on non-positive dimensions', () => {
    expect(() => fitRect(0, 100, 100, 100)).toThrow();
    expect(() => fitRect(100, 100, -5, 100)).toThrow();
  });

  it('renderDesignFitted fills the target background and centres the design', () => {
    const ctx = stubCtx();
    const d = addLayer(createDesign(), createTextLayer({ text: 'Hello' }));
    const target = STUDIO_SIZES[1]; // Square 1080×1080
    renderDesignFitted(ctx as unknown as CanvasRenderingContext2D, d, target);
    // Background covers the whole target (gradient rect).
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 1080, 1080);
    // Layers are translated to the centred offset (dx=108, dy=0).
    expect(ctx.translate).toHaveBeenCalledWith(108, 0);
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it('renderDesignFitted into every studio size without throwing', () => {
    for (const target of STUDIO_SIZES) {
      const ctx = stubCtx();
      const d = addLayer(
        addLayer(createDesign(), createTextLayer({ text: 'T' })),
        createShapeLayer('rect'),
      );
      expect(() =>
        renderDesignFitted(ctx as unknown as CanvasRenderingContext2D, d, target),
      ).not.toThrow();
      expect(ctx.fillText).toHaveBeenCalled();
    }
  });

  it('multi-size export names carry the size label', () => {
    const d = createDesign('My Poster');
    expect(studioExportFileName(d, 'png', 'Square')).toMatch(/^My Poster-\d{4}-\d{2}-\d{2}-Square\.png$/);
    expect(studioExportFileName(d, 'png')).toMatch(/^My Poster-\d{4}-\d{2}-\d{2}\.png$/);
  });
});

describe('Studio templates', () => {
  it('ships 36 valid templates, each round-tripping through serialise', () => {
    expect(STUDIO_TEMPLATES).toHaveLength(36);
    expect(STUDIO_TEMPLATES.map((t) => t.id)).toEqual([
      'exam-notice',
      'edu-fest',
      'facebook-cover',
      'birthday',
      'quote-card',
      'coaching-notice',
      'admission-notice',
      'result-celebration',
      'job-circular',
      'book-cover',
      'eid-poster',
      'coaching-banner',
      'ramadan-greeting',
      'pohela-boishakh',
      'independence-day',
      'victory-day',
      'teachers-day',
      'sale-offer',
      'new-course',
      'webinar-invite',
      'certificate',
      'class-routine',
      'marks-chart',
      'result-sheet',
      'youtube-thumbnail',
      'instagram-story',
      'science-fair',
      'sports-day',
      'scholarship-notice',
      'tuition-offer',
      'study-tips',
      'mothers-day',
      'new-year',
      'business-card',
      'price-list',
      'id-card',
    ]);
    for (const t of STUDIO_TEMPLATES) {
      expect(t.design.layers.length).toBeGreaterThan(0);
      const back = deserialiseDesign(serialiseDesign(t.design));
      expect(back?.layers.length).toBe(t.design.layers.length);
      expect(back?.size).toEqual(t.design.size);
    }
    // Home cards link to these two ids.
    expect(findStudioTemplate('exam-notice')?.name).toBe('Exam Notice Poster');
    expect(findStudioTemplate('facebook-cover')?.name).toBe('Facebook Cover Design');
    expect(findStudioTemplate('nope')).toBeNull();
  });

  it('every template renders (background + all layers) without throwing', () => {
    for (const t of STUDIO_TEMPLATES) {
      const ctx = stubCtx();
      expect(() =>
        renderDesign(ctx as unknown as CanvasRenderingContext2D, t.design, 1),
      ).not.toThrow();
      // A background fill happened (solid rect or gradient rect).
      expect(ctx.fillRect).toHaveBeenCalled();
    }
  });
});

describe('Studio draw/table/chart layers (D12)', () => {
  it('draw layer normalises points into its bounding box', () => {
    const l = createDrawLayer([{ x: 100, y: 200 }, { x: 300, y: 200 }, { x: 300, y: 400 }], '#ff0000', 10);
    expect([l.x, l.y, l.w, l.h]).toEqual([100, 200, 200, 200]);
    expect(l.points).toEqual([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }]);
    const dot = createDrawLayer([{ x: 50, y: 50 }]);
    expect(dot.w).toBeGreaterThanOrEqual(8);
  });

  it('table/chart text round-trips and ragged input is padded', () => {
    expect(parseTableText('A | B\n1')).toEqual([['A', 'B'], ['1', '']]);
    expect(tableToText([['A', 'B'], ['1', '2']])).toBe('A | B\n1 | 2');
    expect(parseTableText('')).toEqual([['']]);
    expect(parseChartText('English: 78\nMaths 92\nno number')).toEqual([
      { label: 'English', value: 78 },
      { label: 'Maths', value: 92 },
    ]);
    expect(chartToText([{ label: 'ICT', value: 95 }])).toBe('ICT: 95');
    expect(parseChartText('')).toEqual([{ label: 'Item', value: 0 }]);
  });

  it('draw/table/chart layers render and survive serialise round-trip', () => {
    const d = createDesign();
    d.layers = [
      createDrawLayer([{ x: 10, y: 10 }, { x: 200, y: 150 }]),
      createTableLayer(),
      createChartLayer(),
    ];
    const ctx = stubCtx();
    expect(() => renderDesign(ctx as unknown as CanvasRenderingContext2D, d, 1)).not.toThrow();
    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
    const back = deserialiseDesign(serialiseDesign(d));
    expect(back?.layers.map((l) => l.kind)).toEqual(['draw', 'table', 'chart']);
  });
});

describe('Studio bulk create + mockup (D12)', () => {
  it('bulk variants replace the headline per line, capped at 20', () => {
    const d = createDesign('Poster');
    d.layers = [
      createTextLayer({ text: 'Small', size: 30 }),
      createTextLayer({ text: 'Headline', size: 90 }),
    ];
    const v = bulkDesignVariants(d, [' One ', '', 'Two']);
    expect(v).toHaveLength(2);
    expect(v[0].layers.map((l) => (l.kind === 'text' ? l.text : ''))).toEqual(['Small', 'One']);
    expect(v[1].name).toBe('Poster 2');
    expect(bulkDesignVariants(d, Array(30).fill('x'))).toHaveLength(20);
    expect(bulkDesignVariants(createDesign(), ['A'])[0].layers).toEqual([]);
  });

  it('mockup layout centres a phone on a 1080x1350 canvas and renders', () => {
    const { canvas, phone, screen } = mockupLayout();
    expect(canvas).toEqual({ w: 1080, h: 1350, label: 'Mockup' });
    expect(phone.x + phone.w / 2).toBe(540);
    expect(screen.w).toBeLessThan(phone.w);
    const d = createDesign();
    d.layers = [createTextLayer({ text: 'Hi', size: 80 })];
    const ctx = stubCtx();
    expect(() =>
      renderDesignMockup(ctx as unknown as CanvasRenderingContext2D, d),
    ).not.toThrow();
    expect(ctx.clip).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
  });
});

describe('Studio fonts', () => {
  it('catalogues 29 fonts in groups, every one with a bundled weight', () => {
    expect(STUDIO_FONTS).toHaveLength(29);
    expect(STUDIO_FONT_GROUPS).toContain('Bangla');
    expect(STUDIO_FONT_GROUPS).toContain('English');
    expect(STUDIO_FONTS.filter((f) => f.group === 'Bangla')).toHaveLength(9);
    for (const f of STUDIO_FONTS) {
      expect(f.bundledWeights.length).toBeGreaterThan(0);
      expect(f.sample.length).toBeGreaterThan(0);
    }
    expect(isStudioFont('Hind Siliguri')).toBe(true);
    expect(isStudioFont('Comic Sans')).toBe(false);
  });

  it('loadStudioFont never throws without a FontFace API', async () => {
    await expect(loadStudioFont('Hind Siliguri', true, 48)).resolves.toBe(false);
  });
});

describe('Studio draft autosave', () => {
  it('saves and loads a draft, and clears it', () => {
    const storage = memoryStorage();
    const d = addLayer(createDesign('Draft'), createTextLayer({ text: 'Keep me' }));
    expect(saveStudioDraft(d, storage)).toBe(true);
    const back = loadStudioDraft(storage);
    expect(back?.name).toBe('Draft');
    expect(back?.layers).toHaveLength(1);
    clearStudioDraft(storage);
    expect(loadStudioDraft(storage)).toBeNull();
  });

  it('retries without image pixels when storage is full', () => {
    const storage = memoryStorage();
    const realSet = storage.setItem;
    storage.setItem = (k: string, v: string) => {
      // Quota: refuse any value carrying image pixels.
      if (v.includes('data:image')) throw new Error('QuotaExceededError');
      realSet(k, v);
    };
    const d = addLayer(createDesign(), createImageLayer(`data:image/png;base64,${'A'.repeat(500)}`));
    expect(saveStudioDraft(d, storage)).toBe(true);
    const back = loadStudioDraft(storage);
    expect(back?.layers).toHaveLength(1);
    expect((back?.layers[0] as { src: string }).src).toBe('');
  });

  it('never throws on broken storage', () => {
    const broken: StudioStorage = {
      getItem: () => {
        throw new Error('nope');
      },
      setItem: () => {
        throw new Error('nope');
      },
      removeItem: () => {
        throw new Error('nope');
      },
    };
    expect(saveStudioDraft(createDesign(), broken)).toBe(false);
    expect(loadStudioDraft(broken)).toBeNull();
    expect(() => clearStudioDraft(broken)).not.toThrow();
    expect(loadStudioDraft(null)).toBeNull();
    expect(saveStudioDraft(createDesign(), null)).toBe(false);
  });
});
