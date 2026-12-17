// Eduvelto — Study Abroad Cost Estimator tool UI (2 Dec 2026).
//
// Typical ranges, 2026, from published guides — confirm with the
// university. UK tuition £15,000–38,000/yr, living £1,171–1,529/month
// (UKVI proof-of-funds from 30 Nov 2026: £1,529 London, £1,171 outside
// London). USA $25,000–60,000 + $15,000–25,000/yr living. Canada
// CAD 20,000–45,000 + CAD 12,000–18,000/yr. Australia AUD 25,000–50,000
// + AUD 20,000–27,000/yr. Germany €0 tuition + €150–400 semester fee,
// €10,000–12,000/yr living. Malaysia $3,000–8,000 + $5,000–9,000/yr.
// Exchange rates are user-editable with approximate Dec 2026 defaults
// — never "live".
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { STUDY_COUNTRIES, STUDY_YEARS, estimateStudyAbroadCost, getStudyCountry, type StudyCountryId } from '../../lib/tools/studyAbroad';

function groupBdt(value: number): string {
  return value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function groupForeign(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

const COUNTRY_NAMES: Record<StudyCountryId, { bn: string; en: string }> = {
  uk: { bn: 'যুক্তরাজ্য (UK)', en: 'United Kingdom (UK)' },
  usa: { bn: 'যুক্তরাষ্ট্র (USA)', en: 'United States (USA)' },
  canada: { bn: 'কানাডা', en: 'Canada' },
  australia: { bn: 'অস্ট্রেলিয়া', en: 'Australia' },
  germany: { bn: 'জার্মানি', en: 'Germany' },
  malaysia: { bn: 'মালয়েশিয়া', en: 'Malaysia' },
};

export function StudyAbroadCostEstimatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const fmtBdt = (value: number): string => `৳${num(groupBdt(value))}`;
  const fmtForeign = (value: number, symbol: string): string => `${symbol}${num(groupForeign(value))}`;
  const [countryId, setCountryId] = useState<StudyCountryId>('uk');
  const [tuition, setTuition] = useState('26500');
  const [living, setLiving] = useState('1350');
  const [exchangeRate, setExchangeRate] = useState('163');
  const [semesterFee, setSemesterFee] = useState('0');
  const [visaFee, setVisaFee] = useState('0');
  const [airTicket, setAirTicket] = useState('0');
  const [insurance, setInsurance] = useState('0');

  const country = getStudyCountry(countryId);

  const outcome = useMemo(() => {
    try {
      // Blank fields used to become 0 silently.
      const fields = [tuition, living, exchangeRate, semesterFee, visaFee, airTicket, insurance]
        .map((v) => parseLocalizedNumber(v));
      if (fields.some((v) => v === null)) throw new Error('blank field');
      const [tuitionN, livingN, rateN, semesterN, visaN, airN, insuranceN] = fields as number[];
      const result = estimateStudyAbroadCost({
        countryId,
        tuitionPerYear: tuitionN,
        livingPerMonth: livingN,
        exchangeRateBdt: rateN,
        semesterFeePerYear: semesterN,
        visaFeeBdt: visaN,
        airTicketBdt: airN,
        insuranceBdt: insuranceN,
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [countryId, tuition, living, exchangeRate, semesterFee, visaFee, airTicket, insurance]);

  function pickCountry(id: StudyCountryId) {
    const c = getStudyCountry(id);
    setCountryId(id);
    setTuition(String(Math.round((c.tuitionMin + c.tuitionMax) / 2)));
    setLiving(String(Math.round((c.livingMonthlyMin + c.livingMonthlyMax) / 2)));
    setExchangeRate(String(c.defaultRateBdt));
    setSemesterFee(id === 'germany' ? '300' : '0');
    setVisaFee('0');
    setAirTicket('0');
    setInsurance('0');
  }

  function loadExample() {
    pickCountry('uk');
  }

  const countryName = t(COUNTRY_NAMES[countryId]);

  return (
    <ToolSection id="study-abroad-cost-estimator-title" titleBn="বিদেশে পড়ার খরচ অনুমানকারী" titleEn="Study Abroad Cost Estimator"
      descBn="দেশ, টিউশন ফি ও থাকার খরচ থেকে বিদেশে পড়ার বছরের মোট খরচ অনুমান করুন — টাকায়।"
      descEn="Estimate a year's total cost of studying abroad by country, tuition and living costs — in taka.">
      <p style={noteStyle}>
        {t({
          bn: 'এগুলো ২০২৬ সালের সাধারণ সীমা, প্রকাশিত গাইড থেকে নেওয়া — বিশ্ববিদ্যালয়ের সঙ্গে মিলিয়ে নিন। বিনিময় হার আনুমানিক ডিসেম্বর ২০২৬-এর মান; আপনি বদলাতে পারেন — কোনো হার "লাইভ" নয়।',
          en: 'These are typical ranges for 2026, from published guides — confirm with the university. Exchange rates are approximate Dec 2026 values; you can change them — no rate here is "live".',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {STUDY_COUNTRIES.map((c) => (
          <button key={c.id} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={countryId === c.id}
            onClick={() => pickCountry(c.id)}>
            {t(COUNTRY_NAMES[c.id])}
          </button>
        ))}
      </div>

      <p style={noteStyle}>
        {t({
          bn: `${countryName}: টিউশন ${country.symbol}${num(country.tuitionMin.toLocaleString('en-US'))}–${country.symbol}${num(country.tuitionMax.toLocaleString('en-US'))}/বছর; থাকার খরচ ${country.symbol}${num(country.livingMonthlyMin.toLocaleString('en-US'))}–${country.symbol}${num(country.livingMonthlyMax.toLocaleString('en-US'))}/মাস। ${country.rangeNote}`,
          en: `${countryName}: tuition ${country.symbol}${country.tuitionMin.toLocaleString('en-US')}–${country.symbol}${country.tuitionMax.toLocaleString('en-US')}/year; living ${country.symbol}${country.livingMonthlyMin.toLocaleString('en-US')}–${country.symbol}${country.livingMonthlyMax.toLocaleString('en-US')}/month. ${country.rangeNote}`,
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="sa-tuition">
            {t({ bn: `বছরে টিউশন ফি (${country.symbol})`, en: `Tuition per year (${country.symbol})` })}
          </label>
          <input id="sa-tuition" style={inputStyle} type="text" inputMode="decimal" value={tuition}
            onChange={(e) => setTuition(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-living">
            {t({ bn: `মাসে থাকার খরচ (${country.symbol})`, en: `Living cost per month (${country.symbol})` })}
          </label>
          <input id="sa-living" style={inputStyle} type="text" inputMode="decimal" value={living}
            onChange={(e) => setLiving(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-rate">
            {t({ bn: `বিনিময় হার — ১ ${country.currency} = কত ৳? (আপনি বসান)`, en: `Exchange rate — 1 ${country.currency} = how many ৳? (you enter it)` })}
          </label>
          <input id="sa-rate" style={inputStyle} type="text" inputMode="decimal" value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-semester">
            {t({ bn: `বছরে সেমিস্টার ফি (${country.symbol}) — জার্মানির জন্য`, en: `Semester fee per year (${country.symbol}) — for Germany` })}
          </label>
          <input id="sa-semester" style={inputStyle} type="text" inputMode="decimal" value={semesterFee}
            onChange={(e) => setSemesterFee(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-visa">
            {t({ bn: 'ভিসা ফি — একবারের (৳)', en: 'Visa fee — one-off (৳)' })}
          </label>
          <input id="sa-visa" style={inputStyle} type="text" inputMode="decimal" value={visaFee}
            onChange={(e) => setVisaFee(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-air">
            {t({ bn: 'বিমান টিকিট — একবারের (৳)', en: 'Air ticket — one-off (৳)' })}
          </label>
          <input id="sa-air" style={inputStyle} type="text" inputMode="decimal" value={airTicket}
            onChange={(e) => setAirTicket(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sa-insurance">
            {t({ bn: 'বিমা — একবারের (৳)', en: 'Insurance — one-off (৳)' })}
          </label>
          <input id="sa-insurance" style={inputStyle} type="text" inputMode="decimal" value={insurance}
            onChange={(e) => setInsurance(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setTuition(''); setLiving(''); setSemesterFee('0'); setVisaFee('0'); setAirTicket('0'); setInsurance('0'); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — টিউশন, থাকার খরচ, হার ও একবারের খরচগুলো ঠিক আছে কি না দেখুন। বিনিময় হার ০-এর বেশি হতে হবে, আর সব খরচ ০ হলে হিসাব হয় না। খালি ঘর ০ ধরা হয় না।',
              en: 'Could not calculate — check the tuition, living cost, exchange rate and one-off costs. The exchange rate must be above 0, and all-zero costs cannot be estimated. A blank field is not read as 0.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'এক বছরের মোট খরচ', en: 'Total cost for one year' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.result.yearlyTotalBdt)}
              <span style={{ fontSize: 16, fontWeight: 400 }}>
                {' '}({fmtForeign(outcome.result.yearlyTotalForeign, outcome.result.symbol)})
              </span>
            </p>
            <Tiles items={[
              { label: t({ bn: 'মাসে থাকার খরচ (৳)', en: 'Monthly living cost (৳)' }), value: fmtBdt(outcome.result.monthlyLivingBdt) },
              { label: t({ bn: 'বছরে থাকার খরচ', en: 'Living cost per year' }), value: fmtForeign(outcome.result.yearlyLivingForeign, outcome.result.symbol) },
              { label: t({ bn: 'একবারের খরচ (৳)', en: 'One-off costs (৳)' }), value: fmtBdt(outcome.result.oneOffTotalBdt) },
              { label: t({ bn: `${num(STUDY_YEARS)} বছরের মোট (৳)`, en: `${STUDY_YEARS}-year total (৳)` }), value: fmtBdt(outcome.result.fourYearTotalBdt) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: (${num(tuition)} + ${num(semesterFee)} + ${num(living)} × ১২) × ${num(exchangeRate)} = ${fmtBdt(outcome.result.yearlyTotalBdt)}। ${num(STUDY_YEARS)} বছরের মোট = একবারের খরচ + ৪ × বছরের মোট = ${fmtBdt(outcome.result.fourYearTotalBdt)}। বিনিময় হার আপনি বসিয়েছেন — আনুমানিক ডিসেম্বর ২০২৬-এর মান, "লাইভ" নয়।`,
                en: `Maths: (${tuition} + ${semesterFee} + ${living} × 12) × ${exchangeRate} = ${fmtBdt(outcome.result.yearlyTotalBdt)}. ${STUDY_YEARS}-year total = one-off costs + 4 × yearly total = ${fmtBdt(outcome.result.fourYearTotalBdt)}. You entered the exchange rate yourself — an approximate Dec 2026 value, not "live".`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Studying in ${countryName}: ${fmtForeign(outcome.result.yearlyTotalForeign, outcome.result.symbol)} (${fmtBdt(outcome.result.yearlyTotalBdt)}) per year; monthly living ${fmtBdt(outcome.result.monthlyLivingBdt)}; ${STUDY_YEARS}-year total ${fmtBdt(outcome.result.fourYearTotalBdt)}.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'আনুমানিক হিসাব — আসল খরচ বিশ্ববিদ্যালয়, শহর ও জীবনযাপনভেদে ভিন্ন হয়; আবেদনের আগে বিশ্ববিদ্যালয়ের সঙ্গে মিলিয়ে নিন।',
            en: 'Estimate — actual costs vary by university, city and lifestyle; confirm with the university before applying.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
