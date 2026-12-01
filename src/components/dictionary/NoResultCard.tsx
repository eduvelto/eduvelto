// Eduvelto — honest no-result card (Master Spec).
//
// Shown when a word is NOT in the dictionary. It NEVER pretends the
// word exists and NEVER fabricates a meaning. It shows, in order:
// alt spellings (none recorded yet — said honestly), the inflected
// form it resolves to (e.g. "running" → "run"), related terms,
// spelling corrections, and the Missing Word Submission link.

import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import type { NoResultGuidance } from '../../lib/dictionarySearch';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import { dictButtonPrimaryStyle, dictCardStyle } from './dictionaryStyles';

export function NoResultCard({
  query,
  guidance,
}: {
  query: string;
  guidance: NoResultGuidance;
}) {
  const { lang, t } = useLanguage();
  const hasAnything =
    guidance.altSpellings.length > 0 ||
    Boolean(guidance.inflectedBase) ||
    guidance.related.length > 0 ||
    guidance.corrections.length > 0;
  return (
    <section style={dictCardStyle} aria-live="polite">
      <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
        {t({
          bn: `“${query}” — যাচাই করা কোনো ভুক্তি পাওয়া যায়নি`,
          en: `“${query}” — no verified entry found`,
        })}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
        {t({
          bn: 'এই শব্দটি এখনো আমাদের অভিধানে নেই। আমরা অর্থ বানিয়ে দিই না — নিচের পরামর্শগুলো দেখুন, অথবা শব্দটি জমা দিন যাতে যাচাইয়ের পর যোগ করা যায়।',
          en: 'This word is not in our dictionary yet. We do not invent meanings — see the suggestions below, or submit the word so it can be added after review.',
        })}
      </p>
      {!hasAnything ? (
        <p style={{ fontSize: 15, lineHeight: 1.7 }}>
          {t({
            bn: 'এই শব্দের কাছাকাছি কোনো শব্দও তালিকায় পাওয়া যায়নি।',
            en: 'No close word was found in the list either.',
          })}
        </p>
      ) : null}
      {guidance.inflectedBase ? (
        <p style={{ fontSize: 15, lineHeight: 1.7 }}>
          {t({
            bn: 'এটি একটি রূপান্তরিত রূপ হতে পারে — মূল শব্দ: ',
            en: 'This may be an inflected form — the base word is: ',
          })}
          <Link to={langUrl(dictionaryWordPath(guidance.inflectedBase.w), lang)}>
            <strong>{guidance.inflectedBase.w}</strong>
          </Link>
          {` — ${guidance.inflectedBase.bn}`}
        </p>
      ) : null}
      {guidance.corrections.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>
            {t({ bn: 'আপনি কি এগুলোর একটি বোঝাতে চেয়েছেন?', en: 'Did you mean one of these?' })}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {guidance.corrections.map(({ entry }) => (
              <Link
                key={entry.w}
                to={langUrl(dictionaryWordPath(entry.w), lang)}
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--line)',
                  background: 'var(--card)',
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                <strong>{entry.w}</strong>
                {` — ${entry.bn}`}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      {guidance.related.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>
            {t({ bn: 'সম্পর্কিত শব্দ', en: 'Related words' })}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {guidance.related.map((entry) => (
              <Link
                key={entry.w}
                to={langUrl(dictionaryWordPath(entry.w), lang)}
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--line)',
                  background: 'var(--card)',
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                <strong>{entry.w}</strong>
                {` — ${entry.bn}`}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '14px 0' }}>
        {t({
          bn: 'বিকল্প বানান: এখনো কোনো তথ্য নেই। জমা দেওয়া শব্দ যাচাই করে অনুমোদনের পরেই অভিধানে যোগ হয়।',
          en: 'Alternative spellings: none recorded yet. Submitted words join the dictionary only after review and approval.',
        })}
      </p>
      <Link to={langUrl('/dictionary/submit-word', lang)} style={{ ...dictButtonPrimaryStyle, display: 'inline-block', textDecoration: 'none' }}>
        {t({ bn: 'শব্দটি জমা দিন →', en: 'Submit this word →' })}
      </Link>
    </section>
  );
}
