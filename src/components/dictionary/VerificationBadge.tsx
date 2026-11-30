// Eduvelto — verification badge (Master Spec).
//
// The ONE badge component for dictionary verification status. The rule
// it enforces: an entry renders "Verified" ONLY when its status is
// 'verified' (i.e. it appears in a verification batch with a recorded
// source). Every other entry renders the amber "Unreviewed —
// AI-drafted" badge. There is no code path that renders a verified
// badge for an unreviewed entry — the test in
// dictionaryWorld.test.ts asserts exactly that.

import { useLanguage } from '../../i18n/LanguageContext';
import {
  VERIFICATION_STATUS_LABEL,
  type VerificationStatus,
} from '../../lib/dictionaryWorld';

const TONE_STYLE: Record<string, { background: string; color: string; border: string }> = {
  amber: { background: '#FFF8E1', color: '#7A5C00', border: '#D9A441' },
  green: { background: '#E6F4EA', color: '#0a3d2c', border: '#0a3d2c' },
  red: { background: '#FDECEA', color: '#8B1A1A', border: '#C62828' },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { lang } = useLanguage();
  const label = VERIFICATION_STATUS_LABEL[status];
  const style = TONE_STYLE[label.tone];
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: 999,
        border: `1px solid ${style.border}`,
        background: style.background,
        color: style.color,
        fontSize: 12,
        fontWeight: 700,
        lineHeight: 1.6,
      }}
    >
      {lang === 'bn' ? label.bn : label.en}
    </span>
  );
}

/** CEFR level badge (Dictionary Gaps Step 2). Renders ONLY when a
 *  verified CEFR record exists for the word — a word with no record
 *  renders nothing at all, never a guessed level. The text is the
 *  level itself, so it is the same in Bangla and English. */
export function CefrBadge({ level }: { level: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: 999,
        border: '1px solid #D9A441',
        background: '#FFF8E1',
        color: '#7A5C00',
        fontSize: 12,
        fontWeight: 700,
        lineHeight: 1.6,
      }}
    >
      {`CEFR ${level}`}
    </span>
  );
}

/** Caveat line shown under an unreviewed entry (and only there). */
export function UnreviewedCaveat() {
  const { lang } = useLanguage();
  return (
    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 0', lineHeight: 1.6 }}>
      {lang === 'bn'
        ? 'এই ভুক্তিটি এখনো মানুষের যাচাই হয়নি — AI-খসড়া। ভুল থাকলে জানান, যাচাইয়ের পর ঠিক করা হবে।'
        : 'This entry has not been human-verified yet — it is an AI draft. If you spot a mistake, please report it; it will be fixed after review.'}
    </p>
  );
}
