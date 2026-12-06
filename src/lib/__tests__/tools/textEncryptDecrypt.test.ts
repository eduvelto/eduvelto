// Eduvelto — Encrypt Text / Decrypt Text engine tests (Privacy batch, 6 Dec 2026).
// WebCrypto (PBKDF2-SHA256 250,000 rounds + AES-256-GCM) runs in Node's
// crypto.subtle here, the same API the browser uses.

import { describe, expect, it } from 'vitest';
import {
  base64Decode,
  base64Encode,
  encryptText,
  packEncryptedBlock,
  unpackEncryptedBlock,
} from '../../tools/textEncrypt';
import { decryptText } from '../../tools/textDecrypt';

describe('base64 helpers', () => {
  it('round-trips binary data', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
    expect(base64Decode(base64Encode(bytes))).toEqual(bytes);
    expect(base64Encode(new Uint8Array([104, 105]))).toBe('aGk=');
    expect(base64Decode('aGk=')).toEqual(new Uint8Array([104, 105]));
  });

  it('ignores whitespace when decoding', () => {
    expect(base64Decode('aGk\n=\r\n')).toEqual(new Uint8Array([104, 105]));
    expect(base64Decode(' a G k = ')).toEqual(new Uint8Array([104, 105]));
  });

  it('rejects bad Base64', () => {
    expect(() => base64Decode('!!!')).toThrow('Base64');
    expect(() => base64Decode('abc')).toThrow('Base64');
    expect(() => base64Decode('')).toThrow('empty');
  });
});

describe('pack/unpack block', () => {
  it('round-trips version, salt, IV and ciphertext', () => {
    const salt = new Uint8Array(16).fill(7);
    const iv = new Uint8Array(12).fill(9);
    const cipher = new Uint8Array([1, 2, 3, 4, 5]);
    const packed = packEncryptedBlock(salt, iv, cipher);
    expect(packed[0]).toBe(1);
    expect(packed.length).toBe(1 + 16 + 12 + 5);
    const out = unpackEncryptedBlock(packed);
    expect(out.version).toBe(1);
    expect(out.salt).toEqual(salt);
    expect(out.iv).toEqual(iv);
    expect(out.ciphertext).toEqual(cipher);
  });

  it('rejects a short block and an unknown version', () => {
    expect(() => unpackEncryptedBlock(new Uint8Array(10))).toThrow('too short');
    const bad = new Uint8Array(40);
    bad[0] = 9;
    expect(() => unpackEncryptedBlock(bad)).toThrow('version 9');
  });
});

describe('encryptText / decryptText round-trip', () => {
  it('encrypts and decrypts the same message', async () => {
    const block = await encryptText('গোপন বার্তা — hello world!', 'correct horse battery staple');
    expect(typeof block).toBe('string');
    expect(block.length).toBeGreaterThan(20);
    expect(await decryptText(block, 'correct horse battery staple')).toBe('গোপন বার্তা — hello world!');
  });

  it('never encrypts the same message to the same block twice', async () => {
    const a = await encryptText('same message', 'some-strong-password');
    const b = await encryptText('same message', 'some-strong-password');
    expect(a).not.toBe(b);
    expect(await decryptText(a, 'some-strong-password')).toBe('same message');
    expect(await decryptText(b, 'some-strong-password')).toBe('same message');
  });

  it('handles long and empty-ish messages', async () => {
    const long = 'ক'.repeat(5000);
    expect(await decryptText(await encryptText(long, 'long-password-here'), 'long-password-here')).toBe(long);
  });

  it('tolerates line breaks and spaces in the pasted block', async () => {
    const block = await encryptText('paste me', 'some-strong-password');
    const wrapped = `${block.slice(0, 10)}\n  ${block.slice(10, 20)}\n${block.slice(20)}`;
    expect(await decryptText(wrapped, 'some-strong-password')).toBe('paste me');
  });

  it('reports a wrong password clearly', async () => {
    const block = await encryptText('secret', 'right-password-1');
    await expect(decryptText(block, 'wrong-password-2')).rejects.toThrow('Wrong password');
  });

  it('reports a damaged block clearly', async () => {
    const block = await encryptText('secret', 'right-password-1');
    const bytes = base64Decode(block);
    bytes[bytes.length - 1] ^= 0xff;
    const damaged = base64Encode(bytes);
    await expect(decryptText(damaged, 'right-password-1')).rejects.toThrow('Wrong password');
  });

  it('rejects a block in another format', async () => {
    await expect(decryptText(base64Encode(new TextEncoder().encode('hello')), 'password-123')).rejects.toThrow(
      'too short',
    );
    await expect(decryptText('not base64 at all!!!', 'password-123')).rejects.toThrow('Base64');
  });

  it('validates inputs', async () => {
    await expect(encryptText('', 'some-password')).rejects.toThrow('message');
    await expect(encryptText('text', '')).rejects.toThrow('password');
    await expect(encryptText('text', 'short')).rejects.toThrow('at least 8 characters');
    await expect(decryptText('', 'some-password')).rejects.toThrow('block');
    await expect(decryptText('aGk=', '')).rejects.toThrow('password');
  });
});
