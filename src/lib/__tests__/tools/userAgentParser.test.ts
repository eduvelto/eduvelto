// Eduvelto — User agent parser tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { parseUserAgent } from '../../tools/userAgentParser';

describe('userAgentParser', () => {
  it('reads Chrome on Windows', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    );
    expect(r.browser).toBe('Chrome');
    expect(r.browserVersion).toBe('120.0.0.0');
    expect(r.engine).toBe('Blink');
    expect(r.os).toBe('Windows');
    expect(r.deviceType).toBe('desktop');
    expect(r.isBot).toBe(false);
  });

  it('reads Firefox on Linux', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0',
    );
    expect(r.browser).toBe('Firefox');
    expect(r.browserVersion).toBe('121.0');
    expect(r.engine).toBe('Gecko');
    expect(r.os).toBe('Linux');
    expect(r.deviceType).toBe('desktop');
  });

  it('reads Safari on macOS', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
    );
    expect(r.browser).toBe('Safari');
    expect(r.browserVersion).toBe('17.2');
    expect(r.engine).toBe('WebKit');
    expect(r.os).toBe('macOS');
    expect(r.osVersion).toBe('10.15.7');
  });

  it('reads Edge before Chrome (Edg token wins)', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
    );
    expect(r.browser).toBe('Edge');
    expect(r.browserVersion).toBe('120.0.0.0');
    expect(r.engine).toBe('Blink');
  });

  it('reads an iPhone as mobile and iOS', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    );
    expect(r.browser).toBe('Safari');
    expect(r.os).toBe('iOS');
    expect(r.osVersion).toBe('17.2');
    expect(r.deviceType).toBe('mobile');
  });

  it('reads an iPad as a tablet', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (iPad; CPU OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    );
    expect(r.os).toBe('iPadOS');
    expect(r.deviceType).toBe('tablet');
  });

  it('reads Android mobile and Chrome on Android', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.43 Mobile Safari/537.36',
    );
    expect(r.browser).toBe('Chrome');
    expect(r.os).toBe('Android');
    expect(r.osVersion).toBe('14');
    expect(r.deviceType).toBe('mobile');
  });

  it('reads Android without Mobile as a tablet', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    );
    expect(r.deviceType).toBe('tablet');
  });

  it('flags Googlebot as a bot', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    );
    expect(r.isBot).toBe(true);
    expect(r.botName).toBe('Googlebot');
    expect(r.deviceType).toBe('bot');
  });

  it('flags Bingbot as a bot', () => {
    const r = parseUserAgent('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)');
    expect(r.isBot).toBe(true);
    expect(r.botName).toBe('Bingbot');
  });

  it('handles an empty string as unknown', () => {
    const r = parseUserAgent('');
    expect(r.browser).toBe('Unknown');
    expect(r.os).toBe('Unknown');
    expect(r.isBot).toBe(false);
  });

  it('reads Internet Explorer via the Trident token', () => {
    const r = parseUserAgent(
      'Mozilla/5.0 (Windows NT 6.3; Trident/7.0; rv:11.0) like Gecko',
    );
    expect(r.browser).toBe('Internet Explorer');
    expect(r.browserVersion).toBe('11.0');
    expect(r.engine).toBe('Trident');
  });
});
