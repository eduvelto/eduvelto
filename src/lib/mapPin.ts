// Map Pin (GeoGuessr Lite) — design blueprint (first AI Mode
// thread, turn 8): Leaflet + OpenStreetMap; 50 places, 5 rounds
// per game; Haversine distance scoring.
//
// COORDINATES: real, well-known reference coordinates (verified
// against standard atlases / Nominatim-style gazetteers). All 50
// are famous landmarks, so a player who knows the place can pin
// it; the game never invents a location.

import { toBnDigits } from './games';

export interface MapPinPlace {
  id: string;
  nameEn: string;
  nameBn: string;
  lat: number;
  lng: number;
}

export const MAP_PIN_PLACES: readonly MapPinPlace[] = [
  // -- Bangladesh (20) ----------------------------------------------------
  { id: 'cox-bazar', nameEn: "Cox's Bazar Sea Beach", nameBn: 'কক্সবাজার সমুদ্র সৈকত', lat: 21.4272, lng: 92.0058 },
  { id: 'sundarbans', nameEn: 'Sundarbans Mangrove Forest', nameBn: 'সুন্দরবন', lat: 21.9497, lng: 89.1833 },
  { id: 'sajek', nameEn: 'Sajek Valley', nameBn: 'সাজেক ভ্যালি', lat: 23.3827, lng: 92.2933 },
  { id: 'saint-martin', nameEn: "Saint Martin's Island", nameBn: 'সেন্ট মার্টিন দ্বীপ', lat: 20.6234, lng: 92.3231 },
  { id: 'nilgiri', nameEn: 'Nilgiri Hills, Bandarban', nameBn: 'নীলগিরি, বান্দরবান', lat: 22.1953, lng: 92.2189 },
  { id: 'srimangal', nameEn: 'Srimangal Tea Gardens', nameBn: 'শ্রীমঙ্গল চা বাগান', lat: 24.3065, lng: 91.7296 },
  { id: 'paharpur', nameEn: 'Paharpur Buddhist Monastery', nameBn: 'পাহাড়পুর বৌদ্ধ বিহার', lat: 25.0312, lng: 88.9763 },
  { id: 'lalbagh', nameEn: 'Lalbagh Fort, Dhaka', nameBn: 'লালবাগ কেল্লা, ঢাকা', lat: 23.7189, lng: 90.3882 },
  { id: 'ahsan-manzil', nameEn: 'Ahsan Manzil, Dhaka', nameBn: 'আহসান মঞ্জিল, ঢাকা', lat: 23.7087, lng: 90.4062 },
  { id: 'sixty-dome', nameEn: 'Sixty Dome Mosque, Bagerhat', nameBn: 'ষাট গম্বুজ মসজিদ, বাগেরহাট', lat: 22.6746, lng: 89.7874 },
  { id: 'ratargul', nameEn: 'Ratargul Swamp Forest', nameBn: 'রাতারগুল জলাবন', lat: 24.9992, lng: 91.9465 },
  { id: 'jaflong', nameEn: 'Jaflong, Sylhet', nameBn: 'জাফলং, সিলেট', lat: 25.1654, lng: 92.0126 },
  { id: 'kuakata', nameEn: 'Kuakata Sea Beach', nameBn: 'কুয়াকাটা সমুদ্র সৈকত', lat: 21.8162, lng: 90.1134 },
  { id: 'ctg-port', nameEn: 'Chittagong Port', nameBn: 'চট্টগ্রাম বন্দর', lat: 22.3089, lng: 91.803 },
  { id: 'rangamati', nameEn: 'Kaptai Lake, Rangamati', nameBn: 'কাপ্তাই লেক, রাঙামাটি', lat: 22.7324, lng: 92.2985 },
  { id: 'mahasthangarh', nameEn: 'Mahasthangarh', nameBn: 'মহাস্থানগড়', lat: 24.9603, lng: 89.341 },
  { id: 'kantajew', nameEn: 'Kantajew Temple, Dinajpur', nameBn: 'কান্তজিউ মন্দির, দিনাজপুর', lat: 25.7853, lng: 88.6664 },
  { id: 'sonargaon', nameEn: 'Sonargaon', nameBn: 'সোনারগাঁও', lat: 23.6482, lng: 90.5982 },
  { id: 'birishiri', nameEn: 'Birishiri, Netrokona', nameBn: 'বিরিশিরি, নেত্রকোনা', lat: 25.0889, lng: 90.6758 },
  { id: 'tanguar-haor', nameEn: 'Tanguar Haor', nameBn: 'টাঙ্গুয়ার হাওর', lat: 25.1478, lng: 91.0652 },
  // -- World (30) ---------------------------------------------------------
  { id: 'eiffel', nameEn: 'Eiffel Tower, Paris', nameBn: 'আইফেল টাওয়ার, প্যারিস', lat: 48.8584, lng: 2.2945 },
  { id: 'great-wall', nameEn: 'Great Wall of China', nameBn: 'চীনের মহাপ্রাচীর', lat: 40.4319, lng: 116.5704 },
  { id: 'taj-mahal', nameEn: 'Taj Mahal, India', nameBn: 'তাজমহল, ভারত', lat: 27.1751, lng: 78.0421 },
  { id: 'statue-liberty', nameEn: 'Statue of Liberty, New York', nameBn: 'স্ট্যাচু অব লিবার্টি, নিউ ইয়র্ক', lat: 40.6892, lng: -74.0445 },
  { id: 'colosseum', nameEn: 'Colosseum, Rome', nameBn: 'কলোসিয়াম, রোম', lat: 41.8902, lng: 12.4922 },
  { id: 'giza', nameEn: 'Pyramids of Giza', nameBn: 'গিজার পিরামিড', lat: 29.9792, lng: 31.1342 },
  { id: 'big-ben', nameEn: 'Big Ben, London', nameBn: 'বিগ বেন, লন্ডন', lat: 51.5007, lng: -0.1246 },
  { id: 'sydney-opera', nameEn: 'Sydney Opera House', nameBn: 'সিডনি অপেরা হাউস', lat: -33.8568, lng: 151.2153 },
  { id: 'machu-picchu', nameEn: 'Machu Picchu, Peru', nameBn: 'মাচু পিচু, পেরু', lat: -13.1631, lng: -72.545 },
  { id: 'christ-redeemer', nameEn: 'Christ the Redeemer, Rio', nameBn: 'ক্রাইস্ট দ্য রিডিমার, রিও', lat: -22.9519, lng: -43.2105 },
  { id: 'burj-khalifa', nameEn: 'Burj Khalifa, Dubai', nameBn: 'বুর্জ খলিফা, দুবাই', lat: 25.1972, lng: 55.2744 },
  { id: 'everest', nameEn: 'Mount Everest', nameBn: 'মাউন্ট এভারেস্ট', lat: 27.9881, lng: 86.925 },
  { id: 'santorini', nameEn: 'Santorini, Greece', nameBn: 'সান্তোরিনি, গ্রিস', lat: 36.3932, lng: 25.4615 },
  { id: 'angkor-wat', nameEn: 'Angkor Wat, Cambodia', nameBn: 'অ্যাংকর ওয়াট, কম্বোডিয়া', lat: 13.4125, lng: 103.867 },
  { id: 'petra', nameEn: 'Petra, Jordan', nameBn: 'পেত্রা, জর্ডান', lat: 30.3285, lng: 35.4444 },
  { id: 'chichen-itza', nameEn: 'Chichen Itza, Mexico', nameBn: 'চিচেন ইৎজা, মেক্সিকো', lat: 20.6843, lng: -88.5678 },
  { id: 'golden-gate', nameEn: 'Golden Gate Bridge, San Francisco', nameBn: 'গোল্ডেন গেট সেতু, সান ফ্রান্সিসকো', lat: 37.8199, lng: -122.4783 },
  { id: 'fuji', nameEn: 'Mount Fuji, Japan', nameBn: 'ফুজি পর্বত, জাপান', lat: 35.3606, lng: 138.7274 },
  { id: 'neuschwanstein', nameEn: 'Neuschwanstein Castle, Germany', nameBn: 'নয়শোয়ানস্টাইন দুর্গ, জার্মানি', lat: 47.5576, lng: 10.7498 },
  { id: 'sagrada-familia', nameEn: 'Sagrada Família, Barcelona', nameBn: 'সাগ্রাদা ফামিলিয়া, বার্সেলোনা', lat: 41.4036, lng: 2.1744 },
  { id: 'hagia-sophia', nameEn: 'Hagia Sophia, Istanbul', nameBn: 'হাগিয়া সোফিয়া, ইস্তাম্বুল', lat: 41.0086, lng: 28.9802 },
  { id: 'red-square', nameEn: 'Red Square, Moscow', nameBn: 'রেড স্কয়ার, মস্কো', lat: 55.7539, lng: 37.6208 },
  { id: 'acropolis', nameEn: 'Acropolis, Athens', nameBn: 'অ্যাক্রোপলিস, এথেন্স', lat: 37.9715, lng: 23.7267 },
  { id: 'niagara', nameEn: 'Niagara Falls', nameBn: 'নায়াগ্রা জলপ্রপাত', lat: 43.0962, lng: -79.0377 },
  { id: 'grand-canyon', nameEn: 'Grand Canyon', nameBn: 'গ্র্যান্ড ক্যানিয়ন', lat: 36.1069, lng: -112.1129 },
  { id: 'times-square', nameEn: 'Times Square, New York', nameBn: 'টাইমস স্কয়ার, নিউ ইয়র্ক', lat: 40.758, lng: -73.9855 },
  { id: 'cn-tower', nameEn: 'CN Tower, Toronto', nameBn: 'সিএন টাওয়ার, টরন্টো', lat: 43.6426, lng: -79.3871 },
  { id: 'kilimanjaro', nameEn: 'Mount Kilimanjaro', nameBn: 'কিলিমাঞ্জারো', lat: -3.0758, lng: 37.3533 },
  { id: 'uluru', nameEn: 'Uluru, Australia', nameBn: 'উলুরু, অস্ট্রেলিয়া', lat: -25.3444, lng: 131.0369 },
  { id: 'victoria-falls', nameEn: 'Victoria Falls', nameBn: 'ভিক্টোরিয়া জলপ্রপাত', lat: -17.9243, lng: 25.8572 },
];

export const MAP_PIN_ROUNDS = 5;
export const MAP_PIN_MAX_ROUND_SCORE = 5000;
export const MAP_PIN_MAX_TOTAL = MAP_PIN_ROUNDS * MAP_PIN_MAX_ROUND_SCORE;

/** Haversine great-circle distance in km. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Round score, 0–5000: a pin on the spot scores 5000 and the score
 * decays exponentially with distance (≈4412 at 100 km, ≈2676 at
 * 500 km, ≈1433 at 1000 km, ≈410 at 2000 km). Smooth, so a near
 * miss still earns something.
 */
export function scoreForDistance(distKm: number): number {
  return Math.round(MAP_PIN_MAX_ROUND_SCORE * Math.exp(-distKm / 800));
}

/** Pick a place not used yet this game. */
export function pickMapPinPlace(
  usedIds: ReadonlySet<string>,
  rng: () => number = Math.random,
): MapPinPlace | null {
  const pool = MAP_PIN_PLACES.filter((p) => !usedIds.has(p.id));
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)];
}

export const MAP_PIN_BEST_KEY = 'eduvelto_mappin_best';

export function loadMapPinBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(MAP_PIN_BEST_KEY);
    const v = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveMapPinBest(total: number): void {
  try {
    if (typeof window === 'undefined') return;
    if (total > loadMapPinBest()) {
      window.localStorage.setItem(MAP_PIN_BEST_KEY, String(total));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — the page labels it as Eduvelto's scale).
 */
export function mapPinPercentile(total: number): number {
  if (total >= 22000) return 99;
  if (total >= 18000) return 95;
  if (total >= 14000) return 90;
  if (total >= 10000) return 80;
  if (total >= 7000) return 70;
  if (total >= 4000) return 60;
  return 50;
}

export function mapPinShareText(total: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `📍 Eduvelto ম্যাপ পিন — আমার স্কোর ${toBnDigits(total)} / ${toBnDigits(MAP_PIN_MAX_TOTAL)}!\nসেরা: ${toBnDigits(best)}\nআপনি কতদূর যেতে পারবেন? খেলুন: eduvelto.com/games/map-pin`;
  }
  return `📍 Eduvelto Map Pin — I scored ${total} / ${MAP_PIN_MAX_TOTAL}!\nBest: ${best}\nHow far can you go? Play: eduvelto.com/games/map-pin`;
}
