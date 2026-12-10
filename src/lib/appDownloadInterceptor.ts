// Eduvelto app — in-app download interceptor (v0.2.7, A1).
//
// A stock Android WebView does not download blob: URLs, so the ~46
// tools that download through a hidden <a download> anchor
// (downloadRef.current?.click()) silently do nothing inside the APK.
// Rather than editing every tool, the app shell installs ONE
// capture-phase click listener (app-only): a click on an
// <a download href="blob:..."> (or data:...) fires the native save
// path (Filesystem cache + share sheet) in parallel. The anchor's own
// click is harmless in the WebView and is left to run, so a failed
// native attempt degrades to today's behaviour, never worse. Outside
// the native app the listener is a no-op (isNativeApp() gate).
//
// The listener is deliberately forgiving: anything it cannot handle
// (no anchor, non-blob href, fetch/share failure) is ignored —
// downloads must never break the page they live on.
import { downloadBlobInApp } from './nativeFileDownload';
import { isNativeApp } from './isNativeApp';

export interface DownloadAnchorLike {
  getAttribute(name: string): string | null;
  download?: string;
}

/**
 * Pure decision: should this anchor go through the native save path?
 * Returns the fetchable URL + filename, or null to leave the click
 * alone (not the native app, no anchor, or a non-downloadable href).
 */
export function appDownloadTarget(
  anchor: DownloadAnchorLike | null | undefined,
): { url: string; filename: string } | null {
  if (!anchor || !isNativeApp()) return null;
  const href = anchor.getAttribute('href');
  if (!href || (!href.startsWith('blob:') && !href.startsWith('data:'))) return null;
  return { url: href, filename: anchor.download?.trim() || 'download' };
}

/** Document click listener (capture phase) — see module header. */
export function handleAppDownloadClick(event: { target: unknown }): void {
  const target = event.target as { closest?: (selector: string) => unknown } | null;
  if (!target || typeof target.closest !== 'function') return;
  const anchor = target.closest('a[download]') as DownloadAnchorLike | null;
  const found = appDownloadTarget(anchor);
  if (!found) return;
  void fetch(found.url)
    .then((res) => res.blob())
    .then((blob) => downloadBlobInApp(blob, found.filename))
    .catch(() => undefined);
}

/** Install the listener on `document`; returns an uninstaller. App-only. */
export function installAppDownloadInterceptor(): () => void {
  document.addEventListener('click', handleAppDownloadClick, true);
  return () => document.removeEventListener('click', handleAppDownloadClick, true);
}
