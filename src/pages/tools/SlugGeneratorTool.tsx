// Eduvelto — Slug Generator tool UI (depth batch 3, slice B).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools/textTools.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, ButtonRow, ClearButton, ExampleButton, ShareButton, inputStyle, shortInputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { generateSlugs } from '../../lib/tools/textTools';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function SlugGeneratorTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState(lang === 'bn' ? 'আমার প্রথম ব্লগ পোস্ট ২০২৬' : 'My First Blog Post 2026');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [maxLength, setMaxLength] = useState('');
  const [removeStopwords, setRemoveStopwords] = useState(false);
  const max = parseLocalizedNumber(maxLength);
  const slugs = useMemo(
    () => generateSlugs(input, { separator, maxLength: max ?? 0, removeStopwords }),
    [input, separator, max, removeStopwords],
  );
  const output = slugs.join('\n');
  const single = slugs.length === 1 ? slugs[0] : '';
  const hasBangla = /[\u0980-\u09FF]/.test(input);
  const emptyResult = input.trim() !== '' && slugs.every((s) => s === '');

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="স্লাগ জেনারেটর" titleEn="Slug Generator" descBn="শিরোনাম থেকে URL-বান্ধব স্লাগ বানান — এক লাইনে একটি করে অনেক শিরোনামও দেওয়া যায়। বাংলা শিরোনামে বাংলা অক্ষরই থাকে, ইংরেজিতে বদলায় না।" descEn="Turn titles into URL-friendly slugs — one title per line for bulk. Bangla titles keep their Bangla letters; they are not transliterated into English." />
      <div>
        <label style={labelStyle} htmlFor="slug-input">{t({ bn: 'শিরোনাম (প্রতি লাইনে একটি)', en: 'Title (one per line)' })}</label>
        <textarea id="slug-input" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'আমার প্রথম ব্লগ পোস্ট ২০২৬', en: 'My First Blog Post 2026' })} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="slug-sep">{t({ bn: 'বিভাজক', en: 'Separator' })}</label>
          <select id="slug-sep" style={shortInputStyle} value={separator} onChange={(e) => setSeparator(e.target.value as '-' | '_')}>
            <option value="-">{t({ bn: 'হাইফেন (-)', en: 'Hyphen (-)' })}</option>
            <option value="_">{t({ bn: 'আন্ডারস্কোর (_)', en: 'Underscore (_)' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="slug-max">{t({ bn: 'সর্বোচ্চ দৈর্ঘ্য (খালি = সীমা নেই)', en: 'Max length (blank = no limit)' })}</label>
          <input id="slug-max" style={shortInputStyle} type="text" inputMode="numeric" value={maxLength} onChange={(e) => setMaxLength(e.target.value)} placeholder="60" />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 14, color: 'var(--heading)' }}>
          <input type="checkbox" checked={removeStopwords} onChange={(e) => setRemoveStopwords(e.target.checked)} />
          {t({ bn: 'ছোট শব্দ বাদ দিন (the, of, এবং…)', en: 'Remove small words (the, of, এবং…)' })}
        </label>
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => setInput(lang === 'bn' ? 'আমার প্রথম ব্লগ পোস্ট ২০২৬\nMy First Blog Post!\nCafé Guide: Part 1' : 'My First Blog Post 2026\nCafé Guide: Part 1')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="slug-output">{t({ bn: 'স্লাগ', en: 'Slug' })}</label>
        <textarea id="slug-output" style={{ ...inputStyle, background: 'var(--teal-soft)' }} value={output} readOnly aria-readonly="true" />
      </div>
      {emptyResult ? (
        <p style={noteStyle} role="alert">{t({ bn: 'এই লেখা থেকে স্লাগ হয়নি — অক্ষর বা সংখ্যা আছে এমন শিরোনাম দিন। শুধু যতিচিহ্নে স্লাগ খালি থাকে।', en: 'No slug could be made from this text — give a title with letters or numbers. Punctuation alone gives an empty slug.' })}</p>
      ) : null}
      {single !== '' ? (
        <p style={{ ...noteStyle, overflowWrap: 'anywhere' }}>
          {t({ bn: `দৈর্ঘ্য: ${[...single].length} অক্ষর`, en: `Length: ${[...single].length} characters` })}
          {hasBangla ? t({ bn: ` · URL-এ এনকোড আকার: ${encodeURIComponent(single)}`, en: ` · Encoded in a URL: ${encodeURIComponent(single)}` }) : null}
        </p>
      ) : null}
      <ButtonRow>
        <CopyButton text={output} disabled={output.trim() === ''} labelBn="স্লাগ কপি করুন" labelEn="Copy slug" />
        <button type="button" style={buttonStyle} disabled={output.trim() === ''} onClick={() => downloadText('eduvelto-slugs.txt', output)}>
          {t({ bn: '.txt ডাউনলোড করুন', en: 'Download .txt' })}
        </button>
        <ShareButton text={output} disabled={output.trim() === ''} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'ইংরেজি অক্ষর ছোট হাতের হয়, ফাঁকা ও আন্ডারস্কোর বিভাজক হয়, যতিচিহ্ন বাদ যায়, café-এর মতো উচ্চারণচিহ্ন সাধারণ অক্ষর হয় (cafe)। বাংলা অক্ষর স্লাগে থাকে — ব্রাউজার URL-এ সেগুলো এনকোড করে দেখায়।', en: 'English letters become lowercase, spaces and underscores become the separator, punctuation is dropped, and accented letters fold to plain ones (café → cafe). Bangla letters stay in the slug — browsers show them encoded in the URL.' })}</p>
    </section>
  );
}
