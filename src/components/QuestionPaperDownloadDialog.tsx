// Eduvelto — Question Paper Generator: download dialog.
//
// Shown when the teacher clicks "Generate Question Paper" (i.e. at
// download time, for a GENERATED PAPER ONLY — never a full-bank
// download; no code path here can download the question bank).
//
//   Option 1 — Download Free (With Eduvelto Watermark), ৳0:
//     rasterized canvas PDF, ONE large centered eduvelto.com
//     watermark per page (owner 25 Nov 19:03),
//     "Powered by Eduvelto.com" inside the question border. Counts
//     against the 3/month free quota — Firestore qpgUsage for
//     signed-in users (Phase 2, spec §5), the local demo counter
//     only for guests and as a fallback while the qpg rules are not
//     yet deployed (the fallback is labelled "ডেমো কোটা, স্থানীয়").
//   Option 2 — Download Without Eduvelto Watermark (Pro):
//     ৳49 per paper OR ৳199/month OR class-based annual from ৳300 —
//     real prices only (owner 22 Dec 2026). Clean PDF + logo +
//     optional Answer Key sheet + Word (.docx).
//     Phase 2: the TrxID form SUBMITS to qpgProOrders (pending-review)
//     — the admin reviews the TrxID manually and approves/rejects;
//     approval unlocks Pro (single-paper credit, monthly 30 days,
//     annual 365 days, tier-scoped). The rules are in firestore.rules
//     but NOT deployed yet — until the owner approves the rules deploy
//     (§8.6), a submit fails with permission-denied and the dialog
//     says so honestly and points to WhatsApp instead of pretending
//     the order went through. NO time promise is shown anywhere
//     (turnaround proposal 12h, §8.2, undecided).
//
// A single-paper credit is consumed ONCE per paper: the first clean
// export (PDF or DOCX) in this dialog decrements remainingUses; later
// clean exports of the same paper in the same dialog do not. (A
// reopened dialog re-derives the status — the credit is already spent.)

import { useEffect, useState } from 'react';
import { Link } from './LangLink';
import { AlertBox, Button, Card } from './ui';
import { CopyNumberButton } from './DonationMethods';
import { useLanguage } from '../i18n/LanguageContext';
import RewardedAdButton from './RewardedAdButton';
import { db } from '../firebase';
import {
  QPG_CHEAPEST_ANNUAL_BDT,
  QPG_FREE_MONTHLY_LIMIT,
  QPG_PAYMENT_NUMBER,
  QPG_PRICE_TIERS,
  QPG_PRO_MONTHLY_BDT,
  QPG_PRO_PER_PAPER_BDT,
  QPG_PRO_PLAN_AMOUNTS,
  QPG_WHATSAPP_URL,
  QPG_WHATSAPP_USERNAME,
  qpgPriceTierById,
  type QpgPriceTier,
} from '../lib/qpgPricing';
import { type QpgPaper } from '../lib/questionPaper';
import {
  getDemoUsage,
  recordDemoFreeDownload,
  type QpgProPlan,
} from '../lib/questionPaperUsage';
import {
  buildQpgProOrder,
  QPG_PRO_LOCKED,
  validateQpgProOrderSubmission,
  type QpgProStatus,
} from '../lib/qpgProOrders';
import {
  clearCachedProStatus,
  decrementSinglePaperCredit,
  getQpgUsage,
  loadCachedProStatus,
  loadQpgProStatus,
  recordQpgFreeDownload,
  submitQpgProOrder,
} from '../lib/qpgFirestore';
import { downloadCleanPaperPdf, prepareWatermarkedPaperPdf, savePreparedQpgPdf } from '../lib/questionPaperPdf';
import { downloadCleanPaperDocx } from '../lib/questionPaperDocx';
import { compressLogoToDataUrl } from '../lib/questionPaperLogo';

interface QpgUsageView {
  used: number;
  limit: number;
  remaining: number;
}

export function QuestionPaperDownloadDialog(props: {
  paper: QpgPaper;
  /** Signed-in uid, or 'guest' when signed out (demo quota key). */
  uid: string;
  /** Attach the printable OMR Bubble Sheet — free toggle (owner
   *  25 Nov 09:43): watermarked on free papers, clean on Pro papers. */
  includeOmrSheet?: boolean;
  /** Pro status loaded by the parent (one query per session). When
   *  absent and the user is signed in, the dialog loads it itself
   *  (sessionStorage-cached). */
  proStatus?: QpgProStatus | null;
  onClose: () => void;
}) {
  const { t: tr, lang } = useLanguage();
  const isEn = lang !== 'bn';
  const isGuest = props.uid === 'guest';
  const [usage, setUsage] = useState<QpgUsageView>(() => getDemoUsage(props.uid));
  /** 'firestore' once the real qpgUsage doc has been read; 'demo'
   *  for guests and while the qpg rules are not yet deployed (the
   *  local counter then enforces the quota, labelled honestly). */
  const [usageSource, setUsageSource] = useState<'firestore' | 'demo'>('demo');
  const [downloading, setDownloading] = useState(false);
  const [freeDone, setFreeDone] = useState(false);
  const [freeError, setFreeError] = useState('');
  const [proStatus, setProStatus] = useState<QpgProStatus>(props.proStatus ?? QPG_PRO_LOCKED);
  const [cleanBusy, setCleanBusy] = useState(false);
  const [cleanError, setCleanError] = useState('');
  const [cleanNote, setCleanNote] = useState('');
  /** True once this paper's single-paper credit was spent in this dialog. */
  const [creditSpent, setCreditSpent] = useState(false);
  const [plan, setPlan] = useState<QpgProPlan>('monthly');
  const [method, setMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [trxId, setTrxId] = useState('');
  const [senderLast3, setSenderLast3] = useState('');
  const [senderWhatsapp, setSenderWhatsapp] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitDone, setSubmitDone] = useState(false);
  /** Pro export options (Day 4 hardening, 26 Nov 2026): Answer Key
   *  sheet on by default (the Pro PDF carries it unless the teacher
   *  opts out); the institution logo lives only in this dialog's
   *  memory — never uploaded anywhere. */
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | null>(null);
  const [logoName, setLogoName] = useState('');
  const [logoError, setLogoError] = useState('');

  const proUnlocked = proStatus.proUnlocked;

  // Signed-in users: read the real Firestore quota + Pro status.
  // Any Firestore failure (rules not deployed yet) keeps the demo
  // counter — the quota still holds locally, labelled honestly.
  useEffect(() => {
    if (props.proStatus) {
      setProStatus(props.proStatus);
    } else if (!isGuest && db) {
      let alive = true;
      void loadCachedProStatus(db, props.uid)
        .then((s) => {
          if (alive) setProStatus(s);
        })
        .catch(() => {
          // Rules not deployed yet — Pro stays locked, honestly.
        });
      return () => {
        alive = false;
      };
    }
  }, [props.proStatus, isGuest, props.uid]);

  useEffect(() => {
    if (isGuest || !db) return;
    let alive = true;
    void getQpgUsage(db, props.uid)
      .then((r) => {
        if (!alive) return;
        setUsage({ used: r.freeDownloads, limit: QPG_FREE_MONTHLY_LIMIT, remaining: Math.max(0, QPG_FREE_MONTHLY_LIMIT - r.freeDownloads) });
        setUsageSource('firestore');
      })
      .catch(() => {
        // Rules not deployed yet — keep the demo counter.
      });
    return () => {
      alive = false;
    };
  }, [isGuest, props.uid]);

  const planPrice = QPG_PRO_PLAN_AMOUNTS[plan];
  const planLabel =
    plan === 'per-paper'
      ? isEn
        ? `Per paper ৳${QPG_PRO_PER_PAPER_BDT}`
        : `প্রতি পেপার ৳${QPG_PRO_PER_PAPER_BDT}`
      : plan === 'monthly'
        ? isEn
          ? `Monthly ৳${QPG_PRO_MONTHLY_BDT}`
          : `মাসিক ৳${QPG_PRO_MONTHLY_BDT}`
        : ((isEn ? qpgPriceTierById(plan)?.nameEn : qpgPriceTierById(plan)?.nameBn) ?? plan);

  const onFreeDownload = async () => {
    setFreeError('');
    setDownloading(true);
    try {
      if (usage.remaining <= 0) {
        setFreeError(isEn ? `This month’s ${usage.limit} free papers are finished — take Pro for unlimited downloads.` : `এই মাসের ${usage.limit}টি ফ্রি পেপার শেষ — Pro নিলে আনলিমিটেড ডাউনলোড করা যাবে।`);
        return;
      }
      // Prepare the PDF first (11 Dec 2026 fix): quota is recorded
      // only after generation succeeds, so a failed render never
      // burns one of the teacher's 3 free papers.
      const prepared = await prepareWatermarkedPaperPdf(props.paper, {
        includeOmrSheet: props.includeOmrSheet,
        userLabel: props.uid,
      });
      let rec: { allowed: boolean; used: number; remaining: number; limit: number };
      if (isGuest || !db) {
        const demo = recordDemoFreeDownload(props.uid);
        rec = { allowed: demo.allowed, used: demo.usage.used, remaining: demo.usage.remaining, limit: demo.usage.limit };
      } else {
        try {
          rec = await recordQpgFreeDownload(db, props.uid);
          setUsageSource('firestore');
        } catch {
          const demo = recordDemoFreeDownload(props.uid);
          rec = { allowed: demo.allowed, used: demo.usage.used, remaining: demo.usage.remaining, limit: demo.usage.limit };
          setUsageSource('demo');
        }
      }
      if (!rec.allowed) {
        setUsage({ used: rec.used, limit: rec.limit, remaining: rec.remaining });
        setFreeError(isEn ? `This month’s ${rec.limit} free papers are finished — take Pro for unlimited downloads.` : `এই মাসের ${rec.limit}টি ফ্রি পেপার শেষ — Pro নিলে আনলিমিটেড ডাউনলোড করা যাবে।`);
        return;
      }
      savePreparedQpgPdf(prepared);
      setUsage({ used: rec.used, limit: rec.limit, remaining: rec.remaining });
      setFreeDone(true);
    } catch (err) {
      setFreeError(isEn ? `PDF could not be created: ${err instanceof Error ? err.message : 'unknown error'}` : `PDF তৈরি করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`);
    } finally {
      setDownloading(false);
    }
  };

  /** After a clean export, spend the single-paper credit once per
   *  paper (this dialog). A failed decrement is reported honestly —
   *  the download already happened, so the buyer is told to contact
   *  support rather than silently keeping the credit. */
  const consumeCreditIfNeeded = async () => {
    if (creditSpent) return;
    if (proStatus.plan !== 'per-paper' || !proStatus.orderId) return;
    if (!db) {
      setCleanNote(tr({ bn: 'ক্রেডিট কাটা যায়নি — ডাউনলোড হয়েছে, তবে ক্রেডিটের বিষয়ে WhatsApp-এ জানান।', en: 'The credit could not be deducted — the download happened, but please tell us about the credit on WhatsApp.' }));
      return;
    }
    setCreditSpent(true);
    try {
      await decrementSinglePaperCredit(db, proStatus.orderId);
      clearCachedProStatus();
      const fresh = await loadQpgProStatus(db, props.uid);
      setProStatus(fresh);
      setCleanNote(tr({ bn: 'একক পেপারের ক্রেডিট ব্যবহার হয়েছে।', en: 'The single-paper credit has been used.' }));
    } catch {
      setCleanNote(tr({ bn: 'ক্রেডিট কাটা যায়নি — ডাউনলোড হয়েছে, তবে ক্রেডিটের বিষয়ে WhatsApp-এ জানান।', en: 'The credit could not be deducted — the download happened, but please tell us about the credit on WhatsApp.' }));
    }
  };

  const onCleanPdfDownload = async () => {
    setCleanError('');
    setCleanNote('');
    setCleanBusy(true);
    try {
      await downloadCleanPaperPdf(props.paper, {
        proUnlocked,
        customLogoDataUrl,
        includeAnswerKey,
        includeOmrSheet: props.includeOmrSheet,
      });
      await consumeCreditIfNeeded();
    } catch (err) {
      setCleanError(err instanceof Error ? err.message : tr({ bn: 'পরিষ্কার PDF ডাউনলোড করা যায়নি।', en: 'The clean PDF could not be downloaded.' }));
    } finally {
      setCleanBusy(false);
    }
  };

  const onDocxDownload = async () => {
    setCleanError('');
    setCleanNote('');
    try {
      await downloadCleanPaperDocx(props.paper, { proUnlocked, includeAnswerKey });
      await consumeCreditIfNeeded();
    } catch (err) {
      setCleanError(err instanceof Error ? err.message : tr({ bn: 'Word ডাউনলোড করা যায়নি।', en: 'Word could not be downloaded.' }));
    }
  };

  const onTrxSubmit = async () => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const order = buildQpgProOrder({
        uid: props.uid,
        plan,
        paymentMethod: method,
        trxId,
        senderLast3,
        senderWhatsapp: senderWhatsapp.trim() || undefined,
        couponCode: couponCode.trim() || undefined,
        source: 'onsite',
      });
      const errors = validateQpgProOrderSubmission(order);
      if (errors.length > 0) {
        setSubmitError(errors.join(' '));
        return;
      }
      if (isGuest) {
        setSubmitError(tr({ bn: 'TrxID জমা দিতে লগইন করুন — অর্ডার আপনার অ্যাকাউন্টের সঙ্গে যুক্ত থাকবে।', en: 'Log in to submit the TrxID — the order will be linked to your account.' }));
        return;
      }
      if (!db) {
        setSubmitError(
          tr({
            bn: 'অর্ডার জমা দেওয়া যায়নি — Pro যাচাই ব্যবস্থা এখনো চালু হয়নি। অনুগ্রহ করে WhatsApp-এ TrxID + পাঠানো নম্বরের শেষ ৩ সংখ্যা পাঠান, তাহলে Pro সক্রিয় করা হবে।',
            en: 'The order could not be submitted — the Pro verification system is not on yet. Please send the TrxID + the last 3 digits of the sending number on WhatsApp, and Pro will be activated.',
          }),
        );
        return;
      }
      await submitQpgProOrder(db, order);
      setSubmitDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/permission-denied/i.test(msg)) {
        setSubmitError(
          tr({
            bn: 'অর্ডার জমা দেওয়া যায়নি — Pro যাচাই ব্যবস্থা এখনো চালু হয়নি। অনুগ্রহ করে WhatsApp-এ TrxID + পাঠানো নম্বরের শেষ ৩ সংখ্যা পাঠান, তাহলে Pro সক্রিয় করা হবে।',
            en: 'The order could not be submitted — the Pro verification system is not on yet. Please send the TrxID + the last 3 digits of the sending number on WhatsApp, and Pro will be activated.',
          }),
        );
      } else {
        setSubmitError(isEn ? `The order could not be submitted: ${msg || 'unknown error'} — please tell us on WhatsApp.` : `অর্ডার জমা দেওয়া যায়নি: ${msg || 'অজানা ত্রুটি'} — অনুগ্রহ করে WhatsApp-এ জানান।`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={tr({ bn: 'প্রশ্নপত্র ডাউনলোড', en: 'Question paper download' })}
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        background: 'rgba(0,0,0,0.55)', display: 'flex',
        alignItems: 'flex-start', justifyContent: 'center',
        overflowY: 'auto', padding: '24px 12px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div style={{ background: 'var(--surface, #fff)', borderRadius: 12, maxWidth: 640, width: '100%', padding: 20 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{tr({ bn: 'প্রশ্নপত্র ডাউনলোড', en: 'Question Paper Download' })}</h2>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--ink-soft)' }}>
          {tr({ bn: 'শুধু এই তৈরি করা পেপারটি ডাউনলোড করা যায় — পুরো প্রশ্ন ব্যাংক ডাউনলোড করা যায় না।', en: 'Only this created paper can be downloaded — the full question bank cannot be downloaded.' })}
        </p>

        {/* Option 1 — Free, watermarked */}
        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>
            {tr({ bn: 'Download Free (With Eduvelto Watermark) — ৳০', en: 'Download Free (With Eduvelto Watermark) — ৳0' })}
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--ink-soft)' }}>
            {tr({
              bn: 'জলছাপসহ (watermarked) র‍্যাস্টার PDF — প্রতি পাতায় eduvelto.com জলছাপ, প্রশ্নের বাক্সের ভেতরে “Powered by Eduvelto.com” লেখা। PDF-এর লেখা সিলেক্ট/এডিট করা যায় না।',
              en: 'Watermarked raster PDF — an eduvelto.com watermark on every page, “Powered by Eduvelto.com” inside the question box. The PDF text cannot be selected/edited.',
            })}
            {props.includeOmrSheet
              ? tr({ bn: ' OMR Bubble Sheet সংযুক্ত আছে — জলছাপসহ (ফ্রি পেপারের নিয়মে)। OMR যাচাই সম্পূর্ণ ফ্রি।', en: ' The OMR Bubble Sheet is attached — watermarked (by the free-paper rule). OMR checking is completely free.' })
              : ''}
          </p>
          <p style={{ margin: '0 0 10px', fontSize: 13 }}>
            {isEn
              ? `Free quota${usageSource === 'demo' ? ' (demo, local)' : ''}: used this month ${usage.used}/${usage.limit} — ${usage.remaining} left`
              : `ফ্রি কোটা${usageSource === 'demo' ? ' (ডেমো, স্থানীয়)' : ''}: এই মাসে ব্যবহার ${usage.used}/${usage.limit} — বাকি ${usage.remaining}টি`}
          </p>
          {freeError ? <AlertBox tone="error">{freeError}</AlertBox> : null}
          {freeDone ? (
            <AlertBox tone="ok">{isEn ? `Free PDF downloaded. Quota: ${usage.used}/${usage.limit} used.` : `ফ্রি PDF ডাউনলোড হয়েছে। কোটা: ${usage.used}/${usage.limit} ব্যবহৃত।`}</AlertBox>
          ) : (
            <>
              {/* Ads rollout B2 (27 Nov 2026): the free watermarked PDF goes
                  through RewardedAdButton (30s) — Free Download is live and
                  counts against the 3/month quota exactly as before; the
                  gate is disabled while generating or when the quota is
                  exhausted, so it can never re-enable a blocked download.
                  The Pro clean PDF / DOCX buttons below stay payment-gated
                  only — NO rewarded gate on top of a payment gate. */}
              <RewardedAdButton
                lang={lang}
                durationSeconds={30}
                disabled={downloading || usage.remaining <= 0}
                onFreeDownload={() => void onFreeDownload()}
              />
              {downloading ? (
                <p style={{ fontSize: 13, margin: '8px 0 0' }}>{tr({ bn: 'PDF তৈরি হচ্ছে…', en: 'Creating PDF…' })}</p>
              ) : null}
            </>
          )}
          {usage.remaining <= 0 && !freeDone ? (
            <p style={{ fontSize: 13, color: 'var(--error)', margin: '8px 0 0' }}>
              {isEn
                ? `This month’s ${usage.limit} free papers are finished. Take Pro for unlimited downloads.`
                : `এই মাসের ${usage.limit}টি ফ্রি পেপার শেষ। Pro নিলে আনলিমিটেড ডাউনলোড করা যাবে।`}
            </p>
          ) : null}
        </Card>

        {/* Option 2 — Pro */}
        <Card>
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>
            Download Without Eduvelto Watermark (Pro) {proUnlocked ? '' : '🔒'}
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--ink-soft)' }}>
            {isEn
              ? `Clean PDF without watermark — your institution’s own logo, optional Answer Key sheet. Price: ৳${QPG_PRO_PER_PAPER_BDT} per paper or ৳${QPG_PRO_MONTHLY_BDT}/month or class-based yearly from ৳${QPG_CHEAPEST_ANNUAL_BDT}. `
              : `জলছাপ ছাড়া পরিষ্কার PDF — প্রতিষ্ঠানের নিজস্ব লোগো, ঐচ্ছিক Answer Key শিট। মূল্য: প্রতি পেপার ৳${QPG_PRO_PER_PAPER_BDT} অথবা ৳${QPG_PRO_MONTHLY_BDT}/মাস অথবা ক্লাসভিত্তিক বার্ষিক ৳${QPG_CHEAPEST_ANNUAL_BDT} থেকে। `}
            <Link to="/pricing">{tr({ bn: 'সম্পূর্ণ মূল্য তালিকা দেখুন', en: 'See the full price list' })}</Link>
          </p>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--ink-soft)' }}>
            {tr({
              bn: 'Pro-তে আরও আছে: ফন্ট / কলাম / স্পেসিং / ডিভাইডার স্টাইল, কাস্টম লোগো আপলোড, এডিটেবল লেআউট, এক ক্লিকে Answer Key শিট, Word (.docx) ডাউনলোড। OMR Bubble Sheet পেপারের টিয়ার অনুযায়ী আসে — ফ্রি পেপারে জলছাপসহ, Pro পেপারে পরিষ্কার; OMR যাচাই (স্কোর করা) সম্পূর্ণ ফ্রি, কোনো Pro লাগে না।',
              en: 'Pro also has: fonts / columns / spacing / divider styles, custom logo upload, editable layout, one-click Answer Key sheet, Word (.docx) download. The OMR Bubble Sheet comes by paper tier — watermarked on free papers, clean on Pro papers; OMR checking (scoring) is completely free, no Pro needed.',
            })}
          </p>
          {proUnlocked ? (
            <AlertBox tone="ok">
              {tr({ bn: 'Pro সক্রিয় আছে', en: 'Pro is active' })}
              {proStatus.plan === 'per-paper'
                ? isEn
                  ? ` — single-paper credits left: ${proStatus.singlePaperCredits}.`
                  : ` — একক পেপার ক্রেডিট বাকি ${proStatus.singlePaperCredits}টি।`
                : proStatus.expiresAt
                  ? isEn
                    ? ` — expires ${new Date(proStatus.expiresAt).toLocaleDateString('en-GB')}.`
                    : ` — মেয়াদ ${new Date(proStatus.expiresAt).toLocaleDateString('bn-BD')}.`
                  : tr({ bn: '।', en: '.' })}
            </AlertBox>
          ) : (
            <AlertBox tone="info">
              {tr({
                bn: 'নিচের ফর্মে পেমেন্টের TrxID জমা দিন — যাচাইয়ের পর Pro সক্রিয় হবে। যাচাই হাতে করা হয়, তাই অনুমোদনের জন্য অপেক্ষা করুন।',
                en: 'Submit the payment TrxID in the form below — Pro will be activated after verification. Verification is done by hand, so please wait for approval.',
              })}
            </AlertBox>
          )}
          <label style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center', marginTop: 12 }}>
            <input
              type="checkbox"
              checked={includeAnswerKey}
              onChange={(e) => setIncludeAnswerKey(e.target.checked)}
              disabled={!proUnlocked}
            />{' '}
            {tr({ bn: 'Answer Key শিট যুক্ত করুন (Pro PDF + Word-এর শেষে যুক্ত হবে)', en: 'Attach the Answer Key sheet (added at the end of the Pro PDF + Word)' })}
          </label>
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button disabled={!proUnlocked || cleanBusy} onClick={() => void onCleanPdfDownload()}>
              {cleanBusy ? tr({ bn: 'PDF তৈরি হচ্ছে…', en: 'Creating PDF…' }) : tr({ bn: 'পরিষ্কার PDF ডাউনলোড (Pro)', en: 'Download clean PDF (Pro)' })}
            </Button>
            <Button disabled={!proUnlocked} onClick={() => void onDocxDownload()}>
              {tr({ bn: 'Word (.docx) ডাউনলোড (Pro)', en: 'Download Word (.docx) (Pro)' })}
            </Button>
          </div>
          {!proUnlocked ? (
            <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '6px 0 0' }}>
              {tr({ bn: 'Pro সক্রিয় থাকলে এই বোতামগুলো চালু হবে।', en: 'These buttons will turn on when Pro is active.' })}
            </p>
          ) : null}
          {cleanError ? (
            <p style={{ fontSize: 13, color: 'var(--error)', margin: '6px 0 0' }}>{cleanError}</p>
          ) : null}
          {cleanNote ? (
            <p style={{ fontSize: 13, color: 'var(--success)', margin: '6px 0 0' }}>{cleanNote}</p>
          ) : null}
          <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '6px 0 0' }}>
            {tr({
              bn: 'Pro Word ডাউনলোড: এডিটেবল টেক্সট (.docx) — PDF-এর মতো রাস্টার নয়। পেপার + ঐচ্ছিক Answer Key শিট।',
              en: 'Pro Word download: editable text (.docx) — not raster like the PDF. Paper + optional Answer Key sheet.',
            })}
          </p>
          <fieldset style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginTop: 12 }}>
            <legend style={{ fontSize: 13, fontWeight: 700 }}>{tr({ bn: 'Pro আপগ্রেড — bKash / Nagad TrxID', en: 'Pro upgrade — bKash / Nagad TrxID' })}</legend>
            {submitDone ? (
              <AlertBox tone="ok">
                {tr({ bn: 'অর্ডার জমা হয়েছে — যাচাইয়ের পর Pro সক্রিয় হবে। আপনার অর্ডারের অবস্থা ', en: 'Order submitted — Pro will be activated after verification. You can see your order status on the ' })}
                <Link to="/my-orders">{tr({ bn: 'আমার অর্ডার', en: 'My Orders' })}</Link>
                {tr({ bn: ' পাতায় দেখতে পাবেন।', en: ' page.' })}
              </AlertBox>
            ) : (
              <>
                <p style={{ fontSize: 13, margin: '0 0 8px' }}>
                  {tr({ bn: 'পেমেন্ট নম্বর (শুধু এই ধাপে দেখানো হয়):', en: 'Payment number (shown only at this step):' })} <strong>{QPG_PAYMENT_NUMBER}</strong> (bKash / Nagad)
                </p>
                <div style={{ margin: '0 0 8px' }}>
                  <CopyNumberButton number={QPG_PAYMENT_NUMBER} />
                </div>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'প্ল্যান', en: 'Plan' })}
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as QpgProPlan)}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, boxSizing: 'border-box' }}
                  >
                    <optgroup label={tr({ bn: 'একক / মাসিক', en: 'Single / Monthly' })}>
                      <option value="per-paper">{isEn ? `Per paper — ৳${QPG_PRO_PER_PAPER_BDT}` : `প্রতি পেপার — ৳${QPG_PRO_PER_PAPER_BDT}`}</option>
                      <option value="monthly">{isEn ? `Monthly — ৳${QPG_PRO_MONTHLY_BDT}` : `মাসিক — ৳${QPG_PRO_MONTHLY_BDT}`}</option>
                    </optgroup>
                    {(
                      [
                        ['per-class', tr({ bn: 'প্রতি ক্লাস বার্ষিক — সব বিষয়', en: 'Per class yearly — all subjects' })],
                        ['per-subject', tr({ bn: 'প্রতি বিষয়', en: 'Per subject' })],
                        ['bundle', tr({ bn: 'বান্ডেল — সব বিষয় (১ বছর)', en: 'Bundle — all subjects (1 year)' })],
                        ['coaching', tr({ bn: 'কোচিং / প্রতিষ্ঠান — সব বিষয় (১ বছর)', en: 'Coaching / institution — all subjects (1 year)' })],
                      ] as Array<[QpgPriceTier['group'], string]>
                    ).map(([group, label]) => (
                      <optgroup key={group} label={label}>
                        {QPG_PRICE_TIERS.filter((t) => t.group === group).map((t) => (
                          <option key={t.id} value={t.id}>
                            {isEn ? t.nameEn : t.nameBn} — ৳{t.eduveltoBdt}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                  {(['bkash', 'nagad'] as const).map((m) => (
                    <label key={m} style={{ fontSize: 13 }}>
                      <input
                        type="radio"
                        name="qpg-method"
                        checked={method === m}
                        onChange={() => setMethod(m)}
                      />{' '}
                      {m === 'bkash' ? 'bKash' : 'Nagad'}
                    </label>
                  ))}
                </div>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'TrxID (১০ অক্ষর)', en: 'TrxID (10 characters)' })}
                  <input
                    type="text"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder={tr({ bn: 'পেমেন্টের TrxID লিখুন', en: 'Write the payment TrxID' })}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, boxSizing: 'border-box' }}
                  />
                </label>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'পাঠানো নম্বরের শেষ ৩ সংখ্যা', en: 'Last 3 digits of the sending number' })}
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={senderLast3}
                    onChange={(e) => setSenderLast3(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
                    placeholder={tr({ bn: 'যেমন: 123', en: 'e.g. 123' })}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, boxSizing: 'border-box' }}
                  />
                </label>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'আপনার WhatsApp নম্বর (ঐচ্ছিক)', en: 'Your WhatsApp number (optional)' })}
                  <input
                    type="text"
                    value={senderWhatsapp}
                    onChange={(e) => setSenderWhatsapp(e.target.value)}
                    placeholder={tr({ bn: 'যেমন: 01XXXXXXXXX', en: 'e.g. 01XXXXXXXXX' })}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, boxSizing: 'border-box' }}
                  />
                </label>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'কুপন কোড (যদি থাকে)', en: 'Coupon code (if any)' })}
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder={tr({ bn: 'অবদানের কুপন কোড', en: 'Contribution coupon code' })}
                    style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, boxSizing: 'border-box' }}
                  />
                </label>
                <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                  {tr({ bn: 'কুপন থাকলে যাচাই সাপেক্ষে প্রযোজ্য হবে — ছাড় নিজে থেকে কাটা হয় না।', en: 'If you have a coupon it applies subject to verification — no discount is deducted automatically.' })}
                </p>
                <p style={{ fontSize: 13, margin: '0 0 10px' }}>
                  {tr({ bn: 'মোট:', en: 'Total:' })} ৳{planPrice} ({planLabel}) — {method === 'bkash' ? 'bKash' : 'Nagad'} ({QPG_PAYMENT_NUMBER})
                </p>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {tr({ bn: 'প্রতিষ্ঠানের লোগো আপলোড (Pro)', en: 'Upload institution logo (Pro)' })} 🔒
                  <input
                    type="file"
                    accept="image/*"
                    disabled={!proUnlocked}
                    style={{ display: 'block', marginTop: 4 }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      void compressLogoToDataUrl(f).then((url) => {
                        if (url) {
                          setCustomLogoDataUrl(url);
                          setLogoName(f.name);
                          setLogoError('');
                        } else {
                          setCustomLogoDataUrl(null);
                          setLogoName('');
                          setLogoError(tr({ bn: 'লোগোটি পড়া যায়নি বা ৫০KB-এর নিচে আনা যায়নি — অন্য ছবি চেষ্টা করুন।', en: 'The logo could not be read or brought under 50KB — try another image.' }));
                        }
                      });
                    }}
                  />
                </label>
                {customLogoDataUrl ? (
                  <p style={{ fontSize: 12, color: 'var(--success)', margin: '0 0 10px' }}>
                    {isEn ? `Logo uploaded: ${logoName} — the logo will appear in the clean PDF. ` : `লোগো আপলোড হয়েছে: ${logoName} — পরিষ্কার PDF-এ লোগো আসবে। `}
                    <button
                      type="button"
                      onClick={() => {
                        setCustomLogoDataUrl(null);
                        setLogoName('');
                      }}
                      style={{ background: 'none', border: 'none', padding: 0, color: 'var(--error)', textDecoration: 'underline', cursor: 'pointer', fontSize: 12 }}
                    >
                      {tr({ bn: 'সরান', en: 'Remove' })}
                    </button>
                  </p>
                ) : null}
                {logoError ? <p style={{ fontSize: 12, color: 'var(--error)', margin: '0 0 10px' }}>{logoError}</p> : null}
                <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                  {tr({ bn: 'Pro-তে লোগো আপলোড করলে ছবিটি এই পেপারের পরিষ্কার PDF-এর হেডারে যুক্ত হবে।', en: 'Uploading a logo in Pro adds the image to the header of this paper’s clean PDF.' })}
                </p>
                {submitError ? <AlertBox tone="error">{submitError}</AlertBox> : null}
                <Button onClick={() => void onTrxSubmit()} disabled={submitting}>
                  {submitting ? tr({ bn: 'জমা দেওয়া হচ্ছে…', en: 'Submitting…' }) : tr({ bn: 'TrxID জমা দিন', en: 'Submit TrxID' })}
                </Button>
              </>
            )}
          </fieldset>
          <div style={{ marginTop: 12, fontSize: 13, lineHeight: 1.7 }}>
            <strong>{tr({ bn: 'পেমেন্টের পর WhatsApp-এ জানান:', en: 'Tell us on WhatsApp after payment:' })}</strong>{' '}
            {isEn
              ? `After paying, send your TrxID + the last 3 digits of the sending bKash/Nagad number on WhatsApp (${QPG_WHATSAPP_USERNAME}) — then Pro will be activated quickly. For any problem, contact the same WhatsApp. `
              : `পেমেন্ট করার পর WhatsApp-এ (${QPG_WHATSAPP_USERNAME}) আপনার TrxID + পাঠানো bKash/Nagad নম্বরের শেষ ৩ সংখ্যা পাঠান — তাহলে Pro দ্রুত সক্রিয় করা হবে। কোনো সমস্যা হলে একই WhatsApp-এ যোগাযোগ করুন। `}
            <a href={QPG_WHATSAPP_URL} target="_blank" rel="noreferrer">
              {tr({ bn: 'WhatsApp-এ মেসেজ করুন —', en: 'Message on WhatsApp —' })} {QPG_WHATSAPP_USERNAME}
            </a>
          </div>
        </Card>

        <div style={{ textAlign: 'right', marginTop: 16 }}>
          <Button onClick={props.onClose}>{tr({ bn: 'বন্ধ করুন', en: 'Close' })}</Button>
        </div>
      </div>
    </div>
  );
}
