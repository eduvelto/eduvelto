// Eduvelto — Gitignore Generator tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: buildGitignore() in src/lib/tools/gitignoreGenerator.ts.
// Pick languages, tools and operating systems to build a combined
// .gitignore file — each set under its own heading, ready to copy or
// download. 100% in-browser; nothing is uploaded.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { GITIGNORE_SETS, buildGitignore, type GitignoreCategory } from '../../lib/tools/gitignoreGenerator';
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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const codeStyle: CSSProperties = {
  margin: '8px 0 0',
  padding: 14,
  borderRadius: 10,
  background: '#ffffff',
  border: '1px solid var(--line)',
  color: 'var(--heading)',
  fontSize: 13.5,
  lineHeight: 1.7,
  overflowX: 'auto',
  whiteSpace: 'pre',
  fontFamily: 'monospace',
  maxHeight: 420,
  overflowY: 'auto',
};

const CATEGORY_ORDER: GitignoreCategory[] = ['language', 'framework', 'editor', 'os'];

const categoryLabel: Record<GitignoreCategory, { bn: string; en: string }> = {
  language: { bn: 'ভাষা', en: 'Languages' },
  framework: { bn: 'ফ্রেমওয়ার্ক ও টুল', en: 'Frameworks & tools' },
  editor: { bn: 'এডিটর', en: 'Editors' },
  os: { bn: 'অপারেটিং সিস্টেম', en: 'Operating systems' },
};

export function GitignoreGeneratorTool() {
  const { t, lang } = useLanguage();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [custom, setCustom] = useState('');
  const [search, setSearch] = useState('');
  const [generated, setGenerated] = useState(false);

  const customPatterns = useMemo(
    () => custom.split('\n').map((p) => p.trim()).filter((p) => p.length > 0),
    [custom],
  );
  const content = useMemo(
    () => buildGitignore([...selected], customPatterns),
    [selected, customPatterns],
  );

  const visibleSets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length === 0) return GITIGNORE_SETS;
    return GITIGNORE_SETS.filter(
      (s) => s.labelEn.toLowerCase().includes(q) || s.labelBn.toLowerCase().includes(q),
    );
  }, [search]);

  function toggleSet(id: string): void {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setGenerated(true);
  }

  function clearAll(): void {
    setSelected(new Set());
    setCustom('');
    setGenerated(false);
  }

  function handleRun(): void {
    setGenerated(true);
  }

  const hasSelection = selected.size > 0 || customPatterns.length > 0;
  const showResult = generated && hasSelection;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Gitignore জেনারেটর" titleEn="Gitignore Generator" descBn="আপনার ভাষা, টুল আর অপারেটিং সিস্টেম বেছে একসঙ্গে একটি .gitignore ফাইল বানান — কপি করুন বা ডাউনলোড করুন।" descEn="Pick your languages, tools and operating systems to build a combined .gitignore file you can copy or download." />
      <PdfBatchLayout
        hasFile={selected.size > 0}
        onRemoveFiles={clearAll}
        onRun={handleRun}
        runDisabled={!hasSelection}
        runLabelBn="ফাইল তৈরি করুন"
        runLabelEn="Build the file"
        busyLabelBn="তৈরি হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="টিক দিলেই ফাইলটি সঙ্গে সঙ্গে তৈরি হয় — প্রতিটি সেট নিজের শিরোনামের নিচে থাকে, পরে সম্পাদনা করা যায়।"
        noteEn="It updates as you tick — each set sits under its own heading so you can edit it later."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="gitignore-search">
              {t({ bn: 'খুঁজুন', en: 'Search' })}
            </label>
            <input
              id="gitignore-search"
              style={inputStyle}
              value={search}
              placeholder={t({ bn: 'যেমন: Node, Python, macOS…', en: 'e.g. Node, Python, macOS…' })}
              onChange={(e) => setSearch(e.target.value)}
            />
            {CATEGORY_ORDER.map((category) => {
              const sets = visibleSets.filter((s) => s.category === category);
              if (sets.length === 0) return null;
              return (
                <div key={category}>
                  <span style={optionLabelStyle}>{t(categoryLabel[category])}</span>
                  {sets.map((set) => (
                    <label key={set.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                      <input type="checkbox" checked={selected.has(set.id)} onChange={() => toggleSet(set.id)} style={{ marginTop: 4 }} />
                      <span>{set.labelEn}{set.labelBn !== set.labelEn ? ` — ${set.labelBn}` : ''}</span>
                    </label>
                  ))}
                </div>
              );
            })}
            {visibleSets.length === 0 ? (
              <p style={noteStyle}>{t({ bn: 'কিছু মেলেনি — অন্য নাম দিয়ে খুঁজুন।', en: 'Nothing matched — try another name.' })}</p>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: 'মিশ্র স্ট্যাকের জন্য একসঙ্গে একাধিক সেট বেছে নিন — যেমন Node.js + VS Code + macOS। একই নিয়ম দুবার থাকলে একবারই লেখা হয়।',
                en: 'Combine several sets for a mixed stack — such as Node.js + VS Code + macOS. A rule that appears twice is written once.',
              })}
            </p>
          </div>
        }
        options={
          <div>
            <label style={optionLabelStyle} htmlFor="gitignore-custom">
              {t({ bn: 'নিজের নিয়ম (প্রতি লাইনে একটি)', en: 'Your own rules (one per line)' })}
            </label>
            <textarea
              id="gitignore-custom"
              style={{ ...inputStyle, minHeight: 120, resize: 'vertical', fontFamily: 'monospace' }}
              value={custom}
              placeholder={'secret-keys.txt\nmy-notes/'}
              onChange={(e) => { setCustom(e.target.value); if (e.target.value.trim().length > 0) setGenerated(true); }}
            />
            <p style={noteStyle}>
              {t({
                bn: '.gitignore হলো রিপোজিটরির মূলে থাকা একটি টেক্সট ফাইল — Git কোন ফাইলগুলো ট্র্যাক করবে না তা লেখা থাকে: বিল্ড আউটপুট, ডিপেন্ডেন্সি ফোল্ডার, লগ, এডিটর সেটিংস আর .env-এর মতো গোপন তথ্য। আগের নিয়মে বাদ পড়া ফাইলকে ! দিয়ে আবার ফেরানো যায়।',
                en: 'A .gitignore file is a text file at the root of a Git repository listing patterns for files Git should not track: build output, dependency folders, logs, editor settings and secrets such as .env. A leading ! re-includes a file that an earlier pattern excluded.',
              })}
            </p>
          </div>
        }
      >
        {showResult ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: 'আপনার .gitignore তৈরি — রিপোজিটরির মূল ফোল্ডারে রেখে দিন।',
                en: 'Your .gitignore is ready — put it in the root folder of your repository.',
              })}
            </p>
            <pre style={codeStyle}>{content}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={content} labelBn="কপি করুন" labelEn="Copy" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('.gitignore', new Blob([`${content}\n`], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'যা ব্যবহার করেন তা টিক দিন — ভাষা, টুল, এডিটর আর অপারেটিং সিস্টেম।', en: 'Open Gitignore Generator and tick what you use. Languages, tools, editors and operating systems.' })}</li>
          <li>{t({ bn: 'ফাইলটি দেখে নিন — টিক দিলেই সঙ্গে সঙ্গে তৈরি হয়।', en: 'Check the file. It updates as you tick.' })}</li>
          <li>{t({ bn: '.gitignore হিসেবে ডাউনলোড করুন — রিপোজিটরির মূল ফোল্ডারে রাখুন।', en: 'Download it as .gitignore. Put it in the root folder of your repository.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: '.gitignore হলো Git রিপোজিটরির মূলে থাকা একটি টেক্সট ফাইল — Git কোন ফাইলগুলো ট্র্যাক করবে না তা লেখা থাকে। node_modules, বিল্ড ফোল্ডার আর .DS_Store ফাইল যাতে কমিট না হয়, সেটাই এর কাজ। Node.js আর Python সেট .env ফাইল বাদ রাখে, কিন্তু .env.example রাখে — যাতে দল জানে কোন ভেরিয়েবল লাগবে।', en: 'A .gitignore file is a text file at the root of a Git repository listing patterns for files Git should not track. It stops node_modules, build folders and .DS_Store files from being committed. The Node.js and Python sets ignore .env files while keeping .env.example.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বাদ দেওয়া ফাইল তবু ট্র্যাক হচ্ছে কেন?', en: 'Why are files I ignored still tracked?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '.gitignore শুধু এখনো ট্র্যাক না-হওয়া ফাইলে কাজ করে। ট্র্যাক বন্ধ করতে ফাইলটিতে git rm --cached চালান — ডিস্কের ফাইলটি থেকে যাবে।', en: '.gitignore only affects files Git is not tracking yet. Run git rm --cached on a file to stop tracking it while keeping it on disk.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এডিটরের সেটিংস কি বাদ দেওয়া উচিত?', en: 'Should editor settings be ignored?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ব্যক্তিগত সেটিংস — হ্যাঁ। VS Code সেট settings.json আর extensions.json-এর মতো শেয়ার করা ফাইল রাখে, যাতে দল একসঙ্গে ব্যবহার করতে পারে।', en: 'Personal settings, yes. The VS Code set keeps shared files such as settings.json and extensions.json so a team can share them.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ডাউনলোড করা ফাইলের নামে ডটের আগে কিছু নেই কেন?', en: 'Why does the download have no name before the dot?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ফাইলটির নামই আসলে .gitignore। ডট দিয়ে শুরু হওয়া ফাইল কিছু সিস্টেমে লুকিয়ে থাকে — দেখতে না পেলে লুকানো ফাইল দেখুন।', en: 'The file is literally called .gitignore. Some systems hide files starting with a dot, so look for hidden files if you cannot see it.' })}</p>
        </details>
      </div>
    </section>
  );
}
