// Eduvelto — "Where Does Your Time Go?" daily time-use calculator
// (slug: time-use-calculator). Pure calculation, no storage: the
// visitor enters how a normal day is spent and sees what is left,
// plus what the phone/social-media hours add up to over a year and
// over the years they have had a smartphone. A year is 365 days.

export interface TimeUseInput {
  ageYears: number;
  smartphoneYears: number;
  sleepMinutes: number;
  prayerMinutes: number;
  studyWorkMinutes: number;
  exerciseMinutes: number;
  familyMinutes: number;
  phoneMinutes: number;
}

export interface TimeUseSegment {
  key: 'sleep' | 'prayer' | 'studyWork' | 'exercise' | 'family' | 'phone' | 'remaining';
  minutes: number;
  percent: number;
}

export interface TimeUseResult {
  accountedMinutes: number;
  remainingMinutes: number;
  segments: TimeUseSegment[];
  phoneHoursPerYear: number;
  phoneDaysPerYear: number;
  phoneHoursSoFar: number;
  phoneYearsSoFar: number;
  sleepDaysPerYear: number;
  studyWorkDaysPerYear: number;
  remainingDaysPerYear: number;
  /** Days saved in a year by cutting phone time by 1 hour a day. */
  savedDaysPerYearCuttingOneHour: number;
}

const DAY_MINUTES = 24 * 60;
const DAYS_PER_YEAR = 365;

function check(name: string, value: number, max: number): void {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new Error(`${name} out of range`);
  }
}

export function calculateTimeUse(input: TimeUseInput): TimeUseResult {
  check('ageYears', input.ageYears, 120);
  check('smartphoneYears', input.smartphoneYears, 120);
  if (input.ageYears < 1) throw new Error('ageYears out of range');
  if (input.smartphoneYears > input.ageYears) {
    throw new Error('smartphoneYears exceeds ageYears');
  }
  check('sleepMinutes', input.sleepMinutes, DAY_MINUTES);
  check('prayerMinutes', input.prayerMinutes, DAY_MINUTES);
  check('studyWorkMinutes', input.studyWorkMinutes, DAY_MINUTES);
  check('exerciseMinutes', input.exerciseMinutes, DAY_MINUTES);
  check('familyMinutes', input.familyMinutes, DAY_MINUTES);
  check('phoneMinutes', input.phoneMinutes, DAY_MINUTES);

  const accounted =
    input.sleepMinutes +
    input.prayerMinutes +
    input.studyWorkMinutes +
    input.exerciseMinutes +
    input.familyMinutes +
    input.phoneMinutes;
  if (accounted > DAY_MINUTES) throw new Error('day overfilled');

  const remaining = DAY_MINUTES - accounted;
  const seg = (key: TimeUseSegment['key'], minutes: number): TimeUseSegment => ({
    key,
    minutes,
    percent: (minutes / DAY_MINUTES) * 100,
  });

  const phoneHoursPerYear = (input.phoneMinutes / 60) * DAYS_PER_YEAR;
  const phoneHoursSoFar = phoneHoursPerYear * input.smartphoneYears;
  const daysPerYear = (minutes: number): number =>
    (minutes / 60) * DAYS_PER_YEAR / 24;

  return {
    accountedMinutes: accounted,
    remainingMinutes: remaining,
    segments: [
      seg('sleep', input.sleepMinutes),
      seg('prayer', input.prayerMinutes),
      seg('studyWork', input.studyWorkMinutes),
      seg('exercise', input.exerciseMinutes),
      seg('family', input.familyMinutes),
      seg('phone', input.phoneMinutes),
      seg('remaining', remaining),
    ],
    phoneHoursPerYear,
    phoneDaysPerYear: phoneHoursPerYear / 24,
    phoneHoursSoFar,
    phoneYearsSoFar: phoneHoursSoFar / (24 * DAYS_PER_YEAR),
    sleepDaysPerYear: daysPerYear(input.sleepMinutes),
    studyWorkDaysPerYear: daysPerYear(input.studyWorkMinutes),
    remainingDaysPerYear: daysPerYear(remaining),
    savedDaysPerYearCuttingOneHour:
      Math.min(60, input.phoneMinutes) / 60 * DAYS_PER_YEAR / 24,
  };
}
