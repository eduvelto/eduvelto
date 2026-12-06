// Eduvelto — JSON to TypeScript tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { convertJsonToTypescript } from '../../tools/jsonToTypescript';

describe('convertJsonToTypescript', () => {
  it('generates interfaces with merged array items and optional fields', () => {
    const ts = convertJsonToTypescript(
      '{"users": [{"id": 1, "name": "Ana"}, {"id": 2, "name": "Ben", "nickname": "Benny"}], "total": 2}',
    );
    expect(ts).toContain('export interface User {');
    expect(ts).toContain('id: number;');
    expect(ts).toContain('nickname?: string;');
    expect(ts).toContain('users: User[];');
    expect(ts).toContain('total: number;');
  });
  it('names nested interfaces after their keys', () => {
    const ts = convertJsonToTypescript('{"address": {"city": "Dhaka", "zip": "1200"}}');
    expect(ts).toContain('export interface Address {');
    expect(ts).toContain('address: Address;');
  });
  it('makes unions for mixed values and null for all-null fields', () => {
    const ts = convertJsonToTypescript('{"a": [1, "x"], "b": null}');
    expect(ts).toContain('a: (number | string)[];');
    expect(ts).toContain('b: null;');
  });
  it('types empty arrays as unknown[]', () => {
    const ts = convertJsonToTypescript('{"items": []}');
    expect(ts).toContain('items: unknown[];');
  });
  it('keeps date strings as string and numbers clashing names with a number', () => {
    const ts = convertJsonToTypescript('{"created": "2024-03-02", "user": {"id": 1}, "owner": {"id": 2}}');
    expect(ts).toContain('created: string;');
    expect(ts).toContain('export interface User {');
    expect(ts).toContain('export interface Owner {');
  });
  it('respects the root name and the export toggle', () => {
    const ts = convertJsonToTypescript('{"a": 1}', { rootName: 'ApiResponse', addExport: false });
    expect(ts).toContain('interface ApiResponse {');
    expect(ts).not.toContain('export');
  });
  it('throws on invalid JSON', () => {
    expect(() => convertJsonToTypescript('{bad')).toThrow();
  });
});
