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
/** Studio card. */
export const APP_GRADIENT_STUDIO = 'linear-gradient(135deg, #6366f1, #2563eb)';
/** All Tools card. */
export const APP_GRADIENT_TOOLS = 'linear-gradient(135deg, #f97316, #ec4899)';
