// Spend $100 Billion — AI Mode code (2 Dec 2026, second link, turn 16).
//
// $100,000,000,000 to spend, Buy/Sell + exact-quantity input, live
// receipt, share the first 3 bought items. NO localStorage — balance
// and quantities live only in memory. The 15 items are in the code's
// own order (NOT sorted by price: the $150M island and $250M movie
// come after the $5B rocket). $ stays the game currency in both
// languages; item names are translated for Bangla.

import { useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  INITIAL_MONEY,
  SPEND_ITEMS,
  formatSpendMoney,
  spendSetExactQty,
  spendShareText,
  spendTotalSpent,
} from '../../lib/spendBillion';

function sbCss(): string {
  return `
.sb-game { box-sizing: border-box; background: #f1f5f9; color: #0f172a; max-width: 850px; margin: 0 auto; padding-bottom: 40px; font-family: 'Segoe UI', system-ui, sans-serif; }
.sb-hero { background: #fff; text-align: center; padding: 24px 16px; margin: 12px; border-radius: 12px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); }
.sb-hero-icon { font-size: 54px; margin-bottom: 8px; }
.sb-hero h1 { font-size: 24px; font-weight: 800; margin: 0; }
.sb-balance { position: sticky; top: 0; z-index: 100; background: linear-gradient(90deg, #16a34a, #15803d); color: #fff; text-align: center; padding: 16px; font-size: 28px; font-weight: 900; box-shadow: 0 4px 12px rgba(0,0,0,0.15); margin: 0 12px 12px; border-radius: 8px; }
.sb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; padding: 0 12px; }
.sb-card { background: #fff; border-radius: 10px; padding: 16px; text-align: center; box-shadow: 0 2px 5px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; }
.sb-emoji { font-size: 48px; margin-bottom: 8px; }
.sb-name { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
.sb-price { font-size: 15px; font-weight: 700; color: #16a34a; margin-bottom: 12px; }
.sb-controls { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }
.sb-sell { background: #ef4444; color: #fff; border: none; padding: 8px; border-radius: 6px; font-weight: 700; cursor: pointer; }
.sb-sell:disabled { background: #e2e8f0; color: #94a3b8; cursor: not-allowed; }
.sb-buy { background: #16a34a; color: #fff; border: none; padding: 8px; border-radius: 6px; font-weight: 700; cursor: pointer; }
.sb-buy:disabled { background: #e2e8f0; color: #94a3b8; cursor: not-allowed; }
.sb-qty { width: 100%; text-align: center; border: 1px solid #cbd5e1; border-radius: 6px; font-weight: 700; font-size: 14px; box-sizing: border-box; }
.sb-receipt { background: #fff; margin: 20px 12px; padding: 24px; border-radius: 12px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.sb-receipt h2 { font-size: 20px; margin: 0 0 14px; }
.sb-row { display: flex; justify-content: space-between; max-width: 400px; margin: 6px auto; font-size: 14px; }
.sb-total { border-top: 2px solid #0f172a; padding-top: 10px; margin-top: 10px; font-weight: 800; font-size: 16px; color: #16a34a; }
.sb-share { background: #2563eb; color: #fff; border: none; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 700; cursor: pointer; margin-top: 16px; }
`;
}

export default function SpendBillionGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [balance, setBalance] = useState(INITIAL_MONEY);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [copied, setCopied] = useState(false);

  const qtyOf = (id: number) => quantities[id] ?? 0;

  const changeQty = (idx: number, delta: number) => {
    const item = SPEND_ITEMS[idx];
    const qty = qtyOf(item.id);
    if (delta > 0 && balance >= item.price) {
      setQuantities((prev) => ({ ...prev, [item.id]: qty + 1 }));
      setBalance((b) => b - item.price);
    } else if (delta < 0 && qty > 0) {
      setQuantities((prev) => ({ ...prev, [item.id]: qty - 1 }));
      setBalance((b) => b + item.price);
    }
  };

  const setExactQty = (idx: number, raw: string) => {
    const item = SPEND_ITEMS[idx];
    const parsed = parseInt(raw, 10);
    const { qty, balance: nextBalance } = spendSetExactQty(
      balance,
      qtyOf(item.id),
      item.price,
      Number.isNaN(parsed) ? 0 : parsed,
    );
    setQuantities((prev) => ({ ...prev, [item.id]: qty }));
    setBalance(nextBalance);
  };

  const bought = SPEND_ITEMS.filter((item) => qtyOf(item.id) > 0);

  const shareReceipt = async () => {
    const spent = spendTotalSpent(balance);
    const names = bought
      .slice(0, 3)
      .map((i) => `${qtyOf(i.id)}x ${bn ? i.nameBn : i.name}`);
    const text = spendShareText(spent, names, bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Spend $100 Billion', text });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        // Clipboard unavailable — nothing to show.
      }
    }
  };

  return (
    <PageShell titleBn="১০০ বিলিয়ন ডলার খরচ করুন — বিলিয়নিয়ার সিমুলেটর" titleEn="Spend $100 Billion — Billionaire Money Simulator" wide maxWidth={880}>
      <style>{sbCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? '১০০ বিলিয়ন ডলার খরচ করুন' : 'Spend $100 Billion' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'আপনাকে ১০০ বিলিয়ন ডলার দেওয়া হলো — আইফোন, সুপারকার, প্রাইভেট জেট, ফুটবল ক্লাব, এমনকি মহাকাশ মিশন কিনুন আর নিচে লাইভ রসিদ দেখুন।'
          : 'You get $100,000,000,000 — buy iPhones, supercars, private jets, football clubs, even a space mission, and watch your live receipt below.'}
      </p>

      <div className="sb-game">
        <div className="sb-hero">
          <div className="sb-hero-icon">🤑</div>
          <h1>{bn ? '১০০,০০০,০০০,০০০ ডলার খরচ করুন' : 'Spend $100,000,000,000'}</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            {bn ? 'Eduvelto বিলিয়নিয়ার শপিং সিমুলেটর' : 'Eduvelto Billionaire Shopping Simulator'}
          </p>
        </div>
        <div className="sb-balance">{formatSpendMoney(balance)}</div>
        <div className="sb-grid">
          {SPEND_ITEMS.map((item, idx) => {
            const qty = qtyOf(item.id);
            const canBuy = balance >= item.price;
            const canSell = qty > 0;
            return (
              <div className="sb-card" key={item.id}>
                <div>
                  <div className="sb-emoji">{item.emoji}</div>
                  <div className="sb-name">{bn ? item.nameBn : item.name}</div>
                  <div className="sb-price">{formatSpendMoney(item.price)}</div>
                </div>
                <div className="sb-controls">
                  <button
                    type="button"
                    className="sb-sell"
                    disabled={!canSell}
                    onClick={() => changeQty(idx, -1)}
                  >
                    {bn ? 'বিক্রি' : 'Sell'}
                  </button>
                  <input
                    type="number"
                    className="sb-qty"
                    value={qty}
                    min={0}
                    onChange={(e) => setExactQty(idx, e.target.value)}
                    aria-label={bn ? `${item.nameBn} সংখ্যা` : `${item.name} quantity`}
                  />
                  <button
                    type="button"
                    className="sb-buy"
                    disabled={!canBuy}
                    onClick={() => changeQty(idx, 1)}
                  >
                    {bn ? 'কিনুন' : 'Buy'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {bought.length > 0 && (
          <div className="sb-receipt">
            <h2>🧾 {bn ? 'আপনার অফিসিয়াল রসিদ' : 'Your Official Receipt'}</h2>
            {bought.map((i) => (
              <div className="sb-row" key={i.id}>
                <span>
                  {i.emoji} {bn ? i.nameBn : i.name} x{qtyOf(i.id)}
                </span>
                <b>{formatSpendMoney(qtyOf(i.id) * i.price)}</b>
              </div>
            ))}
            <div className="sb-row sb-total">
              <span>{bn ? 'মোট খরচ' : 'TOTAL SPENT'}</span>
              <span>{formatSpendMoney(spendTotalSpent(balance))}</span>
            </div>
            <button type="button" className="sb-share" onClick={shareReceipt}>
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? '📤 আমার রসিদ শেয়ার করুন' : '📤 Share My Receipt'}
            </button>
          </div>
        )}
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'এটি শুধুই একটি মজার সিমুলেটর — কোনো আসল টাকা খরচ হয় না, কিছুই সংরক্ষিত হয় না।'
          : 'This is just a fun simulator — no real money is spent, and nothing is saved.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="spend-billionaire-money" />
    </PageShell>
  );
}
