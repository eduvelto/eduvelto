// Eduvelto — Pricing page (public).
// Owner 22 Dec 2026: show only the real price — no reference /
// market price, no struck-through price, no discount claim, and
// never name another website/competitor. Amounts come from
// src/lib/qpgPricing.ts via __INITIAL_DATA__.
import { useEffect } from 'react';
import { PageShell } from '../components/PageShell';
import ThinGuideSection from '../components/ThinGuideSection';
import { PRICING_BORDERLINE_GUIDE } from '../lib/thinBorderline20261222';
import { AlertBox, Card, LinkButton } from '../components/ui';
import {
  getInitialData,
  publishQuestionMakerInitialData,
} from '../lib/questionMakerInitialData';
import {
  QPG_CUSTOM_PAPER_BDT,
  QPG_PAYMENT_NUMBER,
  QPG_WHATSAPP_USERNAME,
  type QpgPriceTier,
} from '../lib/qpgPricing';

function TierTable(props: { titleBn: string; tiers: QpgPriceTier[] }) {
  return (
    <Card style={{ marginTop: 16 }}>
      <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>{props.titleBn}</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
            <th style={{ padding: '6px 4px' }}>প্যাকেজ</th>
            <th style={{ padding: '6px 4px' }}>মূল্য</th>
          </tr>
        </thead>
        <tbody>
          {props.tiers.map((t) => (
            <tr key={t.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '6px 4px' }}>{t.nameBn}</td>
              <td style={{ padding: '6px 4px', fontWeight: 700 }}>৳{t.eduveltoBdt.toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default function PricingPage() {
  useEffect(() => {
    publishQuestionMakerInitialData();
  }, []);
  const data = getInitialData('pricing');
  const byGroup = (g: QpgPriceTier['group']) => data.pricing.filter((t) => t.group === g);

  return (
    <PageShell titleBn="মূল্য — প্রশ্নপত্র জেনারেটর" titleEn="Pricing — Question Paper Generator" wide className="ev-qpg-theme">
      <AlertBox tone="info">
        নিচের সব দামই আসল দাম। ফ্রি টিয়ার আপাতত থাকছে — মাসে {data.freeMonthlyLimit}টি পেপার।
      </AlertBox>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 16 }}>
        <Card>
          <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>ফ্রি</h2>
          <p style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>৳০</p>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            প্রতি মাসে {data.freeMonthlyLimit}টি পেপার • জলছাপসহ (watermarked) PDF • পেপারের সব লেখা বদলানো
            যায় • অধ্যায়ভিত্তিক প্রশ্নপত্র
          </p>
        </Card>
        <Card>
          <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>Single Paper</h2>
          <p style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>৳{data.proPerPaperBdt}</p>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            একটি পেপারের জন্য — জলছাপ ছাড়া পরিষ্কার PDF • প্রতিষ্ঠানের লোগো • Answer Key শিট
          </p>
        </Card>
        <Card>
          <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>Teacher Monthly</h2>
          <p style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>৳{data.proMonthlyBdt}/মাস</p>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
            আনলিমিটেড পেপার • জলছাপ ছাড়া PDF • লোগো • Answer Key শিট • লেআউট (ফন্ট/কলাম/স্পেসিং)
          </p>
        </Card>
        <Card>
          <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>কাস্টম প্রশ্নপত্র — আমরা বানিয়ে দিই</h2>
          <p style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>৳{QPG_CUSTOM_PAPER_BDT}/পেপার</p>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 12px' }}>
            নম্বর বণ্টন + যা যা লাগবে লিখে WhatsApp-এ অর্ডার করুন — আমরা হাতে বানিয়ে PDF পাঠিয়ে দিই।
          </p>
          <LinkButton to="/custom-paper">অর্ডার করুন</LinkButton>
        </Card>
      </div>

      <TierTable titleBn="প্রতি ক্লাস বার্ষিক — সব বিষয় (১ বছর)" tiers={byGroup('per-class')} />
      <TierTable titleBn="প্রতি বিষয় (৬ষ্ঠ শ্রেণি+)" tiers={byGroup('per-subject')} />
      <TierTable titleBn="বান্ডেল — সব বিষয় (১ বছর)" tiers={byGroup('bundle')} />
      <TierTable titleBn="কোচিং / প্রতিষ্ঠান — সব বিষয় (১ বছর)" tiers={byGroup('coaching')} />

      <p style={{ fontSize: 14, marginTop: 16 }}>
        প্রশ্নপত্র দুইভাবে পাবেন। (১) নিজে বানান — জেনারেটরে ফ্রি ৩টি পেপার/মাস (জলছাপসহ PDF); জলছাপ ছাড়া
        পরিষ্কার PDF, প্রতিষ্ঠানের লোগো ও Answer Key চাইলে Pro নিন — প্রতি পেপার ৳৪৯ অথবা ৳১৯৯/মাস। (২) আমরা
        বানিয়ে দিই — কাস্টম প্রশ্নপত্র ৳৪৯/পেপার: নম্বর বণ্টনসহ যা যা লাগবে WhatsApp-এ লিখে অর্ডার করুন, আমাদের
        টিম হাতে বানিয়ে PDF WhatsApp-এ পাঠিয়ে দেবে। পেমেন্ট: বিকাশ/নগদ{' '}
        <strong>{QPG_PAYMENT_NUMBER}</strong> নম্বরে পাঠিয়ে TrxID + পাঠানো নম্বরের শেষ ৩ সংখ্যা WhatsApp-এ
        (অথবা অন-সাইট ফরমে) জানান। পেমেন্ট যাচাইয়ের পর Pro চালু হবে / কাস্টম পেপার তৈরি শুরু হবে — টিম
        WhatsApp-এ নিশ্চিত করবে। নির্দিষ্ট সময়ের প্রতিশ্রুতি দেওয়া হয় না; কাস্টম পেপার কবে নাগাদ লাগবে তা
        অর্ডারেই জানান।
      </p>
      <Card style={{ marginTop: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>পেমেন্টের পর WhatsApp-এ জানান</h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          পেমেন্ট করার পর WhatsApp-এ ({QPG_WHATSAPP_USERNAME}) আপনার TrxID + পাঠানো bKash/Nagad নম্বরের শেষ ৩
          সংখ্যা পাঠান — তাহলে Pro দ্রুত সক্রিয় করা হবে। কোনো সমস্যা হলে একই WhatsApp-এ যোগাযোগ করুন। অন-সাইট
          TrxID ফর্মটিই অর্ডারের রেকর্ড থাকবে; WhatsApp হলো নিশ্চিতকরণ ও সাপোর্টের মাধ্যম।
        </p>
        <a
          href={data.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-block',
            padding: '10px 18px',
            borderRadius: 8,
            background: '#0e7a3d',
            color: '#fff',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          WhatsApp-এ মেসেজ করুন — {QPG_WHATSAPP_USERNAME}
        </a>
      </Card>
      <ThinGuideSection guide={PRICING_BORDERLINE_GUIDE} />
      <LinkButton to="/question-paper-generator">প্রশ্নপত্র তৈরি শুরু করুন — ফ্রি</LinkButton>
    </PageShell>
  );
}
