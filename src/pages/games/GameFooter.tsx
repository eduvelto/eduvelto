// Shared footer for the 6 no-code games (2 Dec 2026) — the
// blueprint's 3 buttons (Challenge a Friend / Next Game /
// fullscreen) + the study banner. Share uses the Web Share API
// with a clipboard fallback; fullscreen toggles on the game
// container passed in as `gameRef`. The study banner points at
// the free English course — the blueprint's viral engine is
// share card + percentile + instant restart + study banner.

import { useEffect, useState, type RefObject } from 'react';
import { Link } from '../../components/LangLink';

export interface GameFooterProps {
  lang: 'bn' | 'en';
  shareText: string;
  shareTitle: string;
  shareDisabled?: boolean;
  nextGamePath: string;
  nextGameName: string;
  gameRef: RefObject<HTMLElement | null>;
}

function gfCss(): string {
  return `
.gf-wrap { margin-top: 14px; }
.gf-buttons { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.gf-btn { border: none; padding: 11px 18px; border-radius: 25px; font-size: 14px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
.gf-btn-share { background: #16a34a; color: #fff; }
.gf-btn-next { background: #0284c7; color: #fff; }
.gf-btn-full { background: #334155; color: #fff; }
.gf-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.gf-study { margin-top: 14px; background: linear-gradient(135deg, #fef9c3, #fde68a); border: 1px solid #f59e0b; border-radius: 12px; padding: 12px 16px; text-align: center; font-size: 14px; line-height: 1.6; color: #78350f; }
.gf-study a { color: #0a3d2c; font-weight: 800; }
.gf-note { text-align: center; font-size: 12px; color: #64748b; margin-top: 8px; }
`;
}

export default function GameFooter({
  lang,
  shareText,
  shareTitle,
  shareDisabled = false,
  nextGamePath,
  nextGameName,
  gameRef,
}: GameFooterProps) {
  const bn = lang === 'bn';
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const share = async () => {
    setShareFailed(false);
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        setShareFailed(true);
      }
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (gameRef.current) {
        await gameRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen unavailable (e.g. embedded view) — the game
      // still works; the button just does nothing.
    }
  };

  return (
    <div className="gf-wrap">
      <style>{gfCss()}</style>
      <div className="gf-buttons">
        <button
          type="button"
          className="gf-btn gf-btn-share"
          onClick={share}
          disabled={shareDisabled}
        >
          {copied
            ? bn
              ? '✓ কপি হয়েছে'
              : '✓ Copied'
            : bn
              ? '📤 বন্ধুদের চ্যালেঞ্জ করুন'
              : '📤 Challenge a Friend'}
        </button>
        <Link className="gf-btn gf-btn-next" to={nextGamePath}>
          {bn ? `▶ পরের গেম: ${nextGameName}` : `▶ Next Game: ${nextGameName}`}
        </Link>
        <button type="button" className="gf-btn gf-btn-full" onClick={toggleFullscreen}>
          {isFullscreen
            ? bn
              ? '⛶ ফুলস্ক্রিন বন্ধ করুন'
              : '⛶ Exit Fullscreen'
            : bn
              ? '⛶ ফুলস্ক্রিন'
              : '⛶ Fullscreen'}
        </button>
      </div>
      {shareFailed ? (
        <p className="gf-note">
          {bn ? 'শেয়ার করা যায়নি — আবার চেষ্টা করুন।' : 'Could not share — try again.'}
        </p>
      ) : null}
      <div className="gf-study">
        {bn ? '📚 খেলার ফাঁকে একটু পড়াশোনা? ' : '📚 Study a little between games? '}
        <Link to="/english-course">
          {bn ? 'ইংরেজি শিখুন — ফ্রি কোর্স' : 'Learn English — free course'}
        </Link>
      </div>
    </div>
  );
}
