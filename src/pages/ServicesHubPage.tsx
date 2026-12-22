// Eduvelto — Bangladesh Services hub ("সেবা"), list page (3 Dec 2026).
//
// Public, static data only (src/lib/services.ts) — zero Firestore
// reads, no login. The 50 things Bangladeshi people search for most,
// each kept separately: a service either has its own Eduvelto guide
// page, links to an existing Eduvelto tool/section, or links out to
// the official site. Route: /services under /:lang.
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import ThinLane3Guide from './ThinLane3Guide';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  SERVICE_EMERGENCY_EXTRA, SERVICE_HUB_ITEMS,
  type ServiceCategory, type ServiceHubItem,
} from '../lib/services';

type CategoryFilter = ServiceCategory | 'all';

function categoryLabel(category: CategoryFilter, lang: 'bn' | 'en'): string {
  if (category === 'all') return lang === 'bn' ? 'সবগুলো' : 'All';
  if (category === 'government') return lang === 'bn' ? 'সরকারি' : 'Government';
  if (category === 'private') return lang === 'bn' ? 'বেসরকারি' : 'Private';
  return lang === 'bn' ? 'জরুরি' : 'Emergency';
}

function categoryTone(category: ServiceCategory): 'gold' | 'navy' | 'teal-outline' {
  if (category === 'government') return 'teal-outline';
  if (category === 'emergency') return 'navy';
  return 'gold';
}

function ServiceCard({ item, lang }: { item: ServiceHubItem; lang: 'bn' | 'en' }) {
  const name = lang === 'bn' ? item.nameBn : item.nameEn;
  const desc = lang === 'bn' ? item.descBn : item.descEn;
  const body = (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>{name}</span>
        <Chip tone={categoryTone(item.category)}>{categoryLabel(item.category, lang)}</Chip>
      </div>
      <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
      {item.external ? (
        <p style={{ margin: 0, color: 'var(--link)', fontSize: 13 }}>
          {item.href.replace(/^https:\/\//, '').split('/')[0]} ↗
        </p>
      ) : null}
    </>
  );
  if (item.external) {
    return (
      <Card key={item.rank}>
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
        >
          {body}
        </a>
      </Card>
    );
  }
  return (
    <Card key={item.rank}>
      <Link to={item.href} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
        {body}
      </Link>
    </Card>
  );
}

export default function ServicesHubPage() {
  const { lang } = useLanguage();
  // The hub is bn/en only (like News) — other live languages fall back to English.
  const uiLang: 'bn' | 'en' = lang === 'bn' ? 'bn' : 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...SERVICE_HUB_ITEMS, SERVICE_EMERGENCY_EXTRA];
    return all.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (q === '') return true;
      return (
        item.nameBn.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.descBn.toLowerCase().includes(q) ||
        item.descEn.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <PageShell titleBn="সেবা" titleEn="Services" wide maxWidth={960}>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'সেবা' : 'Services' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'বাংলাদেশের মানুষ সবচেয়ে বেশি যা খোঁজে — সরকারি সেবা, বেসরকারি সেবা ও জরুরি সেবা এক জায়গায়। প্রতিটি সেবার ধাপ, কাগজপত্র ও ফি এখানে, আর আসল আবেদন অফিসিয়াল পোর্টালে।'
          : 'What Bangladeshi people search for most — government, private and emergency services in one place. Steps, documents and fees are here; the real application happens on the official portal.'}
      </p>
      <p style={{ color: 'var(--muted)', margin: '0 0 20px', fontSize: 13, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'মনে রাখবেন: সরকারি আবেদন শুধু অফিসিয়াল পোর্টালেই জমা হয় — Eduvelto আবেদন জমা নেয় না, টাকাও নেয় না।'
          : 'Remember: government applications are submitted only on the official portal — Eduvelto does not take applications or money.'}
      </p>
      <div style={{ marginBottom: 16 }}>
        <label
          htmlFor="services-search"
          style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--heading)', marginBottom: 6 }}
        >
          {lang === 'bn' ? 'সেবা খুঁজুন' : 'Search services'}
        </label>
        <input
          id="services-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'bn' ? 'যেমন: পাসপোর্ট, জমি, কর' : 'e.g. passport, land, tax'}
          style={{
            width: '100%',
            minHeight: 44,
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid var(--line)',
            fontSize: 15,
            boxSizing: 'border-box',
            background: 'var(--surface)',
            color: 'var(--heading)',
          }}
        />
      </div>
      <div
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}
        role="group"
        aria-label={lang === 'bn' ? 'বিভাগ' : 'Category'}
      >
        {(['all', 'government', 'private', 'emergency'] as const).map((c) => {
          const active = category === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c)}
              style={{
                minHeight: 40,
                padding: '8px 14px',
                borderRadius: 999,
                border: active ? '1px solid #0a3d2c' : '1px solid var(--hatch-widget-border)',
                background: active ? '#0a3d2c' : 'var(--hatch-widget-surface)',
                color: active ? '#ffffff' : 'var(--hatch-widget-text)',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {categoryLabel(c, uiLang)}
            </button>
          );
        })}
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((item) => (
          <ServiceCard key={`${item.rank}-${item.nameEn}`} item={item} lang={uiLang} />
        ))}
      </div>
      {items.length === 0 ? (
        <p style={{ marginTop: 14, color: 'var(--muted)', fontSize: 14 }}>
          {lang === 'bn' ? 'এই খোঁজে কোনো সেবা পাওয়া যায়নি।' : 'No service matches this search.'}
        </p>
      ) : null}
      <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 28, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'সতর্কতা: কোনো সেবার জন্য টাকা চাওয়া হলে বা সন্দেহজনক লিংক পেলে অফিসিয়াল সাইটে যাচাই না করে এগোবেন না। সরকারি সাইটের ঠিকানা .gov.bd দিয়ে শেষ হয় (myGov ছাড়া)।'
          : 'Caution: if anyone asks for money for a service or sends a suspicious link, do not proceed without verifying on the official site. Official government sites end in .gov.bd (except myGov).'}
      </p>
      <ThinLane3Guide cluster="hub" slug="services" />
    </PageShell>
  );
}
