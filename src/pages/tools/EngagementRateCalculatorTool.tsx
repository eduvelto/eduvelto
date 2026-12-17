// Eduvelto — Engagement Rate Calculator tool UI.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: calculateEngagementRate() in src/lib/tools/financeHealthTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { calculateEngagementRate } from '../../lib/tools/financeHealthTools';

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

export function EngagementRateCalculatorTool() {
  const { t } = useLanguage();
  const [interactions, setInteractions] = useState('500');
  const [base, setBase] = useState('10000');
  const [baseType, setBaseType] = useState<'reach' | 'followers'>('reach');
  const inter = parseNum(interactions);
  const b = parseNum(base);
  const result = useMemo(() => (inter !== null && b !== null ? calculateEngagementRate(inter, b) : null), [inter, b]);
  const blank = interactions.trim() === '' || base.trim() === '';
  const loadExample = () => { setInteractions('500'); setBase('10000'); setBaseType('reach'); };
  const clear = () => { setInteractions(''); setBase(''); };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="এনগেজমেন্ট রেট ক্যালকুলেটর" titleEn="Engagement Rate Calculator" descBn="পোস্টে লাইক, কমেন্ট ও শেয়ার মিলিয়ে এনগেজমেন্টের হার বের করুন।" descEn="Work out your post's engagement rate from likes, comments and shares." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="er-interactions">{t({ bn: 'মোট ইন্টারঅ্যাকশন (লাইক + কমেন্ট + শেয়ার)', en: 'Total interactions (likes + comments + shares)' })}</label>
          <input id="er-interactions" style={shortInputStyle} type="text" inputMode="numeric" value={interactions} onChange={(e) => setInteractions(e.target.value)} placeholder="500" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="er-base">{t({ bn: baseType === 'reach' ? 'রিচ (কতজন দেখেছে)' : 'ফলোয়ার সংখ্যা', en: baseType === 'reach' ? 'Reach (people who saw it)' : 'Number of followers' })}</label>
          <input id="er-base" style={shortInputStyle} type="text" inputMode="numeric" value={base} onChange={(e) => setBase(e.target.value)} placeholder="10000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="er-base-type">{t({ bn: 'হার কিসের ওপর', en: 'Rate based on' })}</label>
          <select id="er-base-type" style={shortInputStyle} value={baseType} onChange={(e) => setBaseType(e.target.value as 'reach' | 'followers')}>
            <option value="reach">{t({ bn: 'রিচ', en: 'Reach' })}</option>
            <option value="followers">{t({ bn: 'ফলোয়ার', en: 'Followers' })}</option>
          </select>
        </div>
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'এনগেজমেন্ট রেট', en: 'Engagement rate' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{fmtRate(result.ratePercent)}%</p>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t({ bn: `সূত্র: এনগেজমেন্ট রেট = ইন্টারঅ্যাকশন ÷ ${baseType === 'reach' ? 'রিচ' : 'ফলোয়ার'} × ১০০`, en: `Formula: engagement rate = interactions ÷ ${baseType} × 100` })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'ইন্টারঅ্যাকশন', labelEn: 'Interactions', value: (inter ?? 0).toLocaleString('en-IN') },
            { labelBn: baseType === 'reach' ? 'রিচ' : 'ফলোয়ার', labelEn: baseType === 'reach' ? 'Reach' : 'Followers', value: (b ?? 0).toLocaleString('en-IN') },
            { labelBn: 'এনগেজমেন্ট রেট', labelEn: 'Engagement rate', value: `${fmtRate(result.ratePercent)}%` },
          ]} />
        </>
      ) : blank ? (
        <p style={noteStyle}>{t({ bn: 'ইন্টারঅ্যাকশন ও রিচ/ফলোয়ার বসালে হার দেখা যাবে।', en: 'Enter the interactions and reach/followers to see the rate.' })}</p>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — ইন্টারঅ্যাকশন ও রিচ/ফলোয়ার পূর্ণ সংখ্যা হতে হবে, রিচ/ফলোয়ার ০-এর বেশি হতে হবে।', en: 'Enter valid values — interactions and reach/followers must be whole numbers, and reach/followers above 0.' })}</p>
      )}
      <ButtonRow>
        {result ? <CopyButton text={`Engagement rate ${fmtRate(result.ratePercent)}% (${inter ?? 0} interactions / ${b ?? 0} ${baseType})`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /> : null}
        <ExampleButton onLoad={loadExample} />
        <ClearButton onClear={clear} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'একই পোস্টের হার রিচের হিসাবে ও ফলোয়ারের হিসাবে আলাদা হয় — তুলনা করার সময় একই পদ্ধতি ব্যবহার করুন।', en: 'The same post gives a different rate by reach than by followers — use the same method when comparing posts.' })}</p>
    </section>
  );
}
