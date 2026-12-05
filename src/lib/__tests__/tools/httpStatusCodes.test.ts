// Eduvelto — HTTP status codes data tests (Developer batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  HTTP_STATUS_CODES,
  filterStatusCodes,
  filterStatusCodesByClass,
  statusCodesToCsv,
} from '../../tools/httpStatusCodes';

describe('httpStatusCodes', () => {
  it('lists 63 standard codes (IANA registry + reserved 418)', () => {
    expect(HTTP_STATUS_CODES).toHaveLength(63);
    const codes = HTTP_STATUS_CODES.map((c) => c.code);
    expect(new Set(codes).size).toBe(63);
    expect(codes).toEqual([...codes].sort((a, b) => a - b));
  });

  it('has the well-known codes with their official names', () => {
    const byCode = new Map(HTTP_STATUS_CODES.map((c) => [c.code, c]));
    expect(byCode.get(200)?.name).toBe('OK');
    expect(byCode.get(301)?.name).toBe('Moved Permanently');
    expect(byCode.get(308)?.name).toBe('Permanent Redirect');
    expect(byCode.get(404)?.name).toBe('Not Found');
    expect(byCode.get(418)?.name).toBe("I'm a Teapot");
    expect(byCode.get(429)?.name).toBe('Too Many Requests');
    expect(byCode.get(451)?.name).toBe('Unavailable For Legal Reasons');
    expect(byCode.get(511)?.name).toBe('Network Authentication Required');
  });

  it('excludes the expired temporary 104 registration', () => {
    expect(HTTP_STATUS_CODES.some((c) => c.code === 104)).toBe(false);
  });

  it('keeps 306 as unused and 413 under its RFC 9110 name', () => {
    const byCode = new Map(HTTP_STATUS_CODES.map((c) => [c.code, c]));
    expect(byCode.get(306)?.name).toBe('(Unused)');
    expect(byCode.get(413)?.name).toBe('Content Too Large');
    expect(byCode.get(422)?.name).toBe('Unprocessable Content');
  });

  it('classes match the first digit', () => {
    for (const c of HTTP_STATUS_CODES) {
      expect(c.class).toBe(`${String(c.code)[0]}xx`);
    }
  });

  it('filters by number', () => {
    expect(filterStatusCodes('403').map((c) => c.code)).toEqual([403]);
  });

  it('filters by name, case-insensitively (302 matches via its meaning)', () => {
    expect(filterStatusCodes('redirect').map((c) => c.code)).toEqual([302, 307, 308]);
  });

  it('filters by class such as 5xx', () => {
    expect(filterStatusCodes('5xx').map((c) => c.code)).toEqual([500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511]);
  });

  it('filters by a Bangla word from the meaning', () => {
    const codes = filterStatusCodes('লগইন').map((c) => c.code);
    expect(codes).toContain(401);
    expect(codes).toContain(407);
    expect(codes).toContain(511);
  });

  it('empty query returns the whole list', () => {
    expect(filterStatusCodes('')).toHaveLength(63);
    expect(filterStatusCodes('zzz-no-match')).toHaveLength(0);
  });

  it('filters by class alone', () => {
    expect(filterStatusCodesByClass('2xx').map((c) => c.code)).toEqual([200, 201, 202, 203, 204, 205, 206, 207, 208, 226]);
    expect(filterStatusCodesByClass('all')).toHaveLength(63);
  });

  it('exports CSV with a header and one row per code', () => {
    const csv = statusCodesToCsv(filterStatusCodesByClass('1xx'));
    const lines = csv.split('\n');
    expect(lines[0]).toBe('code,name,class,meaning');
    expect(lines[1]).toBe('100,Continue,1xx,"Request received, keep sending the rest."');
    expect(lines).toHaveLength(5);
  });
});
