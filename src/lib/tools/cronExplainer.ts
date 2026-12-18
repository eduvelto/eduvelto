// Eduvelto — Cron Expression Explainer logic (2 Dec 2026).
//
// Pure cron parsing for the standard 5-field form
// (minute hour day-of-month month day-of-week), an optional 6th seconds
// field, and the @hourly / @daily / @weekly / @monthly / @yearly
// shortcuts. Supports * , ranges, lists, steps (*/15) and month /
// weekday names (JAN–DEC, SUN–SAT; 7 = Sunday, like 0). Next runs are
// found by minute-stepping, at most ~366 days ahead. Pure logic: no
// React, no network, no storage.
//
// Verified cron facts baked in here:
// - Minute 0–59, hour 0–23, day-of-month 1–31, month 1–12,
//   day-of-week 0–7 (both 0 and 7 mean Sunday).
// - When day-of-month AND day-of-week are both restricted, a run
//   happens when EITHER matches (standard cron OR rule).

import { normalizeBanglaDigits } from './banglaDigits';

export type CronFieldKind = 'seconds' | 'minute' | 'hour' | 'dayOfMonth' | 'month' | 'dayOfWeek';

export interface CronFieldError {
  field: string;
  /** Machine-readable code; the page maps it to BN/EN text. */
  code: 'empty' | 'wrong-field-count' | 'unknown-shortcut' | 'empty-field' | 'out-of-range' | 'invalid-number' | 'invalid-step' | 'bad-range' | 'unknown-name' | 'bad-token';
  detail?: string;
}

export interface CronFieldExplanation {
  field: CronFieldKind;
  /** The field as written. */
  value: string;
  bn: string;
  en: string;
}

export interface ParsedCronField {
  raw: string;
  /** Matching values (7 is normalised to 0 for day-of-week). */
  values: Set<number>;
  isWildcard: boolean;
  /** True when the raw field was a step (star-slash-n or a-b/n). */
  isStep: boolean;
  step: number | null;
}

export interface ParsedCron {
  expression: string;
  shortcut: string | null;
  hasSeconds: boolean;
  seconds: ParsedCronField | null;
  minute: ParsedCronField;
  hour: ParsedCronField;
  dayOfMonth: ParsedCronField;
  month: ParsedCronField;
  dayOfWeek: ParsedCronField;
  errors: CronFieldError[];
  explanations: CronFieldExplanation[];
}

export const CRON_SHORTCUTS: Record<string, string> = {
  '@hourly': '0 * * * *',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@weekly': '0 0 * * 0',
  '@monthly': '0 0 1 * *',
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
};

const FIELD_RANGES: Record<CronFieldKind, { min: number; max: number }> = {
  seconds: { min: 0, max: 59 },
  minute: { min: 0, max: 59 },
  hour: { min: 0, max: 23 },
  dayOfMonth: { min: 1, max: 31 },
  month: { min: 1, max: 12 },
  dayOfWeek: { min: 0, max: 7 },
};

const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const DOW_NAMES: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

const MONTH_NAMES_EN = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_NAMES_BN = ['', 'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const DOW_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DOW_NAMES_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

const FIELD_UNITS: Record<CronFieldKind, { en: string; bn: string }> = {
  seconds: { en: 'second', bn: 'সেকেন্ড' },
  minute: { en: 'minute', bn: 'মিনিট' },
  hour: { en: 'hour', bn: 'ঘণ্টা' },
  dayOfMonth: { en: 'day of the month', bn: 'মাসের তারিখ' },
  month: { en: 'month', bn: 'মাস' },
  dayOfWeek: { en: 'day of the week', bn: 'সপ্তাহের দিন' },
};

function fullSet(min: number, max: number): Set<number> {
  const set = new Set<number>();
  for (let v = min; v <= max; v++) set.add(v);
  return set;
}

function parseNumberToken(token: string, kind: CronFieldKind): { value: number | null; code?: CronFieldError['code'] } {
  const { min, max } = FIELD_RANGES[kind];
  const lower = token.toLowerCase();
  const names = kind === 'month' ? MONTH_NAMES : kind === 'dayOfWeek' ? DOW_NAMES : null;
  // Own-property only: 'constructor' in MONTH_NAMES is true via the
  // prototype chain and used to resolve to a function as the value.
  if (names && Object.prototype.hasOwnProperty.call(names, lower)) return { value: names[lower] };
  if (!/^\d+$/.test(token)) {
    // A bare word that is not a known name.
    if (/^[a-z]+$/.test(lower)) return { value: null, code: 'unknown-name' };
    return { value: null, code: 'invalid-number' };
  }
  const value = Number(token);
  if (value < min || value > max) return { value: null, code: 'out-of-range' };
  return { value };
}

/** Parses one cron field. Never throws; problems land in `errors`. */
function parseField(
  raw: string,
  kind: CronFieldKind,
  errors: CronFieldError[],
): ParsedCronField {
  const { min, max } = FIELD_RANGES[kind];
  const empty: ParsedCronField = { raw, values: new Set(), isWildcard: false, isStep: false, step: null };
  if (raw.trim() === '') {
    errors.push({ field: kind, code: 'empty-field' });
    return empty;
  }
  const values = new Set<number>();
  let isWildcard = false;
  let isStep = false;
  let step: number | null = null;
  const tokens = raw.split(',');
  for (const token of tokens) {
    if (token === '') {
      errors.push({ field: kind, code: 'bad-token', detail: raw });
      continue;
    }
    let base = token;
    let stepValue: number | null = null;
    const slash = token.indexOf('/');
    if (slash >= 0) {
      base = token.slice(0, slash);
      const stepText = token.slice(slash + 1);
      if (!/^\d+$/.test(stepText) || Number(stepText) < 1) {
        errors.push({ field: kind, code: 'invalid-step', detail: token });
        continue;
      }
      stepValue = Number(stepText);
      isStep = true;
      step = stepValue;
    }
    let rangeMin = min;
    let rangeMax = max;
    if (base === '*') {
      isWildcard = tokens.length === 1 && stepValue === null ? true : isWildcard;
      // '*' with a step keeps the full range; '*' alone is the wildcard.
      if (tokens.length === 1 && stepValue === null) isWildcard = true;
    } else if (base.includes('-')) {
      const rangeParts = base.split('-');
      if (rangeParts.length !== 2) {
        errors.push({ field: kind, code: 'bad-range', detail: token });
        continue;
      }
      const [a, b] = rangeParts;
      const pa = parseNumberToken(a, kind);
      const pb = parseNumberToken(b, kind);
      if (pa.value === null) { errors.push({ field: kind, code: pa.code ?? 'invalid-number', detail: token }); continue; }
      if (pb.value === null) { errors.push({ field: kind, code: pb.code ?? 'invalid-number', detail: token }); continue; }
      if (pa.value > pb.value) { errors.push({ field: kind, code: 'bad-range', detail: token }); continue; }
      rangeMin = pa.value;
      rangeMax = pb.value;
    } else {
      const p = parseNumberToken(base, kind);
      if (p.value === null) { errors.push({ field: kind, code: p.code ?? 'invalid-number', detail: token }); continue; }
      rangeMin = p.value;
      // "5/15" means 5, 20, 35, 50 — a stepped single value runs
      // from that value to the field maximum (standard cron).
      rangeMax = stepValue !== null ? max : p.value;
    }
    const stepN = stepValue ?? 1;
    for (let v = rangeMin; v <= rangeMax; v += stepN) values.add(v);
  }
  // Day-of-week: 7 means Sunday, same as 0.
  if (kind === 'dayOfWeek' && values.has(7)) {
    values.delete(7);
    values.add(0);
  }
  if (isWildcard) return { raw, values: fullSet(min, max), isWildcard: true, isStep: false, step: null };
  return { raw, values, isWildcard: false, isStep, step };
}

/** Renders a value set as "Monday to Friday", "1, 15 and 30", etc. */
function valueListText(kind: CronFieldKind, values: Set<number>, lang: 'bn' | 'en'): string {
  const sorted = [...values].sort((a, b) => a - b);
  const nameOf = (v: number): string => {
    if (kind === 'month') return lang === 'bn' ? MONTH_NAMES_BN[v] : MONTH_NAMES_EN[v];
    if (kind === 'dayOfWeek') return lang === 'bn' ? DOW_NAMES_BN[v] : DOW_NAMES_EN[v];
    return String(v);
  };
  if (sorted.length === 0) return '';
  // Contiguous range → "X to Y" (BN: "X থেকে Y").
  const contiguous = sorted.length > 1 && sorted[sorted.length - 1] - sorted[0] === sorted.length - 1;
  if (contiguous) {
    return lang === 'bn'
      ? `${nameOf(sorted[0])} থেকে ${nameOf(sorted[sorted.length - 1])}`
      : `${nameOf(sorted[0])} to ${nameOf(sorted[sorted.length - 1])}`;
  }
  const names = sorted.map(nameOf);
  if (names.length === 1) return names[0];
  if (names.length === 2) return lang === 'bn' ? `${names[0]} ও ${names[1]}` : `${names[0]} and ${names[1]}`;
  const last = names[names.length - 1];
  return lang === 'bn'
    ? `${names.slice(0, -1).join(', ')} ও ${last}`
    : `${names.slice(0, -1).join(', ')} and ${last}`;
}

function explainField(kind: CronFieldKind, field: ParsedCronField): { bn: string; en: string } {
  const unit = FIELD_UNITS[kind];
  if (field.isWildcard) {
    const every: Record<CronFieldKind, { bn: string; en: string }> = {
      seconds: { bn: 'প্রতি সেকেন্ডে', en: 'Every second' },
      minute: { bn: 'প্রতি মিনিটে', en: 'Every minute' },
      hour: { bn: 'প্রতি ঘণ্টায়', en: 'Every hour' },
      dayOfMonth: { bn: 'মাসের প্রতিদিন', en: 'Every day of the month' },
      month: { bn: 'প্রতি মাসে', en: 'Every month' },
      dayOfWeek: { bn: 'সপ্তাহের প্রতিদিন', en: 'Every day of the week' },
    };
    return every[kind];
  }
  if (field.isStep && field.step !== null && !field.raw.includes(',')) {
    const base = field.raw.split('/')[0];
    // A step wider than the field (*/100 in minutes) matches one
    // value only — listing it is honest, "every 100 minutes" is not.
    if (field.values.size <= 1) {
      const only = valueListText(kind, field.values, 'en');
      const onlyBn = valueListText(kind, field.values, 'bn');
      return { bn: `${unit.bn} ${onlyBn}`, en: `${unit.en} ${only}` };
    }
    const stepText = String(field.step);
    if (base === '*') {
      return {
        bn: `প্রতি ${stepText} ${unit.bn} পর পর`,
        en: `Every ${stepText} ${unit.en}s`,
      };
    }
    return {
      bn: `${base} থেকে শুরু করে প্রতি ${stepText} ${unit.bn} পর পর`,
      en: `Every ${stepText} ${unit.en}s starting from ${base}`,
    };
  }
  const enList = valueListText(kind, field.values, 'en');
  const bnList = valueListText(kind, field.values, 'bn');
  const perKind: Record<CronFieldKind, { bn: string; en: string }> = {
    seconds: { bn: `সেকেন্ড ${bnList}`, en: `Second ${enList}` },
    minute: { bn: `মিনিট ${bnList} — প্রতি ঘণ্টায়`, en: `Minute ${enList} of every hour` },
    hour: { bn: `ঘণ্টা ${bnList}`, en: `Hour ${enList}` },
    dayOfMonth: { bn: `মাসের ${bnList} তারিখ`, en: `Day ${enList} of the month` },
    month: { bn: `মাস ${bnList}`, en: `Month ${enList}` },
    dayOfWeek: { bn: `সপ্তাহের ${bnList} দিন`, en: `Day of the week: ${enList}` },
  };
  return perKind[kind];
}

export function parseCron(expression: string): ParsedCron {
  // Bangla digits (৩০ ৯ * * *) mean the same as 30 9 * * *.
  const trimmed = typeof expression === 'string'
    ? normalizeBanglaDigits(expression).trim()
    : '';
  const errors: CronFieldError[] = [];
  const emptyField = (_kind: CronFieldKind): ParsedCronField => ({ raw: '', values: new Set(), isWildcard: false, isStep: false, step: null });
  if (trimmed === '') {
    errors.push({ field: 'expression', code: 'empty' });
    return {
      expression: trimmed, shortcut: null, hasSeconds: false, seconds: null,
      minute: emptyField('minute'), hour: emptyField('hour'), dayOfMonth: emptyField('dayOfMonth'),
      month: emptyField('month'), dayOfWeek: emptyField('dayOfWeek'), errors, explanations: [],
    };
  }
  let shortcut: string | null = null;
  let body = trimmed;
  if (trimmed.startsWith('@')) {
    const key = trimmed.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(CRON_SHORTCUTS, key)) {
      shortcut = key;
      body = CRON_SHORTCUTS[key];
    } else {
      errors.push({ field: 'expression', code: 'unknown-shortcut', detail: trimmed });
      return {
        expression: trimmed, shortcut: null, hasSeconds: false, seconds: null,
        minute: emptyField('minute'), hour: emptyField('hour'), dayOfMonth: emptyField('dayOfMonth'),
        month: emptyField('month'), dayOfWeek: emptyField('dayOfWeek'), errors, explanations: [],
      };
    }
  }
  const parts = body.split(/\s+/).filter((p) => p !== '');
  if (parts.length !== 5 && parts.length !== 6) {
    errors.push({ field: 'expression', code: 'wrong-field-count', detail: String(parts.length) });
    return {
      expression: trimmed, shortcut, hasSeconds: false, seconds: null,
      minute: emptyField('minute'), hour: emptyField('hour'), dayOfMonth: emptyField('dayOfMonth'),
      month: emptyField('month'), dayOfWeek: emptyField('dayOfWeek'), errors, explanations: [],
    };
  }
  const hasSeconds = parts.length === 6;
  const fields = hasSeconds ? parts.slice(1) : parts;
  const seconds = hasSeconds ? parseField(parts[0], 'seconds', errors) : null;
  const minute = parseField(fields[0], 'minute', errors);
  const hour = parseField(fields[1], 'hour', errors);
  const dayOfMonth = parseField(fields[2], 'dayOfMonth', errors);
  const month = parseField(fields[3], 'month', errors);
  const dayOfWeek = parseField(fields[4], 'dayOfWeek', errors);
  const explanations: CronFieldExplanation[] = [];
  const pushExplanation = (kind: CronFieldKind, field: ParsedCronField | null) => {
    if (!field) return;
    const text = explainField(kind, field);
    explanations.push({ field: kind, value: field.raw, bn: text.bn, en: text.en });
  };
  if (seconds) pushExplanation('seconds', seconds);
  pushExplanation('minute', minute);
  pushExplanation('hour', hour);
  pushExplanation('dayOfMonth', dayOfMonth);
  pushExplanation('month', month);
  pushExplanation('dayOfWeek', dayOfWeek);
  return {
    expression: trimmed, shortcut, hasSeconds, seconds,
    minute, hour, dayOfMonth, month, dayOfWeek, errors, explanations,
  };
}

/** Plain-language description of when the schedule runs. Null when invalid. */
export function describeSchedule(parsed: ParsedCron): { bn: string; en: string } | null {
  if (parsed.errors.length > 0) return null;
  const { minute, hour, dayOfMonth, month, dayOfWeek } = parsed;
  const pad = (n: number): string => String(n).padStart(2, '0');

  // --- time part ---
  let timeEn: string;
  let timeBn: string;
  const minuteSingle = minute.values.size === 1 ? [...minute.values][0] : null;
  const hourSingle = hour.values.size === 1 ? [...hour.values][0] : null;
  if (minute.isWildcard && hour.isWildcard) {
    timeEn = 'Every minute';
    timeBn = 'প্রতি মিনিটে';
  } else if (minute.isStep && minute.step !== null && minute.raw.startsWith('*/') && hour.isWildcard) {
    timeEn = `Every ${minute.step} minutes`;
    timeBn = `প্রতি ${minute.step} মিনিটে`;
  } else if (minuteSingle !== null && hourSingle !== null) {
    if (hourSingle === 0 && minuteSingle === 0) {
      timeEn = 'At midnight (00:00)';
      timeBn = 'মধ্যরাতে (00:00)';
    } else {
      const h12 = hourSingle % 12 === 0 ? 12 : hourSingle % 12;
      const part = hourSingle < 5 || hourSingle >= 19 ? 'রাত' : hourSingle < 12 ? 'সকাল' : hourSingle < 16 ? 'দুপুর' : 'বিকেল';
      timeEn = `At ${pad(hourSingle)}:${pad(minuteSingle)}`;
      timeBn = `${part} ${h12}:${pad(minuteSingle)}-এ`;
    }
  } else if (minuteSingle !== null && hour.isStep && hour.step !== null) {
    timeEn = `At minute ${minuteSingle} of every ${hour.step} hours`;
    timeBn = `প্রতি ${hour.step} ঘণ্টা পর পর ${minuteSingle} মিনিটে`;
  } else if (minute.isStep && minute.step !== null && hourSingle !== null) {
    timeEn = `Every ${minute.step} minutes during hour ${pad(hourSingle)}`;
    timeBn = `${pad(hourSingle)}টার ঘণ্টায় প্রতি ${minute.step} মিনিটে`;
  } else if (minuteSingle !== null) {
    // Restricted hour list must be named in BOTH languages — the old
    // text said "of every hour" even for e.g. 30 9,17 * * *.
    timeEn = hour.isWildcard
      ? `At minute ${minuteSingle} of every hour`
      : `At minute ${minuteSingle} past hour ${valueListText('hour', hour.values, 'en')}`;
    timeBn = hour.isWildcard
      ? `প্রতি ঘণ্টার ${minuteSingle} মিনিটে`
      : `${valueListText('hour', hour.values, 'bn')}টার ঘণ্টায় ${minuteSingle} মিনিটে`;
  } else {
    timeEn = hour.isWildcard
      ? `At minutes ${valueListText('minute', minute.values, 'en')} of every hour`
      : `At minutes ${valueListText('minute', minute.values, 'en')} past hour ${valueListText('hour', hour.values, 'en')}`;
    timeBn = hour.isWildcard
      ? `প্রতি ঘণ্টার ${valueListText('minute', minute.values, 'bn')} মিনিটে`
      : `${valueListText('hour', hour.values, 'bn')}টার ঘণ্টায় ${valueListText('minute', minute.values, 'bn')} মিনিটে`;
  }
  // A seconds field changes the actual run time — say so instead of
  // silently describing the schedule as if it ran at :00 seconds.
  if (parsed.hasSeconds && parsed.seconds && !parsed.seconds.isWildcard) {
    const secEn = valueListText('seconds', parsed.seconds.values, 'en');
    const secBn = valueListText('seconds', parsed.seconds.values, 'bn');
    timeEn = `${timeEn}, at second ${secEn}`;
    timeBn = `${timeBn}, ${secBn} সেকেন্ডে`;
  }

  // --- date part ---
  const dateEnParts: string[] = [];
  const dateBnParts: string[] = [];
  if (!month.isWildcard) {
    dateEnParts.push(`in ${valueListText('month', month.values, 'en')}`);
    dateBnParts.push(`${valueListText('month', month.values, 'bn')} মাসে`);
  }
  const domWild = dayOfMonth.isWildcard;
  const dowWild = dayOfWeek.isWildcard;
  if (domWild && dowWild) {
    dateEnParts.push('every day');
    dateBnParts.push('প্রতিদিন');
  } else if (!domWild && !dowWild) {
    // Standard cron: day-of-month OR day-of-week.
    dateEnParts.push(`on day ${valueListText('dayOfMonth', dayOfMonth.values, 'en')} of the month or on ${valueListText('dayOfWeek', dayOfWeek.values, 'en')}`);
    dateBnParts.push(`মাসের ${valueListText('dayOfMonth', dayOfMonth.values, 'bn')} তারিখে অথবা ${valueListText('dayOfWeek', dayOfWeek.values, 'bn')}`);
  } else if (!domWild) {
    dateEnParts.push(`on day ${valueListText('dayOfMonth', dayOfMonth.values, 'en')} of the month`);
    dateBnParts.push(`মাসের ${valueListText('dayOfMonth', dayOfMonth.values, 'bn')} তারিখে`);
  } else {
    const dowEn = valueListText('dayOfWeek', dayOfWeek.values, 'en');
    const dowBn = valueListText('dayOfWeek', dayOfWeek.values, 'bn');
    if (dayOfWeek.values.size === 1) {
      dateEnParts.push(`on ${dowEn}s`);
      dateBnParts.push(`প্রতি ${dowBn}`);
    } else {
      dateEnParts.push(dowEn);
      dateBnParts.push(dowBn);
    }
  }
  return {
    en: `${timeEn}, ${dateEnParts.join(', ')}`,
    bn: `${dateBnParts.join(', ')}, ${timeBn}`,
  };
}

function matchesAt(parsed: ParsedCron, date: Date): boolean {
  if (!parsed.minute.values.has(date.getMinutes())) return false;
  if (!parsed.hour.values.has(date.getHours())) return false;
  if (!parsed.month.values.has(date.getMonth() + 1)) return false;
  const domMatch = parsed.dayOfMonth.values.has(date.getDate());
  const dowMatch = parsed.dayOfWeek.values.has(date.getDay());
  if (parsed.dayOfMonth.isWildcard && parsed.dayOfWeek.isWildcard) return true;
  if (parsed.dayOfMonth.isWildcard) return dowMatch;
  if (parsed.dayOfWeek.isWildcard) return domMatch;
  return domMatch || dowMatch;
}

/**
 * The next `count` run times after `from` (exclusive), by stepping one
 * minute at a time, searching at most ~366 days ahead. Returns fewer
 * than `count` entries only when no run exists in that window (for
 * example 30 February, which never occurs). A seconds field is
 * honoured: each listed second inside a matching minute is a run.
 */
export function nextRuns(parsed: ParsedCron, from: Date, count = 3): Date[] {
  if (parsed.errors.length > 0) return [];
  if (!(from instanceof Date) || !Number.isFinite(from.getTime())) return [];
  if (!Number.isInteger(count) || count < 1) return [];
  const wanted = Math.min(count, 10);
  const runs: Date[] = [];
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  const maxSteps = 366 * 24 * 60;
  // Seconds field: within each matching minute, every listed second
  // strictly after `from` is a run (30 * * * * * runs at :30, it is
  // not "no runs"). Without one, runs land on second 0.
  const secondValues = parsed.hasSeconds && parsed.seconds
    ? [...parsed.seconds.values].sort((a, b) => a - b)
    : [0];
  for (let step = 0; step < maxSteps && runs.length < wanted; step++) {
    if (matchesAt(parsed, cursor)) {
      for (const sec of secondValues) {
        const run = new Date(cursor.getTime() + sec * 1000);
        if (run.getTime() > from.getTime()) {
          runs.push(run);
          if (runs.length >= wanted) break;
        }
      }
    }
    cursor.setTime(cursor.getTime() + 60000);
  }
  return runs;
}
