// Eduvelto — "Buy Printed Hardcopy" affiliate slot (Phase 3
// Commit 4, 25 Nov 2026, feature/ssg-bilingual-support).
//
// LINK SLOT ONLY. This renders a clearly-marked placeholder until
// the owner supplies a real Rokomari affiliate URL:
//   <HardcopyAffiliateSlot affiliateUrl="<rokomari-affiliate-url>" />
// The URL goes in as the `affiliateUrl` prop from the call site
// (BookPage) — it is NOT hardcoded here and NO Rokomari URL is
// invented anywhere in this file. While `affiliateUrl` is empty,
// the slot shows a disabled "coming soon" button and no link.
// When a real URL is supplied, the button becomes a real
// outbound link (rel="sponsored noopener", new tab).

import { useLanguage } from '../i18n/LanguageContext';

/** Slot state — pure, for the unit tests. */
export function hardcopySlotState(affiliateUrl?: string | null): 'placeholder' | 'live' {
  return affiliateUrl && affiliateUrl.trim().length > 0 ? 'live' : 'placeholder';
}

export default function HardcopyAffiliateSlot({ affiliateUrl }: { affiliateUrl?: string }) {
  const { t } = useLanguage();
  const state = hardcopySlotState(affiliateUrl);
  if (state === 'live') {
    return (
      <p style={{ margin: '0 0 20px' }}>
        <a
          href={(affiliateUrl as string).trim()}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="ev-btn"
          data-hardcopy-affiliate="live"
          style={{ display: 'inline-block', textDecoration: 'none' }}
        >
          {t({ bn: 'প্রিন্টেড হার্ডকপি কিনুন', en: 'Buy Printed Hardcopy' })}
        </a>
      </p>
    );
  }
  // No real affiliate link yet — render nothing rather than a
  // visible placeholder (owner order 12 Dec 2026).
  return null;
}
