// Eduvelto — Encrypt Text engine (Privacy batch, 6 Dec 2026).
//
// Mirrors printxpdf.com/tools/encrypt-text: a message locked with a
// password using AES-256-GCM, the key derived by PBKDF2-SHA256 over
// 250,000 rounds with a fresh random salt and IV. The output is one
// Base64 block holding version + salt + IV + ciphertext, which
// Decrypt Text opens again. Web Crypto does the cipher work — no
// custom cipher code.
//
// HONEST LIMIT (shown in the UI): this is an educational tool, not a
// substitute for proper key management. If
// the password is forgotten the text cannot be recovered — there is
// no back door and no reset.

const VERSION = 1;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const PBKDF2_ROUNDS = 250000;

export const TEXT_CRYPTO_VERSION = VERSION;
export const TEXT_CRYPTO_ROUNDS = PBKDF2_ROUNDS;

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Base64 encode for binary data (works in browser and Node). */
export function base64Encode(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHABET[b0 >> 2];
    out += B64_ALPHABET[((b0 & 0x03) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? B64_ALPHABET[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    out += i + 2 < bytes.length ? B64_ALPHABET[b2 & 0x3f] : '=';
  }
  return out;
}

/**
 * Base64 decode. Whitespace (spaces, line breaks) is ignored, so a
 * block copied out of an email or chat app still opens.
 */
export function base64Decode(input: string): Uint8Array {
  const clean = input.replace(/\s+/g, '');
  if (clean.length === 0) throw new Error('The encrypted block is empty.');
  if (clean.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) {
    throw new Error('The encrypted block is not valid Base64.');
  }
  // Canonical Base64: unused low bits in the last character must be zero,
  // otherwise two different-looking blocks decode to the same bytes.
  if (clean.endsWith('==')) {
    const v = B64_ALPHABET.indexOf(clean[clean.length - 3]);
    if (v < 0 || (v & 0x0f) !== 0) throw new Error('The encrypted block is not valid Base64.');
  } else if (clean.endsWith('=')) {
    const v = B64_ALPHABET.indexOf(clean[clean.length - 2]);
    if (v < 0 || (v & 0x03) !== 0) throw new Error('The encrypted block is not valid Base64.');
  }
  const rev = new Map<string, number>();
  for (let i = 0; i < B64_ALPHABET.length; i += 1) rev.set(B64_ALPHABET[i], i);
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const out = new Uint8Array((clean.length / 4) * 3 - pad);
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = rev.get(clean[i]);
    const c1 = rev.get(clean[i + 1]);
    const c2 = clean[i + 2] === '=' ? 0 : rev.get(clean[i + 2]);
    const c3 = clean[i + 3] === '=' ? 0 : rev.get(clean[i + 3]);
    if (c0 === undefined || c1 === undefined || c2 === undefined || c3 === undefined) {
      throw new Error('The encrypted block is not valid Base64.');
    }
    out[o] = (c0 << 2) | (c1 >> 4);
    o += 1;
    if (clean[i + 2] !== '=') {
      out[o] = ((c1 & 0x0f) << 4) | (c2 >> 2);
      o += 1;
    }
    if (clean[i + 3] !== '=') {
      out[o] = ((c2 & 0x03) << 6) | c3;
      o += 1;
    }
  }
  return out;
}

function subtleCrypto(): SubtleCrypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('This browser does not provide Web Crypto — encryption is unavailable here.');
  }
  return cryptoObj.subtle;
}

function randomBytes(length: number): Uint8Array {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('This browser does not provide secure random numbers — encryption is unavailable here.');
  }
  const bytes = new Uint8Array(length);
  cryptoObj.getRandomValues(bytes);
  return bytes;
}

/** Derive the AES-256-GCM key from a password and salt. */
export async function deriveTextKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const subtle = subtleCrypto();
  const base = await subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ROUNDS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Pack version + salt + IV + ciphertext into one byte array.
 * Layout: [version:1][salt:16][iv:12][ciphertext+tag].
 */
export function packEncryptedBlock(salt: Uint8Array, iv: Uint8Array, ciphertext: Uint8Array): Uint8Array {
  const out = new Uint8Array(1 + salt.length + iv.length + ciphertext.length);
  out[0] = VERSION;
  out.set(salt, 1);
  out.set(iv, 1 + salt.length);
  out.set(ciphertext, 1 + salt.length + iv.length);
  return out;
}

export interface UnpackedBlock {
  version: number;
  salt: Uint8Array;
  iv: Uint8Array;
  ciphertext: Uint8Array;
}

/** Unpack a block; throws a plain-language error on bad input. */
export function unpackEncryptedBlock(block: Uint8Array): UnpackedBlock {
  if (block.length < 1 + SALT_BYTES + IV_BYTES + 1) {
    throw new Error('The encrypted block is too short to be a message from Encrypt Text.');
  }
  const version = block[0];
  if (version !== VERSION) {
    throw new Error(`This block uses version ${version}, which this tool cannot open.`);
  }
  return {
    version,
    salt: block.slice(1, 1 + SALT_BYTES),
    iv: block.slice(1 + SALT_BYTES, 1 + SALT_BYTES + IV_BYTES),
    ciphertext: block.slice(1 + SALT_BYTES + IV_BYTES),
  };
}

/**
 * Encrypt a message with a password. Returns one Base64 block.
 * A fresh random salt and IV are used every time, so the same
 * message never encrypts to the same block twice.
 */
export async function encryptText(plaintext: string, password: string): Promise<string> {
  if (plaintext.length === 0) throw new Error('Type the message to encrypt first.');
  if (password.length === 0) throw new Error('Choose a password first.');
  if (password.trim().length === 0) throw new Error('A password of only spaces is not a password — choose a real one.');
  if ([...password].length < 8) {
    throw new Error('Use a password of at least 8 characters — a passphrase of five or more random words is ideal.');
  }
  const subtle = subtleCrypto();
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const key = await deriveTextKey(password, salt);
  const ciphertext = new Uint8Array(
    await subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(plaintext)),
  );
  return base64Encode(packEncryptedBlock(salt, iv, ciphertext));
}
