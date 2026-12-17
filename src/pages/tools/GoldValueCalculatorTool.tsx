// Eduvelto — Gold Value Calculator tool UI (2 Dec 2026).
//
// The user ENTERS today's per-bhori rate themselves — the tool never
// shows a "live" price and holds no hardcoded gold price. 1 bhori =
// 11.664 g = 16 ana; purity scales the rate (22k = 22/24 and so on).
// The result is an estimate only.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { calculateGoldValue, type GoldKarat } from '../../lib/tools/goldValue';

function fmtBdt(value: number, bn: boolean): string {
  const s = `৳${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  return bn ? toBanglaDigits(s) : s;
}

export function GoldValueCalculatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [bhori, setBhori] = useState('2');
  const [ana, setAna] = useState('0');
  const [ratti, setRatti] = useState('0');
  const [grams, setGrams] = useState('0');
  const [karat, setKarat] = useState<GoldKarat>(22);
  const [rate, setRate] = useState('150000');

  const outcome = useMemo(() => {
    try {
      // Blank weight parts count as 0; junk or a blank rate is an
      // error, never a silent 0. Bangla digits are accepted.
      const part = (raw: string): number => {
        if (raw.trim() === '') return 0;
        const v = parseLocalizedNumber(raw);
        if (v === null) throw new Error('invalid weight');
        return v;
      };
      const rateValue = parseLocalizedNumber(rate);
      if (rateValue === null) throw new Error('invalid rate');
      const result = calculateGoldValue({
        bhori: part(bhori),
        ana: part(ana),
        ratti: part(ratti),
        grams: part(grams),
        ratePerBhori: rateValue,
        karat,
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [bhori, ana, ratti, grams, rate, karat]);

  function loadExample() {
    setBhori('2');
    setAna('0');
    setRatti('0');
    setGrams('0');
    setKarat(22);
    setRate('150000');
  }

  return (
    <ToolSection id="gold-value-calculator-title" titleBn="স্বর্ণের মূল্য ক্যালকুলেটর" titleEn="Gold Value Calculator"
      descBn="ভরি, গ্রাম, আনা — আপনার স্বর্ণের ওজন থেকে বর্তমান হারে আনুমানিক মূল্য বের করুন।"
      descEn="Work out the approximate value of your gold from its weight — bhori, gram, ana — at a rate you enter.">
      <p style={noteStyle}>
        {t({
          bn: 'আজকের হার আপনি নিজে বসান — এই টুল কখনো "লাইভ" দাম দেখায় না। স্বর্ণের দাম প্রতিদিন বদলায়, তাই বাজুসের আজকের হার বা দোকানের হার বসিয়ে হিসাব করুন। এটি আনুমানিক মূল্য মাত্র — দোকানের কেনাবেচার দামে মজুরি ও অন্যান্য চার্জ যোগ হয়।',
          en: 'Enter today\u2019s rate yourself — this tool never shows a “live” price. Gold prices change daily, so enter today\u2019s BAJUS rate or your jeweller\u2019s rate. This is an approximate value only — a shop\u2019s buying or selling price adds making charges and other costs.',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {([24, 22, 21, 18] as GoldKarat[]).map((k) => (
          <button key={k} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={karat === k} onClick={() => setKarat(k)}>
            {t({ bn: `${num(k)} ক্যারেট`, en: `${k} karat` })}
          </button>
        ))}
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="gold-bhori">
            {t({ bn: 'ওজন — ভরি', en: 'Weight — bhori' })}
          </label>
          <input id="gold-bhori" style={inputStyle} type="text" inputMode="decimal" value={bhori}
            onChange={(e) => setBhori(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-ana">
            {t({ bn: 'ওজন — আনা (১ ভরি = ১৬ আনা)', en: 'Weight — ana (1 bhori = 16 ana)' })}
          </label>
          <input id="gold-ana" style={inputStyle} type="text" inputMode="decimal" value={ana}
            onChange={(e) => setAna(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-ratti">
            {t({ bn: 'ওজন — রতি (১ আনা = ৬ রতি)', en: 'Weight — ratti (1 ana = 6 ratti)' })}
          </label>
          <input id="gold-ratti" style={inputStyle} type="text" inputMode="decimal" value={ratti}
            onChange={(e) => setRatti(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-grams">
            {t({ bn: 'ওজন — গ্রাম (অতিরিক্ত)', en: 'Weight — grams (extra)' })}
          </label>
          <input id="gold-grams" style={inputStyle} type="text" inputMode="decimal" value={grams}
            onChange={(e) => setGrams(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-rate">
            {t({ bn: 'আজকের হার — প্রতি ভরি (৳, আপনি বসান)', en: 'Today\u2019s rate — per bhori (৳, you enter it)' })}
          </label>
          <input id="gold-rate" style={inputStyle} type="text" inputMode="decimal" value={rate}
            placeholder={t({ bn: 'যেমন ১৫০০০০', en: 'e.g. 150000' })}
            onChange={(e) => setRate(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setBhori(''); setAna(''); setRatti(''); setGrams(''); setRate(''); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — মোট ওজন ০-এর বেশি হতে হবে, আর প্রতি ভরির হারও ০-এর বেশি হতে হবে। বাংলা সংখ্যায়ও লেখা যায়।',
              en: 'Could not calculate — the total weight and the per-bhori rate must both be above 0. Bangla digits are accepted.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আনুমানিক মূল্য', en: 'Approximate value' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.result.valueBdt, bn)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'মোট ওজন', en: 'Total weight' }), value: t({ bn: `${num(outcome.result.grams)} গ্রাম (${num(outcome.result.bhori)} ভরি)`, en: `${outcome.result.grams} g (${outcome.result.bhori} bhori)` }) },
              { label: t({ bn: 'কার্যকর হার / ভরি', en: 'Effective rate / bhori' }), value: fmtBdt(outcome.result.effectiveRatePerBhori, bn) },
              { label: t({ bn: 'বিশুদ্ধতা', en: 'Purity' }), value: t({ bn: `${num(karat)} ক্যারেট (${num(karat)}/${num(24)})`, en: `${karat} karat (${karat}/24)` }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: ${num(outcome.result.grams)} গ্রাম ÷ ১১.৬৬৪ = ${num(outcome.result.bhori)} ভরি; ${num(outcome.result.bhori)} × ${fmtBdt(parseLocalizedNumber(rate) ?? 0, true)} × ${num(karat)}/২৪ = ${fmtBdt(outcome.result.valueBdt, true)}।`,
                en: `Maths: ${outcome.result.grams} g ÷ 11.664 = ${outcome.result.bhori} bhori; ${outcome.result.bhori} × ${fmtBdt(parseLocalizedNumber(rate) ?? 0, false)} × ${karat}/24 = ${fmtBdt(outcome.result.valueBdt, false)}.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Gold value: ${fmtBdt(outcome.result.valueBdt, false)} for ${outcome.result.bhori} bhori (${outcome.result.grams} g) of ${karat} karat gold at ${fmtBdt(parseLocalizedNumber(rate) ?? 0, false)} per bhori. Estimate only; rate entered by the user.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
