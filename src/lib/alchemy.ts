// Infinite Alchemy — AI Mode code (2 Dec 2026, second link, turn 15).
//
// All 62 recipes EXACTLY as listed in the code (the numbering is
// ours, for counting only — the code itself has no numbers). "Life"
// appears twice (Ocean+Plant and Mud+Plant) — replicated as written.
//
// SOURCE DISCREPANCY, replicated not fixed: the header counter and
// share text say 65, the meta description says "80+ hidden items",
// but the recipes object contains 62 entries. ALCHEMY_TOTAL stays
// 65 because the counter/share text say 65; flag it in the build
// report, do not silently "fix" it to 62 or 80.

export const ALCHEMY_KEY = 'eduvelto_alchemy_v1';
export const ALCHEMY_TOTAL = 65;

export const ALCHEMY_START: readonly string[] = ['💧 Water', '🔥 Fire', '🌍 Earth', '💨 Wind'];

export const ALCHEMY_RECIPES: Readonly<Record<string, string>> = {
  'Water+Fire': '💨 Steam',
  'Earth+Water': '💩 Mud',
  'Earth+Fire': '🌋 Lava',
  'Wind+Earth': '🌪️ Dust',
  'Water+Wind': '🌊 Wave',
  'Fire+Wind': '🔥 Smoke',
  'Water+Water': '🏞️ Lake',
  'Lake+Water': '🌊 Ocean',
  'Earth+Earth': '⛰️ Mountain',
  'Lava+Water': '🪨 Stone',
  'Fire+Stone': '⚙️ Metal',
  'Stone+Wind': '🏖️ Sand',
  'Fire+Sand': '🪟 Glass',
  'Mud+Fire': '🧱 Brick',
  'Brick+Brick': '🏠 House',
  'House+House': '🏘️ Village',
  'Village+Village': '🏙️ City',
  'City+City': '🌍 Empire',
  'Earth+Lake': '🌱 Plant',
  'Plant+Water': '🌳 Tree',
  'Tree+Tree': '🌲 Forest',
  'Plant+Fire': '🍂 Ash',
  'Ocean+Lava': '🏝️ Island',
  'Lake+Life': '🐟 Fish',
  'Ocean+Plant': '🧬 Life',
  'Mud+Plant': '🧬 Life',
  'Life+Earth': '🐾 Animal',
  'Life+Tree': '🐒 Monkey',
  'Monkey+Fire': '🧑 Human',
  'Human+Human': '❤️ Love',
  'Human+Love': '👨‍👩‍👧 Family',
  'Human+House': '🏡 Home',
  'Human+Metal': '🛠️ Tool',
  'Tool+Tree': '🪵 Wood',
  'Wood+Water': '⛵ Boat',
  'Boat+Wind': '🚢 Ship',
  'Metal+Steam': '🚂 Train',
  'Metal+Wind': '✈️ Airplane',
  'Human+Stone': '🗿 Statue',
  'Human+Plant': '🌾 Farmer',
  'Farmer+Plant': '🍞 Bread',
  'Fire+Bread': '🥪 Toast',
  'Human+Knowledge': '🎓 Student',
  'Human+Tree': '📜 Paper',
  'Paper+Paper': '📚 Book',
  'Human+Book': '🧠 Knowledge',
  'Metal+Fire': '⚡ Electricity',
  'Electricity+Glass': '💡 Lightbulb',
  'Electricity+Metal': '💻 Computer',
  'Computer+Computer': '🌐 Internet',
  'Computer+Knowledge': '🤖 AI',
  'AI+Human': '🚀 Future',
  'Airplane+Fire': '🚀 Rocket',
  'Rocket+Ocean': '🌌 Space',
  'Space+Fire': '☀️ Sun',
  'Space+Stone': '🌙 Moon',
  'Sun+Moon': '⏳ Time',
  'Human+Time': '👴 Elder',
  'City+Knowledge': '🏫 University',
  'Empire+Knowledge': '👑 Civilization',
  'Love+Time': '💍 Marriage',
  'Family+Home': '😊 Happiness',
};

/** Strip the leading emoji (and any leading non-word chars), as the code does. */
export function cleanAlchemyName(str: string): string {
  return str.replace(/^[^\w]+/, '').trim();
}

/** Combine two discovered elements (either order); null when nothing happens. */
export function combineAlchemy(a: string, b: string): string | null {
  const n1 = cleanAlchemyName(a);
  const n2 = cleanAlchemyName(b);
  return ALCHEMY_RECIPES[`${n1}+${n2}`] ?? ALCHEMY_RECIPES[`${n2}+${n1}`] ?? null;
}

export function loadAlchemyDiscovered(): string[] {
  try {
    if (typeof window === 'undefined') return [...ALCHEMY_START];
    const raw = window.localStorage.getItem(ALCHEMY_KEY);
    if (!raw) return [...ALCHEMY_START];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')
      ? [...parsed]
      : [...ALCHEMY_START];
  } catch {
    return [...ALCHEMY_START];
  }
}

export function saveAlchemyDiscovered(discovered: readonly string[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ALCHEMY_KEY, JSON.stringify(discovered));
  } catch {
    // Storage full / private mode — the game still works.
  }
}

export function alchemyShareText(
  discoveredCount: number,
  first: string,
  lang: 'bn' | 'en',
): string {
  if (lang === 'bn') {
    return `🧪 Eduvelto ইনফিনিট অ্যালকেমিতে আমি ${ALCHEMY_TOTAL}টির মধ্যে ${discoveredCount}টি মৌল আবিষ্কার করেছি (${first} সহ)!\nআপনি কি AI, সাম্রাজ্য আর সভ্যতা আনলক করতে পারবেন? বিনামূল্যে খেলুন: eduvelto.com/games/infinite-alchemy`;
  }
  return `🧪 I discovered ${discoveredCount} out of ${ALCHEMY_TOTAL} elements in Infinite Alchemy on Eduvelto (including ${first})!\nCan you unlock AI, Empire & Civilization? Play free: https://eduvelto.com/games/infinite-alchemy`;
}
