// Eduvelto — YouTube / TikTok Hook & Title Generator tool UI (2 Dec 2026).
//
// Template-based only: no AI call, no network, no cost. The user types a
// topic, picks a niche, tone, platform and style, and gets title + first-
// 3-seconds hook lines with an honest SCORE ESTIMATE. The score is an
// estimate only — the UI never promises views or virality.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  CopyBtn, LoadExampleBtn, ToolSection, errorStyle, gridStyle, inputStyle,
  labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import {
  PLATFORM_TITLE_MAX_CHARS,
  generateHooks,
  type HookLanguage, type HookPlatform, type HookStyle, type HookTone, type HookVariant,
} from '../../lib/tools/hookTitle';

const STYLE_OPTIONS: { value: HookStyle | 'all'; bn: string; en: string }[] = [
  { value: 'all', bn: 'সব স্টাইল', en: 'All styles' },
  { value: 'curiosity', bn: 'কৌতূহল (Curiosity gap)', en: 'Curiosity gap' },
  { value: 'transformation', bn: 'বদলের গল্প (Transformation)', en: 'Transformation' },
  { value: 'how-to', bn: 'কীভাবে করবেন (How-to)', en: 'How-to' },
  { value: 'list', bn: 'তালিকা (List)', en: 'List' },
  { value: 'question', bn: 'প্রশ্ন (Question)', en: 'Question' },
  { value: 'mistake', bn: 'ভুল থেকে সতর্কতা (Mistake warning)', en: 'Mistake warning' },
];

const TONE_OPTIONS: { value: HookTone; bn: string; en: string }[] = [
  { value: 'friendly', bn: 'বন্ধুত্বপূর্ণ', en: 'Friendly' },
  { value: 'bold', bn: 'সাহসী', en: 'Bold' },
  { value: 'urgent', bn: 'জরুরি', en: 'Urgent' },
  { value: 'curious', bn: 'কৌতূহলী', en: 'Curious' },
];

const PLATFORM_OPTIONS: { value: HookPlatform; bn: string; en: string }[] = [
  { value: 'youtube', bn: 'ইউটিউব (লং ভিডিও)', en: 'YouTube (long video)' },
  { value: 'shorts', bn: 'ইউটিউব শর্টস', en: 'YouTube Shorts' },
  { value: 'tiktok', bn: 'টিকটক', en: 'TikTok' },
  { value: 'reels', bn: 'রিলস / ফেসবুক রিলস', en: 'Reels / Facebook Reels' },
];

export function HookTitleGeneratorTool() {
  const { t, lang } = useLanguage();
  const resultLang: HookLanguage = lang === 'bn' ? 'bn' : 'en';
  const [topic, setTopic] = useState('spoken English');
  const [niche, setNiche] = useState('');
  const [tone, setTone] = useState<HookTone>('friendly');
  const [platform, setPlatform] = useState<HookPlatform>('youtube');
  const [style, setStyle] = useState<HookStyle | 'all'>('all');
  const [results, setResults] = useState<HookVariant[]>(() =>
    generateHooks({ topic: 'spoken English', tone: 'friendly', platform: 'youtube' }),
  );
  const [error, setError] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  // Show results in the UI language, best score first (at most 24).
  const shown = useMemo(
    () =>
      results
        .filter((v) => v.language === resultLang)
        .sort((a, b) => b.score - a.score)
        .slice(0, 24),
    [results, resultLang],
  );

  function handleGenerate() {
    setCopiedAll(false);
    try {
      const variants = generateHooks({
        topic,
        niche: niche.trim() === '' ? undefined : niche,
        tone,
        platform,
        style: style === 'all' ? undefined : style,
      });
      setResults(variants);
      setError(false);
    } catch {
      setResults([]);
      setError(true);
    }
  }

  function loadExample() {
    setTopic('spoken English');
    setNiche('students');
    setError(false);
    setCopiedAll(false);
    try {
      setResults(
        generateHooks({ topic: 'spoken English', niche: 'students', tone, platform, style: style === 'all' ? undefined : style }),
      );
    } catch {
      setResults([]);
    }
  }

  function copyAll() {
    const text = shown
      .map((v, i) => `${i + 1}. ${v.title}\n${v.hook}`)
      .join('\n\n');
    void navigator.clipboard.writeText(text).then(
      () => setCopiedAll(true),
      () => setCopiedAll(false),
    );
  }

  return (
    <ToolSection id="hook-title-generator-title" titleBn="হুক ও টাইটেল জেনারেটর" titleEn="Hook & Title Generator"
      descBn="ইউটিউব, শর্টস, টিকটক আর রিলসের জন্য আকর্ষণীয় টাইটেল ও প্রথম ৩ সেকেন্ডের হুক লাইন বানান — টেমপ্লেট থেকে, বিনামূল্যে।"
      descEn="Make catchy titles and first-3-seconds hook lines for YouTube, Shorts, TikTok and Reels — from templates, free.">
      <p style={noteStyle}>
        {t({
          bn: 'এই টুল কোনো AI বা ইন্টারনেট ব্যবহার করে না — তৈরি করা টেমপ্লেট থেকে টাইটেল বানায়। স্কোর শুধু একটি আনুমানিক ধারণা (দৈর্ঘ্য ও কৌতূহলের সংকেত থেকে হিসাব করা) — কোনো টাইটেলই ভিউ বা ভাইরাল হওয়ার নিশ্চয়তা দিতে পারে না।',
          en: 'This tool uses no AI and no internet — it builds titles from ready-made templates. Each score is only a rough estimate (computed from length and curiosity signals) — no title can guarantee views or going viral.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="ht-topic">{t({ bn: 'বিষয় (টপিক)', en: 'Topic' })}</label>
          <input
            id="ht-topic"
            style={inputStyle}
            type="text"
            value={topic}
            placeholder={t({ bn: 'যেমন: spoken English', en: 'e.g. spoken English' })}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ht-niche">{t({ bn: 'কার জন্য (ঐচ্ছিক)', en: 'Audience / niche (optional)' })}</label>
          <input
            id="ht-niche"
            style={inputStyle}
            type="text"
            value={niche}
            placeholder={t({ bn: 'যেমন: students', en: 'e.g. students' })}
            onChange={(e) => setNiche(e.target.value)}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ht-tone">{t({ bn: 'টোন', en: 'Tone' })}</label>
          <select id="ht-tone" style={inputStyle} value={tone} onChange={(e) => setTone(e.target.value as HookTone)}>
            {TONE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{t({ bn: o.bn, en: o.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="ht-platform">{t({ bn: 'প্ল্যাটফর্ম', en: 'Platform' })}</label>
          <select id="ht-platform" style={inputStyle} value={platform} onChange={(e) => setPlatform(e.target.value as HookPlatform)}>
            {PLATFORM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{t({ bn: o.bn, en: o.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="ht-style">{t({ bn: 'স্টাইল', en: 'Style' })}</label>
          <select id="ht-style" style={inputStyle} value={style} onChange={(e) => setStyle(e.target.value as HookStyle | 'all')}>
            {STYLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{t({ bn: o.bn, en: o.en })}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }} onClick={handleGenerate}>
          {t({ bn: 'টাইটেল বানান', en: 'Generate titles' })}
        </button>
        <LoadExampleBtn onLoad={loadExample} />
        <button
          type="button"
          className="ev-btn ev-btn-outline"
          style={{ minHeight: 44 }}
          onClick={() => { setTopic(''); setNiche(''); setResults([]); setError(false); setCopiedAll(false); }}
          disabled={topic === '' && niche === '' && results.length === 0}
        >
          {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
        </button>
      </div>

      {error ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'টাইটেল বানানো যায়নি — বিষয়টি লিখুন (সর্বোচ্চ ৮০ অক্ষর)।',
            en: 'Could not generate titles — please write a topic (80 characters at most).',
          })}
        </p>
      ) : null}

      {shown.length > 0 ? (
        <div style={resultStyle} role="status">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'আপনার টাইটেল ও হুক', en: 'Your titles & hooks' })}
            </p>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={copyAll}>
              {copiedAll
                ? t({ bn: 'সব কপি হয়েছে', en: 'All copied' })
                : t({ bn: 'সবগুলো কপি করুন', en: 'Copy all' })}
            </button>
          </div>
          <p style={noteStyle}>
            {t({
              bn: `টাইটেল ${PLATFORM_TITLE_MAX_CHARS[platform]} অক্ষরের মধ্যে রাখা হয়েছে, যাতে মোবাইলে পুরোটা দেখা যায়। স্কোর একটি আনুমানিক ধারণা মাত্র — ভালো টাইটেলের পাশাপাশি ভিডিওর মানই আসল।`,
              en: `Titles are kept within ${PLATFORM_TITLE_MAX_CHARS[platform]} characters so they show fully on mobile. Each score is only a rough estimate — a good title helps, but the video itself matters most.`,
            })}
          </p>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {shown.map((v, i) => (
              <div
                key={`${v.style}-${v.title}-${v.hook}`}
                style={{
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  overflowWrap: 'anywhere',
                }}
              >
                <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: 'var(--heading)' }}>
                  {i + 1}. {v.title}
                </p>
                <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--muted)' }}>{v.hook}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--heading)' }}>
                    {t({ bn: `আনুমানিক স্কোর: ${v.score}/১০০`, en: `Estimated score: ${v.score}/100` })}
                  </span>
                  {v.truncated ? (
                    <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {t({ bn: 'প্ল্যাটফর্মের সীমার জন্য ছোট করা হয়েছে', en: 'Shortened to fit the platform limit' })}
                    </span>
                  ) : null}
                  <CopyBtn text={`${v.title}\n${v.hook}`} labelBn="কপি করুন" labelEn="Copy" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </ToolSection>
  );
}
