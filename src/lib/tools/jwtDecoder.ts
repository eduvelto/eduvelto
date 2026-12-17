/**
 * JWT Token Decoder — pure logic. Splits the token and Base64URL-decodes
 * the header and payload. The signature is NEVER verified here — decoding
 * is not verification, and the UI says so plainly.
 */
import { decodeBase64Url } from './base64';

export type JwtWarning =
  | 'empty-signature'
  | 'exp-not-a-number'
  | 'exp-out-of-range'
  | 'nbf-in-future'
  | 'iat-not-a-number';

export interface JwtDecoded {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  /** Expiry as an ISO date string when the payload has a numeric `exp`. */
  expiresAt?: string;
  /** True when `exp` is in the past. */
  expired?: boolean;
  /** `nbf` (not-before) as an ISO date string when numeric. */
  notBefore?: string;
  /** `iat` (issued-at) as an ISO date string when numeric. */
  issuedAt?: string;
  /** Honest flags the UI translates; never a validity claim. */
  warnings: JwtWarning[];
}

function numericDate(value: unknown): Date | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function decodeJwt(token: string): JwtDecoded {
  // People paste the whole Authorization header value.
  const cleaned = token.trim().replace(/^Bearer\s+/i, '').trim();
  const parts = cleaned.split('.');
  if (parts.length !== 3 || parts[0] === '' || parts[1] === '') {
    throw new Error('A JWT has three parts separated by dots: header.payload.signature');
  }
  // An empty third part is the alg=none form; it decodes, with a warning.
  if (parts[2] !== '' && !/^[A-Za-z0-9_-]+={0,2}$/.test(parts[2])) {
    throw new Error('The JWT signature is not valid Base64URL — check the token.');
  }
  const decodePart = (part: string, label: string): unknown => {
    let text: string;
    try {
      text = decodeBase64Url(part);
    } catch {
      throw new Error(`The JWT ${label} is not valid Base64URL — check the token.`);
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`The JWT ${label} is not valid JSON — check the token.`);
    }
  };
  const header = decodePart(parts[0], 'header');
  const payload = decodePart(parts[1], 'payload');
  if (typeof header !== 'object' || header === null || Array.isArray(header)) {
    throw new Error('The JWT header is not a JSON object.');
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new Error('The JWT payload is not a JSON object.');
  }
  const claims = payload as Record<string, unknown>;
  const warnings: JwtWarning[] = [];
  if (parts[2] === '') warnings.push('empty-signature');
  const decoded: JwtDecoded = {
    header: header as Record<string, unknown>,
    payload: claims,
    signature: parts[2],
    warnings,
  };
  if ('exp' in claims) {
    if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp)) {
      warnings.push('exp-not-a-number');
    } else {
      const date = numericDate(claims.exp);
      if (date === null) warnings.push('exp-out-of-range');
      else {
        decoded.expiresAt = date.toISOString();
        decoded.expired = date.getTime() < Date.now();
      }
    }
  }
  const nbf = numericDate(claims.nbf);
  if (nbf !== null) {
    decoded.notBefore = nbf.toISOString();
    if (nbf.getTime() > Date.now()) warnings.push('nbf-in-future');
  }
  if ('iat' in claims && numericDate(claims.iat) === null) warnings.push('iat-not-a-number');
  const iat = numericDate(claims.iat);
  if (iat !== null) decoded.issuedAt = iat.toISOString();
  return decoded;
}
