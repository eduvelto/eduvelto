// Eduvelto — Text Sorter tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: sortTextLines() in src/lib/tools/textUtils.ts (Bangla-aware collation via Intl.Collator bn).
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolHero, Tiles, CopyButton, ButtonRow, ExampleButton, ClearButton, inputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { sortTextLines, type SortMode } from '../../lib/tools/textUtils';





function downloadText(filename: string, text: string, type = 'text/plain'): void {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


const MODES: readonly { id: SortMode; bn: string; en: string }[] = [
  { id: 'az', bn: 'অ–হ (A→Z)', en: 'A → Z' },
  { id: 'za', bn: 'হ–অ (Z→A)', en: 'Z → A' },
  { id: 'numeric', bn: 'সংখ্যা অনুযায়ী (২-এর আগে ১০ নয়)', en: 'Numeric (2 before 10)' },
  { id: 'length', bn: 'দৈর্ঘ্য অনুযায়ী (ছোট → বড়)', en: 'By length (short → long)' },
  { id: 'length-desc', bn: 'দৈর্ঘ্য অনুযায়ী (বড় → ছোট)', en: 'By length (long → short)' },
  { id: 'reverse', bn: 'উল্টো ক্রম', en: 'Reverse order' },
  { id: 'shuffle', bn: 'এলোমেলো', en: 'Shuffle' },
];

const EXAMPLE = 'রহিম\nকরিম\nরহিম\nসালমা\n\nআরিফ\n10\n2\n1';

const EXAMPLE_EN = 'Rahim\nKarim\nRahim\nSalma\n\nArif\n10\n2\n1';

export function TextSorterTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState(lang === 'bn' ? EXAMPLE : EXAMPLE_EN);
  const [mode, setMode] = useState<SortMode>('az');
  const [dedupe, setDedupe] = useState<'none' | 'first' | 'last'>('none');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trim, setTrim] = useState(true);
  const [blanks, setBlanks] = useState<'keep' | 'remove' | 'one'>('remove');
  const [lineNumbers, setLineNumbers] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  const result = useMemo(
    () => sortTextLines(input, { mode, dedupe, ignoreCase, trim, blanks }),
    // shuffleSeed: pressing “Shuffle again” re-rolls without editing the text.
    [input, mode, dedupe, ignoreCase, trim, blanks, shuffleSeed],
  );
  const output = lineNumbers ? result.lines.map((l, i) => `${i + 1}. ${l}`).join('\n') : result.lines.join('\n');
  const reduction = result.totalLines > 0 ? Math.round(((result.totalLines - result.lines.length) / result.totalLines) * 100) : 0;

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="লেখা সাজানো (Text Sorter)" titleEn="Text Sorter" descBn="লাইনের তালিকা সাজান, ডুপ্লিকেট সরান ও বিশ্লেষণ দেখুন — বাংলা ক্রম ঠিকভাবে ধরা হয়।" descEn="Sort a list of lines, remove duplicates and see the analysis — Bangla ordering handled correctly." />
      <div>
        <label style={labelStyle} htmlFor="ts-input">{t({ bn: 'লাইনগুলো (প্রতি লাইনে একটি)', en: 'Lines (one per line)' })}</label>
        <textarea id="ts-input" style={{ ...inputStyle, minHeight: 140 }} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'নাম, রোল বা যেকোনো তালিকা লিখুন…', en: 'Type a list of names, rolls or anything…' })} />
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => setInput(lang === 'bn' ? EXAMPLE : EXAMPLE_EN)} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="ts-mode">{t({ bn: 'সাজানোর ধরন', en: 'Sort mode' })}</label>
          <select id="ts-mode" style={inputStyle} value={mode} onChange={(e) => setMode(e.target.value as SortMode)}>
            {MODES.map((m) => (<option key={m.id} value={m.id}>{t({ bn: m.bn, en: m.en })}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="ts-dedupe">{t({ bn: 'ডুপ্লিকেট', en: 'Duplicates' })}</label>
          <select id="ts-dedupe" style={inputStyle} value={dedupe} onChange={(e) => setDedupe(e.target.value as 'none' | 'first' | 'last')}>
            <option value="none">{t({ bn: 'রাখুন', en: 'Keep all' })}</option>
            <option value="first">{t({ bn: 'প্রথমটি রাখুন', en: 'Keep first' })}</option>
            <option value="last">{t({ bn: 'শেষেরটি রাখুন', en: 'Keep last' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="ts-blanks">{t({ bn: 'ফাঁকা লাইন', en: 'Blank lines' })}</label>
          <select id="ts-blanks" style={inputStyle} value={blanks} onChange={(e) => setBlanks(e.target.value as 'keep' | 'remove' | 'one')}>
            <option value="keep">{t({ bn: 'রাখুন', en: 'Keep' })}</option>
            <option value="remove">{t({ bn: 'সরান', en: 'Remove' })}</option>
            <option value="one">{t({ bn: 'একটি করে রাখুন', en: 'Collapse to one' })}</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12 }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
          {t({ bn: 'বড়-ছোট অক্ষর এক ধরে নিন', en: 'Ignore case' })}
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
          <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} />
          {t({ bn: 'প্রতি লাইনের ফাঁকা জায়গা ছাঁটুন', en: 'Trim each line' })}
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
          <input type="checkbox" checked={lineNumbers} onChange={(e) => setLineNumbers(e.target.checked)} />
          {t({ bn: 'লাইন নম্বর যোগ করুন', en: 'Add line numbers' })}
        </label>
      </div>
      <Tiles items={[
        { labelBn: 'মোট লাইন', labelEn: 'Total lines', value: num(result.totalLines) },
        { labelBn: 'ফাঁকা ছাড়া', labelEn: 'Non-blank', value: num(result.nonBlank) },
        { labelBn: 'আলাদা লাইন', labelEn: 'Distinct', value: num(result.distinct) },
        { labelBn: 'ডুপ্লিকেট ঘটনা', labelEn: 'Duplicate occurrences', value: num(result.duplicateOccurrences) },
        { labelBn: 'ডুপ্লিকেট দল', labelEn: 'Duplicate groups', value: num(result.duplicateGroups) },
        { labelBn: 'কমেছে', labelEn: 'Reduction', value: lang === 'bn' ? `${toBanglaDigits(reduction)}%` : `${reduction}%` },
      ]} />
      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="ts-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
        <textarea id="ts-output" style={{ ...inputStyle, minHeight: 140 }} value={output} readOnly />
      </div>
      <ButtonRow>
        <CopyButton text={output} disabled={output === ''} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
        {mode === 'shuffle' ? (
          <button type="button" style={buttonStyle} onClick={() => setShuffleSeed((v) => v + 1)}>{t({ bn: 'আবার এলোমেলো করুন', en: 'Shuffle again' })}</button>
        ) : null}
        {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
        <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadText('eduvelto-sorted.txt', output)} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'বাংলা লাইন বাংলার বর্ণক্রমে সাজানো হয় (অ-এর আগে আ নয়) — ইংরেজি ক্রমে সাজালে বাংলা ভুলভাবে সাজে। সংখ্যা মোডে লাইনের শুরুর সংখ্যা ধরা হয় — বাংলা সংখ্যাও চলে, তাই ১, ২, ১০ এই ক্রমে আসে। দৈর্ঘ্য ধরা হয় দৃশ্যমান অক্ষরে (ক্ষ একটি অক্ষর)।', en: 'Bangla lines sort in Bangla alphabetical order — English collation would order them wrongly. Numeric mode reads the number at the start of each line — Bangla digits included — so 1, 2, 10 stay in that order. Length counts visible letters (ক্ষ is one letter).' })}</p>
    </section>
  );
}
