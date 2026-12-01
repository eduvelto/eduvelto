// Eduvelto Speak — Games hub (Phase B, 1 Dec 2026).
//
// Eight genuinely playable games on verified content only:
// five learning games + three animated video-style games (HTML5/DOM,
// no video files — video-making permission exists but no video
// assets are needed for these).

import { useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Card, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { loadSpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

const GAMES: { slug: string; titleBn: string; titleEn: string; descBn: string; descEn: string }[] = [
  {
    slug: 'word-matching',
    titleBn: 'শব্দ মেলানো',
    titleEn: 'Word Matching',
    descBn: 'ইংরেজি শব্দের সঙ্গে তার বাংলা অর্থ মেলাও।',
    descEn: 'Match English words with their Bangla meanings.',
  },
  {
    slug: 'spelling',
    titleBn: 'বানান চ্যালেঞ্জ',
    titleEn: 'Spelling Challenge',
    descBn: 'এলোমেলো অক্ষর সাজিয়ে সঠিক বানান লেখো।',
    descEn: 'Arrange the jumbled letters into the right spelling.',
  },
  {
    slug: 'sentence-builder',
    titleBn: 'বাক্য গঠন',
    titleEn: 'Sentence Builder',
    descBn: 'শব্দগুলো সঠিক ক্রমে সাজিয়ে বাক্য বানাও।',
    descEn: 'Put the words in the right order to build the sentence.',
  },
  {
    slug: 'listen-choose',
    titleBn: 'শুনে বেছে নাও',
    titleEn: 'Listen & Choose',
    descBn: 'বাক্যটি শুনে সঠিক লেখাটি বেছে নাও।',
    descEn: 'Hear a sentence, then pick the right written one.',
  },
  {
    slug: 'knowledge-quest',
    titleBn: 'জ্ঞান অভিযান',
    titleEn: 'Knowledge Quest',
    descBn: 'যাচাইকৃত প্রশ্নের উত্তর দিয়ে ধাপ খুলতে থাকো।',
    descEn: 'Answer verified questions to unlock each step.',
  },
  {
    slug: 'word-catch',
    titleBn: 'শব্দ ধরা',
    titleEn: 'Word Catch',
    descBn: 'সঠিক শব্দটি পড়ে যাওয়ার আগেই ধরে ফেলো!',
    descEn: 'Catch the right falling word before it hits the ground!',
  },
  {
    slug: 'speed-quiz',
    titleBn: 'দ্রুত প্রশ্ন দৌড়',
    titleEn: 'Speed Quiz Race',
    descBn: 'দ্রুত উত্তর দিয়ে মিঠুকে দৌড়ে এগিয়ে নাও।',
    descEn: 'Answer fast to race Mithu along the track.',
  },
  {
    slug: 'adventure-path',
    titleBn: 'অভিযান পথ',
    titleEn: 'Adventure Path',
    descBn: '১২টি থাম পেরিয়ে গুপ্তধনের কাছে পৌঁছাও।',
    descEn: 'Cross 12 stops to reach the treasure.',
  },
];

export default function SpeakGamesPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  return (
    <PageShell titleBn="খেলার ঘর" titleEn="Games" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course/speak' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={96} accessory={state.activeAccessory} />
        <p style={{ flex: 1, minWidth: 220, fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
          {lang === 'bn'
            ? 'খেলতে খেলতে শেখা — প্রতিটি সঠিক উত্তরে ২ XP। সব খেলার বিষয়বস্তু যাচাইকৃত পাঠ ও প্রশ্ন থেকে নেওয়া।'
            : 'Learn by playing — 2 XP per correct answer. Every game uses verified lesson and question content only.'}
        </p>
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {GAMES.map((g) => (
          <Card key={g.slug}>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
              {lang === 'bn' ? g.titleBn : g.titleEn}
            </div>
            <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? g.descBn : g.descEn}
            </p>
            <LinkButton to={`/english-course/speak/games/${g.slug}`} variant="primary">
              {lang === 'bn' ? 'খেলো' : 'Play'}
            </LinkButton>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
