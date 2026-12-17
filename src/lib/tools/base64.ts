/**
 * ONE base64 engine, shared by base64-encoder-decoder and jwt-token-decoder.
 * Pure functions, no DOM. UTF-8 text in and out; base64url variant for JWT.
 * Uses the platform btoa/atob (available in browsers and in Node 16+).
 */

function utf8ToBinary(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return binary;
}

function binaryToUtf8(binary: string): string {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function encodeBase64(text: string): string {
  return btoa(utf8ToBinary(text));
}

export function decodeBase64(encoded: string): string {
  const cleaned = encoded.replace(/\s/g, '');
  if (cleaned === '') return '';
  // Padding is often lost when Base64 is copied through a URL or a
  // message, so missing trailing "=" is accepted and restored. A
  // length of 1 mod 4 can never be Base64, and "=" anywhere except
  // up to two at the very end is rejected.
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned) || cleaned.replace(/=+$/, '').length % 4 === 1) {
    throw new Error('Not valid Base64: use only A–Z, a–z, 0–9, + and /, with up to two = at the end.');
  }
  const core = cleaned.replace(/=+$/, '');
  const padded = core + '='.repeat((4 - (core.length % 4)) % 4);
  try {
    return binaryToUtf8(atob(padded));
  } catch {
    throw new Error('Not valid Base64 text (decoding failed).');
  }
}

export function encodeBase64Url(text: string): string {
  return encodeBase64(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBase64Url(encoded: string): string {
  const cleaned = encoded.replace(/\s/g, '');
  if (cleaned === '') return '';
  // Optional trailing padding is accepted (some encoders keep it);
  // a core length of 1 mod 4 can never be Base64URL.
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(cleaned) || cleaned.replace(/=+$/, '').length % 4 === 1) {
    throw new Error('Not valid Base64URL: use only A–Z, a–z, 0–9, - and _, with up to two = at the end.');
  }
  return decodeBase64(cleaned.replace(/-/g, '+').replace(/_/g, '/'));
}

export function isValidBase64(value: string): boolean {
  try {
    decodeBase64(value);
    return true;
  } catch {
    return false;
  }
}
