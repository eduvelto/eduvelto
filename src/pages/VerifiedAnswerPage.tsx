// Eduvelto — Verified Answer page (Day 4, 1 Dec 2026).
//
// One answer per route: /verified-answers/:slug under /:lang.
// The answer is chosen by the `slug` prop from the static list
// (src/lib/verifiedAnswers.ts) — an unknown slug renders the
// honest not-found card, never an invented answer. Direct answer
// first, then explanation, details, warning, what is uncertain,
// and the official source link + verification date, always visible.
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { Link } from '../components/LangLink';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { verifiedAnswerBySlug, verifiedAnswerPath, VERIFIED_ANSWERS_HUB_PATH } from '../lib/verifiedAnswers';

export default function VerifiedAnswerPage({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const data = verifiedAnswerBySlug(slug);
  if (!data) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState
          bn="এই ঠিকানায় কোনো যাচাইকৃত উত্তর নেই।"
          en="There is no verified answer at this address."
        />
        <LinkButton to={VERIFIED_ANSWERS_HUB_PATH} variant="primary">
          {lang === 'bn' ? 'সব যাচাইকৃত উত্তর' : 'All verified answers'}
        </LinkButton>
      </PageShell>
    );
  }
  const body = lang === 'en' ? data.answerEn : data.answerBn;
  const details = data.details;
  const warning = lang === 'en' ? data.warningEn : data.warningBn;
  const uncertainty = lang === 'en' ? data.uncertaintyEn : data.uncertaintyBn;
  const related = data.relatedSlugs
    .map((s) => verifiedAnswerBySlug(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  return (
    <PageShell titleBn={data.questionBn} titleEn={data.questionEn}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'যাচাইকৃত উত্তর' : 'Verified Answers', to: VERIFIED_ANSWERS_HUB_PATH },
          { label: lang === 'bn' ? data.categoryBn : data.categoryEn },
        ]}
      />
      <h1 style={{ fontSize: 24, color: 'var(--heading)', margin: '0 0 16px', lineHeight: 1.5 }}>
        {lang === 'bn' ? data.questionBn : data.questionEn}
      </h1>
      {body.map((p, i) => (
        <p
          key={i}
          style={{
            fontSize: i === 0 ? 18 : 16,
            fontWeight: i === 0 ? 600 : undefined,
            lineHeight: 1.8,
            color: i === 0 ? 'var(--heading)' : undefined,
          }}
        >
          {p}
        </p>
      ))}
      {details && details.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
            {lang === 'bn' ? 'বিস্তারিত' : 'Details'}
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15, lineHeight: 1.7 }}>
            <tbody>
              {details.map((d, i) => (
                <tr key={i} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                  <th
                    scope="row"
                    style={{ textAlign: 'left', padding: '8px 12px 8px 0', fontWeight: 600, verticalAlign: 'top' }}
                  >
                    {lang === 'bn' ? d.labelBn : d.labelEn}
                  </th>
                  <td style={{ padding: '8px 0', verticalAlign: 'top' }}>
                    {lang === 'bn' ? d.valueBn : d.valueEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
      {warning ? (
        <AlertBox tone="info">
          <strong>{lang === 'bn' ? 'সতর্কতা —' : 'Caution —'}</strong> {warning}
        </AlertBox>
      ) : null}
      {uncertainty ? (
        <>
          <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
            {lang === 'bn' ? 'যা নিশ্চিত নয়' : 'What is uncertain'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.8 }}>{uncertainty}</p>
        </>
      ) : null}
      <div
        style={{
          marginTop: 28,
          border: '1px solid #D9A441',
          borderRadius: 10,
          padding: '14px 16px',
          background: 'var(--amber-soft)',
        }}
      >
        <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.8 }}>
          <strong>{lang === 'bn' ? 'উৎস: ' : 'Source: '}</strong>
          <a href={data.sourceUrl} target="_blank" rel="noreferrer">
            {lang === 'bn' ? data.sourceNameBn : data.sourceNameEn}
          </a>
        </p>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
          {lang === 'bn'
            ? `এই উত্তরটি অফিসিয়াল উৎসের সঙ্গে মিলিয়ে যাচাই করা হয়েছে — যাচাইয়ের তারিখ: ${data.verifiedDate}। উৎসের তথ্য বদলালে এই উত্তরও হালনাগাদ করা হবে।`
            : `This answer was checked against the official source — verified on: ${data.verifiedDate}. If the source changes, this answer will be updated too.`}
        </p>
      </div>
      {related.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
            {lang === 'bn' ? 'সম্পর্কিত উত্তর' : 'Related answers'}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {related.map((r, i) => (
              <LinkButton key={r.slug} to={verifiedAnswerPath(r.slug)} variant={i === 0 ? 'primary' : 'outline'}>
                {lang === 'bn' ? r.questionBn : r.questionEn}
              </LinkButton>
            ))}
          </div>
        </>
      ) : null}
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 24 }}>
        {lang === 'bn' ? 'কোনো ভুল দেখলে ' : 'If you spot an error, '}
        <Link to="/support">{lang === 'bn' ? 'সাপোর্টে জানান' : 'tell us via support'}</Link>
        {lang === 'bn' ? '।' : '.'}
      </p>
    </PageShell>
  );
}
