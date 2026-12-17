// Eduvelto — IP checker logic (3 Dec 2026, missing world-top tools
// batch 1).
//
// "What is my IP?" via free IP APIs, no key, fetched from the
// browser. Primary: https://ipwho.is/ — one call returns the IP and
// the approximate location (city/country). Fallback: ipify
// (https://api.ipify.org?format=json) for the IP alone when the
// location call fails. ipapi.co was NOT picked: it rate-limited from
// this sandbox on the first probe (shared egress IP), so it is too
// fragile for a public tool. No data is stored anywhere.
//
// This module holds only the pure, unit-testable response parsing;
// the fetch + fallback order lives in the component.

export interface IpLocation {
  ip: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
}

/** True only for a real IPv4 or IPv6 address (a malformed API reply
 *  must fall back / show unavailable, never display as "your IP"). */
export function isValidIp(value: string): boolean {
  const ip = value.trim();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    return ip.split('.').every((part) => Number(part) <= 255 && String(Number(part)) === part);
  }
  if (!ip.includes(':')) return false;
  try {
    return new URL(`http://[${ip}]/`).hostname.length > 0;
  } catch {
    return false;
  }
}

export const IPWHO_URL = 'https://ipwho.is/';
export const IPIFY_URL = 'https://api.ipify.org?format=json';

/** Parse an ipwho.is response. Returns null when the response is not
 *  a successful lookup (the caller then falls back to ipify for the
 *  IP alone, or shows the honest unavailable state). */
export function parseIpWhoResponse(json: unknown): IpLocation | null {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  if (obj.success !== true) return null;
  const ip = obj.ip;
  if (typeof ip !== 'string' || !isValidIp(ip)) return null;
  const str = (v: unknown): string => (typeof v === 'string' ? v : '');
  return {
    ip: ip.trim(),
    city: str(obj.city),
    region: str(obj.region),
    country: str(obj.country),
    countryCode: str(obj.country_code),
  };
}

/** Parse an api.ipify.org response ({ "ip": "…" }). Returns the IP
 *  string, or null when the response is unusable. */
export function parseIpifyResponse(json: unknown): string | null {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) return null;
  const ip = (json as Record<string, unknown>).ip;
  if (typeof ip !== 'string' || !isValidIp(ip)) return null;
  return ip.trim();
}
