// Eduvelto — World Dictionary 12-tab shell (Master Spec).
//
// The tab bar every dictionary page renders: 12 tabs, deep green +
// gold, responsive (wraps on small screens). Tabs link to their own
// routes (see DICTIONARY_TABS) — a 'coming' tab is never a dead link:
// it opens its page, which states plainly what is coming and what
// already works.
//
// ROUTING NOTE: these are static routes under /dictionary/* and rank
// above B2's dynamic /dictionary/:word route. The 'history' tab lives
// at /dictionary/my-history so /dictionary/history keeps resolving to
// the word page for "history".

import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import {
  DICTIONARY_BRAND,
  DICTIONARY_TABS,
  type DictionaryTabId,
} from '../../lib/dictionaryWorld';

const STATUS_DOT: Record<string, { bg: string; labelEn: string; labelBn: string }> = {
  live: { bg: '#1E7D32', labelEn: 'Live', labelBn: 'চালু' },
  starter: { bg: '#D9A441', labelEn: 'Starter', labelBn: 'শুরু' },
  coming: { bg: '#9E9E9E', labelEn: 'Coming', labelBn: 'আসছে' },
};

export function DictionaryTabs({ active }: { active: DictionaryTabId }) {
  const { lang } = useLanguage();
  return (
    <nav
      aria-label={lang === 'bn' ? 'অভিধান বিভাগ' : 'Dictionary sections'}
      className="ev-dict-tabs"
    >
      {DICTIONARY_TABS.map((tab) => {
        const isActive = tab.id === active;
        const dot = STATUS_DOT[tab.status];
        return (
          <Link
            key={tab.id}
            to={langUrl(tab.path, lang)}
            aria-current={isActive ? 'page' : undefined}
            className="ev-dict-tab"
          >
            <span className="ev-dict-tab-icon" aria-hidden="true">{tab.icon}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {lang === 'bn' ? tab.labelBn : tab.labelEn}
              <span
                className="ev-dict-dot"
                title={lang === 'bn' ? dot.labelBn : dot.labelEn}
                aria-label={lang === 'bn' ? dot.labelBn : dot.labelEn}
                style={{ background: isActive ? DICTIONARY_BRAND.gold : dot.bg }}
              />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/** One-line status legend shown under the tab bar on the hub. */
export function DictionaryTabLegend() {
  const { lang } = useLanguage();
  return (
    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.6 }}>
      {lang === 'bn'
        ? 'সবুজ বিন্দু = চালু, সোনালি = শুরুর সংস্করণ, ধূসর = আসছে (তথ্য এলে চালু হবে)।'
        : 'Green dot = live, gold = starter version, grey = coming (goes live when its data arrives).'}
    </p>
  );
}
