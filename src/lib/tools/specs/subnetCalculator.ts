// Eduvelto — Subnet Calculator (generated tool, tools-generator batch 03, 3 Dec 2026).
//
// IPv4 subnet details from an address and a prefix length: network address,
// broadcast address, subnet mask and usable hosts = 2^(32 − prefix) − 2.
// The address is validated as 4 octets, each 0–255.
import type { GeneratedToolSpec } from './types';
import { normalizeBanglaDigits, parseLocalizedNumber, toBanglaDigits } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0/1 (depth22A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals (or exponential form)
  // so they never display as a fake 0 (depth22A).
  const a = Math.abs(n);
  if (n !== 0 && a < 1e-12) return n.toExponential(2);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return (n === 0 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: digits });
}

function parseIp(text: string): number[] | null {
  const parts = normalizeBanglaDigits(text).trim().split('.');
  if (parts.length !== 4) return null;
  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    // Leading zeros are ambiguous (octal in some parsers) — reject.
    if (part.length > 1 && part.startsWith('0')) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    octets.push(n);
  }
  return octets;
}

function maskOctets(prefix: number): number[] {
  const mask: number[] = [];
  for (let i = 0; i < 4; i++) {
    const bits = Math.min(8, Math.max(0, prefix - i * 8));
    mask.push(bits === 0 ? 0 : (0xff << (8 - bits)) & 0xff);
  }
  return mask;
}

export const subnetCalculatorSpec: GeneratedToolSpec = {
  slug: 'subnet-calculator',
  category: 'developer',
  titleBn: 'সাবনেট ক্যালকুলেটর',
  titleEn: 'Subnet Calculator',
  descriptionBn: 'আইপি ঠিকানা ও প্রিফিক্স থেকে নেটওয়ার্ক ঠিকানা, ব্রডকাস্ট ঠিকানা, মাস্ক ও ব্যবহারযোগ্য হোস্ট বের করুন।',
  descriptionEn: 'Find the network address, broadcast address, subnet mask and usable hosts from an IPv4 address and prefix.',
  crumbBn: 'সাবনেট',
  crumbEn: 'Subnet',
  relatedSlugs: ['binary-hex-octal-calculator', 'unix-timestamp-converter', 'jwt-token-decoder'],
  icon: 'sitemapTree',
  keywords: [
    'subnet calculator', 'ipv4 subnet calculator', 'network broadcast address',
    'সাবনেট ক্যালকুলেটর', 'আইপি সাবনেট', 'usable hosts calculator',
  ],
  sourceNote: {
    bn: 'সূত্র: ব্যবহারযোগ্য হোস্ট = ২^(৩২ − প্রিফিক্স) − ২ (নেটওয়ার্ক ও ব্রডকাস্ট ঠিকানা বাদে); আইপিভি৪ ঠিকানা ৪টি অক্টেটের সমষ্টি (ডিসেম্বর ২০২৬)।',
    en: 'Formula: usable hosts = 2^(32 − prefix) − 2 (excluding the network and broadcast addresses); an IPv4 address is 4 octets (December 2026).',
  },
  fields: [
    {
      key: 'ip',
      kind: 'text',
      label: { bn: 'আইপিভি৪ ঠিকানা', en: 'IPv4 address' },
      placeholder: { bn: 'যেমন 192.168.1.10', en: 'e.g. 192.168.1.10' },
      defaultText: '192.168.1.10',
    },
    {
      key: 'prefix',
      kind: 'number',
      label: { bn: 'প্রিফিক্স দৈর্ঘ্য (/n)', en: 'Prefix length (/n)' },
      min: 8,
      max: 30,
      step: 1,
      defaultValue: 24,
    },
  ],
  example: { inputs: { ip: '192.168.1.10', prefix: 24 }, headline: '192.168.1.0' },
  compute: (inputs) => {
    const octets = typeof inputs.ip === 'string' ? parseIp(inputs.ip) : null;
    const prefix = num(inputs.prefix);
    if (!octets) {
      return {
        ok: false,
        error: {
          bn: 'ঠিকানাটি সঠিক আইপিভি৪ ঠিকানা নয় — ৪টি সংখ্যা বিন্দু দিয়ে লিখুন, প্রতিটি ০ থেকে ২৫৫-এর মধ্যে (যেমন 192.168.1.10)।',
          en: 'That is not a valid IPv4 address — write 4 numbers separated by dots, each between 0 and 255 (e.g. 192.168.1.10).',
        },
      };
    }
    if (!Number.isFinite(prefix) || !Number.isInteger(prefix) || prefix < 8 || prefix > 30) {
      return {
        ok: false,
        error: {
          bn: 'প্রিফিক্স দৈর্ঘ্য ৮ থেকে ৩০-এর মধ্যে পূর্ণসংখ্যা হতে হবে।',
          en: 'The prefix length must be a whole number between 8 and 30.',
        },
      };
    }
    const mask = maskOctets(prefix);
    const network = octets.map((o, i) => o & mask[i]);
    const broadcast = octets.map((o, i) => o | (~mask[i] & 0xff));
    const hostBits = 32 - prefix;
    const usableHosts = Math.pow(2, hostBits) - 2;
    const networkText = network.join('.');
    const broadcastText = broadcast.join('.');
    const maskText = mask.join('.');
    return {
      ok: true,
      headline: networkText,
      headlineLabel: { bn: 'নেটওয়ার্ক ঠিকানা', en: 'Network address' },
      tiles: [
        { label: { bn: 'ব্রডকাস্ট ঠিকানা', en: 'Broadcast address' }, value: broadcastText },
        { label: { bn: 'সাবনেট মাস্ক', en: 'Subnet mask' }, value: maskText },
        { label: { bn: 'ব্যবহারযোগ্য হোস্ট', en: 'Usable hosts' }, value: fmt(usableHosts) },
      ],
      note: {
        bn: `/${toBanglaDigits(prefix)} নেটওয়ার্কে মোট ${toBanglaDigits(fmt(Math.pow(2, hostBits)))}টি ঠিকানা থাকে — নেটওয়ার্ক ও ব্রডকাস্ট ঠিকানা বাদ দিলে ব্যবহারযোগ্য থাকে ${toBanglaDigits(fmt(usableHosts))}টি।`,
        en: `A /${prefix} network holds ${fmt(Math.pow(2, hostBits))} addresses in total — excluding the network and broadcast addresses leaves ${fmt(usableHosts)} usable.`,
      },
      copyText: `${octets.join('.')}/${prefix}: network ${networkText}, broadcast ${broadcastText}, mask ${maskText}, ${fmt(usableHosts)} usable hosts`,
    };
  },
};
