import { describe, it, expect } from 'vitest';
import { parseOctal, modeToOctal, chmodCommand, DEFAULT_CHMOD_MODE } from '../../tools/chmodCalculator';
import { buildGitignore } from '../../tools/gitignoreGenerator';
import { buildMetaTags } from '../../tools/metaTagGenerator';
import { parseUserAgent } from '../../tools/userAgentParser';
import { parseIpWhoResponse, parseIpifyResponse } from '../../tools/ipChecker';
import { splitThread, platformLength, xWeightedLength } from '../../tools/threadSplitter';
import { fancyText } from '../../tools/fancyText';
import { csvToMarkdownTable } from '../../tools/csvToMarkdownTable';

describe('depth12C chmod', () => {
  it('accepts Bangla digits and 0o prefix', () => {
    expect(parseOctal('৭৫৫')).not.toBeNull();
    expect(modeToOctal(parseOctal('৭৫৫')!)).toBe('755');
    expect(modeToOctal(parseOctal('0o644')!)).toBe('644');
    expect(parseOctal('৮৫৫')).toBeNull();
  });
  it('dash-leading filename cannot become a chmod option', () => {
    expect(chmodCommand(DEFAULT_CHMOD_MODE, '-rf')).toContain('-- -rf');
    expect(chmodCommand(DEFAULT_CHMOD_MODE, '--reference=x')).toContain('-- ');
  });
});

describe('depth12C gitignore', () => {
  it('custom literal # filename is escaped; ! stays a negation, # note stays a comment', () => {
    const out = buildGitignore([], ['#notes.txt', '!important.txt', '# my note']);
    expect(out).toContain('\\#notes.txt');
    expect(out).toContain('\n!important.txt');
    expect(out).toContain('# my note');
  });
  it('a later re-ignore after a negation is not deduped away', () => {
    const out = buildGitignore([], ['*.log', '!keep.log', '*.log']);
    const lines = out.split('\n');
    expect(lines.filter((l) => l === '*.log')).toHaveLength(2);
    expect(lines.indexOf('!keep.log')).toBeLessThan(lines.lastIndexOf('*.log'));
  });
  it('ends with a trailing newline', () => {
    expect(buildGitignore(['node'])).toMatch(/\n$/);
  });
});

describe('depth12C meta tags', () => {
  it('strips embedded credentials and normalises the URL', () => {
    const out = buildMetaTags({ title: 'T', description: 'D', url: 'https://user:secret@example.com/a b' });
    expect(out).not.toContain('secret');
    expect(out).toContain('https://example.com/a%20b');
  });
  it('collapses newlines in title/description', () => {
    const out = buildMetaTags({ title: 'Line1\nLine2', description: 'A\r\nB' });
    expect(out).toContain('<title>Line1 Line2</title>');
    expect(out).toContain('content="A B"');
  });
  it('rejects a bogus twitterCard value at runtime', () => {
    const out = buildMetaTags({ title: 'T', description: 'D', twitterCard: 'x"><script>' as never });
    expect(out).not.toContain('<script>');
    expect(out).toContain('summary_large_image');
  });
});

describe('depth12C user agent', () => {
  it('WhatsApp in-app browser is not a bot', () => {
    const ua = 'Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.1.78';
    const p = parseUserAgent(ua);
    expect(p.isBot).toBe(false);
    expect(p.deviceType).toBe('mobile');
    expect(parseUserAgent('WhatsApp/2.24.1.78').isBot).toBe(true);
  });
  it('Edge on iOS uses WebKit, Opera on iOS is recognised', () => {
    const edge = parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 EdgiOS/120.0.0.0 Mobile/15E148 Safari/605.1.15');
    expect(edge.browser).toBe('Edge');
    expect(edge.engine).toBe('WebKit');
    const opera = parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) OPiOS/18.0.0.0 Mobile/15E148 Safari/605.1.15');
    expect(opera.browser).toBe('Opera');
    expect(opera.engine).toBe('WebKit');
  });
  it('a word merely containing "bot" is not a bot', () => {
    const p = parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36 BottleBrowser/1.0');
    expect(p.isBot).toBe(false);
  });
});

describe('depth12C ip checker', () => {
  it('rejects a non-IP string', () => {
    expect(parseIpifyResponse({ ip: 'not-an-ip' })).toBeNull();
    expect(parseIpifyResponse({ ip: '999.1.1.1' })).toBeNull();
    expect(parseIpWhoResponse({ success: true, ip: 'hello' })).toBeNull();
  });
  it('accepts IPv4 and IPv6', () => {
    expect(parseIpifyResponse({ ip: '203.0.113.7' })).toBe('203.0.113.7');
    expect(parseIpifyResponse({ ip: '2001:db8::1' })).toBe('2001:db8::1');
  });
});

describe('depth12C thread splitter', () => {
  it('Bluesky counts graphemes, not code points', () => {
    expect(platformLength('👨‍👩‍👧‍👦', 'bluesky')).toBe(1);
    expect(platformLength('ক্ষ', 'bluesky')).toBe(1);
  });
  it('X counts CJK as 2 and a ZWJ emoji sequence as 2', () => {
    expect(xWeightedLength('中文')).toBe(4);
    expect(xWeightedLength('👨‍👩‍👧‍👦')).toBe(2);
  });
  it('does not split a decimal number across posts', () => {
    const text = `${'word '.repeat(20)}price is 3.5 taka only. ${'more '.repeat(20)}`;
    const posts = splitThread(text, { platform: 'custom', customLimit: 60, numbering: 'none' });
    expect(posts.some((p) => p.text.includes('3.5'))).toBe(true);
    expect(posts.every((p) => p.length <= 60)).toBe(true);
  });
});

describe('depth12C fancy text', () => {
  it('italic h uses the real ℎ, double-struck exceptions are real letters', () => {
    expect(fancyText('h', 'italic')).toBe('ℎ');
    expect(fancyText('CHNPQRZ', 'doubleStruck')).toBe('ℂℍℕℙℚℝℤ');
  });
  it('script exceptions survive an astral character before them', () => {
    expect(fancyText('😀B', 'script')).toBe('😀ℬ');
  });
});

describe('depth12C csv to markdown', () => {
  it('rows wider than the header still get a full header row', () => {
    const out = csvToMarkdownTable('a,b\n1,2,3');
    const lines = out.split('\n');
    expect(lines[0].split('|')).toHaveLength(5);
    expect(lines[1].split('|')).toHaveLength(5);
    expect(lines[2].split('|')).toHaveLength(5);
  });
  it('HTML in a cell is escaped, line breaks still become <br>', () => {
    const out = csvToMarkdownTable('name\n"<b>Ana</b>\nDhaka"');
    expect(out).not.toContain('<b>');
    expect(out).toContain('&lt;b&gt;');
    expect(out).toContain('<br>');
  });
  it('Bangla-digit numbers right-align in auto mode', () => {
    const out = csvToMarkdownTable('নাম,বয়স\nআনা,৩১\nবেন,২৭');
    expect(out.split('\n')[1]).toMatch(/:\s*\|$/);
  });
});
