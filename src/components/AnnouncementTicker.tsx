// Eduvelto — homepage announcement ticker (owner 25 Nov 2026 10:03).
//
// REPLACES the ayah bar (components/HeroGreeting.tsx, deleted the
// same day — owner: "takbe na"). POSITION (owner 30 Nov 21:43):
// the full-width strip directly BELOW THE HERO on the homepage
// (HomePage mounts this component, and only HomePage) — it used to
// sit below the nav, above the hero. SIZE (owner 30 Nov 21:43): a
// bit SMALLER than the old ticker — reduced band padding and font
// sizes (~20-25% shorter band), every item still readable.
//
// DESIGN (owner mockup 4, 30 Nov 21:46 — "scrool banner design
// soho dilam"): dark-green strip. Left: gold speaker icon + gold
// "Eduvelto Spotlight" label (fixed, not scrolling), then a thin
// vertical divider. Items: a small pill badge before each item's
// label — gold "NEW" for offers, blue "TOOLS" for the tools,
// green "Jobs" pill (briefcase icon) for the Jobs feature — then
// the item text, a ">" chevron, and a thin vertical divider.
// Right end: gold pill button "Explore Eduvelto →" → /tools. The
// ayat item carries NO badge (Arabic-only rule below) — just the
// Arabic text, chevron and divider like the other items.
//
// CONTENT — ALL of our real features + our running offers + the
// ayat ONLY (owner 25 Nov 18:01: every app feature in the scroll
// banner). Feature items link to their real pages; the library item
// names the free library, with no counts (owner no-numbers rule,
// 1 Dec 2026). Never any other
// site's numbers or claims: their "১২,০০০+ শিক্ষক / ৫ লক্ষ+ প্রশ্ন"
// stats are THEIRS, not ours, and appear nowhere. NEVER name another
// website or competitor anywhere (owner 25 Nov 17:28). The ৭০%
// offer stands alone; the comparison price lives ONLY in the pricing
// table, labelled generically (never as our former price).
//
// AYAT (Surah Al-Alaq, ayah 1) — Arabic ONLY (owner 25 Nov 18:01):
// the ayat item renders the Arabic text once, with no Bangla or
// English translation and no attribution. The Arabic string was
// supplied by the owner 25 Nov 10:03; copy character for character,
// NEVER retype from memory and never pick a different ayat.
// Respectful display (standing rule): SLOW marquee (840s loop —
// see the timing note below), no flashing, no fast movement, pause
// on hover; the Arabic letters/harakat are never distorted — the
// marquee moves the track with a rigid translateX only (no skew,
// scale or rotate on the text). Under prefers-reduced-motion the
// track stops and wraps statically, so nothing moves at all.
//
// TOOLS IN THE TICKER (owner 27 Nov 2026: every feature in the
// scroll banner, one by one) — every LIVE tool appears below as
// one item each (tool title in bn/en, linking to /tools/<slug>),
// derived from toolsMeta at runtime so a new tool appears here
// automatically. The Lab Test Checker joined the ticker at the
// 27 Nov deploy (owner lifted the MBBS-review gate 12:13).
// EXCEPTION (owner decision 20 Dec 2026): the 13 risky tools
// (src/lib/riskyTools.ts) are delinked here and noindexed.
//
// LOOP TIMING — the loop is 840s per copy. Owner 11 Dec 2026:
// "scroll banner ta r akto slow koro, besi speed hoiye gache"
// — so 480s -> 840s (1.75x slower, ~74px/s -> ~42px/s), a calm
// readable pace; the 4-copy seamless loop is unchanged.
// History: 80s covered 16 items (~600 bn chars, ~74px/s); when
// the 140 tool titles joined on 27 Nov 2026 (~2,860 more bn
// chars, total ~3,460) the loop became 480s to keep the same
// px/s. The CSS animation duration and the tests pin 840s;
// change all three together.
//
// STATIC content — no Firestore reads (Spark rule for public pages).
// The offer + feature items link to our own pages; the ayat item is
// not a link.
import type { Lang } from '../i18n/strings';
import { useLanguage } from '../i18n/LanguageContext';
import { TOOLS_META } from '../lib/toolsMeta';
import { isHubDelistedToolSlug } from '../lib/riskyTools';
import { langAwareTo } from './LangLink';

/** Ayat — Arabic ONLY (owner 25 Nov 18:01). Verbatim from the owner
 * (25 Nov 2026 10:03); never retype, never pick another ayat. The
 * translation/attribution constants were removed when the Arabic-only
 * rule was given — nothing renders them. */
export const TICKER_AYAT_AR = 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ';

export type AnnouncementTickerItem =
  | { id: 'ayat'; kind: 'ayat' }
  | { id: string; kind: 'offer'; bn: string; en: string; href: string }
  | { id: string; kind: 'feature'; bn: string; en: string; href: string };

/** All LIVE tools, one ticker item each (owner 27 Nov 2026).
 *  Derived from toolsMeta at runtime — a new tool appears here
 *  automatically, and a title change flows through. EXCEPTION
 *  (owner decision 20 Dec 2026, AdSense Step 1 section M): the 13
 *  risky tools in src/lib/riskyTools.ts are delinked from the
 *  home ticker (and menu/footer/tools hub/sitemaps) and
 *  noindexed; the 3 unpublished health tools redirect to the
 *  health category hub. Item text is the tool's own bn/en title;
 *  href is its real /tools/<slug> page. */
export const TICKER_TOOL_ITEMS: Extract<
  AnnouncementTickerItem,
  { kind: 'feature' }
>[] = TOOLS_META.filter((t) => !isHubDelistedToolSlug(t.slug)).map((t) => ({
  id: `tool-${t.slug}`,
  kind: 'feature',
  bn: t.titleBn,
  en: t.titleEn,
  href: `/tools/${t.slug}`,
}));

/** Rotation order: the ayat leads, then our offers, then every real
 * feature (owner 25 Nov 18:01), then all live tools (owner
 * 27 Nov 2026) — each links to its page. Feature items are real
 * pages only — no invented features, no invented numbers. */
export const ANNOUNCEMENT_TICKER_ITEMS: AnnouncementTickerItem[] = [
  { id: 'ayat', kind: 'ayat' },
  {
    id: 'discount-70',
    kind: 'offer',
    bn: 'সব প্রশ্নপত্রে ৭০% ছাড়ে',
    en: '70% off all question papers',
    href: '/pricing',
  },
  {
    id: 'free-3',
    kind: 'offer',
    bn: 'মাসে ৩টা ফ্রি প্রশ্নপত্র',
    en: '3 free question papers a month',
    href: '/question-maker',
  },
  {
    id: 'omr-free',
    kind: 'offer',
    bn: 'OMR চেক সম্পূর্ণ ফ্রি',
    en: 'OMR checking completely free',
    href: '/omr-evaluator',
  },
  // Every real feature (owner 25 Nov 18:01) — each links to its page.
  {
    id: 'library',
    kind: 'feature',
    bn: 'ফ্রি লাইব্রেরি — বিনামূল্যে পড়ুন',
    en: 'Free library — read free',
    href: '/library',
  },
  {
    id: 'generator',
    kind: 'feature',
    bn: 'প্রশ্নপত্র জেনারেটর — নিজে বানান, ফ্রি ডাউনলোড',
    en: 'Question paper generator — build your own, free download',
    href: '/question-maker',
  },
  {
    id: 'jobs',
    kind: 'feature',
    bn: 'চাকরি প্রস্তুতি — BCS, ব্যাংক, প্রাইমারি, NTRCA',
    en: 'Job preparation — BCS, Bank, Primary, NTRCA',
    href: '/jobs',
  },
  {
    id: 'admissions',
    kind: 'feature',
    bn: 'ভর্তি প্রস্তুতি — ঢাবি, মেডিকেল, ইঞ্জিনিয়ারিং, কৃষি, নার্সিং',
    en: 'Admission preparation — DU, Medical, Engineering, Agriculture, Nursing',
    href: '/admissions',
  },
  {
    id: 'daily-quiz',
    kind: 'feature',
    bn: 'দৈনিক ৫ প্রশ্নের ফ্রি কুইজ — লগইন ছাড়াই',
    en: 'Daily 5-question free quiz — no login needed',
    href: '/#daily-quiz',
  },
  {
    id: 'book-search',
    kind: 'feature',
    bn: 'তাৎক্ষণিক বই খোঁজা — লিখলেই ফলাফল',
    en: 'Instant book search — results as you type',
    href: '/search',
  },
  {
    id: 'exams',
    kind: 'feature',
    bn: 'মডেল টেস্ট ও MCQ পরীক্ষা',
    en: 'Model tests and MCQ exams',
    href: '/exam',
  },
  {
    id: 'ai-chat',
    kind: 'feature',
    bn: 'AI চ্যাট — বাংলায় ও ইংরেজিতে প্রশ্ন করুন',
    en: 'AI chat — ask in Bangla and English',
    href: '/ai-assistant',
  },
  {
    id: 'custom-paper',
    kind: 'feature',
    bn: 'কাস্টম প্রশ্নপত্র — মাত্র ৳৪৯/পেপার',
    en: 'Custom question paper — only ৳49/paper',
    href: '/custom-paper',
  },
  {
    id: 'opportunities',
    kind: 'feature',
    bn: 'সুযোগসমূহ — চাকরি, স্কলারশিপ, ইন্টার্নশিপ',
    en: 'Opportunities — jobs, scholarships, internships',
    href: '/opportunities',
  },
  {
    id: 'life-services',
    kind: 'feature',
    bn: 'দৈনন্দিন সেবা — ক্যালকুলেটর, বাজেট, স্বাস্থ্য',
    en: 'Everyday services — calculators, budget, health',
    href: '/life',
  },
  {
    id: 'progress',
    kind: 'feature',
    bn: 'পড়ার অগ্রগতি ট্র্যাক করুন',
    en: 'Track your study progress',
    href: '/progress',
  },
  // All 140 live tools, one item each (owner 27 Nov 2026) —
  // derived from toolsMeta above, in toolsMeta order.
  ...TICKER_TOOL_ITEMS,
];

/** How many identical copies of the item set the track renders (see
 *  the component: the loop translates by exactly one copy, so the
 *  copies must cover the viewport at every scroll position). */
export const TICKER_TRACK_COPIES = 4;

function SpeakerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 11 18-5v12L3 14v-3z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

function TickerItem({
  item,
  lang,
  duplicate = false,
}: {
  item: AnnouncementTickerItem;
  lang: Lang;
  duplicate?: boolean;
}) {
  if (item.kind === 'ayat') {
    // Arabic ONLY (owner 25 Nov 18:01) — no translation, no attribution,
    // and no badge: the Arabic text alone, as the mockup-4 rule requires.
    return (
      <span className="ev-ticker-item ev-ticker-item-ayat">
        <span className="ev-ticker-ayat-ar" lang="ar" dir="rtl">
          {TICKER_AYAT_AR}
        </span>
      </span>
    );
  }
  // Mockup 4 badges (30 Nov 2026): gold NEW for offers, blue TOOLS
  // for the tools, green Jobs pill for the Jobs feature. The other
  // core features carry no badge — their category is the feature itself.
  const badge =
    item.kind === 'offer' ? (
      <span className="ev-ticker-badge ev-ticker-badge-new">NEW</span>
    ) : item.id === 'jobs' ? (
      <span className="ev-ticker-badge ev-ticker-badge-jobs">💼 Jobs</span>
    ) : item.id.startsWith('tool-') ? (
      <span className="ev-ticker-badge ev-ticker-badge-tools">TOOLS</span>
    ) : null;
  return (
    <a
      className={`ev-ticker-item ev-ticker-item-${item.kind}`}
      // Language-less-link fix (20 Dec 2026): raw anchors bypass
      // LangLink; bare hrefs relied on the prerender rewrite and,
      // after React mount, bounced through the legacy redirect
      // (extra hop, language from cookie/default). Prefix at render.
      href={langAwareTo(item.href, lang) as string}
      tabIndex={duplicate ? -1 : undefined}
    >
      {badge}
      {lang === 'bn' ? item.bn : item.en}
    </a>
  );
}

export default function AnnouncementTicker() {
  const { lang } = useLanguage();
  const copies = Array.from({ length: TICKER_TRACK_COPIES }, (_, i) => i);
  return (
    <section
      className="ev-announcement-ticker"
      aria-label={
        lang === 'bn'
          ? 'ঘোষণা — Eduvelto-র ফিচার, অফার ও সূরা আলাকের আয়াত'
          : 'Announcements — Eduvelto features, offers and the Surah Al-Alaq verse'
      }
    >
      {/* Mockup 4 (30 Nov 2026): fixed gold label on the left, the
          scrolling track in the middle, the gold Explore button on
          the right. Label + button are English in both languages,
          exactly as the mockup shows them. */}
      <span className="ev-ticker-label">
        <SpeakerIcon />
        <span>Eduvelto Spotlight</span>
      </span>
      <span className="ev-ticker-divider" aria-hidden="true" />
      <div className="ev-ticker-viewport">
        <div className="ev-ticker-track">
          {copies.map((copy) => (
            <span
              key={copy}
              className="ev-ticker-copy"
              aria-hidden={copy > 0 ? true : undefined}
            >
              {ANNOUNCEMENT_TICKER_ITEMS.map((item) => (
                <span key={item.id} className="ev-ticker-slot">
                  <TickerItem item={item} lang={lang} duplicate={copy > 0} />
                  <span className="ev-ticker-chevron" aria-hidden="true">
                    ›
                  </span>
                  <span className="ev-ticker-sep" aria-hidden="true" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <a href={langAwareTo('/tools', lang) as string} className="ev-ticker-explore">
        Explore Eduvelto →
      </a>
    </section>
  );
}
