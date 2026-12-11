// Eduvelto app — Edu Studio font catalogue (v0.2.8).
//
// The 30-font list from Gemini f16, adapted (not copied verbatim —
// f16 is a vanilla-JS demo; this is the React catalogue). NOTE: f16's
// badge says "30 Fonts" but its array holds 29 entries — the
// catalogue below is those 29, grouped, with English labels; the
// samples are design content in-script, not UI.
//
// Bundling: the Bangla 9 + main Latin display fonts ship as local
// woff2 under public/fonts/ (see appStudioFonts.css) with @font-face,
// so the canvas paints offline in the APK. Weights bundled per font
// are listed in `bundledWeights` — document.fonts.load() for the
// active font runs before every canvas draw (see loadStudioFont).
// Noto Sans JP / KR ship their Latin subset only: Google Fonts css2
// serves CJK as ~124 unicode-range slices each (megabytes), so CJK
// glyphs fall back to the system font — acceptable for an
// English/Bangla-first editor, and loadStudioFont never throws.

export interface StudioFont {
  name: string;
  group: string;
  sample: string;
  /** Weights shipped as local woff2. Other weights fall back gracefully. */
  bundledWeights: number[];
}

export const STUDIO_FONTS: StudioFont[] = [
  { name: 'Hind Siliguri', group: 'Bangla', sample: 'আধুনিক বাংলা ডিজাইন • Edu Studio', bundledWeights: [400, 700] },
  { name: 'Anek Bangla', group: 'Bangla', sample: 'বোল্ড হেডিং ও পোস্টার বাংলা ফন্ট', bundledWeights: [700] },
  { name: 'Noto Sans Bengali', group: 'Bangla', sample: 'পরিষ্কার বাংলা টেক্সট ও হেডিং', bundledWeights: [400, 700] },
  { name: 'Noto Serif Bengali', group: 'Bangla', sample: 'এডিটোরিয়াল ও প্রিন্ট স্টাইল বাংলা', bundledWeights: [700] },
  { name: 'Galada', group: 'Bangla', sample: 'স্টাইলিশ ডিসপ্লে বাংলা ফন্ট', bundledWeights: [400] },
  { name: 'Atma', group: 'Bangla', sample: 'ক্রিয়েটিভ পোস্টার ও ব্যানার বাংলা', bundledWeights: [700] },
  { name: 'Tiro Bangla', group: 'Bangla', sample: 'ক্লাসিক বাংলা সাহিত্য ও টাইটেল', bundledWeights: [400] },
  { name: 'Mina', group: 'Bangla', sample: 'মসৃণ ও সহজপাঠ্য বাংলা ফন্ট', bundledWeights: [700] },
  { name: 'Baloo Da 2', group: 'Bangla', sample: 'বোল্ড গ্রাফিক্স ও থাম্বনেইল বাংলা', bundledWeights: [700] },

  { name: 'Inter', group: 'English', sample: 'Clean Modern UI & Poster Design', bundledWeights: [400, 700, 800] },
  { name: 'Poppins', group: 'English', sample: 'Geometric Bold Headline Style', bundledWeights: [700, 800] },
  { name: 'Montserrat', group: 'English', sample: 'Brand Identity & Banner Typography', bundledWeights: [700, 800] },
  { name: 'Playfair Display', group: 'English', sample: 'Editorial Luxury Serif Title', bundledWeights: [700, 800] },
  { name: 'Bebas Neue', group: 'English', sample: 'HIGH IMPACT POSTER DISPLAY', bundledWeights: [400] },
  { name: 'Oswald', group: 'English', sample: 'Condensed Modern Notice & Ad', bundledWeights: [700] },
  { name: 'Lora', group: 'English', sample: 'Classic Quote & Story Card Serif', bundledWeights: [700] },
  { name: 'Raleway', group: 'English', sample: 'Elegant Subtitle & Card Font', bundledWeights: [700] },
  { name: 'Pacifico', group: 'English', sample: 'Handwritten Script Badge Style', bundledWeights: [400] },
  { name: 'JetBrains Mono', group: 'English', sample: 'Tech, Code & Utility Tag Style', bundledWeights: [700] },
  { name: 'Cinzel', group: 'English', sample: 'CLASSIC ROYAL TITLE STYLE', bundledWeights: [700] },
  { name: 'Roboto Slab', group: 'English', sample: 'Strong Slab Serif Poster Font', bundledWeights: [700] },
  { name: 'Ubuntu', group: 'English', sample: 'Friendly Modern Tech Font', bundledWeights: [700] },

  { name: 'Noto Naskh Arabic', group: 'Arabic', sample: 'مرحبا بكم في استوديو إيدو', bundledWeights: [700] },
  { name: 'Amiri', group: 'Arabic', sample: 'خط عربي كلاسيكي أنيق للتصاميم', bundledWeights: [700] },
  { name: 'Noto Sans Devanagari', group: 'Hindi / Indic', sample: 'नमस्ते एडु स्टूडियो • आधुनिक डिज़ाइन', bundledWeights: [700] },
  { name: 'Plus Jakarta Sans', group: 'Spanish / Latin', sample: '¡Hola! Diseño moderno y rápido', bundledWeights: [700] },
  { name: 'DM Sans', group: 'Multi-Lang', sample: 'Bonjour • Guten Tag • Smart Studio', bundledWeights: [700] },
  { name: 'Noto Sans JP', group: 'Japanese', sample: 'こんにちは • エデュスタジオ', bundledWeights: [700] },
  { name: 'Noto Sans KR', group: 'Korean', sample: '안녕하세요 • 에듀 스튜디오', bundledWeights: [700] },
];

export const STUDIO_FONT_GROUPS: string[] = [...new Set(STUDIO_FONTS.map((f) => f.group))];

export function findStudioFont(name: string): StudioFont | null {
  return STUDIO_FONTS.find((f) => f.name === name) ?? null;
}

export function isStudioFont(name: string): boolean {
  return findStudioFont(name) !== null;
}

export const STUDIO_DEFAULT_FONT = 'Hind Siliguri';

/**
 * Load one font face before drawing. Picks the closest bundled
 * weight (700 for bold text, 400 otherwise) so the canvas never
 * draws with a fallback while the woff2 is still loading. Returns
 * false when the FontFace API is unavailable or the load fails —
 * the caller draws anyway with the fallback font. Never throws.
 */
export async function loadStudioFont(name: string, bold: boolean, size = 48): Promise<boolean> {
  try {
    if (typeof document === 'undefined' || !document.fonts?.load) return false;
    const font = findStudioFont(name);
    const weight = font
      ? bold
        ? Math.max(...font.bundledWeights)
        : font.bundledWeights.includes(400)
          ? 400
          : Math.min(...font.bundledWeights)
      : bold
        ? 700
        : 400;
    await document.fonts.load(`${weight} ${size}px "${name}"`);
    return true;
  } catch {
    return false;
  }
}

/** Load every font a design's text layers use. Never throws. */
export async function loadDesignFonts(
  fonts: { font: string; bold: boolean; size: number }[],
): Promise<void> {
  const seen = new Set<string>();
  for (const f of fonts) {
    const key = `${f.font}|${f.bold}`;
    if (seen.has(key)) continue;
    seen.add(key);
    await loadStudioFont(f.font, f.bold, f.size);
  }
}
