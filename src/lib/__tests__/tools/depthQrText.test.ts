// Depth slice B (17 Dec 2026): QR byte-aware capacity, logo/frame/
// label composition, batch CSV -> ZIP, and Word Counter analysis
// (speaking time, keyword density, summary). Hand-checked values.
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import {
  checkQrLength,
  composeQrSvg,
  generateBatchQrZip,
  generateQrSvg,
  parseBatchQrInput,
  qrCapacityInfo,
  qrFrameLayout,
  sanitizeQrFileName,
} from '../../tools/qrBarcode';
import { analyzeText, buildWordSummary, tokenizeWords } from '../../tools/wordCounter';

describe('qrCapacityInfo — byte-aware', () => {
  it('measures Bangla in UTF-8 bytes (আমি = 9 bytes, 3 code points)', () => {
    const info = qrCapacityInfo('আমি', 'M');
    expect(info.mode).toBe('byte');
    expect(info.used).toBe(9);
    expect(info.limit).toBe(2331);
    expect(info.fits).toBe(true);
  });

  it('rejects Bangla text the old length guard wrongly passed', () => {
    // 1,000 Bangla letters = 3,000 bytes > 2,953 (level L byte max),
    // while payload.length (1,000) is far under the old 4,296 limit.
    expect(() => checkQrLength('ক'.repeat(1000), 'L')).toThrow(/3000 bytes/);
    expect(() => checkQrLength('ক'.repeat(984), 'L')).not.toThrow(); // 2,952 bytes
  });

  it('uses alphanumeric / numeric capacities only for those charsets', () => {
    expect(qrCapacityInfo('HELLO WORLD', 'L')).toMatchObject({ mode: 'alphanumeric', limit: 4296 });
    expect(() => checkQrLength('X'.repeat(4296), 'L')).not.toThrow();
    // lowercase is byte mode: 4,296 lowercase letters cannot fit
    expect(() => checkQrLength('x'.repeat(4296), 'L')).toThrow(/too long/);
    expect(() => checkQrLength('x'.repeat(2953), 'L')).not.toThrow();
    expect(qrCapacityInfo('01712345678', 'H')).toMatchObject({ mode: 'numeric', limit: 3057 });
  });

  it('reports percent and remaining honestly when over', () => {
    const info = qrCapacityInfo('x'.repeat(2000), 'H'); // byte limit 1273
    expect(info.fits).toBe(false);
    expect(info.remaining).toBe(-727);
    expect(info.percent).toBe(157);
  });
});

describe('qrFrameLayout / composeQrSvg', () => {
  it('caps the logo at 20% of the QR width and adds a label band', () => {
    const l = qrFrameLayout(512, { label: 'Scan me', frame: true, logoDataUrl: 'data:image/png;base64,AA' });
    expect(l.logoSize).toBe(102); // round(512 * 0.2)
    expect(l.width).toBe(512 + 2 * Math.round(512 * 0.06));
    expect(l.height).toBeGreaterThan(l.width); // label band below
    const plain = qrFrameLayout(512, {});
    expect(plain).toMatchObject({ width: 512, height: 512, logoSize: 0, borderWidth: 0 });
  });

  it('wraps the SVG with escaped label, logo image and frame', async () => {
    const svg = await generateQrSvg('https://eduvelto.com', { sizePx: 512 });
    const composed = composeQrSvg(svg, 512, {
      label: 'Scan <me> & go',
      frame: true,
      logoDataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    });
    expect(composed).toContain('Scan &lt;me&gt; &amp; go');
    expect(composed).toContain('<image href="data:image/png;base64,iVBORw0KGgo="');
    expect(composed).toContain('stroke="#000000"');
    expect(composed.startsWith('<svg')).toBe(true);
    expect(composed.endsWith('</svg>')).toBe(true);
    // no options -> untouched
    expect(composeQrSvg(svg, 512, {})).toBe(svg);
  });
});

describe('parseBatchQrInput', () => {
  it('parses CSV with header, quoted commas and de-duplicated names', () => {
    const { rows, errors } = parseBatchQrInput(
      'name,link\nshop,https://example.com/shop\nshop,https://example.com/other\nnote,"hello, world"\nhttps://example.com/plain',
    );
    expect(errors).toEqual([]);
    expect(rows.map((r) => r.name)).toEqual(['shop', 'shop-2', 'note', 'qr-004']);
    expect(rows[2].payload).toBe('hello, world');
    expect(rows[3].payload).toBe('https://example.com/plain');
  });

  it('reports empty payloads and the batch cap by line', () => {
    const { rows, errors } = parseBatchQrInput('a,\nb,https://example.com', 10);
    expect(rows).toHaveLength(1);
    expect(errors).toEqual([{ line: 1, message: 'Empty payload' }]);
    const capped = parseBatchQrInput('one\ntwo\nthree', 2);
    expect(capped.rows).toHaveLength(2);
    expect(capped.errors[0]).toMatchObject({ line: 3 });
  });

  it('sanitises file names but keeps Bangla', () => {
    expect(sanitizeQrFileName('আমার দোকান!', 'qr-001')).toBe('আমার-দোকান');
    expect(sanitizeQrFileName('../etc/passwd', 'qr-001')).toBe('etcpasswd');
    expect(sanitizeQrFileName('***', 'qr-001')).toBe('qr-001');
  });
});

describe('generateBatchQrZip', () => {
  it('zips one PNG per row plus a manifest, reporting failures', async () => {
    const { rows } = parseBatchQrInput(
      `shop,https://example.com/shop\nmenu,https://example.com/menu\nlong,${'ক'.repeat(1000)}`,
    );
    const result = await generateBatchQrZip(rows, { sizePx: 256, errorCorrection: 'M' });
    expect(result.made).toBe(2);
    expect(result.failures).toHaveLength(1);
    expect(result.failures[0]).toMatchObject({ line: 3, name: 'long' });
    const zip = await JSZip.loadAsync(await result.blob.arrayBuffer());
    expect(Object.keys(zip.files).sort()).toEqual(['manifest.csv', 'menu.png', 'shop.png']);
    const manifest = await zip.file('manifest.csv')!.async('string');
    expect(manifest).toContain('shop,"https://example.com/shop"');
    const png = await zip.file('shop.png')!.async('uint8array');
    expect([...png.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]); // PNG magic
  });

  it('throws when nothing can be made', async () => {
    await expect(generateBatchQrZip([], {})).rejects.toThrow(/at least one/);
  });
});

describe('word counter analysis', () => {
  it('keeps Bangla conjunct words as single tokens', () => {
    expect(tokenizeWords('ক্ষমা ও শিক্ষা')).toEqual(['ক্ষমা', 'ও', 'শিক্ষা']);
    expect(tokenizeWords("Don't stop, eduvelto.com!")).toEqual(["don't", 'stop', 'eduvelto', 'com']);
  });

  it('computes speaking time, sentence shape and keyword density', () => {
    const a = analyzeText('Eduvelto শেখা সহজ করে। Eduvelto সবার জন্য।');
    expect(a.counts.words).toBe(7);
    expect(a.uniqueWords).toBe(6);
    expect(a.lexicalDiversity).toBe(85.7);
    expect(a.speakingSeconds).toBe(3); // 7 words at 130 wpm = 3.2s
    expect(a.avgWordsPerSentence).toBe(3.5);
    expect(a.longestSentenceWords).toBe(4);
    expect(a.topKeywords[0]).toEqual({ word: 'eduvelto', count: 2, density: 28.6 });
    // জন্য is a Bangla stopword: excluded by default
    expect(a.topKeywords.map((k) => k.word)).not.toContain('জন্য');
  });

  it('stopword exclusion can be turned off', () => {
    const excluded = analyzeText('the the cat');
    expect(excluded.topKeywords).toEqual([{ word: 'cat', count: 1, density: 33.3 }]);
    const included = analyzeText('the the cat', { excludeStopwords: false });
    expect(included.topKeywords[0]).toEqual({ word: 'the', count: 2, density: 66.7 });
  });

  it('handles empty text without dividing by zero', () => {
    const a = analyzeText('');
    expect(a).toMatchObject({
      speakingSeconds: 0, uniqueWords: 0, lexicalDiversity: 0,
      avgWordsPerSentence: 0, longestSentenceWords: 0, topKeywords: [],
    });
  });

  it('builds a Bangla and English summary', () => {
    const a = analyzeText('Hello world. Hello Eduvelto.');
    const en = buildWordSummary(a, 'en');
    expect(en).toContain('Words: 4');
    expect(en).toContain('Speaking time');
    expect(en).toContain('- hello: 2 (50%)');
    const bn = buildWordSummary(a, 'bn');
    expect(bn).toContain('শব্দ: 4');
    expect(bn).toContain('বলার সময়');
  });
});
