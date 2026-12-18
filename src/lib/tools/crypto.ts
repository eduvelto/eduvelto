// Eduvelto — crypto converter logic (3 Dec 2026, missing world-top
// tools batch 1).
//
// LIVE prices come from the free CoinGecko API (no key) — the owner
// EXPLICITLY ordered live crypto prices for this tool. That is the
// one exception to the currency converter's binding FOREVER-AUTO
// rule (user-entered rates only); the currency converter itself is
// NOT changed by this file. The fetch lives in the component; this
// module holds only the pure, unit-testable pieces: the coin list,
// response parsing (never trust the shape — validate it) and the
// conversion math.

export interface CoinInfo {
  id: string;
  symbol: string;
  name: string;
}

export const CRYPTO_COINS: CoinInfo[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
  { id: 'tether', symbol: 'USDT', name: 'Tether' },
];

export type FiatCurrency = 'USD' | 'BDT';

export type CryptoPrices = Record<string, { usd: number; bdt: number }>;

export const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple,dogecoin,tether&vs_currencies=usd,bdt';

/** Validate a CoinGecko simple/price response. Returns the prices for
 *  the coins that came back with sane numbers, or null when nothing
 *  usable came back (the caller then shows the honest unavailable
 *  state — never a stale or invented price). */
export function parseCoinGeckoResponse(json: unknown): CryptoPrices | null {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) return null;
  const out: CryptoPrices = {};
  for (const coin of CRYPTO_COINS) {
    const entry = (json as Record<string, unknown>)[coin.id];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue;
    const usd = (entry as Record<string, unknown>).usd;
    const bdt = (entry as Record<string, unknown>).bdt;
    if (typeof usd !== 'number' || typeof bdt !== 'number') continue;
    if (!Number.isFinite(usd) || !Number.isFinite(bdt) || usd <= 0 || bdt <= 0) continue;
    out[coin.id] = { usd, bdt };
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Price of one coin in the target fiat currency, or null when the
 *  price for that coin is missing. */
export function priceFor(
  prices: CryptoPrices,
  coinId: string,
  fiat: FiatCurrency,
): number | null {
  // Own-property + shape check: a prototype-chain id such as
  // "constructor" must not yield a function whose .usd is undefined
  // dressed up as a price, and an unknown fiat must not silently
  // fall through to BDT.
  if (fiat !== 'USD' && fiat !== 'BDT') return null;
  if (!Object.prototype.hasOwnProperty.call(prices, coinId)) return null;
  const entry = prices[coinId];
  if (typeof entry !== 'object' || entry === null) return null;
  const price = fiat === 'USD' ? entry.usd : entry.bdt;
  return typeof price === 'number' && Number.isFinite(price) && price > 0 ? price : null;
}

/** Convert an amount. 'coinToFiat': coins -> fiat money.
 *  'fiatToCoin': fiat money -> coins. Throws on a bad price. */
export function convertCrypto(
  amount: number,
  pricePerCoin: number,
  direction: 'coinToFiat' | 'fiatToCoin',
): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Amount must be a number of 0 or more.');
  }
  if (!Number.isFinite(pricePerCoin) || pricePerCoin <= 0) {
    throw new Error('No live price is available for this coin right now.');
  }
  if (direction !== 'coinToFiat' && direction !== 'fiatToCoin') {
    throw new Error('Unknown conversion direction.');
  }
  const result = direction === 'coinToFiat' ? amount * pricePerCoin : amount / pricePerCoin;
  // A huge amount must not headline as Infinity.
  if (!Number.isFinite(result)) {
    throw new Error('That amount is too large to convert.');
  }
  return result;
}
