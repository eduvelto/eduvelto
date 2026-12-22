// Eduvelto — Service guide page (3 Dec 2026).
//
// One guide per route: /services/:slug under /:lang. The guide is
// chosen by the `slug` prop from the static list (src/lib/services.ts)
// — an unknown slug renders the honest not-found card, never an
// invented guide. Steps, documents and fees + official links +
// verification date, always visible. The EN/BN toggle switches the
// guide's own language (both languages are ready for every guide).
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { SERVICES_HUB_PATH, serviceBySlug, serviceCategoryLabel } from '../lib/services';
import { serviceExtraGuideBySlug } from '../lib/thinLane3Guides';
import { ExtraGuideSections } from './ThinLane3Guide';

export default function ServicesDetailPage({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const [viewLang, setViewLang] = useState<'bn' | 'en'>(lang === 'bn' ? 'bn' : 'en');
  const data = serviceBySlug(slug);
  if (!data) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState
          bn="এই ঠিকানায় কোনো সেবার নির্দেশিকা নেই।"
          en="There is no service guide at this address."
        />
        <LinkButton to={SERVICES_HUB_PATH} variant="primary">
          {lang === 'bn' ? 'সব সেবা' : 'All services'}
        </LinkButton>
      </PageShell>
    );
  }
  const summary = viewLang === 'bn' ? data.summaryBn : data.summaryEn;
  const steps = viewLang === 'bn' ? data.stepsBn : data.stepsEn;
  const documents = viewLang === 'bn' ? data.documentsBn : data.documentsEn;
  const fees = viewLang === 'bn' ? data.feesBn : data.feesEn;
  const sourceNote = viewLang === 'bn' ? data.sourceNoteBn : data.sourceNoteEn;
  const categoryLabel = serviceCategoryLabel(data.category, viewLang);
  const extra = serviceExtraGuideBySlug(slug);
  return (
    <PageShell titleBn={data.titleBn} titleEn={data.titleEn}>
      <Breadcrumb
        items={[
          { label: viewLang === 'bn' ? 'সেবা' : 'Services', to: SERVICES_HUB_PATH },
          { label: categoryLabel },
        ]}
      />
      {/* EN/BN toggle — both languages are ready for every guide. */}
      <div
        role="group"
        aria-label={viewLang === 'bn' ? 'ভাষা বদলান' : 'Change language'}
        style={{ display: 'flex', gap: 8, margin: '0 0 16px' }}
      >
        {(['bn', 'en'] as const).map((code) => {
          const active = viewLang === code;
          return (
            <button
              key={code}
              type="button"
              aria-pressed={active}
              onClick={() => setViewLang(code)}
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                border: active ? '1px solid #0a3d2c' : '1px solid var(--hatch-widget-border)',
                background: active ? '#0a3d2c' : 'var(--hatch-widget-surface)',
                color: active ? '#ffffff' : 'var(--hatch-widget-text)',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {code === 'bn' ? 'বাংলা' : 'English'}
            </button>
          );
        })}
      </div>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 16px' }}>{summary}</p>
      <p
        style={{
          fontSize: 14,
          lineHeight: 1.7,
          margin: '0 0 20px',
          padding: '12px 14px',
          borderRadius: 10,
          background: 'var(--teal-soft)',
          color: 'var(--heading)',
        }}
      >
        {viewLang === 'bn'
          ? 'আসল আবেদন অফিসিয়াল পোর্টালেই করতে হবে — Eduvelto আবেদন জমা নেয় না, টাকাও নেয় না। নিচের অফিসিয়াল লিংকে গিয়ে আবেদন করুন।'
          : 'The real application must be made on the official portal — Eduvelto does not take applications or money. Apply through the official link below.'}
      </p>
      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>
        {viewLang === 'bn' ? 'অফিসিয়াল লিংক' : 'Official links'}
      </h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {data.officialLinks.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ev-card ev-card-hover"
            style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', padding: '12px 14px' }}
          >
            <strong style={{ display: 'block', fontSize: 15 }}>
              {viewLang === 'bn' ? link.labelBn : link.labelEn} ↗
            </strong>
            <span style={{ display: 'block', color: 'var(--link)', fontSize: 13, marginTop: 4 }}>
              {link.url.replace(/^https:\/\//, '')}
            </span>
          </a>
        ))}
      </div>
      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>
        {viewLang === 'bn' ? 'ধাপে ধাপে' : 'Step by step'}
      </h2>
      <ol style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.8 }}>
        {steps.map((step, i) => (
          <li key={i} style={{ marginBottom: 8 }}>
            {step}
          </li>
        ))}
      </ol>
      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>
        {viewLang === 'bn' ? 'প্রয়োজনীয় কাগজপত্র' : 'Required documents'}
      </h2>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.8 }}>
        {documents.map((doc, i) => (
          <li key={i} style={{ marginBottom: 6 }}>
            {doc}
          </li>
        ))}
      </ul>
      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>
        {viewLang === 'bn' ? 'ফি' : 'Fees'}
      </h2>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.8 }}>
        {fees.map((fee, i) => (
          <li key={i} style={{ marginBottom: 6 }}>
            {fee}
          </li>
        ))}
      </ul>
      {data.relatedTools.length > 0 ? (
        <>
          <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>
            {viewLang === 'bn' ? 'সংশ্লিষ্ট টুল' : 'Related tools'}
          </h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {data.relatedTools.map((tool) => (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}`}
                className="ev-card ev-card-hover"
                style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', padding: '12px 14px' }}
              >
                <strong style={{ display: 'block', fontSize: 15 }}>
                  {viewLang === 'bn' ? tool.labelBn : tool.labelEn}
                </strong>
              </Link>
            ))}
          </div>
        </>
      ) : null}
      {extra ? (
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e7e0cd',
            borderTop: '4px solid #d9a441',
            borderRadius: 16,
            padding: '20px 22px',
            color: '#1f2937',
            lineHeight: 1.75,
            marginTop: 28,
          }}
        >
          <ExtraGuideSections
            guide={extra}
            lang={viewLang}
            headingBn="আবেদনের আগে প্রস্তুতি ও সাধারণ ভুল"
            headingEn="Preparation and common mistakes"
          />
        </div>
      ) : null}
      <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 28, lineHeight: 1.7 }}>
        {sourceNote}
        {' '}
        {viewLang === 'bn' ? `তথ্য যাচাইয়ের তারিখ: ${data.verifiedDate}।` : `Facts checked on: ${data.verifiedDate}.`}
      </p>
      <p style={{ marginTop: 16 }}>
        <Link to={SERVICES_HUB_PATH}>{viewLang === 'bn' ? '← সব সেবা' : '← All services'}</Link>
      </p>
    </PageShell>
  );
}
