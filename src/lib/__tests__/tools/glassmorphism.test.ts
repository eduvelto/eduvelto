// Eduvelto — Glassmorphism Generator engine tests (Design batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { buildGlassCss, glassStyle } from '../../tools/glassmorphism';

const BASE = { color: '#ffffff', opacity: 0.2, blurPx: 12, borderOpacity: 0.3, borderWidthPx: 1, radiusPx: 16, shadow: true };

describe('glassStyle', () => {
  it('builds the frosted-glass style with blur and a light border', () => {
    const style = glassStyle(BASE);
    expect(style.background).toBe('rgba(255, 255, 255, 0.2)');
    expect(style.backdropFilter).toBe('blur(12px)');
    expect(style.WebkitBackdropFilter).toBe('blur(12px)');
    expect(style.border).toBe('1px solid rgba(255, 255, 255, 0.3)');
    expect(style.borderRadius).toBe('16px');
    expect(style.boxShadow).toBe('0 8px 32px rgba(0, 0, 0, 0.15)');
  });

  it('drops the shadow when switched off', () => {
    expect(glassStyle({ ...BASE, shadow: false }).boxShadow).toBe('none');
  });

  it('tints the glass with the chosen colour', () => {
    expect(glassStyle({ ...BASE, color: '#0a3d2c', opacity: 0.25 }).background).toBe('rgba(10, 61, 44, 0.25)');
  });
});

describe('buildGlassCss', () => {
  it('writes the complete CSS block with the prefixed blur line', () => {
    const css = buildGlassCss(BASE);
    expect(css).toContain('background: rgba(255, 255, 255, 0.2);');
    expect(css).toContain('backdrop-filter: blur(12px);');
    expect(css).toContain('-webkit-backdrop-filter: blur(12px);');
    expect(css).toContain('border: 1px solid rgba(255, 255, 255, 0.3);');
    expect(css).toContain('border-radius: 16px;');
    expect(css).toContain('box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);');
  });

  it('leaves the shadow line out when switched off', () => {
    expect(buildGlassCss({ ...BASE, shadow: false })).not.toContain('box-shadow');
  });

  it('throws on an invalid colour', () => {
    expect(() => buildGlassCss({ ...BASE, color: 'white' })).toThrow();
  });
});
