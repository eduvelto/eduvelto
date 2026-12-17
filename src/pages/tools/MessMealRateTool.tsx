// Eduvelto — Mess Meal Rate Calculator UI
// (slug: mess-meal-rate-calculator).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 /
// Breadcrumb). Pure calculation lives in src/lib/tools/messMeal.ts.
// The month's bazar cost, shared fixed cost and each member's
// meals + deposit give the meal rate and who gets money back or
// still owes. Shares are paisa-exact (they sum to the real totals).

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateMessMeal } from '../../lib/tools/messMeal';
import {
  inputStyle,
  labelStyle,
  gridStyle,
  cardStyle,
  resultStyle,
  headlineStyle,
  headlineLabelStyle,
  tileGridStyle,
  tileStyle,
  tileLabelStyle,
  tileValueStyle,
  formulaStyle,
  errorStyle,
  buttonRowStyle,
  parseAmount,
  useCopy,
  HealthHero,
  CopyButton,
} from './healthShared';

interface MemberRow {
  name: string;
  meals: string;
  deposit: string;
}

const DEFAULT_MEMBERS: MemberRow[] = [
  { name: '', meals: '60', deposit: '4000' },
  { name: '', meals: '50', deposit: '4000' },
  { name: '', meals: '40', deposit: '4000' },
];

const rowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
  gap: 10,
  marginTop: 10,
  alignItems: 'end',
};

export function MessMealRateTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const [bazar, setBazar] = useState('18000');
  const [shared, setShared] = useState('3000');
  const [members, setMembers] = useState<MemberRow[]>(DEFAULT_MEMBERS);
  const { copied, copyText } = useCopy();

  const num = (n: number, digits = 0): string =>
    n.toLocaleString(bn ? 'bn-BD' : 'en-GB', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  // Paisa shown when present, so member figures add up exactly.
  const taka = (n: number): string => `৳${num(n, Number.isInteger(n) ? 0 : 2)}`;

  const result = useMemo(() => {
    const bazarCost = parseAmount(bazar);
    const sharedCost = parseAmount(shared);
    if (bazarCost === null || sharedCost === null) return null;
    try {
      return calculateMessMeal({
        bazarCost,
        sharedCost,
        members: members.map((m, i) => ({
          name: m.name.trim() || `${bn ? 'সদস্য' : 'Member'} ${i + 1}`,
          meals: parseAmount(m.meals) ?? -1,
          deposit: parseAmount(m.deposit) ?? -1,
        })),
      });
    } catch {
      return null;
    }
  }, [bazar, shared, members, bn]);

  function setMember(index: number, patch: Partial<MemberRow>): void {
    setMembers((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  const summary = result
    ? [
        t({
          bn: `মেসের মিল রেট: ৳${num(result.mealRate, 2)} (মোট ${num(result.totalMeals)} মিল)`,
          en: `Mess meal rate: ৳${num(result.mealRate, 2)} (${num(result.totalMeals)} meals in total)`,
        }),
        ...result.members.map((m) =>
          t({
            bn: `${m.name}: ${num(m.meals)} মিল, খরচ ${taka(m.totalCost)}, জমা ${taka(m.deposit)} — ${m.balance >= 0 ? `ফেরত পাবেন ${taka(m.balance)}` : `আরও দিতে হবে ${taka(-m.balance)}`}`,
            en: `${m.name}: ${num(m.meals)} meals, cost ${taka(m.totalCost)}, deposit ${taka(m.deposit)} — ${m.balance >= 0 ? `gets back ${taka(m.balance)}` : `still owes ${taka(-m.balance)}`}`,
          }),
        ),
      ].join('\n')
    : '';

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="mess-meal-title">
      <HealthHero
        id="mess-meal-title"
        titleBn="মেস মিল রেট ক্যালকুলেটর"
        titleEn="Mess Meal Rate Calculator"
        descBn="মাসের মোট বাজার খরচ, বুয়া-গ্যাসের মতো যৌথ খরচ আর প্রত্যেক সদস্যের মিল ও জমা বসালেই মিল রেট বের হবে — কে ফেরত পাবেন, কাকে আরও দিতে হবে, সব একসঙ্গে।"
        descEn="Enter the month's bazar cost, shared costs like the cook and gas, and each member's meals and deposit — get the meal rate and who gets money back or still owes."

      />
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="mess-bazar">
            {t({ bn: 'মোট বাজার খরচ (টাকা)', en: 'Total bazar cost (taka)' })}
          </label>
          <input id="mess-bazar" style={inputStyle} type="text" inputMode="decimal" value={bazar}
            onChange={(e) => setBazar(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="mess-shared">
            {t({ bn: 'যৌথ খরচ — বুয়া, গ্যাস, পানি (টাকা)', en: 'Shared cost — cook, gas, water (taka)' })}
          </label>
          <input id="mess-shared" style={inputStyle} type="text" inputMode="decimal" value={shared}
            onChange={(e) => setShared(e.target.value)} />
        </div>
      </div>

      {members.map((member, i) => (
        <div key={i} style={rowStyle}>
          <div>
            <label style={labelStyle} htmlFor={`mess-name-${i}`}>
              {t({ bn: `সদস্য ${num(i + 1)}-এর নাম`, en: `Member ${i + 1} name` })}
            </label>
            <input id={`mess-name-${i}`} style={inputStyle} type="text" value={member.name}
              placeholder={t({ bn: 'নাম (ঐচ্ছিক)', en: 'Name (optional)' })}
              onChange={(e) => setMember(i, { name: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle} htmlFor={`mess-meals-${i}`}>
              {t({ bn: 'মিল সংখ্যা', en: 'Meals eaten' })}
            </label>
            <input id={`mess-meals-${i}`} style={inputStyle} type="text" inputMode="decimal"
              value={member.meals} onChange={(e) => setMember(i, { meals: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle} htmlFor={`mess-deposit-${i}`}>
              {t({ bn: 'জমা (টাকা)', en: 'Deposit paid (taka)' })}
            </label>
            <input id={`mess-deposit-${i}`} style={inputStyle} type="text" inputMode="decimal"
              value={member.deposit} onChange={(e) => setMember(i, { deposit: e.target.value })} />
          </div>
          {members.length > 1 && (
            <button type="button" className="ev-btn-outline"
              onClick={() => setMembers((rows) => rows.filter((_, j) => j !== i))}>
              {t({ bn: 'বাদ দিন', en: 'Remove' })}
            </button>
          )}
        </div>
      ))}
      <div style={buttonRowStyle}>
        <button type="button" className="ev-btn-outline"
          onClick={() => setMembers((rows) => [...rows, { name: '', meals: '', deposit: '' }])}>
          {t({ bn: '+ সদস্য যোগ করুন', en: '+ Add member' })}
        </button>
        <button type="button" className="ev-btn-outline"
          onClick={() => { setBazar('18000'); setShared('3000'); setMembers(DEFAULT_MEMBERS); }}>
          {t({ bn: 'আবার শুরু করুন', en: 'Reset' })}
        </button>
      </div>

      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'মিল রেট', en: 'Meal rate' })}</p>
          <p style={headlineStyle}>৳{num(result.mealRate, 2)}</p>
          <p style={headlineLabelStyle}>
            {t({
              bn: `মোট ${num(result.totalMeals)} মিল • যৌথ খরচ জনপ্রতি প্রায় ${taka(result.sharedSharePerMember)} • মোট জমা ${taka(result.totalDeposit)}`,
              en: `${num(result.totalMeals)} meals in total • shared cost about ${taka(result.sharedSharePerMember)} per member • deposits ${taka(result.totalDeposit)} in total`,
            })}
          </p>
          <div style={tileGridStyle}>
            {result.members.map((m, i) => (
              <div key={i} style={tileStyle}>
                <p style={tileLabelStyle}>
                  {m.name} • {num(m.meals)} {t({ bn: 'মিল', en: 'meals' })}
                </p>
                <p style={tileValueStyle}>
                  {m.balance >= 0
                    ? t({ bn: `ফেরত ${taka(m.balance)}`, en: `Gets back ${taka(m.balance)}` })
                    : t({ bn: `দিতে হবে ${taka(-m.balance)}`, en: `Owes ${taka(-m.balance)}` })}
                </p>
                <p style={tileLabelStyle}>
                  {t({
                    bn: `মিলের খরচ ${taka(m.mealCost)} + যৌথ ${taka(m.sharedShare)} = ${taka(m.totalCost)} • জমা ${taka(m.deposit)}`,
                    en: `Meals ${taka(m.mealCost)} + shared ${taka(m.sharedShare)} = ${taka(m.totalCost)} • deposit ${taka(m.deposit)}`,
                  })}
                </p>
              </div>
            ))}
          </div>
          <div style={buttonRowStyle}>
            <CopyButton copied={copied === 'mess-meal'}
              onCopy={() => void copyText(summary, 'mess-meal')}
              labelBn="হিসাব কপি করুন" labelEn="Copy the account" />
          </div>
          <p style={formulaStyle}>
            {t({
              bn: `হিসাব: মিল রেট = ${taka(parseAmount(bazar) ?? 0)} ÷ ${num(result.totalMeals)} মিল = ৳${num(result.mealRate, 2)}। প্রত্যেকের খরচ = নিজের মিল × মিল রেট + যৌথ খরচের সমান ভাগ; পয়সা পর্যন্ত হিসাব মিলিয়ে দেওয়া হয়, তাই সবার খরচ যোগ করলে মোট খরচই পাবেন। জমা থেকে খরচ বাদ দিলেই ফেরত বা বাকি বের হয়। বাংলা সংখ্যায়ও লেখা যায়।`,
              en: `How it works: meal rate = ${taka(parseAmount(bazar) ?? 0)} ÷ ${num(result.totalMeals)} meals = ৳${num(result.mealRate, 2)}. Each member pays meals × rate plus an equal share of the shared cost, allocated to the paisa so the member costs sum exactly to the real total, settled against their deposit. Bangla digits are accepted.`,
            })}
          </p>
        </div>
      ) : (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'বাজার খরচ আর প্রত্যেকের মিল ও জমা ঠিকমতো বসান — কোনো ঘর ফাঁকা রাখা যাবে না, মোট মিল শূন্যের বেশি হতে হবে। বাংলা সংখ্যায়ও লেখা যায়।',
            en: 'Enter the bazar cost and each member’s meals and deposit — no field can be blank and total meals must be above zero. Bangla digits are accepted.',
          })}
        </p>
      )}
    </section>
  );
}
