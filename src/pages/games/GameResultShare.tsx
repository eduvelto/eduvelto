// Shared result sharing for brain games: Copy Result + Share on X.
// The text passed in is built from the player's real result only.

import { useState } from 'react';

export function GameResultShare({ text, lang }: { text: string; lang: 'bn' | 'en' }) {
  const bn = lang === 'bn';
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <pre
        aria-label={bn ? 'আপনার ফলাফল' : 'Your result'}
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          textAlign: 'center',
          fontFamily: 'inherit',
          fontSize: 15,
          lineHeight: 1.7,
          margin: '0 0 12px',
          color: 'var(--heading)',
        }}
      >
        {text}
      </pre>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <button type="button" onClick={copy} className="ev-btn ev-btn-gold">
          {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল কপি করুন' : 'Copy result'}
        </button>
        <a
          className="ev-btn ev-btn-outline"
          style={{ textDecoration: 'none' }}
          href={`https://x.com/intent/post?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {bn ? 'X-এ শেয়ার করুন' : 'Share on X'}
        </a>
      </div>
      {failed ? (
        <p role="alert" style={{ textAlign: 'center', margin: '8px 0 0', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {bn ? 'কপি করা যায়নি — উপরের লেখাটি নিজে কপি করুন।' : 'Could not copy — please copy the text above yourself.'}
        </p>
      ) : null}
    </div>
  );
}
