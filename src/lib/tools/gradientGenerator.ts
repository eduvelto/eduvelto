/**
 * CSS Gradient Generator (+ box shadow) — pure functions.
 * Builds the CSS text from the user's colours; the UI previews it live.
 */
export interface GradientStop { color: string; position: number; }
export interface GradientOptions {
  type?: 'linear' | 'radial';
  angle?: number;
  stops: GradientStop[];
}
export interface GradientPreset { nameBn: string; nameEn: string; angle: number; stops: GradientStop[]; }

export const GRADIENT_PRESETS: GradientPreset[] = [
  { nameBn: 'বন সবুজ', nameEn: 'Forest', angle: 135, stops: [{ color: '#14532d', position: 0 }, { color: '#0d9488', position: 100 }] },
  { nameBn: 'সূর্যাস্ত', nameEn: 'Sunset', angle: 135, stops: [{ color: '#f59e0b', position: 0 }, { color: '#ef4444', position: 100 }] },
  { nameBn: 'সমুদ্র', nameEn: 'Ocean', angle: 135, stops: [{ color: '#0ea5e9', position: 0 }, { color: '#6366f1', position: 100 }] },
  { nameBn: 'গোলাপি', nameEn: 'Rose', angle: 135, stops: [{ color: '#f472b6', position: 0 }, { color: '#a855f7', position: 100 }] },
  { nameBn: 'সোনালি', nameEn: 'Amber', angle: 90, stops: [{ color: '#fde68a', position: 0 }, { color: '#f59e0b', position: 50 }, { color: '#b45309', position: 100 }] },
  { nameBn: 'মেঘ', nameEn: 'Cloud', angle: 180, stops: [{ color: '#f8fafc', position: 0 }, { color: '#cbd5e1', position: 100 }] },
];

/** Only plain CSS colours may be interpolated into generated CSS. */
const NAMED_COLORS = new Set(('black silver gray grey white maroon red purple fuchsia green lime olive yellow navy blue teal aqua orange pink brown gold coral crimson indigo ivory khaki lavender magenta salmon skyblue slategray tomato turquoise violet transparent currentcolor rebeccapurple darkgreen darkblue darkred lightblue lightgreen lightgray lightgrey hotpink deeppink royalblue seagreen forestgreen steelblue chocolate firebrick goldenrod mediumblue midnightblue orchid peru plum sienna tan thistle wheat').split(' '));

function safeColor(color: string): string {
  const c = color.trim();
  if (
    /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(c) ||
    NAMED_COLORS.has(c.toLowerCase()) ||
    /^(rgb|rgba|hsl|hsla)\([0-9.,%\s/]+\)$/.test(c) ||
    /^var\(--[a-zA-Z0-9-]+(,\s*#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))?\)$/.test(c)
  ) {
    return c;
  }
  throw new Error('সঠিক রং দিন, যেমন #14532d।');
}

function finite(n: number, label: string): number {
  if (!Number.isFinite(n)) throw new Error(`${label} সঠিক সংখ্যা হতে হবে।`);
  return n;
}

export function buildGradientCss(options: GradientOptions): string {
  if (!options.stops || options.stops.length === 0) {
    throw new Error('গ্রেডিয়েন্টের জন্য অন্তত একটি রং লাগবে।');
  }
  // A CSS gradient needs two colour stops; a single stop is repeated.
  const effectiveStops =
    options.stops.length === 1
      ? [options.stops[0], { color: options.stops[0].color, position: 100 }]
      : options.stops;
  const stops = effectiveStops
    .map((s) => `${safeColor(s.color)} ${Math.max(0, Math.min(100, finite(s.position, 'অবস্থান')))}%`)
    .join(', ');
  if (options.type === 'radial') return `background: radial-gradient(circle, ${stops});`;
  return `background: linear-gradient(${finite(options.angle ?? 135, 'কোণ')}deg, ${stops});`;
}

export interface BoxShadowOptions { x: number; y: number; blur: number; spread: number; color: string; }

export function buildBoxShadowCss(o: BoxShadowOptions): string {
  const blur = Math.max(0, finite(o.blur, 'ব্লার'));
  return `box-shadow: ${finite(o.x, 'অফসেট')}px ${finite(o.y, 'অফসেট')}px ${blur}px ${finite(o.spread, 'স্প্রেড')}px ${safeColor(o.color)};`;
}
