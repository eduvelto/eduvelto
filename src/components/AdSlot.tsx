import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { bnEn } from '../i18n/strings';
import {
  ADSENSE_CLIENT_ID,
  AD_SLOT_IDS,
  PERSONALISED_ADS,
  adSlotHasWidth,
  isBannerPlacement,
  type AdPlacement,
} from '../lib/ads';
import {
  EXAM_BANNER_MAX_HEIGHT_PX,
  getAdRenderState,
} from '../lib/adsConfig';

// Eduvelto — one AdSense ad unit.
//
// Four render states (see lib/adsConfig.ts getAdRenderState):
// - 'ad': master switch ON + real AdSense IDs → the real <ins> unit,
//   non-personalised ads requested (child safety: PERSONALISED_ADS is
//   always false). Until AdSense actually fills the unit, the slot
//   is COMPLETELY INVISIBLE — no label, no box, no border, no
//   margin, no reserved space (28 Nov 2026 AdSense-readiness: an
//   unapproved account shows an empty "বিজ্ঞাপন (Advertisement)"
//   box ~300px tall for up to 5s, which reads as a broken page).
//   The plain "বিজ্ঞাপন (Advertisement)" label appears ONLY once
//   AdSense reports data-ad-status="filled", above the filled ad
//   (the same bilingual string in both languages, so the ad is
//   recognisable whatever language the page is in). The label is
//   deliberately unstyled — small muted text, no background, no
//   border, no padding that could read as a button — clearly an ad,
//   never styled like a Download / Next / Continue button. If
//   AdSense reports the unit unfilled (data-ad-status), the whole
//   slot collapses to nothing (no empty box, no blank strip).
// - 'placeholder': not live, but this is a preview host (Firebase
//   preview channel / localhost) → a clearly labelled "বিজ্ঞাপনের স্থান
//   · নমুনা" box, so placements can be verified without faking an ad.
// - 'none': not live and not a preview host → renders NOTHING (null —
//   collapses completely, no fake ad, no placeholder box).
//
// Placement rules (binding — Hybrid Ad Strategy, owner brief 23 Nov
// 2026 21:52, see team/ads-hybrid-policy-2026-11-23.md; supersedes the
// 22 Nov 2026 plan):
// - The bottom banner is FIXED to the viewport bottom and lives in the
//   app layout OUTSIDE the router outlet (App.tsx), so navigation never
//   reloads or interrupts it. It appears on eligible pages ONLY — NEVER
//   during exams, on the AI Teacher page, on profile pages, or on
//   login/register or admin pages (App.tsx asks
//   adsConfig.getBannerPlacementForPath() and does not mount the slot
//   there at all). Quiz RESULT pages (after the quiz ends) do get it.
// - In-page slots run only where adsConfig.isInPageSlotAllowed() says
//   so: home top-banner (below the hero), library/book in-feed, chapter/
//   lesson in-content (mid) + in-content-2 (end), class-dashboard
//   sidebar/in-content/mobile, directory in-content. Never between quiz
//   questions, never inside an AI answer, never on an exam page.
// - The content area reserves the banner's height (see App.tsx), so
//   the banner never covers content, buttons or essential navigation.
//   When no ad is available the slot collapses to zero height.

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let adsenseScriptLoading = false;

/**
 * Inject the AdSense library into <head> — exactly once, and only with
 * a real publisher ID. Callers MUST gate on the slot state ('ad'):
 * AdSlot's effect calls this only when getAdRenderState() is 'ad',
 * i.e. the master switch (ADS_MASTER_ENABLED) is ON and real AdSense
 * IDs are configured — the same gate as the banner. Never call this
 * unconditionally and never put the <script> tag in index.html: with
 * Auto ads ON in the AdSense account, an ungated script would serve
 * ads the moment Google approves the site, bypassing the master flag.
 * Exported for unit tests (adsenseScript.test.tsx).
 */
export function loadAdsenseScript(clientId: string): void {
  if (typeof document === 'undefined') return;
  if (!clientId) return;
  if (
    document.querySelector(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]',
    )
  ) {
    return;
  }
  if (adsenseScriptLoading) return;
  adsenseScriptLoading = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

/** Human-readable size label shown on the preview placeholder only. */
const PLACEHOLDER_SIZE_LABEL: Record<AdPlacement, { bn: string; en: string }> = {
  'bottom-banner': { bn: 'নিচের ব্যানার · responsive', en: 'Bottom banner · responsive' },
  'bottom-banner-small': { bn: 'পরীক্ষার ছোট ব্যানার · সর্বোচ্চ ৫০px', en: 'Exam small banner · max 50px' },
  'top-banner': { bn: 'উপরের ব্যানার · ৭২৮×৯০', en: 'Top banner · 728×90' },
  sidebar: { bn: 'সাইডবার · ৩০০×২৫০ (ডেস্কটপ)', en: 'Sidebar · 300×250 (desktop)' },
  'in-content': { bn: 'ইন-কনটেন্ট · ৩০০×২৫০', en: 'In-content · 300×250' },
  'in-content-2': { bn: 'ইন-কনটেন্ট ২ · ৩০০×২৫০', en: 'In-content 2 · 300×250' },
  'in-feed': { bn: 'ইন-ফিড · responsive', en: 'In-feed · responsive' },
  'in-feed-2': { bn: 'ইন-ফিড ২ · responsive', en: 'In-feed 2 · responsive' },
  mobile: { bn: 'মোবাইল · ৩২০×৫০', en: 'Mobile · 320×50' },
};

/** Plain-text "বিজ্ঞাপন (Advertisement)" label above every REAL ad unit. Deliberately
 *  unstyled — small muted text, no background, no border, no padding
 *  that could read as a button. An ad must never look like a Download /
 *  Next / Continue button (owner brief 23 Nov 2026 21:52). */
const AD_LABEL_STYLE: React.CSSProperties = {
  fontSize: 11,
  lineHeight: 1.4,
  color: 'var(--muted-ivory)',
  textAlign: 'center',
  marginBottom: 2,
};

function placeholderStyle(placement: AdPlacement): React.CSSProperties {
  const base: React.CSSProperties = {
    border: '2px dashed #c9cfcb',
    borderRadius: 12,
    background: 'linear-gradient(135deg, #fdf9ef 0%, #eff7f6 100%)',
    padding: '10px 14px',
    textAlign: 'center',
    color: 'var(--muted)',
    fontSize: 13,
  };
  if (placement === 'bottom-banner') {
    return {
      ...base,
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10,
      borderRadius: 0,
      borderLeft: 'none',
      borderRight: 'none',
      borderBottom: 'none',
      paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))',
    };
  }
  if (placement === 'bottom-banner-small') {
    return {
      ...base,
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10,
      borderRadius: 0,
      borderLeft: 'none',
      borderRight: 'none',
      borderBottom: 'none',
      maxHeight: EXAM_BANNER_MAX_HEIGHT_PX,
      overflow: 'hidden',
      padding: '6px 14px',
      paddingBottom: 'calc(6px + env(safe-area-inset-bottom, 0px))',
    };
  }
  if (placement === 'top-banner') {
    return { ...base, margin: '12px auto', maxWidth: 728, minHeight: 90 };
  }
  if (placement === 'sidebar') {
    return { ...base, width: 300, minHeight: 250 };
  }
  if (placement === 'in-content' || placement === 'in-content-2') {
    return { ...base, margin: '12px auto', maxWidth: 300, minHeight: 250 };
  }
  return { ...base, margin: '12px 0' };
}

/** Breakpoint queries for the two breakpoint-gated placements (same
 *  breakpoints as index.css: sidebar ≥1280px, mobile ≤768px). */
const BREAKPOINT_QUERY: Partial<Record<AdPlacement, string>> = {
  sidebar: '(min-width: 1280px)',
  mobile: '(max-width: 768px)',
};

/**
 * True while the placement's breakpoint matches. Breakpoint-gated
 * placements (sidebar/mobile) must NOT render their <ins> outside
 * their breakpoint: a hidden (zero-width), never-pushed ins left in
 * the DOM makes the AdSense library's scan throw an uncaught
 * TagError ("No slot size for availableWidth=0") on ANY push on the
 * page — reproduced 1 Dec 2026 on /bn/class/class-6-8, where the
 * hidden mobile ins poisoned the banner/sidebar pushes (hiding the
 * sidebar alone, the banner alone, or both dashboard slots via CSS
 * did NOT stop it — the ins was still in the DOM). Only not
 * rendering the hidden ins removes the poison. A resize across the
 * breakpoint remounts the slot and the push effect runs on mount, so
 * ads still appear when the viewport crosses the breakpoint. No
 * matchMedia (SSR, plain node tests) → render (fail-open, as before).
 */
function useBreakpointMatches(query: string | undefined): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (!query) return true;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia(query).matches;
  });
  useEffect(() => {
    if (!query) return undefined;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, [query]);
  return matches;
}

export default function AdSlot(props: {
  placement: AdPlacement;
  format?: 'auto' | 'fluid';
  /**
   * Called (once, with true) when AdSense reports this unit unfilled
   * and the slot collapses to nothing. App.tsx passes it for the
   * bottom banner only, so the mobile bottom nav drops to the viewport
   * bottom instead of floating over the empty gap.
   */
  onUnfilled?: (unfilled: boolean) => void;
  /**
   * Called (once, with true) when AdSense reports this unit FILLED.
   * App.tsx passes it for the bottom banner only, so the page reserves
   * the banner's height only once a real ad is showing — never for an
   * empty slot (28 Nov 2026 AdSense-readiness).
   */
  onFilled?: (filled: boolean) => void;
}) {
  const { placement } = props;
  const { t, lang } = useLanguage();
  const pushedRef = useRef(false);
  const insRef = useRef<HTMLElement | null>(null);
  // True once AdSense reports this unit unfilled — the whole slot
  // (label included) collapses to nothing.
  const [unfilled, setUnfilled] = useState(false);
  // True once AdSense reports this unit FILLED (data-ad-status).
  // The label + wrapper chrome render ONLY in this state — before
  // the fill the slot is a zero-footprint bare <ins> (no label, no
  // box, no border, no margin), so an unapproved account never shows
  // an empty "বিজ্ঞাপন" box. The <ins> itself is never remounted:
  // only the label sibling and the wrapper style change, so a fill
  // that lands is never lost.
  const [filled, setFilled] = useState(false);
  // Breakpoint gate (1 Dec 2026 'sl' fix — see useBreakpointMatches):
  // outside its breakpoint a sidebar/mobile slot renders nothing.
  const breakpointMatches = useBreakpointMatches(BREAKPOINT_QUERY[placement]);

  const state = getAdRenderState(placement);

  useEffect(() => {
    if (state !== 'ad') return;
    const ins = insRef.current;
    if (!ins) return;
    const push = () => {
      if (pushedRef.current) return;
      // 23:00 check (25 Nov 2026): adsbygoogle.push() throws an
      // UNCAUGHT TagError ("No slot size for availableWidth=0")
      // when the slot has zero width — the class dashboard mounts
      // BOTH a mobile slot (display:none above 768px) and a sidebar
      // slot (display:none below 1280px), so on every viewport one
      // of them is hidden and its push throws. The try/catch below
      // cannot catch it: the library throws asynchronously. Never
      // push into a zero-width slot; wait until it gains width.
      if (!adSlotHasWidth(ins)) return;
      pushedRef.current = true;
      loadAdsenseScript(ADSENSE_CLIENT_ID);
      try {
        // Non-personalised ads requested (child safety). PERSONALISED_ADS is
        // always false, so this always requests non-personalised ads.
        (window.adsbygoogle = window.adsbygoogle || []).push(
          PERSONALISED_ADS ? {} : { google_non_personalized_ads: 1 },
        );
      } catch {
        // AdSense not ready yet; the unit stays empty rather than faking content.
      }
    };
    // PageSpeed batch 3 (17 Dec 2026, owner order): the AdSense
    // library + push wait for first scroll/interaction or 8 s —
    // never during initial load, where show_ads long tasks drove
    // mobile TBT and ~296 KiB of unused JS in the trace. The slot
    // itself stays mounted (zero footprint until filled), so a
    // fill after the gate opens renders exactly as before.
    let gateOpen = false;
    const gatedPush = () => {
      if (gateOpen) push();
    };
    const ro = new ResizeObserver(gatedPush);
    ro.observe(ins);
    const openGate = () => {
      if (gateOpen) return;
      gateOpen = true;
      cleanupGate();
      push();
    };
    const gateTimer = window.setTimeout(openGate, 8000);
    const cleanupGate = () => {
      window.clearTimeout(gateTimer);
      window.removeEventListener('scroll', openGate);
      window.removeEventListener('pointerdown', openGate);
      window.removeEventListener('keydown', openGate);
      window.removeEventListener('touchstart', openGate);
    };
    window.addEventListener('scroll', openGate, { passive: true });
    window.addEventListener('pointerdown', openGate, { passive: true });
    window.addEventListener('keydown', openGate);
    window.addEventListener('touchstart', openGate, { passive: true });
    return () => {
      cleanupGate();
      ro.disconnect();
    };
  }, [state]);

  useEffect(() => {
    if (state !== 'ad') return;
    const ins = insRef.current;
    if (!ins) return;
    // AdSense writes data-ad-status="filled" | "unfilled" |
    // "unfill-optimized" on the <ins> once the request resolves.
    // Collapse the slot ONLY when it says exactly "unfilled" — no
    // empty box, no blank strip (owner brief 23 Nov 2026 21:52).
    // "unfill-optimized" is AdSense's own collapsed/optimized
    // rendering, NOT a miss, so the strict equality below leaves it
    // alone on purpose. Auto ads' own units are Google-managed and collapse
    // themselves.
    // Audit m13 (24 Nov 2026): the observer was the only trigger,
    // so a slot whose AdSense request never answered stayed an
    // empty gap forever. After 5s with NO data-ad-status at all,
    // treat it as unfilled and collapse (label included). A slow
    // fill that answers within 5s is untouched; a fill that lands
    // after the collapse never re-opens the slot.
    // 28 Nov 2026 (AdSense-readiness): the slot is ALSO the fill
    // signal — data-ad-status="filled" turns the label + wrapper
    // chrome on (see the render below). Before that moment the slot
    // is a zero-footprint bare <ins>: the AdSense library sizes the
    // <ins> to ~280px while the request is in flight, so showing
    // the wrapper at all would reserve a tall empty box.
    const check = () => {
      const status = ins.getAttribute('data-ad-status');
      if (status === 'filled') {
        setFilled(true);
        props.onFilled?.(true);
      }
      if (status === 'unfilled') {
        setUnfilled(true);
        // Tell the layout (App.tsx) the banner is gone, so the mobile
        // bottom nav drops to the viewport bottom instead of floating
        // 112px up over an empty gap (owner 24 Nov 2026 07:14).
        props.onUnfilled?.(true);
      }
    };
    check();
    const obs = new MutationObserver(check);
    obs.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    // PageSpeed batch 3: the push is deferred (scroll/interaction/
    // 8 s), so the 5 s no-answer clock must start at the PUSH, not
    // at mount — otherwise the slot collapses before the gate
    // opens and no ad can ever fill. Poll until pushed, then give
    // AdSense its 5 s.
    let timer = 0;
    const armCollapse = () => {
      timer = window.setTimeout(() => {
        if (!pushedRef.current) {
          armCollapse();
          return;
        }
        // A slot that is still zero-width is HIDDEN (responsive
        // rule), not unfilled — leave it mounted so the push effect
        // above can fire when it gains width; collapsing it would
        // unmount the <ins> and the ResizeObserver with it (23:00
        // check, 25 Nov 2026 — the hidden mobile/sidebar slot must
        // survive).
        if (!ins.getAttribute('data-ad-status') && adSlotHasWidth(ins)) {
          setUnfilled(true);
          props.onUnfilled?.(true);
        }
      }, 5000);
    };
    armCollapse();
    return () => {
      obs.disconnect();
      window.clearTimeout(timer);
    };
  }, [state, props.onUnfilled, props.onFilled]);

  // Breakpoint gate (1 Dec 2026 'sl' fix): outside its breakpoint
  // a sidebar/mobile slot renders NOTHING — not even the hidden
  // wrapper — so no zero-width <ins> is ever in the DOM for the
  // AdSense library's scan to trip over.
  if (!breakpointMatches) return null;

  // Not live and not a preview host: render nothing at all.
  if (state === 'none') return null;

  // Preview host, not live: a clearly labelled placeholder box — never
  // a fake ad. The sidebar/mobile wrappers keep the same visibility
  // rules as the real unit (sidebar desktop-only, mobile mobile-only).
  if (state === 'placeholder') {
    const box = (
      <div
        data-ad-placement={placement}
        data-ad-preview="placeholder"
        role="complementary"
        // Landmark-unique (axe, 22 Dec 2026): a page can carry several
        // placeholder slots (home top+bottom, tool in-content+in-content-2
        // +bottom), so each complementary landmark's label carries its
        // placement — identical labels are indistinguishable to AT.
        aria-label={t({
          bn: `বিজ্ঞাপনের স্থান — নমুনা (${PLACEHOLDER_SIZE_LABEL[placement].bn})`,
          en: `Ad space — sample (${PLACEHOLDER_SIZE_LABEL[placement].en})`,
        })}
        style={placeholderStyle(placement)}
      >
        <span
          style={{
            display: 'inline-block',
            background: '#142b3b',
            color: '#fff',
            fontSize: 11,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 999,
            marginRight: 8,
          }}
        >
          {t({ bn: 'বিজ্ঞাপনের স্থান · নমুনা', en: 'Ad space · sample' })}
        </span>
        <span>{PLACEHOLDER_SIZE_LABEL[placement][bnEn(lang)]}</span>
      </div>
    );
    if (placement === 'sidebar') {
      return <div className="ev-ad-slot-sidebar">{box}</div>;
    }
    if (placement === 'mobile') {
      return <div className="ev-ad-slot-mobile">{box}</div>;
    }
    return box;
  }

  // Real ad (master ON + configured). Unfilled units collapse to
  // nothing — see the observer above. Before AdSense fills the unit,
  // the slot is a zero-footprint bare <ins> (28 Nov 2026
  // AdSense-readiness): no label, no box, no border, no margin, no
  // reserved space. The label + wrapper chrome appear only once
  // AdSense reports filled — the <ins> itself is never remounted,
  // so a fill that lands is never lost.
  if (unfilled) return null;
  const isBanner = isBannerPlacement(placement);
  const isSmall = placement === 'bottom-banner-small';

  // The responsive wrapper classes (sidebar desktop-only, mobile
  // mobile-only) are applied in BOTH states: they are the breakpoint
  // gate (display:none outside the breakpoint), and dropping them
  // pre-fill would let a hidden slot gain width and push.
  let wrapperClass: string | undefined;
  if (placement === 'sidebar') {
    wrapperClass = 'ev-ad-slot-sidebar';
  } else if (placement === 'mobile') {
    wrapperClass = 'ev-ad-slot-mobile';
  }

  let wrapperStyle: React.CSSProperties;
  if (!filled) {
    // Zero-footprint pre-fill wrapper: the <ins> MUST stay in the
    // document with width > 0 (the push gate) and must NOT be
    // display:none (the library refuses to fill a hidden unit), so
    // the wrapper collapses around it with height 0 + overflow
    // hidden instead of hiding it. No margin/border/background/
    // padding, and for the banner no fixed positioning either —
    // nothing visible, nothing reserved.
    wrapperStyle = { height: 0, overflow: 'hidden' };
  } else if (isBanner) {
    // Persistent banner: fixed to the viewport bottom, outside the
    // router outlet (App.tsx). The small exam banner is capped at 50px
    // and uses the horizontal format — it must never grow taller.
    // (RETAINED code path only — no route returns the small banner
    // since the 23 Nov 2026 exam rule: NO ads during exams.)
    wrapperStyle = {
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10,
      background: 'var(--card)',
      borderTop: '1px solid var(--line-strong)',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      textAlign: 'center',
      ...(isSmall
        ? { maxHeight: EXAM_BANNER_MAX_HEIGHT_PX, overflow: 'hidden' }
        : {}),
    };
  } else if (placement === 'top-banner') {
    wrapperStyle = { margin: '12px auto', maxWidth: 728, width: '100%', textAlign: 'center' };
  } else if (placement === 'sidebar') {
    wrapperStyle = { textAlign: 'center' };
  } else if (placement === 'mobile') {
    wrapperStyle = { margin: '12px 0', textAlign: 'center' };
  } else if (placement === 'in-content' || placement === 'in-content-2') {
    wrapperStyle = { margin: '12px auto', maxWidth: 300, width: '100%', textAlign: 'center' };
  } else {
    wrapperStyle = { margin: '12px 0', textAlign: 'center' };
  }

  return (
    <div
      className={wrapperClass}
      style={wrapperStyle}
      data-ad-placement={placement}
      // Filled unit = a complementary landmark with a placement-unique
      // label (axe landmark-unique, 22 Dec 2026); pre-fill the wrapper
      // stays a plain zero-footprint div with no role/label at all.
      role={filled ? 'complementary' : undefined}
      aria-label={
        filled
          ? t({
              bn: `বিজ্ঞাপন (Advertisement) — ${PLACEHOLDER_SIZE_LABEL[placement].bn}`,
              en: `Advertisement — ${PLACEHOLDER_SIZE_LABEL[placement].en}`,
            })
          : undefined
      }
    >
      {filled ? (
        <div style={AD_LABEL_STYLE}>{t({ bn: 'বিজ্ঞাপন (Advertisement)', en: 'Advertisement' })}</div>
      ) : null}
      <ins
        ref={(el) => {
          insRef.current = el;
        }}
        className="adsbygoogle"
        style={{
          display: 'block',
          ...(isSmall ? { maxHeight: EXAM_BANNER_MAX_HEIGHT_PX } : {}),
        }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={AD_SLOT_IDS[placement]}
        data-ad-format={isSmall ? 'horizontal' : (props.format ?? 'auto')}
        data-full-width-responsive="true"
        data-npa={PERSONALISED_ADS ? '0' : '1'}
      />
    </div>
  );
}
