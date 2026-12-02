// Eduvelto Games — Brain Games hub (2 Dec 2026, owner order).
//
// Wordle + Draw a Perfect Circle. No login to play; streaks and
// best scores live in localStorage; more games follow (the
// "আমার জীবন" life simulator is the NEXT build, not this one).
// Only games that exist are listed — never a dead link.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { GAMES } from '../lib/games';

export default function GamesHubPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  return (
    <PageShell titleBn="Eduvelto Games" titleEn="Eduvelto Games" wide maxWidth={960}>
      <Breadcrumb items={[{ label: 'Eduvelto Games' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'মস্তিষ্কের খেলা — লগইন লাগে না, স্কোর আপনার ব্রাউজারেই থাকে। বন্ধুদের সঙ্গে ফলাফল শেয়ার করুন।'
          : 'Brain games — no login needed, your scores stay in your browser. Share your result with friends.'}
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {GAMES.map((g) => (
          <Card key={g.id}>
            <Link
              to={g.path}
              style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              aria-label={bn ? g.nameBn : g.nameEn}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 40, lineHeight: 1, flexShrink: 0 }} aria-hidden="true">
                  {g.icon}
                </span>
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ margin: '0 0 4px', fontSize: 19, color: 'var(--heading)' }}>
                    {bn ? g.nameBn : g.nameEn}
                  </h2>
                  <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.6, color: 'var(--muted)' }}>
                    {bn ? g.descBn : g.descEn}
                  </p>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '8px 18px',
                      borderRadius: 999,
                      background: 'var(--amber)',
                      color: '#142b3b',
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    {bn ? '▶ খেলুন' : '▶ Play'}
                  </span>
                </div>
              </div>
            </Link>
          </Card>
        ))}
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'আরও গেম আসছে — ২০৪৮, সুডোকু আর "আমার জীবন" লাইফ গেমের কাজ চলছে।'
          : 'More games are on the way — 2048, Sudoku and the "আমার জীবন" life game are being built.'}
      </p>
    </PageShell>
  );
}
