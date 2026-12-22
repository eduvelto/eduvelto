// Eduvelto — Free Download button (AdSense checklist Priority 1,
// 22 Dec 2026).
//
// Renders ONLY the free-download action. There is no unlock/ad
// option: downloads are always free and never conditional on
// watching or clicking an ad. See src/lib/rewardedAd.ts. The
// component name is a legacy internal identifier, never rendered.

import { FREE_DOWNLOAD_COPY, type RewardedAdDuration, type RewardedAdLang } from '../lib/rewardedAd';
import { bnEn } from '../i18n/strings';

interface RewardedAdButtonProps {
  lang?: RewardedAdLang;
  onFreeDownload: () => void;
  /**
   * Legacy prop, accepted so existing callers compile unchanged.
   * Ignored: every download is the same free download.
   */
  durationSeconds?: RewardedAdDuration;
  /**
   * Disables the Free Download action (e.g. a free quota is
   * exhausted). Default false.
   */
  disabled?: boolean;
  /**
   * Optional visible label override, already localised by the caller.
   * For pages with several downloads (e.g. QR PNG vs SVG) so the
   * buttons are distinguishable. Default: the shared free-download copy.
   */
  label?: string;
}

export default function RewardedAdButton({ lang = 'en', onFreeDownload, disabled = false, label }: RewardedAdButtonProps) {
  // Copy exists in bn/en only — new languages fall back to English.
  const l = bnEn(lang);
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <button className="ev-btn ev-btn-primary" type="button" style={{ minHeight: 44 }} onClick={onFreeDownload} disabled={disabled}>
        {label ?? FREE_DOWNLOAD_COPY.freeDownload[l]}
      </button>
    </div>
  );
}
