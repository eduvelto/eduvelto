// "আমার জীবন থ্রিডি" — 3D walk/drive mode (12 Dec 2026, owner order).
//
// A small open neighbourhood built on top of the Amar Jibon life
// sim: walk or drive between home / work / study / health / market
// zones and act there. This module is the pure logic + save shape;
// the three.js scene lives in pages/games/AmarJibon3DGamePage.tsx
// (lazy route, so three.js never touches the entry bundle).
//
// IMPORTANT: the save key is its OWN ('eduvelto_amar_jibon_3d_v1').
// The existing 2D Amar Jibon game and its progress
// ('eduvelto_real_life_v1' / EN twin) are never read or written here.
// No login, no Firestore, no paid service. A downfall is never a
// game over — low energy/stress just pushes you home or to health.

export const AMAR_3D_KEY = 'eduvelto_amar_jibon_3d_v1';

/** World is a square; positions clamp to ±WORLD_HALF. */
export const WORLD_HALF = 58;

export type Amar3dZoneId = 'home' | 'work' | 'study' | 'health' | 'market';

export interface Amar3dZone {
  id: Amar3dZoneId;
  x: number;
  z: number;
  /** Action radius around the zone centre. */
  radius: number;
  color: number;
  nameBn: string;
  nameEn: string;
  actionBn: string;
  actionEn: string;
}

export const AMAR_3D_ZONES: readonly Amar3dZone[] = [
  { id: 'home', x: -34, z: -34, radius: 11, color: 0x2e7d32, nameBn: 'বাড়ি', nameEn: 'Home', actionBn: 'বিশ্রাম নিন', actionEn: 'Rest' },
  { id: 'work', x: 34, z: -34, radius: 11, color: 0x1565c0, nameBn: 'কাজ', nameEn: 'Work', actionBn: 'কাজ করুন', actionEn: 'Work a shift' },
  { id: 'study', x: -34, z: 34, radius: 11, color: 0x6a1b9a, nameBn: 'পড়াশোনা', nameEn: 'Study', actionBn: 'পড়ুন', actionEn: 'Study' },
  { id: 'health', x: 34, z: 34, radius: 11, color: 0xc62828, nameBn: 'স্বাস্থ্য', nameEn: 'Health', actionBn: 'চিকিৎসা নিন', actionEn: 'Get care' },
  { id: 'market', x: 0, z: -44, radius: 11, color: 0xef6c00, nameBn: 'বাজার', nameEn: 'Market', actionBn: 'খাবার কিনুন', actionEn: 'Buy food' },
];

export interface Amar3dState {
  money: number;
  energy: number; // 0..100
  skill: number; // 0..100
  stress: number; // 0..100
  fuel: number; // 0..100
  day: number;
  /** Hour of day, 0..<24 (fractional — the sun moves with it). */
  hour: number;
  px: number;
  pz: number;
  heading: number;
  carX: number;
  carZ: number;
  carHeading: number;
  inCar: boolean;
}

export const AMAR_3D_DEFAULT: Amar3dState = {
  money: 3000,
  energy: 80,
  skill: 20,
  stress: 20,
  fuel: 70,
  day: 1,
  hour: 9,
  px: -28,
  pz: -28,
  heading: -Math.PI * 0.75, // facing the town centre
  carX: -22.5,
  carZ: -22.5,
  carHeading: -Math.PI * 0.75,
  inCar: false,
};

const clamp = (v: number, lo: number, hi: number) =>
  Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;

/** Coerce anything (old save, hand-edited JSON) into a safe state. */
export function clampAmar3d(raw: Partial<Amar3dState> | null | undefined): Amar3dState {
  const s = { ...AMAR_3D_DEFAULT, ...(raw ?? {}) };
  return {
    money: Math.max(0, Math.floor(clamp(s.money, 0, 1e12))),
    energy: clamp(s.energy, 0, 100),
    skill: clamp(s.skill, 0, 100),
    stress: clamp(s.stress, 0, 100),
    fuel: clamp(s.fuel, 0, 100),
    day: Math.max(1, Math.floor(clamp(s.day, 1, 1e6))),
    hour: Number.isFinite(s.hour) ? ((s.hour % 24) + 24) % 24 : AMAR_3D_DEFAULT.hour,
    px: clamp(s.px, -WORLD_HALF, WORLD_HALF),
    pz: clamp(s.pz, -WORLD_HALF, WORLD_HALF),
    heading: Number.isFinite(s.heading) ? s.heading : 0,
    carX: clamp(s.carX, -WORLD_HALF, WORLD_HALF),
    carZ: clamp(s.carZ, -WORLD_HALF, WORLD_HALF),
    carHeading: Number.isFinite(s.carHeading) ? s.carHeading : 0,
    inCar: s.inCar === true,
  };
}

export function loadAmar3d(): Amar3dState {
  try {
    if (typeof window === 'undefined') return { ...AMAR_3D_DEFAULT };
    const raw = window.localStorage.getItem(AMAR_3D_KEY);
    if (!raw) return { ...AMAR_3D_DEFAULT };
    return clampAmar3d(JSON.parse(raw) as Partial<Amar3dState>);
  } catch {
    return { ...AMAR_3D_DEFAULT };
  }
}

export function saveAmar3d(state: Amar3dState): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(AMAR_3D_KEY, JSON.stringify(clampAmar3d(state)));
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/** Zone the player is standing in, if any (nearest centre wins). */
export function zoneAt(x: number, z: number): Amar3dZone | null {
  let best: Amar3dZone | null = null;
  let bestDist = Infinity;
  for (const zone of AMAR_3D_ZONES) {
    const d = Math.hypot(x - zone.x, z - zone.z);
    if (d <= zone.radius && d < bestDist) {
      best = zone;
      bestDist = d;
    }
  }
  return best;
}

export type Amar3dActionResult =
  | { ok: true; state: Amar3dState; messageBn: string; messageEn: string }
  | { ok: false; state: Amar3dState; messageBn: string; messageEn: string };

/** Advance the clock; crossing midnight starts a new day + living cost. */
export function advanceHours(state: Amar3dState, hours: number): Amar3dState {
  let { day, hour, money, stress } = state;
  hour += hours;
  while (hour >= 24) {
    hour -= 24;
    day += 1;
    const living = 150;
    if (money >= living) {
      money -= living;
    } else {
      money = 0;
      stress = clamp(stress + 10, 0, 100);
    }
  }
  return clampAmar3d({ ...state, day, hour, money, stress });
}

/**
 * Do the zone's action. Each action takes about an hour of game
 * time. Costs/effects are the game's own rules — nothing here is
 * presented as real-world data.
 */
export function applyZoneAction(state: Amar3dState, zoneId: Amar3dZoneId): Amar3dActionResult {
  const fail = (messageBn: string, messageEn: string): Amar3dActionResult => ({
    ok: false, state, messageBn, messageEn,
  });
  let next: Amar3dState;
  let messageBn: string;
  let messageEn: string;
  switch (zoneId) {
    case 'home': {
      next = { ...state, energy: clamp(state.energy + 45, 0, 100), stress: clamp(state.stress - 30, 0, 100) };
      messageBn = 'বাড়িতে বিশ্রাম নিলেন — শক্তি ফিরল, চাপ কমল।';
      messageEn = 'You rested at home — energy back, stress down.';
      break;
    }
    case 'work': {
      if (state.energy < 15) return fail('শক্তি খুব কম — আগে বাড়িতে বিশ্রাম নিন।', 'Too tired — rest at home first.');
      const pay = 300 + Math.round(state.skill) * 10;
      next = {
        ...state,
        money: state.money + pay,
        energy: clamp(state.energy - 20, 0, 100),
        stress: clamp(state.stress + 12, 0, 100),
      };
      messageBn = `কাজ শেষ — ৳${pay} আয় হলো।`;
      messageEn = `Shift done — earned ৳${pay}.`;
      break;
    }
    case 'study': {
      if (state.energy < 10) return fail('শক্তি খুব কম — আগে বাড়িতে বিশ্রাম নিন।', 'Too tired — rest at home first.');
      next = {
        ...state,
        skill: clamp(state.skill + 4, 0, 100),
        energy: clamp(state.energy - 12, 0, 100),
        stress: clamp(state.stress + 6, 0, 100),
      };
      messageBn = 'পড়াশোনা হলো — দক্ষতা বাড়ল, কাজে আয়ও বাড়বে।';
      messageEn = 'Studied — skill up, and work will pay more.';
      break;
    }
    case 'health': {
      if (state.money < 200) return fail('চিকিৎসার জন্য ৳২০০ লাগবে — আগে কাজ করে আয় করুন।', 'Care costs ৳200 — earn some money first.');
      next = {
        ...state,
        money: state.money - 200,
        energy: clamp(state.energy + 25, 0, 100),
        stress: clamp(state.stress - 20, 0, 100),
      };
      messageBn = 'চিকিৎসা নিলেন — শরীর আর মন দুটোই ভালো লাগছে।';
      messageEn = 'Got care — body and mind feel better.';
      break;
    }
    case 'market': {
      if (state.money < 250) return fail('খাবারের জন্য ৳২৫০ লাগবে — আগে কাজ করে আয় করুন।', 'Food costs ৳250 — earn some money first.');
      next = {
        ...state,
        money: state.money - 250,
        energy: clamp(state.energy + 30, 0, 100),
        stress: clamp(state.stress - 8, 0, 100),
      };
      messageBn = 'বাজার থেকে খাবার কিনলেন — শক্তি ফিরল।';
      messageEn = 'Bought food at the market — energy back.';
      break;
    }
  }
  return { ok: true, state: advanceHours(next, 1), messageBn, messageEn };
}

/** Refuel at the market (petrol pump corner): +50 fuel for ৳300. */
export function refuel(state: Amar3dState): Amar3dActionResult {
  if (state.fuel >= 99) {
    return { ok: false, state, messageBn: 'ট্যাংক প্রায় ভরা আছে।', messageEn: 'The tank is nearly full.' };
  }
  if (state.money < 300) {
    return { ok: false, state, messageBn: 'জ্বালানির জন্য ৳৩০০ লাগবে।', messageEn: 'Fuel costs ৳300.' };
  }
  const next = advanceHours(
    { ...state, money: state.money - 300, fuel: clamp(state.fuel + 50, 0, 100) },
    0.25,
  );
  return { ok: true, state: next, messageBn: 'জ্বালানি ভরা হলো।', messageEn: 'Tank refilled.' };
}
