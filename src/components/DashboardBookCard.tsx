// Eduvelto — shared book card for the role dashboards (Student / Teacher /
// Guardian). Same visual language as the class dashboard BookCard
// (ClassDashboardTabs.tsx): title link and chips. No displayed
// counts (owner no-numbers rule, 1 Dec 2026).
// Visual-only — no data logic lives here.

import { Link } from 'react-router-dom';
import { Card, Chip } from './ui';
import type { Book } from '../lib/content';

export function DashboardBookCard({ book }: { book: Book }) {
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
          {book.paperCode ? <Chip className="ev-chip-wrap">{book.paperCode}</Chip> : null}
          {book.department ? <Chip tone="outline">{book.department}</Chip> : null}
          {book.classLevel ? <Chip tone="gold">{book.classLevel}</Chip> : null}
        </div>
      </Card>
    </Link>
  );
}
