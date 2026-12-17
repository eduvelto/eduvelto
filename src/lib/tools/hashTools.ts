/**
 * UUID & hash generator — pure logic.
 * UUIDs use crypto.randomUUID (fallback: getRandomValues). SHA-1/256/384/512
 * use Web Crypto (crypto.subtle, async); MD5 uses the local implementation
 * in ./md5.ts because browsers have no MD5 API. No network, no DOM.
 */
import { md5Hex } from './md5';

export type ShaAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';

export function generateUuid(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const bytes = new Uint8Array(16);
  // Never fall back to Math.random for an identifier that may be
  // used as a secret — fail clearly instead.
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('This browser does not provide secure random numbers — UUID generation is unavailable here.');
  }
  c.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** UUID version (1–8), 0 for the nil UUID, null when not a valid UUID. */
export function uuidVersion(value: string): number | null {
  const v = value.trim();
  if (/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(v)) return 0;
  if (!isValidUuid(v)) return null;
  return Number(v[14]);
}

export function isValidUuid(value: string): boolean {
  const v = value.trim();
  if (/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(v)) return true; // nil UUID
  // Versions 1-8 (v6/v7/v8 are in current use), RFC variant bits.
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

export async function shaHex(text: string, algorithm: ShaAlgorithm): Promise<string> {
  const c = globalThis.crypto;
  if (!c || !c.subtle) throw new Error('SHA hashing needs Web Crypto (crypto.subtle), which this browser does not provide.');
  const digest = await c.subtle.digest(algorithm, new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function md5(text: string): string {
  return md5Hex(text);
}

export async function hashText(text: string, algorithm: 'MD5' | ShaAlgorithm): Promise<string> {
  if (algorithm === 'MD5') return md5Hex(text);
  return shaHex(text, algorithm);
}
