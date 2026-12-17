// Eduvelto — Freelance Platform Fee Calculator UI
// (slug: freelance-platform-fee-calculator).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 /
// Breadcrumb). Pure calculation lives in
// src/lib/tools/freelanceFee.ts. Presets only fill the editable
// fee field: Fiverr 20% flat; Upwork's fee is per contract
// (0–15% for new contracts), so the user types their own rate.
// The USD→taka rate is also user-entered. Nothing is stored.

import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateFreelanceFee } from '../../lib/tools/freelanceFee';
import {
  inputStyle,
  labelStyle,
  gridStyle,
  cardStyle,
  resultStyle,
  headlineStyle,
  headlineLabelStyle,
  tileGridStyle,
  tileStyle,
  tileLabelStyle,
  tileValueStyle,
  formulaStyle,
  errorStyle,
  buttonRowStyle,
  parseAmount,
  useCopy,
  HealthHero,
  CopyButton,
} from './healthShared';

export function FreelanceFeeTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const [gross, setGross] = useState('100');
  const [fee, setFee] = useState('20');
  const [withdrawal, setWithdrawal] = useState('0');
  const [rate, setRate] = useState('120');
  const [target, setTarget] = useState('');
  const { copied, copyText } = useCopy();

  const num = (n: number, digits = 2): string =>
    n.toLocaleString(bn ? 'bn-BD' : 'en-GB', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  const result = useMemo(() => {
    const grossUsd = parseAmount(gross);
    const feePercent = parseAmount(fee);
    const withdrawalFeeUsd = parseAmount(withdrawal);
    const usdToBdt = parseAmount(rate);
    const targetNetUsd = target.trim() === '' ? 0 : parseAmount(target);
    if (grossUsd === null || feePercent === null || withdrawalFeeUsd === null || usdToBdt === null || targetNetUsd === null) {
      return null;
    }
    try {
      return calculateFreelanceFee({
        grossUsd,
        feePercent,
        withdrawalFeeUsd,
        usdToBdt,
        targetNetUsd,
      });
    } catch {
      return null;
    }
  }, [gross, fee, withdrawal, rate, target]);

  const summary = result
    ? t({
        bn: `$${num(parseAmount(gross) ?? 0)} অর্ডারে ফি কেটে হাতে থাকে $${num(result.netUsd)} (প্রায় ৳${num(Math.round(result.netBdt), 0)})।`,
        en: `On a $${num(parseAmount(gross) ?? 0)} order you keep $${num(result.netUsd)} after fees (about ৳${num(Math.round(result.netBdt), 0)}).`,
      })
    : '';

  const fields: {
    id: string;
    labelBn: string;
    labelEn: string;
    value: string;
    set: (v: string) => void;
    step?: string;
  }[] = [
    { id: 'gross', labelBn: 'অর্ডারের পরিমাণ ($)', labelEn: 'Order amount ($)', value: gross, set: setGross },
    { id: 'fee', labelBn: 'প্ল্যাটফর্ম ফি (%)', labelEn: 'Platform fee (%)', value: fee, set: setFee, step: '0.1' },
    { id: 'withdrawal', labelBn: 'উইথড্র ফি ($)', labelEn: 'Withdrawal fee ($)', value: withdrawal, set: setWithdrawal, step: '0.01' },
    { id: 'rate', labelBn: 'ডলারের রেট (১ $ = কত টাকা)', labelEn: 'Exchange rate (taka per $1)', value: rate, set: setRate, step: '0.01' },
    { id: 'target', labelBn: 'হাতে পেতে চান ($) — ঐচ্ছিক', labelEn: 'Want to take home ($) — optional', value: target, set: setTarget },
  ];

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="freelance-fee-title">
      <HealthHero
        id="freelance-fee-title"
        titleBn="ফ্রিল্যান্স প্ল্যাটফর্ম ফি ক্যালকুলেটর"
        titleEn="Freelance Platform Fee Calculator"
        descBn="Fiverr, Upwork বা অন্য প্ল্যাটফর্মের ফি আর উইথড্র খরচ কেটে অর্ডার থেকে আসলে কত ডলার ও কত টাকা হাতে থাকে, তা দেখুন। নির্দিষ্ট টাকা হাতে পেতে কত দাম ধরতে হবে, সেটাও বের হবে।"
        descEn="See what you actually keep from an order after Fiverr, Upwork or any platform fee and the withdrawal cost — in dollars and in taka — and what to charge to take home a target amount."
        trustBn="Fiverr ২০% • Upwork কন্ট্রাক্টভেদে ০–১৫%"
        trustEn="Fiverr 20% • Upwork 0–15% per contract"
      />
      <div style={buttonRowStyle}>
        <button type="button" className="ev-btn-outline" onClick={() => setFee('20')}>
          {t({ bn: 'Fiverr (২০%)', en: 'Fiverr (20%)' })}
        </button>
        <button type="button" className="ev-btn-outline" onClick={() => setFee('10')}>
          {t({ bn: 'Upwork উদাহরণ (১০%)', en: 'Upwork example (10%)' })}
        </button>
        <button type="button" className="ev-btn-outline" onClick={() => setFee('0')}>
          {t({ bn: 'সরাসরি ক্লায়েন্ট (০%)', en: 'Direct client (0%)' })}
        </button>
      </div>
      <p style={formulaStyle}>
        {t({
          bn: 'Upwork-এর ফি প্রতিটি কন্ট্রাক্টে আলাদা (নতুন কন্ট্রাক্টে ০–১৫%) — অফারে যে হার দেখায়, সেটাই ফি-এর ঘরে বসান।',
          en: 'Upwork sets its fee per contract (0–15% for new contracts) — enter the rate shown on your own offer.',
        })}
      </p>
      <div style={{ ...gridStyle, marginTop: 12 }}>
        {fields.map((field) => (
          <div key={field.id}>
            <label style={labelStyle} htmlFor={`freelance-${field.id}`}>
              {t({ bn: field.labelBn, en: field.labelEn })}
            </label>
            <input id={`freelance-${field.id}`} style={inputStyle} type="text" inputMode="decimal"
              value={field.value}
              onChange={(e) => field.set(e.target.value)} />
          </div>
        ))}
      </div>

      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'হাতে থাকে', en: 'You keep' })}</p>
          <p style={headlineStyle}>${num(result.netUsd)}</p>
          <p style={headlineLabelStyle}>
            {t({
              bn: `প্রায় ৳${num(Math.round(result.netBdt), 0)} • অর্ডারের ${num(result.keepPercent, 1)}%`,
              en: `About ৳${num(Math.round(result.netBdt), 0)} • ${num(result.keepPercent, 1)}% of the order`,
            })}
          </p>
          <div style={tileGridStyle}>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>{t({ bn: 'প্ল্যাটফর্ম ফি', en: 'Platform fee' })}</p>
              <p style={tileValueStyle}>${num(result.platformFeeUsd)}</p>
            </div>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>{t({ bn: 'ফি কেটে থাকে', en: 'After platform fee' })}</p>
              <p style={tileValueStyle}>${num(result.netAfterFeeUsd)}</p>
            </div>
            {result.chargeForTargetUsd !== null && (
              <div style={tileStyle}>
                <p style={tileLabelStyle}>
                  {t({ bn: 'লক্ষ্যের টাকা পেতে দাম ধরুন', en: 'Charge this to hit your target' })}
                </p>
                <p style={tileValueStyle}>${num(result.chargeForTargetUsd)}</p>
              </div>
            )}
          </div>
          <div style={buttonRowStyle}>
            <CopyButton copied={copied === 'freelance-fee'}
              onCopy={() => void copyText(summary, 'freelance-fee')}
              labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <button type="button" className="ev-btn-outline"
              onClick={() => { setGross('100'); setFee('20'); setWithdrawal('0'); setRate('120'); setTarget(''); }}>
              {t({ bn: 'আবার শুরু করুন', en: 'Reset' })}
            </button>
          </div>
          <p style={formulaStyle}>
            {t({
              bn: `হিসাব: $${num(parseAmount(gross) ?? 0)} − ফি $${num(result.platformFeeUsd)} − উইথড্র $${num(parseAmount(withdrawal) ?? 0)} = $${num(result.netUsd)}; টাকায় $${num(result.netUsd)} × ${num(parseAmount(rate) ?? 0)} = প্রায় ৳${num(Math.round(result.netBdt), 0)}। রেট বদলালে টাকার অঙ্কও বদলাবে।`,
              en: `How it works: $${num(parseAmount(gross) ?? 0)} − fee $${num(result.platformFeeUsd)} − withdrawal $${num(parseAmount(withdrawal) ?? 0)} = $${num(result.netUsd)}; in taka $${num(result.netUsd)} × ${num(parseAmount(rate) ?? 0)} = about ৳${num(Math.round(result.netBdt), 0)}. The taka figure changes with the rate you entered.`,
            })}
          </p>
        </div>
      ) : (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'অর্ডারের পরিমাণ, ফি আর ডলারের রেট ঠিকমতো বসান। উইথড্র ফি ফি-কাটার পরের টাকার চেয়ে বেশি হলে হাতে কিছুই থাকবে না — তখন হিসাব দেখানো হয় না। বাংলা সংখ্যাও চলবে।',
            en: 'Enter the order amount, fee and exchange rate correctly. If the withdrawal fee is more than what is left after the platform fee, nothing would remain, so no result is shown. Bangla digits work too.',
          })}
        </p>
      )}
    </section>
  );
}
