// IP checker — unit tests for response parsing.
import { describe, it, expect } from 'vitest';
import { parseIpWhoResponse, parseIpifyResponse } from '../../tools/ipChecker';

describe('parseIpWhoResponse', () => {
  it('accepts a successful lookup with city + country', () => {
    expect(
      parseIpWhoResponse({
        ip: '203.0.113.42',
        success: true,
        type: 'IPv4',
        country: 'Bangladesh',
        country_code: 'BD',
        region: 'Dhaka Division',
        city: 'Dhaka',
      }),
    ).toEqual({
      ip: '203.0.113.42',
      city: 'Dhaka',
      region: 'Dhaka Division',
      country: 'Bangladesh',
      countryCode: 'BD',
    });
  });

  it('accepts a lookup with no city (location fields stay empty)', () => {
    expect(
      parseIpWhoResponse({ ip: '203.0.113.42', success: true }),
    ).toEqual({
      ip: '203.0.113.42',
      city: '',
      region: '',
      country: '',
      countryCode: '',
    });
  });

  it('returns null when the lookup failed or the shape is wrong', () => {
    expect(parseIpWhoResponse({ ip: '203.0.113.42', success: false })).toBeNull();
    expect(parseIpWhoResponse({ success: true })).toBeNull();
    expect(parseIpWhoResponse({ ip: '', success: true })).toBeNull();
    expect(parseIpWhoResponse(null)).toBeNull();
    expect(parseIpWhoResponse('203.0.113.42')).toBeNull();
  });
});

describe('parseIpifyResponse', () => {
  it('returns the IP', () => {
    expect(parseIpifyResponse({ ip: '203.0.113.42' })).toBe('203.0.113.42');
  });

  it('returns null for garbage', () => {
    expect(parseIpifyResponse({})).toBeNull();
    expect(parseIpifyResponse({ ip: '' })).toBeNull();
    expect(parseIpifyResponse(null)).toBeNull();
  });
});
