// Eduvelto — lazy YouTube embed (Day 4, 1 Dec 2026).
//
// Eduvelto's own channel ONLY (@EduveltoBD — verified via oEmbed:
// author "Eduvelto", author_url https://www.youtube.com/@EduveltoBD).
// Lazy-load per the master plan: a lightweight thumbnail first, the
// real player loads only when the visitor presses play. No autoplay
// on page load, privacy-enhanced (youtube-nocookie) domain, no video
// files stored in Firebase/hosting. Shorts are vertical — pass
// vertical to render a 9:16 frame instead of 16:9.

import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export default function YouTubeEmbed({
  videoId,
  titleBn,
  titleEn,
  vertical = false,
}: {
  videoId: string;
  titleBn: string;
  titleEn: string;
  vertical?: boolean;
}) {
  const { lang } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const title = lang === 'bn' ? titleBn : titleEn;
  const thumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  return (
    <figure
      style={{
        margin: '16px auto',
        maxWidth: vertical ? 360 : 720,
        width: '100%',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: vertical ? '9 / 16' : '16 / 9',
          borderRadius: 12,
          overflow: 'hidden',
          background: '#000',
          border: '1px solid var(--hatch-widget-border)',
        }}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={lang === 'bn' ? `ভিডিও চালান: ${title}` : `Play video: ${title}`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              padding: 0,
              border: 0,
              cursor: 'pointer',
              background: `url(${thumb}) center / cover no-repeat #000`,
            }}
          >
            <span
              aria-hidden
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(217, 164, 65, 0.95)',
                color: '#fff',
                fontSize: 26,
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
              }}
            >
              ▶
            </span>
            <span
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '28px 12px 10px',
                background: 'linear-gradient(transparent, rgba(0,0,0,0.75))',
                color: '#fff',
                fontSize: 14,
                fontWeight: 600,
                textAlign: 'left',
                lineHeight: 1.5,
              }}
            >
              {title}
            </span>
          </button>
        )}
      </div>
      <figcaption style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8, lineHeight: 1.6 }}>
        {lang === 'bn'
          ? 'Eduvelto-র ইউটিউব চ্যানেলের ভিডিও — চালাতে চাপ দিন।'
          : 'Video from Eduvelto’s YouTube channel — press to play.'}{' '}
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
          {lang === 'bn' ? 'ইউটিউবে দেখুন' : 'Watch on YouTube'}
        </a>
      </figcaption>
    </figure>
  );
}
