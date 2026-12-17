// Eduvelto — Study Routine Maker tool UI.
// Pure logic in src/lib/tools/studyRoutine.ts. PDF via jspdf (dynamic
// import) through <RewardedAdButton>; the PDF is English/Latin only.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ROUTINE_DAYS, buildRoutine, formatRoutineHour, parseRoutineSubjects } from '../../lib/tools/studyRoutine';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, PdfBanglaNote, Tiles, ToolSection, errorStyle,
  formulaStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';

const DAY_BN: Record<string, string> = {
  Saturday: 'শনিবার', Sunday: 'রবিবার', Monday: 'সোমবার', Tuesday: 'মঙ্গলবার',
  Wednesday: 'বুধবার', Thursday: 'বৃহস্পতিবার', Friday: 'শুক্রবার',
};

const EXAMPLE_TEXT = 'Bangla, 5\nEnglish, 4\nMathematics, 6\nScience, 3';

export function StudyRoutineTool() {
  const { t, lang } = useLanguage();
  const [text, setText] = useState('');
  const [days, setDays] = useState<string[]>(['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday']);
  const [startHour, setStartHour] = useState('16');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const parsed = useMemo(() => parseRoutineSubjects(text), [text]);
  const start = parseLocalizedNumber(startHour);
  const built = useMemo(() => {
    if (start === null) return { error: 'start' as const };
    try { return { result: buildRoutine(parsed.subjects, days, start) }; }
    catch (e) {
      return { error: e instanceof Error && e.message.includes('midnight') ? ('midnight' as const) : ('invalid' as const) };
    }
  }, [parsed, days, start]);
  const result = 'result' in built ? built.result : null;
  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const dayName = (d: string) => (lang === 'bn' ? DAY_BN[d] ?? d : d);
  const slotEnd = (slot: { startHour: number; durationMin: number }) => formatRoutineHour(slot.startHour + slot.durationMin / 60);

  const toggleDay = (day: string) =>
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));

  async function handleDownload(): Promise<void> {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    setDownloaded(false);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Study Routine', 105, 18, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Total: ${result.totalHoursPerWeek} hours/week, ${result.totalMinutesPerDay} min/day`, 105, 26, { align: 'center' });
      let y = 38;
      for (const slot of result.slots) {
        doc.text(`${slot.day}  ${formatRoutineHour(slot.startHour)}-${formatRoutineHour(slot.startHour + slot.durationMin / 60)}  ${slot.subject}  (${slot.durationMin} min)`, 15, y);
        y += 7;
        if (y > 280) { doc.addPage(); y = 20; }
      }
      // v0.2.7 (A1): jsPDF save() is a blob-anchor download — silent
      // no-op in the app WebView. Route through the app-aware helper.
      downloadBlob('study-routine.pdf', doc.output('blob'));
      setDownloaded(true);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const copyText = result
    ? result.slots.map((s) => `${lang === 'bn' ? DAY_BN[s.day] ?? s.day : s.day} ${formatRoutineHour(s.startHour)}-${formatRoutineHour(s.startHour + s.durationMin / 60)} — ${s.subject} (${s.durationMin} min)`).join('\n')
    : '';

  return (
    <ToolSection id="routine-title" titleBn="পড়ার রুটিন মেকার" titleEn="Study Routine Maker"
      descBn="নিজের পড়ার রুটিন বানিয়ে PDF হিসেবে সংরক্ষণ করুন।"
      descEn="Build a study routine and save it as a PDF.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="routine-subjects">{t({ bn: 'বিষয় ও সাপ্তাহিক ঘণ্টা (প্রতি লাইনে: বিষয়, ঘণ্টা)', en: 'Subjects & weekly hours (one per line: subject, hours)' })}</label>
          <textarea id="routine-subjects" style={{ ...inputStyle, minHeight: 110, resize: 'vertical' }} value={text}
            onChange={(e) => { setText(e.target.value); setDownloaded(false); }} placeholder={EXAMPLE_TEXT} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="routine-start">{t({ bn: 'শুরুর সময় (ঘণ্টা, ০–২৩)', en: 'Start hour (0–23)' })}</label>
          <input id="routine-start" style={inputStyle} type="text" inputMode="numeric" value={startHour} onChange={(e) => { setStartHour(e.target.value); setDownloaded(false); }} />
          <p style={{ ...noteStyle, marginTop: 12 }}>{t({ bn: 'পড়ার দিন', en: 'Study days' })}</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ROUTINE_DAYS.map((day) => (
              <button key={day} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36 }}
                aria-pressed={days.includes(day)} onClick={() => { toggleDay(day); setDownloaded(false); }}>
                {days.includes(day) ? '✓ ' : ''}{lang === 'bn' ? DAY_BN[day] : day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <LoadExampleBtn onLoad={() => { setText(EXAMPLE_TEXT); setDownloaded(false); }} />
        <ClearBtn onClear={() => { setText(''); setDownloaded(false); }} disabled={text === ''} />
      </div>
      {parsed.invalidLines.length > 0 ? (
        <p style={errorStyle} role="alert">{t({
          bn: `এই লাইনগুলো পড়া যায়নি (বিষয়, ঘণ্টা আকারে লিখুন): ${parsed.invalidLines.join(' · ')}`,
          en: `These lines could not be read (write subject, hours): ${parsed.invalidLines.join(' · ')}`,
        })}</p>
      ) : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'আপনার রুটিন তৈরি', en: 'Your routine is ready' })}</strong></p>
          <Tiles items={[
            { label: t({ bn: 'সাপ্তাহিক মোট', en: 'Weekly total' }), value: `${num(result.totalHoursPerWeek)} ${t({ bn: 'ঘণ্টা', en: 'h' })}` },
            { label: t({ bn: 'প্রতিদিন', en: 'Per day' }), value: `${num(result.totalMinutesPerDay)} ${t({ bn: 'মিনিট', en: 'min' })}` },
            { label: t({ bn: 'মোট স্লট', en: 'Total slots' }), value: num(result.slots.length) },
          ]} />
          <div style={{ marginTop: 12, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'দিন', en: 'Day' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'সময়', en: 'Time' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'বিষয়', en: 'Subject' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'সময়কাল', en: 'Duration' })}</th>
              </tr></thead>
              <tbody>
                {result.slots.map((s, i) => (
                  <tr key={i}>
                    <td style={{ padding: '6px 8px' }}>{dayName(s.day)}</td>
                    <td style={{ padding: '6px 8px' }}>{num(formatRoutineHour(s.startHour))}–{num(slotEnd(s))}</td>
                    <td style={{ padding: '6px 8px' }}>{s.subject}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.durationMin)} {t({ bn: 'মিনিট', en: 'min' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={formulaStyle}>{t({ bn: `ধাপ: প্রতিদিন ≈ সাপ্তাহিক মোট ${num(result.totalHoursPerWeek)} ঘণ্টা ÷ ${num(days.length)} দিন = ${num(result.totalMinutesPerDay)} মিনিট। প্রতিটি বিষয়ের ঘণ্টা বেছে নেওয়া দিনগুলোতে ভাগ করে দেওয়া হয়েছে।`, en: `Steps: per day ≈ weekly total ${result.totalHoursPerWeek}h ÷ ${days.length} days = ${result.totalMinutesPerDay} min. Each subject's hours are split across the chosen days.` })}</p>
          <PdfBanglaNote />
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => void handleDownload()} />
            <CopyBtn text={copyText} labelBn="রুটিন কপি করুন" labelEn="Copy routine" />
          </div>
          {busy ? <p style={noteStyle} role="status">{t({ bn: 'পিডিএফ তৈরি হচ্ছে…', en: 'Making the PDF…' })}</p> : null}
          {downloaded ? <p style={noteStyle} role="status">{t({ bn: 'ডাউনলোড হয়েছে।', en: 'Downloaded.' })}</p> : null}
        </div>
      ) : text.trim() !== '' || days.length === 0 ? (
        <p style={errorStyle} role="alert">{'error' in built && built.error === 'midnight'
          ? t({ bn: 'রুটিন মধ্যরাত পেরিয়ে যাচ্ছে — ঘণ্টা কমান, দিন বাড়ান, বা আরও আগে শুরু করুন।', en: 'The routine runs past midnight — reduce hours, add days, or start earlier.' })
          : t({ bn: 'প্রতি লাইনে "বিষয়, ঘণ্টা" লিখুন, শুরুর ঘণ্টা ০–২৩ দিন এবং কমপক্ষে একটি পড়ার দিন বেছে নিন।', en: 'Write "subject, hours" on each line, give a start hour 0–23, and choose at least one study day.' })}</p>
      ) : null}
      {error ? <p style={errorStyle} role="alert">{t({ bn: 'পিডিএফ বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the PDF — please try again.' })}</p> : null}
    </ToolSection>
  );
}
