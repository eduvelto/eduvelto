// Eduvelto — Overtime Pay Calculator tool UI (2 Dec 2026).
//
// Bangladesh Labour Act 2006 §108: overtime is paid at TWICE the
// ordinary rate of basic wage. The ordinary hourly rate is commonly
// worked out as monthly basic ÷ 208 (26 working days × 8 hours).
// The multiplier and divisor are user-editable because employers and
// contracts vary. The result is an estimate — the user's employer's
// contract and the Labour Act as it applies to them are final.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { DEFAULT_HOURS_DIVISOR, LABOUR_ACT_OVERTIME_MULTIPLIER, calculateOvertimePay } from '../../lib/tools/overtimePay';

function fmtBdt(value: number, bn: boolean): string {
  const s = `৳${value.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
  return bn ? toBanglaDigits(s) : s;
}

export function OvertimePayCalculatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [monthlyBasic, setMonthlyBasic] = useState('20000');
  const [overtimeHours, setOvertimeHours] = useState('20');
  const [multiplier, setMultiplier] = useState(String(LABOUR_ACT_OVERTIME_MULTIPLIER));
  const [divisor, setDivisor] = useState(String(DEFAULT_HOURS_DIVISOR));

  const outcome = useMemo(() => {
    try {
      // Blank or junk is an error, never a silent 0. Bangla digits OK.
      const req = (raw: string): number => {
        const v = parseLocalizedNumber(raw);
        if (v === null) throw new Error('invalid number');
        return v;
      };
      const result = calculateOvertimePay({
        monthlyBasic: req(monthlyBasic),
        overtimeHours: req(overtimeHours),
        multiplier: req(multiplier),
        divisor: req(divisor),
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [monthlyBasic, overtimeHours, multiplier, divisor]);

  function loadExample() {
    setMonthlyBasic('20000');
    setOvertimeHours('20');
    setMultiplier(String(LABOUR_ACT_OVERTIME_MULTIPLIER));
    setDivisor(String(DEFAULT_HOURS_DIVISOR));
  }

  return (
    <ToolSection id="overtime-pay-calculator-title" titleBn="ওভারটাইম বেতন ক্যালকুলেটর" titleEn="Overtime Pay Calculator"
      descBn="মূল বেতন ও ওভারটাইম ঘণ্টা থেকে ওভারটাইমের টাকা বের করুন — শ্রম আইনের হারসহ।"
      descEn="Work out overtime pay from basic salary and overtime hours — with labour-law rates.">
      <p style={noteStyle}>
        {t({
          bn: 'বাংলাদেশ শ্রম আইন ২০০৬-এর ১০৮ ধারা অনুযায়ী ওভারটাইমের মজুরি মূল বেতনের সাধারণ হারের দ্বিগুণ। সাধারণ ঘণ্টাপ্রতি হার সাধারণত মাসিক মূল বেতন ÷ ২০৮ (২৬ কর্মদিবস × ৮ ঘণ্টা) ধরে বের করা হয়। এটি একটি আনুমানিক হিসাব — আপনার নিয়োগকর্তার চুক্তি ও আপনার ক্ষেত্রে প্রযোজ্য শ্রম আইনই চূড়ান্ত।',
          en: 'Under Bangladesh Labour Act 2006 §108, overtime is paid at twice the ordinary rate of basic wage. The ordinary hourly rate is commonly worked out as monthly basic ÷ 208 (26 working days × 8 hours). This is an estimate — your employer\u2019s contract and the Labour Act as it applies to you are final.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="ot-basic">
            {t({ bn: 'মাসিক মূল বেতন (৳)', en: 'Monthly basic wage (৳)' })}
          </label>
          <input id="ot-basic" style={inputStyle} type="text" inputMode="decimal" value={monthlyBasic}
            onChange={(e) => setMonthlyBasic(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ot-hours">
            {t({ bn: 'ওভারটাইম ঘণ্টা', en: 'Overtime hours' })}
          </label>
          <input id="ot-hours" style={inputStyle} type="text" inputMode="decimal" value={overtimeHours}
            onChange={(e) => setOvertimeHours(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ot-multiplier">
            {t({ bn: `ওভারটাইম গুণক (শ্রম আইন: ${num(LABOUR_ACT_OVERTIME_MULTIPLIER)}×)`, en: `Overtime multiplier (Labour Act: ${LABOUR_ACT_OVERTIME_MULTIPLIER}×)` })}
          </label>
          <input id="ot-multiplier" style={inputStyle} type="text" inputMode="decimal" value={multiplier}
            onChange={(e) => setMultiplier(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ot-divisor">
            {t({ bn: `ভাজক — মাসে ঘণ্টা (সাধারণ: ${num(DEFAULT_HOURS_DIVISOR)})`, en: `Divisor — hours per month (usual: ${DEFAULT_HOURS_DIVISOR})` })}
          </label>
          <input id="ot-divisor" style={inputStyle} type="text" inputMode="decimal" value={divisor}
            onChange={(e) => setDivisor(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setMonthlyBasic(''); setOvertimeHours(''); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — মূল বেতন, ওভারটাইম ঘণ্টা (মাসে সর্বোচ্চ ৭৪৪), গুণক আর ভাজক ঠিক আছে কি না দেখুন। গুণক ও ভাজক ০-এর বেশি হতে হবে। বাংলা সংখ্যায়ও লেখা যায়।',
              en: 'Could not calculate — check the basic wage, overtime hours (at most 744 in a month), multiplier and divisor. The multiplier and divisor must be above 0. Bangla digits are accepted.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আপনার ওভারটাইমের টাকা', en: 'Your overtime pay' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.result.overtimePay, bn)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'সাধারণ ঘণ্টাপ্রতি হার', en: 'Ordinary hourly rate' }), value: fmtBdt(outcome.result.ordinaryHourlyRate, bn) },
              { label: t({ bn: 'ওভারটাইম ঘণ্টাপ্রতি হার', en: 'Overtime hourly rate' }), value: fmtBdt(outcome.result.overtimeHourlyRate, bn) },
              { label: t({ bn: 'ওভারটাইম ঘণ্টা', en: 'Overtime hours' }), value: num(parseLocalizedNumber(overtimeHours) ?? 0) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: (${num(parseLocalizedNumber(monthlyBasic) ?? 0)} ÷ ${num(outcome.result.divisor)}) × ${num(outcome.result.multiplier)} × ${num(parseLocalizedNumber(overtimeHours) ?? 0)} ঘণ্টা = ${fmtBdt(outcome.result.overtimePay, true)}। গুণক ও ভাজক বদলাতে পারেন — নিয়োগকর্তা ও চুক্তিভেদে ভিন্ন হতে পারে।`,
                en: `Maths: (${parseLocalizedNumber(monthlyBasic) ?? 0} ÷ ${outcome.result.divisor}) × ${outcome.result.multiplier} × ${parseLocalizedNumber(overtimeHours) ?? 0} hours = ${fmtBdt(outcome.result.overtimePay, false)}. You can change the multiplier and divisor — they vary by employer and contract.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Overtime pay: ${fmtBdt(outcome.result.overtimePay, false)} (${parseLocalizedNumber(overtimeHours) ?? 0} hours at ${fmtBdt(outcome.result.overtimeHourlyRate, false)}/hour; ordinary rate ${fmtBdt(outcome.result.ordinaryHourlyRate, false)}/hour).`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'আনুমানিক হিসাব — আপনার নিয়োগকর্তার চুক্তি ও আপনার ক্ষেত্রে প্রযোজ্য শ্রম আইনই চূড়ান্ত।',
            en: 'Estimate — your employer\u2019s contract and the Labour Act as it applies to you are final.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
