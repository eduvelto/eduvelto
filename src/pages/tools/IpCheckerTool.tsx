// Eduvelto — IP Checker tool UI (3 Dec 2026, missing world-top
// tools batch 1).
//
// "What is my IP?": the visitor's public IP + approximate location
// (city/country) via a free IP API, fetched from the browser. Primary
// source: ipwho.is (IP + location in one call, no key). If that call
// fails, ipify is tried for the IP alone — IP and location fail
// INDEPENDENTLY, so a working IP still shows with "location
// unavailable". ipapi.co was NOT used: it rate-limited from this
// sandbox on the first probe, so it is too fragile for a public tool.
// No data is stored anywhere.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Tiles, ToolSection, noteStyle, resultStyle, errorStyle } from './eduToolUi';
import { IPWHO_URL, IPIFY_URL, parseIpWhoResponse, parseIpifyResponse, type IpLocation } from '../../lib/tools/ipChecker';

type Status = 'loading' | 'done' | 'error';

export function IpCheckerTool() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>('loading');
  const [info, setInfo] = useState<IpLocation | null>(null);
  const [ipOnly, setIpOnly] = useState<string | null>(null);
  const [source, setSource] = useState('');
  const [locationFailed, setLocationFailed] = useState(false);
  const mountedRef = useRef(true);

  const check = useCallback(async () => {
    setStatus('loading');
    setInfo(null);
    setIpOnly(null);
    setLocationFailed(false);
    setSource('');
    try {
      const res = await fetch(IPWHO_URL);
      if (!res.ok) throw new Error(`ipwho.is HTTP ${res.status}`);
      const parsed = parseIpWhoResponse(await res.json());
      if (!parsed) throw new Error('ipwho.is returned no usable lookup');
      if (!mountedRef.current) return;
      setInfo(parsed);
      setSource('ipwho.is');
      setStatus('done');
      return;
    } catch {
      // Fall through to the IP-only fallback below.
    }
    try {
      const res = await fetch(IPIFY_URL);
      if (!res.ok) throw new Error(`ipify HTTP ${res.status}`);
      const ip = parseIpifyResponse(await res.json());
      if (!ip) throw new Error('ipify returned no IP');
      if (!mountedRef.current) return;
      setIpOnly(ip);
      setSource('ipify.org');
      setLocationFailed(true);
      setStatus('done');
    } catch {
      if (!mountedRef.current) return;
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void check();
    return () => {
      mountedRef.current = false;
    };
  }, [check]);

  const locationText = info
    ? [info.city, info.region, info.country].filter(Boolean).join(', ')
    : '';

  return (
    <ToolSection id="ip-checker-title" titleBn="আইপি চেকার" titleEn="IP Checker"
      descBn="আপনার পাবলিক আইপি ঠিকানা ও আনুমানিক অবস্থান (শহর ও দেশ) দেখুন। কিছুই সংরক্ষণ করা হয় না।"
      descEn="See your public IP address and approximate location (city and country). Nothing is stored.">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          onClick={() => void check()} disabled={status === 'loading'}>
          {status === 'loading'
            ? t({ bn: 'দেখা হচ্ছে…', en: 'Checking…' })
            : t({ bn: '↻ আবার দেখুন', en: '↻ Check again' })}
        </button>
      </div>
      {status === 'loading' ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0 }}>{t({ bn: 'আপনার আইপি দেখা হচ্ছে…', en: 'Checking your IP…' })}</p>
        </div>
      ) : null}
      {status === 'error' ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'আইপি ঠিকানা এখন দেখা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে “আবার দেখুন” চাপুন।',
            en: 'Your IP address cannot be shown right now. Check your internet connection and press “Check again”.',
          })}
        </p>
      ) : null}
      {status === 'done' && (info || ipOnly) ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 14 }}>{t({ bn: 'আপনার পাবলিক আইপি', en: 'Your public IP' })}</p>
          <p style={{ margin: '0 0 10px', fontSize: 28, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
            {info?.ip ?? ipOnly}
          </p>
          <Tiles items={[
            {
              label: t({ bn: 'আনুমানিক অবস্থান', en: 'Approximate location' }),
              value: locationText || t({ bn: 'অবস্থান জানা যায়নি', en: 'Location unavailable' }),
            },
            {
              label: t({ bn: 'দেশ', en: 'Country' }),
              value: info?.country || t({ bn: 'অবস্থান জানা যায়নি', en: 'Location unavailable' }),
            },
          ]} />
          {locationFailed ? (
            <p style={noteStyle}>
              {t({
                bn: 'অবস্থানের তথ্য এবার পাওয়া যায়নি, তাই শুধু আইপি দেখানো হচ্ছে।',
                en: 'Location information could not be fetched this time, so only the IP is shown.',
              })}
            </p>
          ) : null}
          <p style={noteStyle}>
            {t({
              bn: `উৎস: ${source}। অবস্থান আইপি থেকে অনুমান করা — এটি আপনার ঠিক ঠিকানা নয়, শুধু কাছাকাছি শহর/দেশ।`,
              en: `Source: ${source}. The location is estimated from your IP — it is not your exact address, only the nearby city/country.`,
            })}
          </p>
        </div>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'আইপি ঠিকানা আপনার ইন্টারনেট সংযোগদাতা দেয়; ভিপিএন বা প্রক্সি ব্যবহার করলে সেই সেবার আইপি দেখাবে। এই পাতায় আপনার আইপি কোথাও সংরক্ষণ করা হয় না।',
          en: 'Your IP address comes from your internet provider; if you use a VPN or proxy, that service’s IP will show. Your IP is not stored anywhere on this page.',
        })}
      </p>
    </ToolSection>
  );
}
