// Eduvelto — free-download copy (AdSense checklist Priority 1,
// 22 Dec 2026).
//
// Downloads are ALWAYS free: no ad view, ad click, timer or unlock
// step may ever gate a download on Eduvelto. The former disabled
// "Unlock" placeholder was removed entirely so no page suggests a
// download is, or will become, conditional on watching an ad. Ads,
// when shown, are passive page placements only (see AdSlot).
//
// The file/component names are kept for now to avoid a 198-file
// rename during the AdSense review; they are internal identifiers,
// never rendered. Rename to freeDownload.ts / FreeDownloadButton
// after the review if desired.

import type { Lang } from '../i18n/strings';

export const FREE_DOWNLOAD_COPY = {
  freeDownload: { bn: 'ফ্রি ডাউনলোড', en: 'Free Download' },
} as const;

// Widened to the 8 live languages; RewardedAdButton narrows to
// bn/en internally via bnEn().
export type RewardedAdLang = Lang;

/**
 * Legacy prop type kept so existing callers compile unchanged.
 * It no longer selects any copy or behaviour — every download is
 * the same free download.
 */
export type RewardedAdDuration = 15 | 30;
