// Eduvelto — Admissions map data (2 Dec 2026).
//
// Static data only — zero Firestore reads, no collection, no rules
// change (same pattern as the News hub's src/lib/news.ts). The map
// renders as inline SVG from this data; no map tiles, no new
// dependency, nothing fetched at runtime.
//
// Boundary: Bangladesh country polygon from the johan/world.geo.json
// dataset (Natural Earth-derived):
//   https://raw.githubusercontent.com/johan/world.geo.json/master/countries/BGD.geo.json
// Fetched 2 Dec 2026, verified on arrival: single Polygon, 36 points,
// lon 88.08–92.67, lat 20.67–26.45 — Bangladesh's real bounds.
// Coordinates rounded to 4 decimals (~11 m) — plenty for a stylised
// web map. The ring is closed (first point == last point).
//
// Marker coordinates: verified 2 Dec 2026 against OpenStreetMap via
// the Nominatim geocoder (nominatim.openstreetmap.org) — each result
// was checked to be the named university/college itself
// (type university/college/hospital), not a similarly named place.
// Evidence: ~/workspace/eduorbit/render-check-2026-12-02-admissions-map/geocode-results.json
// (first pass) and geocode-results2.json (BUET + Dhaka Medical
// College retries — the first BUET query returned nothing and the
// first DMC query matched a different college, both re-checked).
//
// Honest placements:
// - National University: headquarters, Gazipur. Its colleges are
//   nationwide — the card says so.
// - Medical & Nursing: one representative marker each (Dhaka Medical
//   College / Dhaka Nursing College). Medical and nursing colleges
//   exist across the country — the cards say so.
// - GST (cluster): the cluster has NO single campus — 20 universities
//   across the country, tests held at each member's centre. The
//   marker is a representative anchor at Dhaka and the card says
//   plainly that the cluster spans the country.
// - Rajshahi, Chittagong and Jahangirnagar universities have NO
//   Eduvelto admission page yet (the hub intro names them as later
//   work), so their cards link to the admissions hub itself
//   (/admissions) instead of a dead page — never a fake link.
//
// Dhaka has five markers within ~1 km (DU, BUET, Dhaka Medical
// College, Dhaka Nursing College, GST anchor). Their stored
// coordinates are the true verified ones; the map component spreads
// overlapping markers slightly at render time so each stays
// tappable on a phone (see spreadProjectedPoints in
// src/components/AdmissionsMap.tsx). The cards show the city, never
// a faked coordinate.

export interface AdmissionsMapMarker {
  /** Stable id, also used as the React key. */
  id: string;
  nameBn: string;
  nameEn: string;
  /** City where the marker sits (verified). */
  cityBn: string;
  cityEn: string;
  divisionBn: string;
  divisionEn: string;
  /** Verified latitude / longitude (WGS-84). */
  lat: number;
  lng: number;
  /** Internal Eduvelto link — always an /admissions route. */
  href: string;
  /** True when the marker is a representative point, not the
      institution's only location (see the note above). */
  representative?: boolean;
  noteBn?: string;
  noteEn?: string;
}

export const ADMISSIONS_MAP_MARKERS: AdmissionsMapMarker[] = [
  {
    id: 'du',
    nameBn: 'ঢাকা বিশ্ববিদ্যালয়',
    nameEn: 'University of Dhaka',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.7312,
    lng: 90.3915,
    href: '/admissions/du/ka',
  },
  {
    id: 'ru',
    nameBn: 'রাজশাহী বিশ্ববিদ্যালয়',
    nameEn: 'University of Rajshahi',
    cityBn: 'রাজশাহী',
    cityEn: 'Rajshahi',
    divisionBn: 'রাজশাহী',
    divisionEn: 'Rajshahi',
    lat: 24.3713,
    lng: 88.6422,
    href: '/admissions',
  },
  {
    id: 'cu',
    nameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয়',
    nameEn: 'University of Chittagong',
    cityBn: 'চট্টগ্রাম',
    cityEn: 'Chattogram',
    divisionBn: 'চট্টগ্রাম',
    divisionEn: 'Chattogram',
    lat: 22.4717,
    lng: 91.7769,
    href: '/admissions',
  },
  {
    id: 'ju',
    nameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়',
    nameEn: 'Jahangirnagar University',
    cityBn: 'সাভার',
    cityEn: 'Savar',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.8825,
    lng: 90.267,
    href: '/admissions',
  },
  {
    id: 'nu',
    nameBn: 'জাতীয় বিশ্ববিদ্যালয়',
    nameEn: 'National University',
    cityBn: 'গাজীপুর',
    cityEn: 'Gazipur',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.9503,
    lng: 90.3806,
    href: '/admissions/national-university',
    representative: true,
    noteBn: 'প্রধান কার্যালয় গাজীপুর — অধিভুক্ত কলেজ সারা দেশে।',
    noteEn: 'Headquarters in Gazipur — affiliated colleges across the country.',
  },
  {
    id: 'buet',
    nameBn: 'বুয়েট',
    nameEn: 'BUET',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.7253,
    lng: 90.3912,
    href: '/admissions/engineering/buet',
  },
  {
    id: 'bau',
    nameBn: 'বাংলাদেশ কৃষি বিশ্ববিদ্যালয়',
    nameEn: 'Bangladesh Agricultural University',
    cityBn: 'ময়মনসিংহ',
    cityEn: 'Mymensingh',
    divisionBn: 'ময়মনসিংহ',
    divisionEn: 'Mymensingh',
    lat: 24.7232,
    lng: 90.4303,
    href: '/admissions/agriculture/agriculture',
  },
  {
    id: 'medical',
    nameBn: 'মেডিকেল ও ডেন্টাল',
    nameEn: 'Medical & Dental',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.7262,
    lng: 90.3976,
    href: '/admissions/medical/mbbs',
    representative: true,
    noteBn: 'ঢাকা মেডিকেল কলেজের অবস্থান — মেডিকেল কলেজ সারা দেশে আছে।',
    noteEn: 'Shown at Dhaka Medical College — medical colleges exist across the country.',
  },
  {
    id: 'nursing',
    nameBn: 'নার্সিং ও মিডওয়াইফারি',
    nameEn: 'Nursing & Midwifery',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.7268,
    lng: 90.3958,
    href: '/admissions/nursing/bsc',
    representative: true,
    noteBn: 'ঢাকা নার্সিং কলেজের অবস্থান — নার্সিং কলেজ সারা দেশে আছে।',
    noteEn: 'Shown at Dhaka Nursing College — nursing colleges exist across the country.',
  },
  {
    id: 'gst',
    nameBn: 'GST (গুচ্ছ)',
    nameEn: 'GST (Cluster)',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    divisionBn: 'ঢাকা',
    divisionEn: 'Dhaka',
    lat: 23.73,
    lng: 90.3945,
    href: '/admissions/gst/a',
    representative: true,
    noteBn: 'গুচ্ছের ২০টি বিশ্ববিদ্যালয় সারা দেশে — পরীক্ষা হয় প্রতিটি বিশ্ববিদ্যালয়ের কেন্দ্রে।',
    noteEn: 'The cluster’s 20 universities span the country — tests are held at each member’s centre.',
  },
];

/** Bangladesh boundary ring: [lng, lat] pairs, closed. */
export const BANGLADESH_BOUNDARY: [number, number][] = [
  [92.6727, 22.0412], [92.6523, 21.324], [92.3032, 21.4755], [92.3686, 20.6709],
  [92.0829, 21.1922], [92.0252, 21.7016], [91.8349, 22.1829], [91.4171, 22.765],
  [90.496, 22.805], [90.587, 22.3928], [90.273, 21.8364], [89.8475, 22.0391],
  [89.702, 21.8571], [89.4189, 21.9662], [89.032, 22.0557], [88.8763, 22.8791],
  [88.5298, 23.6311], [88.6999, 24.2337], [88.0844, 24.5017], [88.3064, 24.8661],
  [88.9316, 25.2387], [88.2098, 25.7681], [88.563, 26.4465], [89.3551, 26.0144],
  [89.8325, 25.9651], [89.9207, 25.2697], [90.8722, 25.1326], [91.7996, 25.1474],
  [92.3762, 24.9767], [91.9151, 24.1304], [91.4677, 24.0726], [91.159, 23.5035],
  [91.7065, 22.9853], [91.8699, 23.6243], [92.146, 23.6275], [92.6727, 22.0412],
];

/** Loose bounds enclosing the boundary (with margin for the map frame). */
export const BANGLADESH_BOUNDS = {
  minLng: 87.9,
  maxLng: 92.9,
  minLat: 20.4,
  maxLat: 26.7,
};

/** Map viewport (SVG viewBox units). */
export const MAP_VIEWBOX = { width: 460, height: 600 };

/**
 * Equirectangular projection of a lat/lng into the map viewBox.
 * x is scaled by cos(mean latitude) so the map is not stretched
 * east–west. Pure function — unit-tested.
 */
export function projectToMap(lat: number, lng: number): { x: number; y: number } {
  const { minLng, maxLng, minLat, maxLat } = BANGLADESH_BOUNDS;
  const meanLatRad = ((minLat + maxLat) / 2) * (Math.PI / 180);
  const xScale = Math.cos(meanLatRad);
  const x = ((lng - minLng) * xScale) / ((maxLng - minLng) * xScale) * MAP_VIEWBOX.width;
  const y = ((maxLat - lat) / (maxLat - minLat)) * MAP_VIEWBOX.height;
  return { x, y };
}
