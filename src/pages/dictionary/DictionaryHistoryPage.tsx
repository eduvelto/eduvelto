// Eduvelto — Word History tab (Master Spec).
//
// The words this visitor looked up from the dictionary hub and tabs,
// newest first. Local only (this device) — no account, no server, no
// tracking. A "Clear history" button removes it all. Lookups made on
// B2's word pages directly are not recorded here (that page cannot be
// edited by this worker); the page says so.

import { useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import {
  clearWordHistory,
  loadWordHistory,
  type HistoryEntry,
} from '../../lib/dictionaryHistory';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictButtonGhostStyle, dictCardStyle } from '../../components/dictionary/dictionaryStyles';

export default function DictionaryHistoryPage() {
  const { lang, t } = useLanguage();
  const [history, setHistory] = useState<readonly HistoryEntry[]>(() => loadWordHistory());

  return (
    <PageShell titleBn="শব্দের ইতিহাস — আপনার খোঁজা শব্দ" titleEn="Word History — Words You Looked Up">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'শব্দের ইতিহাস' : 'Word History' },
        ]}
      />
      <DictionaryTabs active="history" />
      <section style={dictCardStyle}>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
          {t({
            bn: 'এই তালিকা শুধু এই ডিভাইসে থাকে — কোনো সার্ভারে পাঠানো হয় না। হাব ও ট্যাব থেকে খোঁজা শব্দ এখানে আসে।',
            en: 'This list stays on this device only — it is never sent to a server. Words searched from the hub and tabs appear here.',
          })}
        </p>
        {history.length === 0 ? (
          <p style={{ fontSize: 15, margin: 0 }}>
            {t({ bn: 'এখনো কোনো শব্দ খোঁজা হয়নি।', en: 'No words looked up yet.' })}
          </p>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {history.map((h) => (
                <Link
                  key={`${h.word}-${h.at}`}
                  to={langUrl(dictionaryWordPath(h.word), lang)}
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
                  <strong>{h.word}</strong>
                </Link>
              ))}
            </div>
            <button
              type="button"
              style={dictButtonGhostStyle}
              onClick={() => {
                clearWordHistory();
                setHistory([]);
              }}
            >
              {t({ bn: 'ইতিহাস মুছুন', en: 'Clear history' })}
            </button>
          </>
        )}
      </section>
    </PageShell>
  );
}
