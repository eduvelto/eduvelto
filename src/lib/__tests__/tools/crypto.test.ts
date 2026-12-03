// Crypto converter — unit tests for the pure math + response parsing.
// Conversion math uses FIXED rates; the live fetch is verified by the
// live probe, not by unit tests.
import { describe, it, expect } from 'vitest';
import {
  CRYPTO_COINS,
  parseCoinGeckoResponse,
  priceFor,
  convertCrypto,
} from '../../tools/crypto';

describe('CRYPTO_COINS', () => {
  it('lists the 7 supported coins', () => {
    expect(CRYPTO_COINS.map((c) => c.symbol)).toEqual([
      'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'DOGE', 'USDT',
    ]);
  });
});

describe('parseCoinGeckoResponse', () => {
  it('accepts a well-formed response', () => {
    const parsed = parseCoinGeckoResponse({
      bitcoin: { usd: 59155, bdt: 7390257 },
      ethereum: { usd: 1656.32, bdt: 206925 },
    });
    expect(parsed).toEqual({
      bitcoin: { usd: 59155, bdt: 7390257 },
      ethereum: { usd: 1656.32, bdt: 206925 },
    });
  });

  it('drops bad coin entries but keeps the good ones', () => {
    const parsed = parseCoinGeckoResponse({
      bitcoin: { usd: 59155, bdt: 7390257 },
      ethereum: { usd: 'not-a-number', bdt: 206925 },
      dogecoin: { usd: -1, bdt: 7.22 },
    });
    expect(parsed).toEqual({ bitcoin: { usd: 59155, bdt: 7390257 } });
  });

  it('returns null for garbage', () => {
    expect(parseCoinGeckoResponse(null)).toBeNull();
    expect(parseCoinGeckoResponse('nope')).toBeNull();
    expect(parseCoinGeckoResponse([])).toBeNull();
    expect(parseCoinGeckoResponse({})).toBeNull();
    expect(parseCoinGeckoResponse({ bitcoin: { usd: 0, bdt: 0 } })).toBeNull();
  });
});

describe('priceFor + convertCrypto (fixed rates)', () => {
  const prices = { bitcoin: { usd: 60000, bdt: 7200000 } };

  it('1 BTC -> USD is 60,000 at a fixed $60,000 rate', () => {
    expect(convertCrypto(1, priceFor(prices, 'bitcoin', 'USD')!, 'coinToFiat')).toBe(60000);
  });

  it('0.5 BTC -> BDT is 3,600,000 at a fixed ৳7,200,000 rate', () => {
    expect(convertCrypto(0.5, priceFor(prices, 'bitcoin', 'BDT')!, 'coinToFiat')).toBe(3600000);
  });

  it('$120,000 -> BTC is 2 at a fixed $60,000 rate', () => {
    expect(convertCrypto(120000, priceFor(prices, 'bitcoin', 'USD')!, 'fiatToCoin')).toBe(2);
  });

  it('returns null for a missing coin price', () => {
    expect(priceFor(prices, 'ethereum', 'USD')).toBeNull();
  });

  it('throws on a bad price instead of inventing a result', () => {
    expect(() => convertCrypto(1, 0, 'coinToFiat')).toThrow(/live price/);
    expect(() => convertCrypto(1, NaN, 'coinToFiat')).toThrow(/live price/);
    expect(() => convertCrypto(-1, 60000, 'coinToFiat')).toThrow(/Amount/);
  });
});
