// Eduvelto — AI-checked badge (30 Nov 2026, owner order 07:08).
//
// Renders the DISTINCT "AI-যাচাইকৃত" / "AI-checked" badge for a
// Practice question that passed the strict AI check. Deliberately
// separate from the Verified badge: teal outline (never the
// Verified green/gold fill), an explicit "AI" qualifier in both
// languages, and its own caveat ("AI যাচাই করেছে — শিক্ষক যাচাই
// নয়"). This component imports ONLY from
// src/lib/aiCheckedStatus.ts — it must never import or reuse any
// Verified-badge component, and no Verified component may import
// aiCheckedStatus.ts.
import { AI_CHECKED_BADGE } from '../lib/aiCheckedStatus';
import { Chip } from './ui';

export function AiCheckedBadge({ lang }: { lang: 'bn' | 'en' }) {
  return (
    <Chip
      tone="teal-outline"
      title={lang === 'bn' ? AI_CHECKED_BADGE.caveatBn : AI_CHECKED_BADGE.caveatEn}
    >
      {lang === 'bn' ? AI_CHECKED_BADGE.labelBn : AI_CHECKED_BADGE.labelEn}
    </Chip>
  );
}
