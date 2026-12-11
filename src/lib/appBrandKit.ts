// Eduvelto app — Edu Studio Brand Kit (held bundle, 11 Dec 2026).
//
// A local-only brand kit: brand name + 2–3 brand colours + heading /
// body font picks (from the bundled 29) + a logo image. No cloud, no
// sync, no new Firestore collection — the small fields live in
// localStorage (same quota-safe pattern as the draft autosave), the
// logo bytes live in the `brand` store of the on-device
// `eduvelto-scanner` IndexedDB database (see appDocumentLibrary.ts).
//
// Apply (applyBrandKitToDesign, pure): background gradient from
// colour 1 → colour 2; the biggest text layer(s) take the heading
// font and, when a third colour is set, the accent colour; every
// other text layer takes the body font; the logo (when supplied as a
// data URL) is added as an image layer in the top-left corner.

import {
  createImageLayer,
  type StudioDesign,
  type StudioTextLayer,
} from './appStudio';
import { isStudioFont } from './appStudioFonts';

export const BRAND_KIT_KEY = 'eduvelto-brand-kit-v1';

export interface BrandKit {
  /** Brand / business name. */
  name: string;
  /** 2–3 hex colours: [primary, secondary, accent?]. */
  colors: string[];
  /** Heading font — must be one of the 29 bundled studio fonts. */
  headingFont: string;
  /** Body font — must be one of the 29 bundled studio fonts. */
  bodyFont: string;
}

export function defaultBrandKit(): BrandKit {
  return {
    name: '',
    colors: ['#2563eb', '#7c3aed'],
    headingFont: 'Poppins',
    bodyFont: 'Hind Siliguri',
  };
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** Sanitise a stored kit: bad colours/fonts fall back to defaults, never throw. Pure. */
export function sanitizeBrandKit(v: unknown): BrandKit {
  const fallback = defaultBrandKit();
  if (typeof v !== 'object' || v === null) return fallback;
  const k = v as Partial<BrandKit>;
  const colors = Array.isArray(k.colors)
    ? k.colors.filter((c): c is string => typeof c === 'string' && HEX_COLOR.test(c)).slice(0, 3)
    : [];
  return {
    name: typeof k.name === 'string' ? k.name.trim().slice(0, 80) : '',
    colors: colors.length >= 2 ? colors : fallback.colors,
    headingFont:
      typeof k.headingFont === 'string' && isStudioFont(k.headingFont)
        ? k.headingFont
        : fallback.headingFont,
    bodyFont:
      typeof k.bodyFont === 'string' && isStudioFont(k.bodyFont) ? k.bodyFont : fallback.bodyFont,
  };
}

export interface BrandKitStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): BrandKitStorage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    return null;
  }
  return null;
}

/** Save the kit (small fields only — the logo goes to IndexedDB). Never throws. */
export function saveBrandKit(kit: BrandKit, storage: BrandKitStorage | null = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(BRAND_KIT_KEY, JSON.stringify(sanitizeBrandKit(kit)));
    return true;
  } catch {
    return false;
  }
}

/** Load the saved kit, or null when none was saved. Never throws. */
export function loadBrandKit(storage: BrandKitStorage | null = defaultStorage()): BrandKit | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(BRAND_KIT_KEY);
    return raw ? sanitizeBrandKit(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function clearBrandKit(storage: BrandKitStorage | null = defaultStorage()): void {
  try {
    storage?.removeItem(BRAND_KIT_KEY);
  } catch {
    // Already gone or storage unavailable — nothing to do.
  }
}

/** The design's largest text layer(s) by font size — the headline(s). Pure. */
export function headlineLayers(design: StudioDesign): StudioTextLayer[] {
  const texts = design.layers.filter((l): l is StudioTextLayer => l.kind === 'text');
  if (texts.length === 0) return [];
  const max = Math.max(...texts.map((l) => l.size));
  return texts.filter((l) => l.size === max);
}

/**
 * Apply a Brand Kit to a design (pure — returns a NEW design):
 * background gradient colour 1 → colour 2; headline layers take
 * the heading font (+ the accent colour when a third colour is
 * set); other text layers take the body font; the logo (data URL,
 * when supplied) is added as an image layer top-left. Layers keep
 * their positions — nothing is moved or deleted.
 */
export function applyBrandKitToDesign(
  design: StudioDesign,
  kit: BrandKit,
  logoSrc?: string | null,
): StudioDesign {
  const clean = sanitizeBrandKit(kit);
  const headlines = headlineLayers(design);
  const headlineIds = new Set(headlines.map((l) => l.id));
  const accent = clean.colors[2];
  let next: StudioDesign = {
    ...design,
    background: { type: 'gradient', from: clean.colors[0], to: clean.colors[1] },
    layers: design.layers.map((l) => {
      if (l.kind !== 'text') return l;
      if (headlineIds.has(l.id)) {
        return {
          ...l,
          font: clean.headingFont,
          ...(accent ? { color: accent } : null),
        } as StudioTextLayer;
      }
      return { ...l, font: clean.bodyFont } as StudioTextLayer;
    }),
  };
  if (logoSrc) {
    // One logo per design — applying twice does not stack logos.
    const hasLogo = design.layers.some((l) => l.kind === 'image' && l.src === logoSrc);
    if (!hasLogo) {
      const size = Math.min(200, Math.max(80, Math.floor(design.size.w / 6)));
      next = {
        ...next,
        layers: [...next.layers, createImageLayer(logoSrc, { x: 40, y: 40, w: size, h: size })],
      };
    }
  }
  return next;
}
