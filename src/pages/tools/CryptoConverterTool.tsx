// Eduvelto — Crypto Converter tool UI (3 Dec 2026, missing
// world-top tools batch 1).
//
// LIVE crypto prices from the FREE CoinGecko API (no key), fetched
// from the BROWSER on demand (button + on pair change, cached ~60s).
// The owner EXPLICITLY ordered live crypto prices for this tool —
// that is the one exception to the currency converter's binding
// FOREVER-AUTO rule (user-entered rates only). The currency
// converter is NOT changed. On ANY API failure the page shows an
// honest "live price unavailable right now" state — NEVER a stale
// or invented price (a failed fetch clears the prices).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Tiles, ToolSection, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle, errorStyle } from './eduToolUi';
import {
  CRYPTO_COINS,
  COINGECKO_URL,
  parseCoinGeckoResponse,
  priceFor,
  convertCrypto,
  type CryptoPrices,
  type FiatCurrency,
} from '../../lib/tools/crypto';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

type Direction = 'coinToFiat' | 'fiatToCoin';
type Status = 'idle' | 'loading' | 'ok' | 'error';

const CACHE_MS = 60_000;

export function CryptoConverterTool() {
  const { t, lang } = useLanguage();
  const [coin, setCoin] = useState('bitcoin');
  const [fiat, setFiat] = useState<FiatCurrency>('BDT');
  const [amount, setAmount] = useState('1');
  const [direction, setDirection] = useState<Direction>('coinToFiat');
  const [prices, setPrices] = useState<CryptoPrices | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const lastFetchRef = useRef(0);
  const fetchSeqRef = useRef(0);

  const fetchPrices = useCallback(async (force: boolean) => {
    const now = Date.now();
    if (!force && prices && now - lastFetchRef.current < CACHE_MS) return;
    // Only the newest fetch may write state — a slow older response
    // must not overwrite (or clear) a fresher one.
    const seq = ++fetchSeqRef.current;
    setStatus('loading');
    try {
      const res = await fetch(COINGECKO_URL);
      if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
      const parsed = parseCoinGeckoResponse(await res.json());
      if (!parsed) throw new Error('CoinGecko returned no usable prices');
      if (seq !== fetchSeqRef.current) return;
      setPrices(parsed);
      setFetchedAt(new Date());
      lastFetchRef.current = Date.now();
      setStatus('ok');
    } catch {
      if (seq !== fetchSeqRef.current) return;
      // Never show a stale or invented price.
      setPrices(null);
      setFetchedAt(null);
      setStatus('error');
    }
  }, [prices]);

  // Fetch once on mount (button + pair change fetch on demand too).
  useEffect(() => {
    void fetchPrices(true);
    // Only on mount — pair changes call fetchPrices directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onCoinChange(next: string) {
    setCoin(next);
    void fetchPrices(false);
  }

  function onFiatChange(next: FiatCurrency) {
    setFiat(next);
    void fetchPrices(false);
  }

  const coinInfo = CRYPTO_COINS.find((c) => c.id === coin) ?? CRYPTO_COINS[0];
  const price = prices ? priceFor(prices, coin, fiat) : null;
  // Blank is not 0, and Bangla digits are accepted.
  const amountNum = parseLocalizedNumber(amount);
  const validAmount = amountNum !== null && amountNum >= 0;
  let result: number | null = null;
  let resultTooLarge = false;
  if (validAmount && price !== null) {
    try {
      result = convertCrypto(amountNum, price, direction);
    } catch {
      resultTooLarge = true;
    }
  }

  const fiatSymbol = fiat === 'USD' ? '$' : '৳';
  const fiatName = fiat === 'USD' ? 'USD' : 'BDT';
  const fmtFiat = (v: number) => {
    // A tiny nonzero result must not display as a fake ৳0.00.
    if (v !== 0 && Math.abs(v) < 0.01) return `${fiatSymbol}${v.toPrecision(3)}`;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: fiat,
      maximumFractionDigits: 2,
    }).format(v);
  };
  const fmtCoin = (v: number) =>
    v !== 0 && Math.abs(v) < 1e-8
      ? v.toPrecision(4)
      : v.toLocaleString('en-US', { maximumFractionDigits: 8 });

  function swap() {
    setDirection((d) => (d === 'coinToFiat' ? 'fiatToCoin' : 'coinToFiat'));
  }

  const fromLabel = direction === 'coinToFiat' ? coinInfo.symbol : fiatName;

  return (
    <ToolSection id="crypto-converter-title" titleBn="ক্রিপ্টো কনভার্টার" titleEn="Crypto Converter"
      descBn="বিটকয়েনসহ জনপ্রিয় ক্রিপ্টোর লাইভ দাম দেখে ডলার বা টাকায় রূপান্তর করুন। দাম CoinGecko থেকে আনা হয়।"
      descEn="Convert popular crypto including Bitcoin to dollars or taka at the live price. Prices come from CoinGecko.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="cr-coin">{t({ bn: 'ক্রিপ্টো', en: 'Crypto' })}</label>
          <select id="cr-coin" style={inputStyle} value={coin} onChange={(e) => onCoinChange(e.target.value)}>
            {CRYPTO_COINS.map((c) => (
              <option key={c.id} value={c.id}>{c.symbol} — {c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cr-fiat">{t({ bn: 'মুদ্রা', en: 'Currency' })}</label>
          <select id="cr-fiat" style={inputStyle} value={fiat} onChange={(e) => onFiatChange(e.target.value as FiatCurrency)}>
            <option value="USD">USD — US Dollar ($)</option>
            <option value="BDT">BDT — Bangladeshi Taka (৳)</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cr-amount">
            {t({ bn: `পরিমাণ (${fromLabel})`, en: `Amount (${fromLabel})` })}
          </label>
          <input id="cr-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={swap}>
          {t({ bn: '⇄ উল্টান', en: '⇄ Swap' })}
        </button>
        <button
          type="button"
          className="ev-btn ev-btn-outline"
          style={{ minHeight: 44 }}
          onClick={() => void fetchPrices(true)}
          disabled={status === 'loading'}
        >
          {status === 'loading'
            ? t({ bn: 'দাম আনা হচ্ছে…', en: 'Fetching price…' })
            : t({ bn: '↻ লাইভ দাম আবার আনুন', en: '↻ Refresh live price' })}
        </button>
      </div>
      {status === 'error' ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'লাইভ দাম এখন পাওয়া যাচ্ছে না। ইন্টারনেট সংযোগ দেখে “লাইভ দাম আবার আনুন” চাপুন — পুরোনো বা অনুমানের দাম দেখানো হয় না।',
            en: 'Live prices are unavailable right now. Check your internet connection and press “Refresh live price” — no old or guessed price is shown.',
          })}
        </p>
      ) : null}
      {status === 'loading' && !prices ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0 }}>{t({ bn: 'লাইভ দাম আনা হচ্ছে…', en: 'Fetching the live price…' })}</p>
        </div>
      ) : null}
      {status === 'ok' && price !== null && result !== null && validAmount ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            {t({ bn: `${amountNum} ${fromLabel} =`, en: `${amountNum} ${fromLabel} =` })}
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
            {direction === 'coinToFiat' ? fmtFiat(result) : `${fmtCoin(result)} ${coinInfo.symbol}`}
          </p>
          <Tiles items={[
            {
              label: t({ bn: 'লাইভ দাম', en: 'Live price' }),
              value: `1 ${coinInfo.symbol} = ${fiatSymbol}${price.toLocaleString('en-US', { maximumFractionDigits: 6 })}`,
            },
            {
              label: t({ bn: 'উল্টো দাম', en: 'Reverse price' }),
              value: `1 ${fiatName} = ${fmtCoin(1 / price)} ${coinInfo.symbol}`,
            },
          ]} />
          <p style={noteStyle}>
            {t({
              bn: `উৎস: CoinGecko — ${fetchedAt ? fetchedAt.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB') : ''}। দাম প্রতি মুহূর্তে বদলায়, তাই লেনদেনের আগে আবার দেখে নিন।`,
              en: `Source: CoinGecko — ${fetchedAt ? fetchedAt.toLocaleString('en-GB') : ''}. Prices change constantly, so check again before any transaction.`,
            })}
          </p>
        </div>
      ) : null}
      {status === 'ok' && price !== null && !validAmount ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0 }}>{t({ bn: 'সঠিক পরিমাণ বসালেই ফলাফল এখানে দেখাবে।', en: 'Enter a correct amount to see the result here.' })}</p>
        </div>
      ) : null}
      {status === 'ok' && price === null ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'এই মুদ্রার লাইভ দাম এই মুহূর্তে পাওয়া যায়নি — অন্য মুদ্রা বাছুন বা হালনাগাদ চাপুন। অনুমানের দাম দেখানো হয় না।',
            en: 'No live price came back for this coin just now — pick another coin or press refresh. No guessed price is shown.',
          })}
        </p>
      ) : null}
      {resultTooLarge ? (
        <p style={errorStyle} role="alert">
          {t({ bn: 'পরিমাণটি অনেক বড় — ছোট পরিমাণ দিয়ে চেষ্টা করুন।', en: 'That amount is too large — try a smaller amount.' })}
        </p>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'এই টুল শুধু দাম দেখায় ও হিসাব করে — এটি দিয়ে কেনাবেচা করা যায় না, আর এখানে কোনো আর্থিক পরামর্শ দেওয়া হয় না।',
          en: 'This tool only shows prices and calculates — it cannot buy or sell anything, and it gives no financial advice.',
        })}
      </p>
    </ToolSection>
  );
}
