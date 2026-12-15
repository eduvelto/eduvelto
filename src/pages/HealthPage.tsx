import { useEffect, useState } from 'react';
import { Link } from '../components/LangLink';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { strings } from '../i18n/strings';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell } from '../components/PageShell';
import { AccuracyNote, HealthDisclaimer } from '../components/HealthDisclaimer';

// Eduvelto Health hub (Health v1). The 'health' feature flag in
// settings/features (owner-controlled) gates the section: if the owner
// has turned it off, the hub says so instead of showing the cards.
// Missing flag document = enabled (the section is built now; the flag
// note in lib/admin.ts said "turning it on does nothing — the health
// section is not built yet", which is no longer true).
// (ui/premium-polish: icon cards, skeleton while the flag loads.)

const CARDS = [
  { to: '/health/medicines', key: 'medicinesTitle' as const, icon: '✚', desc: 'ঔষধের ব্যবহার, পার্শ্বপ্রতিক্রিয়া ও সতর্কতা', descEn: 'Medicine uses, side effects and warnings' },
  { to: '/health/diseases', key: 'diseasesTitle' as const, icon: '◉', desc: 'রোগের লক্ষণ, কারণ ও করণীয়', descEn: 'Disease symptoms, causes and what to do' },
  { to: '/health/doctors', key: 'doctorsTitle' as const, icon: '⚕', desc: 'চিকিৎসকদের তথ্য ও যোগাযোগ', descEn: 'Doctor information and contact' },
  { to: '/health/hospitals', key: 'hospitalsTitle' as const, icon: '⌂', desc: 'হাসপাতাল ও স্বাস্থ্যসেবা কেন্দ্র', descEn: 'Hospitals and health centres' },
  { to: '/health/report', key: 'reportTitle' as const, icon: '✎', desc: 'স্বাস্থ্য সমস্যা জানান', descEn: 'Report a health issue' },
];

export default function HealthPage() {
  const h = strings.health;
  const { lang, t } = useLanguage();
  // The feature flag defaults to enabled (missing document = enabled,
  // and a failing read must not hide health info). The hub renders
  // immediately; the flag is checked in the background and only swaps
  // in the disabled message when the owner has explicitly turned the
  // section off. Previously the whole hub waited behind a skeleton
  // for this one settings read, so a slow connection saw an empty
  // page (website audit, 24 Nov 2026 — Worker C's "/health is EMPTY"
  // was that skeleton state, not a missing page).
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!db) return;
        const snap = await getDoc(doc(db, 'settings', 'features'));
        if (!cancelled && snap.exists()) {
          setEnabled(snap.data()['health'] !== false);
        }
      } catch {
        // Flag read failing must not hide health info: default enabled.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!enabled) {
    return (
      <PageShell titleBn={h.title.bn} titleEn={h.title.en}>
        <HealthDisclaimer />
        <p>{t({ bn: 'স্বাস্থ্য বিভাগটি বর্তমানে অ্যাডমিন বন্ধ রেখেছেন।', en: 'The Health section is currently turned off by the admin.' })}</p>
      </PageShell>
    );
  }

  return (
    <PageShell titleBn={h.title.bn} titleEn={h.title.en}>
      <HealthDisclaimer />
      <p>{t(h.hubIntro)}</p>
      <AccuracyNote />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginTop: 20 }}>
        {CARDS.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="ev-card ev-card-hover"
            style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)' }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'var(--hover)',
                color: 'var(--link)',
                fontSize: 22,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              {c.icon}
            </span>
            <strong style={{ display: 'block', fontSize: 16 }}>{t(h[c.key])}</strong>
            <span style={{ display: 'block', color: 'var(--muted)', fontSize: 14, marginTop: 8 }}>
              {lang === 'bn' ? c.desc : c.descEn}
            </span>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
