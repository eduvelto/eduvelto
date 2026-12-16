// Audit slice C (17 Dec 2026): media + education/job engine regressions.
import { describe, expect, it } from 'vitest';
import { parseTimeInput } from '../../tools/audioCommon';
import { encodeWavPcm } from '../../tools/audioConverter';
import { assertAudioFile, assertVideoFile } from '../../tools/videoCommon';
import { computeTargetResolution } from '../../tools/videoCompressor';
import { dedupeEntryNames } from '../../tools/zipMaker';
import { extractAllToZip, inspectZip } from '../../tools/zipExtract';
import { parsePartSizeMB } from '../../tools/splitFile';
import { findMissingParts, joinPlan } from '../../tools/joinFiles';
import { calculateAttendance } from '../../tools/attendance';
import { parseGpaInput, parseTestScoreInput } from '../../tools/admissionScore';
import { calculateApplicationFee } from '../../tools/applicationFee';
import { validateAssignmentCover } from '../../tools/assignmentCover';
import { validateAcademicEvent } from '../../tools/academicCalendar';
import { calculateNegativeMarking } from '../../tools/negativeMarking';
import { gradeForMarks, parseStudentRows } from '../../tools/gradeEngine';
import { parseMarksList } from '../../tools/gradeAnalyzer';
import { countdownParts, formatHMS } from '../../tools/timerEngine';
import { formatLetterDate, todayIso } from '../../tools/applicationLetter';
import { buildRoutine, formatRoutineHour } from '../../tools/studyRoutine';

describe('media file-type detection (HEIC bug class)', () => {
  it('accepts audio/video by extension when MIME is empty or generic', () => {
    expect(() => assertAudioFile(new File(['x'], 'song.mp3', { type: '' }))).not.toThrow();
    expect(() => assertAudioFile(new File(['x'], 'song.m4a', { type: 'application/octet-stream' }))).not.toThrow();
    expect(() => assertVideoFile(new File(['x'], 'clip.mkv', { type: '' }))).not.toThrow();
    expect(() => assertVideoFile(new File(['x'], 'clip.MP4', { type: '' }))).not.toThrow();
  });
  it('still rejects a concrete wrong MIME type', () => {
    expect(() => assertAudioFile(new File(['x'], 'song.mp3', { type: 'image/png' }))).toThrow();
    expect(() => assertVideoFile(new File(['x'], 'clip.mp4', { type: 'text/plain' }))).toThrow();
    expect(() => assertAudioFile(new File(['x'], 'notes.txt', { type: '' }))).toThrow();
  });
});

describe('parseTimeInput', () => {
  it('accepts Bangla digits', () => {
    expect(parseTimeInput('৭৫')).toBe(75);
    expect(parseTimeInput('১:১৫')).toBe(75);
  });
  it('rejects hex, scientific and minutes >= 60 in h:mm:ss', () => {
    expect(() => parseTimeInput('0x10')).toThrow();
    expect(() => parseTimeInput('1e2')).toThrow();
    expect(() => parseTimeInput('1:90:30')).toThrow();
    expect(parseTimeInput('1:02:30')).toBe(3750);
  });
});

describe('archive helpers', () => {
  it('dedupe never collides with an existing suffixed name', () => {
    expect(dedupeEntryNames(['a.txt', 'a (2).txt', 'a.txt'])).toEqual(['a.txt', 'a (2).txt', 'a (3).txt']);
  });
  it('join reports a missing first part and duplicates', () => {
    expect(findMissingParts([2, 3])).toEqual([1]);
    const plan = joinPlan(
      [
        { name: 'v.mp4.001', size: 5, addedIndex: 0 },
        { name: 'v.mp4.001', size: 5, addedIndex: 1 },
        { name: 'v.mp4.003', size: 5, addedIndex: 2 },
      ],
      'name',
    );
    expect(plan.missing).toEqual([2]);
    expect(plan.duplicates).toEqual([1]);
  });
  it('extract-all repack strips traversal and dedupes names', async () => {
    // Hand-built stored ZIP (JSZip normalises "../" away on write, so
    // it cannot produce this fixture): entries "../evil.txt" + "evil.txt".
    const crc32 = (bytes: Uint8Array): number => {
      let crc = 0xffffffff;
      for (const b of bytes) {
        crc ^= b;
        for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
      }
      return (crc ^ 0xffffffff) >>> 0;
    };
    const enc = new TextEncoder();
    const files = [
      { name: enc.encode('../evil.txt'), data: enc.encode('x') },
      { name: enc.encode('evil.txt'), data: enc.encode('y') },
    ];
    const chunks: Uint8Array[] = [];
    const central: Uint8Array[] = [];
    let offset = 0;
    for (const f of files) {
      const crc = crc32(f.data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, f.data.length, true);
      local.setUint32(22, f.data.length, true);
      local.setUint16(26, f.name.length, true);
      chunks.push(new Uint8Array(local.buffer), f.name, f.data);
      const cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true);
      cen.setUint16(4, 20, true);
      cen.setUint16(6, 20, true);
      cen.setUint32(16, crc, true);
      cen.setUint32(20, f.data.length, true);
      cen.setUint32(24, f.data.length, true);
      cen.setUint16(28, f.name.length, true);
      cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), f.name);
      offset += 30 + f.name.length + f.data.length;
    }
    const cdSize = central.reduce((s, c) => s + c.length, 0);
    const eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054b50, true);
    eocd.setUint16(8, files.length, true);
    eocd.setUint16(10, files.length, true);
    eocd.setUint32(12, cdSize, true);
    eocd.setUint32(16, offset, true);
    const all = [...chunks, ...central, new Uint8Array(eocd.buffer)];
    const data = new Uint8Array(all.reduce((s, c) => s + c.length, 0));
    let pos = 0;
    for (const c of all) {
      data.set(c, pos);
      pos += c.length;
    }
    const info = inspectZip(data);
    expect(info.entries.map((e) => e.name)).toEqual(['../evil.txt', 'evil.txt']);
    const out = await extractAllToZip(data.buffer as ArrayBuffer, info.entries);
    const names = inspectZip(new Uint8Array(await out.arrayBuffer())).entries.map((e) => e.name);
    expect(names).toEqual(['evil.txt', 'evil (2).txt']);
  });
  it('part size: Bangla digits work, sub-byte and hex do not', () => {
    expect(parsePartSizeMB('২')).toBe(2 * 1024 * 1024);
    expect(parsePartSizeMB('0.0000001')).toBeNull();
    expect(parsePartSizeMB('0x10')).toBeNull();
  });
});

describe('audio/video pure helpers', () => {
  it('WAV encoder rejects a bad sample rate', () => {
    expect(() => encodeWavPcm([new Float32Array([0.5])], 0)).toThrow();
    expect(() => encodeWavPcm([new Float32Array([0.5])], NaN)).toThrow();
  });
  it('target resolution never returns a 0 dimension', () => {
    expect(computeTargetResolution(1, 4000, 480)).toEqual({ width: 2, height: 480 });
    expect(computeTargetResolution(1920, 1080, 480)).toEqual({ width: 854, height: 480 });
  });
});

describe('education/job engines', () => {
  it('attendance uses the exact ratio, not the rounded percentage', () => {
    const r = calculateAttendance(1499, 2000, 75);
    expect(r.percentage).toBe(75);
    expect(r.classesNeeded).toBe(4);
    expect(() => calculateAttendance(50, 100, NaN)).toThrow();
  });
  it('fee and negative marking reject NaN', () => {
    expect(() => calculateApplicationFee({ feePerApplication: NaN, copies: 1, vatRate: 15, serviceCharge: 0 })).toThrow();
    expect(() => calculateNegativeMarking({ totalQuestions: 10, attempted: 10, correct: 5, marksPerQuestion: NaN, negativePerWrong: 0.5 })).toThrow();
  });
  it('impossible dates are rejected, not rolled over', () => {
    expect(validateAssignmentCover({ studentName: 'a', studentId: '', courseTitle: 'c', assignmentTitle: 't', teacherName: '', institution: 'i', date: '2026-02-30' })).toContain('date');
    expect(validateAcademicEvent({ date: '2026-02-30', title: 'x', type: 'exam' })).toContain('date');
    expect(validateAcademicEvent({ date: '2028-02-29', title: 'x', type: 'exam' })).toEqual([]);
    expect(formatLetterDate('2026-02-30', 'en')).toBe('2026-02-30');
  });
  it('custom pass mark fails marks below it', () => {
    expect(gradeForMarks(45, 50)).toMatchObject({ gradeLetter: 'F', passed: false });
    expect(gradeForMarks(45, 33)).toMatchObject({ gradeLetter: 'C', passed: true });
  });
  it('student rows keep two-word names and Bangla-digit marks', () => {
    expect(parseStudentRows('Rahim Uddin, 85, 72\nKarim, 90, 80')).toEqual([
      { name: 'Rahim Uddin', marks: [85, 72] },
      { name: 'Karim', marks: [90, 80] },
    ]);
    expect(parseStudentRows('রহিম উদ্দিন, ৮৫, ৭২')).toEqual([{ name: 'রহিম উদ্দিন', marks: [85, 72] }]);
    expect(parseMarksList('৮৫, ৭২')).toEqual([85, 72]);
  });
  it('admission inputs accept Bangla digits, reject hex', () => {
    expect(parseGpaInput('৫')).toEqual({ value: 5, invalid: false });
    expect(parseGpaInput('0x5').invalid).toBe(true);
    expect(parseTestScoreInput('৮০')).toEqual({ value: 80, invalid: false });
  });
  it('countdown date-only target is local midnight; Feb 30 throws', () => {
    const now = new Date(2026, 11, 17, 20, 0, 0);
    const r = countdownParts('2026-12-18', now);
    expect([r.days, r.hours]).toEqual([0, 4]);
    expect(() => countdownParts('2026-02-30', now)).toThrow();
    expect(formatHMS(NaN)).toBe('00:00:00');
  });
  it('letter today is the local calendar day', () => {
    expect(todayIso(new Date(2026, 11, 17, 3, 0, 0))).toBe('2026-12-17');
  });
  it('routine merges duplicate subjects and carries minutes', () => {
    const r = buildRoutine(
      [
        { name: 'Math', hoursPerWeek: 3 },
        { name: 'Math', hoursPerWeek: 2 },
      ],
      ['Saturday', 'Sunday'],
      16,
    );
    expect(r.slots.reduce((s, x) => s + x.durationMin, 0)).toBe(300);
    expect(formatRoutineHour(16.999)).toBe('17:00');
  });
});
