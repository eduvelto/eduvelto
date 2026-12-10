// Eduvelto — HTTP Status Codes tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: HTTP_STATUS_CODES in src/lib/tools/httpStatusCodes.ts (the
// standard IANA registry list, plus reserved 418). A searchable list:
// filter by number, name, a word from the meaning, or a class such as
// 4xx. The full table shows straight away; copy or download it as CSV.
// 100% in-browser; nothing is uploaded.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  filterStatusCodes,
  filterStatusCodesByClass,
  statusCodesToCsv,
  type HttpStatusClass,
} from '../../lib/tools/httpStatusCodes';
import { downloadBlob } from '../../lib/tools/pdfSample';

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const tableWrapStyle: CSSProperties = {
  marginTop: 14,
  maxHeight: 480,
  overflow: 'auto',
  border: '1px solid var(--line)',
  borderRadius: 12,
  background: '#ffffff',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
};

const thStyle: CSSProperties = {
  position: 'sticky',
  top: 0,
  background: 'var(--tool-primary, #0a3d2c)',
  color: '#ffffff',
  textAlign: 'left',
  padding: '10px 12px',
  fontWeight: 700,
};

const tdStyle: CSSProperties = {
  padding: '9px 12px',
  borderTop: '1px solid var(--line)',
  verticalAlign: 'top',
  lineHeight: 1.6,
};

const codeCellStyle: CSSProperties = {
  ...tdStyle,
  fontWeight: 800,
  color: 'var(--tool-primary, #0a3d2c)',
  whiteSpace: 'nowrap',
};

const CLASSES: Array<HttpStatusClass | 'all'> = ['all', '1xx', '2xx', '3xx', '4xx', '5xx'];

export function HttpStatusCodesTool() {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [cls, setCls] = useState<HttpStatusClass | 'all'>('all');

  const filtered = useMemo(
    () => filterStatusCodesByClass(cls, filterStatusCodes(appliedQuery)),
    [appliedQuery, cls],
  );
  const csv = useMemo(() => statusCodesToCsv(filtered), [filtered]);

  const classLabel: Record<HttpStatusClass | 'all', { bn: string; en: string }> = {
    all: { bn: 'সব শ্রেণি', en: 'All classes' },
    '1xx': { bn: '1xx — তথ্যমূলক', en: '1xx — Informational' },
    '2xx': { bn: '2xx — সফল', en: '2xx — Success' },
    '3xx': { bn: '3xx — পুনর্নির্দেশ', en: '3xx — Redirection' },
    '4xx': { bn: '4xx — ক্লায়েন্টের ভুল', en: '4xx — Client error' },
    '5xx': { bn: '5xx — সার্ভারের ভুল', en: '5xx — Server error' },
  };

  function handleRun(): void {
    setAppliedQuery(query);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="HTTP স্ট্যাটাস কোড" titleEn="HTTP Status Codes" descBn="১০০ থেকে ৫১১ পর্যন্ত স্ট্যান্ডার্ড HTTP স্ট্যাটাস কোডের তালিকা — প্রতিটির নাম ও সহজ অর্থসহ। সংখ্যা, নাম বা শ্রেণি দিয়ে খুঁজুন।" descEn="A searchable list of standard HTTP status codes from 100 to 511, each with its name and a plain explanation of what it means." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={handleRun}
        runDisabled={false}
        runLabelBn="খুঁজুন"
        runLabelEn="Search"
        busyLabelBn="খোঁজা হচ্ছে…"
        busyLabelEn="Searching…"
        noteBn="খুঁজতে লিখলেই তালিকা ছোট হয় — সংখ্যা, নামের অংশ, অর্থের শব্দ, বা শ্রেণি (যেমন 5xx) লিখুন।"
        noteEn="The list narrows as you type — a number, part of a name, a word from the meaning, or a class such as 5xx."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="status-filter">
              {t({ bn: 'খুঁজুন', en: 'Filter' })}
            </label>
            <input
              id="status-filter"
              style={inputStyle}
              value={query}
              placeholder={t({ bn: 'যেমন: 403, redirect, 5xx…', en: 'e.g. 403, redirect, 5xx…' })}
              onChange={(e) => { setQuery(e.target.value); setAppliedQuery(e.target.value); }}
            />
            <p style={noteStyle}>
              {t({
                bn: `${filtered.length}টি কোড দেখানো হচ্ছে। প্রথম সংখ্যাটাই বলে দেয় কাকে কাজ করতে হবে — 4xx মানে অনুরোধে ভুল, 5xx মানে সার্ভারে সমস্যা।`,
                en: `Showing ${filtered.length} codes. The first digit alone tells you who needs to act — 4xx means the request was wrong, 5xx means the server failed.`,
              })}
            </p>
            <div style={tableWrapStyle}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t({ bn: 'কোড', en: 'Code' })}</th>
                    <th style={thStyle}>{t({ bn: 'নাম', en: 'Name' })}</th>
                    <th style={thStyle}>{t({ bn: 'অর্থ', en: 'Meaning' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.code}>
                      <td style={codeCellStyle}>{c.code}</td>
                      <td style={tdStyle}>{c.name}</td>
                      <td style={tdStyle}>{lang === 'bn' ? c.meaningBn : c.meaningEn}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 ? (
                    <tr>
                      <td style={tdStyle} colSpan={3}>
                        {t({ bn: 'কিছু মেলেনি — অন্য সংখ্যা বা শব্দ দিয়ে চেষ্টা করুন।', en: 'Nothing matched — try another number or word.' })}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={csv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('http-status-codes.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'শ্রেণি', en: 'Class' })}</legend>
            {CLASSES.map((c) => (
              <label key={c} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="status-class"
                  value={c}
                  checked={cls === c}
                  onChange={() => setCls(c)}
                  style={{ marginTop: 4 }}
                />
                <span>{t(classLabel[c])}</span>
              </label>
            ))}
            <p style={noteStyle}>
              {t({
                bn: '1xx সাময়িক বার্তা, 2xx সফল, 3xx পুনর্নির্দেশ, 4xx ক্লায়েন্টের ভুল, 5xx সার্ভারের ভুল।',
                en: '1xx codes are interim messages, 2xx mean success, 3xx are redirects, 4xx mean the request was wrong and 5xx mean the server failed.',
              })}
            </p>
          </fieldset>
        }
      />
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'তালিকাটি খুললেই সব কোড দেখা যায়।', en: 'The full table shows straight away.' })}</li>
          <li>{t({ bn: 'খুঁজুন বাক্সে লিখুন — সংখ্যা, নামের অংশ, অর্থের শব্দ, বা শ্রেণি (যেমন 5xx)।', en: 'Type in the filter — a number, part of a name, a word from the meaning, or a class such as 5xx.' })}</li>
          <li>{t({ bn: 'যা দরকার তা কপি করুন — CSV কপি বা ডাউনলোড করুন।', en: 'Copy what you need — use Copy CSV or Download CSV.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'HTTP স্ট্যাটাস কোড হলো সার্ভারের সংক্ষিপ্ত উত্তর — অনুরোধটি কী হলো তা জানায়। পাঁচটি শ্রেণি আছে: 1xx সাময়িক বার্তা, 2xx মানে সফল, 3xx মানে অন্য ঠিকানায় যেতে হবে, 4xx মানে অনুরোধে ভুল হয়েছে, আর 5xx মানে সার্ভার নিজে ব্যর্থ হয়েছে। প্রথম সংখ্যাটা দেখলেই বোঝা যায় কাকে কাজ করতে হবে। এই তালিকায় IANA রেজিস্ট্রির স্ট্যান্ডার্ড কোডগুলোই আছে, সঙ্গে সংরক্ষিত 418।', en: 'An HTTP status code is the server’s short answer — it says what happened to the request. There are five classes: 1xx are interim messages, 2xx mean success, 3xx are redirects, 4xx mean the request was wrong and 5xx mean the server failed. The first digit alone tells you who needs to act. This list holds the standard codes from the IANA registry, plus 418, which is reserved.' })}</p>
        <p style={infoTextStyle}>{t({ bn: '301, 302, 307 আর 308-এর পার্থক্য এক জায়গায় দেখে নেওয়া যায় — সার্চ ইঞ্জিন আর ফরমের জন্য এই পার্থক্যটা কাজে লাগে।', en: 'You can see the difference between 301, 302, 307 and 308 in one place, which matters for search engines and for forms.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '401 আর 403-এর পার্থক্য কী?', en: 'What is the difference between 401 and 403?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '401 মানে আপনি লগইন করেননি — লগইন করে আবার চেষ্টা করুন। 403 মানে সার্ভার জানে আপনি কে, তবু অনুমতি দেবে না।', en: '401 means you are not authenticated: log in and try again. 403 means the server knows who you are and still refuses.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '301 নাকি 308 ব্যবহার করব?', en: 'Should I use 301 or 308?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'দুটোই স্থায়ী। 308 নিশ্চিত করে পদ্ধতি আর তথ্য একই থাকবে, তাই POST পোস্টই থাকে। সাধারণ পাতা সরাতে যেকোনোটাই চলে।', en: 'Both are permanent. 308 guarantees the method and body are kept, so a POST stays a POST. For ordinary page moves either works.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অফিসিয়াল নয় এমন কোড কি আছে?', en: 'Are unofficial codes included?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — IANA রেজিস্ট্রির স্ট্যান্ডার্ড কোডগুলোই আছে, সঙ্গে সংরক্ষিত 418।', en: 'Only the standard codes from the IANA registry are listed, plus 418, which is reserved.' })}</p>
        </details>
      </div>
    </section>
  );
}
