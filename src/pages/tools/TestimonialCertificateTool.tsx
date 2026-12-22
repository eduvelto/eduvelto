// Eduvelto — Testimonial Certificate Maker tool UI (8 Dec 2026,
// owner order + approved sample design).
//
// Builds a school প্রত্যয়নপত্র (testimonial certificate) like the
// sample the owner sent: Government Seal of Bangladesh on top,
// ministry / office header lines, প্রত্যয়নপত্র title, school block,
// body paragraph with underlined values, grade table top-right,
// serial top-left, শ্রেণি শিক্ষক / প্রধান শিক্ষক signature lines.
// Usable for প্রাথমিক / মাধ্যমিক / উচ্চ মাধ্যমিক / মাদ্রাসা / কলেজ —
// the level selector adapts the header lines and the signature
// defaults; every field stays editable.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// PrintxPDF layout: two numbered step cards side by side (1 তথ্য
// লিখুন + 2 প্রিভিউ ও প্রিন্ট) via the shared COLUMNS_CSS shell;
// the live certificate preview sits below at full width, exactly
// like PdfRotate's result area. Colours: Eduvelto brand — dark
// green #0a3d2c, gold #d9a441, cream #f4f1e9, NO orange.
//
// The preview is the print document: container-query units (cqw)
// scale every size to the certificate width, so the on-screen
// preview and the A4-landscape print are the same layout. Print
// CSS hides everything except the certificate; window.print()
// (Save as PDF in the dialog) is the download — no file is built,
// nothing is uploaded. The seal is the real Government Seal of
// Bangladesh (public/govt-seal-bangladesh.png, Wikimedia Commons,
// public domain) — never a drawn imitation. No Eduvelto branding
// sits on the certificate itself: it is the school's document.
// The optional diagonal "নমুনা" watermark is ON for the demo data
// and switches OFF on the first edit.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, shortInputStyle, labelStyle, noteStyle } from './toolUi';
import {
  COLUMNS_CSS,
  ToolStepHeader,
  toolCardStyle,
  optionsCardStyle,
  goldRunButtonStyle,
  ghostButtonStyle,
  privacyNoteStyle,
} from './PdfBatchLayout';

type LevelId = 'primary' | 'secondary' | 'higher-secondary' | 'madrasa' | 'college';

const LEVELS: readonly {
  id: LevelId;
  bn: string;
  en: string;
  lines: readonly [string, string, string];
  sigLeft: string;
  sigRight: string;
}[] = [
  {
    id: 'primary',
    bn: 'প্রাথমিক',
    en: 'Primary',
    lines: ['গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', 'প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়', 'প্রাথমিক শিক্ষা অধিদপ্তর'],
    sigLeft: 'শ্রেণি শিক্ষক',
    sigRight: 'প্রধান শিক্ষক',
  },
  {
    id: 'secondary',
    bn: 'মাধ্যমিক',
    en: 'Secondary',
    lines: ['গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', 'শিক্ষা মন্ত্রণালয়', 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর'],
    sigLeft: 'শ্রেণি শিক্ষক',
    sigRight: 'প্রধান শিক্ষক',
  },
  {
    id: 'higher-secondary',
    bn: 'উচ্চ মাধ্যমিক',
    en: 'Higher Secondary',
    lines: ['গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', 'শিক্ষা মন্ত্রণালয়', 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর'],
    sigLeft: 'শ্রেণি শিক্ষক',
    sigRight: 'অধ্যক্ষ',
  },
  {
    id: 'madrasa',
    bn: 'মাদ্রাসা',
    en: 'Madrasa',
    lines: ['গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', 'শিক্ষা মন্ত্রণালয়', 'মাদ্রাসা শিক্ষা অধিদপ্তর'],
    sigLeft: 'শ্রেণি শিক্ষক',
    sigRight: 'অধ্যক্ষ',
  },
  {
    id: 'college',
    bn: 'কলেজ',
    en: 'College',
    lines: ['গণপ্রজাতন্ত্রী বাংলাদেশ সরকার', 'শিক্ষা মন্ত্রণালয়', 'মাধ্যমিক ও উচ্চ শিক্ষা অধিদপ্তর'],
    sigLeft: 'বিভাগীয় প্রধান',
    sigRight: 'অধ্যক্ষ',
  },
];

const DEMO_FORM = {
  level: 'primary' as LevelId,
  schoolName: 'নমুনা সরকারি প্রাথমিক বিদ্যালয়',
  upazila: 'সদর',
  district: 'কক্সবাজার',
  estYear: '১৯৯০',
  serial: '১',
  studentName: 'মোঃ রহিম উদ্দিন',
  fatherName: 'মোঃ করিম উদ্দিন',
  motherName: 'ফাতেমা বেগম',
  dob: '০৫/০১/২০১৪',
  roll: '৩',
  className: '৫ম',
  academicYear: '২০২৫',
  examType: 'বার্ষিক পরীক্ষায়',
  promotedClass: '৬ষ্ঠ',
  grade: 'উত্তম',
  sigLeft: 'শ্রেণি শিক্ষক',
  sigRight: 'প্রধান শিক্ষক',
};

const DEMO_GRADES = [
  { range: '৮০-১০০', grade: 'ক', label: 'অতি উত্তম' },
  { range: '৬০-৭৯', grade: 'খ', label: 'উত্তম' },
  { range: '৪০-৫৯', grade: 'গ', label: 'সন্তোষজনক' },
  { range: '৪০% এর কম', grade: 'ঘ', label: 'অগ্রগতি প্রয়োজন' },
];

const formGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  gap: 12,
};

const gradeGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 52px 1fr',
  gap: 8,
  alignItems: 'center',
  marginTop: 8,
};

const certOuterStyle: CSSProperties = {
  containerType: 'inline-size',
  width: '100%',
};

const certStyle: CSSProperties = {
  position: 'relative',
  boxSizing: 'border-box',
  width: '100%',
  aspectRatio: '297 / 210',
  background: '#f7f3e8',
  color: '#1e1e1e',
  border: '0.45cqw solid #7a5a2e',
  padding: '2.3cqw 4.2cqw',
  overflow: 'hidden',
  fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
};

const certInnerBorderStyle: CSSProperties = {
  position: 'absolute',
  inset: '1.1cqw',
  border: '0.18cqw solid #7a5a2e',
  pointerEvents: 'none',
};

const certCenterStyle: CSSProperties = {
  textAlign: 'center',
  margin: 0,
};

const valueStyle: CSSProperties = {
  fontWeight: 700,
  textDecoration: 'underline',
  textUnderlineOffset: '0.25cqw',
};

/** Print rules: only the certificate prints, on one A4 landscape page.
 * Everything that is not the certificate (or an ancestor of it) is
 * display:none so the page height collapses to the certificate alone.
 * The old visibility:hidden + position:fixed rules kept the full
 * ~10,000px page height, so the fixed certificate repeated on every
 * printed page (8 copies, QA 18 Dec 2026). Same :has() pattern as
 * OpportunityCvBuilderPage / Calendar3In1Tool. Ancestors are reset
 * (margin/padding/max-width/min-height) so shell containers cannot
 * shrink, offset or push the certificate onto a second page. Width
 * is 99.9%, not 100%: at exactly 297mm wide the 297/210 aspect
 * height is exactly the 210mm page height, and sub-pixel rounding
 * spilled a blank second page (verified print-to-PDF 18 Dec 2026). */
const PRINT_CSS = `
@media print {
  @page { size: A4 landscape; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; height: auto !important; min-height: 0 !important; }
  body *:not(:has(#testimonial-cert-print)):not(#testimonial-cert-print):not(#testimonial-cert-print *) { display: none !important; }
  body *:has(#testimonial-cert-print) { margin: 0 !important; padding: 0 !important; max-width: none !important; width: auto !important; height: auto !important; min-height: 0 !important; position: static !important; transform: none !important; box-shadow: none !important; border: none !important; background: none !important; }
  #testimonial-cert-print { position: static !important; width: 99.9% !important; margin: 0 auto !important; break-inside: avoid !important; page-break-inside: avoid !important; }
}
`;

export function TestimonialCertificateTool() {
  const { t } = useLanguage();
  const [form, setForm] = useState(DEMO_FORM);
  const [grades, setGrades] = useState(DEMO_GRADES);
  const [showWatermark, setShowWatermark] = useState(true);
  const [edited, setEdited] = useState(false);

  const level = LEVELS.find((l) => l.id === form.level) ?? LEVELS[0];

  /** Every edit marks the certificate as the user's own — the demo
   * "নমুনা" watermark switches off on the first edit. */
  function update(patch: Partial<typeof DEMO_FORM>): void {
    setForm((prev) => ({ ...prev, ...patch }));
    if (!edited) {
      setEdited(true);
      setShowWatermark(false);
    }
  }

  function updateGrade(index: number, patch: Partial<(typeof DEMO_GRADES)[number]>): void {
    setGrades((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
    if (!edited) {
      setEdited(true);
      setShowWatermark(false);
    }
  }

  function handleLevel(levelId: LevelId): void {
    const preset = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    update({ level: levelId, sigLeft: preset.sigLeft, sigRight: preset.sigRight });
  }

  function handleResetDemo(): void {
    setForm(DEMO_FORM);
    setGrades(DEMO_GRADES);
    setShowWatermark(true);
    setEdited(false);
  }

  function field(
    id: keyof typeof DEMO_FORM,
    labelBn: string,
    labelEn: string,
    placeholder?: string,
  ): React.ReactNode {
    return (
      <div>
        <label style={labelStyle} htmlFor={`tc-${id}`}>
          {t({ bn: labelBn, en: labelEn })}
        </label>
        <input
          id={`tc-${id}`}
          style={shortInputStyle}
          type="text"
          value={String(form[id])}
          onChange={(e) => update({ [id]: e.target.value } as Partial<typeof DEMO_FORM>)}
          placeholder={placeholder}
        />
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <style>{COLUMNS_CSS}</style>
      <style>{PRINT_CSS}</style>
      <ToolHero
        titleBn="প্রত্যয়নপত্র মেকার"
        titleEn="Testimonial Certificate Maker"
        descBn="স্কুলের প্রত্যয়নপত্র বানান — স্কুল, ছাত্র ও নম্বরের তথ্য লিখুন, প্রিভিউ দেখুন, প্রিন্ট করুন। প্রাথমিক, মাধ্যমিক, উচ্চ মাধ্যমিক, মাদ্রাসা ও কলেজ — সব জায়গায় চলবে।"
        descEn="Make a school testimonial certificate — enter the school, student and grade details, check the preview, then print. Works for primary, secondary, higher secondary, madrasa and college."
      />
      <div className="ev-pdf2b-cols">
        <div className="ev-pdf2b-drop" style={toolCardStyle}>
          <ToolStepHeader step="১" titleBn="তথ্য লিখুন" titleEn="Enter the details" />
          <div style={formGridStyle}>
            <div>
              <label style={labelStyle} htmlFor="tc-level">
                {t({ bn: 'স্কুলের ধরন', en: 'School level' })}
              </label>
              <select
                id="tc-level"
                style={shortInputStyle}
                value={form.level}
                onChange={(e) => handleLevel(e.target.value as LevelId)}
              >
                {LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {t({ bn: l.bn, en: l.en })}
                  </option>
                ))}
              </select>
            </div>
            {field('schoolName', 'স্কুলের নাম', 'School name', 'যেমন: নমুনা সরকারি প্রাথমিক বিদ্যালয়')}
            {field('upazila', 'উপজেলা', 'Upazila', 'যেমন: সদর')}
            {field('district', 'জেলা', 'District', 'যেমন: কক্সবাজার')}
            {field('estYear', 'বিদ্যালয় প্রতিষ্ঠার সন', 'Established in', 'যেমন: ১৯৯০')}
            {field('serial', 'ক্রমিক সংখ্যা', 'Serial number', 'যেমন: ১')}
            {field('studentName', 'ছাত্র/ছাত্রীর নাম', 'Student name', 'যেমন: মোঃ রহিম উদ্দিন')}
            {field('fatherName', 'বাবার নাম', "Father's name", 'যেমন: মোঃ করিম উদ্দিন')}
            {field('motherName', 'মায়ের নাম', "Mother's name", 'যেমন: ফাতেমা বেগম')}
            {field('dob', 'জন্ম তারিখ', 'Date of birth', 'যেমন: ০৫/০১/২০১৪')}
            {field('roll', 'রোল নং', 'Roll number', 'যেমন: ৩')}
            {field('className', 'শ্রেণি', 'Class', 'যেমন: ৫ম')}
            {field('academicYear', 'শিক্ষাবর্ষ', 'Academic year', 'যেমন: ২০২৫')}
            {field('examType', 'পরীক্ষার ধরন', 'Exam type', 'যেমন: বার্ষিক পরীক্ষায়')}
            {field('promotedClass', 'উত্তীর্ণ শ্রেণি', 'Promoted to class', 'যেমন: ৬ষ্ঠ')}
            {field('grade', 'শিখনের অর্জিত মাত্রা', 'Achievement level', 'যেমন: উত্তম')}
            {field('sigLeft', 'বাম স্বাক্ষর (পদবি)', 'Left signature (title)', 'যেমন: শ্রেণি শিক্ষক')}
            {field('sigRight', 'ডান স্বাক্ষর (পদবি)', 'Right signature (title)', 'যেমন: প্রধান শিক্ষক')}
          </div>
        </div>
        <div className="ev-pdf2b-opts" style={optionsCardStyle}>
          <ToolStepHeader step="২" titleBn="প্রিভিউ ও প্রিন্ট" titleEn="Preview & print" />
          <p style={{ ...labelStyle, marginBottom: 4 }}>
            {t({ bn: 'নম্বরের তালিকা (ডানদিকের টেবিল)', en: 'Grade table (top-right table)' })}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 52px 1fr', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'নম্বর', en: 'Marks' })}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--heading)', textAlign: 'center' }}>
              {t({ bn: 'গ্রেড', en: 'Grade' })}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'অর্জিত মাত্রা', en: 'Level' })}
            </span>
          </div>
          {grades.map((row, i) => (
            <div key={i} style={gradeGridStyle}>
              <input
                style={{ ...shortInputStyle, minHeight: 40, fontSize: 14 }}
                type="text"
                value={row.range}
                aria-label={t({ bn: `নম্বর ${i + 1}`, en: `Marks ${i + 1}` })}
                onChange={(e) => updateGrade(i, { range: e.target.value })}
              />
              <input
                style={{ ...shortInputStyle, minHeight: 40, fontSize: 14, textAlign: 'center' }}
                type="text"
                value={row.grade}
                aria-label={t({ bn: `গ্রেড ${i + 1}`, en: `Grade ${i + 1}` })}
                onChange={(e) => updateGrade(i, { grade: e.target.value })}
              />
              <input
                style={{ ...shortInputStyle, minHeight: 40, fontSize: 14 }}
                type="text"
                value={row.label}
                aria-label={t({ bn: `মাত্রা ${i + 1}`, en: `Level ${i + 1}` })}
                onChange={(e) => updateGrade(i, { label: e.target.value })}
              />
            </div>
          ))}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 16,
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--heading)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={showWatermark}
              onChange={(e) => setShowWatermark(e.target.checked)}
            />
            {t({ bn: '“নমুনা” জলছাপ দেখান', en: 'Show the “sample” watermark' })}
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <button type="button" style={{ ...goldRunButtonStyle, flex: 1 }} onClick={() => window.print()}>
              {t({ bn: 'প্রিন্ট করুন', en: 'Print' })}
            </button>
            <button type="button" style={ghostButtonStyle} onClick={handleResetDemo}>
              {t({ bn: 'নমুনা তথ্য', en: 'Sample data' })}
            </button>
          </div>
          <p style={privacyNoteStyle}>
            {t({
              bn: 'প্রিন্ট ডায়ালগে “Save as PDF” বাছলে PDF হিসেবে নামবে।',
              en: 'Choose “Save as PDF” in the print dialog to download a PDF.',
            })}
          </p>
        </div>
      </div>

      <p style={{ ...noteStyle, marginTop: 18, fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
        {t({ bn: 'লাইভ প্রিভিউ — এটাই প্রিন্ট হবে', en: 'Live preview — this is what prints' })}
      </p>
      {/* The certificate itself is ALWAYS Bangla: it is a Bangladeshi
          school document, whatever the site language is. */}
      <div id="testimonial-cert-print" style={certOuterStyle}>
        <div style={certStyle}>
          <div style={certInnerBorderStyle} aria-hidden="true" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <p style={{ margin: 0, fontSize: '1.71cqw', fontWeight: 700, lineHeight: 1.2 }}>
              ক্রমিক সংখ্যা : {form.serial}
            </p>
            <table
              style={{
                borderCollapse: 'collapse',
                fontSize: '1.57cqw',
                lineHeight: 1.25,
                textAlign: 'center',
                background: '#f7f3e8',
              }}
            >
              <thead>
                <tr>
                  <th style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw', background: '#e8dec4' }}>
                    নম্বর
                  </th>
                  <th style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw', background: '#e8dec4' }}>
                    গ্রেড
                  </th>
                  <th style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw', background: '#e8dec4' }}>
                    শিখনের অর্জিত মাত্রা
                  </th>
                </tr>
              </thead>
              <tbody>
                {grades.map((row, i) => (
                  <tr key={i}>
                    <td style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw' }}>{row.range}</td>
                    <td style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw', fontWeight: 700 }}>{row.grade}</td>
                    <td style={{ border: '0.15cqw solid #7a5a2e', padding: '0.28cqw 0.7cqw' }}>{row.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ textAlign: 'center', marginTop: '-1.8cqw', lineHeight: 0 }}>
            <img
              src="/govt-seal-bangladesh.png"
              alt={t({ bn: 'বাংলাদেশ সরকারের সিল', en: 'Seal of the Government of Bangladesh' })}
              style={{ width: '8.5cqw', height: 'auto', display: 'block', margin: '0 auto' }}
            />
          </div>
          {level.lines.map((line) => (
            <p key={line} style={{ ...certCenterStyle, fontSize: '2.14cqw', fontWeight: 700, lineHeight: 1.35 }}>
              {line}
            </p>
          ))}
          <p
            style={{
              ...certCenterStyle,
              fontSize: '3.71cqw',
              fontWeight: 700,
              lineHeight: 1.2,
              marginTop: '0.5cqw',
              textDecoration: 'underline',
              textUnderlineOffset: '0.45cqw',
            }}
          >
            প্রত্যয়নপত্র
          </p>
          <p style={{ ...certCenterStyle, fontSize: '2.86cqw', fontWeight: 700, lineHeight: 1.2, marginTop: '0.6cqw' }}>
            {form.schoolName}
          </p>
          <p style={{ ...certCenterStyle, fontSize: '2.14cqw', lineHeight: 1.35 }}>
            উপজেলাঃ {form.upazila}, জেলাঃ {form.district}
          </p>
          <p style={{ ...certCenterStyle, fontSize: '2.14cqw', lineHeight: 1.35 }}>
            বিদ্যালয় প্রতিষ্ঠার সন : {form.estYear} খ্রিঃ
          </p>
          <p style={{ fontSize: '2.14cqw', lineHeight: 1.5, margin: '1cqw 0 0', textAlign: 'justify' }}>
            এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, নাম : <span style={valueStyle}>{form.studentName}</span>
            {'  '}পিতা : <span style={valueStyle}>{form.fatherName}</span>
            {'  '}মাতা : <span style={valueStyle}>{form.motherName}</span>
            {'  '}জন্ম তারিখ : <span style={valueStyle}>{form.dob}</span>
            {'  '}রোল নং : <span style={valueStyle}>{form.roll}</span>
            {'  '}
            {form.schoolName}-এ {form.academicYear} ইং শিক্ষাবর্ষে {form.className} শ্রেণিতে অধ্যয়ন শেষে{' '}
            {form.examType} অংশগ্রহণ করে {form.promotedClass} শ্রেণিতে উত্তীর্ণ হয়েছে। তার শিখনের অর্জিত মাত্রা{' '}
            <span style={valueStyle}>{form.grade}</span>।
          </p>
          <p style={{ fontSize: '2.14cqw', lineHeight: 1.5, margin: '0.5cqw 0 0' }}>
            আমি তার সর্বাঙ্গীণ সাফল্য কামনা করি।
          </p>
          {showWatermark ? (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '52%',
                transform: 'translate(-50%, -50%) rotate(-18deg)',
                fontSize: '7.86cqw',
                fontWeight: 700,
                color: 'rgba(150, 130, 90, 0.28)',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              নমুনা
            </div>
          ) : null}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '1.5cqw',
              padding: '0 4cqw',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '18cqw', borderTop: '0.15cqw solid #1e1e1e', paddingTop: '0.6cqw', fontSize: '1.71cqw', fontWeight: 700, lineHeight: 1.2 }}>
                {form.sigLeft}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '18cqw', borderTop: '0.15cqw solid #1e1e1e', paddingTop: '0.6cqw', fontSize: '1.71cqw', fontWeight: 700, lineHeight: 1.2 }}>
                {form.sigRight}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
