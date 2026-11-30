// Eduvelto — shared book card for the role dashboards (Student / Teacher /
// Guardian). Same visual language as the class dashboard BookCard
// (ClassDashboardTabs.tsx): title link, chips, chapter + question counts.
// Visual-only — no data logic lives here.

import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { Card, Chip } from './ui';
import type { Book } from '../lib/content';

export function DashboardBookCard({ book }: { book: Book }) {
  const { t } = useLanguage();
  // Whole-card clickability (1 Dec 2026, owner order): the card IS its
  // link — clicking anywhere on the card opens the book, not only the
  // title text. The title is a plain span now (same look, same dest).
  return (
    <Link to={`/library/${book.id}`} style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)' }}>
      <Card hover>
        <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--heading)', lineHeight: 1.5 }}>
          {book.title}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {book.paperCode ? <Chip>{book.paperCode}</Chip> : null}
          {book.department ? <Chip tone="outline">{book.department}</Chip> : null}
          {book.classLevel ? <Chip tone="gold">{book.classLevel}</Chip> : null}
        </div>
        <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 14 }}>
          {t({ bn: `${book.chapterCount}টি পাঠ · ${book.questionCount}টি প্রশ্ন`, en: `${book.chapterCount} lessons · ${book.questionCount} questions` })}
        </p>
      </Card>
    </Link>
  );
}
