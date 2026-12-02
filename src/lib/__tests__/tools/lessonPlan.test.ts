// Lesson Plan Maker — unit tests (2 Dec 2026).
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import { buildLessonPlan, lessonPlanToText } from '../../tools/lessonPlan';

const base = {
  className: 'Class 8',
  subject: 'English',
  topic: 'Past tense',
  durationMinutes: 45,
  objectives: ['Students can use past tense verbs.', 'Students can write five past-tense sentences.'],
};

describe('buildLessonPlan — minutes always sum to the duration', () => {
  it('45-minute standard plan: 6 steps summing to 45', () => {
    // Weights 0.10 / 0.25 / 0.20 / 0.20 / 0.15 / 0.10 of 45
    // = 4.5 / 11.25 / 9 / 9 / 6.75 / 4.5 → floors 4 / 11 / 9 / 9 / 6 / 4 = 43,
    // remainder 2 goes to the largest fractions (.75 assessment, then .5
    // introduction — earlier step wins the tie) → 5 / 11 / 9 / 9 / 7 / 4.
    const plan = buildLessonPlan({ ...base, durationMinutes: 45 });
    expect(plan.steps).toHaveLength(6);
    expect(plan.steps.map((s) => s.minutes)).toEqual([5, 11, 9, 9, 7, 4]);
    expect(plan.totalMinutes).toBe(45);
    expect(plan.steps.map((s) => s.id)).toEqual([
      'introduction', 'presentation', 'guided', 'practice', 'assessment', 'closure',
    ]);
  });

  it('25-minute short plan: 5 steps, practice and assessment merged', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 25 });
    expect(plan.steps).toHaveLength(5);
    expect(plan.steps.map((s) => s.id)).toEqual([
      'introduction', 'presentation', 'guided', 'practice-assessment', 'closure',
    ]);
    expect(plan.totalMinutes).toBe(25);
    expect(plan.steps.reduce((sum, s) => sum + s.minutes, 0)).toBe(25);
  });

  it('90-minute long plan: 8 steps with a break and a review', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 90 });
    expect(plan.steps).toHaveLength(8);
    expect(plan.steps.map((s) => s.id)).toEqual([
      'introduction', 'presentation', 'guided', 'break', 'practice', 'assessment', 'review', 'closure',
    ]);
    expect(plan.totalMinutes).toBe(90);
    expect(plan.steps.reduce((sum, s) => sum + s.minutes, 0)).toBe(90);
  });

  it('keeps class, subject, topic and objectives', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 40 });
    expect(plan.className).toBe('Class 8');
    expect(plan.subject).toBe('English');
    expect(plan.topic).toBe('Past tense');
    expect(plan.objectives).toHaveLength(2);
  });

  it('drops empty objective lines', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 40, objectives: ['  ', 'One goal', ''] });
    expect(plan.objectives).toEqual(['One goal']);
  });
});

describe('buildLessonPlan validation', () => {
  it('rejects durations below 10 or above 240', () => {
    expect(() => buildLessonPlan({ ...base, durationMinutes: 5 })).toThrow(/durationMinutes/);
    expect(() => buildLessonPlan({ ...base, durationMinutes: 300 })).toThrow(/durationMinutes/);
  });

  it('rejects an empty class, subject or topic', () => {
    expect(() => buildLessonPlan({ ...base, className: '  ' })).toThrow(/className/);
    expect(() => buildLessonPlan({ ...base, subject: '' })).toThrow(/subject/);
    expect(() => buildLessonPlan({ ...base, topic: '' })).toThrow(/topic/);
  });
});

describe('lessonPlanToText', () => {
  it('renders the plan as copyable plain text', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 40 });
    const text = lessonPlanToText(plan, 'en');
    expect(text).toContain('Lesson plan: Past tense');
    expect(text).toContain('Class: Class 8');
    expect(text).toContain('Duration: 40 minutes');
    expect(text).toContain('1. Students can use past tense verbs.');
    expect(text).toContain('Total: 40 minutes');
  });

  it('renders a Bangla version', () => {
    const plan = buildLessonPlan({ ...base, durationMinutes: 40 });
    const text = lessonPlanToText(plan, 'bn');
    expect(text).toContain('লেসন প্ল্যান: Past tense');
    expect(text).toContain('সময়: 40 মিনিট');
  });
});
