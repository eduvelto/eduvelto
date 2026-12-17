// Depth-9 data slice (17 Dec 2026): proven edge-case bugs in
// csv-viewer, excel-to-json, json<->yaml, json<->xml, csv-to-sql,
// json-to-typescript, json-diff and jwt-token-decoder.
import { describe, expect, it } from 'vitest';
import { parseCsv, serializeCsv } from '../../tools/csvData';
import { viewCsv } from '../../tools/csvViewer';
import { excelSheetsToJson } from '../../tools/excelToJson';
import { convertJsonToYaml } from '../../tools/jsonToYaml';
import { convertYamlToJson } from '../../tools/yamlToJson';
import { convertJsonToXml } from '../../tools/jsonToXml';
import { convertXmlToJson } from '../../tools/xmlToJson';
import { csvToSql } from '../../tools/csvToSql';
import { convertJsonToTypescript } from '../../tools/jsonToTypescript';
import { diffJsonDocuments, jsonDiffToCsv } from '../../tools/jsonDiff';
import { decodeJwt } from '../../tools/jwtDecoder';
import { parseJsonStrict } from '../../tools/jsonStrict';

const b64u = (s: string) => Buffer.from(s, 'utf8').toString('base64url');

describe('depth9 data', () => {
  it('csv: formula guard covers tab/space/pipe/percent prefixes, keeps negatives', () => {
    const out = serializeCsv(['a'], [['\t=cmd'], [' =cmd'], ['|cmd'], ['%0A=cmd'], ['-5'], ['-cmd']]);
    expect(out).toContain("'\t=cmd");
    expect(out).toContain("' =cmd");
    expect(out).toContain("'|cmd");
    expect(out).toContain("'%0A=cmd");
    expect(out).toContain('\r\n-5\r\n');
    expect(out).toContain("'-cmd");
  });

  it('csv: unclosed quote error names the starting line; quoted commas/newlines parse', () => {
    expect(() => viewCsv('a,b\n"x,y')).toThrow(/line 2/);
    const table = parseCsv('name,note\n"মিজান","ঢাকা,\nবাংলাদেশ"');
    expect(table.rows).toEqual([['মিজান', 'ঢাকা,\nবাংলাদেশ']]);
  });

  it('excel: duplicate headers/sheets never lose a column or sheet', () => {
    const rows = excelSheetsToJson([{ name: 'S', rows: [['a', 'a', 'a (2)'], [1, 2, 3]] }]) as Array<Record<string, unknown>>;
    expect(Object.values(rows[0])).toEqual([1, 2, 3]);
    const all = excelSheetsToJson(
      [{ name: 'S', rows: [['a'], [1]] }, { name: 'S', rows: [['b'], [2]] }],
      { sheet: 'all' },
    ) as Record<string, unknown>;
    expect(Object.keys(all)).toEqual(['S', 'S (2)']);
  });

  it('excel: bigint cells and null cells do not crash or ignore emptyAsNull', () => {
    expect(JSON.stringify(excelSheetsToJson([{ name: 'S', rows: [['a'], [10n]] }]))).toContain('"10"');
    const out = excelSheetsToJson([{ name: 'S', rows: [['a'], [null]] }], { emptyAsNull: false }) as Array<Record<string, unknown>>;
    expect(out[0].a).toBe('');
  });

  it('strict JSON: duplicate keys, unsafe integers and Infinity are line/column errors', () => {
    expect(() => convertJsonToYaml('{"a":1,"a":2}')).toThrow(/Duplicate key "a".*line 1, column 8/);
    expect(() => convertJsonToYaml('{"id":12345678901234567890}')).toThrow(/too large to keep exactly/);
    expect(() => convertJsonToXml('{"x":1e999}')).toThrow(/too large/);
    expect(() => convertJsonToTypescript('{\n  "a": 1,\n  bad\n}')).toThrow(/line 3, column 3/);
    expect(() => diffJsonDocuments('{"id":12345678901234567890}', '{"id":12345678901234567891}'))
      .toThrow(/Original JSON: Integer/);
    expect(parseJsonStrict('{"__proto__":1}')).toEqual(JSON.parse('{"__proto__":1}'));
    expect(Object.keys(parseJsonStrict('{"__proto__":1}') as object)).toEqual(['__proto__']);
  });

  it('yaml: block scalar keeps blank and # lines; trailing ... accepted; seq block works', () => {
    expect(JSON.parse(convertYamlToJson('text: |\n  line1\n\n  # not a comment\n  line3\n')).text)
      .toBe('line1\n\n# not a comment\nline3\n');
    expect(JSON.parse(convertYamlToJson('---\na: 1\n...\n'))).toEqual({ a: 1 });
    expect(JSON.parse(convertYamlToJson('- |\n  one\n\n  two\n- x\n'))).toEqual(['one\n\ntwo\n', 'x']);
    expect(JSON.parse(convertYamlToJson('text: >\n  one\n  two\n\n  three\n')).text)
      .toBe('one two\nthree\n');
    expect(() => convertYamlToJson('a: &x 1\nb: *x\n')).toThrow(/Line 1/);
  });

  it('json-xml: @attr/#text/attribute objects are errors, not dropped or [object Object]', () => {
    expect(() => convertJsonToXml('{"r":{"@attr":"id=1","a":2}}')).toThrow(/"@attr" must be an object/);
    expect(() => convertJsonToXml('{"r":{"#text":{"x":1}}}')).toThrow(/"#text" must be a single value/);
    expect(() => convertJsonToXml('{"r":{"@attr":{"id":{"x":1}}}}')).toThrow(/Attribute "id"/);
    expect(convertJsonToXml('{"r":{"@attr":{"id":"7"},"a":"ঢাকা"}}')).toContain('id="7"');
  });

  it('xml-json: DOCTYPE subset parses, custom entities are a clear error', () => {
    expect(convertXmlToJson('<!DOCTYPE r [ <!ELEMENT r (#PCDATA)> ]><r>hi</r>')).toContain('"hi"');
    expect(() => convertXmlToJson('<!DOCTYPE r [ <!ENTITY x "hi"> ]><r>&x;</r>'))
      .toThrow(/entity declarations are not supported/);
    expect(convertXmlToJson('<r><![CDATA[a &amp; b]]></r>')).toContain('a &amp; b');
    expect(() => convertXmlToJson('<r>a]]>b</r>')).toThrow(/cannot appear/);
  });

  it('csv-sql: duplicate header suffixes never collide', () => {
    const { sql } = csvToSql('a,a,a_2\n1,2,3');
    expect(sql).toContain('"a" INTEGER');
    expect(sql).toContain('"a_2" INTEGER');
    expect(sql).toContain('"a_2_2" INTEGER');
  });

  it('json-typescript: nested objects merge across array items', () => {
    const out = convertJsonToTypescript('{"items":[{"addr":{"city":"x"}},{"addr":{"zip":"1"}}]}');
    expect(out).toContain('addr: Addr;');
    expect(out).toContain('city?: string;');
    expect(out).toContain('zip?: string;');
    expect(out).not.toContain('Addr2');
    const out2 = convertJsonToTypescript('{"rows":[{"tags":[{"x":1}]},{"tags":[{"y":2}]}]}');
    expect(out2).toContain('tags: Tag[];');
    expect(out2).toContain('x?: number;');
    expect(out2).toContain('y?: number;');
  });

  it('json-diff: CSV export guards formula cells and CR', () => {
    const csv = jsonDiffToCsv({
      entries: [{ path: '$.a', kind: 'changed', oldValue: 1, newValue: '=cmd' }],
      added: 0, removed: 0, changed: 1,
    });
    // JSON-quoted string cell cannot start a formula; a raw path-like cell is guarded.
    const csv2 = jsonDiffToCsv({
      entries: [{ path: '=cmd', kind: 'added', newValue: 'x\ry' }],
      added: 1, removed: 0, changed: 0,
    });
    expect(csv).toContain('$.a,changed,1');
    expect(csv2).toContain("'=cmd,added");
    expect(csv2).toContain('x\\ry');
  });

  it('jwt: Bearer prefix, alg-none empty signature, padding, exp/nbf warnings', () => {
    const head = b64u('{"alg":"HS256"}');
    const body = b64u('{"sub":"১২৩","exp":"1893456000","nbf":9999999999}');
    const decoded = decodeJwt(`Bearer ${head}.${body}.abc=`);
    expect(decoded.payload.sub).toBe('১২৩');
    expect(decoded.warnings).toContain('exp-not-a-number');
    expect(decoded.warnings).toContain('nbf-in-future');
    expect(decoded.expiresAt).toBeUndefined();
    const none = decodeJwt(`${b64u('{"alg":"none"}')}.${b64u('{"sub":"1"}')}.`);
    expect(none.signature).toBe('');
    expect(none.warnings).toContain('empty-signature');
    const expired = decodeJwt(`${head}.${b64u('{"exp":1000000000,"iat":900000000}')}.abc`);
    expect(expired.expired).toBe(true);
    expect(expired.issuedAt).toBe(new Date(900000000 * 1000).toISOString());
    expect(() => decodeJwt(`${head}.!!!.abc`)).toThrow(/payload is not valid Base64URL/);
    expect(() => decodeJwt('only.two')).toThrow(/three parts/);
  });
});
