import { describe, it, expect, vi, afterEach } from 'vitest';
import { translateText } from '../tools/translateApi';

const jsonRes = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('translateText', () => {
  it('falls back when MyMemory quota warning is inside translatedText', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonRes({ responseStatus: 429, responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.' } }))
      .mockResolvedValueOnce(jsonRes([[['শিক্ষা জাতির মেরুদণ্ড।', 'Education is the backbone of a nation.']]]));
    vi.stubGlobal('fetch', fetchMock);
    const res = await translateText('Education is the backbone of a nation.', 'en|bn');
    expect(res).toEqual({ ok: true, translated: 'শিক্ষা জাতির মেরুদণ্ড।', match: null, source: 'google' });
  });
  it('decodes entities and keeps match from MyMemory', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes({ responseStatus: '200', responseData: { translatedText: 'It&#39;s a book', match: 0.9 } })));
    const res = await translateText('এটি একটি বই', 'bn|en');
    expect(res).toEqual({ ok: true, translated: "It's a book", match: 0.9, source: 'mymemory' });
  });
  it('echo in bn|en also falls back', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonRes({ responseStatus: 200, responseData: { translatedText: 'শিক্ষা' } }))
      .mockResolvedValueOnce(jsonRes([[['Education', 'শিক্ষা']]]));
    vi.stubGlobal('fetch', fetchMock);
    expect((await translateText('শিক্ষা', 'bn|en')).ok).toBe(true);
  });
  it('rejects empty and too-long without fetching', async () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    expect(await translateText('  ', 'en|bn')).toEqual({ ok: false, error: 'empty' });
    expect(await translateText('a'.repeat(501), 'en|bn')).toEqual({ ok: false, error: 'too-long' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
