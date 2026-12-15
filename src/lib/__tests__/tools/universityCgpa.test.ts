import { describe, expect, it } from 'vitest';
import {
  calculateCgpa,
  CGPA_SCALES,
  findUniversity,
  UNIVERSITIES,
  UNIVERSITY_GROUPS,
} from '../../tools/universityCgpa';

describe('university CGPA scales', () => {
  it('UGC scale matches the uniform grading system', () => {
    expect(CGPA_SCALES.ugc.grades).toEqual([
      ['A+', 4.0], ['A', 3.75], ['A-', 3.5], ['B+', 3.25], ['B', 3.0],
      ['B-', 2.75], ['C+', 2.5], ['C', 2.25], ['D', 2.0], ['F', 0.0],
    ]);
  });

  it('verified private-university scales differ where they should', () => {
    const point = (scale: keyof typeof CGPA_SCALES, letter: string) =>
      CGPA_SCALES[scale].grades.find(([l]) => l === letter)?.[1];
    // NSU / IUB North American
    expect(point('north-american', 'A')).toBe(4.0);
    expect(point('north-american', 'A-')).toBe(3.7);
    expect(point('north-american', 'D')).toBe(1.0);
    // BRAC: A+ and A both 4.00, D- exists
    expect(point('brac', 'A+')).toBe(4.0);
    expect(point('brac', 'A')).toBe(4.0);
    expect(point('brac', 'D-')).toBe(0.7);
    // AIUB V3: no minus grades, B+ is 3.50
    expect(point('aiub', 'B+')).toBe(3.5);
    expect(point('aiub', 'A-')).toBeUndefined();
    // UIU thirds
    expect(point('uiu', 'A-')).toBe(3.67);
    expect(point('uiu', 'B+')).toBe(3.33);
    // ULAB: A- 3.80, D 1.50
    expect(point('ulab', 'A-')).toBe(3.8);
    expect(point('ulab', 'D')).toBe(1.5);
  });

  it('every scale starts at 4.00, ends at F 0.00 and never rises', () => {
    for (const scale of Object.values(CGPA_SCALES)) {
      expect(scale.grades[0][1]).toBe(4.0);
      expect(scale.grades[scale.grades.length - 1]).toEqual(['F', 0.0]);
      const points = scale.grades.map(([, p]) => p);
      expect([...points].sort((a, b) => b - a)).toEqual(points);
      // 'A' must exist in every scale (the tool's default grade)
      expect(scale.grades.some(([l]) => l === 'A')).toBe(true);
    }
  });

  it('covers NU, public and private universities with unique ids', () => {
    const ids = UNIVERSITIES.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(findUniversity('nu')?.scale).toBe('ugc');
    expect(findUniversity('du')?.scale).toBe('ugc');
    expect(findUniversity('buet')?.scale).toBe('ugc');
    expect(findUniversity('nsu')?.scale).toBe('north-american');
    expect(findUniversity('bracu')?.scale).toBe('brac');
    expect(findUniversity('aiub')?.scale).toBe('aiub');
    expect(findUniversity('uiu')?.scale).toBe('uiu');
    expect(findUniversity('ulab')?.scale).toBe('ulab');
    expect(findUniversity('ewu')?.scale).toBe('ugc');
    expect(findUniversity('diu')?.scale).toBe('ugc');
    // "Other" entries cover every university not named individually.
    expect(findUniversity('other-public')).toBeDefined();
    expect(findUniversity('other-private-ugc')).toBeDefined();
    expect(findUniversity('other-private-na')).toBeDefined();
    expect(UNIVERSITY_GROUPS.map((g) => g.id)).toEqual([
      'national', 'public', 'private', 'other',
    ]);
    expect(UNIVERSITIES.length).toBeGreaterThanOrEqual(40);
  });

  it('calculateCgpa is credit-weighted and validates input', () => {
    expect(
      calculateCgpa([
        { gradePoint: 3.75, credit: 3 },
        { gradePoint: 4.0, credit: 3 },
        { gradePoint: 3.5, credit: 2 },
      ]),
    ).toEqual({ cgpa: 3.78, totalCredits: 8 });
    expect(() => calculateCgpa([])).toThrow();
    expect(() => calculateCgpa([{ gradePoint: 4.5, credit: 3 }])).toThrow();
    expect(() => calculateCgpa([{ gradePoint: 4.0, credit: 0 }])).toThrow();
  });
});
