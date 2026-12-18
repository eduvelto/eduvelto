/**
 * Screen Resolution Checker — reports the VISITOR's own screen via
 * window.screen (read in the UI only). This file is pure: it formats a
 * ScreenInfo object into display values, so it can be tested in Node.
 */
export interface ScreenInfo {
  width: number;
  height: number;
  availWidth: number;
  availHeight: number;
  colorDepth: number;
  pixelDepth: number;
  devicePixelRatio: number;
  orientation: string;
}

export function readScreenInfo(): ScreenInfo | null {
  if (typeof window === 'undefined' || !window.screen) return null;
  const { width, height } = window.screen;
  // A 0/NaN size (odd embed, headless shell) is not a real screen —
  // report "could not read" instead of headlining "0 × 0".
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  const dpr = window.devicePixelRatio;
  return {
    width,
    height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
    colorDepth: window.screen.colorDepth,
    pixelDepth: window.screen.pixelDepth,
    devicePixelRatio: Number.isFinite(dpr) && dpr > 0 ? dpr : 1,
    orientation: window.screen.orientation?.type ?? 'unknown',
  };
}

/**
 * Approximate physical pixels: screen.width/height are CSS pixels,
 * so a retina display reports e.g. 1920×1080 CSS at ratio 2 while
 * the panel is 3840×2160. Browser zoom also moves the ratio, so
 * this is an estimate, labelled as such in the UI.
 */
export function physicalSize(info: ScreenInfo): { width: number; height: number } {
  return {
    width: Math.round(info.width * info.devicePixelRatio),
    height: Math.round(info.height * info.devicePixelRatio),
  };
}

export function screenSummary(info: ScreenInfo): string {
  return `${info.width} × ${info.height}`;
}

export function isCommonResolution(info: ScreenInfo): boolean {
  const common = ['1920×1080', '1366×768', '1440×900', '1536×864', '1280×720', '360×640', '390×844', '412×915'];
  // A rotated phone (844×390) is the same common screen as 390×844.
  return (
    common.includes(`${info.width}×${info.height}`) ||
    common.includes(`${info.height}×${info.width}`)
  );
}
