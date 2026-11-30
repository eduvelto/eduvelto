// Eduvelto — one dictionary word page (Dictionary v1, 30 Nov 2026).
//
// Route (see INTEGRATION.md): /:lang/dictionary/<word>.
// Renders the entry's English definition, Bangla meaning, example
// sentence and pronunciation (IPA) when the entry carries one.
// The word comes from the URL slug and is looked up in
// src/lib/dictionary.ts — an unknown slug renders the honest
// not-found state, never a guessed entry.
//
// HONESTY: the verification badge comes ONLY from the verification
// overlay (src/lib/dictionaryWorld.ts) — a word shows "যাচাইকৃত" only
// when it sits in a verification batch; every other word shows the
// "যাচাই হয়নি — AI-খসড়া" badge. A missing field is omitted, never invented.

import { Link, useParams } from 'react-router-dom';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { UnreviewedCaveat, VerificationBadge } from '../components/dictionary/VerificationBadge';
import { LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import {
  verificationRecordFor,
  verificationStatusFor,
} from '../lib/dictionaryWorld';
import {
  dictionaryNeighbours,
  dictionaryPosLabel,
  dictionaryWordBySlug,
  dictionaryWordPath,
  type DictionaryWord,
} from '../lib/dictionary';

function WordBody({ entry }: { entry: DictionaryWord }) {
  const { lang } = useLanguage();
  const { prev, next } = dictionaryNeighbours(entry.w);
  // Status comes ONLY from the verification overlay: 'verified' only
  // when the word sits in a verification batch, 'unreviewed' otherwise.
  const status = verificationStatusFor(entry.w);
  const record = verificationRecordFor(entry.w);
  return (
    <>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: entry.w },
        ]}
      />
      <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 16px' }}>
        {lang === 'bn'
          ? 'Eduvelto — ফ্রি শিক্ষা প্ল্যাটফর্ম'
          : 'Eduvelto — Free education platform'}
      </p>
      <div
        style={{
          padding: '18px 16px',
          borderRadius: 12,
          background: 'var(--teal-soft)',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 16,
        }}
      >
        <p style={{ fontSize: 18, margin: '0 0 6px' }}>
          <strong style={{ fontSize: 24 }}>{entry.w}</strong>
          {' · '}
          <span>{dictionaryPosLabel(entry.pos, lang)}</span>
          {entry.ipa ? (
            <>
              {' · '}
              <span>{entry.ipa}</span>
            </>
          ) : null}
        </p>
        <p style={{ margin: '0 0 10px' }}>
          <VerificationBadge status={status} />
        </p>
        {status === 'verified' && record ? (
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px', lineHeight: 1.6, overflowWrap: 'anywhere' }}>
            {lang === 'bn'
              ? `যাচাই: ${record.checkedAt} · ${record.source}`
              : `Checked ${record.checkedAt} · ${record.source}`}
          </p>
        ) : null}
        <p style={{ fontSize: 16, lineHeight: 1.7, margin: '10px 0' }}>
          <strong>{lang === 'bn' ? 'অর্থ: ' : 'Meaning: '}</strong>
          {entry.bn}
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.7, margin: '10px 0' }}>
          <strong>{lang === 'bn' ? 'সংজ্ঞা: ' : 'Definition: '}</strong>
          {entry.def}
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.7, margin: '10px 0 0' }}>
          <strong>{lang === 'bn' ? 'উদাহরণ: ' : 'Example: '}</strong>
          <em>{entry.ex}</em>
        </p>
      </div>
      {status === 'unreviewed' ? <UnreviewedCaveat /> : null}
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px' }}>
        {lang === 'bn'
          ? 'এটি শেখার জন্য তৈরি একটি সাধারণ শব্দ-তালিকার ভুক্তি — সম্পূর্ণ অভিধান নয়।'
          : 'A standard learning entry from a curated wordlist — not a complete dictionary.'}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {prev ? (
          <LinkButton to={dictionaryWordPath(prev.w)} variant="outline">
            {lang === 'bn' ? `← আগের শব্দ: ${prev.w}` : `← Previous word: ${prev.w}`}
          </LinkButton>
        ) : null}
        {next ? (
          <LinkButton to={dictionaryWordPath(next.w)} variant="outline">
            {lang === 'bn' ? `পরের শব্দ: ${next.w} →` : `Next word: ${next.w} →`}
          </LinkButton>
        ) : null}
        <LinkButton to="/dictionary" variant="primary">
          {lang === 'bn' ? 'সব শব্দ দেখুন' : 'Browse all words'}
        </LinkButton>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        {lang === 'bn' ? 'শব্দটি শুনতে চাইলে: ' : 'To hear the word: '}
        <a href={langUrl('/tools/text-to-speech', lang)}>
          {lang === 'bn' ? 'টেক্সট টু স্পিচ →' : 'Text to Speech →'}
        </a>
        {' · '}
        <Link to={langUrl('/tools/dictionary', lang)}>
          {lang === 'bn' ? 'অভিধান টুলে খুঁজুন' : 'Search in the Dictionary tool'}
        </Link>
      </p>
    </>
  );
}

export default function DictionaryWordPage() {
  const { lang } = useLanguage();
  const { word } = useParams<{ word: string }>();
  const entry = dictionaryWordBySlug(word ?? '');
  if (!entry) {
    return (
      <PageShell
        titleBn="শব্দ পাওয়া যায়নি"
        titleEn="Word not found"
      >
        <EmptyState
          bn="এই ঠিকানায় কোনো শব্দ নেই। অভিধানের তালিকা থেকে একটি সাধারণ শব্দ বেছে নিন।"
          en="There is no word at this address. Pick a common word from the dictionary list."
        />
        <LinkButton to="/dictionary" variant="primary">
          {lang === 'bn' ? 'অভিধান দেখুন' : 'Browse the dictionary'}
        </LinkButton>
      </PageShell>
    );
  }
  return (
    <PageShell titleBn={`${entry.w} — ${entry.bn}`} titleEn={`${entry.w} — ${entry.bn}`}>
      <WordBody entry={entry} />
    </PageShell>
  );
}
