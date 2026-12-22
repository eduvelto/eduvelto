// Eduvelto — Question Paper Generator PRICING (single source of truth).
// Split out of ./questionPaper on 5 Dec 2026 (audit fix #3, slow pages):
// the homepage needs only these few price constants, but importing them
// from ./questionPaper dragged the whole ~986 KB question catalogue
// (publicAcademicCq data) into the main bundle. This module is tiny and
// has no catalogue dependency, so the homepage can import it cheaply.
// ./questionPaper re-exports everything here, so existing imports keep
// working. Prices below are the actual prices shown to visitors
// (owner 22 Dec 2026: show only the real price, no reference price
// and no discount claim; never name another website).
/**
 *  PRICING (owner 22 Dec 2026): the amounts below ARE the real
 *  prices. Public pages show only these amounts — no reference /
 *  market price, no struck-through price and no discount claim.
 *  Free tier: 3 papers/month, watermarked. There is NO single
 *  all-in-one yearly tier — the per-class / bundle / coaching
 *  table below IS the pricing.
 */
export const QPG_FREE_MONTHLY_LIMIT = 3;
export const QPG_PRO_PER_PAPER_BDT = 49;
export const QPG_PRO_MONTHLY_BDT = 199;
/** Done-for-you custom paper service: the buyer orders on
 *  WhatsApp (mark distribution + requirements), a HUMAN
 *  (owner/team) builds the paper — never automated — and the PDF
 *  is delivered via WhatsApp. Real price: ৳49/paper, shown plain. */
export const QPG_CUSTOM_PAPER_BDT = 49;

/** One annual tier. `eduveltoBdt` is the real price shown. */
export interface QpgPriceTier {
  id: string;
  group: 'per-class' | 'per-subject' | 'bundle' | 'coaching';
  nameBn: string;
  nameEn: string;
  eduveltoBdt: number;
}

export const QPG_PRICE_TIERS: QpgPriceTier[] = [
  // Per-class annual, all subjects (1 yr).
  { id: 'class-6-8', group: 'per-class', nameBn: '৬ষ্ঠ / ৭ম / ৮ম শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Class 6 / 7 / 8 — annual, all subjects', eduveltoBdt: 300 },
  { id: 'class-9-10', group: 'per-class', nameBn: '৯ম / ১০ম শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Class 9 / 10 — annual, all subjects', eduveltoBdt: 450 },
  { id: 'class-11-12', group: 'per-class', nameBn: '১১শ / ১২শ শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Class 11 / 12 — annual, all subjects', eduveltoBdt: 390 },
  // Per subject (Class 6+) + subject-wise teacher (Class 6–10).
  { id: 'per-subject', group: 'per-subject', nameBn: 'প্রতি বিষয় (৬ষ্ঠ শ্রেণি+)', nameEn: 'Per subject (Class 6+)', eduveltoBdt: 75 },
  { id: 'subject-teacher', group: 'per-subject', nameBn: 'বিষয়ভিত্তিক শিক্ষক (৬ষ্ঠ–১০ম শ্রেণি, প্রতি বিষয়)', nameEn: 'Subject-wise teacher (Class 6–10, per subject)', eduveltoBdt: 210 },
  // Bundles, all subjects (1 yr).
  { id: 'bundle-6-8', group: 'bundle', nameBn: '৬ষ্ঠ–৮ম শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Class 6–8 bundle — annual, all subjects', eduveltoBdt: 750 },
  { id: 'bundle-6-10', group: 'bundle', nameBn: '৬ষ্ঠ–১০ম শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Class 6–10 bundle — annual, all subjects', eduveltoBdt: 1050 },
  // Coaching / institution, all subjects (1 yr).
  { id: 'coaching-6-12', group: 'coaching', nameBn: 'কোচিং / প্রতিষ্ঠান ৬ষ্ঠ–১২শ শ্রেণি — বার্ষিক, সব বিষয়', nameEn: 'Coaching / institution Class 6–12 — annual, all subjects', eduveltoBdt: 1350 },
];

/** Pro plan ids: per-paper + monthly + every annual tier id. */
export type QpgProPlan = 'per-paper' | 'monthly' | QpgPriceTier['id'];

/** Exact amount per plan — the validator + rules enforce these. */
export const QPG_PRO_PLAN_AMOUNTS: Record<QpgProPlan, number> = {
  'per-paper': QPG_PRO_PER_PAPER_BDT,
  monthly: QPG_PRO_MONTHLY_BDT,
  ...Object.fromEntries(QPG_PRICE_TIERS.map((t) => [t.id, t.eduveltoBdt])),
} as Record<QpgProPlan, number>;

export function qpgPriceTierById(id: string): QpgPriceTier | undefined {
  return QPG_PRICE_TIERS.find((t) => t.id === id);
}

/** Cheapest annual tier — used by the download dialog's Pro summary.
 *  (Per-subject ৳75 is not annual, so it is excluded.) */
export const QPG_CHEAPEST_ANNUAL_BDT = Math.min(
  ...QPG_PRICE_TIERS.filter((t) => t.group !== 'per-subject').map((t) => t.eduveltoBdt),
);
/** Shown ONLY in the payment step of the download dialog. */
export const QPG_PAYMENT_NUMBER = '+8801754267001';
/** Payment-confirmation WhatsApp — BRANDED REDIRECT (owner 25 Nov
 *  10:19, FINAL — SUPERSEDES the 10:17 wa.me/eduvelto instruction:
 *  the owner reports messages do NOT come through with the username
 *  link, so the username link is NOT used).
 *
 *  Visitors see and click ONLY https://eduvelto.com/whatsapp — the
 *  raw number never appears in any link text or button. The redirect
 *  (firebase.json hosting redirect + the /whatsapp SPA route as a
 *  dev/preview fallback) points at the number link below. The hosting
 *  redirect is a 302, not a 301: the target will change to the
 *  wa.me/message/... short link when the owner sends it, and a 301
 *  would be cached permanently by browsers.
 *
 *  Buyers message after paying with the TrxID + the last 3 digits of
 *  the sender's bKash/Nagad number; also the support contact for any
 *  problem. The on-site TrxID form stays the record of the order;
 *  WhatsApp is the confirmation/support channel. */
export const QPG_WHATSAPP_URL = 'https://eduvelto.com/whatsapp';
/** Redirect destination for eduvelto.com/whatsapp (the number link). */
export const QPG_WHATSAPP_TARGET_URL = 'https://wa.me/8801975225751';
/** PREFERRED short link (owner 25 Nov 10:19): the WhatsApp Business
 *  short link (wa.me/message/...) from his app — it hides the number
 *  completely. PENDING — the owner will send it when he has it; THEN
 *  this becomes the redirect target instead of the number link.
 *  null until then. Do NOT invent one. */
export const QPG_WHATSAPP_SHORT_LINK: string | null = null;
export const QPG_WHATSAPP_USERNAME = '@eduvelto';
/** Eduvelto WhatsApp account's NUMBER (owner 25 Nov 10:17):
 *  +8801975225751 — https://wa.me/8801975225751 resolves to the
 *  Eduvelto account (book logo, display name "Eduvelto"). Recorded
 *  here as a fact and as the redirect target: MOST LIKELY the same
 *  account as @eduvelto, NOT strictly proven from the page alone.
 *  Never displayed to visitors — the branded redirect hides it. */
export const QPG_WHATSAPP_NUMBER = '+8801975225751';
/** Single centered watermark on every free page + preview overlay
 *  (owner 25 Nov 19:03 — one big mark in the middle, no diagonal grid). */
export const QPG_WATERMARK_TEXT = 'eduvelto.com';
/** FINAL border wording (owner 25 Nov 08:38 — SUPERSEDES the earlier
 *  free-PDF border phrase; that old phrase must appear NOWHERE in
 *  code, UI or PDF). */
export const QPG_BORDER_CREDIT = 'Powered by Eduvelto.com';
/** Book Reader Security: NO specs exist yet (owner 25 Nov 08:38) —
 *  checklist item only. Do NOT invent specs for it here. */
export const QPG_BOOK_READER_SECURITY_SPEC: null = null;
