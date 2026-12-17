// Eduvelto — TOTP Code Generator engine (Privacy batch, 6 Dec 2026).
//
// Mirrors printxpdf.com/tools/totp-generator: works out the current
// two-factor code from a Base32 secret key or an otpauth:// link,
// exactly as an authenticator app does (RFC 6238). Defaults: 6
// digits, 30-second period, SHA-1 — the combination most services
// use. Digits 6/8, other periods and SHA-256/SHA-512 are supported
// too. HMAC runs through Web Crypto.
//
// WARNING (shown in the UI): a 2FA secret is as sensitive as a
// password — anyone who sees it can make your codes. Prefer a
// proper authenticator app for real accounts.

export type TotpAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';

export interface TotpOptions {
  /** Code length. Default 6. */
  digits?: 6 | 8;
  /** Seconds per code. Default 30. */
  period?: number;
  /** HMAC hash. Default 'SHA-1'. */
  algorithm?: TotpAlgorithm;
  /** Time to generate for (ms since epoch). Default Date.now(). */
  timeMs?: number;
}

export interface TotpResult {
  code: string;
  /** Code for the next period, so the user can see what is coming. */
  nextCode: string;
  secondsRemaining: number;
  period: number;
  digits: number;
  algorithm: TotpAlgorithm;
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** Encode bytes as Base32 (RFC 4648, no padding in the output). */
export function encodeBase32(bytes: Uint8Array): string {
  let out = '';
  let bits = 0;
  let value = 0;
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += BASE32_ALPHABET[(value >> bits) & 31];
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

/**
 * Decode a Base32 secret. Spaces and lower case are fine; trailing
 * `=` padding is accepted. Throws a plain-language error on any
 * character outside the Base32 alphabet.
 */
export function decodeBase32(input: string): Uint8Array {
  const trimmed = input.replace(/\s/g, '').toUpperCase();
  // Padding is only legal at the end, and the unpadded length can
  // never be 1, 3 or 6 mod 8 — those cannot encode whole bytes.
  if (trimmed.includes('=') && !/^[A-Z2-7]+={1,6}$/.test(trimmed)) {
    throw new Error('The secret key is not valid Base32 — check for a stray "=" sign.');
  }
  const clean = trimmed.replace(/=+$/, '');
  if (clean.length === 0) throw new Error('Type the secret key first.');
  if ([1, 3, 6].includes(clean.length % 8)) {
    throw new Error('The secret key has an impossible Base32 length — check for a missing or extra character.');
  }
  // Trailing "=" padding is tolerated in any amount (providers vary).
  // The final character's unused low bits must be zero, otherwise two
  // different-looking secrets silently decode to the same bytes.
  const leftoverBits = (clean.length * 5) % 8;
  if (leftoverBits > 0) {
    const lastValue = BASE32_ALPHABET.indexOf(clean[clean.length - 1]);
    if (lastValue >= 0 && (lastValue & ((1 << leftoverBits) - 1)) !== 0) {
      throw new Error('The secret key is not valid Base32 — its last character is impossible.');
    }
  }
  const values: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error(`The secret has a character that is not Base32: "${ch}".`);
    values.push(idx);
  }
  const out: number[] = [];
  let bits = 0;
  let value = 0;
  for (const v of values) {
    value = (value << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

/** Generate a fresh random Base32 secret (default 20 bytes = 32 characters). */
export function generateTotpSecret(byteLength = 20): string {
  if (!Number.isInteger(byteLength) || byteLength < 10 || byteLength > 64) {
    throw new Error('Secret length must be 10-64 bytes.');
  }
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('This browser does not provide secure random numbers — a secret cannot be generated here.');
  }
  const bytes = new Uint8Array(byteLength);
  cryptoObj.getRandomValues(bytes);
  return encodeBase32(bytes);
}

function subtleCrypto(): SubtleCrypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('This browser does not provide Web Crypto — TOTP codes are unavailable here.');
  }
  return cryptoObj.subtle;
}

/** HMAC-based one-time password for one counter value (RFC 4226). */
export async function hotp(
  secret: Uint8Array,
  counter: number | bigint,
  digits: 6 | 8,
  algorithm: TotpAlgorithm,
): Promise<string> {
  if (!Number.isInteger(digits) || (digits !== 6 && digits !== 8)) {
    throw new Error('Digits must be 6 or 8.');
  }
  if ((typeof counter === 'number' && (!Number.isInteger(counter) || counter < 0)) ||
      (typeof counter === 'bigint' && counter < 0n)) {
    throw new Error('Counter must be a whole number of 0 or more.');
  }
  const subtle = subtleCrypto();
  const key = await subtle.importKey('raw', secret as BufferSource, { name: 'HMAC', hash: algorithm }, false, ['sign']);
  const counterBytes = new Uint8Array(8);
  const view = new DataView(counterBytes.buffer);
  view.setBigUint64(0, BigInt(counter), false);
  const mac = new Uint8Array(await subtle.sign('HMAC', key, counterBytes as BufferSource));
  const offset = mac[mac.length - 1] & 0x0f;
  const binary =
    ((mac[offset] & 0x7f) << 24) |
    ((mac[offset + 1] & 0xff) << 16) |
    ((mac[offset + 2] & 0xff) << 8) |
    (mac[offset + 3] & 0xff);
  const code = binary % 10 ** digits;
  return String(code).padStart(digits, '0');
}

/** Counter value for a time (seconds since epoch / period). */
export function counterForTime(timeMs: number, period: number): number {
  return Math.floor(Math.floor(timeMs / 1000) / period);
}

/** Whole seconds left before the current code changes. */
export function secondsRemaining(timeMs: number, period: number): number {
  const elapsed = Math.floor(timeMs / 1000) % period;
  return period - elapsed;
}

/**
 * Work out the current TOTP code for a Base32 secret. `secret` may
 * also be an otpauth:// URI — it is parsed first (see below).
 */
export async function totpCode(secret: string, options: TotpOptions = {}): Promise<TotpResult> {
  const parsed = secret.trim().startsWith('otpauth://') ? parseOtpauthUri(secret) : null;
  const secretText = parsed?.secret ?? secret;
  const digits = options.digits ?? parsed?.digits ?? 6;
  const period = options.period ?? parsed?.period ?? 30;
  const algorithm = options.algorithm ?? parsed?.algorithm ?? 'SHA-1';
  if (!Number.isInteger(period) || period < 1 || period > 300) {
    throw new Error('Period must be 1-300 seconds.');
  }
  const secretBytes = decodeBase32(secretText);
  if (secretBytes.length < 10) {
    throw new Error('The secret key is too short — a real TOTP secret is at least 10 bytes (16 Base32 characters). Check for missing characters.');
  }
  const timeMs = options.timeMs ?? Date.now();
  if (!Number.isFinite(timeMs) || timeMs < 0) throw new Error('The time for the code is not valid.');
  const counter = counterForTime(timeMs, period);
  const code = await hotp(secretBytes, counter, digits, algorithm);
  const nextCode = await hotp(secretBytes, counter + 1, digits, algorithm);
  return {
    code,
    nextCode,
    secondsRemaining: secondsRemaining(timeMs, period),
    period,
    digits,
    algorithm,
  };
}

export interface ParsedOtpauth {
  secret: string;
  label: string;
  issuer: string;
  digits: 6 | 8;
  period: number;
  algorithm: TotpAlgorithm;
}

function parseAlgorithm(value: string | null): TotpAlgorithm {
  const upper = (value ?? 'SHA1').toUpperCase().replace('-', '');
  if (upper === 'SHA1') return 'SHA-1';
  if (upper === 'SHA256') return 'SHA-256';
  if (upper === 'SHA512') return 'SHA-512';
  throw new Error(`Unsupported TOTP algorithm: ${value}. Use SHA1, SHA256 or SHA512.`);
}

/**
 * Parse an otpauth://totp/ provisioning URI (the link behind a
 * 2FA QR code). Returns the secret plus the digits, period and
 * algorithm it carries. HOTP (counter) links are refused — this
 * tool makes time-based codes only.
 */
export function parseOtpauthUri(uri: string): ParsedOtpauth {
  const text = uri.trim();
  if (!text.toLowerCase().startsWith('otpauth://')) {
    throw new Error('That is not an otpauth:// link.');
  }
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new Error('The otpauth:// link could not be read.');
  }
  if (url.hostname.toLowerCase() !== 'totp') {
    throw new Error('Only otpauth://totp/ links are supported — counter-based (hotp) links are not.');
  }
  let rawLabel: string;
  try {
    rawLabel = decodeURIComponent(url.pathname.replace(/^\//, ''));
  } catch {
    throw new Error('The otpauth:// link label has a broken % escape.');
  }
  const params = url.searchParams;
  const secret = (params.get('secret') ?? '').trim();
  if (secret === '') throw new Error('The otpauth:// link has no secret.');
  const labelParts = rawLabel.split(':');
  const label = labelParts.length > 1 ? labelParts.slice(1).join(':') : rawLabel;
  const issuer = params.get('issuer') ?? (labelParts.length > 1 ? labelParts[0] : '');
  const digitsRaw = params.get('digits');
  const digits: 6 | 8 = digitsRaw === '8' ? 8 : digitsRaw === '6' || digitsRaw === null ? 6 : (() => { throw new Error('Digits in the link must be 6 or 8.'); })();
  const periodRaw = params.get('period');
  if (periodRaw !== null && !/^\d+$/.test(periodRaw)) {
    throw new Error('Period in the link must be 1-300 seconds.');
  }
  const period = periodRaw === null ? 30 : Number(periodRaw);
  if (!Number.isInteger(period) || period < 1 || period > 300) {
    throw new Error('Period in the link must be 1-300 seconds.');
  }
  return { secret, label, issuer, digits, period, algorithm: parseAlgorithm(params.get('algorithm')) };
}

export interface OtpauthParams {
  secret: string;
  label?: string;
  issuer?: string;
  digits?: 6 | 8;
  period?: number;
  algorithm?: TotpAlgorithm;
}

/**
 * Build the otpauth://totp/ provisioning URI for a secret, so it
 * can be scanned as a QR code by an authenticator app. The URI is
 * shown as text and as a QR code.
 */
export function buildOtpauthUri(params: OtpauthParams): string {
  const digits = params.digits ?? 6;
  const period = params.period ?? 30;
  if (digits !== 6 && digits !== 8) throw new Error('Digits must be 6 or 8.');
  if (!Number.isInteger(period) || period < 1 || period > 300) {
    throw new Error('Period must be 1-300 seconds.');
  }
  const secret = params.secret.replace(/[\s=]/g, '').toUpperCase();
  if (secret === '') throw new Error('A secret is needed to build the provisioning link.');
  decodeBase32(secret);
  const issuer = (params.issuer ?? '').trim();
  const label = (params.label ?? '').trim() || 'Eduvelto';
  const account = issuer ? `${issuer}:${label}` : label;
  const query = new URLSearchParams({ secret });
  if (issuer) query.set('issuer', issuer);
  query.set('algorithm', (params.algorithm ?? 'SHA-1').replace('-', ''));
  query.set('digits', String(digits));
  query.set('period', String(period));
  return `otpauth://totp/${encodeURIComponent(account)}?${query.toString()}`;
}
