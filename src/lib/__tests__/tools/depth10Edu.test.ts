// Depth batch 10 Slice C — probe/regression tests (17 Dec 2026).
// Each case was first run against the pre-fix code to prove the bug.
import { describe, it, expect } from 'vitest';
import { validateCertificateData, formatCertificateDate } from '../../tools/certificateMaker';
import { generateSeatPlan, findDuplicateNames } from '../../tools/examSeatPlan';
import { ADMIT_CARD_ITEMS, isDuplicateChecklistItem } from '../../tools/admitCardChecklist';
import { buildLessonPlan } from '../../tools/lessonPlan';
import { assignmentCoverLines } from '../../tools/assignmentCover';
import { buildNameDobLines, computeNameDobLayout } from '../../tools/nameDobPhoto';
import { RESULT_LINKS, filterResultLinks } from '../../tools/resultsHub';
import { signaturePlacement, clampSignaturePage } from '../../tools/signatureMaker';

const base = { className: 'Class 8', subject: 'English', topic: 'Past tense', objectives: [] as string[] };

describe('certificate date honesty', () => {
  it('rejects 30 February (Date.parse rolls it to 2 March)', () => {
    expect(validateCertificateData({ recipient: 'R', courseTitle: 'C', issuer: 'Eduvelto', date: '2026-02-30' })).toEqual(['date']);
    expect(validateCertificateData({ recipient: 'R', courseTitle: 'C', issuer: 'Eduvelto', date: '2026-04-31' })).toEqual(['date']);
    expect(validateCertificateData({ recipient: 'R', courseTitle: 'C', issuer: 'Eduvelto', date: '2024-02-29' })).toEqual([]);
  });
  it('never formats an impossible date as if real', () => {
    expect(formatCertificateDate('2026-02-30')).toBe('2026-02-30');
    expect(formatCertificateDate('2026-12-17')).toBe('17 December 2026');
  });
});

describe('seat plan duplicates / empty', () => {
  it('finds duplicate names case/space-insensitively, keeps first form', () => {
    expect(findDuplicateNames(['Rahim Uddin', 'Karim', ' rahim  uddin ', 'Karim'])).toEqual(['Rahim Uddin', 'Karim']);
    expect(findDuplicateNames(['A', 'B'])).toEqual([]);
  });
  it('rejects an empty / blank student list instead of a 0-seat plan', () => {
    expect(() => generateSeatPlan([], 2, 3)).toThrow();
    expect(() => generateSeatPlan(['  '], 2, 3)).toThrow();
  });
});

describe('admit checklist duplicates', () => {
  it('detects duplicates against default bn/en and custom items', () => {
    expect(isDuplicateChecklistItem(ADMIT_CARD_ITEMS, '  কলম (২টি) ')).toBe(true);
    expect(isDuplicateChecklistItem(ADMIT_CARD_ITEMS, 'pens (2)')).toBe(true);
    expect(isDuplicateChecklistItem(ADMIT_CARD_ITEMS, 'জ্যামিতি বক্স')).toBe(false);
    expect(isDuplicateChecklistItem(ADMIT_CARD_ITEMS, '   ')).toBe(true);
  });
});

describe('lesson plan duration/objectives', () => {
  it('rejects a fractional duration instead of silently flooring it', () => {
    expect(() => buildLessonPlan({ ...base, durationMinutes: 40.5 })).toThrow(/durationMinutes/);
  });
  it('drops exact duplicate objectives', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 40, objectives: ['Read aloud', ' Read aloud ', 'Write'] });
    expect(plan.objectives).toEqual(['Read aloud', 'Write']);
  });
});

describe('assignment cover lines', () => {
  it('formats the date and omits empty optional fields', () => {
    const lines = assignmentCoverLines({
      studentName: 'Rahim Uddin', studentId: '', courseTitle: 'English Literature',
      assignmentTitle: 'Elizabethan Drama', teacherName: '', institution: 'City College', date: '2026-12-17',
    });
    expect(lines).toContainEqual(['Date', '17 December 2026']);
    expect(lines.map(([l]) => l)).not.toContain('Student ID');
    expect(lines.map(([l]) => l)).not.toContain('Teacher');
  });
});

describe('name+DOB photo guards', () => {
  it('rejects a future date of birth', () => {
    expect(() => buildNameDobLines('Ali', '2999-01-01', '2026-12-17')).toThrow(/future/i);
    expect(buildNameDobLines('', '2000-05-17', '2026-12-17')).toEqual(['17-05-2000']);
  });
  it('rejects a text strip taller than the photo (text would fall off-image)', () => {
    // 36px font, 2 lines -> 129px strip on an 80px-tall photo.
    expect(() => computeNameDobLayout(200, 80, { fontSize: 36, position: 'bottom-left', darkStrip: true, lineCount: 2 })).toThrow(/too large/i);
  });
});

describe('results hub search', () => {
  it('finds BPSC by "BCS" (the placeholder example) via the note text', () => {
    const out = filterResultLinks(RESULT_LINKS, 'BCS', 'all');
    expect(out.map((l) => l.url)).toContain('https://bpsc.gov.bd');
  });
  it('multi-word search matches across name/note words', () => {
    expect(filterResultLinks(RESULT_LINKS, 'national university', 'all').map((l) => l.url)).toContain('https://results.nu.ac.bd');
    expect(filterResultLinks(RESULT_LINKS, 'diploma', 'all').map((l) => l.url)).toContain('https://result.bteb.gov.bd');
    expect(filterResultLinks(RESULT_LINKS, 'বিসিএস', 'all').map((l) => l.url)).toContain('https://bpsc.gov.bd');
  });
});

describe('signature placement', () => {
  it('A4 portrait bottom-right: 180pt wide inside the page', () => {
    const p = signaturePlacement(595, 842, 'bottom-right');
    expect(p.width).toBe(180);
    expect(p.height).toBe(66); // 180 * 220/600
    expect(p.x).toBe(595 - 180 - 36);
    expect(p.y).toBe(36);
  });
  it('small page: signature shrinks to fit instead of running off-page', () => {
    const p = signaturePlacement(200, 300, 'bottom-right');
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.x + p.width).toBeLessThanOrEqual(200);
    expect(p.y + p.height).toBeLessThanOrEqual(300);
  });
  it('clamps the page number honestly', () => {
    expect(clampSignaturePage(999, 3)).toBe(3);
    expect(clampSignaturePage(0, 3)).toBe(1);
    expect(clampSignaturePage(Number.NaN, 3)).toBe(1);
    expect(clampSignaturePage(2.7, 5)).toBe(2);
  });
});
