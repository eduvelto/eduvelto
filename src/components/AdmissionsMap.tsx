// Eduvelto — Admissions map (2 Dec 2026).
//
// Interactive SVG map of Bangladesh with a marker per institution
// the admissions hub covers. Fully static: the country polygon and
// the markers come from src/lib/admissionsMap.ts — no map tiles, no
// new dependency, no runtime fetch, no Firestore.
//
// Dhaka has five markers within ~1 km of each other (DU, BUET,
// Dhaka Medical College, Dhaka Nursing College, GST anchor). Their
// stored coordinates are the true verified ones; spreadProjectedPoints
// below nudges overlapping markers apart at RENDER time only, so
// each stays tappable on a phone. The cards show the city, never a
// faked coordinate (see the data file's note).

import { useMemo, useState } from 'react';
import { LinkButton } from './ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  ADMISSIONS_MAP_MARKERS,
  BANGLADESH_BOUNDARY,
  MAP_VIEWBOX,
  projectToMap,
  type AdmissionsMapMarker,
} from '../lib/admissionsMap';

interface Plotted {
  marker: AdmissionsMapMarker;
  x: number;
  y: number;
}

/** Minimum on-screen gap (viewBox units) between two markers. */
const MIN_GAP = 24;
/** Radius of the spread circle for a cluster of overlapping markers. */
const SPREAD_RADIUS = 17;

/**
 * Spread overlapping projected points radially around their centroid
 * so each marker stays tappable. Deterministic (cluster members are
 * ordered by id) and pure — the stored lat/lng are never changed.
 */
export function spreadProjectedPoints(points: Plotted[]): Map<string, { x: number; y: number }> {
  const out = new Map<string, { x: number; y: number }>();
  const placed = new Set<string>();
  const sorted = [...points].sort((a, b) => a.marker.id.localeCompare(b.marker.id));
  for (const p of sorted) {
    if (placed.has(p.marker.id)) continue;
    const cluster: Plotted[] = [p];
    placed.add(p.marker.id);
    for (const q of sorted) {
      if (placed.has(q.marker.id)) continue;
      if (Math.hypot(q.x - p.x, q.y - p.y) < MIN_GAP) {
        cluster.push(q);
        placed.add(q.marker.id);
      }
    }
    if (cluster.length === 1) {
      out.set(p.marker.id, { x: p.x, y: p.y });
      continue;
    }
    const cx = cluster.reduce((s, c) => s + c.x, 0) / cluster.length;
    const cy = cluster.reduce((s, c) => s + c.y, 0) / cluster.length;
    cluster.forEach((c, i) => {
      const angle = (2 * Math.PI * i) / cluster.length - Math.PI / 2;
      out.set(c.marker.id, {
        x: cx + SPREAD_RADIUS * Math.cos(angle),
        y: cy + SPREAD_RADIUS * Math.sin(angle),
      });
    });
  }
  return out;
}

/** City labels drawn on the map (only the cities far enough apart). */
const CITY_LABELS: { bn: string; en: string; lat: number; lng: number; dx: number; dy: number }[] = [
  { bn: 'ঢাকা', en: 'Dhaka', lat: 23.81, lng: 90.41, dx: 16, dy: 5 },
  { bn: 'রাজশাহী', en: 'Rajshahi', lat: 24.37, lng: 88.64, dx: -8, dy: -12 },
  { bn: 'চট্টগ্রাম', en: 'Chattogram', lat: 22.47, lng: 91.78, dx: 12, dy: 18 },
  { bn: 'ময়মনসিংহ', en: 'Mymensingh', lat: 24.72, lng: 90.43, dx: 12, dy: -8 },
];

export default function AdmissionsMap() {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState('du');

  const plotted = useMemo<Plotted[]>(
    () =>
      ADMISSIONS_MAP_MARKERS.map((marker) => {
        const { x, y } = projectToMap(marker.lat, marker.lng);
        return { marker, x, y };
      }),
    [],
  );
  const spread = useMemo(() => spreadProjectedPoints(plotted), [plotted]);

  const boundaryPath = useMemo(() => {
    const pts = BANGLADESH_BOUNDARY.map(([lng, lat]) => projectToMap(lat, lng));
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';
  }, []);

  const selected = ADMISSIONS_MAP_MARKERS.find((m) => m.id === selectedId) ?? ADMISSIONS_MAP_MARKERS[0];
  const selectedPos = spread.get(selected.id);

  return (
    <section aria-label={t({ bn: 'মানচিত্রে বিশ্ববিদ্যালয়', en: 'Universities on the map' })}>
      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 28 }}>
        {t({ bn: 'মানচিত্রে বিশ্ববিদ্যালয়', en: 'Universities on the map' })}
      </h2>
      <p style={{ margin: '0 0 12px', lineHeight: 1.8, fontSize: 15, color: 'var(--ink-soft)' }}>
        {t({
          bn: 'কোন বিশ্ববিদ্যালয় কোথায় — চিহ্নে চাপ দিলে তার ভর্তির পাতা খুলবে।',
          en: 'Where each university is — tap a marker to open its admission page.',
        })}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
        <svg
          viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
          role="group"
          aria-label={t({ bn: 'বাংলাদেশের মানচিত্র — ভর্তির প্রতিষ্ঠানগুলোর অবস্থান', en: 'Map of Bangladesh — locations of the admission institutions' })}
          style={{ flex: '0 1 460px', width: '100%', maxWidth: 460, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', border: '1px solid var(--hatch-widget-border)', borderRadius: 12 }}
        >
          <path d={boundaryPath} fill="#dcefe4" stroke="#0a3d2c" strokeWidth={2} strokeLinejoin="round" />
          {CITY_LABELS.map((c) => {
            const { x, y } = projectToMap(c.lat, c.lng);
            return (
              <text
                key={c.en}
                x={x + c.dx}
                y={y + c.dy}
                fontSize={13}
                fontWeight={600}
                fill="#0a3d2c"
                style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3 }}
              >
                {t({ bn: c.bn, en: c.en })}
              </text>
            );
          })}
          {plotted.map(({ marker }) => {
            const pos = spread.get(marker.id);
            if (!pos) return null;
            const isSelected = marker.id === selected.id;
            return (
              <g
                key={marker.id}
                role="button"
                tabIndex={0}
                aria-label={t({ bn: marker.nameBn, en: marker.nameEn })}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(marker.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(marker.id);
                  }
                }}
                className="ev-map-marker" style={{ cursor: 'pointer' }}
              >
                <circle cx={pos.x} cy={pos.y} r={20} fill="transparent" />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isSelected ? 11 : 9}
                  fill={isSelected ? '#0a3d2c' : '#d9a441'}
                  stroke={isSelected ? '#d9a441' : '#0a3d2c'}
                  strokeWidth={2}
                />
                <circle cx={pos.x} cy={pos.y} r={3} fill="#fff" />
              </g>
            );
          })}
        </svg>

        <div
          style={{
            flex: '1 1 260px',
            minWidth: 240,
            background: 'var(--surface, #fff)',
            border: '1px solid var(--hatch-widget-border)',
            borderRadius: 12,
            padding: '16px 18px',
          }}
        >
          <strong style={{ fontSize: 17, color: 'var(--heading)' }}>
            {t({ bn: selected.nameBn, en: selected.nameEn })}
          </strong>
          <p style={{ margin: '6px 0', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
            {t({ bn: selected.cityBn, en: selected.cityEn })} •{' '}
            {t({ bn: selected.divisionBn, en: selected.divisionEn })}
          </p>
          {selected.noteBn && (
            <p style={{ margin: '6px 0 12px', lineHeight: 1.8, fontSize: 14, color: 'var(--ink-soft)' }}>
              {t({ bn: selected.noteBn, en: selected.noteEn ?? selected.noteBn })}
            </p>
          )}
          <LinkButton to={selected.href} variant="accent">
            {selected.href === '/admissions'
              ? t({ bn: 'ভর্তি হাব দেখুন', en: 'See the admissions hub' })
              : t({ bn: 'প্রস্তুতি দেখুন', en: 'See preparation' })}{' '}
            →
          </LinkButton>
          {selectedPos && (
            <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--muted-ivory)', lineHeight: 1.7 }}>
              {t({
                bn: 'অবস্থান যাচাইকৃত — ঢাকার চিহ্নগুলো চাপ দেওয়া যায় মতো সামান্য ছড়িয়ে দেখানো হয়েছে।',
                en: 'Locations verified — Dhaka markers are spread slightly so each stays tappable.',
              })}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
        {ADMISSIONS_MAP_MARKERS.map((marker) => {
          const isSelected = marker.id === selected.id;
          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => setSelectedId(marker.id)}
              aria-pressed={isSelected}
              style={{
                border: '1px solid #0a3d2c',
                borderRadius: 999,
                padding: '8px 14px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                background: isSelected ? '#0a3d2c' : '#fff',
                color: isSelected ? '#fff' : '#0a3d2c',
              }}
            >
              {t({ bn: marker.nameBn, en: marker.nameEn })}
            </button>
          );
        })}
      </div>
    </section>
  );
}
