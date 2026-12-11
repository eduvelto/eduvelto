// Scanner presets — aspect + filter defaults (v0.2.8, Phase 2).
// The audit's documented sizes: Passport 125x88 (1.42), ID /
// Driving Licence 85.6x54 (1.586), Business Card 89x51 (1.745).
import { describe, it, expect } from 'vitest';
import { SCAN_PRESETS, scanPresetById } from '../../tools/scanModes';

describe('scan presets', () => {
  it('has the six presets, Document first', () => {
    expect(SCAN_PRESETS.map((p) => p.id)).toEqual([
      'document',
      'id-card',
      'passport',
      'business-card',
      'receipt',
      'book',
    ]);
  });

  it('ID / Driving Licence is 85.6x54 (1.586)', () => {
    const p = scanPresetById('id-card');
    expect(p.aspect).toBeCloseTo(85.6 / 54, 3);
    // 85.6/54 = 1.58518…; the live ID_CARD_ASPECT rounds it to 1.586.
    expect(p.aspect).toBeCloseTo(1.586, 2);
  });

  it('Passport is 125x88 (1.42)', () => {
    expect(scanPresetById('passport').aspect).toBeCloseTo(125 / 88, 3);
    expect(scanPresetById('passport').aspect).toBeCloseTo(1.42, 2);
  });

  it('Business Card is 89x51 (1.745)', () => {
    expect(scanPresetById('business-card').aspect).toBeCloseTo(89 / 51, 3);
    expect(scanPresetById('business-card').aspect).toBeCloseTo(1.745, 3);
  });

  it('Receipt is free-ratio with B&W default', () => {
    const p = scanPresetById('receipt');
    expect(p.aspect).toBeNull();
    expect(p.filter).toBe('bw');
  });

  it('Book is free-ratio with shadow removal on', () => {
    const p = scanPresetById('book');
    expect(p.aspect).toBeNull();
    expect(p.shadowRemoval).toBe(true);
  });

  it('Document is free-ratio with no filter', () => {
    const p = scanPresetById('document');
    expect(p.aspect).toBeNull();
    expect(p.filter).toBe('original');
    expect(p.shadowRemoval).toBe(false);
  });

  it('unknown ids fall back to Document', () => {
    expect(scanPresetById('no-such-preset').id).toBe('document');
    expect(scanPresetById(null).id).toBe('document');
  });

  it('labels never claim detection', () => {
    for (const p of SCAN_PRESETS) {
      expect(`${p.labelBn} ${p.labelEn} ${p.noteBn} ${p.noteEn}`.toLowerCase()).not.toContain('detect');
    }
  });
});
