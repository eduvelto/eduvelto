// Eduvelto — CSV to SQL tests (Data batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { csvToSql } from '../../tools/csvToSql';

const CSV = "name,age,joined,active\nAna,31,2024-03-02,true\nBen,27,2024-03-05,false\nO'Neil,29,2024-03-09,true";

describe('csvToSql', () => {
  it('infers types and builds CREATE TABLE + INSERT for postgres', () => {
    const r = csvToSql(CSV, { tableName: 'customers' });
    expect(r.columnTypes).toEqual([
      { name: 'name', type: 'TEXT' },
      { name: 'age', type: 'INTEGER' },
      { name: 'joined', type: 'DATE' },
      { name: 'active', type: 'BOOLEAN' },
    ]);
    expect(r.sql).toContain('CREATE TABLE "customers" (');
    expect(r.sql).toContain('"age" INTEGER');
    expect(r.sql).toContain("INSERT INTO \"customers\" (\"name\", \"age\", \"joined\", \"active\") VALUES");
    expect(r.sql).toContain("('O''Neil', 29, '2024-03-09', TRUE);");
  });
  it('uses BIGINT for values beyond 32-bit integers', () => {
    const r = csvToSql('id\n3000000000');
    expect(r.columnTypes[0].type).toBe('BIGINT');
  });
  it('infers DECIMAL with precision and scale', () => {
    const r = csvToSql('price\n9.99\n100.5');
    expect(r.columnTypes[0].type).toBe('DECIMAL(4,2)');
  });
  it('writes empty cells as NULL', () => {
    const r = csvToSql('a,b\n1,\n2,3');
    expect(r.sql).toContain('(1, NULL)');
  });
  it('quotes identifiers per dialect', () => {
    expect(csvToSql('my col\n1', { dialect: 'mysql' }).sql).toContain('CREATE TABLE `table_name`');
    expect(csvToSql('my col\n1', { dialect: 'sqlserver' }).sql).toContain('CREATE TABLE [table_name]');
    expect(csvToSql('my col\n1', { dialect: 'sqlite' }).sql).toContain('CREATE TABLE "table_name"');
  });
  it('splits INSERTs by rowsPerInsert and skips CREATE TABLE when asked', () => {
    const r = csvToSql('a\n1\n2\n3', { rowsPerInsert: 2, includeCreateTable: false });
    expect(r.sql).not.toContain('CREATE TABLE');
    expect(r.sql.match(/INSERT INTO/g)).toHaveLength(2);
  });
  it('uses VARCHAR for mysql text columns', () => {
    const r = csvToSql('name\nAna', { dialect: 'mysql' });
    expect(r.columnTypes[0].type).toBe('VARCHAR(3)');
  });
});
