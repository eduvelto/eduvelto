// Eduvelto — draft-lesson notice (16 Dec 2026: the verified badge
// was removed under the owner's rule — no verification-status label
// or author byline anywhere public. The honest draft notice stays:
// it warns, it does not claim verification.)

import { useLanguage } from '../i18n/LanguageContext';

export const EDITORIAL_REVIEW_BADGE_BN =
  'খসড়া পাঠ — শিক্ষক যাচাইয়ের অপেক্ষায়';
export const EDITORIAL_REVIEW_BADGE_EN =
  'Draft lesson — awaiting teacher review';

export function EditorialReviewBadge() {
  const { lang } = useLanguage();
  return (
    <p className="ev-editorial-badge">
      {lang === 'bn' ? EDITORIAL_REVIEW_BADGE_BN : EDITORIAL_REVIEW_BADGE_EN}
    </p>
  );
}
