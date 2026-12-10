// Eduvelto app — native document scanner bridge (v0.2.1, 10 Dec 2026).
//
// The owner reported the in-app camera "does not turn on" on his phone
// (v0.2.0). The web getUserMedia path depends on the WebView granting a
// runtime permission request, which is fragile across devices; the
// reliable native path is Google's ML Kit Document Scanner, opened
// through @capacitor-mlkit/document-scanner — exactly the opener the
// owner-supplied Gemini code (f11-scanner.js) describes, adapted here
// to the plugin's real v8.2.2 API (f11 used resultFormats 'ALL'; the
// real enum is 'JPEG' | 'PDF' | 'JPEG_PDF', and f11's `pdf` result is
// `pdf: { uri, pageCount }`). The native scanner brings its own camera
// UI with automatic edge detection, so it replaces the WebView camera
// for the primary flow; the web camera stays as a fallback.
//
// Flow: check the Google scanner module is available (it ships with
// Google Play Services and is already present on most devices) → open
// the scanner in FULL mode with gallery import → read each returned
// JPEG (content:// URI) through Capacitor Filesystem → hand the Files
// to the P11/Phase-1 pipeline (ScanToPdfTool.handleFiles), which keeps
// per-page crop/rotate/erase/filters and the PDF export.
//
// Web-only: isNativeApp() is false, so nativeScanToFiles() returns
// null and the caller falls back to the web camera / photo upload.
// No login, no upload, nothing leaves the device.
import { Capacitor } from '@capacitor/core';
import { DocumentScanner } from '@capacitor-mlkit/document-scanner';
import { Filesystem } from '@capacitor/filesystem';

/** True only inside the Capacitor Android app (never in a browser). */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Open the native ML Kit document scanner and return the scanned pages
 * as JPEG Files, or null when not running inside the native app.
 * Throws an Error with a user-facing English message when the scanner
 * cannot start (module installing, permission denied, cancelled).
 */
export async function nativeScanToFiles(): Promise<File[] | null> {
  if (!isNativeApp()) return null;

  const { available } = await DocumentScanner.isGoogleDocumentScannerModuleAvailable();
  if (!available) {
    // First-time only: start the Play Services module download and ask
    // the user to retry — the install itself is asynchronous.
    await DocumentScanner.installGoogleDocumentScannerModule();
    throw new Error(
      'Installing the document scanner (first time) — please try again in a moment.',
    );
  }

  const result = await DocumentScanner.scanDocument({
    scannerMode: 'FULL',
    resultFormats: 'JPEG',
    galleryImportAllowed: true,
    pageLimit: 50,
  });
  const uris = result.scannedImages ?? [];
  if (uris.length === 0) return [];

  const files: File[] = [];
  for (let i = 0; i < uris.length; i += 1) {
    try {
      const { data } = await Filesystem.readFile({ path: uris[i] });
      const bytes = Uint8Array.from(atob(data as string), (c) => c.charCodeAt(0));
      files.push(new File([bytes], `scan-${i + 1}.jpg`, { type: 'image/jpeg' }));
    } catch {
      // One unreadable page must not lose the rest of the scan.
    }
  }
  if (files.length === 0) {
    throw new Error(
      'The scanned pages could not be read — try the camera button or upload photos instead.',
    );
  }
  return files;
}
