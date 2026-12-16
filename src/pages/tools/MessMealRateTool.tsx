// Eduvelto — Mess Meal Rate Calculator UI
// (slug: mess-meal-rate-calculator).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 /
// Breadcrumb). Pure calculation lives in src/lib/tools/messMeal.ts.
// The month's bazar cost, shared fixed cost and each member's
// meals + deposit give the meal rate and who gets money back or
// still owes. Nothing is stored or sent.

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
  const taka = (n: number): string => `৳${num(Math.round(n))}`;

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
          bn: `মেসের মিল রেট: ${taka(result.mealRate)} (মোট ${num(result.totalMeals)} মিল)`,
          en: `Mess meal rate: ${taka(result.mealRate)} (${num(result.totalMeals)} meals in total)`,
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
        trustBn="মেস ও হোস্টেলের মাসিক হিসাব • ব্রাউজারেই হিসাব"
        trustEn="Monthly mess & hostel account • Calculated in your browser"
      />
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="mess-bazar">
            {t({ bn: 'মোট বাজার খরচ (টাকা)', en: 'Total bazar cost (taka)' })}
          </label>
          <input id="mess-bazar" style={inputStyle} type="number" min={0} value={bazar}
            onChange={(e) => setBazar(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="mess-shared">
            {t({ bn: 'যৌথ খরচ — বুয়া, গ্যাস, পানি (টাকা)', en: 'Shared cost — cook, gas, water (taka)' })}
          </label>
          <input id="mess-shared" style={inputStyle} type="number" min={0} value={shared}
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
            <input id={`mess-meals-${i}`} style={inputStyle} type="number" min={0} step="0.5"
              value={member.meals} onChange={(e) => setMember(i, { meals: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle} htmlFor={`mess-deposit-${i}`}>
              {t({ bn: 'জমা (টাকা)', en: 'Deposit paid (taka)' })}
            </label>
            <input id={`mess-deposit-${i}`} style={inputStyle} type="number" min={0}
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
          <p style={headlineStyle}>{taka(result.mealRate)}</p>
          <p style={headlineLabelStyle}>
            {t({
              bn: `মোট ${num(result.totalMeals)} মিল • যৌথ খরচ জনপ্রতি ${taka(result.sharedSharePerMember)}`,
              en: `${num(result.totalMeals)} meals in total • shared cost ${taka(result.sharedSharePerMember)} per member`,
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
                    bn: `খরচ ${taka(m.totalCost)} • জমা ${taka(m.deposit)}`,
                    en: `Cost ${taka(m.totalCost)} • deposit ${taka(m.deposit)}`,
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
              bn: 'হিসাব: মিল রেট = মোট বাজার খরচ ÷ মোট মিল। প্রত্যেকের খরচ = নিজের মিল × মিল রেট + যৌথ খরচের সমান ভাগ। জমা থেকে খরচ বাদ দিলেই ফেরত বা বাকি বের হয়।',
              en: 'How it works: meal rate = total bazar cost ÷ total meals. Each member pays meals × rate plus an equal share of the shared cost, settled against their deposit.',
            })}
          </p>
        </div>
      ) : (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'বাজার খরচ আর প্রত্যেকের মিল ও জমা ঠিকমতো বসান — মোট মিল শূন্যের বেশি হতে হবে।',
            en: 'Enter the bazar cost and each member’s meals and deposit — total meals must be above zero.',
          })}
        </p>
      )}
    </section>
  );
}
