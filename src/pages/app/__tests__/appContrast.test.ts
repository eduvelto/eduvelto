// Eduvelto app — gradient contrast tests (v0.2.1, 10 Dec 2026).
//
// The owner reported text he could not see on some app pages. The
// mockup gradients that carried white text failed WCAG contrast:
// indigo #6366f1 4.47, orange #f97316 2.80, pink #ec4899 3.53. The
// v0.2.1 gradients use darker ends that pass ≥4.5:1 against white
// (#4f46e5 6.29, #c2410c 5.18, #be185d 6.04, #7c3aed 5.70, #2563eb
// 5.17). This test parses the gradient constants and asserts every
// colour stop passes against white — so a future palette edit that
// re-introduces a failing stop breaks the build instead of the app.
import { describe, expect, it } from 'vitest';
import { APP_GRADIENT_DICTIONARY, APP_GRADIENT_MAIN, APP_GRADIENT_SCANNER, APP_GRADIENT_STUDIO, APP_GRADIENT_TOOLS } from '../appStyles';

function luminance(hex: string): number {
  const c = hex
    .replace('#', '')
    .match(/../g)!
    .map((x) => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = luminance(fgHex);
  const l2 = luminance(bgHex);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function gradientStops(gradient: string): string[] {
  return [...gradient.matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0]);
}

describe('app gradients — white text contrast ≥ 4.5:1', () => {
  it.each([
    ['main', APP_GRADIENT_MAIN],
    ['studio', APP_GRADIENT_STUDIO],
    ['dictionary', APP_GRADIENT_DICTIONARY],
    ['scanner', APP_GRADIENT_SCANNER],
    ['tools', APP_GRADIENT_TOOLS],
  ])('%s gradient: every stop passes against white', (_name, gradient) => {
    const stops = gradientStops(gradient);
    expect(stops.length).toBeGreaterThanOrEqual(2);
    for (const stop of stops) {
      expect(contrastRatio('#ffffff', stop)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('does not use the failing v0.2.0 stops', () => {
    expect(APP_GRADIENT_STUDIO).not.toContain('#6366f1');
    expect(APP_GRADIENT_STUDIO).not.toContain('#4f46e5');
    expect(APP_GRADIENT_TOOLS).not.toContain('#f97316');
    expect(APP_GRADIENT_TOOLS).not.toContain('#ec4899');
  });
});
