// "আমার জীবন" visual idle tycoon — engine tests (2 Dec 2026).
// Every value below is pinned to the recovered AI Mode code
// (see src/lib/amarJibon.ts header): XP 100 × 1.22^(lvl−1),
// business cost ×1.18^count, offline income 50% capped 24h,
// marriage L10 + ৳10,000, children after marriage only, events
// every 50s (timer lives in the page), happiness multiplier
// 1.15× / 0.6×, storm halves income.

import { describe, expect, it } from 'vitest';
import {
  AMAR_BUSINESSES,
  AMAR_EVENTS,
  AMAR_HOMES,
  AMAR_JIBON_KEY,
  AMAR_JIBON_KEY_EN,
  AMAR_MAX_LEVEL,
  applyEvent,
  businessIcon,
  buyBusiness,
  buyCost,
  buyHome,
  careParents,
  clickEarn,
  currency,
  donate,
  formatNum,
  gainXP,
  incomePerSec,
  levelTitle,
  loadAmarGame,
  marry,
  newAmarState,
  payDebt,
  pickRandomEvent,
  raiseChild,
  reputationTitle,
  requiredXP,
  shareText,
  storageKey,
  tick,
  totalBusinesses,
  type AmarState,
} from '../amarJibon';

function richState(over: Partial<AmarState> = {}): AmarState {
  return { ...newAmarState(1_000_000), ...over };
}

describe('formulas (exact from the code)', () => {
  it('requiredXP is 100 × 1.22^(lvl−1), floored', () => {
    expect(requiredXP(1)).toBe(100);
    expect(requiredXP(2)).toBe(122);
    expect(requiredXP(3)).toBe(148);
    expect(requiredXP(10)).toBe(Math.floor(100 * Math.pow(1.22, 9)));
    expect(requiredXP(100)).toBe(Math.floor(100 * Math.pow(1.22, 99)));
  });

  it('formatNum uses কোটি / লক্ষ thresholds (BN) and B / M / K (EN)', () => {
    expect(formatNum(99, 'bn')).toBe('৯৯');
    expect(formatNum(100, 'bn')).toBe('১০০');
    expect(formatNum(99_999, 'bn')).toBe('৯৯,৯৯৯');
    expect(formatNum(100_000, 'bn')).toBe('1.00 লক্ষ');
    expect(formatNum(250_000, 'bn')).toBe('2.50 লক্ষ');
    expect(formatNum(10_000_000, 'bn')).toBe('1.00 কোটি');
    expect(formatNum(25_000_000, 'bn')).toBe('2.50 কোটি');
    // English code's own formatNum: ≥1e9 'B', ≥1e6 'M', ≥1e4 'K', else en-US.
    expect(formatNum(9999, 'en')).toBe('9,999');
    expect(formatNum(10_000, 'en')).toBe('10.00K');
    expect(formatNum(100_000, 'en')).toBe('100.00K');
    expect(formatNum(1_000_000, 'en')).toBe('1.00M');
    expect(formatNum(10_000_000, 'en')).toBe('10.00M');
    expect(formatNum(1_000_000_000, 'en')).toBe('1.00B');
    expect(formatNum(1234, 'en')).toBe('1,234');
  });

  it('level titles switch at 15 / 40 / 75', () => {
    expect(levelTitle(1, 'bn')).toBe('সংগ্রামী যুবক');
    expect(levelTitle(14, 'bn')).toBe('সংগ্রামী যুবক');
    expect(levelTitle(15, 'bn')).toBe('উদীয়মান ব্যবসায়ী');
    expect(levelTitle(39, 'bn')).toBe('উদীয়মান ব্যবসায়ী');
    expect(levelTitle(40, 'bn')).toBe('প্রতিষ্ঠিত শিল্পপতি');
    expect(levelTitle(74, 'bn')).toBe('প্রতিষ্ঠিত শিল্পপতি');
    expect(levelTitle(75, 'bn')).toBe('দেশের শীর্ষ টাইকুন');
    expect(levelTitle(100, 'bn')).toBe('দেশের শীর্ষ টাইকুন');
    expect(levelTitle(1, 'en')).toBe('Struggling Youth');
    expect(levelTitle(15, 'en')).toBe('Rising Entrepreneur');
    expect(levelTitle(40, 'en')).toBe('Business Tycoon');
    expect(levelTitle(75, 'en')).toBe('Global Empire Builder');
    expect(levelTitle(100, 'en')).toBe('Global Empire Builder');
  });

  it('buyCost is baseCost × 1.18^count, floored', () => {
    expect(buyCost(AMAR_BUSINESSES[0], 0)).toBe(50);
    expect(buyCost(AMAR_BUSINESSES[0], 1)).toBe(59);
    expect(buyCost(AMAR_BUSINESSES[0], 2)).toBe(69);
    expect(buyCost(AMAR_BUSINESSES[6], 0)).toBe(25_000_000);
  });

  it('incomePerSec sums counts × income with the happiness multiplier', () => {
    const s = richState({ counts: [1, 0, 0, 0, 0, 0, 0], happiness: 85 });
    expect(incomePerSec(s)).toBe(2); // 2 × 1.15 = 2.3 → floor 2
    const happy = richState({ counts: [10, 0, 0, 0, 0, 0, 0], happiness: 85 });
    expect(incomePerSec(happy)).toBe(23); // 20 × 1.15
    const sad = richState({ counts: [10, 0, 0, 0, 0, 0, 0], happiness: 20 });
    expect(incomePerSec(sad)).toBe(12); // 20 × 0.6
    const mid = richState({ counts: [10, 0, 0, 0, 0, 0, 0], happiness: 50 });
    expect(incomePerSec(mid)).toBe(20);
    const storm = richState({ counts: [10, 0, 0, 0, 0, 0, 0], happiness: 85, weather: 'storm' });
    expect(incomePerSec(storm)).toBe(11); // 20 × 1.15 × 0.5 = 11.5 → floor 11
    expect(incomePerSec(richState())).toBe(0);
  });

  it('clickEarn is max(5, floor(rate × 0.25) + level × 3)', () => {
    expect(clickEarn(richState())).toBe(5); // level 1, rate 0 → max(5, 0 + 3) = 5
    expect(clickEarn(richState({ level: 10 }))).toBe(30);
    const earning = richState({ counts: [10, 0, 0, 0, 0, 0, 0], happiness: 85, level: 5 });
    expect(clickEarn(earning)).toBe(20); // floor(23 × 0.25)=5 + 15
  });
});

describe('gainXP', () => {
  it('levels up at the threshold, adds days, caps at 100', () => {
    const s = gainXP(richState({ xp: 99 }), 1);
    expect(s.level).toBe(2);
    expect(s.xp).toBe(0);
    expect(s.day).toBe(1 + Math.floor(2 / 3) + 1); // day += floor(level/3)+1
    expect(s.log[0].bn).toContain('লেভেল ২-এ উন্নীত');
    const capped = gainXP(richState({ level: 100, xp: 999999 }), 1000);
    expect(capped.level).toBe(100);
  });

  it('chains multiple level-ups in one gain', () => {
    const s = gainXP(richState(), 100 + 122 + 148);
    expect(s.level).toBe(4);
    expect(s.xp).toBe(0);
  });
});

describe('businesses (exact array)', () => {
  it('has the 7 businesses with the code’s costs, incomes and level gates', () => {
    expect(AMAR_BUSINESSES).toHaveLength(7);
    expect(AMAR_BUSINESSES.map((b) => b.nameBn)).toEqual([
      'ছোট চায়ের দোকান',
      'মুদি ও স্টেশনারি দোকান',
      'ফার্মেসি ও ডায়াগনস্টিক',
      'রেস্টুরেন্ট ও ক্যাটারিং',
      'গার্মেন্টস ফ্যাক্টরি',
      'আইটি ও সফটওয়্যার কোম্পানি',
      'বেসরকারি হাসপাতাল ও ব্যাংক',
    ]);
    expect(AMAR_BUSINESSES.map((b) => b.baseCost)).toEqual([50, 500, 4500, 35000, 300000, 2500000, 25000000]);
    expect(AMAR_BUSINESSES.map((b) => b.income)).toEqual([2, 18, 120, 850, 6500, 48000, 400000]);
    expect(AMAR_BUSINESSES.map((b) => b.reqLvl)).toEqual([1, 5, 15, 28, 45, 65, 85]);
  });

  it('buyBusiness charges the scaled cost, counts up, gives 15×(idx+1) XP', () => {
    const s = buyBusiness(richState({ money: 100 }), 0);
    expect(s.money).toBe(50);
    expect(s.counts[0]).toBe(1);
    expect(s.xp).toBe(15);
    expect(totalBusinesses(s)).toBe(1);
    // Second tea shop costs ৳59.
    const s2 = buyBusiness(s, 0);
    expect(s2).toBe(s); // only ৳50 left — cannot afford ৳59
    const s3 = buyBusiness(richState({ money: 200 }), 0);
    const s4 = buyBusiness(s3, 0);
    expect(s4.money).toBe(200 - 50 - 59);
    expect(s4.counts[0]).toBe(2);
  });

  it('English code has its own business/home names, icons and storage key', () => {
    expect(AMAR_BUSINESSES.map((b) => b.nameEn)).toEqual([
      'Street Coffee & Snack Stall',
      'Neighborhood Grocery Store',
      'Pharmacy & Health Clinic',
      'Family Restaurant & Diner',
      'Manufacturing Factory',
      'Global Tech & AI Company',
      'International Bank & Hospital',
    ]);
    // Tea icon confirmed ☕ (second-link read); the restaurant is 🍔 in EN, 🍛 in BN.
    expect(businessIcon(AMAR_BUSINESSES[0], 'bn')).toBe('☕');
    expect(businessIcon(AMAR_BUSINESSES[0], 'en')).toBe('☕');
    expect(businessIcon(AMAR_BUSINESSES[3], 'bn')).toBe('🍛');
    expect(businessIcon(AMAR_BUSINESSES[3], 'en')).toBe('🍔');
    expect(AMAR_HOMES.map((h) => h.nameEn)).toEqual([
      'Tiny Rented Room',
      'Cozy Suburban Cottage',
      'Modern City Apartment',
      'Luxury Duplex Villa',
      'Grand Mansion & Estate',
    ]);
    expect(AMAR_JIBON_KEY).toBe('eduvelto_real_life_v1');
    expect(AMAR_JIBON_KEY_EN).toBe('eduvelto_real_life_en_v1');
    expect(storageKey('bn')).toBe('eduvelto_real_life_v1');
    expect(storageKey('en')).toBe('eduvelto_real_life_en_v1');
    expect(currency('bn')).toBe('৳');
    expect(currency('en')).toBe('$');
  });

  it('buyBusiness refuses locked or unaffordable businesses', () => {
    const refused = buyBusiness(richState({ money: 100000, level: 1 }), 1);
    expect(refused.counts[1]).toBe(0);
    expect(refused.money).toBe(100000);
    // Locked: pharmacy needs level 15.
    const locked = buyBusiness(richState({ money: 100000, level: 14 }), 2);
    expect(locked.counts[2]).toBe(0);
    expect(locked.money).toBe(100000);
  });
});

describe('homes (exact array)', () => {
  it('has the 5 homes with the code’s costs and happiness bonuses', () => {
    expect(AMAR_HOMES).toHaveLength(5);
    expect(AMAR_HOMES.map((h) => h.cost)).toEqual([0, 2000, 25000, 400000, 5000000]);
    expect(AMAR_HOMES.map((h) => h.happyBonus)).toEqual([0, 10, 20, 35, 50]);
  });

  it('buyHome moves up one rung, adds the happiness bonus and 100×idx XP', () => {
    const s = buyHome(richState({ money: 5000, happiness: 85 }), 1);
    expect(s.homeLevel).toBe(1);
    expect(s.money).toBe(3000);
    expect(s.happiness).toBe(95);
    // gainXP(100) at level 1 crosses the 100-XP threshold → level 2, xp 0.
    expect(s.level).toBe(2);
    expect(s.xp).toBe(0);
    // Cannot buy the same rung twice, and cannot buy index 0.
    expect(buyHome(s, 1)).toBe(s);
    expect(buyHome(richState({ money: 5000 }), 0).homeLevel).toBe(0);
    // Cannot skip: buying flat (idx 2) from level 0 is allowed only if
    // money covers it — the code only checks money and homeLevel < idx.
    const skip = buyHome(richState({ money: 30000 }), 2);
    expect(skip.homeLevel).toBe(2);
  });
});

describe('family actions (exact from the code)', () => {
  it('careParents costs ৳300, +10 happiness, +5 respect, +20 XP', () => {
    const s = careParents(richState({ money: 500, happiness: 85, reputation: 10 }));
    expect(s.money).toBe(200);
    expect(s.happiness).toBe(95);
    expect(s.reputation).toBe(15);
    expect(s.parentsCared).toBe(1);
    expect(s.xp).toBe(20);
    expect(careParents(richState({ money: 299 }))).toEqual(richState({ money: 299 }));
  });

  it('marry needs level 10 + ৳10,000 (the CODE’s gate, not 20+)', () => {
    const s = marry(richState({ money: 20000, level: 10, happiness: 50, reputation: 10 }));
    expect(s.married).toBe(true);
    expect(s.money).toBe(10000);
    expect(s.happiness).toBe(100);
    expect(s.reputation).toBe(35);
    // gainXP(150) at level 10: req(10) = 598, so no level-up — xp 150.
    expect(s.level).toBe(10);
    expect(s.xp).toBe(150);
    expect(marry(richState({ money: 20000, level: 9 })).married).toBe(false);
    expect(marry(richState({ money: 9999, level: 10 })).married).toBe(false);
    expect(marry(s).money).toBe(10000); // already married — no-op
  });

  it('raiseChild needs marriage only (no level gate), costs ৳15,000', () => {
    const s = raiseChild(richState({ money: 20000, married: true, level: 10, happiness: 85, reputation: 10 }));
    expect(s.children).toBe(1);
    expect(s.money).toBe(5000);
    expect(s.happiness).toBe(100);
    // SOURCE QUIRK: the card says +10 সম্মান but the action gives +15.
    expect(s.reputation).toBe(25);
    // gainXP(200) at level 10: req(10) = 598, so no level-up — xp 200.
    expect(s.level).toBe(10);
    expect(s.xp).toBe(200);
    expect(raiseChild(richState({ money: 20000, married: false })).children).toBe(0);
  });

  it('payDebt clears the debt when affordable, +10 happiness', () => {
    const s = payDebt(richState({ money: 2000, debt: 1500, happiness: 80 }));
    expect(s.debt).toBe(0);
    expect(s.money).toBe(500);
    expect(s.happiness).toBe(90);
    expect(payDebt(richState({ money: 1000, debt: 1500 })).debt).toBe(1500);
  });

  it('donate adds respect and amount/50 XP', () => {
    const s = donate(richState({ money: 6000, reputation: 10 }), 5000, 20, 'স্কুলে বই ও বেঞ্চ দান করেছেন', 'donated books and benches to the school');
    expect(s.money).toBe(1000);
    expect(s.reputation).toBe(30);
    // gainXP(5000/50 = 100) at level 1 crosses the threshold → level 2, xp 0.
    expect(s.level).toBe(2);
    expect(s.xp).toBe(0);
    expect(s.log[0].bn).toContain('স্কুলে বই ও বেঞ্চ দান করেছেন');
  });
});

describe('tick', () => {
  it('adds per-second income and XP, no income when nothing is owned', () => {
    const s = tick(richState({ counts: [1, 0, 0, 0, 0, 0, 0], happiness: 85, money: 100 }));
    expect(s.money).toBe(102);
    expect(s.xp).toBe(1); // 1 + floor(1 × 0.2) = 1
    const idle = tick(richState());
    expect(idle.money).toBe(100);
    expect(idle.xp).toBe(0);
  });

  it('debt interest grows 1% on ~10% of ticks (rng forced)', () => {
    const s = tick(richState({ debt: 1000 }), () => 0.05);
    expect(s.debt).toBe(1010);
    const s2 = tick(richState({ debt: 1000 }), () => 0.5);
    expect(s2.debt).toBe(1000);
  });
});

describe('life events (exact array)', () => {
  it('has the 4 events with the code’s level gates', () => {
    expect(AMAR_EVENTS.map((e) => e.id)).toEqual(['father-ill', 'business-loss', 'disaster', 'honesty']);
    expect(AMAR_EVENTS.map((e) => e.minLvl)).toEqual([3, 8, 5, 2]);
    expect(AMAR_EVENTS.map((e) => e.type)).toEqual(['bad', 'bad', 'bad', 'good']);
    // English code's own event titles.
    expect(AMAR_EVENTS.map((e) => e.titleEn)).toEqual([
      "Dad's Medical Emergency",
      'Market Crash & Fraud',
      'Severe Storm & Inflation',
      'Act of Honesty',
    ]);
  });

  it('pickRandomEvent returns null below level 2 or during a crisis', () => {
    expect(pickRandomEvent(richState({ level: 1 }))).toBeNull();
    expect(pickRandomEvent(richState({ level: 5, crisisActive: true }))).toBeNull();
    const ev = pickRandomEvent(richState({ level: 10 }), () => 0);
    expect(ev?.id).toBe('father-ill');
  });

  it('father-ill: pays ৳1,500 when affordable, else +৳1,500 debt', () => {
    const ev = AMAR_EVENTS[0];
    const paid = applyEvent(richState({ money: 2000, happiness: 85 }), ev);
    expect(paid.money).toBe(500);
    expect(paid.happiness).toBe(95);
    expect(paid.debt).toBe(0);
    const broke = applyEvent(richState({ money: 100, happiness: 85 }), ev);
    expect(broke.debt).toBe(1500);
    expect(broke.happiness).toBe(70);
    expect(broke.money).toBe(100);
  });

  it('business-loss: takes 40%, sets storm weather', () => {
    const ev = AMAR_EVENTS[1];
    const s = applyEvent(richState({ money: 10000, happiness: 85 }), ev);
    expect(s.money).toBe(6000);
    expect(s.happiness).toBe(65);
    expect(s.weather).toBe('storm');
    expect(ev.weatherMs).toBe(45000);
  });

  it('disaster: costs min(money, 500 × level), sets rain weather', () => {
    const ev = AMAR_EVENTS[2];
    const s = applyEvent(richState({ money: 10000, level: 5 }), ev);
    expect(s.money).toBe(7500);
    expect(s.weather).toBe('rain');
    const poor = applyEvent(richState({ money: 100, level: 5 }), ev);
    expect(poor.money).toBe(0);
    expect(ev.weatherMs).toBe(35000);
  });

  it('honesty: +15 respect, +10 happiness', () => {
    const ev = AMAR_EVENTS[3];
    const s = applyEvent(richState({ happiness: 85, reputation: 10 }), ev);
    expect(s.reputation).toBe(25);
    expect(s.happiness).toBe(95);
  });
});

describe('reputation titles', () => {
  it('switches at 50 / 200', () => {
    expect(reputationTitle(10, 'bn')).toBe('সাধারণ নাগরিক');
    expect(reputationTitle(50, 'bn')).toBe('সাধারণ নাগরিক');
    expect(reputationTitle(51, 'bn')).toBe('সম্মানিত নাগরিক');
    expect(reputationTitle(200, 'bn')).toBe('সম্মানিত নাগরিক');
    expect(reputationTitle(201, 'bn')).toBe('জাতীয় বীর');
    expect(reputationTitle(201, 'en')).toBe('National Hero');
  });
});

describe('offline income + persistence', () => {
  it('loadAmarGame on a fresh browser returns the defaults', () => {
    const s = loadAmarGame('bn', 1_000_000);
    expect(s.money).toBe(100);
    expect(s.level).toBe(1);
    expect(s.log).toHaveLength(1);
    expect(s.log[0].bn).toContain('জীবনের ডায়েরি');
  });

  it('shareText carries level, wealth, home, respect and the eduvelto.com link', () => {
    const s = richState({ level: 45, money: 123456, reputation: 120, homeLevel: 2 });
    const bn = shareText(s, 'bn');
    expect(bn).toContain('লেভেল ৪৫');
    expect(bn).toContain('শহরের পাকা ফ্ল্যাট');
    expect(bn).toContain('https://eduvelto.com');
    const en = shareText(s, 'en');
    expect(en).toContain('level 45');
    expect(en).toContain('Modern City Apartment');
  });

  it('level cap is 100', () => {
    expect(AMAR_MAX_LEVEL).toBe(100);
  });
});
