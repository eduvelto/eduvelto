// Eduvelto — CGPA Calculator for all universities (owner order
// 15 Dec 2026: not only NU — every university).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// The university selector picks the grading scale that university
// publishes (src/lib/tools/universityCgpa.ts): UGC uniform scale for
// National University, public universities and many private ones, and
// the verified own scales of NSU/IUB, BRAC, AIUB, UIU and ULAB.
// National University keeps its department + year selectors and the
// English Honours book-name presets.

import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  calculateCgpa,
  CGPA_SCALES,
  findUniversity,
  UNIVERSITY_GROUPS,
} from '../../lib/tools/universityCgpa';
import {
  NU_ENGLISH_ALL_YEARS,
  NU_ENGLISH_YEARS,
  type NuEnglishCourse,
} from '../../lib/tools/nuEnglishCourses';
import {
  NU_DEPARTMENT_GROUPS,
  findNuDepartment,
} from '../../lib/tools/nuDepartments';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 12,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

const formulaStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const buttonStyle: CSSProperties = {
  minHeight: 44,
  padding: '10px 16px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
};

interface CourseRow {
  id: number;
  name: string;
  grade: string;
  credit: string;
}

type YearChoice = 'manual' | '1' | '2' | '3' | '4' | 'all';

const GENERAL_ROWS: Omit<CourseRow, 'id'>[] = [
  { name: '', grade: 'A', credit: '3' },
  { name: '', grade: 'A', credit: '3' },
  { name: '', grade: 'A', credit: '3' },
];

// Starting row counts for departments without a book-name preset.
// These are only a starting point — the student adds or removes rows
// to match their own course list; nothing here claims to be that
// department's official course count.
const STARTING_ROWS: Record<Exclude<YearChoice, 'manual'>, number> = {
  '1': 7,
  '2': 7,
  '3': 8,
  '4': 10,
  all: 32,
};

function englishCourses(year: YearChoice): NuEnglishCourse[] | null {
  if (year === 'manual') return null;
  if (year === 'all') return NU_ENGLISH_ALL_YEARS;
  return NU_ENGLISH_YEARS[Number(year) as 1 | 2 | 3 | 4];
}

function parseCredit(raw: string): number | null {
  if (raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function NuCgpaTool() {
  const { t } = useLanguage();
  const nextId = useRef(4);
  const [university, setUniversity] = useState('nu');
  const [department, setDepartment] = useState('general');
  const [year, setYear] = useState<YearChoice>('manual');
  const [copied, setCopied] = useState(false);
  const [rows, setRows] = useState<CourseRow[]>(
    GENERAL_ROWS.map((row, i) => ({ ...row, id: i + 1 })),
  );

  const chosenUniversity = findUniversity(university);
  const scale = CGPA_SCALES[chosenUniversity?.scale ?? 'ugc'];
  const gradePoints = new Map<string, number>(scale.grades);
  const isNu = university === 'nu';

  const resetRows = (base: Omit<CourseRow, 'id'>[]) => {
    setRows(
      base.map((row) => {
        const id = nextId.current;
        nextId.current += 1;
        return { ...row, id };
      }),
    );
  };

  const applyUniversity = (nextUniversity: string) => {
    setUniversity(nextUniversity);
    setCopied(false);
    if (nextUniversity === 'nu') {
      applyChoice(department, year);
    } else {
      // Other universities: blank editable rows for the student's own
      // courses; grades follow that university's published scale.
      resetRows(
        Array.from({ length: 5 }, () => ({ name: '', grade: 'A', credit: '3' })),
      );
    }
  };

  const applyChoice = (nextDepartment: string, nextYear: YearChoice) => {
    setDepartment(nextDepartment);
    setYear(nextYear);
    setCopied(false);
    const courses = nextDepartment === 'english' ? englishCourses(nextYear) : null;
    let base: Omit<CourseRow, 'id'>[];
    if (courses) {
      base = courses.map((course) => ({
        name: `${course.code} — ${course.title}`,
        grade: 'A',
        credit: String(course.credit),
      }));
    } else if (nextYear === 'manual') {
      base = GENERAL_ROWS;
    } else {
      // Every other department: blank editable rows to fill in with
      // their own book names. Credit starts at 4 (the common NU
      // Honours theory-course credit) and stays editable, e.g. for
      // practical courses.
      base = Array.from({ length: STARTING_ROWS[nextYear] }, () => ({
        name: '',
        grade: 'A',
        credit: '4',
      }));
    }
    resetRows(base);
  };

  const credits = rows.map((row) => parseCredit(row.credit));
  const allValid = credits.every((c) => c !== null && c > 0);
  const anyInvalid = credits.some((c) => c !== null && c <= 0) || rows.some((row) => row.credit.trim() !== '' && parseCredit(row.credit) === null);
  const anyFilled = rows.some((row) => row.credit.trim() !== '');

  const result = useMemo(() => {
    if (!allValid) return null;
    try {
      return calculateCgpa(
        rows.map((row, i) => ({
          gradePoint: gradePoints.get(row.grade) ?? 0,
          credit: credits[i] as number,
        })),
      );
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allValid, rows, university]);

  const updateRow = (id: number, patch: Partial<CourseRow>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const addRow = () => {
    const id = nextId.current;
    nextId.current += 1;
    setRows((prev) => [
      ...prev,
      { id, name: '', grade: 'A', credit: isNu && year !== 'manual' ? '4' : '3' },
    ]);
  };

  const removeRow = (id: number) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((row) => row.id !== id)));
  };

  const copyResult = async () => {
    if (!result) return;
    const lines = rows.map(
      (row, i) =>
        `${row.name.trim() || `${t({ bn: 'কোর্স', en: 'Course' })} ${i + 1}`}: ${row.grade} (${(gradePoints.get(row.grade) ?? 0).toFixed(2)}) × ${row.credit} ${t({ bn: 'ক্রেডিট', en: 'credits' })}`,
    );
    const chosen = isNu ? findNuDepartment(department) : undefined;
    const header = [
      ...(chosenUniversity
        ? [`${t({ bn: 'বিশ্ববিদ্যালয়', en: 'University' })}: ${t({ bn: chosenUniversity.bn, en: chosenUniversity.en })}`]
        : []),
      ...(chosen
        ? [
            `${t({ bn: 'বিভাগ', en: 'Department' })}: ${t({ bn: chosen.bn, en: chosen.en })}${year !== 'manual' ? ` — ${year === 'all' ? t({ bn: 'সব বর্ষ', en: 'All years' }) : `${year} ${t({ bn: 'বর্ষ', en: 'Year' })}`}` : ''}`,
          ]
        : []),
    ];
    const text = [
      ...header,
      ...lines,
      `${t({ bn: 'মোট ক্রেডিট', en: 'Total credits' })}: ${result.totalCredits}`,
      `CGPA: ${result.cgpa.toFixed(2)} (4.00)`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="cgpa-title">
      <h2 id="cgpa-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'সব বিশ্ববিদ্যালয়ের সিজিপিএ ক্যালকুলেটর', en: 'CGPA Calculator — All Universities' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'আগে নিজের বিশ্ববিদ্যালয় বাছুন — সেই বিশ্ববিদ্যালয়ের গ্রেডিং স্কেলেই হিসাব হবে। তারপর প্রতিটি কোর্সের গ্রেড ও ক্রেডিট দিন।',
          en: 'First choose your university — the calculation uses that university\'s grading scale. Then enter each course grade and credit.',
        })}
      </p>
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle} htmlFor="cgpa-university">
          {t({ bn: 'বিশ্ববিদ্যালয় বাছুন', en: 'Choose university' })}
        </label>
        <select
          id="cgpa-university"
          style={inputStyle}
          value={university}
          onChange={(e) => applyUniversity(e.target.value)}
        >
          {UNIVERSITY_GROUPS.map((group) => (
            <optgroup key={group.id} label={t({ bn: group.bn, en: group.en })}>
              {group.universities.map((uni) => (
                <option key={uni.id} value={uni.id}>
                  {t({ bn: uni.bn, en: uni.en })}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p style={{ ...formulaStyle, margin: '6px 0 0' }}>
          {t({ bn: 'গ্রেডিং স্কেল: ', en: 'Grading scale: ' })}
          {t({ bn: scale.bn, en: scale.en })}
          {t({
            bn: ' — নিজের ট্রান্সক্রিপ্টের স্কেলের সঙ্গে মিলিয়ে নিন।',
            en: ' — check it against the scale on your transcript.',
          })}
        </p>
      </div>
      {isNu ? (
      <div style={{ ...gridStyle, marginBottom: 14 }}>
        <div>
          <label style={labelStyle} htmlFor="cgpa-department">
            {t({ bn: 'বিভাগ বাছুন', en: 'Choose department' })}
          </label>
          <select
            id="cgpa-department"
            style={inputStyle}
            value={department}
            onChange={(e) => applyChoice(e.target.value, year)}
          >
            <option value="general">
              {t({ bn: 'সাধারণ — নিজে কোর্স বসান', en: 'General — enter courses yourself' })}
            </option>
            {NU_DEPARTMENT_GROUPS.map((group) => (
              <optgroup key={group.id} label={t({ bn: group.bn, en: group.en })}>
                {group.departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {t({ bn: dept.bn, en: dept.en })}
                    {dept.id === 'english'
                      ? t({ bn: ' (বইয়ের নামসহ)', en: ' (with book names)' })
                      : ''}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="other">
              {t({ bn: 'অন্যান্য (ডিগ্রি / পাস / অন্য বিভাগ)', en: 'Other (Degree / Pass / another department)' })}
            </option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cgpa-year">
            {t({ bn: 'বর্ষ বাছুন', en: 'Choose year' })}
          </label>
          <select
            id="cgpa-year"
            style={inputStyle}
            value={year}
            onChange={(e) => applyChoice(department, e.target.value as YearChoice)}
          >
            <option value="manual">
              {t({ bn: 'নিজে কোর্স বসাব', en: 'I will enter courses myself' })}
            </option>
            <option value="1">{t({ bn: '১ম বর্ষ', en: '1st Year' })}</option>
            <option value="2">{t({ bn: '২য় বর্ষ', en: '2nd Year' })}</option>
            <option value="3">{t({ bn: '৩য় বর্ষ', en: '3rd Year' })}</option>
            <option value="4">{t({ bn: '৪র্থ বর্ষ', en: '4th Year' })}</option>
            <option value="all">
              {t({ bn: 'সব বর্ষ একসাথে (মোট CGPA)', en: 'All years together (total CGPA)' })}
            </option>
          </select>
        </div>
      </div>
      ) : null}
      {isNu && department === 'english' && year !== 'manual' ? (
        <p style={{ ...formulaStyle, margin: '0 0 14px' }}>
          {t({
            bn: 'বইয়ের নাম, কোড ও ক্রেডিট ২০১৩–১৪ সেশন থেকে কার্যকর সিলেবাস অনুযায়ী বসানো। “/” দেওয়া সারিতে যেকোনো একটি বই ধরুন। ২০২৪–২৫ সেশনের নতুন সিলেবাস হলে নিজের সেশনের তালিকার সঙ্গে মিলিয়ে নিন — প্রতিটি সারি বদলানো যায়।',
            en: 'Book names, codes and credits follow the syllabus effective from the 2013–14 session. On a row with “/”, count only one of the alternatives. On the new 2024–25 syllabus, check against your own session list — every row can be edited.',
          })}
        </p>
      ) : isNu && department !== 'general' && year !== 'manual' ? (
        <p style={{ ...formulaStyle, margin: '0 0 14px' }}>
          {t({
            bn: 'সব বিভাগের জন্যই এই হিসাব চলবে। এই বিভাগের বইয়ের নাম এখনো বসানো হয়নি — নিজের বইয়ের নাম লিখুন, দরকারমতো সারি যোগ করুন বা মুছুন, আর ব্যবহারিক কোর্সের ক্রেডিট মিলিয়ে নিন।',
            en: 'This calculator works for every department. Book names are not pre-filled for this department yet — write your own book names, add or remove rows as needed, and check the credit for practical courses.',
          })}
        </p>
      ) : null}
      {rows.map((row, index) => (
        <div key={row.id} style={{ ...gridStyle, marginBottom: 12 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle} htmlFor={`cgpa-name-${row.id}`}>
              {t({ bn: 'বই / কোর্সের নাম', en: 'Book / course name' })} {index + 1}
            </label>
            <input
              id={`cgpa-name-${row.id}`}
              style={inputStyle}
              type="text"
              value={row.name}
              placeholder={t({ bn: 'যেমন: 231111 — Victorian Poetry', en: 'e.g. 231111 — Victorian Poetry' })}
              onChange={(e) => updateRow(row.id, { name: e.target.value })}
            />
          </div>
          <div>
            <label style={labelStyle} htmlFor={`cgpa-grade-${row.id}`}>
              {t({ bn: 'কোর্স', en: 'Course' })} {index + 1} — {t({ bn: 'গ্রেড', en: 'Grade' })}
            </label>
            <select
              id={`cgpa-grade-${row.id}`}
              style={inputStyle}
              value={row.grade}
              onChange={(e) => updateRow(row.id, { grade: e.target.value })}
            >
              {scale.grades.map(([letter, point]) => (
                <option key={letter} value={letter}>
                  {letter} ({point.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle} htmlFor={`cgpa-credit-${row.id}`}>
              {t({ bn: 'ক্রেডিট', en: 'Credit' })}
            </label>
            <input
              id={`cgpa-credit-${row.id}`}
              style={inputStyle}
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              value={row.credit}
              onChange={(e) => updateRow(row.id, { credit: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              type="button"
              style={buttonStyle}
              onClick={() => removeRow(row.id)}
              disabled={rows.length <= 1}
              aria-label={t({ bn: 'এই কোর্সটি মুছুন', en: 'Remove this course' })}
            >
              {t({ bn: 'মুছুন', en: 'Remove' })}
            </button>
          </div>
        </div>
      ))}
      <button type="button" style={buttonStyle} onClick={addRow}>
        {t({ bn: '+ কোর্স যোগ করুন', en: '+ Add course' })}
      </button>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'সিজিপিএ: ', en: 'CGPA: ' })}
              {result.cgpa.toFixed(2)}
            </strong>{' '}
            {t({ bn: '(৪.০০ স্কেলে)', en: '(on the 4.00 scale)' })}
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 15 }}>
            {t({ bn: 'মোট ক্রেডিট: ', en: 'Total credits: ' })}
            {result.totalCredits}
          </p>
          <p style={formulaStyle}>
            {t({
              bn: 'সূত্র: সিজিপিএ = Σ(গ্রেড পয়েন্ট × ক্রেডিট) ÷ মোট ক্রেডিট।',
              en: 'Formula: CGPA = Σ(grade point × credit) ÷ total credits.',
            })}
          </p>
          <button
            type="button"
            style={{ ...buttonStyle, marginTop: 12 }}
            onClick={() => void copyResult()}
          >
            {copied
              ? t({ bn: 'কপি হয়েছে', en: 'Copied' })
              : t({ bn: 'ফল কপি করুন', en: 'Copy result' })}
          </button>
        </div>
      ) : anyInvalid ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'সঠিক ক্রেডিট দিন — প্রতিটি ক্রেডিট ০-এর বেশি হতে হবে।',
            en: 'Enter valid credits — every credit must be above 0.',
          })}
        </p>
      ) : anyFilled ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'সিজিপিএ বের করতে প্রতিটি কোর্সের ক্রেডিট দিন।',
            en: 'Enter the credit for every course to calculate the CGPA.',
          })}
        </p>
      ) : null}
    </section>
  );
}
