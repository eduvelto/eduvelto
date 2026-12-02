// Spend $100 Billion — AI Mode code (2 Dec 2026, second link, turn 16).
//
// $100,000,000,000 to spend, Buy/Sell + exact-quantity input, live
// receipt, share the first 3 bought items. NO localStorage —
// balance and quantities live only in memory.
//
// The items are NOT sorted by price in the code: the $150,000,000
// island (id 13) and $250,000,000 movie (id 14) come AFTER the
// $5,000,000,000 rocket (id 12). The order below is the code's own
// order — do not re-sort.

export const INITIAL_MONEY = 100000000000;

export interface SpendItem {
  id: number;
  name: string;
  nameBn: string;
  emoji: string;
  price: number;
}

export const SPEND_ITEMS: readonly SpendItem[] = [
  { id: 0, name: 'Street Burger & Soda', nameBn: 'স্ট্রিট বার্গার ও সোডা', emoji: '🍔', price: 5 },
  { id: 1, name: 'Noise-Cancelling Headphones', nameBn: 'নয়েজ-ক্যানসেলিং হেডফোন', emoji: '🎧', price: 350 },
  { id: 2, name: 'Latest Flagship Smartphone', nameBn: 'সর্বশেষ ফ্ল্যাগশিপ স্মার্টফোন', emoji: '📱', price: 1200 },
  { id: 3, name: 'Gaming PC Setup', nameBn: 'গেমিং পিসি সেটআপ', emoji: '🖥️', price: 4500 },
  { id: 4, name: 'Luxury Swiss Watch', nameBn: 'বিলাসবহুল সুইস ঘড়ি', emoji: '⌚', price: 25000 },
  { id: 5, name: 'Electric Sports Car', nameBn: 'বৈদ্যুতিক স্পোর্টস কার', emoji: '🚗', price: 95000 },
  { id: 6, name: 'Italian Supercar', nameBn: 'ইতালীয় সুপারকার', emoji: '🏎️', price: 350000 },
  { id: 7, name: 'Modern Family Home', nameBn: 'আধুনিক পারিবারিক বাড়ি', emoji: '🏡', price: 850000 },
  { id: 8, name: 'Luxury Yacht', nameBn: 'বিলাসবহুল ইয়ট', emoji: '🛥️', price: 7500000 },
  { id: 9, name: 'Private Jet', nameBn: 'প্রাইভেট জেট', emoji: '🛩️', price: 45000000 },
  { id: 10, name: 'Skyscraper Building', nameBn: 'আকাশচুম্বী ভবন', emoji: '🏙️', price: 450000000 },
  { id: 11, name: 'Pro Football Club', nameBn: 'প্রো ফুটবল ক্লাব', emoji: '⚽', price: 2500000000 },
  { id: 12, name: 'Space Rocket Mission', nameBn: 'মহাকাশ রকেট মিশন', emoji: '🚀', price: 5000000000 },
  { id: 13, name: 'Private Tropical Island', nameBn: 'প্রাইভেট গ্রীষ্মমণ্ডলীয় দ্বীপ', emoji: '🏝️', price: 150000000 },
  { id: 14, name: 'Hollywood Blockbuster Movie', nameBn: 'হলিউড ব্লকবাস্টার সিনেমা', emoji: '🎬', price: 250000000 },
];

export function formatSpendMoney(n: number): string {
  return '$' + n.toLocaleString('en-US');
}

/** Total spent = what the receipt shows: INITIAL_MONEY − balance. */
export function spendTotalSpent(balance: number): number {
  return INITIAL_MONEY - balance;
}

/** Total spent computed from quantities (must agree with the balance form). */
export function spendTotalFromQuantities(quantities: Readonly<Record<number, number>>): number {
  return SPEND_ITEMS.reduce((sum, item) => sum + (quantities[item.id] ?? 0) * item.price, 0);
}

/**
 * Exact-quantity change, as coded: the new quantity is capped at
 * what the balance + the item's current total cost can afford.
 * Returns the new quantity and the new balance.
 */
export function spendSetExactQty(
  balance: number,
  currentQty: number,
  price: number,
  requested: number,
): { qty: number; balance: number } {
  const wanted = Math.max(0, Number.isFinite(requested) ? Math.floor(requested) : 0);
  const currentTotalCost = currentQty * price;
  const availableMoney = balance + currentTotalCost;
  const maxAffordable = Math.floor(availableMoney / price);
  const qty = Math.min(wanted, maxAffordable);
  return { qty, balance: availableMoney - qty * price };
}

export function spendShareText(
  spent: number,
  bought: readonly string[],
  lang: 'bn' | 'en',
): string {
  const spentStr = formatSpendMoney(spent);
  if (lang === 'bn') {
    return `🤑 Eduvelto-তে আমি আমার ১০০ বিলিয়ন ডলারের মধ্যে ${spentStr} খরচ করেছি! কিনেছি: ${bought.join(', ')} আরও অনেক কিছু।\nআপনি কী কিনতেন? বিনামূল্যে চেষ্টা করুন: eduvelto.com/games/spend-billionaire-money`;
  }
  return `🤑 I just spent ${spentStr} of my $100 Billion on Eduvelto! Bought: ${bought.join(', ')} and more.\nWhat would you buy? Try free: https://eduvelto.com/games/spend-billionaire-money`;
}
