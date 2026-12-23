// Phase2 pending-137 slice C (18 Dec 2026) — engine runtime tests, batch B:
// text, design, developer, privacy, teacher, remaining utility file tools.
import { describe, expect, it } from 'vitest';
import * as T from '../../tools/textTools';
import { numberToEnglishWords, numberToBanglaWords, parseNumberInput, takaChequeWords } from '../../tools/numberWords';
import { formatCitation } from '../../tools/citation';
import { generateHooks, truncateTitle } from '../../tools/hookTitle';
import { buildPrompt, estimateTokens, PROMPT_TEMPLATES, getTemplate } from '../../tools/promptBuilder';
import { humanizeText, analyzeReadability } from '../../tools/textHumanizer';
import { buildBorderRadius, borderRadiusCss } from '../../tools/borderRadius';
import { buildBoxShadow, hexToRgba } from '../../tools/boxShadow';
import { buildTextShadow } from '../../tools/textShadow';
import { buildGlassCss, glassStyle } from '../../tools/glassmorphism';
import { generateShades, parseHexColor, rgbToHex, shadesToCss } from '../../tools/colorShades';
import { simulatePixel, simulatePixels, clampSimulationDimensions } from '../../tools/colorBlindness';
import { parseCsv, detectDelimiter, toCsv } from '../../tools/docConverters';
import { buildRobotsTxt, buildSitemapXml, parseUrlList } from '../../tools/robotsSitemap';
import { encryptText } from '../../tools/textEncrypt';
import { decryptText } from '../../tools/textDecrypt';
import { validateAcademicEvent, sortAcademicEvents, countAcademicEvents } from '../../tools/academicCalendar';
import { validateAssignmentCover, buildAssignmentCoverFilename, assignmentCoverLines } from '../../tools/assignmentCover';
import { parseStudentNames, generateSeatPlan, findDuplicateNames } from '../../tools/examSeatPlan';
import { buildLessonPlan, lessonPlanToText } from '../../tools/lessonPlan';
import { paperSpec } from '../../tools/printablePaper';
import { describeLaps } from '../../tools/quizStopwatch';
import { shuffleFair, makeFairQueue } from '../../tools/passwordRandom';
import { parseGroupNames, makeRandomGroups } from '../../tools/randomGroups';
import { validateCertificateData, formatCertificateDate } from '../../tools/certificateMaker';
import { inspectZip, safeZipEntryName, zipStem, extractZipEntry } from '../../tools/zipExtract';
import { joinPlan, naturalCompare, findMissingParts } from '../../tools/joinFiles';
import { splitPlan, parsePartSizeMB, partFileName } from '../../tools/splitFile';

describe('text tools', () => {
  it('bio/username, coin/dice, thesis, invisible, line numbers, list-csv', () => {
    expect(T.generateUsernameIdeas('mizan').length).toBeGreaterThan(3);
    expect(T.generateBioIdeas('teacher').length).toBeGreaterThan(3);
    expect(T.generateUsernameIdeas('').length).toBeGreaterThanOrEqual(0);
    expect(T.flipCoin(() => 0.1)).toBe('heads');
    expect(T.flipCoin(() => 0.9)).toBe('tails');
    expect(T.rollDice(3, 6, () => 0)).toEqual([1, 1, 1]);
    expect(T.rollDice(0)).toBeNull();
    expect(T.rollDice(2, 1)).toBeNull();
    expect(T.generateThesis('school uniforms', 'should be required', ['equality', 'discipline'])).toContain('school uniforms');
    expect(T.generateThesis('', 'x', [])).toBeNull();
    const inv = T.invisibleString(T.INVISIBLE_CHARS[0].id, 5);
    expect(inv).toHaveLength(5);
    expect(T.invisibleString('bogus', 5)).toBeNull();
    expect(T.invisibleString(T.INVISIBLE_CHARS[0].id, 0)).toBeNull();
    expect(T.addLineNumbers('a\nb\nc')).toContain('1');
    expect(T.addLineNumbers('')).toBe('');
    expect(T.addLineNumbers('a\nb', { start: 5, format: 'dot' })).toContain('5.');
    expect(T.listToCsv('a\nb\nc')).toContain('a');
    expect(T.csvToList('a,b,c')).toEqual(['a', 'b', 'c']);
  });
  it('number words (en+bn, Bangla digits), random word, spell, binary, wheel, youtube checker', () => {
    expect(numberToEnglishWords(1234)).toMatch(/one thousand/i);
    expect(numberToEnglishWords(0)).toMatch(/zero/i);
    expect(numberToBanglaWords(1234).length).toBeGreaterThan(3);
    expect(parseNumberInput('১২৩৪')).toBe(1234);
    expect(parseNumberInput('')).toBeNull();
    expect(parseNumberInput('abc')).toBeNull();
    expect(takaChequeWords(1500)?.en ?? takaChequeWords(1500)).toBeTruthy();
    expect(T.pickRandomWords(5, () => 0.5)).toHaveLength(5);
    expect(T.pickRandomWords(0)).toEqual([]);
    expect(T.findSpellingIssues('recieve the adress').length).toBeGreaterThan(0);
    expect(T.fixSpelling('recieve it')).toContain('receive');
    expect(T.findSpellingIssues('')).toEqual([]);
    expect(T.textToBinary('A')).toBe('01000001');
    expect(T.binaryToText('01000001')).toBe('A');
    expect(T.binaryToText('012')).toBeNull();
    expect(T.textToBinary('অ').length).toBeGreaterThan(8);
    expect(T.spinWheel(['a', 'b'], () => 0)).toBe('a');
    expect(T.spinWheel([], () => 0)).toBeNull();
    expect(T.parseOptionList('a\nb\n\nc')).toEqual(['a', 'b', 'c']);
    const yt = T.checkYoutubeTitleDescription('Short title', 'A description');
    expect(yt).toBeTruthy();
    expect(JSON.stringify(yt)).toMatch(/title/i);
    const long = T.checkYoutubeTitleDescription('x'.repeat(200), 'y'.repeat(6000));
    expect(JSON.stringify(long)).toMatch(/false|over|exceed|too/i);
  });
  it('citation, hook title, prompt builder, humanizer', () => {
    const apa = formatCitation('apa', { author: 'Rahman, A.', year: '2024', title: 'Bangla Grammar', source: 'Dhaka Press' });
    expect(apa).toContain('2024'); expect(apa).toContain('Bangla Grammar');
    for (const s of ['mla', 'chicago', 'harvard'] as const) {
      expect(formatCitation(s, { author: 'Rahman, A.', year: '2024', title: 'T', source: 'S', sourceType: 'website', url: 'https://example.com' }).length).toBeGreaterThan(5);
    }
    expect(() => formatCitation('bogus' as never, { author: 'a', year: '2024', title: 't', source: 's' })).toThrow();
    const hooks = generateHooks({ topic: 'spoken English', niche: 'students', tone: 'friendly', platform: 'youtube' });
    expect(hooks.length).toBeGreaterThan(3);
    expect(hooks.every((h) => h.title.length <= 100)).toBe(true);
    expect(() => generateHooks({ topic: '', tone: 'friendly', platform: 'youtube' })).toThrow();
    expect(truncateTitle('a'.repeat(50), 10).length).toBeLessThanOrEqual(11);
    const prompt = buildPrompt({ role: 'an English teacher', task: 'Explain present tense', format: 'bullet points' });
    expect(prompt).toContain('present tense');
    expect(() => buildPrompt({ task: '' })).toThrow();
    expect(estimateTokens('hello world this is a test')).toBeGreaterThan(0);
    expect(PROMPT_TEMPLATES.length).toBeGreaterThan(5);
    expect(getTemplate(PROMPT_TEMPLATES[0].id).id).toBe(PROMPT_TEMPLATES[0].id);
    const hum = humanizeText('In conclusion, it is important to note that this delve into the realm of learning is crucial.');
    expect(hum.rewritten.length).toBeGreaterThan(0);
    expect(analyzeReadability('The cat sat. The dog ran.').wordCount).toBe(6);
    expect(() => humanizeText('')).toThrow();
  });
});

describe('design tools', () => {
  it('border/box/text shadow, glass, shades, colour blindness', () => {
    expect(buildBorderRadius({ topLeft: 10, topRight: 10, bottomRight: 10, bottomLeft: 10 }, 'px')).toContain('10px');
    expect(borderRadiusCss({ topLeft: 0, topRight: 5, bottomRight: 0, bottomLeft: 5 }, '%')).toContain('border-radius');
    expect(buildBoxShadow({ offsetX: 2, offsetY: 4, blur: 8, spread: 0, color: '#000000', opacity: 0.5, inset: false })).toContain('2px 4px 8px');
    expect(hexToRgba('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
    expect(buildTextShadow({ offsetX: 1, offsetY: 2, blur: 3, color: '#000000', opacity: 1 })).toContain('1px 2px 3px');
    expect(buildGlassCss({ color: '#ffffff', opacity: 0.2, blurPx: 10, borderOpacity: 0.3, borderWidthPx: 1, radiusPx: 16, shadow: true })).toContain('backdrop-filter');
    expect(glassStyle({ color: '#ffffff', opacity: 2, blurPx: -5, borderOpacity: 0.3, borderWidthPx: 1, radiusPx: 16, shadow: true })).toBeTruthy();
    const shades = generateShades('#0a3d2c');
    expect(shades).toHaveLength(11);
    expect(shadesToCss('brand', shades)).toContain('--brand-500');
    expect(parseHexColor('#0a3d2c')).toMatchObject({ r: 10, g: 61, b: 44 });
    expect(parseHexColor('bogus')).toBeNull();
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
    expect(() => generateShades('bogus')).toThrow();
    const grey = simulatePixel(128, 128, 128, 'achromatopsia');
    expect(grey[0]).toBeCloseTo(grey[1], 0);
    expect(simulatePixels(new Uint8ClampedArray([255, 0, 0, 255]), 'protanopia')).toHaveLength(4);
    expect(clampSimulationDimensions(8000, 4000).width).toBeLessThanOrEqual(4096);
    expect(() => clampSimulationDimensions(0, 100)).toThrow();
  });
});

describe('developer + privacy', () => {
  it('csv parse/delimiter/toCsv roundtrip incl quotes + Bangla', () => {
    const rows = parseCsv('name,marks\n"Ali, M.",৯০\nFatema,85');
    expect(rows).toHaveLength(3);
    expect(rows[1][0]).toBe('Ali, M.');
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(toCsv([['a', 'b,c'], ['1', '2']])).toContain('"b,c"');
    expect(parseCsv('')).toEqual([]);
    expect(() => parseCsv('a,b\n"unclosed')).toThrow(/never closed/);
  });
  it('xlsx write/read roundtrip via SheetJS (csv-to-excel / excel-to-csv core)', async () => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.aoa_to_sheet([['name', 'marks'], ['Ali', 90], ['Fatema', 85]]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    expect(out.byteLength).toBeGreaterThan(1000);
    const back = XLSX.read(new Uint8Array(out), { type: 'array' });
    const aoa = XLSX.utils.sheet_to_json(back.Sheets[back.SheetNames[0]], { header: 1 }) as unknown[][];
    expect(aoa[1]).toEqual(['Ali', 90]);
    expect(toCsv(aoa.map((r) => r.map(String)))).toContain('Ali,90');
  });
  it('robots/sitemap', () => {
    // Generic robots builder echoes the sitemap URL it is given;
    // pass the index URL the site itself advertises (23 Dec 2026).
    const robots = buildRobotsTxt([{ agent: '*', allow: ['/'], disallow: ['/admin'] }], 'https://eduvelto.com/sitemap-index.xml');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Sitemap: https://eduvelto.com/sitemap-index.xml');
    const xml = buildSitemapXml([{ loc: 'https://eduvelto.com/en', lastmod: '2026-12-18' }]);
    expect(xml).toContain('<loc>https://eduvelto.com/en</loc>');
    expect(parseUrlList('https://a.com\nnot a url\nhttps://b.com')).toBeTruthy();
    expect(() => buildSitemapXml([])).toThrow(/at least one URL/);
  });
  it('encrypt/decrypt roundtrip, wrong password, blank', async () => {
    const block = await encryptText('গোপন বার্তা 123', 'correct horse');
    expect(block.length).toBeGreaterThan(20);
    expect(block).not.toContain('গোপন');
    expect(await decryptText(block, 'correct horse')).toBe('গোপন বার্তা 123');
    await expect(decryptText(block, 'wrong')).rejects.toThrow();
    await expect(decryptText('not-a-block', 'x')).rejects.toThrow();
    await expect(encryptText('', 'pw')).rejects.toThrow();
    await expect(encryptText('text', '')).rejects.toThrow();
  });
});

describe('teacher tools', () => {
  it('calendar/cover/seat-plan/lesson/paper/stopwatch/name-picker/groups/certificate', () => {
    expect(validateAcademicEvent({ date: '2026-12-20', title: 'Exam', type: 'exam' })).toEqual([]);
    expect(validateAcademicEvent({ date: 'bogus', title: '', type: 'exam' }).length).toBeGreaterThan(0);
    const sorted = sortAcademicEvents([{ date: '2026-12-22', title: 'B', type: 'event' }, { date: '2026-12-20', title: 'A', type: 'exam' }]);
    expect(sorted[0].title).toBe('A');
    expect(countAcademicEvents(sorted).exam).toBe(1);
    const cover = { studentName: 'Ali Hasan', studentId: '123', courseTitle: 'English', assignmentTitle: 'Essay', teacherName: 'Sir', institution: 'College', date: '2026-12-18' };
    expect(validateAssignmentCover(cover)).toEqual([]);
    expect(validateAssignmentCover({ ...cover, studentName: '' }).length).toBeGreaterThan(0);
    expect(buildAssignmentCoverFilename('Ali Hasan')).toMatch(/ali/i);
    expect(assignmentCoverLines(cover).length).toBeGreaterThan(3);
    expect(parseStudentNames('Ali\nFatema\n\nRahim')).toEqual(['Ali', 'Fatema', 'Rahim']);
    const plan = generateSeatPlan(['A', 'B', 'C', 'D', 'E'], 2, 3);
    expect(plan.capacity).toBe(6); expect(plan.emptySeats).toBe(1); expect(plan.seats).toHaveLength(5);
    expect(() => generateSeatPlan(['A', 'B', 'C'], 1, 2)).toThrow();
    expect(findDuplicateNames(['Ali', 'Fatema', 'ali'])).toHaveLength(1);
    const lesson = buildLessonPlan({ className: 'Class 6', subject: 'English', topic: 'Present tense', durationMinutes: 45, objectives: ['Use present tense'] });
    expect(lesson.totalMinutes).toBe(45);
    expect(lessonPlanToText(lesson, 'en')).toContain('Present tense');
    expect(() => buildLessonPlan({ className: '', subject: 'E', topic: 'T', durationMinutes: 45, objectives: [] })).toThrow();
    expect(paperSpec('lined', 8, 10).rowsPerPage).toBeGreaterThan(20);
    expect(() => paperSpec('lined', 100, 10)).toThrow();
    expect(() => paperSpec('bogus' as never, 8, 10)).toThrow();
    const laps = describeLaps([60000, 125000]);
    expect(laps).toHaveLength(2); expect(laps[1].duration).toContain('1:05');
    expect(describeLaps([])).toEqual([]);
    const names = ['Ali', 'Fatema', 'Rahim', 'Karim'];
    expect([...shuffleFair(names)].sort()).toEqual([...names].sort());
    expect([...makeFairQueue(names)].sort()).toEqual([...names].sort());
    expect(parseGroupNames('A,B,C')).toEqual(['A', 'B', 'C']);
    const groups = makeRandomGroups(['A', 'B', 'C', 'D', 'E', 'F'], 2, 42);
    expect(groups.flatMap((g) => g.members).length).toBe(6);
    expect(makeRandomGroups(['A', 'B', 'C'], 2, 42)).toEqual(makeRandomGroups(['A', 'B', 'C'], 2, 42));
    expect(validateCertificateData({ recipient: 'Ali', courseTitle: 'English', issuer: 'Eduvelto', date: '2026-12-18' })).toEqual([]);
    expect(formatCertificateDate('2026-12-18')).toContain('2026');
  });
});

describe('utility file tools (zip/join/split)', () => {
  it('zip inspect/extract with a real zip built in-test', async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    zip.file('hello.txt', 'আসসালামু আলাইকুম');
    zip.file('folder/data.csv', 'a,b\n1,2');
    const bytes = await zip.generateAsync({ type: 'uint8array' });
    const info = inspectZip(bytes);
    expect(info.entries.filter((e) => !e.name.endsWith('/')).length).toBe(2);
    const blob = await extractZipEntry(bytes.buffer as ArrayBuffer, 'hello.txt');
    expect(await blob.text()).toContain('আসসালামু');
    expect(safeZipEntryName('../../etc/passwd')).not.toContain('..');
    expect(zipStem('archive.zip')).toBe('archive');
    expect(inspectZip(new Uint8Array([1, 2, 3])).notAZip).toBe(true);
  });
  it('join plan order/missing, split plan', () => {
    expect(['file10', 'file2', 'file1'].sort(naturalCompare)).toEqual(['file1', 'file2', 'file10']);
    expect(findMissingParts([1, 2, 4])).toEqual([3]);
    const plan = joinPlan([{ name: 'part2.bin', size: 100, addedIndex: 0 }, { name: 'part1.bin', size: 100, addedIndex: 1 }], 'name');
    expect(plan.parts[0].name).toBe('part1.bin');
    expect(JSON.stringify(plan)).toContain('part1');
    expect(() => joinPlan([], 'name')).toThrow();
    const sp = splitPlan('big.bin', 10 * 1024 * 1024, { kind: 'size', partSizeBytes: 4 * 1024 * 1024 });
    expect(sp.parts.length).toBe(3);
    expect(sp.parts.reduce((a, p) => a + (p.size ?? p.end - p.start), 0)).toBe(10 * 1024 * 1024);
    expect(parsePartSizeMB('৫')).toBe(5 * 1024 * 1024);
    expect(parsePartSizeMB('bogus')).toBeNull();
    expect(partFileName('big.bin', 1)).toContain('big');
    expect(() => splitPlan('x', 0, { kind: 'size', partSizeBytes: 10 })).toThrow();
  });
});
