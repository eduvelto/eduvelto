// Eduvelto — Verified Answers Hub (Day 4, 1 Dec 2026).
//
// Public, static data only (src/lib/verifiedAnswers.ts) — zero
// Firestore reads, no login. Every answer carries its official
// source link + verification date; nothing here is an unverified
// AI answer. Route: /verified-answers under /:lang.
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { VERIFIED_ANSWERS, verifiedAnswerPath } from '../lib/verifiedAnswers';

export default function VerifiedAnswersHubPage() {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VERIFIED_ANSWERS;
    return VERIFIED_ANSWERS.filter((a) =>
      [a.questionBn, a.questionEn, a.categoryBn, a.categoryEn, a.answerBn[0], a.answerEn[0]]
        .join(' ').toLowerCase().includes(q),
    );
  }, [query]);
  const categories = [...new Set(filtered.map((a) => (lang === 'bn' ? a.categoryBn : a.categoryEn)))];
  return (
    <PageShell titleBn="যাচাইকৃত উত্তর" titleEn="Verified Answers" wide maxWidth={960}>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'যাচাইকৃত উত্তর' : 'Verified Answers' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'যে প্রশ্নগুলোর উত্তর খুঁজে পাওয়া কঠিন — সেগুলোর যাচাইকৃত উত্তর। প্রতিটি উত্তরের সঙ্গে আছে অফিসিয়াল উৎসের লিংক ও যাচাইয়ের তারিখ। যাচাই হয়নি এমন উত্তর এখানে নেই।'
          : 'Verified answers to the questions that are hard to find answers for. Every answer carries its official source link and verification date. No unverified answer is published here.'}
      </p>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={lang === 'bn' ? 'উত্তর খুঁজুন…' : 'Search answers…'}
        aria-label={lang === 'bn' ? 'উত্তর খুঁজুন' : 'Search answers'}
        style={{ width: '100%', boxSizing: 'border-box', padding: '12px 16px', borderRadius: 12, border: '2px solid var(--line)', background: 'var(--card)', color: 'var(--ink)', fontSize: 15, marginBottom: 20 }}
      />
      {filtered.length === 0 && (
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>
          {lang === 'bn' ? 'এই খোঁজে কোনো উত্তর পাওয়া যায়নি। অন্য শব্দে চেষ্টা করুন।' : 'No answer matches this search. Try different words.'}
        </p>
      )}
      {categories.map((cat) => (
        <section key={cat} style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 12px' }}>{cat}</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {filtered.filter((a) => (lang === 'bn' ? a.categoryBn : a.categoryEn) === cat).map((a) => (
              <Card key={a.slug}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                    <Link to={verifiedAnswerPath(a.slug)}>{lang === 'bn' ? a.questionBn : a.questionEn}</Link>
                  </span>
                  <Chip tone="gold">{lang === 'bn' ? 'যাচাইকৃত ✓' : 'Verified ✓'}</Chip>
                </div>
                <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? a.answerBn[0] : a.answerEn[0]}
                </p>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
                  {lang === 'bn' ? 'উৎস: ' : 'Source: '}
                  <a href={a.sourceUrl} target="_blank" rel="noreferrer">
                    {lang === 'bn' ? a.sourceNameBn : a.sourceNameEn}
                  </a>
                  {' · '}
                  {lang === 'bn' ? `যাচাই: ${a.verifiedDate}` : `Verified: ${a.verifiedDate}`}
                </p>
              </Card>
            ))}
          </div>
        </section>
      ))}
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 8 }}>
        {lang === 'bn'
          ? 'কোনো উত্তরে ভুল দেখলে বা নতুন প্রশ্নের উত্তর চাইলে '
          : 'If you spot an error in an answer or want an answer to a new question, '}
        <Link to="/support">{lang === 'bn' ? 'সাপোর্টে জানান' : 'tell us via support'}</Link>
        {lang === 'bn' ? '।' : '.'}
      </p>
    </PageShell>
  );
}
