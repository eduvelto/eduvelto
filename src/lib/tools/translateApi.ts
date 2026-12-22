// Eduvelto — translation API client (27 Nov 2026; hardened 15 Dec 2026).
// Primary: MyMemory (free, no key). Its anonymous tier is per-IP and
// exhausts quickly on shared networks, returning HTTP 200/429 with a
// "MYMEMORY WARNING" string inside translatedText — that must never be
// shown as a translation. On quota/echo/failure we fall back to the
// public Google Translate endpoint (CORS-open, no key) so the tool
// keeps working instead of dead-ending at "try again tomorrow".
// Errors are codes; the UI localises them (bn/en).

export type TranslateDirection = 'en|bn' | 'bn|en';

export type TranslateErrorCode = 'empty' | 'too-long' | 'limit' | 'no-result' | 'network';

export type TranslateResult =
  | { ok: true; translated: string; match: number | null; source: 'mymemory' | 'google' }
  | { ok: false; error: TranslateErrorCode };

const MYMEMORY_URL = 'https://api.mymemory.translated.net/get';
const GOOGLE_URL = 'https://translate.googleapis.com/translate_a/single';
// KEPT (22 Dec 2026): external translation API request/quota limit
// (MyMemory free tier + Google endpoint), not a local-processing cap.
export const TRANSLATE_MAX_CHARS = 500;

function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function fetchJson(url: string): Promise<unknown> {
  // AbortController + setTimeout instead of AbortSignal.timeout, which
  // older Safari lacks (there every call threw and looked like a
  // network error).
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function viaMyMemory(text: string, langpair: TranslateDirection): Promise<TranslateResult> {
  const json = (await fetchJson(
    `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langpair)}`,
  )) as {
    responseData?: { translatedText?: string; match?: number };
    responseStatus?: number | string;
    responseDetails?: string;
  };
  const status = Number(json.responseStatus);
  const out = typeof json.responseData?.translatedText === 'string'
    ? decodeEntities(json.responseData.translatedText).trim()
    : '';
  if (status === 429 || status === 403 || /MYMEMORY WARNING/i.test(out) || /MYMEMORY WARNING/i.test(json.responseDetails ?? '')) {
    return { ok: false, error: 'limit' };
  }
  if (!out) return { ok: false, error: 'no-result' };
  if (out.toLowerCase() === text.toLowerCase()) {
    // MyMemory echoes the input when it has no translation (either direction).
    return { ok: false, error: 'no-result' };
  }
  const match = json.responseData?.match;
  return { ok: true, translated: out, match: typeof match === 'number' ? match : null, source: 'mymemory' };
}

async function viaGoogle(text: string, langpair: TranslateDirection): Promise<TranslateResult> {
  const [sl, tl] = langpair.split('|');
  const json = await fetchJson(
    `${GOOGLE_URL}?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`,
  );
  // Shape: [[["translated segment","source segment",...], ...], ...]
  const segments = Array.isArray(json) && Array.isArray(json[0]) ? json[0] : [];
  const out = segments
    .map((seg: unknown) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
    .join('')
    .trim();
  if (!out) return { ok: false, error: 'no-result' };
  return { ok: true, translated: out, match: null, source: 'google' };
}

export async function translateText(text: string, langpair: TranslateDirection): Promise<TranslateResult> {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, error: 'empty' };
  if (trimmed.length > TRANSLATE_MAX_CHARS) return { ok: false, error: 'too-long' };
  let primary: TranslateResult;
  try {
    primary = await viaMyMemory(trimmed, langpair);
  } catch {
    primary = { ok: false, error: 'network' };
  }
  if (primary.ok) return primary;
  try {
    const fallback = await viaGoogle(trimmed, langpair);
    if (fallback.ok) return fallback;
    return primary.error === 'limit' ? primary : fallback;
  } catch {
    return primary;
  }
}
