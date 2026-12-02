// Eduvelto — Wedding Budget Planner tool UI (2 Dec 2026).
//
// All figures are BDT, all entered by the user — this tool claims no
// "standard" wedding prices. Food = guests × per-plate cost;
// contingency is a percentage of the subtotal for unexpected costs.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { DEFAULT_CONTINGENCY_PERCENT, planWeddingBudget } from '../../lib/tools/weddingBudget';

function fmtBdt(value: number): string {
  return `৳${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

const CATEGORY_NAMES: Record<string, { bn: string; en: string }> = {
  food: { bn: 'খাবার', en: 'Food' },
  venue: { bn: 'ভেন্যু', en: 'Venue' },
  decoration: { bn: 'সাজসজ্জা', en: 'Decoration' },
  photography: { bn: 'ছবি ও ভিডিও', en: 'Photography & video' },
  attire: { bn: 'পোশাক', en: 'Attire' },
  other: { bn: 'অন্যান্য', en: 'Other' },
};

export function WeddingBudgetPlannerTool() {
  const { t } = useLanguage();
  const [guests, setGuests] = useState('300');
  const [perPlate, setPerPlate] = useState('800');
  const [venue, setVenue] = useState('150000');
  const [decoration, setDecoration] = useState('80000');
  const [photography, setPhotography] = useState('60000');
  const [attire, setAttire] = useState('50000');
  const [other, setOther] = useState('20000');
  const [contingency, setContingency] = useState(String(DEFAULT_CONTINGENCY_PERCENT));

  const outcome = useMemo(() => {
    try {
      const result = planWeddingBudget({
        guests: Number(guests),
        perPlateCost: Number(perPlate),
        venueCost: Number(venue),
        decorationCost: Number(decoration),
        photographyCost: Number(photography),
        attireCost: Number(attire),
        otherCost: Number(other),
        contingencyPercent: Number(contingency),
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [guests, perPlate, venue, decoration, photography, attire, other, contingency]);

  function loadExample() {
    setGuests('300');
    setPerPlate('800');
    setVenue('150000');
    setDecoration('80000');
    setPhotography('60000');
    setAttire('50000');
    setOther('20000');
    setContingency(String(DEFAULT_CONTINGENCY_PERCENT));
  }

  return (
    <ToolSection id="wedding-budget-planner-title" titleBn="বিয়ের বাজেট পরিকল্পনাকারী" titleEn="Wedding Budget Planner"
      descBn="অতিথি, ভেন্যু, খাবার ও অন্যান্য খরচ ধরে বিয়ের মোট বাজেট সাজান।"
      descEn="Plan a wedding budget from guests, venue, food and other costs.">
      <p style={noteStyle}>
        {t({
          bn: 'সব অঙ্ক টাকায়, আর সব দাম আপনি বসাবেন — এই টুল কোনো "সাধারণ" বিয়ের দাম ধরে না। অপ্রত্যাশিত খরচের জন্য মোটের ওপর একটি শতাংশ জরুরি খরচ হিসেবে ধরা হয়।',
          en: 'Every figure is in taka, and you enter every price — this tool assumes no "standard" wedding prices. A percentage of the subtotal is kept aside for unexpected costs.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="wb-guests">
            {t({ bn: 'অতিথির সংখ্যা', en: 'Number of guests' })}
          </label>
          <input id="wb-guests" style={inputStyle} type="number" min="0" step="any" value={guests}
            onChange={(e) => setGuests(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-plate">
            {t({ bn: 'প্রতি প্লেট খাবারের খরচ (৳)', en: 'Food cost per plate (৳)' })}
          </label>
          <input id="wb-plate" style={inputStyle} type="number" min="0" step="any" value={perPlate}
            onChange={(e) => setPerPlate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-venue">
            {t({ bn: 'ভেন্যু (৳)', en: 'Venue (৳)' })}
          </label>
          <input id="wb-venue" style={inputStyle} type="number" min="0" step="any" value={venue}
            onChange={(e) => setVenue(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-decoration">
            {t({ bn: 'সাজসজ্জা (৳)', en: 'Decoration (৳)' })}
          </label>
          <input id="wb-decoration" style={inputStyle} type="number" min="0" step="any" value={decoration}
            onChange={(e) => setDecoration(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-photo">
            {t({ bn: 'ছবি ও ভিডিও (৳)', en: 'Photography & video (৳)' })}
          </label>
          <input id="wb-photo" style={inputStyle} type="number" min="0" step="any" value={photography}
            onChange={(e) => setPhotography(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-attire">
            {t({ bn: 'পোশাক (৳)', en: 'Attire (৳)' })}
          </label>
          <input id="wb-attire" style={inputStyle} type="number" min="0" step="any" value={attire}
            onChange={(e) => setAttire(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-other">
            {t({ bn: 'অন্যান্য খরচ (৳)', en: 'Other costs (৳)' })}
          </label>
          <input id="wb-other" style={inputStyle} type="number" min="0" step="any" value={other}
            onChange={(e) => setOther(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="wb-contingency">
            {t({ bn: `জরুরি খরচ (%): ${contingency}%`, en: `Contingency (%): ${contingency}%` })}
          </label>
          <input id="wb-contingency" style={inputStyle} type="number" min="0" step="any" value={contingency}
            onChange={(e) => setContingency(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — অতিথি, প্রতি প্লেটের দাম ও অন্যান্য খরচগুলো ঠিক আছে কি না দেখুন। কোনো অঙ্ক ঋণাত্মক হতে পারে না।',
              en: 'Could not calculate — check that the guests, per-plate cost and other costs are correct. No figure can be negative.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'বিয়ের মোট বাজেট', en: 'Total wedding budget' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.result.total)}
            </p>
            <Tiles items={[
              ...outcome.result.categories.map((c) => ({
                label: t(CATEGORY_NAMES[c.id] ?? { bn: c.id, en: c.id }),
                value: fmtBdt(c.amount),
              })),
              { label: t({ bn: 'জরুরি খরচ', en: 'Contingency' }), value: fmtBdt(outcome.result.contingencyAmount) },
              { label: t({ bn: 'প্রতি অতিথি খরচ', en: 'Cost per guest' }), value: fmtBdt(outcome.result.costPerGuest) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `খাবার: ${guests} × ${perPlate} = ${fmtBdt(outcome.result.foodCost)}। মোট = সব খাতের যোগফল + ${contingency}% জরুরি খরচ।`,
                en: `Food: ${guests} × ${perPlate} = ${fmtBdt(outcome.result.foodCost)}. Total = sum of all categories + ${contingency}% contingency.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Wedding budget: total ${fmtBdt(outcome.result.total)} for ${guests} guests (${fmtBdt(outcome.result.costPerGuest)} per guest). Food ${fmtBdt(outcome.result.foodCost)}, venue ${fmtBdt(outcome.result.categories[1]?.amount ?? 0)}, decoration ${fmtBdt(outcome.result.categories[2]?.amount ?? 0)}, photography ${fmtBdt(outcome.result.categories[3]?.amount ?? 0)}, attire ${fmtBdt(outcome.result.categories[4]?.amount ?? 0)}, other ${fmtBdt(outcome.result.categories[5]?.amount ?? 0)}, contingency ${fmtBdt(outcome.result.contingencyAmount)}.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'আনুমানিক হিসাব — সব দাম আপনি বসিয়েছেন; আসল খরচ ভেন্ডর ও শহরভেদে ভিন্ন হয়।',
            en: 'Estimate — you entered every price; actual costs vary by vendor and city.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
