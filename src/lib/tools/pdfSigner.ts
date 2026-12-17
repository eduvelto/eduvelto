// Eduvelto — Sign PDF logic (6 Dec 2026, PDF batch slice 3: canvas
// editors).
//
// A visible electronic signature drawn INTO the page — explicitly NOT
// a certificate-based digital signature (no tamper seal). The signer
// places image items (drawn / typed / uploaded signature) plus a date
// text item through the shared canvas editor engine
// (pdfCanvasEditor.ts); this file holds only the signer-specific
// pieces: the date format, saved signatures (browser localStorage
// only — Eduvelto has no account tie for them), and the sign wrapper.
//
// Pure except for the lazy pdf-lib import and localStorage.

import {
  applyEditorItemsToPdf,
  countItems,
  type ItemsByPage,
} from './pdfCanvasEditor';

export const SIGNATURE_STORAGE_KEY = 'eduvelto-saved-signatures';
export const MAX_SAVED_SIGNATURES = 5;

export interface SavedSignature {
  id: string;
  name: string;
  dataUrl: string;
  mime: 'image/png' | 'image/jpeg';
  createdAt: number;
}

export interface SignatureStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): SignatureStorage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      const ls = (globalThis as unknown as { localStorage: SignatureStorage }).localStorage;
      return ls ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

/** Today's date as stamped next to a signature, e.g. "6 December 2026". */
export function formatSignatureDate(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function loadSavedSignatures(storage?: SignatureStorage | null): SavedSignature[] {
  const store = storage ?? defaultStorage();
  if (!store) return [];
  try {
    const raw = store.getItem(SIGNATURE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed
      .filter((s): s is SavedSignature => isValidSavedSignature(s))
      .filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)))
      .slice(0, MAX_SAVED_SIGNATURES);
  } catch {
    return [];
  }
}

/** A saved signature is only trusted when every field is well-formed
 *  and the image is an inline PNG/JPEG data URL (never a remote or
 *  script URL smuggled through storage). Pure. */
export function isValidSavedSignature(s: unknown): s is SavedSignature {
  if (typeof s !== 'object' || s === null) return false;
  const v = s as SavedSignature;
  return (
    typeof v.id === 'string' && v.id !== '' &&
    typeof v.name === 'string' &&
    typeof v.createdAt === 'number' && Number.isFinite(v.createdAt) &&
    (v.mime === 'image/png' || v.mime === 'image/jpeg') &&
    typeof v.dataUrl === 'string' &&
    v.dataUrl.startsWith(`data:${v.mime};base64,`)
  );
}

export function saveSignature(
  signature: SavedSignature,
  storage?: SignatureStorage | null,
): SavedSignature[] {
  const store = storage ?? defaultStorage();
  if (!isValidSavedSignature(signature)) return loadSavedSignatures(store);
  const current = loadSavedSignatures(store).filter((s) => s.id !== signature.id);
  const next = [signature, ...current].slice(0, MAX_SAVED_SIGNATURES);
  try {
    store?.setItem(SIGNATURE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or unavailable — the signature still works this session.
  }
  return next;
}

export function removeSavedSignature(id: string, storage?: SignatureStorage | null): SavedSignature[] {
  const store = storage ?? defaultStorage();
  const next = loadSavedSignatures(store).filter((s) => s.id !== id);
  try {
    store?.setItem(SIGNATURE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures.
  }
  return next;
}

export function clearSavedSignatures(storage?: SignatureStorage | null): void {
  const store = storage ?? defaultStorage();
  try {
    store?.removeItem(SIGNATURE_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Draw the placed signature/date items into the PDF.
 *
 * @throws when nothing was placed yet, or the file cannot be read.
 */
export async function signPdf(
  pdf: Blob,
  items: ItemsByPage,
): Promise<{ blob: Blob; pageCount: number; itemCount: number; replacedChars: number }> {
  if (countItems(items) === 0) {
    throw new Error('Place a signature or a date on a page first');
  }
  return applyEditorItemsToPdf(pdf, items);
}
