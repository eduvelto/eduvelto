// Eduvelto — Extract Emails tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: extractEmails() in src/lib/tools/extractEmails.ts (pure
// regex — name, @, domain with a dot; plus signs, dots and accented
// letters recognised; a sentence-final full stop is not part of the
// address). Paste text, list one address per line, with duplicates
// removed if you like. 100% in-browser; the pasted text is never
// sent anywhere. This only finds text shaped like an address — it
// cannot tell whether a mailbox exists.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractEmails, type ExtractSort } from '../../lib/tools/extractEmails';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const listStyle: CSSProperties = {
  maxHeight: 320,
  overflow: 'auto',
  margin: '10px 0',
  padding: '10px 12px',
  borderRadius: 8,
  background: '#ffffff',
  border: '1px solid var(--line)',
  fontFamily: 'monospace',
  fontSize: 14,
  lineHeight: 1.9,
  wordBreak: 'break-all',
};

const EXAMPLE_TEXT =
  'যোগাযোগ করুন: ana.lopez@example.com অথবা support@eduvelto.com — আবার ANA.LOPEZ@Example.COM-ও লেখা আছে।';

const EXAMPLE_TEXT_EN =
  'Contact us: ana.lopez@example.com or support@eduvelto.com — ANA.LOPEZ@Example.COM is written again too.';

export function ExtractEmailsTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [dedupe, setDedupe] = useState(true);
  const [sort, setSort] = useState<ExtractSort>('none');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [items, setItems] = useState<string[] | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setItems(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(lang === 'bn' ? EXAMPLE_TEXT : EXAMPLE_TEXT_EN);
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste some text first.' }));
      return;
    }
    const r = extractEmails(input, { dedupe, sort });
    setItems(r.items);
    if (r.items.length === 0) {
      setDone(t({ bn: 'এই লেখায় কোনো ইমেইল ঠিকানা পাওয়া যায়নি।', en: 'No email addresses were found in this text.' }));
    } else {
      setDone(
        t({
          bn: `${r.items.length}টি ইমেইল ঠিকানা পাওয়া গেছে${r.duplicatesRemoved > 0 ? ` — ডুপ্লিকেট ${r.duplicatesRemoved}টি সরানো হয়েছে` : ''}।`,
          en: `${r.items.length} email address${r.items.length === 1 ? '' : 'es'} found${r.duplicatesRemoved > 0 ? ` — ${r.duplicatesRemoved} duplicate${r.duplicatesRemoved === 1 ? '' : 's'} removed` : ''}.`,
        }),
      );
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ইমেইল ঠিকানা বের করুন" titleEn="Extract Emails" descBn="লেখার ভেতর থেকে সব ইমেইল ঠিকানা খুঁজে এক লাইনে একটি করে সাজিয়ে নিন।" descEn="Find every email address in a block of text and list them one per line." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="ইমেইল বের করুন"
        runLabelEn="Extract emails"
        busyLabelBn="খোঁজা হচ্ছে…"
        busyLabelEn="Extracting…"
        noteBn="ঠিকানা শুধু খুঁজে বের করা হয় — মেইলবক্স আসলেই আছে কি না তা যাচাই করা হয় না।"
        noteEn="Addresses are only found — this cannot tell whether a mailbox exists."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="extract-emails-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="extract-emails-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লেখা বসান…', en: 'Paste text…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'অগোছালো লেখা চলবে — ইমেইল থ্রেড, ওয়েব পাতা বা ডকুমেন্ট থেকে ঠিকানাগুলো বেছে নেওয়া হয়।',
                en: 'Messy text is fine: the addresses are picked out of an email thread, a web page or a document.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={dedupe} onChange={(e) => { setDedupe(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'ডুপ্লিকেট সরান (বড়-ছোট হাতের অক্ষর উপেক্ষা করে)', en: 'Remove duplicates (ignoring case)' })}</span>
            </label>
            <label style={optionLabelStyle} htmlFor="extract-emails-sort">
              {t({ bn: 'সাজান', en: 'Sort' })}
            </label>
            <select
              id="extract-emails-sort"
              style={inputStyle}
              value={sort}
              onChange={(e) => { setSort(e.target.value as ExtractSort); clearResults(); }}
            >
              <option value="none">{t({ bn: 'সাজাবেন না — যেভাবে পাওয়া গেছে', en: 'No sorting — order found' })}</option>
              <option value="az">{t({ bn: 'A থেকে Z', en: 'A to Z' })}</option>
              <option value="za">{t({ bn: 'Z থেকে A', en: 'Z to A' })}</option>
            </select>
            <p style={noteStyle}>
              {t({
                bn: 'ঠিকানা মানে নাম, @ চিহ্ন আর বিন্দুসহ ডোমেইন — যেমন ana.lopez@example.com। বাক্যের শেষের দাঁড়ি ঠিকানার অংশ ধরা হয় না।',
                en: 'An address is a name, an @ sign and a domain with a dot, such as ana.lopez@example.com. A full stop that ends a sentence is not taken as part of the address.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && items !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {items.length > 0 ? (
              <>
                <ol style={listStyle}>
                  {items.map((item, idx) => (
                    <li key={`${idx}-${item}`}>{item}</li>
                  ))}
                </ol>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <CopyButton text={items.join('\n')} />
                  <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('emails.txt', new Blob([items.join('\n')], { type: 'text/plain;charset=utf-8' }))} />
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা বসান — অগোছালো লেখা চলবে, ঠিকানাগুলো তার ভেতর থেকে বেছে নেওয়া হয়।', en: 'Paste your text — messy text is fine, the addresses are picked out of everything else.' })}</li>
          <li>{t({ bn: 'ইচ্ছে হলে ডুপ্লিকেট সরান ও সাজান — দুটোই ডানদিকের সেটিংসে আছে।', en: 'Choose to remove duplicates and sort — both are options on the right.' })}</li>
          <li>{t({ bn: 'তালিকা কপি করুন — এক লাইনে একটি ঠিকানা, স্প্রেডশিট বা মেইলিং টুলে ব্যবহারের জন্য তৈরি।', en: 'Copy the list — one address per line, ready for a spreadsheet or a mailing tool.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ইমেইল থ্রেড, সাইন-আপ এক্সপোর্ট বা লম্বা ডকুমেন্ট থেকে ঠিকানা একে একে কপি করা কষ্টের কাজ। এই টুল লেখার ভেতর থেকে ঠিকানার আকারের সব লেখা খুঁজে এক লাইনে একটি করে সাজিয়ে দেয়। নামে প্লাস চিহ্ন, বিন্দু ও অ্যাকসেন্টযুক্ত অক্ষর চেনা হয়; বড়-ছোট হাতের তফাতে একই ঠিকানা দুবার থাকলেও ডুপ্লিকেট হিসেবে সরানো যায়।', en: 'Extract Emails finds every email address in a block of text, such as a pasted email thread, a web page or a document, and lists them one per line. Duplicates can be removed, ignoring case, and the list can be sorted.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ঠিকানাগুলো আসলেই কাজ করে কি না কি যাচাই হয়?', en: 'Does it check that the addresses work?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি শুধু ইমেইল ঠিকানার আকারের লেখা খুঁজে পায়। মেইলবক্স আসলেই আছে কি না তা বোঝা যায় না।', en: 'No. It finds text shaped like an email address. It cannot tell whether a mailbox exists.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '"name at example dot com" লেখা ঠিকানা কি পাওয়া যাবে?', en: 'Will it find addresses written as "name at example dot com"?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — @ চিহ্নসহ সাধারণভাবে লেখা ঠিকানাই শুধু পাওয়া যায়।', en: 'No. Only addresses written in the normal form with an @ sign are found.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ওয়েবসাইট থেকে ঠিকানা সংগ্রহ করে কি মেইল পাঠানো যাবে?', en: 'Can I use this to collect addresses from websites?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু সেই লেখাই বসান যা ব্যবহারের অধিকার আপনার আছে। সম্মতি ছাড়া সংগ্রহ করা ঠিকানায় মেইল পাঠানো অনেক দেশে আইন ভাঙে।', en: 'Only paste text you are entitled to use. Sending mail to collected addresses without consent breaks the law in many countries.' })}</p>
        </details>
      </div>
    </section>
  );
}
