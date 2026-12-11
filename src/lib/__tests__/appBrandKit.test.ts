// Eduvelto app — Brand Kit (held bundle, 11 Dec 2026): local-only
// save/load round-trip + pure apply-to-design. No React, no DOM,
// no IndexedDB here (the logo store is tested in
// appDocumentLibrary.test.ts).

import { describe, expect, it } from 'vitest';
import {
  applyBrandKitToDesign,
  BRAND_KIT_KEY,
  defaultBrandKit,
  headlineLayers,
  loadBrandKit,
  sanitizeBrandKit,
  saveBrandKit,
  type BrandKit,
  type BrandKitStorage,
} from '../appBrandKit';
import {
  addLayer,
  createDesign,
  createShapeLayer,
  createTextLayer,
  type StudioDesign,
  type StudioTextLayer,
} from '../appStudio';

function memoryStorage(): BrandKitStorage & { store: Record<string, string> } {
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

const LOGO = 'data:image/png;base64,LOGO';

function kit(): BrandKit {
  return {
    name: 'Eduvelto',
    colors: ['#2563eb', '#7c3aed', '#fbbf24'],
    headingFont: 'Poppins',
    bodyFont: 'Hind Siliguri',
  };
}

function designWithTexts(): StudioDesign {
  return addLayer(
    addLayer(
      addLayer(createDesign('Test'), createTextLayer({ text: 'Big Headline', size: 96 })),
      createTextLayer({ text: 'Small body text', size: 34, y: 400 }),
    ),
    createShapeLayer('rect'),
  );
}

describe('Brand Kit save/load', () => {
  it('round-trips through localStorage under its own key', () => {
    const storage = memoryStorage();
    expect(loadBrandKit(storage)).toBeNull();
    expect(saveBrandKit(kit(), storage)).toBe(true);
    expect(storage.store[BRAND_KIT_KEY]).toContain('Eduvelto');
    const back = loadBrandKit(storage);
    expect(back).toEqual(kit());
  });

  it('sanitises bad colours and unknown fonts back to defaults', () => {
    const dirty = sanitizeBrandKit({
      name: '  My Brand  ',
      colors: ['not-a-colour', '#2563eb', '#zzzzzz'],
      headingFont: 'Not A Font',
      bodyFont: 'Poppins',
    });
    expect(dirty.name).toBe('My Brand');
    expect(dirty.colors).toEqual(['#2563eb', '#7c3aed']);
    expect(dirty.headingFont).toBe('Poppins');
    expect(dirty.bodyFont).toBe('Poppins');
    expect(sanitizeBrandKit(null)).toEqual(defaultBrandKit());
    expect(sanitizeBrandKit('garbage')).toEqual(defaultBrandKit());
  });

  it('never throws on broken storage', () => {
    const broken: BrandKitStorage = {
      getItem: () => {
        throw new Error('no storage');
      },
      setItem: () => {
        throw new Error('no storage');
      },
      removeItem: () => {
        throw new Error('no storage');
      },
    };
    expect(saveBrandKit(kit(), broken)).toBe(false);
    expect(loadBrandKit(broken)).toBeNull();
  });
});

describe('applyBrandKitToDesign (pure)', () => {
  it('sets the gradient, headline font + accent, body font', () => {
    const d = designWithTexts();
    const next = applyBrandKitToDesign(d, kit());
    expect(next.background).toEqual({ type: 'gradient', from: '#2563eb', to: '#7c3aed' });
    const texts = next.layers.filter((l): l is StudioTextLayer => l.kind === 'text');
    expect(texts).toHaveLength(2);
    const headline = texts.find((l) => l.text === 'Big Headline');
    const body = texts.find((l) => l.text === 'Small body text');
    expect(headline?.font).toBe('Poppins');
    expect(headline?.color).toBe('#fbbf24');
    expect(body?.font).toBe('Hind Siliguri');
    // Nothing moved or deleted; shapes untouched.
    expect(next.layers).toHaveLength(3);
    expect(next.layers[2].kind).toBe('shape');
    expect(d.background.type).toBe('gradient');
  });

  it('without an accent colour the headline keeps its colour', () => {
    const d = designWithTexts();
    const next = applyBrandKitToDesign(d, { ...kit(), colors: ['#2563eb', '#7c3aed'] });
    const headline = next.layers.find(
      (l): l is StudioTextLayer => l.kind === 'text' && l.text === 'Big Headline',
    );
    expect(headline?.color).toBe('#ffffff');
  });

  it('adds the logo once, top-left — applying twice does not stack it', () => {
    const d = designWithTexts();
    const once = applyBrandKitToDesign(d, kit(), LOGO);
    const logos = once.layers.filter((l) => l.kind === 'image');
    expect(logos).toHaveLength(1);
    expect(logos[0].x).toBe(40);
    expect(logos[0].y).toBe(40);
    const twice = applyBrandKitToDesign(once, kit(), LOGO);
    expect(twice.layers.filter((l) => l.kind === 'image')).toHaveLength(1);
  });

  it('no logo supplied means no image layer is added', () => {
    const d = designWithTexts();
    expect(applyBrandKitToDesign(d, kit()).layers).toHaveLength(3);
    expect(applyBrandKitToDesign(d, kit(), null).layers).toHaveLength(3);
  });

  it('headlineLayers picks the largest text layer(s)', () => {
    const d = designWithTexts();
    expect(headlineLayers(d).map((l) => l.text)).toEqual(['Big Headline']);
    expect(headlineLayers(createDesign())).toEqual([]);
  });

  it('is pure — the input design is not mutated', () => {
    const d = designWithTexts();
    const before = JSON.stringify(d);
    applyBrandKitToDesign(d, kit(), LOGO);
    expect(JSON.stringify(d)).toBe(before);
  });
});
