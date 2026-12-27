// CEO review/approval queue (owner order 27 Dec 2026 23:49):
// everything that needs the owner's review or approval goes to the
// CEO panel — guide teacher review, gated books, deploy packages,
// store swaps and standing decisions. Owner-only page (/ceo/approvals
// behind OwnerOnlyGuard); nothing here is public.
//
// Queue items are curated in code (one entry per pending decision,
// separate — never bundled). Decisions are recorded on the owner's
// device (localStorage) until a Firestore write path + rules exist;
// the page says so honestly. Approving here records the decision —
// it never executes a deploy, spend or deletion by itself.

export type CeoQueueCategory =
  | 'guide-review'
  | 'deploy'
  | 'store'
  | 'app'
  | 'decision';

export interface CeoQueueItem {
  id: string;
  category: CeoQueueCategory;
  titleBn: string;
  titleEn: string;
  detailBn: string;
  detailEn: string;
  /** Where the owner reviews the actual material, if a page exists. */
  reviewPath?: string;
  addedAt: string; // ISO date the item entered the queue
}

export const CEO_QUEUE_CATEGORIES: Record<
  CeoQueueCategory,
  { bn: string; en: string }
> = {
  'guide-review': { bn: 'গাইড রিভিউ', en: 'Guide review' },
  deploy: { bn: 'ডেপ্লয় অনুমোদন', en: 'Deploy approval' },
  store: { bn: 'স্টোর', en: 'Store' },
  app: { bn: 'অ্যাপ', en: 'App' },
  decision: { bn: 'সিদ্ধান্ত', en: 'Decision' },
};

export const CEO_REVIEW_QUEUE: CeoQueueItem[] = [
  {
    id: 'guide-teacher-review',
    category: 'guide-review',
    titleBn: 'গাইড teacher review',
    titleEn: 'Guide teacher review',
    detailBn:
      'Class 1–12 SMART গাইড (164 বই, local) teacher/per-faith review বাকি। Review pack PDF তৈরি; sign-off ছাড়া publish নয়।',
    detailEn:
      'Class 1–12 SMART guide (164 books, local) awaits teacher/per-faith review. Review pack PDF is ready; no publish without sign-off.',
    addedAt: '2026-12-27',
  },
  {
    id: 'guide-gated-books',
    category: 'guide-review',
    titleBn: 'Gated 15 বই প্রকাশ',
    titleEn: 'Publish gated 15 books',
    detailBn:
      'Class 8-এর 7টি ও SSC-র 8টি বই teacher-gated (contentAvailable false)। Review শেষে একে একে approve করতে হবে।',
    detailEn:
      '7 Class 8 and 8 SSC books are teacher-gated (contentAvailable false). Approve one by one after review.',
    addedAt: '2026-12-27',
  },
  {
    id: 'guide-owner-review-deploy',
    category: 'deploy',
    titleBn: 'নতুন গাইড website-এ owner review',
    titleEn: 'New guide owner review on website',
    detailBn:
      'SMART গাইড Draft হিসেবে import + /admin/guide-review page-এর package তৈরি। Cloudflare quota যাচাই ও আপনার word পেলেই deploy হবে।',
    detailEn:
      'Package ready: SMART guide imported as Draft + /admin/guide-review page. Deploys once Cloudflare quota is verified and you give the word.',
    addedAt: '2026-12-27',
  },
  {
    id: 'deploy-package-jan1',
    category: 'deploy',
    titleBn: 'Deploy package (1 জানুয়ারি quota reset-এর পর)',
    titleEn: 'Deploy package (after 1 Jan quota reset)',
    detailBn:
      'Dictionary collocation, daily news, library/guide redesign, Spoken/Caption fix — সব local NOT DEPLOYED। কোন route/package যাবে, সিদ্ধান্ত দরকার।',
    detailEn:
      'Dictionary collocations, daily news, library/guide redesign, Spoken/Caption fixes — all local, NOT DEPLOYED. Needs your route/package decision.',
    addedAt: '2026-12-27',
  },
  {
    id: 'held-news-publish',
    category: 'deploy',
    titleBn: 'Held news প্রকাশ',
    titleEn: 'Publish held news',
    detailBn:
      'সরকারি স্কুল ফলসহ 7টি যাচাইকৃত item local তৈরি, প্রকাশ হয়নি। Deploy অনুমোদনের সঙ্গে যুক্ত।',
    detailEn:
      '7 verified items incl. government school result are prepared locally, unpublished. Tied to deploy approval.',
    addedAt: '2026-12-27',
  },
  {
    id: 'store-swaps',
    category: 'store',
    titleBn: 'Store PDF swap অনুমোদন',
    titleEn: 'Store PDF swap approval',
    detailBn:
      '23টি rebuilt বই swap-ready local, live swap হয়নি। Medical 13টি প্রশ্নের corrected PDF-ও অনুমোদন বাকি।',
    detailEn:
      '23 rebuilt books are swap-ready locally; live swap not done. Corrected medical PDF (13 questions) also awaits approval.',
    addedAt: '2026-12-27',
  },
  {
    id: 'store-usd-price',
    category: 'store',
    titleBn: 'Store USD price',
    titleEn: 'Store USD price',
    detailBn: 'বিদেশি ক্রেতাদের জন্য USD দাম ঠিক করা বাকি।',
    detailEn: 'USD pricing for international buyers is still undecided.',
    addedAt: '2026-12-27',
  },
  {
    id: 'edubooks-review-phone',
    category: 'app',
    titleBn: 'EduBooks Play review ও phone test',
    titleEn: 'EduBooks Play review and phone test',
    detailBn:
      'v0.5.7 closed testing review-তে (27 ডিসে)। Approval এলে tester opt-in; আপনার phone-এ বই খোলা/speed যাচাই বাকি।',
    detailEn:
      'v0.5.7 is in closed-testing review (27 Dec). Tester opt-in after approval; your phone test of book opening/speed is pending.',
    addedAt: '2026-12-27',
  },
  {
    id: 'tools-app-release',
    category: 'app',
    titleBn: 'Tools app নতুন version release',
    titleEn: 'Tools app new version release',
    detailBn:
      'Local কাজ (v0.7.8+) তৈরি, release আপনার word ছাড়া নয়। Tester buffer 12-এর বেশি রাখা দরকার।',
    detailEn:
      'Local work (v0.7.8+) is ready; no release without your word. Tester buffer above 12 is needed.',
    addedAt: '2026-12-27',
  },
  {
    id: 'keystore-backup',
    category: 'app',
    titleBn: 'Keystore দুই জায়গায় backup',
    titleEn: 'Keystore two-place backup',
    detailBn:
      'Tools ও EduBooks upload keystore-এর দুই জায়গায় backup নিশ্চিত হয়নি। হারালে Play update বন্ধ হয়ে যাবে।',
    detailEn:
      'Two-place backup of the Tools and EduBooks upload keystores is unconfirmed. Losing them blocks Play updates.',
    addedAt: '2026-12-27',
  },
  {
    id: 'dictionary-du',
    category: 'decision',
    titleBn: 'Dictionary “Du” keep/prune',
    titleEn: 'Dictionary “Du” keep/prune',
    detailBn: 'একমাত্র thin শব্দ Du — রাখবেন নাকি বাদ দেবেন।',
    detailEn: 'The only thin word, Du — keep it or prune it.',
    addedAt: '2026-12-27',
  },
  {
    id: 'csp-endpoint',
    category: 'decision',
    titleBn: 'CSP report endpoint',
    titleEn: 'CSP report endpoint',
    detailBn: 'CSP report-only draft local তৈরি; report পাঠানোর endpoint সিদ্ধান্ত বাকি।',
    detailEn: 'CSP report-only draft is ready locally; the report endpoint decision is pending.',
    addedAt: '2026-12-27',
  },
  {
    id: 'cf-redirect-rule',
    category: 'decision',
    titleBn: 'Cloudflare Redirect Rule (double-slash)',
    titleEn: 'Cloudflare Redirect Rule (double-slash)',
    detailBn:
      'R1 double-slash fix-এর আসল সমাধান আপনার Cloudflare dashboard-এর Redirect Rule; 28 ডিসে GSC measurement-এর পর।',
    detailEn:
      'The real R1 double-slash fix is a Redirect Rule in your Cloudflare dashboard, after the 28 Dec GSC measurement.',
    addedAt: '2026-12-27',
  },
  {
    id: 'admob-decision',
    category: 'decision',
    titleBn: 'AdMob চালু করা',
    titleEn: 'Enable AdMob',
    detailBn:
      'EduBooks/Tools-এ আসল AdMob বসাতে আপনার account/ad unit ও Play declaration update লাগবে। এখন house ad চলছে।',
    detailEn:
      'Real AdMob in EduBooks/Tools needs your account/ad unit and a Play declaration update. House ads run for now.',
    addedAt: '2026-12-27',
  },
  {
    id: 'trade-licence',
    category: 'decision',
    titleBn: 'Trade licence / Play Organization',
    titleEn: 'Trade licence / Play Organization',
    detailBn:
      'Organization account-এ গেলে 12 tester/14 দিনের শর্ত লাগে না; trade licence + D-U-N-S লাগবে। খরচের সিদ্ধান্ত আপনার।',
    detailEn:
      'An Organization account removes the 12-tester/14-day rule; it needs a trade licence + D-U-N-S. The cost decision is yours.',
    addedAt: '2026-12-27',
  },
];

export type CeoDecision = 'approved' | 'rejected';

export interface CeoDecisionRecord {
  decision: CeoDecision;
  at: string; // ISO timestamp
}

export type CeoDecisionMap = Record<string, CeoDecisionRecord>;

const STORAGE_KEY = 'eduvelto-ceo-review-decisions-v1';

export function loadCeoDecisions(
  storage: Pick<Storage, 'getItem'> | undefined =
    typeof window !== 'undefined' ? window.localStorage : undefined,
): CeoDecisionMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: CeoDecisionMap = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      const rec = value as Partial<CeoDecisionRecord> | null;
      if (rec && (rec.decision === 'approved' || rec.decision === 'rejected')) {
        out[id] = { decision: rec.decision, at: typeof rec.at === 'string' ? rec.at : '' };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveCeoDecision(
  map: CeoDecisionMap,
  id: string,
  decision: CeoDecision,
  at: string,
  storage: Pick<Storage, 'setItem'> | undefined =
    typeof window !== 'undefined' ? window.localStorage : undefined,
): CeoDecisionMap {
  const next = { ...map, [id]: { decision, at } };
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full/blocked: keep the in-memory decision for this visit.
  }
  return next;
}

export function pendingCeoItems(
  queue: CeoQueueItem[],
  decisions: CeoDecisionMap,
): CeoQueueItem[] {
  return queue.filter((item) => !decisions[item.id]);
}
