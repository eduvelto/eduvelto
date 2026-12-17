// Eduvelto — User agent parser (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Reads a browser user agent string and names the browser, its version,
// the rendering engine, the operating system and the device type.
// Crawlers that name themselves are flagged as bots. Pure string logic,
// unit-testable in Node — no navigator access in this file (the page
// passes navigator.userAgent in when the browser is available).

export type DeviceType = 'desktop' | 'mobile' | 'tablet' | 'bot';

export interface ParsedUserAgent {
  browser: string;
  browserVersion: string;
  engine: string;
  os: string;
  osVersion: string;
  deviceType: DeviceType;
  isBot: boolean;
  botName: string | null;
  raw: string;
}

const KNOWN_BOTS: Array<[RegExp, string]> = [
  [/googlebot/i, 'Googlebot'],
  [/bingbot/i, 'Bingbot'],
  [/duckduckbot/i, 'DuckDuckBot'],
  [/yandexbot/i, 'YandexBot'],
  [/baiduspider/i, 'Baiduspider'],
  [/sogou/i, 'Sogou Spider'],
  [/exabot/i, 'Exabot'],
  [/facebot|facebookexternalhit/i, 'Facebook Bot'],
  [/twitterbot/i, 'Twitterbot'],
  [/linkedinbot/i, 'LinkedInBot'],
  [/slackbot/i, 'Slackbot'],
  [/telegrambot/i, 'TelegramBot'],
  [/applebot/i, 'Applebot'],
  [/ia_archiver|alexa/i, 'Alexa Crawler'],
  [/mj12bot/i, 'MJ12bot'],
  [/ahrefsbot/i, 'AhrefsBot'],
  [/semrushbot/i, 'SemrushBot'],
  [/petalbot/i, 'PetalBot'],
  [/ccbot/i, 'CCBot'],
];

function firstMatch(ua: string, pattern: RegExp): string | null {
  const m = ua.match(pattern);
  return m ? m[1] : null;
}

function parseBot(ua: string): string | null {
  // Bare "WhatsApp/2.x" is the link-preview fetcher; a Mozilla UA
  // ending in WhatsApp/x is the in-app browser of a real person.
  if (/whatsapp\//i.test(ua) && !/mozilla/i.test(ua)) return 'WhatsApp';
  for (const [pattern, name] of KNOWN_BOTS) {
    if (pattern.test(ua)) return name;
  }
  if (/\b(?:bot|crawler|spider|slurp)\b|(?:bot|crawler|spider)[\/ ]/i.test(ua)) return 'Bot';
  return null;
}

function parseOs(ua: string): { os: string; osVersion: string } {
  const windowsNt = firstMatch(ua, /Windows NT ([0-9.]+)/i);
  if (windowsNt) {
    // Windows 11 browsers still send "Windows NT 10.0", so the string
    // alone cannot tell 10 and 11 apart (source FAQ).
    return { os: 'Windows', osVersion: windowsNt === '10.0' ? '10 / 11' : windowsNt };
  }
  if (/Windows Phone/i.test(ua)) {
    return { os: 'Windows Phone', osVersion: firstMatch(ua, /Windows Phone (?:OS )?([0-9.]+)/i) ?? '' };
  }
  const ios = firstMatch(ua, /(?:iPhone|iPad|iPod).*?OS ([0-9_]+)/i) ?? firstMatch(ua, /CPU (?:iPhone )?OS ([0-9_]+)/i);
  if (ios) return { os: /iPad/i.test(ua) ? 'iPadOS' : 'iOS', osVersion: ios.replace(/_/g, '.') };
  const mac = firstMatch(ua, /Mac OS X ([0-9_]+)/i);
  if (mac) {
    // Safari and Chrome report macOS 10.15.7 on newer versions to reduce
    // tracking (source FAQ) — the value is what the string says.
    return { os: 'macOS', osVersion: mac.replace(/_/g, '.') };
  }
  const android = firstMatch(ua, /Android ([0-9.]+)/i);
  if (android) return { os: 'Android', osVersion: android };
  if (/CrOS/i.test(ua)) {
    return { os: 'ChromeOS', osVersion: firstMatch(ua, /CrOS [^ ]+ ([0-9.]+)/i) ?? '' };
  }
  if (/Linux/i.test(ua)) return { os: 'Linux', osVersion: '' };
  return { os: 'Unknown', osVersion: '' };
}

function parseBrowser(ua: string): { browser: string; browserVersion: string; engine: string } {
  const edgeIos = firstMatch(ua, /EdgiOS\/([0-9.]+)/i);
  if (edgeIos) return { browser: 'Edge', browserVersion: edgeIos, engine: 'WebKit' };
  const edge = firstMatch(ua, /Edg(?:e|A)?\/([0-9.]+)/i);
  if (edge) return { browser: 'Edge', browserVersion: edge, engine: 'Blink' };
  const operaIos = firstMatch(ua, /OPiOS\/([0-9.]+)/i);
  if (operaIos) return { browser: 'Opera', browserVersion: operaIos, engine: 'WebKit' };
  const opera = firstMatch(ua, /OPR\/([0-9.]+)/i) ?? firstMatch(ua, /Opera\/([0-9.]+)/i);
  if (opera) {
    return { browser: 'Opera', browserVersion: opera, engine: /OPR\//i.test(ua) ? 'Blink' : 'Presto' };
  }
  const samsung = firstMatch(ua, /SamsungBrowser\/([0-9.]+)/i);
  if (samsung) return { browser: 'Samsung Internet', browserVersion: samsung, engine: 'Blink' };
  const crios = firstMatch(ua, /CriOS\/([0-9.]+)/i);
  if (crios) return { browser: 'Chrome', browserVersion: crios, engine: 'WebKit' };
  const chrome = firstMatch(ua, /Chrome\/([0-9.]+)/i);
  if (chrome) return { browser: 'Chrome', browserVersion: chrome, engine: 'Blink' };
  const fxios = firstMatch(ua, /FxiOS\/([0-9.]+)/i);
  if (fxios) return { browser: 'Firefox', browserVersion: fxios, engine: 'WebKit' };
  const firefox = firstMatch(ua, /Firefox\/([0-9.]+)/i);
  if (firefox) return { browser: 'Firefox', browserVersion: firefox, engine: 'Gecko' };
  const ieVersion = firstMatch(ua, /MSIE ([0-9.]+)/i) ?? firstMatch(ua, /Trident\/[0-9.]+; rv:([0-9.]+)/i);
  if (ieVersion) return { browser: 'Internet Explorer', browserVersion: ieVersion, engine: 'Trident' };
  const safariVersion = firstMatch(ua, /Version\/([0-9.]+).*Safari\//i);
  if (safariVersion && /Safari\//i.test(ua)) {
    return { browser: 'Safari', browserVersion: safariVersion, engine: 'WebKit' };
  }
  return { browser: 'Unknown', browserVersion: '', engine: 'Unknown' };
}

function parseDeviceType(ua: string, isBot: boolean): DeviceType {
  if (isBot) return 'bot';
  if (/iPad/i.test(ua)) return 'tablet';
  if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return 'tablet';
  if (/Mobile|iPhone|iPod|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

export function parseUserAgent(ua: string): ParsedUserAgent {
  const raw = ua;
  const trimmed = ua.trim();
  if (trimmed.length === 0) {
    return {
      browser: 'Unknown',
      browserVersion: '',
      engine: 'Unknown',
      os: 'Unknown',
      osVersion: '',
      deviceType: 'desktop',
      isBot: false,
      botName: null,
      raw,
    };
  }
  const botName = parseBot(trimmed);
  const isBot = botName !== null;
  const { browser, browserVersion, engine } = isBot
    ? { browser: botName, browserVersion: firstMatch(trimmed, new RegExp(`${botName.replace(/[^a-z]/gi, '')}[/ ]([0-9.]+)`, 'i')) ?? '', engine: 'Unknown' }
    : parseBrowser(trimmed);
  const { os, osVersion } = parseOs(trimmed);
  return {
    browser,
    browserVersion,
    engine,
    os,
    osVersion,
    deviceType: parseDeviceType(trimmed, isBot),
    isBot,
    botName,
    raw,
  };
}
