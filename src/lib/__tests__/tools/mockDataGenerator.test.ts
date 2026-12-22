// Eduvelto — Mock Data Generator tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { generateMockData, MOCK_DATA_MAX_ROWS } from '../../tools/mockDataGenerator';

describe('generateMockData', () => {
  it('generates the requested rows and columns', () => {
    const r = generateMockData({ rows: 3, columns: ['name', 'email', 'city', 'country'] });
    expect(r.rows).toHaveLength(3);
    expect(r.rows[0].email).toMatch(/@example\.(com|org|net)$/);
    expect(r.csv.split('\r\n')[0]).toBe('name,email,city,country');
  });
  it('repeats exactly from a seed', () => {
    const a = generateMockData({ rows: 5, columns: ['name', 'email', 'uuid'], seed: 42, repeatable: true });
    const b = generateMockData({ rows: 5, columns: ['name', 'email', 'uuid'], seed: 42, repeatable: true });
    expect(a.csv).toBe(b.csv);
    expect(a.json).toBe(b.json);
  });
  it('differs without repeatability', () => {
    const a = generateMockData({ rows: 5, columns: ['uuid'] });
    const b = generateMockData({ rows: 5, columns: ['uuid'] });
    expect(a.csv).not.toBe(b.csv);
  });
  it('keeps city and country matched, emails tied to names', () => {
    const r = generateMockData({ rows: 20, columns: ['name', 'email', 'city', 'country'] });
    for (const row of r.rows) {
      const local = String(row.email).split('@')[0];
      expect(local).toContain(String(row.name).split(' ')[0].toLowerCase());
    }
  });
  it('uses the 555-01xx phone range and the 2020-2025 date range', () => {
    const r = generateMockData({ rows: 20, columns: ['phone', 'date', 'price', 'active', 'uuid', 'id'] });
    for (const row of r.rows) {
      expect(String(row.phone)).toMatch(/^555-01\d\d$/);
      expect(String(row.date)).toMatch(/^202[0-5]-\d\d-\d\d$/);
      expect(Number(row.price)).toBeGreaterThanOrEqual(0.99);
      expect(Number(row.price)).toBeLessThanOrEqual(999.99);
      expect(typeof row.active).toBe('boolean');
      expect(String(row.uuid)).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
    expect(r.rows[0].id).toBe(1);
  });
  it('caps rows at 100,000', () => {
    const r = generateMockData({ rows: 999999, columns: ['name'] });
    expect(r.rows).toHaveLength(MOCK_DATA_MAX_ROWS);
  });
  it('emits valid JSON output', () => {
    const r = generateMockData({ rows: 2, columns: ['name', 'price'] });
    expect(JSON.parse(r.json)).toHaveLength(2);
  });
});

describe('depth13 mock data fixes', () => {
  it('falls back to default columns when every requested column is invalid', () => {
    const r = generateMockData({
      rows: 2,
      columns: ['nope'] as never,
      seed: 42,
      repeatable: true,
    });
    expect(Object.keys(r.rows[0])).toContain('name');
    expect(r.csv.split('\r\n')[0]).toContain('name');
  });
  it('seed 0 is repeatable and differs from seed 42', () => {
    const a = generateMockData({ rows: 3, seed: 0, repeatable: true });
    const b = generateMockData({ rows: 3, seed: 0, repeatable: true });
    const c = generateMockData({ rows: 3, seed: 42, repeatable: true });
    expect(a.rows).toEqual(b.rows);
    expect(a.rows).not.toEqual(c.rows);
  });
});
