// "আমার জীবন" life simulator — logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  applyChoice,
  applyDownfall,
  applyEffect,
  dailyEventForDate,
  dhakaDateString,
  emptyStats,
  hourlyIncome,
  lifeLevel,
  lifeShareText,
  LIFE_LEVELS,
  LIFE_MAX_LEVEL,
  newLife,
  offlineIncome,
  DOWNFALL_DEBT,
  DOWNFALL_LEVEL,
} from '../lifeSim';

describe('life levels', () => {
  it('has exactly 20 levels, ages 0–19, each with 2+ choices', () => {
    expect(LIFE_LEVELS).toHaveLength(LIFE_MAX_LEVEL);
    for (let i = 0; i < LIFE_LEVELS.length; i++) {
      const l = LIFE_LEVELS[i];
      expect(l.level).toBe(i + 1);
      expect(l.age).toBe(i);
      expect(l.choices.length).toBeGreaterThanOrEqual(2);
      expect(l.titleBn.length).toBeGreaterThan(0);
      expect(l.titleEn.length).toBeGreaterThan(0);
      expect(l.storyBn.length).toBeGreaterThan(0);
      expect(l.storyEn.length).toBeGreaterThan(0);
      for (const c of l.choices) {
        expect(c.labelBn.length).toBeGreaterThan(0);
        expect(c.resultBn.length).toBeGreaterThan(0);
      }
    }
    expect(lifeLevel(1)?.titleBn).toBe('জন্ম');
    expect(lifeLevel(20)?.titleBn).toBe('প্রথম চাকরি');
    expect(lifeLevel(21)).toBeUndefined();
  });

  it('level 14 is the downfall level (fire at the shop)', () => {
    expect(DOWNFALL_LEVEL).toBe(14);
    expect(lifeLevel(14)?.stageBn).toBe('বিপদ');
  });
});

describe('applyEffect', () => {
  it('clamps 0–100 stats and never lets money or debt go negative', () => {
    const { stats, debt } = applyEffect(emptyStats(), 100, {
      health: 500,
      happiness: -500,
      money: -999,
      debt: -500,
    });
    expect(stats.health).toBe(100);
    expect(stats.happiness).toBe(0);
    expect(stats.money).toBe(0);
    expect(debt).toBe(0);
  });
});

describe('applyDownfall', () => {
  it('wipes money, adds ৳15,000 debt, and is a one-time event', () => {
    const save = { ...newLife(), stats: { ...emptyStats(), money: 3200 }, level: 14 };
    const after = applyDownfall(save);
    expect(after.stats.money).toBe(0);
    expect(after.debt).toBe(DOWNFALL_DEBT);
    expect(after.downfallHit).toBe(true);
    // Second call is a no-op — the fire only happens once per life.
    expect(applyDownfall(after).debt).toBe(DOWNFALL_DEBT);
  });

  it('a downfall is never a game over — the save stays playable', () => {
    const save = { ...newLife(), level: 14 };
    const after = applyDownfall(save);
    expect(after.level).toBe(14);
    expect(applyChoice(after, 14, 0)).not.toBeNull();
  });
});

describe('applyChoice', () => {
  it('applies effects, logs the result, and tracks best level', () => {
    const save = newLife();
    const out = applyChoice(save, 1, 2);
    expect(out).not.toBeNull();
    expect(out!.save.stats.relationships).toBe(80);
    expect(out!.save.log[0].level).toBe(1);
    expect(out!.save.bestLevel).toBe(1);
    expect(out!.resultBn.length).toBeGreaterThan(0);
  });

  it('returns null for an unknown level or choice', () => {
    expect(applyChoice(newLife(), 99, 0)).toBeNull();
    expect(applyChoice(newLife(), 1, 99)).toBeNull();
  });

  it('marks the comeback done when the last debt is repaid after a downfall', () => {
    // Walk the money-focused path: downfall at 14, then pay down
    // at 15 (shop 3000), 16 (tutoring 2000), 17 (SSC 2000),
    // 18 (tea stall 3000), 19 (business+study 3000), 20 (job 5000)
    // = 18,000 repaid against 15,000 debt.
    let save = { ...newLife(), level: 14 };
    save = applyDownfall(save);
    expect(save.debt).toBe(15000);
    const path: Array<[number, number]> = [
      [14, 0], // work at the shop (no debt change)
      [15, 1], // shop: -3000
      [16, 1], // tutoring: -2000
      [17, 0], // SSC good: -2000
      [18, 0], // tea stall: -3000
      [19, 1], // business+study: -3000
      [20, 0], // job: -5000
    ];
    for (const [level, choice] of path) {
      const out = applyChoice({ ...save, level }, level, choice);
      expect(out).not.toBeNull();
      save = { ...out!.save, level };
    }
    expect(save.debt).toBe(0);
    expect(save.comebackDone).toBe(true);
  });

  it('the easy path leaves debt — choices have consequences', () => {
    let save = { ...newLife(), level: 14 };
    save = applyDownfall(save);
    // Study-only choices never repay debt.
    for (const [level, choice] of [
      [15, 2],
      [16, 0],
      [17, 1],
      [18, 2],
      [19, 0],
      [20, 2],
    ] as Array<[number, number]>) {
      const out = applyChoice({ ...save, level }, level, choice);
      save = { ...out!.save, level };
    }
    expect(save.debt).toBe(15000);
    expect(save.comebackDone).toBe(false);
  });
});

describe('daily events', () => {
  it('is deterministic for a date and covers 7 distinct events', () => {
    expect(dailyEventForDate('2026-12-02')).toEqual(dailyEventForDate('2026-12-02'));
    const seen = new Set<string>();
    for (let d = 1; d <= 31; d++) {
      seen.add(dailyEventForDate(`2026-12-${String(d).padStart(2, '0')}`).id);
    }
    expect(seen.size).toBe(7);
  });

  it('dhakaDateString returns a YYYY-MM-DD date', () => {
    expect(dhakaDateString(new Date('2026-12-02T06:00:00Z'))).toBe('2026-12-02');
  });
});

describe('offline income', () => {
  it('is zero before any income source (level < 15)', () => {
    expect(hourlyIncome(1)).toBe(0);
    expect(hourlyIncome(14)).toBe(0);
    const save = { ...newLife(), level: 10, lastVisitTime: Date.now() - 20 * 3600 * 1000 };
    expect(offlineIncome(save).amount).toBe(0);
  });

  it('pays by hours away, capped at 24h, rounded to ৳10', () => {
    const now = Date.now();
    const save = { ...newLife(), level: 18, lastVisitTime: now - 10 * 3600 * 1000 };
    expect(offlineIncome(save, now)).toEqual({ hours: 10, amount: 250 });
    const longAway = { ...newLife(), level: 20, lastVisitTime: now - 100 * 3600 * 1000 };
    expect(offlineIncome(longAway, now)).toEqual({ hours: 24, amount: 1200 });
  });

  it('pays nothing for a visit under an hour ago', () => {
    const now = Date.now();
    const save = { ...newLife(), level: 20, lastVisitTime: now - 30 * 60 * 1000 };
    expect(offlineIncome(save, now).amount).toBe(0);
  });
});

describe('share card', () => {
  it('shows level, age and money, and celebrates a comeback', () => {
    const save = { ...newLife(), level: 20 };
    save.stats.money = 8000;
    expect(lifeShareText(save, 'en')).toContain('Level 20/20');
    expect(lifeShareText(save, 'en')).toContain('৳8000');
    expect(lifeShareText(save, 'bn')).toContain('লেভেল ২০/২০');
    const comeback = { ...save, downfallHit: true, debt: 0, comebackDone: true };
    expect(lifeShareText(comeback, 'bn')).toContain('কামব্যাক');
    const inDebt = { ...save, downfallHit: true, debt: 5000 };
    expect(lifeShareText(inDebt, 'bn')).toContain('ঋণ বাকি');
  });
});
