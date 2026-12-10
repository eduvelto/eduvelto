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

/** Word-of-the-Day card + centre scan button. */
export const APP_GRADIENT_MAIN = 'linear-gradient(135deg, #7c3aed, #2563eb)';
/** Studio card. Darkened for v0.2.1 (10 Dec 2026): the mockup's indigo
 *  #6366f1 fails white-text contrast (4.47); #4f46e5 passes at 6.29. */
export const APP_GRADIENT_STUDIO = 'linear-gradient(135deg, #4f46e5, #2563eb)';
/** All Tools card. Darkened for v0.2.1 (10 Dec 2026): the mockup's
 *  orange->pink (#f97316 -> #ec4899) fails white-text contrast (2.80 /
 *  3.53); the darker ends (#c2410c -> #be185d) pass at 5.18 / 6.04 while
 *  keeping the same warm orange-to-pink direction. */
export const APP_GRADIENT_TOOLS = 'linear-gradient(135deg, #c2410c, #be185d)';
