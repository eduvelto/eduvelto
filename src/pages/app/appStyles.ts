// Eduvelto app — mockup palette (owner order, 10 Dec 2026 06:46 Dhaka:
// "akdom same lagbe" — the app screens follow the owner-sent phone
// mockups EXACTLY, including their purple/blue gradients. The WEBSITE
// keeps Eduvelto green/gold; these tokens are APP-ONLY. Do not reuse
// them on website pages, and do not "fix" the app screens to green.

export const APP_COLORS = {
  background: '#f8fafc',
  surface: '#ffffff',
  ink: '#0f172a',
  muted: '#64748b',
  border: '#e2e8f0',
  blue: '#2563eb',
  violet: '#7c3aed',
  navy: '#1e293b',
  pink: '#ec4899',
  orange: '#f97316',
  gold: '#d9a441',
} as const;

/** Word-of-the-Day card + centre scan button. v0.2.2 (10 Dec 2026):
 *  direction flipped to the mockup's blue->purple (was violet->blue);
 *  both stops pass white-text contrast (5.17 / 5.70). */
export const APP_GRADIENT_MAIN = 'linear-gradient(135deg, #2563eb, #7c3aed)';
/** Studio card. v0.2.2: the mockup's teal->blue->purple, with the
 *  teal darkened to #0f766e — all three stops pass white-text
 *  contrast (5.47 / 5.17 / 5.70). */
export const APP_GRADIENT_STUDIO = 'linear-gradient(135deg, #0f766e, #2563eb, #7c3aed)';
/** Dictionary card (mockup: blue gradient). Both stops pass (5.17 / 8.72). */
export const APP_GRADIENT_DICTIONARY = 'linear-gradient(135deg, #2563eb, #1e40af)';
/** Scanner card (mockup: dark navy). Both stops pass (14.63 / 17.85). */
export const APP_GRADIENT_SCANNER = 'linear-gradient(135deg, #1e293b, #0f172a)';
/** All Tools card. Darkened for v0.2.1 (10 Dec 2026): the mockup's
 *  orange->pink (#f97316 -> #ec4899) fails white-text contrast (2.80 /
 *  3.53); the darker ends (#c2410c -> #be185d) pass at 5.18 / 6.04 while
 *  keeping the same warm orange-to-pink direction. */
export const APP_GRADIENT_TOOLS = 'linear-gradient(135deg, #c2410c, #be185d)';
