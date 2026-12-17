// Eduvelto — Decrypt Text engine (Privacy batch, 6 Dec 2026).
//
// Mirrors printxpdf.com/tools/decrypt-text: opens a message locked
// with Encrypt Text. The block holds a version byte, the salt, the
// IV and the AES-256-GCM ciphertext with its tag; the password and
// salt rebuild the key, and GCM checks the tag before releasing any
// text, so a wrong password or a damaged block is reported clearly
// instead of producing scrambled text. Line breaks and spaces added
// by email or chat apps are ignored when pasting.
// This tool only reads the format made by Encrypt Text on this site.

import { base64Decode, deriveTextKey, unpackEncryptedBlock } from './textEncrypt';

function subtleCrypto(): SubtleCrypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('This browser does not provide Web Crypto — decryption is unavailable here.');
  }
  return cryptoObj.subtle;
}

/**
 * Decrypt a Base64 block made by Encrypt Text. Throws a
 * plain-language error for a wrong password, a damaged block, or a
 * block in another format — never returns half-decrypted text.
 */
export async function decryptText(block: string, password: string): Promise<string> {
  if (block.trim().length === 0) throw new Error('Paste the encrypted block first.');
  if (password.length === 0) throw new Error('Type the password first.');
  const bytes = base64Decode(block);
  const { salt, iv, ciphertext } = unpackEncryptedBlock(bytes);
  // A real block holds at least 1 byte of text plus the 16-byte GCM tag.
  if (ciphertext.length < 17) {
    throw new Error('The encrypted block is too short to be a message from Encrypt Text.');
  }
  const subtle = subtleCrypto();
  const key = await deriveTextKey(password, salt);
  let plain: ArrayBuffer;
  try {
    plain = await subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, ciphertext as BufferSource);
  } catch {
    throw new Error('Wrong password, or the block is damaged. Check the block and the password and try again.');
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(plain);
}
