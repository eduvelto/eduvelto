// Cron Expression Explainer — unit tests (2 Dec 2026).
// 2 Dec 2026 is a Wednesday and 7 Dec 2026 is a Monday; the dates
// below are chosen on that basis. Every expected value is hand-computed.
import { describe, it, expect } from 'vitest';
import { describeSchedule, nextRuns, parseCron } from '../../tools/cronExplainer';

describe('parseCron — weekdays 09:30', () => {
  it('"30 9 * * MON-FRI" parses clean and describes weekdays at 09:30', () => {
    const parsed = parseCron('30 9 * * MON-FRI');
    expect(parsed.errors).toEqual([]);
    expect(parsed.hasSeconds).toBe(false);
    expect([...parsed.minute.values]).toEqual([30]);
    expect([...parsed.hour.values]).toEqual([9]);
    expect([...parsed.dayOfWeek.values]).toEqual([1, 2, 3, 4, 5]);
    const desc = describeSchedule(parsed);
    expect(desc).not.toBeNull();
    expect(desc?.en).toBe('At 09:30, Monday to Friday');
    expect(desc?.bn).toContain('সোমবার থেকে শুক্রবার');
    expect(desc?.bn).toContain('9:30');
  });

  it('next run after Monday 2026-12-07 08:00 is the same day 09:30', () => {
    const parsed = parseCron('30 9 * * MON-FRI');
    const runs = nextRuns(parsed, new Date(2026, 11, 7, 8, 0), 3);
    expect(runs).toHaveLength(3);
    // Mon 7 Dec 09:30, Tue 8 Dec 09:30, Wed 9 Dec 09:30.
    expect(runs[0]).toEqual(new Date(2026, 11, 7, 9, 30));
    expect(runs[1]).toEqual(new Date(2026, 11, 8, 9, 30));
    expect(runs[2]).toEqual(new Date(2026, 11, 9, 9, 30));
  });

  it('after 09:30 on Friday the next run is Monday', () => {
    const parsed = parseCron('30 9 * * MON-FRI');
    const runs = nextRuns(parsed, new Date(2026, 11, 11, 10, 0), 1);
    // Friday 11 Dec 10:00 has passed; next is Monday 14 Dec 09:30.
    expect(runs).toEqual([new Date(2026, 11, 14, 9, 30)]);
  });
});

describe('parseCron — every 15 minutes', () => {
  it('"*/15 * * * *" means every 15 minutes', () => {
    const parsed = parseCron('*/15 * * * *');
    expect(parsed.errors).toEqual([]);
    const desc = describeSchedule(parsed);
    expect(desc?.en).toBe('Every 15 minutes, every day');
    expect(desc?.bn).toContain('প্রতি 15 মিনিটে');
  });

  it('next runs after 08:02 are 08:15, 08:30, 08:45', () => {
    const parsed = parseCron('*/15 * * * *');
    const runs = nextRuns(parsed, new Date(2026, 11, 2, 8, 2), 3);
    expect(runs).toEqual([
      new Date(2026, 11, 2, 8, 15),
      new Date(2026, 11, 2, 8, 30),
      new Date(2026, 11, 2, 8, 45),
    ]);
  });
});

describe('parseCron — shortcuts', () => {
  it('@daily is midnight every day', () => {
    const parsed = parseCron('@daily');
    expect(parsed.errors).toEqual([]);
    expect(parsed.shortcut).toBe('@daily');
    expect([...parsed.minute.values]).toEqual([0]);
    expect([...parsed.hour.values]).toEqual([0]);
    const desc = describeSchedule(parsed);
    expect(desc?.en).toBe('At midnight (00:00), every day');
    // From Wed 2 Dec 10:00 the next run is Thu 3 Dec 00:00.
    const runs = nextRuns(parsed, new Date(2026, 11, 2, 10, 0), 1);
    expect(runs).toEqual([new Date(2026, 11, 3, 0, 0)]);
  });

  it('@weekly, @monthly, @yearly and @hourly expand correctly', () => {
    expect(parseCron('@weekly').errors).toEqual([]);
    expect([...parseCron('@weekly').dayOfWeek.values]).toEqual([0]);
    expect(parseCron('@monthly').errors).toEqual([]);
    expect([...parseCron('@monthly').dayOfMonth.values]).toEqual([1]);
    expect(parseCron('@yearly').errors).toEqual([]);
    expect([...parseCron('@yearly').month.values]).toEqual([1]);
    expect(parseCron('@hourly').errors).toEqual([]);
    expect([...parseCron('@hourly').minute.values]).toEqual([0]);
  });
});

describe('parseCron — validation', () => {
  it('invalid minute 61 errors', () => {
    const parsed = parseCron('61 * * * *');
    expect(parsed.errors.length).toBeGreaterThan(0);
    expect(parsed.errors[0].field).toBe('minute');
    expect(parsed.errors[0].code).toBe('out-of-range');
    expect(describeSchedule(parsed)).toBeNull();
    expect(nextRuns(parsed, new Date(2026, 11, 2, 8, 0), 3)).toEqual([]);
  });

  it('invalid hour 25, day 32 and month 13 error on their own fields', () => {
    expect(parseCron('* 25 * * *').errors[0].field).toBe('hour');
    expect(parseCron('* * 32 * *').errors[0].field).toBe('dayOfMonth');
    expect(parseCron('* * * 13 *').errors[0].field).toBe('month');
  });

  it('an unknown month name errors', () => {
    const parsed = parseCron('* * * FOO *');
    expect(parsed.errors.length).toBeGreaterThan(0);
    expect(parsed.errors[0].code).toBe('unknown-name');
  });

  it('a reversed range errors', () => {
    expect(parseCron('20-10 * * * *').errors[0].code).toBe('bad-range');
  });

  it('a zero step errors', () => {
    expect(parseCron('*/0 * * * *').errors[0].code).toBe('invalid-step');
  });

  it('four fields and an unknown shortcut error', () => {
    expect(parseCron('* * * *').errors[0].code).toBe('wrong-field-count');
    expect(parseCron('@reboot').errors[0].code).toBe('unknown-shortcut');
  });

  it('an empty expression errors', () => {
    expect(parseCron('   ').errors[0].code).toBe('empty');
  });
});

describe('parseCron — names, lists, ranges and 7 = Sunday', () => {
  it('JAN and SUN names resolve to numbers', () => {
    const parsed = parseCron('0 0 1 JAN SUN');
    expect(parsed.errors).toEqual([]);
    expect([...parsed.month.values]).toEqual([1]);
    expect([...parsed.dayOfWeek.values]).toEqual([0]);
  });

  it('day-of-week 7 is normalised to Sunday (0)', () => {
    const parsed = parseCron('0 0 * * 7');
    expect(parsed.errors).toEqual([]);
    expect([...parsed.dayOfWeek.values]).toEqual([0]);
  });

  it('lists and ranges combine', () => {
    const parsed = parseCron('0,30 9-11 * * *');
    expect(parsed.errors).toEqual([]);
    expect([...parsed.minute.values]).toEqual([0, 30]);
    expect([...parsed.hour.values]).toEqual([9, 10, 11]);
  });

  it('a 6-field expression with a seconds field parses', () => {
    const parsed = parseCron('0 30 9 * * MON-FRI');
    expect(parsed.errors).toEqual([]);
    expect(parsed.hasSeconds).toBe(true);
    expect([...parsed.minute.values]).toEqual([30]);
  });

  it('per-field explanations cover all five fields', () => {
    const parsed = parseCron('30 9 * * MON-FRI');
    expect(parsed.explanations).toHaveLength(5);
    expect(parsed.explanations[0].field).toBe('minute');
    expect(parsed.explanations[0].en).toContain('30');
    expect(parsed.explanations[4].en).toContain('Monday to Friday');
  });
});
