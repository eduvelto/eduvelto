// Eduvelto Life converters (§3C) — /life/converters.
//
// Currency converter (static indicative rates table — NOT live) and
// unit converter (length, weight, temperature, volume, area).
// Everything is computed client-side from ../lib/lifeConverters.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell } from '../components/PageShell';
import ThinLane3Guide from './ThinLane3Guide';
import { Breadcrumb } from '../components/Breadcrumb';
import ShareButton from '../components/ShareButton';
import { Link } from '../components/LangLink';
import {
  CURRENCY_NAMES,
  CURRENCY_RATES_AS_OF,
  CURRENCY_RATES_BDT,
  SUPPORTED_CURRENCIES,
  convertCurrency,
  convertUnit,
  unitsForCategory,
  type UnitCategory,
} from '../lib/lifeConverters';
import {
  CATEGORY_LABELS,
  CONVERT_PAIR_CATEGORIES,
  SITEMAP_PAIRS,
  findUnitDef,
} from '../lib/convertPairs';
import { langUrl } from '../lib/langRouting';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

const cardStyle: CSSProperties = {
  marginTop: 20,
  padding: '18px 16px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

const disclaimerStyle: CSSProperties = {
  marginTop: 16,
  padding: '12px 14px',
  borderRadius: 10,
  background: 'var(--hover)',
  fontSize: 13,
  color: 'var(--muted)',
};

const tabButtonStyle = (active: boolean): CSSProperties => ({
  minHeight: 44,
  padding: '10px 16px',
  borderRadius: 999,
  border: active ? 'none' : '1px solid var(--line)',
  background: active ? 'var(--link)' : 'var(--surface)',
  color: active ? '#fff' : 'var(--heading)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
});

function fmtAmount(n: number): string {
  return n.toLocaleString('en-IN', { maximumFractionDigits: 4 });
}

function SectionTitle({ bn, en }: { bn: string; en: string }) {
  const { t } = useLanguage();
  return <h2 style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>{t({ bn, en })}</h2>;
}

function CurrencySection() {
  const { t, lang } = useLanguage();
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('BDT');
  const value = amount.trim() === '' ? null : Number(amount);
  const valid = value !== null && Number.isFinite(value) && value >= 0;
  const result = useMemo(
    () => (valid && value !== null ? convertCurrency(value, from, to) : null),
    [valid, value, from, to],
  );
  const rate = useMemo(() => convertCurrency(1, from, to), [from, to]);
  const swap = () => {
    setFrom(to);
    setTo(from);
  };
  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="currency-title">
      <div id="currency-title">
        <SectionTitle bn="মুদ্রা রূপান্তরকারী" en="Currency Converter" />
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'বিদেশি মুদ্রা থেকে টাকায় — বা উল্টো — হিসাব করুন।',
          en: 'Convert between foreign currencies and taka, either way.',
        })}
      </p>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="cur-amount">
            {t({ bn: 'পরিমাণ', en: 'Amount' })}
          </label>
          <input
            id="cur-amount"
            style={inputStyle}
            type="number"
            min="0"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={lang === 'bn' ? '১০০' : '100'}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cur-from">
            {t({ bn: 'থেকে', en: 'From' })}
          </label>
          <select id="cur-from" style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)}>
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code} — {t(CURRENCY_NAMES[code])}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cur-to">
            {t({ bn: 'এতে', en: 'To' })}
          </label>
          <select id="cur-to" style={inputStyle} value={to} onChange={(e) => setTo(e.target.value)}>
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code} — {t(CURRENCY_NAMES[code])}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        type="button"
        onClick={swap}
        style={{
          marginTop: 12,
          minHeight: 44,
          padding: '10px 18px',
          borderRadius: 8,
          border: '1px solid var(--line)',
          background: 'var(--surface)',
          color: 'var(--heading)',
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {t({ bn: '⇄ উল্টে দিন', en: '⇄ Swap' })}
      </button>
      {result !== null && value !== null ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 17 }}>
            <strong>
              {fmtAmount(value)} {from} = {fmtAmount(result)} {to}
            </strong>
          </p>
          {rate !== null && (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
              {t({ bn: 'হার: ১ ', en: 'Rate: 1 ' })}
              {from} = {fmtAmount(rate)} {to}
            </p>
          )}
        </div>
      ) : amount.trim() !== '' ? (
        <p style={{ marginTop: 14, color: '#b3261e', fontSize: 14 }} role="alert">
          {t({ bn: 'সঠিক পরিমাণ দিন (০ বা তার বেশি)।', en: 'Enter a valid amount (0 or more).' })}
        </p>
      ) : null}
      <p style={disclaimerStyle}>
        {t({
          bn: `নির্দেশক হার — ব্যাংক/এক্সচেঞ্জের আসল হার ভিন্ন হতে পারে; লেনদেনের আগে যাচাই করুন। হারগুলো ${CURRENCY_RATES_AS_OF} তারিখের নির্দেশক মধ্যবাজার হার (প্রতি ১ ইউনিট = টাকা)। এটি লাইভ হার নয়।`,
          en: `Indicative rates — the bank/exchange's actual rate may differ; check before transacting. Rates are indicative mid-market rates as of ${CURRENCY_RATES_AS_OF} (BDT per 1 unit). These are not live rates.`,
        })}
      </p>
      <div style={{ overflowX: 'auto', marginTop: 14 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <caption style={{ textAlign: 'left', fontWeight: 700, color: 'var(--heading)', paddingBottom: 8 }}>
            {t({
              bn: `নির্দেশক হার (${CURRENCY_RATES_AS_OF} অনুযায়ী)`,
              en: `Indicative rates (as of ${CURRENCY_RATES_AS_OF})`,
            })}
          </caption>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--muted)', textAlign: 'left' }}>
              <th style={{ padding: '8px 8px 8px 0' }}>{t({ bn: 'মুদ্রা', en: 'Currency' })}</th>
              <th style={{ padding: 8, textAlign: 'right' }}>{t({ bn: '১ ইউনিট = টাকা', en: '1 unit = BDT' })}</th>
            </tr>
          </thead>
          <tbody>
            {SUPPORTED_CURRENCIES.filter((c) => c !== 'BDT').map((code) => (
              <tr key={code} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '8px 8px 8px 0' }}>
                  {code} — {t(CURRENCY_NAMES[code])}
                </td>
                <td style={{ padding: 8, textAlign: 'right' }}>৳{fmtAmount(CURRENCY_RATES_BDT[code])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const UNIT_CATEGORY_LABELS: { id: UnitCategory; bn: string; en: string }[] = [
  { id: 'length', bn: 'দৈর্ঘ্য', en: 'Length' },
  { id: 'weight', bn: 'ওজন', en: 'Weight' },
  { id: 'temperature', bn: 'তাপমাত্রা', en: 'Temperature' },
  { id: 'volume', bn: 'আয়তন', en: 'Volume' },
  { id: 'area', bn: 'ক্ষেত্রফল', en: 'Area' },
  // Speed tab (28 Nov 2026, converter pair pages): the 'speed'
  // category was added to lifeConverters.ts, so this label +
  // DEFAULT_UNITS entry keep the hub converter's Record<UnitCategory>
  // complete (tsc) and expose the new category in the UI.
  { id: 'speed', bn: 'গতি', en: 'Speed' },
];

const DEFAULT_UNITS: Record<UnitCategory, { from: string; to: string }> = {
  length: { from: 'km', to: 'm' },
  weight: { from: 'kg', to: 'g' },
  temperature: { from: 'c', to: 'f' },
  volume: { from: 'l', to: 'ml' },
  area: { from: 'acre', to: 'm2' },
  speed: { from: 'kmh', to: 'ms' },
};

function UnitSection() {
  const { t, lang } = useLanguage();
  const [category, setCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState('');
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('m');
  const units = unitsForCategory(category);
  const parsed = value.trim() === '' ? null : Number(value);
  const valid = parsed !== null && Number.isFinite(parsed);
  const result = useMemo(
    () => (valid && parsed !== null ? convertUnit(category, parsed, from, to) : null),
    [valid, parsed, category, from, to],
  );
  const pickCategory = (next: UnitCategory) => {
    setCategory(next);
    setFrom(DEFAULT_UNITS[next].from);
    setTo(DEFAULT_UNITS[next].to);
  };
  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="unit-title">
      <div id="unit-title">
        <SectionTitle bn="একক রূপান্তরকারী" en="Unit Converter" />
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'দৈর্ঘ্য, ওজন, তাপমাত্রা, আয়তন, ক্ষেত্রফল ও গতি — দেশি এককসহ (মণ, সের, তোলা, কাঠা, বিঘা, শতাংশ)।',
          en: 'Length, weight, temperature, volume, area and speed — including local units (mon, ser, tola, katha, bigha, decimal).',
        })}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }} role="tablist" aria-label={t({ bn: 'এককের ধরন', en: 'Unit type' })}>
        {UNIT_CATEGORY_LABELS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            style={tabButtonStyle(category === c.id)}
            onClick={() => pickCategory(c.id)}
          >
            {t({ bn: c.bn, en: c.en })}
          </button>
        ))}
      </div>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="unit-value">
            {t({ bn: 'মান', en: 'Value' })}
          </label>
          <input
            id="unit-value"
            style={inputStyle}
            type="number"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={lang === 'bn' ? '১' : '1'}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="unit-from">
            {t({ bn: 'থেকে', en: 'From' })}
          </label>
          <select id="unit-from" style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {t({ bn: u.bn, en: u.en })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="unit-to">
            {t({ bn: 'এতে', en: 'To' })}
          </label>
          <select id="unit-to" style={inputStyle} value={to} onChange={(e) => setTo(e.target.value)}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {t({ bn: u.bn, en: u.en })}
              </option>
            ))}
          </select>
        </div>
      </div>
      {result !== null && parsed !== null ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 17 }}>
            <strong>
              {fmtAmount(parsed)} {t(units.find((u) => u.id === from)!)} = {fmtAmount(result)}{' '}
              {t(units.find((u) => u.id === to)!)}
            </strong>
          </p>
        </div>
      ) : value.trim() !== '' ? (
        <p style={{ marginTop: 14, color: '#b3261e', fontSize: 14 }} role="alert">
          {t({ bn: 'সঠিক সংখ্যা দিন।', en: 'Enter a valid number.' })}
        </p>
      ) : null}
    </section>
  );
}

/**
 * SEO internal-links audit (22 Dec 2026): the sitemap convert-pair
 * pages (/{lang}/convert/<from>-to-<to>) had no inbound link from
 * any hub — only each other's related-pairs lists. This section
 * links every sitemap pair (SITEMAP_PAIRS only, never the noindex
 * registry pairs) grouped by category, from both variants of this
 * page (/life/converters and /tools/unit-converter), so each pair
 * page is reachable from a hub in its own language.
 */
function ConvertPairLinks() {
  const { t, lang } = useLanguage();
  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="convert-pairs-title">
      <div id="convert-pairs-title">
        <SectionTitle bn="সাধারণ একক রূপান্তর" en="Common Unit Conversions" />
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px', lineHeight: 1.7 }}>
        {t({
          bn: 'প্রতিটি রূপান্তরের জন্য আলাদা পাতা আছে — সূত্র, উদাহরণ ও সাধারণ প্রশ্নসহ।',
          en: 'Each conversion has its own page with the formula, examples and common questions.',
        })}
      </p>
      {CONVERT_PAIR_CATEGORIES.map((category) => {
        const pairs = SITEMAP_PAIRS.filter((p) => p.category === category);
        if (pairs.length === 0) return null;
        return (
          <div key={category} style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, color: 'var(--heading)', margin: '0 0 6px' }}>
              {t(CATEGORY_LABELS[category])}
            </h3>
            <ul
              style={{
                margin: 0,
                paddingLeft: 20,
                lineHeight: 2,
                fontSize: 15,
                columns: '2',
                columnGap: 32,
              }}
            >
              {pairs.map((pair) => {
                const fromDef = findUnitDef(pair.category, pair.from);
                const toDef = findUnitDef(pair.category, pair.to);
                const fromName = fromDef ? (lang === 'bn' ? fromDef.bn : fromDef.en) : pair.from;
                const toName = toDef ? (lang === 'bn' ? toDef.bn : toDef.en) : pair.to;
                return (
                  <li key={pair.slug} style={{ breakInside: 'avoid' }}>
                    <Link to={langUrl(`/convert/${pair.slug}`, lang)}>
                      {lang === 'bn' ? `${fromName} থেকে ${toName}` : `${fromName} to ${toName}`}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

export default function LifeConvertersPage({ variant = 'life' }: { variant?: 'life' | 'tool' }) {
  const { t, lang } = useLanguage();
  const isTool = variant === 'tool';
  return (
    <PageShell titleBn={isTool ? 'একক কনভার্টার' : 'রূপান্তরকারী'} titleEn={isTool ? 'Unit Converter' : 'Converters'}>
      <Breadcrumb
        items={
          isTool
            ? [
                { label: lang === 'bn' ? 'টুলস' : 'Tools', to: '/tools' },
                { label: lang === 'bn' ? 'একক কনভার্টার' : 'Unit Converter' },
              ]
            : [
                { label: lang === 'bn' ? 'জীবন সেবা' : 'Life Services', to: '/life' },
                { label: lang === 'bn' ? 'কনভার্টার' : 'Converters' },
              ]
        }
      />
      <div style={{ margin: '4px 0 16px' }}>
        <ShareButton />
      </div>
      <p style={{ color: 'var(--muted)', margin: '0 0 8px', lineHeight: 1.7 }}>
        {isTool
          ? t({
              bn: 'দৈর্ঘ্য, ওজন, তাপমাত্রা, আয়তন, ক্ষেত্রফল ও গতির একক রূপান্তর করুন — মণ, সের, তোলা, কাঠা, বিঘা ও শতাংশসহ।',
              en: 'Convert length, weight, temperature, volume, area and speed units — including mon, ser, tola, katha, bigha and decimal.',
            })
          : t({ bn: 'মুদ্রা ও একক রূপান্তর', en: 'Currency and unit conversion' })}
      </p>
      {isTool ? null : <CurrencySection />}
      <UnitSection />
      <ConvertPairLinks />
      {isTool ? (
        <>
          <p style={{ marginTop: 16 }}>
            <Link to="/life/converters" style={{ fontWeight: 600 }}>
              {t({ bn: 'আনুমানিক হারসহ মুদ্রা ও একক একসঙ্গে: Converters →', en: 'Currency with indicative rates, plus units: Converters →' })}
            </Link>
            {' · '}
            <Link to="/tools/currency-converter" style={{ fontWeight: 600 }}>
              {t({ bn: 'নিজের হার বসিয়ে হিসাব: Currency Converter →', en: 'Your own rate: Currency Converter →' })}
            </Link>
          </p>
          <section aria-label={t({ bn: 'একক কনভার্টারের গাইড', en: 'Unit Converter guide' })} style={{ marginTop: 24, lineHeight: 1.8 }}>
            <h2 style={{ fontSize: 19, margin: '0 0 8px' }}>{t({ bn: 'কীভাবে একক রূপান্তর করবেন', en: 'How to convert units' })}</h2>
            <ol style={{ paddingLeft: 20, margin: '0 0 12px' }}>
              <li>{t({ bn: 'এককের ধরন বেছে নিন — দৈর্ঘ্য, ওজন, তাপমাত্রা, আয়তন, ক্ষেত্রফল বা গতি।', en: 'Choose a unit type — length, weight, temperature, volume, area or speed.' })}</li>
              <li>{t({ bn: 'মান লিখুন।', en: 'Enter the value.' })}</li>
              <li>{t({ bn: 'কোন একক থেকে কোন এককে বদলাতে চান তা বেছে নিন।', en: 'Choose the from-unit and to-unit.' })}</li>
              <li>{t({ bn: 'ফলাফল সঙ্গে সঙ্গে দেখা যাবে; একক উল্টে দিলে বিপরীত রূপান্তরও যাচাই করা যায়।', en: 'Read the result immediately; swapping the units checks the reverse conversion.' })}</li>
            </ol>
            <p style={{ margin: '0 0 12px' }}>
              {t({
                bn: 'উদাহরণ: ১ কিলোমিটার = ১,০০০ মিটার। তাপমাত্রায় ০°C = ৩২°F। জমির ক্ষেত্রে ১ বিঘা = ২০ কাঠা (এই টুলের দেশি এককের হিসাব অনুযায়ী)।',
                en: 'Examples: 1 kilometre = 1,000 metres. For temperature, 0°C = 32°F. For land, 1 bigha = 20 katha in this tool’s local-unit table.',
              })}
            </p>
            <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Common questions' })}</h3>
            <p style={{ margin: '0 0 8px' }}>
              <strong>{t({ bn: 'মুদ্রাও কি এখানে রূপান্তর করা যায়?', en: 'Can I convert currency here too?' })}</strong>{' '}
              {t({ bn: 'এই পাতাটি এককের জন্য। আনুমানিক হারসহ মুদ্রা রূপান্তর Converters পাতায়, আর নিজের হার বসিয়ে হিসাব Currency Converter-এ করা যায়।', en: 'This page is for units. Indicative-rate currency conversion is on the Converters page; the Currency Converter uses a rate you enter.' })}
            </p>
            <p style={{ margin: '0 0 12px' }}>
              {t({
                bn: 'ফলাফল ব্যবহারের আগে দশমিকের দিকে খেয়াল রাখুন। ছোট মান বড় এককে বদলালে ফলাফল অনেক দশমিকসহ আসতে পারে, আবার বড় মান ছোট এককে বদলালে সংখ্যাটি অনেক বড় হয়ে যায় — দুটোই স্বাভাবিক। রান্না, ওষুধের মাপ বা জমির হিসাবের মতো কাজে ফলাফলটি উল্টো দিকে রূপান্তর করে মূল মান ফিরে আসে কি না দেখে নিন; মিললে হিসাব ঠিক আছে। তাপমাত্রার ক্ষেত্রে শুধু গুণ-ভাগ হয় না, শূন্যের অবস্থানও বদলায়, তাই সেলসিয়াস থেকে ফারেনহাইটে গেলে সংখ্যা সরাসরি অনুপাতে বাড়ে না। দেশি জমির এককের মান এলাকাভেদে কিছুটা আলাদা হতে পারে, তাই দলিল বা কেনাবেচার আগে স্থানীয় প্রচলিত মাপের সঙ্গে মিলিয়ে নেওয়া ভালো।',
                en: 'Watch the decimal places before using a result. Converting a small value into a larger unit can produce many decimal places, while converting a large value into a smaller unit produces a very large number — both are normal. For cooking, measured doses or land calculations, convert the result back and check that the original value returns; if it matches, the calculation is consistent. Temperature does not scale by simple multiplication because the zero point also shifts, so Celsius to Fahrenheit does not grow in direct proportion. Local land units can vary a little by area, so before a deed or a purchase it is wise to compare with the measure commonly used locally.',
              })}
            </p>
            <p style={{ margin: '0 0 12px' }}>
              {t({
                bn: 'কয়েকটি পরিচিত হিসাব মনে রাখলে ফলাফল যাচাই সহজ হয়। দৈর্ঘ্যে ১ মাইল প্রায় ১.৬১ কিলোমিটার, ১ ফুট ঠিক ১২ ইঞ্চি এবং ১ গজ সমান ৩ ফুট। ওজনে ১ কেজি প্রায় ২.২ পাউন্ড, আর দেশি হিসাবে ১ মণ সমান ৪০ সের। গতিতে ঘণ্টায় ৬০ কিলোমিটার মানে প্রতি সেকেন্ডে প্রায় ১৬.৭ মিটার। একটি সাধারণ ভুল হলো ক্ষেত্রফলের একককে দৈর্ঘ্যের এককের সঙ্গে গুলিয়ে ফেলা — বর্গফুট আর ফুট এক জিনিস নয়, তাই জমি বা ঘরের মাপে আগে দেখে নিন মানটি দৈর্ঘ্য নাকি ক্ষেত্রফল। রান্নার মাপে কাপ, টেবিল চামচ ও মিলিলিটার বদলানোর সময়ও একই সতর্কতা দরকার, কারণ শুকনো ও তরল উপকরণের ঘনত্ব আলাদা হয়।',
                en: 'A few familiar conversions make it easy to sanity-check a result. For length, 1 mile is about 1.61 kilometres, 1 foot is exactly 12 inches and 1 yard equals 3 feet. For weight, 1 kilogram is about 2.2 pounds, and in local units 1 mon equals 40 ser. For speed, 60 kilometres per hour is about 16.7 metres per second. A common mistake is mixing up area units with length units — square feet and feet are not the same thing, so for land or room measurements first check whether your value is a length or an area. The same care applies when converting cups, tablespoons and millilitres in cooking, because dry and liquid ingredients have different densities.',
              })}
            </p>
            <p style={{ margin: 0 }}>
              <strong>{t({ bn: 'দেশি একক আছে কি?', en: 'Are local Bangladeshi units included?' })}</strong>{' '}
              {t({ bn: 'হ্যাঁ, ওজনে মণ, সের ও তোলা এবং ক্ষেত্রফলে কাঠা, বিঘা ও শতাংশ আছে।', en: 'Yes — mon, ser and tola for weight, and katha, bigha and decimal for area.' })}
            </p>
          </section>
        </>
      ) : null}
      {isTool ? null : <ThinLane3Guide cluster="life" slug="life/converters" />}
    </PageShell>
  );
}
