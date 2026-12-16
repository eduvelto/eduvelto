// Regression tests for the developer/text/data runtime audit
// (17 Dec 2026, slice B). Each test pins a bug found by running the
// engines with edge inputs: __proto__ keys, YAML round-trips, CSV
// formula injection, invalid generated CSS/SQL, rename clashes, a
// randomInt hang on wide ranges, and similar.
import { describe, expect, it } from 'vitest';
import { sortJsonKeys, formatJson } from '../../tools/jsonFormatter';
import { diffJsonDocuments } from '../../tools/jsonDiff';
import { convertJsonToXml } from '../../tools/jsonToXml';
import { convertXmlToJson } from '../../tools/xmlToJson';
import { convertJsonToTypescript } from '../../tools/jsonToTypescript';
import { convertJsonToYaml } from '../../tools/jsonToYaml';
import { convertYamlToJson } from '../../tools/yamlToJson';
import { parseCsv, inferColumnType, serializeCsv } from '../../tools/csvData';
import { csvToSql } from '../../tools/csvToSql';
import { csvToJson, jsonToCsv, formatXml, minifyXml, markdownToHtml } from '../../tools/docConverters';
import { buildClamp } from '../../tools/cssClamp';
import { buildGradientCss, buildBoxShadowCss } from '../../tools/gradientGenerator';
import { buildBorderRadius } from '../../tools/borderRadius';
import { renameFiles, DEFAULT_RENAME_OPTIONS } from '../../tools/batchRename';
import { dedupeEntryNames } from '../../tools/zipMaker';
import { decodeJwt } from '../../tools/jwtDecoder';
import { parseUrl, urlPartsToCsv } from '../../tools/urlParser';
import { buildUtmUrl } from '../../tools/urlTools';
import { extractEmails } from '../../tools/extractEmails';
import { extractUrls } from '../../tools/extractUrls';
import { extractNumbers } from '../../tools/extractNumbers';
import { stripHtmlTags } from '../../tools/stripHtmlTags';
import { findAndReplace, dedupeLines } from '../../tools/textUtils';
import { parseCron } from '../../tools/cronExplainer';
import { decodeBase64ToFile } from '../../tools/base64ToFile';
import { minifyCode, beautifyCode } from '../../tools/codeFormatter';
import { buildRobotsTxt, buildSitemapXml } from '../../tools/robotsSitemap';
import { chmodCommand, DEFAULT_CHMOD_MODE } from '../../tools/chmodCalculator';
import { generateLorem } from '../../tools/loremIpsum';
import { base64Decode } from '../../tools/textEncrypt';
import { inspectUnicode } from '../../tools/unicodeInspector';
import { randomInt } from '../../tools/passwordRandom';
import { testRegex } from '../../tools/regexTester';
import { lineDiff } from '../../tools/textDiff';
import { convertColor, hslToRgb } from '../../tools/colorConverter';
import { generateShades } from '../../tools/colorShades';
import { decodeBase32, buildOtpauthUri, parseOtpauthUri } from '../../tools/totpGenerator';
import { isValidUuid } from '../../tools/hashTools';
import { buildWhatsAppLink } from '../../tools/whatsappLink';
import { excelSheetsToJson } from '../../tools/excelToJson';
import { formatSql } from '../../tools/mainTablesTools';
import { isAnagram } from '../../tools/textTools';

describe('audit-next-dev: JSON/XML/YAML data loss', () => {
  it('sortJsonKeys keeps a __proto__ key', () => {
    expect(sortJsonKeys('{"__proto__":{"x":1},"a":2}')).toContain('"__proto__"');
  });
  it('formatJson accepts a BOM', () => {
    expect(formatJson('\uFEFF{"a":1}')).toContain('"a": 1');
  });
  it('jsonDiff reports __proto__/constructor as added', () => {
    const r = diffJsonDocuments('{"a":1}', '{"a":1,"__proto__":{"x":1},"constructor":2}');
    expect(r.added).toBe(2);
    expect(r.changed).toBe(0);
  });
  it('jsonToXml keeps empty arrays and dedupes sanitised attributes', () => {
    expect(convertJsonToXml('{"a":[],"b":1}')).toContain('<a/>');
    const xml = convertJsonToXml('{"r":{"@attr":{"a b":"1","a_b":"2"}}}');
    expect(xml).toContain('a_b="1"');
    expect(xml).toContain('a_b_2="2"');
  });
  it('jsonToXml replaces XML-forbidden control characters', () => {
    expect(convertJsonToXml('{"r":"a\\u0001b"}')).not.toContain('\u0001');
  });
  it('xmlToJson accepts Bangla element names', () => {
    expect(convertXmlToJson('<নাম>ঢাকা</নাম>')).toContain('"নাম": "ঢাকা"');
  });
  it('xmlToJson rejects duplicate attributes, bare &, bad entities, < in attributes', () => {
    expect(() => convertXmlToJson('<a x="1" x="2"/>')).toThrow(/Duplicate attribute/);
    expect(() => convertXmlToJson('<a>fish & chips</a>')).toThrow(/&amp;/);
    expect(() => convertXmlToJson('<a>&#x110000;</a>')).toThrow(/Invalid character reference/);
    expect(() => convertXmlToJson('<a x="<"/>')).toThrow(/cannot contain/);
    expect(convertXmlToJson('<a>fish &amp; chips</a>')).toContain('fish & chips');
  });
  it('jsonToTypescript never emits a digit-leading interface name', () => {
    const ts = convertJsonToTypescript('{"123abc":{"x":1}}');
    expect(ts).toContain('interface N123abc');
    expect(ts).not.toMatch(/interface 123/);
  });
  it('YAML round-trips number-like and comment-like strings', () => {
    const json = '{"v":"1e5","w":".inf","x":"a #b","y":"...","z":"0x10","p":"+12","q":".5"}';
    expect(JSON.parse(convertYamlToJson(convertJsonToYaml(json)))).toEqual(JSON.parse(json));
  });
  it('YAML round-trips multiline strings with blank lines and newline keys', () => {
    const value = { v: 'a\n\nb', 'a\nb': 1 };
    expect(JSON.parse(convertYamlToJson(convertJsonToYaml(JSON.stringify(value))))).toEqual(value);
  });
  it('YAML parser: indentless sequences, __proto__ keys, 012 stays a string', () => {
    expect(JSON.parse(convertYamlToJson('key:\n- a\n- b\n'))).toEqual({ key: ['a', 'b'] });
    expect(convertYamlToJson('__proto__:\n  x: 1\na: 2\n')).toContain('"__proto__"');
    expect(JSON.parse(convertYamlToJson('v: 012\n'))).toEqual({ v: '012' });
  });
  it('YAML parser rejects flow garbage; .inf has no JSON form', () => {
    expect(() => convertYamlToJson('v: [1,,2]\n')).toThrow(/Empty item/);
    expect(() => convertYamlToJson('v: .inf\n')).toThrow(/no JSON equivalent/);
    expect(JSON.parse(convertYamlToJson('v: [1, 2,]\n'))).toEqual({ v: [1, 2] });
  });
});

describe('audit-next-dev: CSV/SQL', () => {
  it('parseCsv strips BOM and rejects an unclosed quote', () => {
    expect(parseCsv('\uFEFFname,age\nAna,3').headers).toEqual(['name', 'age']);
    expect(() => parseCsv('a,b\n"unclosed,2')).toThrow(/never closed/);
  });
  it('leading-zero codes are text, not numbers (phone numbers keep the 0)', () => {
    expect(inferColumnType(['01712345678', '01812345678'])).toBe('text');
    const { sql } = csvToSql('phone\n01712345678', { dialect: 'sqlserver' });
    expect(sql).toContain("'01712345678'");
  });
  it('csvToSql: SQL Server BIT, exponent floats, duplicate headers', () => {
    expect(csvToSql('active\ntrue', { dialect: 'sqlserver' }).sql).toContain('[active] BIT');
    expect(csvToSql('v\n1e5').sql).toContain('DOUBLE PRECISION');
    expect(csvToSql('a,a\n1,2').sql).toContain('"a_2"');
  });
  it('serializeCsv guards spreadsheet formula injection', () => {
    const csv = serializeCsv(['x'], [['=2+2'], ['@SUM(A1)'], ['-5']]);
    expect(csv).toContain("'=2+2");
    expect(csv).toContain("'@SUM(A1)");
    expect(csv).toContain('\r\n-5');
  });
  it('docConverters csv/json keep __proto__ and reject lossy shapes', () => {
    expect(csvToJson('__proto__,a\nx,1').json).toContain('"__proto__": "x"');
    expect(() => csvToJson('a,a\n1,2')).toThrow(/repeated column/);
    expect(() => csvToJson('a,b\n1,2,3')).toThrow(/unquoted comma/);
    expect(jsonToCsv('[{"__proto__":1},{"a":2}]').csv).toContain('__proto__,a\r\n1,\r\n,2');
  });
  it('excelToJson dedupes headers and keeps __proto__', () => {
    const out = excelSheetsToJson([{ name: 'S', rows: [['__proto__', 'a', 'a'], ['x', '1', '2']] }]) as Array<Record<string, unknown>>;
    expect(JSON.stringify(out)).toContain('"__proto__":"x"');
    expect(out[0]['a (2)']).toBe('2');
  });
});

describe('audit-next-dev: generated CSS/code validity', () => {
  it('clamp with decreasing size keeps low..high bounds and a minus sign', () => {
    expect(buildClamp({ minPx: 32, maxPx: 16, minVw: 320, maxVw: 1280 }).css)
      .toBe('font-size: clamp(1rem, 2.3333rem - 1.6667vw, 2rem);');
    expect(() => buildClamp({ minPx: 16, maxPx: 32, minVw: 320, maxVw: 1280, property: 'x; } evil' })).toThrow();
  });
  it('gradient/box-shadow reject injection and invalid shapes', () => {
    expect(() => buildGradientCss({ stops: [] })).toThrow();
    expect(() => buildGradientCss({ stops: [{ color: 'red; } body{display:none', position: 0 }, { color: '#fff', position: 100 }] })).toThrow();
    expect(buildBoxShadowCss({ x: 0, y: 0, blur: -5, spread: 0, color: '#000' })).toContain('0px 0px 0px');
    expect(() => buildBorderRadius({ topLeft: NaN, topRight: 1, bottomRight: 1, bottomLeft: 1 }, 'px')).toThrow();
  });
  it('color conversion wraps hue and never reports 360', () => {
    expect(convertColor('rgb(255, 0, 1)')?.hsl.h).toBe(0);
    expect(hslToRgb({ h: -60, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 255 });
    expect(convertColor('hsl(-60, 100%, 50%)')?.hex).toBe('#ff00ff');
  });
  it('shades stay monotonic for white/black bases', () => {
    const white = generateShades('#ffffff', 500).map((s) => s.hex);
    expect(white.slice(0, 6).every((h) => h === '#ffffff')).toBe(true);
    const black = generateShades('#000000', 500).map((s) => s.hex);
    expect(black.slice(5).every((h) => h === '#000000')).toBe(true);
  });
  it('minify preserves CSS descendant/media spacing and JS ASI meaning', () => {
    const css = minifyCode('a :hover { color: red; } @media screen and (max-width: 600px) { a { color: blue; } }', 'css');
    expect(css).toContain('a :hover');
    expect(css).toContain('and (max-width:600px)');
    expect(minifyCode('function f() {\n return\n 42;\n}', 'javascript')).toContain('return;42');
  });
  it('beautify keeps comments', () => {
    expect(beautifyCode('/* note */ a { color: red; }', 'css')).toContain('/* note */');
  });
  it('formatXml handles Bangla tags and quoted >; minifyXml keeps CDATA newlines', () => {
    expect(formatXml('<নাম>ঢাকা</নাম>').formatted).toContain('<নাম>ঢাকা</নাম>');
    expect(minifyXml('<a><![CDATA[line1\nline2]]></a>').minified).toContain('line1\nline2');
  });
  it('markdown underscore emphasis stays out of snake_case', () => {
    expect(markdownToHtml('use snake_case_name here').html).toContain('snake_case_name');
    expect(markdownToHtml('a _word_ b').html).toContain('<em>word</em>');
  });
  it('formatSql keeps Bangla identifiers whole', () => {
    expect(formatSql('select নাম from users')).toContain('নাম');
    expect(formatSql('select নাম from users')).not.toContain('ন া ম');
  });
});

describe('audit-next-dev: files, URLs, generators', () => {
  it('batch rename: clash chains, $ stems, literal {date}, reserved names', () => {
    const opts = { ...DEFAULT_RENAME_OPTIONS, pattern: '{name}' };
    const renamed = renameFiles(
      [{ name: 'a.txt', lastModified: 0 }, { name: 'a.txt', lastModified: 0 }, { name: 'a (2).txt', lastModified: 0 }],
      opts,
    );
    expect(new Set(renamed.map((r) => r.newName)).size).toBe(3);
    expect(renameFiles([{ name: 'a$&b.txt', lastModified: 0 }], opts)[0].newName).toBe('a$&b.txt');
    expect(renameFiles([{ name: '{date}.txt', lastModified: 0 }], opts)[0].newName).toBe('{date}.txt');
    expect(renameFiles([{ name: 'CON.txt', lastModified: 0 }], opts)[0].newName).toBe('CON_.txt');
  });
  it('zip dedupe clash chain stays unique', () => {
    const names = dedupeEntryNames(['a.txt', 'a.txt', 'a (2).txt']);
    expect(new Set(names).size).toBe(3);
  });
  it('JWT: bad signature characters rejected, huge exp does not crash', () => {
    const jwt = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    expect(() => decodeJwt(`${jwt({ alg: 'none' })}.${jwt({ a: 1 })}.!!!`)).toThrow(/signature/);
    expect(decodeJwt(`${jwt({ alg: 'none' })}.${jwt({ exp: 1e20 })}.sig`).expiresAt).toBeUndefined();
  });
  it('URL parser reads host:port without a scheme; CSV escapes param names', () => {
    const parsed = parseUrl('example.com:8080/x?a=1');
    expect(parsed?.hostname).toBe('example.com');
    expect(parsed?.port).toBe('8080');
    const withComma = parseUrl('https://example.com/?a%2Cb=1');
    expect(withComma && urlPartsToCsv(withComma)).toContain('"param:a,b",1');
  });
  it('UTM builder rejects javascript: URLs', () => {
    expect(() => buildUtmUrl('javascript:alert(1)', { source: 'x' })).toThrow();
  });
  it('WhatsApp link accepts Bangla digits', () => {
    expect(buildWhatsAppLink('০১৭১২৩৪৫৬৭৮', '')).toBe('https://wa.me/8801712345678');
  });
  it('base64-to-file accepts charset data URLs and reports bad % escapes', () => {
    const decoded = decodeBase64ToFile('data:text/plain;charset=utf-8,hello%20world');
    expect(new TextDecoder().decode(decoded.bytes)).toBe('hello world');
    expect(() => decodeBase64ToFile('data:,hello%zz')).toThrow(/broken % escape/);
  });
  it('robots/sitemap generators reject injection and invalid fields', () => {
    expect(buildRobotsTxt([{ agent: '*\nDisallow: /admin', allow: [], disallow: [] }]))
      .not.toContain('\nDisallow: /admin');
    expect(() => buildSitemapXml([{ loc: 'not a url' }])).toThrow();
    expect(() => buildSitemapXml([{ loc: 'https://example.com/', changefreq: 'sometimes' }])).toThrow();
    expect(buildSitemapXml([{ loc: 'https://example.com/', priority: NaN }])).not.toContain('NaN');
  });
  it('chmod command quotes unsafe filenames', () => {
    expect(chmodCommand(DEFAULT_CHMOD_MODE, 'x; rm -rf /')).toBe("chmod 644 'x; rm -rf /'");
    expect(chmodCommand(DEFAULT_CHMOD_MODE, 'file.txt')).toBe('chmod 644 file.txt');
  });
  it('lorem non-standard start is never empty', () => {
    expect(generateLorem({ paragraphs: 1, sentencesPerParagraph: 1, startWithLorem: false })).not.toBe('');
    expect(generateLorem({ paragraphs: NaN })).not.toBe('');
  });
});

describe('audit-next-dev: text extraction and misc engines', () => {
  it('extractEmails keeps Bangla addresses, drops implausible ones', () => {
    const r = extractEmails('বাংলা@example.com a..b@example.com .a@example.com ana@example.com.');
    expect(r.items).toEqual(['বাংলা@example.com', 'ana@example.com']);
  });
  it('extractUrls drops scheme-only scraps and markdown stars', () => {
    expect(extractUrls('see https://. and **https://example.com/x** end').items)
      .toEqual(['https://example.com/x']);
  });
  it('extractNumbers keeps lakh grouping whole', () => {
    expect(extractNumbers('দাম ১,২৫,০০০ টাকা').items).toEqual(['1,25,000']);
  });
  it('stripHtmlTags: quoted >, unclosed script, CDATA, bad entities', () => {
    expect(stripHtmlTags('<a title="2 > 1">hello</a> world')).toBe('hello world');
    expect(stripHtmlTags('<p>hi</p><script>alert(1)')).toBe('hi');
    expect(stripHtmlTags('<p><![CDATA[hello <world>]]></p>')).toBe('hello <world>');
    expect(stripHtmlTags('a &#xD800; b')).toBe('a \uFFFD b');
  });
  it('findAndReplace: literal $ in plain mode, Bangla whole word', () => {
    expect(findAndReplace('hello world', 'world', '$&').result).toBe('hello $&');
    const r = findAndReplace('আমি যাই, আমিও যাই', 'আমি', 'সে', { wholeWord: true });
    expect(r.count).toBe(1);
    expect(r.result).toBe('সে যাই, আমিও যাই');
  });
  it('dedupeLines empty text counts zero lines', () => {
    expect(dedupeLines('').originalCount).toBe(0);
  });
  it('regex tester: d flag and \\p classes', () => {
    expect(testRegex('a', 'd', 'a').valid).toBe(true);
    expect(testRegex('\\p{L}+', '', 'abc').matches[0].match).toBe('abc');
  });
  it('textDiff treats CRLF and LF as the same lines', () => {
    expect(lineDiff('a\r\nb', 'a\nb').added).toBe(0);
  });
  it('cron stepped single value runs to the field maximum; bad ranges error', () => {
    expect([...parseCron('5/15 * * * *').minute.values]).toEqual([5, 20, 35, 50]);
    expect(parseCron('1-2-3 * * * *').errors.length).toBeGreaterThan(0);
  });
  it('TOTP base32/otpauth validation', () => {
    expect(() => decodeBase32('A')).toThrow(/impossible Base32 length/);
    expect(() => decodeBase32('M=Y')).toThrow(/stray/);
    expect(() => buildOtpauthUri({ secret: 'JBSWY3DPEHPK3PXP', period: 0 })).toThrow(/Period/);
    expect(() => parseOtpauthUri('otpauth://totp/%zz?secret=JBSWY3DPEHPK3PXP')).toThrow(/broken % escape/);
  });
  it('text crypto base64 rejects padding in the middle', () => {
    expect(() => base64Decode('AB==AB==')).toThrow(/not valid Base64/);
  });
  it('randomInt works on ranges wider than 32 bits (used to hang)', () => {
    const v = randomInt(0, 10 ** 12);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(10 ** 12);
  });
  it('UUID validation accepts v7 and nil', () => {
    expect(isValidUuid('01890f3a-7b2c-7def-8abc-0123456789ab')).toBe(true);
    expect(isValidUuid('00000000-0000-0000-0000-000000000000')).toBe(true);
    expect(isValidUuid('not-a-uuid')).toBe(false);
  });
  it('unicode inspector reports lone surrogates honestly', () => {
    const info = inspectUnicode('\uD800').chars[0];
    expect(info.utf8Hex).toBe('EF BF BD');
    expect(info.isInvisible).toBe(true);
  });
  it('Bangla anagrams are recognised', () => {
    expect(isAnagram('বাংলা', 'লাবাং')).toBe(true);
  });
});
