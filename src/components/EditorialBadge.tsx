// Eduvelto — editorial verification badge (owner order 28 Nov 2026,
// trust/content batch).
//
// Shown ONLY at the bottom of article (guide) pages and tool pages —
// never on question banks, books, or exam pages (verification there
// is genuinely pending). The exact wording is the owner's:
//
//   bn: 'যাচাইকৃত: Eduvelto শিক্ষা ও গবেষণা টিম — হালনাগাদ: নভেম্বর ২০২৬'
//   en: 'Verified: Eduvelto Education & Research Team — Updated: November 2026'
//
// One shared component so the wording cannot drift between the two
// page types (PublicGuidePage, ToolsDetailPage).

import { useLanguage } from '../i18n/LanguageContext';

export const EDITORIAL_BADGE_BN =
  'যাচাইকৃত: Eduvelto শিক্ষা ও গবেষণা টিম — হালনাগাদ: নভেম্বর ২০২৬';
export const EDITORIAL_BADGE_EN =
  'Verified: Eduvelto Education & Research Team — Updated: November 2026';

/** Honest badge for guide pages whose content still needs review
 *  (needsReview non-empty — GST + DU admission, 29 Nov 2026 fix).
 *  Wording mirrors the SEO meta description for these pages
 *  ("খসড়া পাঠ, শিক্ষক যাচাইয়ের অপেক্ষায়" / "Draft lesson —
 *  awaiting teacher review") and never claims verification. Same
 *  shell as the verified badge but NO check mark: a ✓ would claim
 *  verification the page does not have. */
export const EDITORIAL_REVIEW_BADGE_BN =
  'খসড়া পাঠ — শিক্ষক যাচাইয়ের অপেক্ষায়: Eduvelto শিক্ষা ও গবেষণা টিম';
export const EDITORIAL_REVIEW_BADGE_EN =
  'Draft lesson — awaiting teacher review: Eduvelto Education & Research Team';

export function EditorialReviewBadge() {
  const { lang } = useLanguage();
  return (
    <p className="ev-editorial-badge">
      {lang === 'bn' ? EDITORIAL_REVIEW_BADGE_BN : EDITORIAL_REVIEW_BADGE_EN}
    </p>
  );
}

export default function EditorialBadge() {
  const { lang } = useLanguage();
  return (
    <p className="ev-editorial-badge">
      <span aria-hidden="true">✓ </span>
      {lang === 'bn' ? EDITORIAL_BADGE_BN : EDITORIAL_BADGE_EN}
    </p>
  );
}
