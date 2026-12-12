// Amar Jibon 3D logic tests (12 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  AMAR_3D_DEFAULT,
  AMAR_3D_KEY,
  advanceHours,
  applyZoneAction,
  clampAmar3d,
  refuel,
  zoneAt,
} from '../amarJibon3d';

describe('amar jibon 3d', () => {
  it('uses its own save key, never the 2D game key', () => {
    expect(AMAR_3D_KEY).toBe('eduvelto_amar_jibon_3d_v1');
    expect(AMAR_3D_KEY).not.toContain('real_life');
  });

  it('clamps a hand-edited / corrupt save into safe ranges', () => {
    const s = clampAmar3d({ money: -50, energy: 999, stress: -3, fuel: 500, day: 0, hour: 25, px: 9999 });
    expect(s.money).toBe(0);
    expect(s.energy).toBe(100);
    expect(s.stress).toBe(0);
    expect(s.fuel).toBe(100);
    expect(s.day).toBe(1);
    expect(s.hour).toBe(1);
    expect(s.px).toBeLessThanOrEqual(58);
    expect(clampAmar3d(null)).toEqual(AMAR_3D_DEFAULT);
  });

  it('finds zones by position', () => {
    expect(zoneAt(-34, -30)?.id).toBe('home');
    expect(zoneAt(34, -34)?.id).toBe('work');
    expect(zoneAt(0, 0)).toBeNull();
  });

  it('work pays more with skill and costs energy; tired players are refused', () => {
    const res = applyZoneAction({ ...AMAR_3D_DEFAULT, skill: 50 }, 'work');
    expect(res.ok).toBe(true);
    expect(res.state.money).toBe(AMAR_3D_DEFAULT.money + 800);
    expect(res.state.energy).toBe(AMAR_3D_DEFAULT.energy - 20);
    const tired = applyZoneAction({ ...AMAR_3D_DEFAULT, energy: 5 }, 'work');
    expect(tired.ok).toBe(false);
    expect(tired.state.money).toBe(AMAR_3D_DEFAULT.money);
  });

  it('study raises skill, home restores, market/health cost money', () => {
    expect(applyZoneAction(AMAR_3D_DEFAULT, 'study').state.skill).toBe(24);
    expect(applyZoneAction({ ...AMAR_3D_DEFAULT, energy: 10 }, 'home').state.energy).toBe(55);
    expect(applyZoneAction(AMAR_3D_DEFAULT, 'market').state.money).toBe(2750);
    expect(applyZoneAction({ ...AMAR_3D_DEFAULT, money: 100 }, 'health').ok).toBe(false);
  });

  it('actions advance the clock and midnight charges living cost', () => {
    const late = { ...AMAR_3D_DEFAULT, hour: 23.5, money: 1000 };
    const next = advanceHours(late, 1);
    expect(next.day).toBe(2);
    expect(next.hour).toBeCloseTo(0.5);
    expect(next.money).toBe(850);
  });

  it('refuel tops up for ৳300 and refuses a full tank / empty purse', () => {
    const res = refuel({ ...AMAR_3D_DEFAULT, fuel: 20 });
    expect(res.ok).toBe(true);
    expect(res.state.fuel).toBe(70);
    expect(res.state.money).toBe(2700);
    expect(refuel({ ...AMAR_3D_DEFAULT, fuel: 100 }).ok).toBe(false);
    expect(refuel({ ...AMAR_3D_DEFAULT, fuel: 10, money: 50 }).ok).toBe(false);
  });
});
