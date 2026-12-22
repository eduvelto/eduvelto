// Map Pin (GeoGuessr Lite) — design blueprint (first AI Mode
// thread, turn 8): Leaflet + OpenStreetMap; 50 real places
// (Bangladesh + world, real coordinates), 5 rounds per game,
// Haversine distance scoring. Leaflet is bundled via npm and
// imported dynamically inside useEffect, so the prerender never
// touches it (Leaflet reads `navigator` at import time). The map
// tiles load from the OpenStreetMap tile server at runtime.
// Sounds are Web Audio beeps (no mp3).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  haversineKm,
  loadMapPinBest,
  MAP_PIN_MAX_TOTAL,
  MAP_PIN_ROUNDS,
  mapPinPercentile,
  mapPinShareText,
  pickMapPinPlace,
  saveMapPinBest,
  scoreForDistance,
  type MapPinPlace,
} from '../../lib/mapPin';
import { playClick, playError, playGameOver, playSuccess } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

type LeafletApi = typeof import('leaflet');

function pinCss(): string {
  return `
.mp-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 640px; margin: 0 auto; border-radius: 14px; overflow: hidden; font-family: 'Segoe UI', system-ui, sans-serif; }
.mp-header { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; }
.mp-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.mp-score { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.mp-round { padding: 14px 18px; text-align: center; }
.mp-round-name { font-size: 22px; font-weight: 800; margin-top: 4px; }
.mp-round-hint { font-size: 13px; color: #94a3b8; margin-top: 4px; }
.mp-map { width: 100%; height: 420px; background: #e5e7eb; }
.mp-map .leaflet-container { font-family: inherit; }
.mp-actions { display: flex; gap: 10px; padding: 14px 18px; justify-content: center; background: #1e293b; border-top: 1px solid #334155; flex-wrap: wrap; }
.mp-btn { border: none; padding: 12px 22px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; color: #fff; background: #0284c7; }
.mp-btn-confirm { background: #16a34a; }
.mp-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.mp-result { padding: 14px 18px; text-align: center; font-size: 15px; line-height: 1.7; background: rgba(34,197,94,0.10); border-top: 1px solid #22c55e; }
.mp-over { text-align: center; padding: 20px; background: rgba(2,132,199,0.12); border-top: 1px solid #0284c7; }
.mp-over h2 { margin: 0 0 6px; font-size: 24px; color: #7dd3fc; }
.mp-over p { margin: 4px 0; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
.mp-pin { font-size: 28px; line-height: 1; text-align: center; }
`;
}

interface RoundResult {
  distanceKm: number;
  score: number;
}

export default function MapPinGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const gameRef = useRef<HTMLDivElement | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);
  const leafletRef = useRef<LeafletApi | null>(null);
  const guessMarkerRef = useRef<import('leaflet').Marker | null>(null);
  const trueMarkerRef = useRef<import('leaflet').Marker | null>(null);
  const lineRef = useRef<import('leaflet').Polyline | null>(null);
  const usedRef = useRef<Set<string>>(new Set());

  const [place, setPlace] = useState<MapPinPlace | null>(null);
  const [round, setRound] = useState(1);
  const [total, setTotal] = useState(0);
  const [best, setBest] = useState(0);
  const [hasGuess, setHasGuess] = useState(false);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [over, setOver] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [leafletCss, setLeafletCss] = useState('');

  // Refs mirror the state for the Leaflet click handler, which is
  // registered once and must never go stale.
  const placeRef = useRef(place);
  const resultRef = useRef(result);
  const overRef = useRef(over);
  useEffect(() => {
    placeRef.current = place;
  }, [place]);
  useEffect(() => {
    resultRef.current = result;
  }, [result]);
  useEffect(() => {
    overRef.current = over;
  }, [over]);

  const clearOverlays = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const layer of [guessMarkerRef.current, trueMarkerRef.current, lineRef.current]) {
      if (layer) map.removeLayer(layer);
    }
    guessMarkerRef.current = null;
    trueMarkerRef.current = null;
    lineRef.current = null;
  }, []);

  const startRound = useCallback((nextPlace: MapPinPlace | null) => {
    clearOverlays();
    setPlace(nextPlace);
    setHasGuess(false);
    setResult(null);
  }, [clearOverlays]);

  const startGame = useCallback(() => {
    usedRef.current = new Set();
    setRound(1);
    setTotal(0);
    setOver(false);
    const first = pickMapPinPlace(usedRef.current);
    if (first) usedRef.current.add(first.id);
    startRound(first);
  }, [startRound]);

  useEffect(() => {
    setBest(loadMapPinBest());
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')) as LeafletApi;
      // Leaflet's CSS, inlined so the map renders without a
      // separate stylesheet request (no image assets are used —
      // pins are divIcons, so no marker images are needed).
      const css = (await import('leaflet/dist/leaflet.css?inline')).default as string;
      if (cancelled) return;
      leafletRef.current = L;
      setLeafletCss(css);
      const el = mapElRef.current;
      if (!el || mapRef.current) return;
      const map = L.map(el, { worldCopyJump: true, attributionControl: true }).setView([24, 30], 2);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);
      map.on('click', (e: import('leaflet').LeafletMouseEvent) => {
        const currentPlace = placeRef.current;
        if (!currentPlace || resultRef.current !== null || overRef.current) return;
        if (guessMarkerRef.current) map.removeLayer(guessMarkerRef.current);
        guessMarkerRef.current = L.marker(e.latlng, {
          icon: L.divIcon({
            html: '<div class="mp-pin">📍</div>',
            className: '',
            iconSize: [30, 30],
            iconAnchor: [15, 30],
          }),
        }).addTo(map);
        setHasGuess(true);
        playClick();
      });
      mapRef.current = map;
      setMapReady(true);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // The map is created once; place/result/over are read via refs
    // so the click handler never goes stale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const confirmGuess = () => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const marker = guessMarkerRef.current;
    if (!L || !map || !marker || !place || result !== null) return;
    const guess = marker.getLatLng();
    const distanceKm = haversineKm(place.lat, place.lng, guess.lat, guess.lng);
    const score = scoreForDistance(distanceKm);
    const newTotal = total + score;
    setTotal(newTotal);
    setResult({ distanceKm, score });
    if (distanceKm < 100) playSuccess(5);
    else if (distanceKm < 1000) playSuccess(0);
    else playError();
    // Show the true location + a line from the guess to it.
    trueMarkerRef.current = L.marker([place.lat, place.lng], {
      icon: L.divIcon({
        html: '<div class="mp-pin">🎯</div>',
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      }),
    }).addTo(map);
    lineRef.current = L.polyline(
      [
        [guess.lat, guess.lng],
        [place.lat, place.lng],
      ],
      { color: '#dc2626', weight: 3, dashArray: '6 6' },
    ).addTo(map);
    // Snap instantly (animate: false): Leaflet swallows map clicks
    // while a fitBounds fly-to animation is running, which made the
    // next round's first click flakily miss.
    map.fitBounds(
      L.latLngBounds([guess.lat, guess.lng], [place.lat, place.lng]).pad(0.5),
      { animate: false },
    );
  };

  const nextRound = () => {
    if (round >= MAP_PIN_ROUNDS) {
      setOver(true);
      playGameOver();
      if (total > loadMapPinBest()) {
        saveMapPinBest(total);
        setBest(total);
      }
      return;
    }
    const nextPlace = pickMapPinPlace(usedRef.current);
    if (nextPlace) usedRef.current.add(nextPlace.id);
    setRound((r) => r + 1);
    startRound(nextPlace);
  };

  const percentile = mapPinPercentile(total);

  return (
    <PageShell titleBn="ম্যাপ পিন" titleEn="Map Pin — GeoGuessr Lite | Eduvelto" wide maxWidth={680}>
      <style>{pinCss()}</style>
      {leafletCss ? <style>{leafletCss}</style> : null}
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'ম্যাপ পিন' : 'Map Pin' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'জায়গাটির নাম দেখে মানচিত্রে পিন বসান — আসল জায়গার যত কাছে, তত বেশি পয়েন্ট! বাংলাদেশ আর বিশ্বের ৫০টি বিখ্যাত জায়গা, ৫ রাউন্ড।'
          : 'Read the place name and drop a pin on the map — the closer to the real spot, the more points! 50 famous places in Bangladesh and the world, 5 rounds.'}
      </p>

      <div className="mp-game" ref={gameRef}>
        <div className="mp-header">
          <h1>📍 {bn ? 'ম্যাপ পিন' : 'Map Pin'}</h1>
          <div className="mp-score">
            {bn ? `স্কোর: ${toBnDigits(total)}` : `Score: ${total}`} ·{' '}
            {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
          </div>
        </div>
        <div className="mp-round">
          <div>
            {bn ? `রাউন্ড ${toBnDigits(round)}/${toBnDigits(MAP_PIN_ROUNDS)}` : `Round ${round}/${MAP_PIN_ROUNDS}`}
          </div>
          <div className="mp-round-name">{place ? (bn ? place.nameBn : place.nameEn) : '…'}</div>
          <div className="mp-round-hint">
            {bn ? 'মানচিত্রে ট্যাপ করে পিন বসান, তারপর নিশ্চিত করুন' : 'Tap the map to drop a pin, then confirm it'}
          </div>
        </div>
        <div className="mp-map" ref={mapElRef} />
        {result ? (
          <div className="mp-result">
            {bn
              ? `দূরত্ব: ${toBnDigits(Math.round(result.distanceKm))} কিমি — এই রাউন্ডে ${toBnDigits(result.score)} পয়েন্ট! 🎯 চিহ্নটি আসল জায়গা।`
              : `Distance: ${Math.round(result.distanceKm)} km — ${result.score} points this round! The 🎯 marks the real place.`}
          </div>
        ) : null}
        {!over ? (
          <div className="mp-actions">
            <button
              type="button"
              className="mp-btn mp-btn-confirm"
              onClick={confirmGuess}
              disabled={!hasGuess || result !== null || !mapReady}
            >
              {bn ? '✓ পিন নিশ্চিত করুন' : '✓ Confirm Pin'}
            </button>
            {result ? (
              <button type="button" className="mp-btn" onClick={nextRound}>
                {round >= MAP_PIN_ROUNDS
                  ? bn
                    ? 'ফলাফল দেখুন'
                    : 'See Results'
                  : bn
                    ? 'পরের রাউন্ড →'
                    : 'Next Round →'}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mp-over">
            <h2>{bn ? 'খেলা শেষ!' : 'Game Over!'}</h2>
            <p>
              {bn
                ? `৫ রাউন্ডে আপনার মোট স্কোর ${toBnDigits(total)} / ${toBnDigits(MAP_PIN_MAX_TOTAL)} — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                : `Your total over 5 rounds is ${total} / ${MAP_PIN_MAX_TOTAL} — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
            </p>
            <p>
              {bn ? `সেরা স্কোর: ${toBnDigits(best)}` : `Best score: ${best}`}
            </p>
            <button type="button" className="mp-btn" onClick={startGame}>
              🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={mapPinShareText(total, best, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'ম্যাপ পিন' : 'Map Pin'}
        shareDisabled={total <= 0 && best <= 0}
        nextGamePath="/games/runner"
        nextGameName={bn ? 'রানার' : 'Runner'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'দূরত্ব হিসাব করা হয় Haversine সূত্রে (পৃথিবীর গোলক ধরে)। পিন ঠিক জায়গায় পড়লে ৫,০০০ পয়েন্ট; দূরত্ব বাড়লে স্কোর কমে। মানচিত্রের টাইল OpenStreetMap থেকে লোড হয়।'
          : 'Distance uses the Haversine formula (great-circle). A pin on the spot scores 5,000 points; the score falls as the distance grows. Map tiles load from OpenStreetMap.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="map-pin" />
    </PageShell>
  );
}
