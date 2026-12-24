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
import ThinGuideSection from '../../components/ThinGuideSection';
import { SPEAK_GUIDES } from '../../lib/thinLane5Guides';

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
    descBn: 'প্রশ্নের উত্তর দিয়ে ধাপ খুলতে থাকো।',
    descEn: 'Answer questions to unlock each step.',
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
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={96} accessory={state.activeAccessory} />
        <p style={{ flex: 1, minWidth: 220, fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
          {lang === 'bn'
            ? 'খেলতে খেলতে শেখা — প্রতিটি সঠিক উত্তরে ২ XP। সব খেলার বিষয়বস্তু পাঠ ও প্রশ্ন থেকে নেওয়া।'
            : 'Learn by playing — 2 XP per correct answer. Every game uses lesson and question content only.'}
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
            <LinkButton
              to={`/english-course/speak/games/${g.slug}`}
              variant="primary"
              ariaLabel={lang === 'bn' ? `${g.titleBn} খেলো` : `Play ${g.titleEn}`}
            >
              {lang === 'bn' ? 'খেলো' : 'Play'}
            </LinkButton>
          </Card>
        ))}
      </div>
      <h2 style={{ fontSize: 19, margin: '28px 0 8px', color: 'var(--heading)' }}>
        {lang === 'bn' ? 'কোন খেলা কখন খেলবেন' : 'Which game to play, and when'}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{lang === 'bn' ? 'প্রতিটি খেলা আলাদা দক্ষতা অনুশীলন করায়। নতুন শব্দ শিখতে শব্দ মেলানো ও বানান চ্যালেঞ্জ ভালো, বাক্যের গঠন বুঝতে বাক্য গঠন, আর শোনার অভ্যাস গড়তে শুনে বেছে নাও। দ্রুত প্রশ্ন দৌড় ও শব্দ ধরা সময়ের চাপে উত্তর দেওয়ার অভ্যাস তৈরি করে — এগুলো তখনই খেলুন যখন শব্দগুলো আগে থেকে চেনা। একদিনে সব খেলা শেষ করার চেয়ে প্রতিদিন অল্প সময় ধরে দুই-তিনটি খেলা ঘুরিয়ে খেললে শেখা বেশি দিন মনে থাকে।' : 'Each game practises a different skill. Word Matching and Spelling Challenge are good for new vocabulary, Sentence Builder for understanding sentence structure, and Listen & Choose for building a listening habit. Speed Quiz Race and Word Catch train you to answer under time pressure — play those once the words are already familiar. Rotating two or three games for a short session every day is remembered longer than finishing every game in one day.'}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{lang === 'bn' ? 'ভুল উত্তর পেলে সেটি এড়িয়ে যাবেন না। সঠিক উত্তরটি মুখে একবার বলুন, তারপর খাতায় শব্দ বা বাক্যটি লিখে রাখুন। পরের দিন খেলা শুরুর আগে সেই লেখাগুলো একবার দেখে নিন — নিজের ভুল থেকে শেখাই সবচেয়ে দ্রুত এগোনোর উপায়। খেলা পাঠের বিকল্প নয়; পাঠে শেখা বিষয় খেলায় অনুশীলন করলেই তা ব্যবহারের অভ্যাসে পরিণত হয়।' : 'Do not skip past a wrong answer. Say the correct answer out loud once, then write the word or sentence in a notebook. Look over those notes before playing the next day — learning from your own mistakes is the fastest way forward. Games are not a substitute for lessons; practising in a game what a lesson taught is what turns it into a usable habit.'}</p>
      <ThinGuideSection guide={SPEAK_GUIDES['games']} />
    </PageShell>
  );
}
