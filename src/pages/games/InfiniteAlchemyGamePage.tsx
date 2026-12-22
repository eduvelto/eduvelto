// Infinite Alchemy — AI Mode code (2 Dec 2026, second link, turn 15).
//
// Tap any 2 discovered elements to combine them; new discoveries
// unshift to the front of the inventory. All 62 recipes exactly as
// listed in src/lib/alchemy.ts. The counter says "/65" and the meta
// says "80+" while only 62 recipes exist — replicated as written,
// not fixed. Element names stay in English in both languages (they
// are game data, like Wordle's English words); only the UI chrome
// is translated. localStorage key 'eduvelto_alchemy_v1'.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  ALCHEMY_START,
  ALCHEMY_TOTAL,
  alchemyShareText,
  combineAlchemy,
  loadAlchemyDiscovered,
  saveAlchemyDiscovered,
} from '../../lib/alchemy';

function alCss(): string {
  return `
.al-game { box-sizing: border-box; background: #f8fafc; color: #0f172a; max-width: 650px; margin: 0 auto; padding-bottom: 70px; font-family: 'Segoe UI', system-ui, sans-serif; }
.al-header { background: #4f46e5; color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 10; border-radius: 12px 12px 0 0; }
.al-header h1 { font-size: 16px; font-weight: 700; margin: 0; }
.al-counter { background: rgba(255,255,255,0.2); padding: 4px 10px; border-radius: 15px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.al-cauldron { background: #eef2ff; border: 2px dashed #818cf8; border-radius: 14px; margin: 12px; padding: 16px; text-align: center; }
.al-slots { display: flex; justify-content: center; align-items: center; gap: 12px; margin: 12px 0; }
.al-slot { width: 130px; height: 54px; background: #fff; border: 2px solid #cbd5e1; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
.al-slot.filled { border-color: #4f46e5; background: #e0e7ff; }
.al-result { min-height: 28px; font-size: 14px; font-weight: 700; margin-top: 6px; }
.al-search { padding: 0 12px; margin-bottom: 10px; }
.al-search input { width: 100%; padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px; box-sizing: border-box; font-family: inherit; }
.al-search input:focus-visible { outline: 3px solid #0a3d2c; outline-offset: 2px; }
.al-slot, .al-chip { font-family: inherit; color: inherit; }
.al-inventory { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 12px; }
.al-chip { background: #fff; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.05); transition: transform 0.1s, border-color 0.1s; }
.al-chip:hover { border-color: #4f46e5; transform: translateY(-2px); }
.al-chip.new-badge { border-color: #f59e0b; background: #fef3c7; }
.al-footer { position: fixed; bottom: 0; left: 0; right: 0; max-width: 650px; margin: 0 auto; background: #fff; padding: 10px 14px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; z-index: 10; }
.al-btn { background: #4f46e5; color: #fff; border: none; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
.al-btn-reset { background: #64748b; }
`;
}

export default function InfiniteAlchemyGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [discovered, setDiscovered] = useState<string[]>(() => [...ALCHEMY_START]);
  const [slot1, setSlot1] = useState<string | null>(null);
  const [slot2, setSlot2] = useState<string | null>(null);
  const [lastNew, setLastNew] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState('');
  const [resultColor, setResultColor] = useState('#16a34a');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDiscovered(loadAlchemyDiscovered());
    setResultMsg(
      bn ? '✨ মৌল মিলিয়ে পৃথিবী আবিষ্কার করুন!' : '✨ Combine elements to discover the world!',
    );
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const combine = (a: string, b: string, current: string[]) => {
    const res = combineAlchemy(a, b);
    if (res) {
      if (!current.includes(res)) {
        const next = [res, ...current];
        setDiscovered(next);
        saveAlchemyDiscovered(next);
        setLastNew(res);
        setResultColor('#16a34a');
        setResultMsg(
          bn ? `🎉 নতুন আবিষ্কার: ${res}!` : `🎉 NEW DISCOVERY: ${res}!`,
        );
      } else {
        setLastNew(null);
        setResultColor('#0284c7');
        setResultMsg(
          bn ? `✨ তৈরি হয়েছে: ${res} (আগেই আবিষ্কৃত)` : `✨ Crafted: ${res} (Already discovered)`,
        );
      }
    } else {
      const n1 = a.replace(/^[^\w]+/, '').trim();
      const n2 = b.replace(/^[^\w]+/, '').trim();
      setResultColor('#dc2626');
      setResultMsg(
        bn
          ? `❌ ${n1} + ${n2} মিলিয়ে কিছুই হলো না। অন্য জোড়া চেষ্টা করুন!`
          : `❌ Nothing happened with ${n1} + ${n2}. Try another combo!`,
      );
    }
    timerRef.current = window.setTimeout(() => {
      setSlot1(null);
      setSlot2(null);
    }, 600);
  };

  const selectItem = (item: string) => {
    if (!slot1) {
      setSlot1(item);
    } else if (!slot2) {
      const s2 = item;
      setSlot2(s2);
      combine(slot1, s2, discovered);
    }
    // Both slots filled (inside the 600ms window): ignore, as coded.
  };

  const clearSlot = (num: 1 | 2) => {
    if (num === 1) setSlot1(null);
    else setSlot2(null);
  };

  const resetProgress = () => {
    if (typeof window !== 'undefined' && !window.confirm(bn ? 'সব আবিষ্কৃত মৌল মুছে ফেলবেন?' : 'Reset all discovered elements?')) return;
    const fresh = [...ALCHEMY_START];
    setDiscovered(fresh);
    saveAlchemyDiscovered(fresh);
    setSlot1(null);
    setSlot2(null);
    setLastNew(null);
    setResultMsg(bn ? '✨ মৌল মিলিয়ে পৃথিবী আবিষ্কার করুন!' : '✨ Combine elements to discover the world!');
    setResultColor('#16a34a');
  };

  const shareAlchemy = async () => {
    const text = alchemyShareText(discovered.length, discovered[0] ?? '', bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Infinite Alchemy - Eduvelto', text });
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

  const filtered = discovered.filter((i) => i.toLowerCase().includes(query.toLowerCase()));

  return (
    <PageShell titleBn="ইনফিনিট অ্যালকেমি — মৌল মিলিয়ে আবিষ্কার" titleEn="Infinite Alchemy — Craft Everything from Scratch" wide maxWidth={680}>
      <style>{alCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'ইনফিনিট অ্যালকেমি' : 'Infinite Alchemy' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'শুরুতে ৪টি মৌল — পানি, আগুন, মাটি, বাতাস। একটার ওপর আরেকটা মিলিয়ে নতুন জিনিস আবিষ্কার করুন — বাষ্প, লাভা, জীবন, মানুষ, ইন্টারনেট, AI, সাম্রাজ্য…'
          : 'Start with 4 elements — Water, Fire, Earth, Wind. Combine them to discover new things — Steam, Lava, Life, Human, Internet, AI, Empire…'}
      </p>

      <div className="al-game">
        <div className="al-header">
          <h1>🧪 {bn ? 'ইনফিনিট অ্যালকেমি' : 'Infinite Alchemy'}</h1>
          <div className="al-counter">
            {bn ? `আবিষ্কৃত: ${discovered.length} / ${ALCHEMY_TOTAL}` : `Discovered: ${discovered.length} / ${ALCHEMY_TOTAL}`}
          </div>
        </div>
        <div className="al-cauldron">
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>
            {bn ? 'নিচের যেকোনো ২টি মৌলে চাপ দিয়ে মেলান!' : 'Tap any 2 elements below to combine them!'}
          </div>
          <div className="al-slots">
            <button type="button" className={`al-slot${slot1 ? ' filled' : ''}`} onClick={() => clearSlot(1)} aria-label={slot1 ? (bn ? `${slot1} সরান` : `Clear ${slot1}`) : (bn ? 'মৌল ১ খালি' : 'Element 1 empty')}>
              {slot1 ?? (bn ? 'মৌল ১' : 'Element 1')}
            </button>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#4f46e5' }}>+</div>
            <button type="button" className={`al-slot${slot2 ? ' filled' : ''}`} onClick={() => clearSlot(2)} aria-label={slot2 ? (bn ? `${slot2} সরান` : `Clear ${slot2}`) : (bn ? 'মৌল ২ খালি' : 'Element 2 empty')}>
              {slot2 ?? (bn ? 'মৌল ২' : 'Element 2')}
            </button>
          </div>
          <div className="al-result" style={{ color: resultColor }}>
            {resultMsg}
          </div>
        </div>
        <div className="al-search">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={bn ? '🔍 আবিষ্কৃত মৌল খুঁজুন...' : '🔍 Search discovered elements...'}
            aria-label={bn ? 'মৌল খুঁজুন' : 'Search elements'}
          />
        </div>
        <div className="al-inventory">
          {filtered.map((item) => (
            <button
              type="button"
              key={item}
              className={`al-chip${item === lastNew ? ' new-badge' : ''}`}
              onClick={() => selectItem(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="al-footer">
          <button type="button" className="al-btn al-btn-reset" onClick={resetProgress}>
            {bn ? 'রিসেট' : 'Reset'}
          </button>
          <button type="button" className="al-btn" onClick={shareAlchemy}>
            {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? '📤 আবিষ্কার শেয়ার করুন' : '📤 Share Discoveries'}
          </button>
        </div>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? ''
          : ''}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="infinite-alchemy" />
    </PageShell>
  );
}
