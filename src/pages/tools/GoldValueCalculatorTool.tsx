// Eduvelto — Gold Value Calculator tool UI (2 Dec 2026).
//
// The user ENTERS today's per-bhori rate themselves — the tool never
// shows a "live" price and holds no hardcoded gold price. 1 bhori =
// 11.664 g = 16 ana; purity scales the rate (22k = 22/24 and so on).
// The result is an estimate only.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { calculateGoldValue, type GoldKarat } from '../../lib/tools/goldValue';

function fmtBdt(value: number): string {
  return `৳${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export function GoldValueCalculatorTool() {
  const { t } = useLanguage();
  const [bhori, setBhori] = useState('2');
  const [ana, setAna] = useState('0');
  const [ratti, setRatti] = useState('0');
  const [grams, setGrams] = useState('0');
  const [karat, setKarat] = useState<GoldKarat>(22);
  const [rate, setRate] = useState('150000');

  const outcome = useMemo(() => {
    try {
      const result = calculateGoldValue({
        bhori: Number(bhori),
        ana: Number(ana),
        ratti: Number(ratti),
        grams: Number(grams),
        ratePerBhori: Number(rate),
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
            {t({ bn: `${k} ক্যারেট`, en: `${k} karat` })}
          </button>
        ))}
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="gold-bhori">
            {t({ bn: 'ওজন — ভরি', en: 'Weight — bhori' })}
          </label>
          <input id="gold-bhori" style={inputStyle} type="number" min="0" step="any" value={bhori}
            onChange={(e) => setBhori(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-ana">
            {t({ bn: 'ওজন — আনা (১ ভরি = ১৬ আনা)', en: 'Weight — ana (1 bhori = 16 ana)' })}
          </label>
          <input id="gold-ana" style={inputStyle} type="number" min="0" step="any" value={ana}
            onChange={(e) => setAna(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-ratti">
            {t({ bn: 'ওজন — রতি (১ আনা = ৬ রতি)', en: 'Weight — ratti (1 ana = 6 ratti)' })}
          </label>
          <input id="gold-ratti" style={inputStyle} type="number" min="0" step="any" value={ratti}
            onChange={(e) => setRatti(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-grams">
            {t({ bn: 'ওজন — গ্রাম (অতিরিক্ত)', en: 'Weight — grams (extra)' })}
          </label>
          <input id="gold-grams" style={inputStyle} type="number" min="0" step="any" value={grams}
            onChange={(e) => setGrams(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gold-rate">
            {t({ bn: 'আজকের হার — প্রতি ভরি (৳, আপনি বসান)', en: 'Today\u2019s rate — per bhori (৳, you enter it)' })}
          </label>
          <input id="gold-rate" style={inputStyle} type="number" min="0" step="any" value={rate}
            placeholder={t({ bn: 'যেমন ১৫০০০০', en: 'e.g. 150000' })}
            onChange={(e) => setRate(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — ওজন ০ বা তার বেশি হতে হবে, আর প্রতি ভরির হার ০-এর বেশি হতে হবে।',
              en: 'Could not calculate — weights must be 0 or more, and the per-bhori rate must be above 0.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আনুমানিক মূল্য', en: 'Approximate value' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.result.valueBdt)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'মোট ওজন', en: 'Total weight' }), value: t({ bn: `${outcome.result.grams} গ্রাম (${outcome.result.bhori} ভরি)`, en: `${outcome.result.grams} g (${outcome.result.bhori} bhori)` }) },
              { label: t({ bn: 'কার্যকর হার / ভরি', en: 'Effective rate / bhori' }), value: fmtBdt(outcome.result.effectiveRatePerBhori) },
              { label: t({ bn: 'বিশুদ্ধতা', en: 'Purity' }), value: t({ bn: `${karat} ক্যারেট`, en: `${karat} karat` }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: 'হিসাব: মোট ওজন (ভরিতে) × প্রতি ভরির হার × বিশুদ্ধতার হার। ১ ভরি = ১১.৬৬৪ গ্রাম; ২২ ক্যারেট = ২৪ ভাগের ২২ ভাগ বিশুদ্ধ।',
                en: 'Maths: total weight (in bhori) × rate per bhori × purity factor. 1 bhori = 11.664 g; 22 karat is 22/24 pure.',
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Gold value: ${fmtBdt(outcome.result.valueBdt)} for ${outcome.result.bhori} bhori (${outcome.result.grams} g) of ${karat} karat gold at ${fmtBdt(Number(rate))} per bhori. Estimate only; rate entered by the user.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
