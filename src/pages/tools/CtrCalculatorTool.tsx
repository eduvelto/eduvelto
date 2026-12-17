// Eduvelto — CTR Calculator tool UI.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: calculateCtr() in src/lib/tools/financeHealthTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { calculateCtr } from '../../lib/tools/financeHealthTools';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

// Bangla digits + thousand separators accepted (type="number" would
// silently reject Bangla digits in the browser).
function parseNum(s: string): number | null {
  return parseLocalizedNumber(s);
}

// Rates keep more decimals when tiny, so a real 0.001% never reads 0.00%.
function fmtRate(n: number): string {
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: digits });
}

export function CtrCalculatorTool() {
  const { t } = useLanguage();
  const [clicks, setClicks] = useState('250');
  const [impressions, setImpressions] = useState('10000');
  const c = parseNum(clicks);
  const imp = parseNum(impressions);
  const result = useMemo(() => (c !== null && imp !== null ? calculateCtr(c, imp) : null), [c, imp]);
  const blank = clicks.trim() === '' || impressions.trim() === '';
  const loadExample = () => { setClicks('250'); setImpressions('10000'); };
  const clear = () => { setClicks(''); setImpressions(''); };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="সিটিআর (CTR) ক্যালকুলেটর" titleEn="CTR Calculator" descBn="বিজ্ঞাপন বা পোস্ট কতজন দেখে কতজন ক্লিক করল, শতকরা হারে দেখুন।" descEn="See what percentage of people who saw your ad or post clicked on it." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="ctr-clicks">{t({ bn: 'ক্লিকের সংখ্যা', en: 'Number of clicks' })}</label>
          <input id="ctr-clicks" style={shortInputStyle} type="text" inputMode="numeric" value={clicks} onChange={(e) => setClicks(e.target.value)} placeholder="250" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ctr-impressions">{t({ bn: 'ইমপ্রেশন (কতবার দেখা গেছে)', en: 'Impressions (times shown)' })}</label>
          <input id="ctr-impressions" style={shortInputStyle} type="text" inputMode="numeric" value={impressions} onChange={(e) => setImpressions(e.target.value)} placeholder="10000" />
        </div>
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'ক্লিক-থ্রু রেট (CTR)', en: 'Click-through rate (CTR)' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{fmtRate(result.ctrPercent)}%</p>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t({ bn: `সূত্র: সিটিআর = ক্লিক ÷ ইমপ্রেশন × ১০০`, en: 'Formula: CTR = clicks ÷ impressions × 100' })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'ক্লিক', labelEn: 'Clicks', value: (c ?? 0).toLocaleString('en-IN') },
            { labelBn: 'ইমপ্রেশন', labelEn: 'Impressions', value: (imp ?? 0).toLocaleString('en-IN') },
            { labelBn: 'সিটিআর', labelEn: 'CTR', value: `${fmtRate(result.ctrPercent)}%` },
          ]} />
        </>
      ) : blank ? (
        <p style={noteStyle}>{t({ bn: 'ক্লিক ও ইমপ্রেশন বসালে সিটিআর দেখা যাবে।', en: 'Enter the clicks and impressions to see the CTR.' })}</p>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — ক্লিক ও ইমপ্রেশন পূর্ণ সংখ্যা হতে হবে, ক্লিক ইমপ্রেশনের বেশি হতে পারবে না, ইমপ্রেশন ০-এর বেশি হতে হবে।', en: 'Enter valid values — clicks and impressions must be whole numbers, clicks cannot exceed impressions, and impressions must be above 0.' })}</p>
      )}
      <ButtonRow>
        {result ? <CopyButton text={`CTR ${fmtRate(result.ctrPercent)}% (${c ?? 0} clicks / ${imp ?? 0} impressions)`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /> : null}
        <ExampleButton onLoad={loadExample} />
        <ClearButton onClear={clear} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'সিটিআর বেশি মানে বিজ্ঞাপন বা থাম্বনেইল মানুষের নজর কাড়ছে — তবে ক্লিকের পর কী হলো (বিক্রি, সাইন-আপ) সেটাও দেখুন।', en: 'A higher CTR means the ad or thumbnail is catching attention — but also check what happened after the click (sales, sign-ups).' })}</p>
    </section>
  );
}
