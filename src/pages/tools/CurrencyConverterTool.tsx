// Eduvelto — Global Currency Converter tool UI (28 Nov 2026, global batch item 2).
//
// USER-ENTERED RATE ONLY (owner's binding FOREVER-AUTO rule): this tool
// fetches NO rates from any API — free or otherwise — and the UI never
// claims a fetched rate. The user types the rate (1 FROM = X TO),
// the tool multiplies.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Tiles, ToolSection, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { CURRENCIES, POPULAR_PAIRS, currencyByCode } from '../../lib/tools/currencies';
import { convertCurrency, formatRate } from '../../lib/tools/currencyConvert';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { CopyBtn } from './eduToolUi';

export function CurrencyConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('BDT');
  const [rate, setRate] = useState('');

  const fromInfo = currencyByCode(from);
  const toInfo = currencyByCode(to);
  // Blank is not zero: Number('') === 0 used to show a fake result.
  const amountNum = parseLocalizedNumber(amount);
  const rateNum = parseLocalizedNumber(rate);
  const conversion = amountNum !== null && rateNum !== null ? convertCurrency(amountNum, rateNum) : null;
  const result = conversion?.result ?? null;
  const reverseRate = conversion?.reverseRate ?? null;
  const invalid = (amount.trim() !== '' && amountNum === null)
    || (rate.trim() !== '' && rateNum === null)
    || (amountNum !== null && amountNum < 0)
    || (rateNum !== null && rateNum <= 0)
    || (amountNum !== null && rateNum !== null && conversion === null);

  const formatted = useMemo(() => {
    if (result === null || !toInfo) return '';
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: toInfo.code }).format(result);
    } catch {
      return `${toInfo.symbol} ${result.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
    }
  }, [result, toInfo]);

  function swap() {
    setFrom(to);
    setTo(from);
    // Full precision: toFixed(6) turned a small reverse rate into 0.
    if (reverseRate) setRate(formatRate(reverseRate));
  }

  function pickPair(nextFrom: string, nextTo: string) {
    setFrom(nextFrom);
    setTo(nextTo);
    // The typed rate belonged to the old pair — never apply it to a
    // new pair silently.
    setRate('');
  }

  return (
    <ToolSection id="currency-converter-title" titleBn="কারেন্সি কনভার্টার" titleEn="Currency Converter"
      descBn="আপনি রেট বসান, টুল হিসাব করে দেবে। কোনো রেট ইন্টারনেট থেকে আনা হয় না"
      descEn="You enter the rate, the tool converts. No rate is fetched from the internet">
      <p style={noteStyle}>
        {t({
          bn: 'গুরুত্বপূর্ণ: এই টুল রেট ইন্টারনেট থেকে আনে না। আপনি নিজে রেট বসাবেন (যেমন ব্যাংক বা মানি এক্সচেঞ্জ থেকে জেনে) — টুল শুধু গুণ করে দেবে।',
          en: 'Important: this tool fetches no rates from the internet. You enter the rate yourself (for example, one you checked with your bank or money changer) — the tool only does the multiplication.',
        })}
      </p>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="cc-amount">{t({ bn: 'পরিমাণ', en: 'Amount' })}</label>
          <input id="cc-amount" style={inputStyle} type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cc-from">{t({ bn: 'থেকে (মুদ্রা)', en: 'From (currency)' })}</label>
          <select id="cc-from" style={inputStyle} value={from} onChange={(e) => pickPair(e.target.value, to)}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} — {c.name} ({c.symbol})</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cc-to">{t({ bn: 'এতে (মুদ্রা)', en: 'To (currency)' })}</label>
          <select id="cc-to" style={inputStyle} value={to} onChange={(e) => pickPair(from, e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} — {c.name} ({c.symbol})</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cc-rate">
            {t({ bn: `রেট — ১ ${from} = কত ${to}? (আপনি বসান)`, en: `Rate — 1 ${from} = how many ${to}? (you enter it)` })}
          </label>
          <input id="cc-rate" style={inputStyle} type="text" inputMode="decimal" value={rate}
            placeholder={t({ bn: 'যেমন ১২১.৫০', en: 'e.g. 121.50' })}
            onChange={(e) => setRate(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={swap}>
          {t({ bn: '⇄ উল্টান', en: '⇄ Swap' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={() => { setAmount(''); setRate(''); }}>
          {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
        </button>
      </div>
      <div style={resultStyle} role="status">
        {result === null ? (
          <p style={{ margin: 0 }} role={invalid ? 'alert' : undefined}>{invalid
            ? t({ bn: 'সঠিক মান দিন — পরিমাণ ০ বা তার বেশি, রেট ০-এর বেশি হতে হবে; ফলাফল খুব বড় হলে দেখানো যাবে না। বাংলা সংখ্যাও চলবে।', en: 'Enter valid values — amount 0 or more, rate above 0; a result too large cannot be shown. Bangla digits work too.' })
            : t({ bn: 'পরিমাণ আর আপনার রেট বসালেই ফলাফল এখানে দেখাবে।', en: 'Enter an amount and your rate to see the result here.' })}</p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: `${amountNum} ${fromInfo?.code ?? from} =`, en: `${amountNum} ${fromInfo?.code ?? from} =` })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>{formatted}</p>
            <Tiles items={[
              { label: t({ bn: 'আপনার রেট', en: 'Your rate' }), value: `1 ${from} = ${formatRate(rateNum as number)} ${to}` },
              { label: t({ bn: 'উল্টো রেট', en: 'Reverse rate' }), value: reverseRate ? `1 ${to} = ${formatRate(reverseRate)} ${from}` : '—' },
            ]} />
            <p style={noteStyle}>{t({ bn: `ধাপ: ${amountNum} × আপনার রেট ${formatRate(rateNum as number)} = ${formatted}।`, en: `Steps: ${amountNum} × your rate ${formatRate(rateNum as number)} = ${formatted}.` })}</p>
            <CopyBtn text={`${amountNum} ${from} = ${formatted} (your rate: 1 ${from} = ${formatRate(rateNum as number)} ${to})`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
          </>
        )}
        <p style={noteStyle}>{t({ bn: 'ফলাফল শুধু আপনার দেওয়া রেটের উপর নির্ভর করে — রেট ভুল হলে ফলাফলও ভুল হবে।', en: 'The result depends only on the rate you entered — if the rate is wrong, the result will be wrong too.' })}</p>
      </div>
      <div style={{ marginTop: 14 }}>
        <p style={labelStyle}>{t({ bn: 'জনপ্রিয় জোড়া (মুদ্রা বদলায়, রেটের ঘর খালি হয়ে যায়)', en: 'Popular pairs (changes the currencies and clears the rate box)' })}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {POPULAR_PAIRS.map((p) => (
            <button key={p.label} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 40 }}
              onClick={() => pickPair(p.from, p.to)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </ToolSection>
  );
}
