// Eduvelto — tool category hub page (17 Dec 2026).
//
// /:lang/tools/<category-hub-slug> — one landing page per tool
// category (see lib/toolCategoryHubs.ts for copy). Explains which
// tool fits which job, lists every live tool in the category from
// TOOLS_META with a client-side filter, and links sibling hubs.
// The tools themselves stay on their own pages; nothing here
// duplicates tool logic.

import { useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { Breadcrumb } from '../components/Breadcrumb';
import { EmptyState, PageShell } from '../components/PageShell';
import { ToolIcon } from '../components/ToolIcon';
import { useLanguage } from '../i18n/LanguageContext';
import { TOOLS_META, toolBySlug, type ToolMeta } from '../lib/toolsMeta';
import {
  TOOL_CATEGORY_HUBS,
  toolCategoryHubBySlug,
} from '../lib/toolCategoryHubs';
import { faqPageJsonLd } from '../lib/toolSeo';
import { SITE_URL, langUrl } from '../lib/langRouting';
import { toolDisplayName } from './tools/toolPageShell';
import { isHubDelistedToolSlug } from '../lib/riskyTools';

function matchesQuery(tool: ToolMeta, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase().replace(/-/g, ' ');
  if (q === '') return true;
  const haystack = [
    tool.titleBn,
    tool.titleEn,
    tool.descriptionBn,
    tool.descriptionEn,
    tool.slug.replace(/-/g, ' '),
    toolDisplayName(tool),
  ]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export default function ToolCategoryHubPage({ hubSlug }: { hubSlug: string }) {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';
  const hub = toolCategoryHubBySlug(hubSlug);
  const [query, setQuery] = useState('');

  // Risky tools (owner decision 20 Dec 2026) are delinked from
  // category hubs too — all-tools list, category search and the
  // "which tool for which job" task cards below.
  const tools = useMemo(
    () =>
      hub
        ? TOOLS_META.filter(
            (tool) =>
              hub.categories.includes(tool.category) &&
              !isHubDelistedToolSlug(tool.slug) &&
              matchesQuery(tool, query),
          )
        : [],
    [hub, query],
  );

  if (!hub) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState bn="এই ঠিকানায় কোনো টুলের বিভাগ নেই।" en="There is no tool category at this address." />
        <p>
          <Link to="/tools" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {bn ? 'সব টুল দেখুন' : 'See all tools'}
          </Link>
        </p>
      </PageShell>
    );
  }

  const title = bn ? hub.titleBn : hub.titleEn;
  const faqJsonLd = faqPageJsonLd(
    hub.faq.map((item) => ({
      q: bn ? item.qBn : item.qEn,
      a: bn ? item.aBn : item.aEn,
    })),
    `${SITE_URL}/${lang}/tools/${hub.slug}`,
  );

  return (
    <PageShell titleBn={hub.titleBn} titleEn={hub.titleEn} wide maxWidth={1240}>
      <Breadcrumb
        items={[
          { label: bn ? 'টুলস' : 'Tools', to: '/tools' },
          { label: title },
        ]}
      />
      <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', maxWidth: 860, marginTop: 0 }}>
        {bn ? hub.introBn : hub.introEn}
      </p>

      <section aria-labelledby="category-tasks">
        <h2
          id="category-tasks"
          style={{ fontFamily: 'var(--font-head)', fontSize: 22, color: 'var(--heading)', margin: '28px 0 12px' }}
        >
          {bn ? 'কোন কাজে কোন টুল' : 'Which tool for which job'}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: 14,
          }}
        >
          {hub.tasks.map((task) => {
            if (isHubDelistedToolSlug(task.slug)) return null;
            const tool = toolBySlug(task.slug);
            if (!tool) return null;
            return (
              <Link
                key={task.slug}
                to={langUrl(`/tools/${task.slug}`, lang)}
                className="ev-card"
                style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)', minHeight: 44 }}
              >
                <ToolIcon slug={tool.slug} category={tool.category} size={40} style={{ marginBottom: 8 }} />
                <strong style={{ display: 'block', fontSize: 16, fontFamily: 'var(--font-head)' }}>
                  {toolDisplayName(tool)}
                </strong>
                <span style={{ display: 'block', color: 'var(--muted)', fontSize: 14, marginTop: 6, lineHeight: 1.55 }}>
                  {bn ? task.noteBn : task.noteEn}
                </span>
                <span style={{ display: 'block', color: 'var(--teal-text)', fontWeight: 700, fontSize: 14, marginTop: 10 }}>
                  {t({ bn: 'খুলুন →', en: 'Open →' })}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="category-tips" style={{ maxWidth: 860 }}>
        <h2
          id="category-tips"
          style={{ fontFamily: 'var(--font-head)', fontSize: 22, color: 'var(--heading)', margin: '32px 0 12px' }}
        >
          {bn ? 'ব্যবহারের আগে মনে রাখুন' : 'Before you start'}
        </h2>
        <ul style={{ margin: 0, paddingLeft: 22, fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>
          {(bn ? hub.tipsBn : hub.tipsEn).map((tip) => (
            <li key={tip} style={{ marginBottom: 6 }}>
              {tip}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="category-all-tools">
        <h2
          id="category-all-tools"
          style={{ fontFamily: 'var(--font-head)', fontSize: 22, color: 'var(--heading)', margin: '32px 0 12px' }}
        >
          {bn ? 'এই বিভাগের সব টুল' : 'All tools in this category'}
        </h2>
        <div role="search" aria-label={bn ? 'এই বিভাগের টুল খুঁজুন' : 'Search tools in this category'} style={{ maxWidth: 560, marginBottom: 16 }}>
          <label
            htmlFor="category-tool-search"
            style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
          >
            {bn ? 'এই বিভাগে টুল খুঁজুন' : 'Search tools in this category'}
          </label>
          <input
            id="category-tool-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={bn ? 'টুল খুঁজুন…' : 'Search tools…'}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              fontFamily: 'var(--font-body)',
              fontSize: 16,
              padding: '12px 16px',
              borderRadius: 12,
              border: '1px solid var(--line-strong)',
              background: 'var(--card)',
              color: 'var(--ink)',
            }}
          />
        </div>
        {tools.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>
            {bn
              ? 'এই নামে এই বিভাগে কোনো টুল পাওয়া যায়নি। সব টুলের পাতায় খুঁজে দেখুন।'
              : 'No tool in this category matches that name. Try the all-tools page.'}{' '}
            <Link to="/tools" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
              {bn ? 'সব টুল' : 'All tools'}
            </Link>
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
              gap: 12,
            }}
          >
            {tools.map((tool) => (
              <Link
                key={tool.slug}
                to={langUrl(`/tools/${tool.slug}`, lang)}
                className="ev-card"
                style={{ display: 'flex', gap: 12, alignItems: 'flex-start', textDecoration: 'none', color: 'var(--heading)', minHeight: 44 }}
              >
                <ToolIcon slug={tool.slug} category={tool.category} size={36} />
                <span>
                  <strong style={{ display: 'block', fontSize: 15, fontFamily: 'var(--font-head)' }}>
                    {toolDisplayName(tool)}
                  </strong>
                  <span style={{ display: 'block', color: 'var(--muted)', fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>
                    {bn ? tool.descriptionBn : tool.descriptionEn}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="category-faq" style={{ marginTop: 32, maxWidth: 860 }}>
        <h2
          id="category-faq"
          style={{ fontFamily: 'var(--font-head)', fontSize: 22, color: 'var(--heading)', margin: '0 0 12px' }}
        >
          {bn ? 'সাধারণ প্রশ্ন' : 'Common questions'}
        </h2>
        {hub.faq.map((item) => (
          <div key={item.qEn} style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, color: 'var(--heading)', margin: '0 0 4px' }}>
              {bn ? item.qBn : item.qEn}
            </h3>
            <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
              {bn ? item.aBn : item.aEn}
            </p>
          </div>
        ))}
      </section>

      <nav aria-label={bn ? 'অন্যান্য টুলের বিভাগ' : 'Other tool categories'} style={{ marginTop: 32 }}>
        <h2 style={{ fontFamily: 'var(--font-head)', fontSize: 20, color: 'var(--heading)', margin: '0 0 12px' }}>
          {bn ? 'অন্যান্য বিভাগ' : 'Other categories'}
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {TOOL_CATEGORY_HUBS.filter((other) => other.slug !== hub.slug).map((other) => (
            <Link
              key={other.slug}
              to={langUrl(`/tools/${other.slug}`, lang)}
              className="ev-card"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                padding: '10px 14px',
                textDecoration: 'none',
                color: 'var(--heading)',
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              {bn ? other.titleBn : other.titleEn}
            </Link>
          ))}
        </div>
      </nav>

      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
    </PageShell>
  );
}
