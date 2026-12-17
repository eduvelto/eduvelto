// Eduvelto — Freelancer Hourly Rate Calculator tool UI (2 Dec 2026).
//
// USER-ENTERED RATE ONLY: this tool fetches NO rates from any API and
// the UI never calls a rate "live". The user types the BDT/USD rate
// themselves (for example, one checked with their bank) and the tool
// only converts at that rate. Fiverr keeps 20% of every order;
// Upwork's fee is 0–15% per contract. The result is an estimate,
// not tax advice — tax rates vary, so the user enters their own.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  FIVERR_FEE_PERCENT,
  PLATFORM_PRESETS,
  UPWORK_FEE_MAX_PERCENT,
  UPWORK_FEE_MIN_PERCENT,
  calculateRate,
  convertCurrency,
  type FreelancerCurrency,
  type PlatformId,
} from '../../lib/tools/freelancerRate';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const sliderStyle: CSSProperties = { width: '100%', minHeight: 44, accentColor: 'var(--teal-deep)' };

const tableWrapStyle: CSSProperties = { overflowX: 'auto', marginTop: 12 };

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  minWidth: 420,
};

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '8px 10px',
  borderBottom: '2px solid var(--line)',
  color: 'var(--heading)',
};

const tdStyle: CSSProperties = {
  padding: '8px 10px',
  borderBottom: '1px solid var(--line)',
};

function fmtMoney(value: number, currency: FreelancerCurrency): string {
  // A tiny positive rate must not headline as a fake 0.00.
  if (value > 0 && value < 0.01) return currency === 'BDT' ? '<৳0.01' : '<$0.01';
  if (currency === 'BDT') {
    return `৳${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
  }
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  } catch {
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
  }
}

export function FreelancerHourlyRateTool() {
  const { t } = useLanguage();
  const [currency, setCurrency] = useState<FreelancerCurrency>('USD');
  const [annualGoal, setAnnualGoal] = useState('50000');
  const [taxRate, setTaxRate] = useState('25');
  const [annualCosts, setAnnualCosts] = useState('3000');
  const [platformId, setPlatformId] = useState<PlatformId | 'custom'>('upwork');
  const [platformFee, setPlatformFee] = useState('10');
  const [billableHours, setBillableHours] = useState('1150');
  const [withdrawalFee, setWithdrawalFee] = useState('0');
  // No prefilled rate: a stale default would look like a current
  // rate. The example button loads a sample rate, labelled as such.
  const [exchangeRate, setExchangeRate] = useState('');

  const outcome = useMemo(() => {
    // Blank is not 0 (except the optional withdrawal charges) and
    // Bangla digits are accepted in every numeric field.
    const goal = parseLocalizedNumber(annualGoal);
    const tax = parseLocalizedNumber(taxRate);
    const costs = parseLocalizedNumber(annualCosts);
    const fee = parseLocalizedNumber(platformFee);
    const hours = parseLocalizedNumber(billableHours);
    const withdrawal = withdrawalFee.trim() === '' ? 0 : parseLocalizedNumber(withdrawalFee);
    if (goal === null || tax === null || costs === null || fee === null || hours === null || withdrawal === null) {
      return { kind: 'error' as const, code: 'blank' as const };
    }
    try {
      const result = calculateRate({
        annualGoal: goal, taxRate: tax, annualCosts: costs, platformFee: fee,
        billableHoursPerYear: hours, currency, withdrawalFee: withdrawal,
      });
      return { kind: 'ok' as const, result, withdrawal };
    } catch {
      return { kind: 'error' as const, code: 'range' as const };
    }
  }, [annualGoal, taxRate, annualCosts, platformFee, billableHours, currency, withdrawalFee]);

  const converted = useMemo(() => {
    if (outcome.kind !== 'ok') return null;
    const rateNum = parseLocalizedNumber(exchangeRate);
    if (rateNum === null || rateNum <= 0) return null;
    try {
      const other: FreelancerCurrency = currency === 'USD' ? 'BDT' : 'USD';
      const value = convertCurrency(
        outcome.result.hourlyRate,
        rateNum,
        currency === 'USD' ? 'USD_TO_BDT' : 'BDT_TO_USD',
      );
      return { value, currency: other };
    } catch {
      return null;
    }
  }, [outcome, exchangeRate, currency]);

  function pickPlatform(id: PlatformId) {
    setPlatformId(id);
    const preset = PLATFORM_PRESETS.find((p) => p.id === id);
    if (preset) setPlatformFee(String(preset.feePercent));
  }

  function loadExample() {
    setCurrency('USD');
    setAnnualGoal('50000');
    setTaxRate('25');
    setAnnualCosts('3000');
    pickPlatform('upwork');
    setBillableHours('1150');
    setWithdrawalFee('0');
    setExchangeRate('121.50');
  }

  function platformName(id: PlatformId): string {
    if (id === 'direct') return t({ bn: 'সরাসরি (কোনো প্ল্যাটফর্ম নয়)', en: 'Direct (no platform)' });
    if (id === 'upwork') return t({ bn: 'Upwork', en: 'Upwork' });
    return t({ bn: 'Fiverr', en: 'Fiverr' });
  }

  function switchCurrency(next: FreelancerCurrency) {
    if (next === currency) return;
    const rate = parseLocalizedNumber(exchangeRate);
    if (rate !== null && rate > 0) {
      const conv = (raw: string): string => {
        const n = parseLocalizedNumber(raw);
        if (n === null) return raw;
        const v = next === 'BDT' ? n * rate : n / rate;
        return String(Math.round(v * 100) / 100);
      };
      setAnnualGoal(conv(annualGoal));
      setAnnualCosts(conv(annualCosts));
      if (withdrawalFee.trim() !== '') setWithdrawalFee(conv(withdrawalFee));
    }
    setCurrency(next);
  }

  const symbol = currency === 'BDT' ? '৳' : '$';

  return (
    <ToolSection id="freelancer-hourly-rate-title" titleBn="ফ্রিল্যান্সার ঘণ্টাপ্রতি রেট ক্যালকুলেটর" titleEn="Freelancer Hourly Rate Calculator"
      descBn="বছরে কত আয় করতে চান, ট্যাক্স আর খরচ কত — তা থেকে আপনার ঘণ্টাপ্রতি রেট বের করুন, প্ল্যাটফর্মের ফি ধরে।"
      descEn="Work out the hourly rate to quote from the yearly take-home pay you want, your tax and costs, with the platform fee counted in.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি আনুমানিক হিসাব, ট্যাক্স পরামর্শ নয় — ট্যাক্সের হার দেশ ও পরিস্থিতিভেদে ভিন্ন হয়; আপনার নিজের হার বসান। Fiverr প্রতিটি অর্ডারের ২০% রাখে; Upwork-এর ফি প্রতি চুক্তিতে ০–১৫%।',
          en: 'This is an estimate, not tax advice — tax rates vary by country and situation; enter your own rate. Fiverr keeps 20% of every order; Upwork\u2019s fee is 0–15% per contract.',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={currency === 'USD'}
          onClick={() => switchCurrency('USD')}>
          {t({ bn: 'USD ($)', en: 'USD ($)' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={currency === 'BDT'}
          onClick={() => switchCurrency('BDT')}>
          {t({ bn: 'BDT (৳)', en: 'BDT (৳)' })}
        </button>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="fr-goal">
            {t({ bn: `বছরে হাতে পেতে চান (ট্যাক্সের পরে, ${symbol})`, en: `Yearly take-home you want (after tax, ${symbol})` })}
          </label>
          <input id="fr-goal" style={inputStyle} type="text" inputMode="decimal" value={annualGoal}
            onChange={(e) => setAnnualGoal(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fr-costs">
            {t({ bn: `বছরের ব্যবসায়িক খরচ (${symbol})`, en: `Yearly business costs (${symbol})` })}
          </label>
          <input id="fr-costs" style={inputStyle} type="text" inputMode="decimal" value={annualCosts}
            onChange={(e) => setAnnualCosts(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fr-withdrawal">
            {t({ bn: `বছরের উত্তোলন/ব্যাংক চার্জ (ঐচ্ছিক, ${symbol})`, en: `Yearly withdrawal / bank charges (optional, ${symbol})` })}
          </label>
          <input id="fr-withdrawal" style={inputStyle} type="text" inputMode="decimal" value={withdrawalFee}
            placeholder="0" onChange={(e) => setWithdrawalFee(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fr-exchange">
            {t({ bn: 'বিনিময় হার — ১ USD = কত BDT? (আপনি বসান)', en: 'Exchange rate — 1 USD = how many BDT? (you enter it)' })}
          </label>
          <input id="fr-exchange" style={inputStyle} type="text" inputMode="decimal" value={exchangeRate}
            placeholder={t({ bn: 'যেমন ১২১.৫০', en: 'e.g. 121.50' })}
            onChange={(e) => setExchangeRate(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {PLATFORM_PRESETS.map((preset) => (
          <button key={preset.id} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={platformId === preset.id}
            onClick={() => pickPlatform(preset.id)}>
            {preset.name} ({preset.feePercent}%)
          </button>
        ))}
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="fr-tax">
            {t({ bn: `ট্যাক্সের হার: ${taxRate}% (আপনার নিজের হার)`, en: `Tax rate: ${taxRate}% (your own rate)` })}
          </label>
          <input id="fr-tax" style={sliderStyle} type="range" min="0" max="50" step="1" value={parseLocalizedNumber(taxRate) ?? 0}
            onChange={(e) => setTaxRate(e.target.value)} />
          <input style={{ ...inputStyle, marginTop: 4 }} type="text" inputMode="decimal"
            aria-label={t({ bn: 'ট্যাক্সের হার (%)', en: 'Tax rate (%)' })}
            value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fr-fee">
            {t({ bn: `প্ল্যাটফর্ম ফি: ${platformFee}%`, en: `Platform fee: ${platformFee}%` })}
          </label>
          <input id="fr-fee" style={sliderStyle} type="range" min="0" max="30" step="1" value={parseLocalizedNumber(platformFee) ?? 0}
            onChange={(e) => { setPlatformFee(e.target.value); setPlatformId('custom'); }} />
          <input style={{ ...inputStyle, marginTop: 4 }} type="text" inputMode="decimal"
            aria-label={t({ bn: 'প্ল্যাটফর্ম ফি (%)', en: 'Platform fee (%)' })}
            value={platformFee} onChange={(e) => { setPlatformFee(e.target.value); setPlatformId('custom'); }} />
          <p style={noteStyle}>
            {t({
              bn: `Fiverr: ${FIVERR_FEE_PERCENT}%। Upwork: ${UPWORK_FEE_MIN_PERCENT}–${UPWORK_FEE_MAX_PERCENT}% প্রতি চুক্তিতে, গ্রহণের আগেই দেখানো হয়।`,
              en: `Fiverr: ${FIVERR_FEE_PERCENT}%. Upwork: ${UPWORK_FEE_MIN_PERCENT}–${UPWORK_FEE_MAX_PERCENT}% per contract, shown before acceptance.`,
            })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="fr-hours">
            {t({ bn: `বছরে বিলযোগ্য ঘণ্টা: ${billableHours}`, en: `Billable hours per year: ${billableHours}` })}
          </label>
          <input id="fr-hours" style={sliderStyle} type="range" min="100" max="3000" step="10" value={parseLocalizedNumber(billableHours) ?? 100}
            onChange={(e) => setBillableHours(e.target.value)} />
          <input style={{ ...inputStyle, marginTop: 4 }} type="text" inputMode="decimal"
            aria-label={t({ bn: 'বছরে বিলযোগ্য ঘণ্টা', en: 'Billable hours per year' })}
            value={billableHours} onChange={(e) => setBillableHours(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {outcome.code === 'blank'
              ? t({ bn: 'সব ঘর পূরণ করুন — লক্ষ্য, খরচ, ট্যাক্স, ফি আর বিলযোগ্য ঘণ্টা। শুধু উত্তোলন চার্জের ঘরটি খালি রাখা যায়।', en: 'Fill in every field — goal, costs, tax, fee and billable hours. Only the withdrawal-charges field may stay blank.' })
              : t({ bn: 'হিসাব করা যায়নি — অঙ্কগুলো ঠিক আছে কি না দেখুন। ট্যাক্স বা ফি ১০০% হতে পারে না, আর বিলযোগ্য ঘণ্টা ০-এর বেশি হতে হবে।', en: 'Could not calculate — check the amounts. Tax or fee cannot be 100%, and billable hours must be above 0.' })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আপনার ঘণ্টাপ্রতি রেট', en: 'Your hourly rate to quote' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtMoney(outcome.result.hourlyRate, currency)}
              <span style={{ fontSize: 16, fontWeight: 400 }}>{t({ bn: ' / ঘণ্টা', en: ' / hour' })}</span>
            </p>
            <Tiles items={[
              { label: t({ bn: 'দিনের রেট (৮ ঘণ্টা)', en: 'Day rate (8 hours)' }), value: fmtMoney(outcome.result.dayRate, currency) },
              { label: t({ bn: 'বছরে মোট বিল করতে হবে', en: 'Gross billing needed per year' }), value: fmtMoney(outcome.result.annualGrossNeeded, currency) },
              ...(converted
                ? [{ label: t({ bn: `ঘণ্টাপ্রতি রেট (${converted.currency === 'BDT' ? '৳' : '$'}) — আপনার রেটে`, en: `Hourly rate (${converted.currency === 'BDT' ? '৳' : '$'}) — at your rate` }), value: fmtMoney(converted.value, converted.currency) }]
                : []),
            ]} />
            {!converted ? (
              <p style={noteStyle}>
                {t({ bn: 'অন্য মুদ্রায় রেট দেখতে উপরে বিনিময় হার বসান (১ USD = কত BDT)।', en: 'Enter an exchange rate above (1 USD = how many BDT) to see the rate in the other currency.' })}
              </p>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: (${annualGoal} ÷ (১ − ${taxRate}%) + ${annualCosts} + উত্তোলন চার্জ ${outcome.withdrawal}) ÷ (১ − ${platformFee}%) ÷ ${billableHours} ঘণ্টা। বিনিময় হার আপনি বসিয়েছেন — কোনো হার "লাইভ" নয়, টুল ইন্টারনেট থেকে রেট আনে না।`,
                en: `Maths: (${annualGoal} ÷ (1 − ${taxRate}%) + ${annualCosts} + withdrawal charges ${outcome.withdrawal}) ÷ (1 − ${platformFee}%) ÷ ${billableHours} hours. You entered the exchange rate yourself — no rate here is "live", and the tool fetches no rates from the internet.`,
              })}
            </p>
            <div style={tableWrapStyle}>
              <table style={tableStyle}>
                <caption style={{ textAlign: 'left', fontWeight: 700, color: 'var(--heading)', padding: '0 0 6px' }}>
                  {t({ bn: 'একই আয়ের জন্য প্ল্যাটফর্মভেদে রেট', en: 'Rate by platform for the same take-home' })}
                </caption>
                <thead>
                  <tr>
                    <th style={thStyle}>{t({ bn: 'প্ল্যাটফর্ম', en: 'Platform' })}</th>
                    <th style={thStyle}>{t({ bn: 'ফি', en: 'Fee' })}</th>
                    <th style={thStyle}>{t({ bn: 'ঘণ্টাপ্রতি', en: 'Per hour' })}</th>
                    <th style={thStyle}>{t({ bn: 'দিনপ্রতি', en: 'Per day' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {outcome.result.comparison.map((row) => (
                    <tr key={row.platformId}>
                      <td style={tdStyle}>{platformName(row.platformId)}</td>
                      <td style={tdStyle}>{row.feePercent}%</td>
                      <td style={tdStyle}>{fmtMoney(row.hourlyRate, currency)}</td>
                      <td style={tdStyle}>{fmtMoney(row.dayRate, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'তুলনা টেবিলে Upwork-এর ১০% ধরা হয়েছে — ০–১৫% সীমার মাঝামাঝি উদাহরণ হিসেবে; আপনার চুক্তির আসল ফি চুক্তি গ্রহণের আগেই দেখানো হয়।',
                en: 'The comparison table uses 10% for Upwork — a mid-range example of the 0–15% range; your contract\u2019s actual fee is shown before you accept it.',
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Hourly rate: ${fmtMoney(outcome.result.hourlyRate, currency)}/hour, day rate: ${fmtMoney(outcome.result.dayRate, currency)}, gross billing needed: ${fmtMoney(outcome.result.annualGrossNeeded, currency)} per year.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'আনুমানিক হিসাব — ট্যাক্স পরামর্শ নয়। ট্যাক্সের হার ভিন্ন হতে পারে; নিজের হিসাবরক্ষক বা ট্যাক্স কর্তৃপক্ষের সঙ্গে মিলিয়ে নিন।',
            en: 'Estimate, not tax advice. Tax rates vary; check with your own accountant or tax authority.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
