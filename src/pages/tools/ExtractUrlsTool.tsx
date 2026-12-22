// Eduvelto — Extract URLs tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: extractUrls() in src/lib/tools/extractUrls.ts (pure regex
// — http, https, ftp or www.; sentence punctuation trimmed; a
// closing bracket kept only when the link opened one). Paste text,
// list one link per line. Duplicates are removed by default. 100%
// in-browser; nothing is visited or opened — the text is only read.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractUrls, type ExtractSort } from '../../lib/tools/extractUrls';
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
  'দেখুন https://eduvelto.com/bn/tools এবং www.example.com — আরও https://en.wikipedia.org/wiki/Example_(disambiguation) আছে, শেষে https://example.com/page।';

const EXAMPLE_TEXT_EN =
  'See https://eduvelto.com/en/tools and www.example.com — there is also https://en.wikipedia.org/wiki/Example_(disambiguation), and finally https://example.com/page.';

export function ExtractUrlsTool() {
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
    const r = extractUrls(input, { dedupe, sort });
    setItems(r.items);
    if (r.items.length === 0) {
      setDone(t({ bn: 'এই লেখায় কোনো লিংক পাওয়া যায়নি।', en: 'No links were found in this text.' }));
    } else {
      setDone(
        t({
          bn: `${r.items.length}টি লিংক পাওয়া গেছে${r.duplicatesRemoved > 0 ? ` — ডুপ্লিকেট ${r.duplicatesRemoved}টি সরানো হয়েছে` : ''}।`,
          en: `${r.items.length} link${r.items.length === 1 ? '' : 's'} found${r.duplicatesRemoved > 0 ? ` — ${r.duplicatesRemoved} duplicate${r.duplicatesRemoved === 1 ? '' : 's'} removed` : ''}.`,
        }),
      );
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="লিংক বের করুন" titleEn="Extract URLs" descBn="লেখার ভেতর থেকে সব ওয়েব লিংক খুঁজে এক লাইনে একটি করে সাজিয়ে নিন।" descEn="Find every web link in a block of text and list them one per line." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="লিংক বের করুন"
        runLabelEn="Extract URLs"
        busyLabelBn="খোঁজা হচ্ছে…"
        busyLabelEn="Extracting…"
        noteBn="লিংকগুলো শুধু পড়া হয় — কোনোটিই খোলা বা দেখা হয় না।"
        noteEn="Links are only read — none of them is opened or visited."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="extract-urls-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="extract-urls-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লেখা বসান…', en: 'Paste text…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'সাধারণ লেখা বা HTML সোর্স — দুটোই চলবে। href-এর ভেতরের লিংকও পাওয়া যায়।',
                en: 'Plain text or HTML source both work. Links inside href attributes are found too.',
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
              <span>{t({ bn: 'ডুপ্লিকেট সরান (ডিফল্টে চালু)', en: 'Remove duplicates (on by default)' })}</span>
            </label>
            <label style={optionLabelStyle} htmlFor="extract-urls-sort">
              {t({ bn: 'সাজান', en: 'Sort' })}
            </label>
            <select
              id="extract-urls-sort"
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
                bn: 'http://, https://, ftp:// বা www. দিয়ে শুরু হওয়া যেকোনো লেখা লিংক ধরা হয়। বাক্যের শেষের দাঁড়ি বা কমা বাদ দেওয়া হয়; বন্ধনী শুধু তখনই থাকে যখন লিংকটি নিজেই সেটি খুলেছে।',
                en: 'Any text that starts with http://, https://, ftp:// or www. and runs to the next space is taken as a link. A full stop or comma after it is left out, and a closing bracket is kept only when the link opened one.',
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
                  <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('urls.txt', new Blob([items.join('\n')], { type: 'text/plain;charset=utf-8' }))} />
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা বসান — সাধারণ লেখা বা HTML সোর্স, দুটোই চলবে।', en: 'Paste your text — plain text or HTML source both work.' })}</li>
          <li>{t({ bn: 'ইচ্ছে হলে ডুপ্লিকেট সরান ও সাজান — ডুপ্লিকেট ডিফল্টে সরানো হয়।', en: 'Choose to remove duplicates and sort — duplicates are removed by default.' })}</li>
          <li>{t({ bn: 'তালিকা কপি করুন — এক লাইনে একটি লিংক।', en: 'Copy the list — one link per line.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ইমেইল, পাতার সোর্স বা নোটের ভেতর থেকে সব ওয়েব লিংক একসঙ্গে বের করে এক লাইনে একটি করে সাজিয়ে দেয় এই টুল। http, https, ftp বা www. দিয়ে শুরু হওয়া লিংক চেনা হয়; বাক্যের শেষের দাঁড়ি-কমা বাদ দেওয়া হয়, আর উইকিপিডিয়ার ঠিকানার মতো বন্ধনী — যেখানে লিংকটি নিজেই বন্ধনী খুলেছে — সেটি রাখা হয়। লিংকগুলো শুধু পড়া হয়, কোনোটিই খোলা হয় না। এরপর লিংক থেকে ট্র্যাকিং ট্যাগ সরাতে URL Cleaner ব্যবহার করতে পারেন।', en: 'Extract URLs finds every web link in a block of text, such as an email, a page source or a set of notes, and lists them one per line. It recognises links starting with http, https, ftp or www, and trims punctuation that only ends the sentence.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'example.com-এর মতো খালি ডোমেইন কি পাওয়া যায়?', en: 'Does it find bare domains such as example.com?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — লিংকটি http, https, ftp বা www. দিয়ে শুরু হতে হয়, যাতে ফাইলের নাম বা সংক্ষিপ্ত রূপকে লিংক ভাবা না হয়।', en: 'No. A link needs to start with http, https, ftp or www, which avoids mistaking file names and abbreviations for links.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'লিংকগুলো কি খোলা বা দেখা হয়?', en: 'Does it follow or open the links?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — শুধু বসানো লেখাটুকুই পড়া হয়। কিছুই দেখা হয় না।', en: 'No. It only reads the text you pasted. Nothing is visited.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'HTML বসানো যাবে?', en: 'Can I paste HTML?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — href-এর ভেতরের লিংকও পাওয়া যায়, কারণ সেগুলো http বা https দিয়ে শুরু হয়।', en: 'Yes. Links inside href attributes are found too, since they start with http or https.' })}</p>
        </details>
      </div>
    </section>
  );
}
