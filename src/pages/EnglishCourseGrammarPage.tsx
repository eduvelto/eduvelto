// Eduvelto — English Grammar hub (Day 3, 1 Dec 2026).
//
// Assembles grammar the site already teaches (Level 1 lessons 7–8,
// Level 2 lessons 1–3, the English grammar basics guide) into one
// hub and adds the first real practice sets — 6 MCQs per topic
// with explanations, answered on the page. No dummy lessons:
// every topic links to real content and carries real practice.
// Static data only (src/lib/englishGrammar.ts) — zero Firestore
// reads, no login. Route: /english-course/grammar under /:lang.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { GRAMMAR_TOPICS } from '../lib/englishGrammar';

export default function EnglishCourseGrammarPage() {
  const { lang } = useLanguage();
  // answers[topicId][questionIndex] = chosen option index.
  const [answers, setAnswers] = useState<Record<string, Record<number, number>>>({});

  return (
    <PageShell titleBn="ইংরেজি ব্যাকরণ" titleEn="English Grammar" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'ব্যাকরণ' : 'Grammar' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'কোর্সের পাঠ ও গাইডে ছড়িয়ে থাকা ব্যাকরণ এক জায়গায় — প্রতিটি বিষয়ে সংক্ষিপ্ত ব্যাখ্যা, পাঠের লিংক ও অনুশীলনী প্রশ্ন। প্রশ্নের উত্তর দিলে সঙ্গে সঙ্গে সঠিক উত্তর ও ব্যাখ্যা দেখানো হয়।'
          : 'The grammar taught across the course lessons and guides, in one place — each topic has a short explanation, links to the lessons, and practice questions. Answer a question and the correct answer and explanation appear at once.'}
      </p>
      <div style={{ display: 'grid', gap: 20 }}>
        {GRAMMAR_TOPICS.map((topic) => (
          <Card key={topic.id}>
            <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>
              {lang === 'bn' ? topic.titleBn : topic.titleEn}
            </h2>
            <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
              {lang === 'bn' ? topic.summaryBn : topic.summaryEn}
            </p>
            <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.8 }}>
              {topic.links.map((link, li) => (
                <span key={link.to}>
                  {li > 0 ? ' · ' : ''}
                  <Link to={link.to}>{lang === 'bn' ? link.labelBn : link.labelEn}</Link>
                </span>
              ))}
            </p>
            <h3 style={{ fontSize: 16, margin: '0 0 10px', color: 'var(--heading)' }}>
              {lang === 'bn' ? 'অনুশীলনী' : 'Practice'}
            </h3>
            <div style={{ display: 'grid', gap: 12 }}>
              {topic.practice.map((q, qi) => {
                const chosen = answers[topic.id]?.[qi];
                const answered = chosen !== undefined;
                return (
                  <div key={qi}>
                    <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 15 }}>
                      {qi + 1}. {lang === 'bn' ? q.questionBn : q.questionEn}
                    </div>
                    <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                      {q.options.map((opt, oi) => {
                        const isAnswer = answered && oi === q.answerIndex;
                        const isChosenWrong = answered && oi === chosen && oi !== q.answerIndex;
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setAnswers((a) => ({
                                ...a,
                                [topic.id]: { ...(a[topic.id] ?? {}), [qi]: oi },
                              }))
                            }
                            style={{
                              textAlign: 'left',
                              padding: '8px 12px',
                              borderRadius: 8,
                              border: isAnswer
                                ? '2px solid green'
                                : isChosenWrong
                                  ? '2px solid red'
                                  : chosen === oi
                                    ? '2px solid var(--hatch-widget-accent, #1a73e8)'
                                    : '1px solid var(--hatch-widget-border, #ccc)',
                              background: isAnswer ? '#e6f4ea' : isChosenWrong ? '#fce8e6' : 'transparent',
                              cursor: answered ? 'default' : 'pointer',
                              fontSize: 14,
                            }}
                          >
                            {String.fromCharCode(65 + oi)}. {opt}
                            {isAnswer ? (lang === 'bn' ? ' ✓ সঠিক' : ' ✓ Correct') : ''}
                            {isChosenWrong ? (lang === 'bn' ? ' ✗ ভুল' : ' ✗ Wrong') : ''}
                          </button>
                        );
                      })}
                    </div>
                    {answered ? (
                      <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
                        {lang === 'bn' ? `ব্যাখ্যা: ${q.explanationBn}` : `Explanation: ${q.explanationEn}`}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 24 }}>
        <LinkButton to="/english-course" variant="primary">
          {lang === 'bn' ? 'ইংরেজি কোর্সে ফিরে যান' : 'Back to the English Course'}
        </LinkButton>
      </div>
    </PageShell>
  );
}
