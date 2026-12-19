// Eduvelto — Day-2 tools rotation regression (19 Dec 2026).
//
// mobile-budget-picker + solar-panel-calculator were two of the five
// batch-1 Phase-2 failures, fixed in final QA; this is their scheduled
// regression recheck (rotation slot 20 Dec, run a day early) with edge
// inputs. Expected values are hand-checked arithmetic, not copied from
// the implementation.
import { describe, expect, it } from 'vitest';
import { mobileBudgetPickerSpec } from '../../tools/specs/mobileBudgetPicker';
import { solarPanelCalculatorSpec } from '../../tools/specs/solarPanelCalculator';

describe('mobile-budget-picker regression (19 Dec 2026)', () => {
  const compute = mobileBudgetPickerSpec.compute;

  it('tier boundaries: 5,000 budget, 15,000 mid, 30,000 upper-mid, 60,000 flagship', () => {
    const at = (budget: number) => {
      const r = compute({ budget, priority: 'general' });
      return r.ok ? r.headline : null;
    };
    expect(at(5000)).toBe('বাজেট ফোন');
    expect(at(14999)).toBe('বাজেট ফোন');
    expect(at(15000)).toBe('মিড-রেঞ্জ');
    expect(at(29999)).toBe('মিড-রেঞ্জ');
    expect(at(30000)).toBe('আপার মিড-রেঞ্জ');
    expect(at(59999)).toBe('আপার মিড-রেঞ্জ');
    expect(at(60000)).toBe('ফ্ল্যাগশিপ');
    expect(at(200000)).toBe('ফ্ল্যাগশিপ');
  });

  it('fractional taka stays in its tier and is shown exactly, never rounded up', () => {
    const r = compute({ budget: 29999.5, priority: 'camera' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('মিড-রেঞ্জ');
      expect(r.tiles?.some((t) => t.value === '৳29,999.5')).toBe(true);
    }
  });

  it('accepts Bangla-digit budget strings', () => {
    const r = compute({ budget: '২০০০০', priority: 'battery' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('মিড-রেঞ্জ');
  });

  it('rejects out-of-range, blank and boolean budgets', () => {
    expect(compute({ budget: 4999, priority: 'general' }).ok).toBe(false);
    expect(compute({ budget: 200001, priority: 'general' }).ok).toBe(false);
    expect(compute({ budget: '', priority: 'general' }).ok).toBe(false);
    expect(compute({ budget: true, priority: 'general' }).ok).toBe(false);
    expect(compute({ budget: Number.NaN, priority: 'general' }).ok).toBe(false);
  });

  it('rejects unknown and prototype-chain priorities', () => {
    expect(compute({ budget: 20000, priority: 'display' }).ok).toBe(false);
    expect(compute({ budget: 20000, priority: 'constructor' }).ok).toBe(false);
    expect(compute({ budget: 20000, priority: '__proto__' }).ok).toBe(false);
    expect(compute({ budget: 20000 }).ok).toBe(false);
  });
});

describe('solar-panel-calculator regression (19 Dec 2026)', () => {
  const compute = solarPanelCalculatorSpec.compute;

  it('10 kWh/day, 4.5 sun hours, 400 W panels: 2.22 kW needed, 6 panels, 2.4 kW total', () => {
    // 10 / 4.5 = 2.222… kW; 2222 W / 400 W = 5.56 → ceil 6 panels.
    const r = compute({ dailyKwh: 10, sunHours: 4.5, panelWatts: 400 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('6টি প্যানেল');
      expect(r.tiles?.some((t) => t.value === '2.22 kW')).toBe(true);
      expect(r.tiles?.some((t) => t.value === '2.4 kW')).toBe(true);
    }
  });

  it('exact fit needs no extra panel: 2.7 kWh, 4.5 h, 300 W is exactly 2 panels', () => {
    const r = compute({ dailyKwh: 2.7, sunHours: 4.5, panelWatts: 300 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('2টি প্যানেল');
  });

  it('a tiny load still needs 1 whole panel, never 0', () => {
    const r = compute({ dailyKwh: 0.001, sunHours: 4.5, panelWatts: 400 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('1টি প্যানেল');
  });

  it('accepts Bangla-digit strings', () => {
    const r = compute({ dailyKwh: '১০', sunHours: '৪.৫', panelWatts: '৪০০' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('6টি প্যানেল');
  });

  it('rejects zero, negative, blank and boolean inputs', () => {
    expect(compute({ dailyKwh: 0, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(compute({ dailyKwh: 10, sunHours: 0, panelWatts: 400 }).ok).toBe(false);
    expect(compute({ dailyKwh: 10, sunHours: 4.5, panelWatts: -400 }).ok).toBe(false);
    expect(compute({ dailyKwh: '', sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(compute({ dailyKwh: true, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
  });

  it('rejects inputs beyond the declared field bounds', () => {
    expect(compute({ dailyKwh: 100001, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
    expect(compute({ dailyKwh: 10, sunHours: 24.1, panelWatts: 400 }).ok).toBe(false);
    expect(compute({ dailyKwh: 10, sunHours: 4.5, panelWatts: 2001 }).ok).toBe(false);
    expect(compute({ dailyKwh: 1e308, sunHours: 4.5, panelWatts: 400 }).ok).toBe(false);
  });
});
