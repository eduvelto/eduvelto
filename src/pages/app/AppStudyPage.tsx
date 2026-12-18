// Eduvelto app — Study screen (Phase 3.5 pilot, 18 Dec 2026).
//
// Simple reuse links into the existing online study surfaces
// (website /en/study hub, class study, library, guides, English
// course). Online-only by design: study content lives on
// eduvelto.com, nothing is bundled or cached here. The /app family
// is robots-disallowed and carries the noindex fallback SEO.

const LINKS = [
  { href: '/en/study', label: 'Study hub', desc: 'Class study, books, guides and English — one starting point.' },
  { href: '/en/class', label: 'Study by class', desc: 'Pick your class level and start reading.' },
  { href: '/en/library', label: 'Digital Library', desc: 'Read books by class and subject.' },
  { href: '/en/guides', label: 'Study Guides', desc: 'In-depth guides by topic.' },
  { href: '/en/learn', label: 'Lessons and Guides', desc: 'Preparation guides and lessons.' },
  { href: '/en/english-course', label: 'English Course', desc: 'Learn and practise English step by step.' },
  { href: '/en/dictionary', label: 'Dictionary', desc: 'Word meanings, pronunciation and examples.' },
  { href: '/en/learn/practice', label: 'Chapter Practice', desc: 'Practise chapter by chapter with explanations.' },
  { href: '/en/exam', label: 'Exams', desc: 'Model tests and MCQ exams — log in to take an exam.' },
  { href: '/en/question-maker', label: 'Question Maker', desc: 'Build chapter-wise question papers.' },
];

export default function AppStudyPage() {
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '20px 16px 96px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px', color: '#0f172a' }}>Study</h1>
      <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.7, color: '#475569' }}>
        Learn Without Limits, Grow Beyond Horizons. Study pages open online on Eduvelto —
        an internet connection is needed to read them.
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            style={{
              display: 'block',
              padding: '14px 16px',
              borderRadius: 16,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              textDecoration: 'none',
            }}
          >
            <span style={{ display: 'block', fontWeight: 800, fontSize: 16, color: '#0a3d2c' }}>
              {link.label}
            </span>
            <span style={{ display: 'block', marginTop: 4, fontSize: 13, lineHeight: 1.6, color: '#475569' }}>
              {link.desc}
            </span>
          </a>
        ))}
      </div>
    </main>
  );
}
