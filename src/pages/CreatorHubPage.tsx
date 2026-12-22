// Creator Hub (17 Dec 2026) — one tabbed page for the tools creators
// reach for most. Each tab embeds the EXISTING tool component (same
// logic, no copy) and links to its full tool page with its guide.

import { Suspense, lazy, useState, type ComponentType } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import ThinGuideSection from '../components/ThinGuideSection';
import { HUB_GUIDES } from '../lib/thinLane5Guides';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';

const YoutubeThumbnailDownloaderTool = lazy(() =>
  import('./tools/YoutubeThumbnailDownloaderTool').then((m) => ({ default: m.YoutubeThumbnailDownloaderTool })),
);
const TextCaseConverterTool = lazy(() =>
  import('./tools/TextCaseConverterTool').then((m) => ({ default: m.TextCaseConverterTool })),
);
const WordCounterTool = lazy(() =>
  import('./tools/WordCounterTool').then((m) => ({ default: m.WordCounterTool })),
);
const SleepCycleTool = lazy(() =>
  import('./tools/SleepCycleTool').then((m) => ({ default: m.SleepCycleTool })),
);

interface CreatorTab {
  id: string;
  slug: string;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  Tool: ComponentType;
}

const TABS: CreatorTab[] = [
  {
    id: 'thumbnail',
    slug: 'youtube-thumbnail-downloader',
    labelBn: 'থাম্বনেইল',
    labelEn: 'Thumbnail',
    descBn: 'YouTube ভিডিওর থাম্বনেইল ছবি ডাউনলোড করুন — শুধু ছবি, ভিডিও নয়।',
    descEn: 'Download the thumbnail image of a YouTube video — the image only, not the video.',
    Tool: YoutubeThumbnailDownloaderTool,
  },
  {
    id: 'case',
    slug: 'text-case-converter',
    labelBn: 'কেস বদল',
    labelEn: 'Case converter',
    descBn: 'লেখা বড় হাতের, ছোট হাতের, টাইটেল কেসসহ নানা ধরনে বদলান।',
    descEn: 'Convert text between upper case, lower case, title case and more.',
    Tool: TextCaseConverterTool,
  },
  {
    id: 'words',
    slug: 'word-counter',
    labelBn: 'শব্দ গণনা',
    labelEn: 'Word counter',
    descBn: 'ক্যাপশন বা স্ক্রিপ্টের শব্দ ও অক্ষর গুনুন।',
    descEn: 'Count the words and characters in a caption or script.',
    Tool: WordCounterTool,
  },
  {
    id: 'sleep',
    slug: 'sleep-cycle-calculator',
    labelBn: 'ঘুমের চক্র',
    labelEn: 'Sleep cycle',
    descBn: 'ঘুমের চক্র ধরে কখন ঘুমালে সতেজ উঠবেন, হিসাব করুন।',
    descEn: 'Work out when to sleep so you wake up at the end of a sleep cycle.',
    Tool: SleepCycleTool,
  },
];

export default function CreatorHubPage() {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';
  const [activeId, setActiveId] = useState(TABS[0].id);
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];
  const ActiveTool = active.Tool;

  return (
    <PageShell titleBn="ক্রিয়েটর হাব" titleEn="Creator Hub" wide>
      <Breadcrumb items={[{ label: bn ? 'ক্রিয়েটর হাব' : 'Creator Hub' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 18px', fontSize: 15, lineHeight: 1.7, maxWidth: 760 }}>
        {t({
          bn: 'কনটেন্ট বানানোর কাজে সবচেয়ে বেশি লাগে এমন টুলগুলো এক পেজে — ট্যাব বেছে সরাসরি ব্যবহার করুন। প্রতিটি টুলের নিজের পেজে বিস্তারিত গাইডও আছে।',
          en: 'The tools creators reach for most, on one page — pick a tab and use it right here. Each tool also has its own page with a full guide.',
        })}
      </p>

      <div
        role="tablist"
        aria-label={t({ bn: 'ক্রিয়েটর টুল', en: 'Creator tools' })}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}
      >
        {TABS.map((tab) => {
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(tab.id)}
              style={{
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 999,
                border: selected ? '2px solid #0a3d2c' : '1px solid var(--line)',
                background: selected ? '#0a3d2c' : 'var(--surface)',
                color: selected ? '#ffffff' : 'var(--heading)',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
                maxWidth: '100%',
              }}
            >
              {bn ? tab.labelBn : tab.labelEn}
            </button>
          );
        })}
      </div>

      <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' }}>
        {bn ? active.descBn : active.descEn}{' '}
        <Link to={`/tools/${active.slug}`} style={{ fontWeight: 700, color: '#0a3d2c' }}>
          {t({ bn: 'টুলের পেজ ও গাইড খুলুন →', en: 'Open the tool page and guide →' })}
        </Link>
      </p>

      <div role="tabpanel" style={{ minWidth: 0 }}>
        <Suspense
          fallback={
            <p role="status" style={{ padding: 20, textAlign: 'center', color: 'var(--muted)' }}>
              {t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}
            </p>
          }
        >
          <ActiveTool />
        </Suspense>
      </div>

      <h2 style={{ fontSize: 19, margin: '28px 0 8px', color: 'var(--heading)' }}>
        {t({ bn: 'কনটেন্ট প্রকাশের আগে যেভাবে ব্যবহার করবেন', en: 'How to use these tools before you publish' })}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'একটি ভিডিও বা পোস্ট প্রকাশের আগে ধাপে ধাপে এগোন: প্রথমে থাম্বনেইলটি ছোট আকারে দেখে নিন লেখা পড়া যাচ্ছে কি না, তারপর ক্যাপশন বা স্ক্রিপ্টের শব্দ গুনে দেখুন তা প্রয়োজনের চেয়ে লম্বা হয়ে গেছে কি না, শেষে শিরোনামের বড়-ছোট হাতের অক্ষর ঠিক করুন। প্রতিটি টুলের নিজের পেজে উদাহরণসহ গাইড আছে — কোনো টুলে আটকে গেলে আগে সেই গাইডটি পড়ুন।', en: 'Work through a video or post in steps before publishing: first check the thumbnail at a small size to see whether its text stays readable, then count the words in your caption or script to see whether it has grown longer than it needs to be, and finally fix the capitalisation in your title. Each tool has a guide with examples on its own page — if you get stuck, read that guide first.' })}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'দুটি সতর্কতা মনে রাখুন। অন্যের ভিডিওর থাম্বনেইল ডাউনলোড করা মানেই তা নিজের কনটেন্টে ব্যবহারের অনুমতি নয় — ছবির অধিকার মূল নির্মাতার কাছেই থাকে, তাই নিজের থাম্বনেইল নিজে বানানোই নিরাপদ। একই কথা গান, ফন্ট ও স্টক ছবির ক্ষেত্রেও খাটে: ব্যবহারের আগে লাইসেন্সের শর্ত পড়ে নিন, কারণ বিনামূল্যে পাওয়া মানেই বাণিজ্যিক ব্যবহারের অনুমতি নয়।', en: 'Keep two cautions in mind. Downloading another creator’s thumbnail does not give you permission to use it in your own content — the rights stay with the original creator, so making your own thumbnail is the safe choice. The same applies to music, fonts and stock photos: read the licence terms before use, because being free to download does not mean free for commercial use.' })}</p>
      <h2 style={{ fontSize: 19, margin: '28px 0 8px', color: 'var(--heading)' }}>
        {t({ bn: 'শিরোনাম, থাম্বনেইল ও ক্যাপশন মিলিয়ে দেখুন', en: 'Check title, thumbnail and caption together' })}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'দর্শক প্রথমে শিরোনাম ও থাম্বনেইল দেখেই সিদ্ধান্ত নেন, তাই দুটোতে একই কথা হুবহু না লিখে পরস্পরের পরিপূরক করুন: থাম্বনেইলে বড় করে মূল আকর্ষণ, শিরোনামে স্পষ্ট প্রতিশ্রুতি। তবে প্রতিশ্রুতি যেন ভিডিওর ভেতরে সত্যিই পাওয়া যায় — শিরোনামে যা বলা হয়েছে তা না থাকলে দর্শক দ্রুত বেরিয়ে যান এবং পরের ভিডিওতে আস্থা কমে। স্ক্রিপ্টের শব্দ গুনলে বোঝা যায় ভিডিওটি কত লম্বা হতে পারে; অপ্রয়োজনীয় অংশ কেটে ফেললে মূল কথা আরও স্পষ্ট হয়। ক্যাপশনের প্রথম লাইনে সবচেয়ে গুরুত্বপূর্ণ কথাটি রাখুন, কারণ অনেক জায়গায় বাকি অংশ ভাঁজ করে রাখা হয়।', en: 'Viewers decide from the title and thumbnail first, so make the two complement each other instead of repeating the same words: the main attraction large on the thumbnail, a clear promise in the title. But the promise must really be kept inside the video — if what the title says is not there, viewers leave quickly and trust in the next video falls. Counting the words in your script shows how long the video may run; cutting unnecessary parts makes the main point clearer. Put the most important line first in the caption, because in many places the rest is folded away.' })}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'প্রকাশের আগে শেষ যাচাই হিসেবে ভিডিওটি মোবাইলে ছোট পর্দায় দেখুন, শব্দ বন্ধ করে সাবটাইটেল বা ক্যাপশন পড়া যাচ্ছে কি না পরীক্ষা করুন, আর প্রজেক্ট ফাইল ও মূল ছবিগুলোর একটি অনুলিপি আলাদা জায়গায় রাখুন যাতে পরে সংশোধন বা আবার ব্যবহার করতে পারেন। রাত জেগে সম্পাদনা করলে ভুল বাড়ে, তাই ঘুমের চক্রের হিসাব করে কাজের সময় ঠিক করলে ধারাবাহিকভাবে প্রকাশ করা সহজ হয়।', en: 'As a final check before publishing, watch the video on a small phone screen, test whether subtitles or captions stay readable with the sound off, and keep a copy of the project file and original images somewhere separate so you can correct or reuse them later. Editing through the night increases mistakes, so planning work time around your sleep cycle makes publishing consistently easier.' })}</p>
    <ThinGuideSection guide={HUB_GUIDES['creator']} />
    </PageShell>
  );
}
