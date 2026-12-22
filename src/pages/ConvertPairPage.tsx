// Eduvelto — converter pair page (28 Nov 2026).
//
// One working converter per ordered unit pair, at
// /{lang}/convert/<from>-to-<to> (e.g. /bn/convert/kg-to-lb).
// The route line lives in App.tsx (`convert/:pair` under :lang);
// this page reads the :pair param.
//
// SEO: renders <SeoHead /> directly (the BookPage pattern) —
// RouteSeo carries a /convert/:pair entry in seo.ts (F5, 8 Dec
// 2026), so the page gets real pair SEO and no noindex fallback.
// (Before F5 the page forced robots="index, follow" here because
// RouteSeo had no convert entry; that workaround is removed.)
//
// SSR-safe: only default state at render time — no window /
// document / localStorage (useNotFoundMeta touches document only
// inside an effect, like NotFoundPage).
//
// All numbers come from the lifeConverters.ts registry via
// convertUnit() — factors are never typed by hand, and no
// verified-claim wording appears anywhere: unit conversions are
// exact constant-based conversions, not verified claims.

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { Card } from '../components/ui';
import { useNotFoundMeta } from '../lib/useNotFoundMeta';
import { langUrl } from '../lib/langRouting';
import { convertUnit, unitsForCategory } from '../lib/lifeConverters';
import {
  CATEGORY_LABELS,
  CONVERT_ENRICHMENT_BY_SLUG,
  findUnitDef,
  relatedPairs,
  resolveConvertPairSlug,
  type ConvertPair,
} from '../lib/convertPairs';

const SITE_URL = 'https://eduvelto.com';
const COMMON_VALUES = [1, 2, 5, 10, 50, 100];

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

/** Max 6 significant digits, trailing zeros stripped (2.20462, 0.453592, 1000, 0.000001). */
function fmtSig(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  return String(Number(n.toPrecision(6)));
}

/** Temperature formulas per ordered pair (from-to) — symbolic, identical in bn/en. */
const TEMPERATURE_FORMULAS: Record<string, string> = {
  'c-f': '°F = °C × 9/5 + 32',
  'f-c': '°C = (°F − 32) × 5/9',
  'c-k': 'K = °C + 273.15',
  'k-c': '°C = K − 273.15',
  'f-k': 'K = (°F − 32) × 5/9 + 273.15',
  'k-f': '°F = (K − 273.15) × 9/5 + 32',
};

/**
 * Where each unit is actually used (22 Dec 2026 thin-pages lane 1):
 * one factual profile per registry unit, shown for the two units in
 * the pair, so every pair page explains both sides in real-world
 * terms (Bangladeshi market/land/cooking use where that is the
 * everyday context) instead of repeating the formula alone.
 */
const UNIT_PROFILES: Record<string, { bn: string; en: string }> = {
  mm: {
    bn: 'মিলিমিটার খুব ছোট মাপের একক — স্ক্রু, মোবাইল ফোনের পুরুত্ব বা কাগজের মাপে ব্যবহৃত হয়। বৃষ্টিপাতও মিলিমিটারে মাপা হয়, তাই আবহাওয়ার খবরে এই এককটি প্রায়ই দেখা যায়।',
    en: 'The millimetre is for very small measurements — screws, phone thickness, paper sizes. Rainfall is also measured in millimetres, which is why it appears so often in weather reports.',
  },
  cm: {
    bn: 'সেন্টিমিটার দর্জির মাপ, খাতা-বইয়ের আকার আর শিশুর উচ্চতায় সবচেয়ে বেশি ব্যবহৃত হয়। ফিতা বা স্কেলের গায়ে সাধারণত সেন্টিমিটারের দাগই থাকে, তাই হাতে মাপা মান বেশিরভাগ সময় এই এককেই আসে।',
    en: 'The centimetre is the everyday unit for tailor measurements, book sizes, and children height. Tapes and rulers are usually marked in centimetres, so a measurement taken by hand most often arrives in this unit.',
  },
  m: {
    bn: 'মিটার দৈর্ঘ্যের SI একক। ঘরের দৈর্ঘ্য, কাপড়ের থান, জমির এক বাহু বা দৌড়ের ট্র্যাক — মাঝারি দৈর্ঘ্য বোঝাতে মিটারই মানদণ্ড, আর বড়-ছোট সব একক এর সঙ্গে তুলনা করে বোঝা হয়।',
    en: 'The metre is the SI unit of length. Room lengths, cloth, one side of a plot, or a running track — medium lengths are judged in metres, and larger or smaller units make sense by comparison with it.',
  },
  km: {
    bn: 'কিলোমিটার সড়কপথের দূরত্বের একক — বাংলাদেশের সাইনবোর্ডে শহর থেকে শহরের দূরত্ব কিলোমিটারেই লেখা থাকে। হাঁটা বা দৌড়ের দূরত্বও এই এককে বলা হয়, যেমন সকালের ৫ কিলোমিটার হাঁটা।',
    en: 'The kilometre is the unit of road distance — signboards in Bangladesh give city-to-city distances in kilometres. Walking and running distances are also stated this way, such as a 5 kilometre morning walk.',
  },
  in: {
    bn: 'ইঞ্চি টিভি ও মোবাইলের পর্দার আকারে (কর্ণ বরাবর মাপ) আর উচ্চতায় ফুটের সঙ্গে ব্যবহৃত হয়। পাইপ, স্ক্রু ও কাঠের মাপেও ইঞ্চি এখনো প্রচলিত, বিশেষ করে পুরোনো মাপের জিনিসে।',
    en: 'The inch is used for TV and phone screen sizes (measured diagonally) and alongside feet for height. Pipe, screw, and timber sizes also still come in inches, especially on older fittings.',
  },
  ft: {
    bn: 'ফুট মানুষের উচ্চতা, দরজা-জানালা আর ঘরের মাপে প্রচলিত। বাংলাদেশে ফ্ল্যাটের আকার বর্গফুটে বলা হলেও, একেকটি ঘরের দৈর্ঘ্য-প্রস্থ ফুটেই বোঝানো হয়।',
    en: 'The foot is common for human height, doors, windows, and room dimensions. In Bangladesh flat sizes are quoted in square feet, while each room length and width is still described in feet.',
  },
  yd: {
    bn: 'গজ বাংলাদেশের কাপড়ের বাজারে এখনো জীবন্ত একক — থান কাপড় গজ ধরে কেনা হয়। ক্রিকেট পিচের দৈর্ঘ্য ২২ গজ, এই হিসাব থেকেও এককটি পরিচিত।',
    en: 'The yard (gaj) is still a living unit in Bangladeshi cloth markets, where fabric is bought by the gaj. It is also familiar from cricket: a pitch is 22 yards long.',
  },
  mi: {
    bn: 'মাইল যুক্তরাষ্ট্র ও যুক্তরাজ্যের সড়ক দূরত্বের একক; গাড়ির গতিও সেখানে মাইল প্রতি ঘণ্টায় দেখানো হয়। বাংলাদেশি পাঠকের কাছে বিদেশি খবর, দৌড়ের ইভেন্ট বা গাড়ির বিজ্ঞাপনে এই একক আসে।',
    en: 'The mile is the road-distance unit in the United States and the United Kingdom, where vehicle speeds are also shown in miles per hour. Bangladeshi readers meet it in foreign news, running events, and car advertisements.',
  },
  g: {
    bn: 'গ্রাম মসলা, চা পাতা বা বেকিংয়ের উপকরণের মতো ছোট পরিমাণের একক। প্যাকেটজাত খাবারের গায়ে নিট ওজন গ্রামেই লেখা থাকে, তাই কেনাকাটায় এই এককটি সবচেয়ে বেশি চোখে পড়ে।',
    en: 'The gram is the unit for small quantities such as spices, tea leaves, or baking ingredients. Net weight on packaged food is printed in grams, making it the unit seen most often while shopping.',
  },
  kg: {
    bn: 'কিলোগ্রাম ভরের SI একক এবং বাংলাদেশের বাজারে চাল, সবজি, মাছ-মাংস কেনার মানদণ্ড। শরীরের ওজনও কিলোগ্রামে বলা হয়, আর বিমানের ব্যাগেজ সীমাও এই এককে দেওয়া থাকে।',
    en: 'The kilogram is the SI unit of mass and the standard for buying rice, vegetables, fish, and meat in Bangladeshi markets. Body weight is also stated in kilograms, as are airline baggage limits.',
  },
  mg: {
    bn: 'মিলিগ্রাম ওষুধের ডোজের একক — ট্যাবলেটের গায়ে ৫০০ মিলিগ্রাম জাতীয় লেখা থাকে। ভিটামিন ও খনিজের পরিমাণও এই এককে দেওয়া হয়; গ্রামের সঙ্গে গুলিয়ে ফেললে ডোজ হাজার গুণ ভুল হয়ে যায়।',
    en: 'The milligram is the unit of medicine doses — tablets are labelled, for example, 500 milligrams. Vitamin and mineral amounts also use it; confusing it with grams makes a dose wrong by a thousand times.',
  },
  t: {
    bn: 'টন (মেট্রিক টন) ট্রাকের মাল, ধান-চালের বড় চালান বা নির্মাণসামগ্রীর ওজনে ব্যবহৃত হয়। এক টন মানে হাজার কিলোগ্রাম, তাই ছোট পরিমাণে এই একক ব্যবহার করা হয় না।',
    en: 'The tonne (metric ton) is used for truck loads, large rice shipments, and construction materials. One tonne is a thousand kilograms, so the unit is never used for small quantities.',
  },
  oz: {
    bn: 'আউন্স যুক্তরাষ্ট্রের খাবারের প্যাকেট ও রান্নার বইয়ে ব্যবহৃত হয়। সতর্ক থাকুন: স্বর্ণ মাপার ট্রয় আউন্স আলাদা একক, এই পাতার আউন্স সাধারণ (অ্যাভোয়ারডুপোয়া) আউন্স।',
    en: 'The ounce appears on food packaging and in cookbooks in the United States. Take care: the troy ounce used for gold is a different unit; the ounce on this page is the ordinary avoirdupois ounce.',
  },
  lb: {
    bn: 'পাউন্ড যুক্তরাষ্ট্রে শরীরের ওজন, ব্যাগেজ ও খাবারের ওজনে প্রচলিত। বিদেশি ওয়েবসাইটে ওজন পাউন্ডে দেখলে কিলোগ্রামে বদলে নিলেই বাংলাদেশি পাঠকের কাছে মানটি পরিষ্কার হয়।',
    en: 'The pound is common in the United States for body weight, baggage, and food weight. When a foreign website shows weight in pounds, converting to kilograms makes the value clear to a Bangladeshi reader.',
  },
  mon: {
    bn: 'মণ বাংলাদেশের প্রচলিত ওজনের একক (১ মণ = ৩৭.৩২৪২ কেজি), ধান-চাল ও পাটের পাইকারি বাজারে এখনো ব্যবহৃত হয়। গ্রামাঞ্চলে ফসলের হিসাব মণেই রাখা হয় বলে কেজিতে রূপান্তর প্রায়ই দরকার হয়।',
    en: 'The maund is a traditional Bangladeshi unit of weight (1 maund = 37.3242 kg), still used in wholesale paddy, rice, and jute markets. Harvests in rural areas are recorded in maunds, so conversion to kilograms is often needed.',
  },
  ser: {
    bn: 'সের বাংলাদেশের পুরোনো ওজনের একক (১ সের = ০.৯৩৩১ কেজি), মণের চল্লিশ ভাগের এক ভাগ। বাজারে এখন কেজি চললেও বয়স্কদের কথায় ও পুরোনো দলিলে সেরের হিসাব পাওয়া যায়।',
    en: 'The ser is an older Bangladeshi unit of weight (1 ser = 0.9331 kg), one fortieth of a maund. Markets now use kilograms, but ser still appears in older speech and old documents.',
  },
  tola: {
    bn: 'তোলা বাংলাদেশে স্বর্ণ ওজনের প্রচলিত একক (১ তোলা = ০.০১১৬৬৩৮ কেজি), যাকে ভরিও বলা হয়। গহনা কেনাবেচায় দাম তোলা ধরে বলা হয় বলে গ্রামে রূপান্তর জানা জরুরি।',
    en: 'The tola is the traditional Bangladeshi unit for weighing gold (1 tola = 0.0116638 kg), also called bhori. Jewellery prices are quoted per tola, so knowing the gram equivalent matters when buying.',
  },
  ml: {
    bn: 'মিলিলিটার ওষুধের সিরাপের ডোজ, শ্যাম্পু বা ছোট বোতলের পরিমাণে ব্যবহৃত হয়। রান্নায় তরল উপকরণ মিলিলিটারে মাপলে চামচের অনুমানের চেয়ে নির্ভুল হয়।',
    en: 'The millilitre is used for syrup doses, shampoo, and small bottles. Measuring liquid ingredients in millilitres while cooking is more accurate than guessing with spoons.',
  },
  l: {
    bn: 'লিটার পানি, দুধ, তেল ও জ্বালানির পরিমাণের মানদণ্ড একক। গাড়ির মাইলেজও প্রতি লিটারে কিলোমিটার হিসেবে বলা হয়, তাই দৈনন্দিন হিসাবে লিটার সবচেয়ে পরিচিত আয়তনের একক।',
    en: 'The litre is the standard unit for water, milk, oil, and fuel. Vehicle mileage is also stated as kilometres per litre, making it the most familiar volume unit in daily life.',
  },
  m3: {
    bn: 'ঘনমিটার পানির ট্যাংক, কংক্রিট বা গ্যাসের বড় আয়তনে ব্যবহৃত হয়। এক ঘনমিটার মানে হাজার লিটার, তাই বাসাবাড়ির ছোট পরিমাণে এই একক আসে না।',
    en: 'The cubic metre is used for large volumes such as water tanks, concrete, and gas. One cubic metre equals a thousand litres, so it never appears for small household quantities.',
  },
  tsp: {
    bn: 'চা চামচ রান্নার ছোট উপকরণ — লবণ, বেকিং পাউডার বা মসলার মাপে ব্যবহৃত হয়। ঘরের চামচের আকার ভিন্ন ভিন্ন হয় বলে নির্ভুল মাপে মাপার চামচ ব্যবহার করা ভালো।',
    en: 'The teaspoon measures small cooking ingredients such as salt, baking powder, or spices. Household spoons vary in size, so a measuring spoon is better when accuracy matters.',
  },
  tbsp: {
    bn: 'টেবিল চামচ রান্নায় তেল, চিনি বা সসের মাপে ব্যবহৃত হয় এবং তিন চা চামচে এক টেবিল চামচ হয়। বিদেশি রেসিপিতে এই দুই এককই সবচেয়ে বেশি থাকে।',
    en: 'The tablespoon measures oil, sugar, or sauce in cooking, and three teaspoons make one tablespoon. These two units appear most often in foreign recipes.',
  },
  cup: {
    bn: 'কাপ রান্নার বইয়ের আয়তনের একক, তবে সতর্ক থাকুন: রাইস কুকারের কাপ (প্রায় ১৮০ মিলিলিটার) আর রেসিপির মার্কিন কাপ এক নয়। কোন কাপ বোঝানো হয়েছে, তা না জানলে চাল-পানির অনুপাত ভুল হয়।',
    en: 'The cup is a cooking volume unit, but take care: a rice-cooker cup (about 180 millilitres) is not the same as the US recipe cup. Without knowing which cup is meant, rice-to-water ratios go wrong.',
  },
  gal: {
    bn: 'গ্যালন যুক্তরাষ্ট্রে জ্বালানি ও রঙের পরিমাণে ব্যবহৃত হয়। এই পাতায় মার্কিন গ্যালন ধরা হয়েছে; ব্রিটিশ (ইম্পেরিয়াল) গ্যালন এর চেয়ে বড়, দুটো গুলিয়ে ফেললে হিসাব ভুল হবে।',
    en: 'The gallon is used in the United States for fuel and paint. This page uses the US gallon; the British imperial gallon is larger, and mixing the two up breaks the calculation.',
  },
  m2: {
    bn: 'বর্গমিটার ফ্ল্যাট, টাইলস বা রঙ করার দেয়ালের ক্ষেত্রফলে ব্যবহৃত হয় এবং ক্ষেত্রফলের SI একক। আন্তর্জাতিক বিজ্ঞাপনে বাসার আকার বর্গমিটারেই দেওয়া থাকে।',
    en: 'The square metre is used for flats, tiles, and walls to be painted, and it is the SI unit of area. International listings give home sizes in square metres.',
  },
  km2: {
    bn: 'বর্গকিলোমিটার জেলা, উপজেলা বা বনাঞ্চলের মতো বড় এলাকার ক্ষেত্রফলে ব্যবহৃত হয়। একটি জমির প্লটের জন্য এই একক অনেক বড়, তাই সেখানে শতাংশ বা কাঠা চলে।',
    en: 'The square kilometre measures large areas such as districts, upazilas, or forests. It is far too large for a single land plot, where decimal or katha is used instead.',
  },
  ft2: {
    bn: 'বর্গফুট বাংলাদেশে ফ্ল্যাট ভাড়া ও কেনাবেচার প্রধান একক — বিজ্ঞাপনে আকার বর্গফুটেই লেখা থাকে। টাইলস ও কার্পেটের হিসাবও এই এককে করা হয়।',
    en: 'The square foot is the main unit for renting and buying flats in Bangladesh — listings state sizes in square feet. Tiles and carpet are also calculated in this unit.',
  },
  acre: {
    bn: 'একর বড় জমি, খামার বা প্রকল্পের এলাকায় ব্যবহৃত হয়; এক একর মানে একশ শতাংশ। দলিলে শতাংশ থাকলেও বড় জমির আলোচনায় একর ধরে হিসাব করা হয়।',
    en: 'The acre is used for large land, farms, and project areas; one acre equals one hundred decimals. Deeds record decimals, but large plots are discussed in acres.',
  },
  ha: {
    bn: 'হেক্টর কৃষি পরিসংখ্যান ও আন্তর্জাতিক প্রতিবেদনে জমির ক্ষেত্রফলের একক; এক হেক্টর মানে দশ হাজার বর্গমিটার। ফসলের উৎপাদন প্রতি হেক্টরে হিসাব করা হয়।',
    en: 'The hectare is the land-area unit in agricultural statistics and international reports; one hectare is ten thousand square metres. Crop yields are calculated per hectare.',
  },
  decimal: {
    bn: 'শতাংশ (ডেসিমেল) বাংলাদেশের জমির দলিল ও খতিয়ানের প্রধান একক — কেনাবেচা, নামজারি সব হিসাব শতাংশে হয়। একশ শতাংশে এক একর হয় বলে বড় জমিতে রূপান্তর দরকার পড়ে।',
    en: 'The decimal (shatangsho) is the main unit in Bangladeshi land deeds and khatians — sales and mutation are all recorded in decimals. One hundred decimals make an acre, so large plots need conversion.',
  },
  katha: {
    bn: 'কাঠা শহরের প্লটের প্রচলিত একক, বিশেষ করে ঢাকায় জমি কাঠা ধরে কেনাবেচা হয়। বিশ কাঠায় এক বিঘা হয়, আর ফ্ল্যাটের জমির অংশও কাঠায় বোঝানো হয়।',
    en: 'The katha is the usual unit for city plots, especially in Dhaka, where land is bought and sold by the katha. Twenty katha make one bigha, and a flat share of land is also described in katha.',
  },
  bigha: {
    bn: 'বিঘা কৃষিজমির প্রচলিত একক — ফসলের জমি ও পুকুরের আকার বিঘায় বলা হয়। প্রায় তিন বিঘায় এক একর হয়, তাই দলিলের শতাংশের সঙ্গে মিলিয়ে দেখতে রূপান্তর লাগে।',
    en: 'The bigha is the traditional unit for farmland — crop land and pond sizes are stated in bigha. About three bigha make an acre, so conversion is needed to match deed decimals.',
  },
  ms: {
    bn: 'মিটার প্রতি সেকেন্ড বিজ্ঞান ও প্রকৌশলে গতির SI একক; বাতাসের গতিও অনেক প্রতিবেদনে এই এককে দেওয়া হয়। গাড়ির গতির সঙ্গে তুলনা করতে কিলোমিটার প্রতি ঘণ্টায় বদলে নেওয়া সহজ।',
    en: 'Metre per second is the SI unit of speed in science and engineering; wind speed is also reported this way. Converting to kilometres per hour makes comparison with vehicle speeds easier.',
  },
  kmh: {
    bn: 'কিলোমিটার প্রতি ঘণ্টা বাংলাদেশে গাড়ি, ট্রেন ও ঝড়ের গতির পরিচিত একক — স্পিডোমিটারেও এই একক থাকে। সড়কে গতিসীমার সাইনবোর্ডও এই এককেই লেখা।',
    en: 'Kilometres per hour is the familiar unit for vehicle, train, and storm speeds in Bangladesh — speedometers show it too. Road speed-limit signs are written in this unit.',
  },
  mph: {
    bn: 'মাইল প্রতি ঘণ্টা যুক্তরাষ্ট্র ও যুক্তরাজ্যে গাড়ির গতির একক। বিদেশি খবরে ঝড় বা গাড়ির গতি এই এককে এলে কিলোমিটার প্রতি ঘণ্টায় বদলে নিলে মানটি বোঝা সহজ হয়।',
    en: 'Miles per hour is the vehicle-speed unit in the United States and the United Kingdom. When foreign news gives storm or car speeds this way, converting to kilometres per hour makes the value easier to grasp.',
  },
  knot: {
    bn: 'নট জাহাজ ও বিমানের গতির একক, ঘণ্টায় এক নটিক্যাল মাইল। সমুদ্রের আবহাওয়া ও ঘূর্ণিঝড়ের সতর্কবার্তায় বাতাসের গতি নটে বলা হয় বলে উপকূলের মানুষের কাছে এককটি পরিচিত।',
    en: 'The knot is the speed unit for ships and aircraft, one nautical mile per hour. Marine weather and cyclone warnings state wind speed in knots, so coastal communities know the unit well.',
  },
  c: {
    bn: 'সেলসিয়াস বাংলাদেশসহ বিশ্বের বেশিরভাগ দেশে আবহাওয়ার তাপমাত্রার স্কেল। পানির হিমাঙ্ক ০ ডিগ্রি আর স্ফুটনাঙ্ক ১০০ ডিগ্রি ধরে স্কেলটি সাজানো বলে দৈনন্দিন তাপমাত্রা বোঝা সহজ।',
    en: 'Celsius is the weather temperature scale in Bangladesh and most of the world. The scale is set by water freezing at 0 degrees and boiling at 100, which makes daily temperatures easy to read.',
  },
  f: {
    bn: 'ফারেনহাইট যুক্তরাষ্ট্রে আবহাওয়ার স্কেল, আর বাংলাদেশে শরীরের তাপমাত্রা মাপার থার্মোমিটারে এখনো এই স্কেলই বেশি দেখা যায়। জ্বর মাপলে মানটি ফারেনহাইটে আসে বলে সেলসিয়াসে বদলে নেওয়া দরকার হয়।',
    en: 'Fahrenheit is the weather scale in the United States, and body thermometers in Bangladesh still mostly show this scale. A fever reading arrives in Fahrenheit, so converting to Celsius is often needed.',
  },
  k: {
    bn: 'কেলভিন তাপমাত্রার SI একক, বিজ্ঞানে ব্যবহৃত হয়; এর শূন্য মানে পরম শূন্য তাপমাত্রা। বাল্বের আলোর রঙের তাপমাত্রাও কেলভিনে লেখা থাকে — বেশি কেলভিন মানে বেশি সাদা-নীল আলো।',
    en: 'Kelvin is the SI unit of temperature, used in science; its zero is absolute zero. Light-bulb colour temperature is also written in kelvin — a higher kelvin value means whiter, bluer light.',
  },
};

/** Practical note per category: the mistake or context that matters most. */
const CATEGORY_NOTES: Record<string, { bn: string; en: string }> = {
  length: {
    bn: 'দৈর্ঘ্যের রূপান্তরে সবচেয়ে সাধারণ ভুল হলো দশমিকের ঘর সরিয়ে ফেলা — সেন্টিমিটার থেকে মিটারে গেলে সংখ্যা ছোট হয়, উল্টো দিকে বড় হয়। ফলাফল লেখার আগে ভাবুন, নতুন এককটি বড় না ছোট; সংখ্যাটি সেই অনুযায়ী বদলেছে কি না, এটাই সবচেয়ে সহজ যাচাই।',
    en: 'The commonest length mistake is shifting the decimal point the wrong way — centimetres to metres makes the number smaller, the reverse makes it larger. Before writing the result, ask whether the new unit is bigger or smaller; the number must change in that direction, and that is the simplest check.',
  },
  weight: {
    bn: 'ওজনের ক্ষেত্রে বাংলাদেশি একক (মণ, সের, তোলা) আর মেট্রিক একক পাশাপাশি চলে বলে বাজারের হিসাব মেলাতে রূপান্তর লাগে। স্বর্ণের ক্ষেত্রে তোলা-ভরি একই কথা, কিন্তু আউন্স বলতে ট্রয় আউন্স বোঝালে হিসাব আলাদা হবে — কোন আউন্স, তা আগে নিশ্চিত করুন।',
    en: 'For weight, Bangladeshi units (maund, ser, tola) run alongside metric units, so market accounts need conversion. For gold, tola and bhori mean the same thing, but if ounce means troy ounce the calculation differs — confirm which ounce is meant first.',
  },
  volume: {
    bn: 'আয়তনে রান্নার একক (চামচ, কাপ) দেশভেদে বদলায়, তাই বিদেশি রেসিপি অনুসরণ করলে মিলিলিটার বা লিটারে বদলে নেওয়াই নিরাপদ। ওষুধের ডোজে চামচের অনুমান না করে মাপার কাপ বা সিরিঞ্জের দাগ ব্যবহার করুন।',
    en: 'Cooking volume units (spoons, cups) vary by country, so converting a foreign recipe to millilitres or litres is the safe route. For medicine doses, use the marks on a measuring cup or syringe instead of guessing with a spoon.',
  },
  area: {
    bn: 'জমির ক্ষেত্রফলে দলিলের শতাংশ, শহরের কাঠা আর কৃষির বিঘা — তিনটি হিসাব একসঙ্গে মেলাতে হয়। জমি কেনার আগে দলিলের মান রূপান্তর করে প্লটের বাস্তব মাপের সঙ্গে মিলিয়ে দেখুন; সামান্য ভুলেই বড় অঙ্কের টাকার পার্থক্য হয়।',
    en: 'For land area, deed decimals, city katha, and farm bigha must be reconciled together. Before buying land, convert the deed value and compare it with the plot measured size; even a small error means a large difference in money.',
  },
  speed: {
    bn: 'গতির রূপান্তরে সময়ের এককটাও বদলায় — সেকেন্ড থেকে ঘণ্টায় গেলে সংখ্যা অনেক বড় হয়। ঝড়ের সতর্কবার্তায় নট বা মাইল প্রতি ঘণ্টা এলে কিলোমিটার প্রতি ঘণ্টায় বদলে নিলে নিজের এলাকার ঝুঁকি বোঝা সহজ হয়।',
    en: 'In speed conversion the time unit changes too — moving from seconds to hours makes the number much larger. When a storm warning arrives in knots or miles per hour, converting to kilometres per hour makes the local risk easier to judge.',
  },
  temperature: {
    bn: 'তাপমাত্রা অন্য এককের মতো শুধু গুণ করে বদলানো যায় না, কারণ স্কেলগুলোর শূন্য এক জায়গায় নয় — তাই সূত্রে যোগ-বিয়োগ থাকে। এই কারণে দ্বিগুণ ডিগ্রি মানেই দ্বিগুণ গরম নয়, আর অনুপাতের হিসাব এখানে চলে না।',
    en: 'Temperature cannot be converted by multiplication alone, because the scales do not share the same zero — the formula therefore includes addition or subtraction. That is why twice the degrees does not mean twice as hot, and ratio reasoning does not apply here.',
  },
};

export default function ConvertPairPage() {
  const { t, lang } = useLanguage();
  const { pair: pairSlug } = useParams<{ pair: string }>();
  // Colloquial slugs (kg-to-lbs) resolve to the canonical pair;
  // parseConvertPair stays the canonical-only check used by the
  // prerender cross-check test.
  const resolved = resolveConvertPairSlug(pairSlug ?? '');
  const pair: ConvertPair | null = resolved?.pair ?? null;

  // Not-found state (same hook NotFoundPage uses): sets
  // document.title + robots noindex while active, restores on unmount.
  useNotFoundMeta(
    t({ bn: 'পাতাটি পাওয়া যায়নি — Eduvelto', en: 'Page not found — Eduvelto' }),
    pair === null,
  );

  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState(pair?.from ?? '');
  const [to, setTo] = useState(pair?.to ?? '');

  // Navigating between pair pages reuses this component: reset the
  // converter to the new pair (client-side only; SSR renders the
  // initial state, which already matches the pair).
  const pairSlugKey = pair?.slug;
  useEffect(() => {
    if (!pair) return;
    setFrom(pair.from);
    setTo(pair.to);
    setAmount('1');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairSlugKey]);

  const fromDef = pair ? findUnitDef(pair.category, from) : undefined;
  const toDef = pair ? findUnitDef(pair.category, to) : undefined;
  const categoryUnits = useMemo(
    () => (pair ? unitsForCategory(pair.category) : []),
    [pair?.category],
  );

  const parsed = amount.trim() === '' ? null : Number(amount);
  const valid = parsed !== null && Number.isFinite(parsed);
  const result = useMemo(
    () => (pair && valid && parsed !== null && fromDef && toDef ? convertUnit(pair.category, parsed, from, to) : null),
    [pair, valid, parsed, from, to, fromDef, toDef],
  );

  // Exact 1-unit factors from the registry (temperature: computed 1-unit example instead).
  const forwardOne = useMemo(
    () => (pair ? convertUnit(pair.category, 1, pair.from, pair.to) : null),
    [pair?.slug],
  );
  const reverseOne = useMemo(
    () => (pair ? convertUnit(pair.category, 1, pair.to, pair.from) : null),
    [pair?.slug],
  );

  // Colloquial slug alias (e.g. kg-to-lbs): redirect to the canonical
  // registry slug so only one URL is indexed per pair. Placed after
  // every hook above, before any early return.
  if (resolved && resolved.aliased && pair) {
    return <Navigate to={`/${lang}/convert/${pair.slug}`} replace />;
  }

  if (!pair) {
    return (
      <PageShell titleBn="এই পাতাটি খুঁজে পাওয়া যায়নি" titleEn="This page could not be found">
        <Card>
          <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 12px' }}>
            {t({
              bn: 'আপনি যে রূপান্তরটি খুঁজছেন, সেটি Eduvelto-তে নেই। হয়তো ঠিকানাটি ভুল টাইপ হয়েছে।',
              en: 'The conversion you were looking for does not exist on Eduvelto. The address may have been typed incorrectly.',
            })}
          </p>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--muted-ivory)', margin: '0 0 20px' }}>
            {t({ bn: 'চেষ্টা করা ঠিকানা: ', en: 'Address tried: ' })}
            <code>{`/convert/${pairSlug ?? ''}`}</code>
          </p>
          <Link
            to={langUrl('/tools/unit-converter', lang)}
            style={{
              padding: '10px 18px',
              minHeight: 48,
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: 6,
              background: '#0a3d2c',
              color: '#fff',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            {t({ bn: 'ইউনিট কনভার্টারে যান', en: 'Go to the Unit Converter' })}
          </Link>
        </Card>
      </PageShell>
    );
  }

  const pairFromDef = findUnitDef(pair.category, pair.from);
  const pairToDef = findUnitDef(pair.category, pair.to);
  const pairFromName = pairFromDef ? (lang === 'bn' ? pairFromDef.bn : pairFromDef.en) : pair.from;
  const pairToName = pairToDef ? (lang === 'bn' ? pairToDef.bn : pairToDef.en) : pair.to;
  const categoryLabel = CATEGORY_LABELS[pair.category];
  const isTemperature = pair.category === 'temperature';
  const tempFormula = isTemperature ? TEMPERATURE_FORMULAS[`${pair.from}-${pair.to}`] : undefined;
  const profiles = [pair.from, pair.to]
    .map((id) => ({ id, profile: UNIT_PROFILES[id] }))
    .filter((x): x is { id: string; profile: { bn: string; en: string } } => Boolean(x.profile));
  const categoryNote = CATEGORY_NOTES[pair.category];
  // Worked check value: a realistic amount for the pair (temperature
  // uses a weather/body-scale reading per starting scale).
  const checkValue = isTemperature ? (pair.from === 'f' ? 86 : pair.from === 'k' ? 303.15 : 30) : 25;
  const checkResult = convertUnit(pair.category, checkValue, pair.from, pair.to);

  const title =
    lang === 'bn'
      ? `${pairFromName} থেকে ${pairToName} রূপান্তর | Eduvelto`
      : `Convert ${pair.from} to ${pair.to} — ${pairFromName} to ${pairToName} | Eduvelto`;
  const description =
    lang === 'bn'
      ? `${pairFromName} থেকে ${pairToName} রূপান্তর করুন: 1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to}। Eduvelto-তে বিনামূল্যে অনলাইন কনভার্টার।`
      : `Convert ${pairFromName} to ${pairToName}: 1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to}. Free online converter on Eduvelto.`;
  const canonical = `${SITE_URL}/${lang}/convert/${pair.slug}`;
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: lang === 'bn' ? 'হোম' : 'Home', item: `${SITE_URL}/${lang}/` },
      { '@type': 'ListItem', position: 2, name: lang === 'bn' ? 'টুলস' : 'Tools', item: `${SITE_URL}/${lang}/tools` },
      {
        '@type': 'ListItem',
        position: 3,
        name: lang === 'bn' ? 'একক কনভার্টার' : 'Unit Converter',
        item: `${SITE_URL}/${lang}/tools/unit-converter`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: lang === 'bn' ? `${pairFromName} থেকে ${pairToName}` : `${pairFromName} to ${pairToName}`,
        item: canonical,
      },
    ],
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <PageShell
      titleBn={`${pairFromName} থেকে ${pairToName} রূপান্তরকারী`}
      titleEn={`${pairFromName} to ${pairToName} Converter`}
    >
      <SeoHead
        title={title}
        description={description}
        canonical={canonical}
        lang={lang}
        jsonLd={[breadcrumbJsonLd]}
      />
      <Breadcrumb
        items={[
          { label: t({ bn: 'টুলস', en: 'Tools' }), to: langUrl('/tools', lang) },
          { label: t({ bn: 'একক কনভার্টার', en: 'Unit Converter' }), to: langUrl('/tools/unit-converter', lang) },
          { label: lang === 'bn' ? `${pairFromName} থেকে ${pairToName}` : `${pairFromName} to ${pairToName}` },
        ]}
      />

      <div className="ev-card" style={{ padding: '18px 16px' }}>
        <div style={gridStyle}>
          <div>
            <label style={labelStyle} htmlFor="pair-amount">
              {t({ bn: 'পরিমাণ', en: 'Amount' })}
            </label>
            <input
              id="pair-amount"
              style={inputStyle}
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pair-from">
              {t({ bn: 'থেকে', en: 'From' })}
            </label>
            <select id="pair-from" style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)}>
              {categoryUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {lang === 'bn' ? u.bn : u.en} ({u.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle} htmlFor="pair-to">
              {t({ bn: 'পর্যন্ত', en: 'To' })}
            </label>
            <select id="pair-to" style={inputStyle} value={to} onChange={(e) => setTo(e.target.value)}>
              {categoryUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {lang === 'bn' ? u.bn : u.en} ({u.id})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={swap}
            style={{
              minHeight: 44,
              padding: '10px 16px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              color: 'var(--heading)',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ⇄ {t({ bn: 'অদলবদল', en: 'Swap' })}
          </button>
        </div>
        <div
          style={{
            marginTop: 14,
            padding: '14px 16px',
            borderRadius: 10,
            background: 'var(--teal-soft)',
            fontSize: 17,
            fontWeight: 700,
            color: 'var(--heading)',
          }}
          aria-live="polite"
        >
          {valid && result !== null && fromDef && toDef
            ? `${fmtSig(parsed as number)} ${from} = ${fmtSig(result)} ${to}`
            : t({ bn: 'সঠিক পরিমাণ লিখুন।', en: 'Enter a valid amount.' })}
        </div>
      </div>

      <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-formula-title">
        <h2 id="pair-formula-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
          {t({ bn: 'রূপান্তরের সূত্র', en: 'Conversion formula' })}
        </h2>
        {isTemperature ? (
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
            {t({
              bn: `তাপমাত্রা রূপান্তরে নির্দিষ্ট গুণক নয়, সূত্র ব্যবহৃত হয়: ${tempFormula ?? ''}। উদাহরণ: 1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to} এবং 1 ${pair.to} = ${reverseOne !== null ? fmtSig(reverseOne) : '—'} ${pair.from}।`,
              en: `Temperature conversion uses a formula, not a fixed factor: ${tempFormula ?? ''}. For example: 1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to} and 1 ${pair.to} = ${reverseOne !== null ? fmtSig(reverseOne) : '—'} ${pair.from}.`,
            })}
          </p>
        ) : (
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
            {t({
              bn: `1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to}`,
              en: `1 ${pair.from} = ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to}`,
            })}
            <br />
            {t({
              bn: `1 ${pair.to} = ${reverseOne !== null ? fmtSig(reverseOne) : '—'} ${pair.from}`,
              en: `1 ${pair.to} = ${reverseOne !== null ? fmtSig(reverseOne) : '—'} ${pair.from}`,
            })}
          </p>
        )}
        <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '12px 0 0' }}>
          {t({
            bn: `${pairFromName} এবং ${pairToName} — দুটোই ${categoryLabel.bn} একক। রূপান্তরটি নির্দিষ্ট ধ্রুবকের ভিত্তিতে হিসাব করা হয়, তাই ফলাফল অনুমান নয়।`,
            en: `${pairFromName} and ${pairToName} are both units of ${categoryLabel.en.toLowerCase()}. The conversion is calculated from fixed constants, so the result is exact, not an estimate.`,
          })}
        </p>
      </section>


      {CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug) ? (
        <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-examples-title">
          <h2 id="pair-examples-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
            {t({ bn: 'বাস্তব উদাহরণ', en: 'Worked examples' })}
          </h2>
          {CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug)!.examples.map((ex, i) => (
            <p key={i} style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 10px' }}>
              {lang === 'bn' ? ex.scenarioBn : ex.scenarioEn}{' '}
              <strong>{lang === 'bn' ? ex.workBn : ex.workEn}</strong>
            </p>
          ))}
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 10px' }}>
            {lang === 'bn' ? CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug)!.useNoteBn : CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug)!.useNoteEn}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
            {t({ bn: 'সতর্কতা: ', en: 'Caution: ' })}
            {lang === 'bn' ? CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug)!.cautionBn : CONVERT_ENRICHMENT_BY_SLUG.get(pair.slug)!.cautionEn}
          </p>
        </section>
      ) : null}

      <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-units-title">
        <h2 id="pair-units-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
          {t({ bn: 'এই এককগুলো কোথায় ব্যবহৃত হয়', en: 'Where these units are used' })}
        </h2>
        {profiles.map(({ id, profile }) => {
          const def = findUnitDef(pair.category, id);
          const name = def ? (lang === 'bn' ? def.bn : def.en) : id;
          return (
            <p key={id} style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 10px' }}>
              <strong>
                {name} ({id}):
              </strong>{' '}
              {lang === 'bn' ? profile.bn : profile.en}
            </p>
          );
        })}
        {categoryNote ? (
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
            {lang === 'bn' ? categoryNote.bn : categoryNote.en}
          </p>
        ) : null}
      </section>

      <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-check-title">
        <h2 id="pair-check-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
          {t({ bn: 'নিজে হিসাব করে যাচাই করুন', en: 'Check the calculation yourself' })}
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 10px' }}>
          {isTemperature
            ? t({
                bn: `ধরুন মানটি ${fmtSig(checkValue)} ${pair.from}। সূত্রে বসালে (${tempFormula ?? ''}) ফলাফল ${checkResult !== null ? fmtSig(checkResult) : '—'} ${pair.to}। উল্টো সূত্রে এই ফলাফল বসালে আবার ${fmtSig(checkValue)} ${pair.from} ফিরে আসার কথা — না এলে বুঝবেন যোগ-বিয়োগের ধাপে ভুল হয়েছে।`,
                en: `Suppose the value is ${fmtSig(checkValue)} ${pair.from}. Putting it into the formula (${tempFormula ?? ''}) gives ${checkResult !== null ? fmtSig(checkResult) : '—'} ${pair.to}. Feeding that result into the reverse formula should return ${fmtSig(checkValue)} ${pair.from} — if it does not, the addition or subtraction step went wrong.`,
              })
            : t({
                bn: `ধরুন মানটি ${fmtSig(checkValue)} ${pair.from}। এক ${pair.from} সমান ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to} বলে গুণ করলেই পাওয়া যায় ${fmtSig(checkValue)} × ${forwardOne !== null ? fmtSig(forwardOne) : '—'} = ${checkResult !== null ? fmtSig(checkResult) : '—'} ${pair.to}। যাচাই করতে ফলাফলটিকে ${reverseOne !== null ? fmtSig(reverseOne) : '—'} দিয়ে গুণ করুন — আবার ${fmtSig(checkValue)} ${pair.from} ফিরে এলে হিসাব ঠিক আছে। ${forwardOne !== null && forwardOne > 1 ? `${pair.to} ছোট একক বলে সংখ্যাটি বড় হয়েছে, এটাই স্বাভাবিক।` : forwardOne !== null && forwardOne < 1 ? `${pair.to} বড় একক বলে সংখ্যাটি ছোট হয়েছে, এটাই স্বাভাবিক।` : ''}`,
                en: `Suppose the value is ${fmtSig(checkValue)} ${pair.from}. Since one ${pair.from} equals ${forwardOne !== null ? fmtSig(forwardOne) : '—'} ${pair.to}, multiplying gives ${fmtSig(checkValue)} × ${forwardOne !== null ? fmtSig(forwardOne) : '—'} = ${checkResult !== null ? fmtSig(checkResult) : '—'} ${pair.to}. To verify, multiply the result by ${reverseOne !== null ? fmtSig(reverseOne) : '—'} — if ${fmtSig(checkValue)} ${pair.from} comes back, the calculation is right. ${forwardOne !== null && forwardOne > 1 ? `The number grew because ${pair.to} is the smaller unit, which is expected.` : forwardOne !== null && forwardOne < 1 ? `The number shrank because ${pair.to} is the larger unit, which is expected.` : ''}`,
              })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
          {t({
            bn: `দশমিকের পর কত ঘর রাখবেন, তা কাজের ওপর নির্ভর করে: বাজারের হিসাবে দুই ঘরই যথেষ্ট, কিন্তু জমি বা ওষুধের হিসাবে বেশি ঘর রাখুন এবং শেষ ধাপের আগে গোল (রাউন্ড) করবেন না। উপরের কনভার্টারে নিজের মান বসালেই একই হিসাব সঙ্গে সঙ্গে পাওয়া যাবে।`,
            en: `How many decimal places to keep depends on the task: two places are enough for market accounts, but keep more for land or medicine, and do not round before the final step. Entering your own value in the converter above performs the same calculation instantly.`,
          })}
        </p>
      </section>

      <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-common-title">
        <h2 id="pair-common-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
          {t({ bn: 'সাধারণ মান', en: 'Common values' })}
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '8px 4px', borderBottom: '1px solid var(--line)', color: 'var(--heading)' }}>
                {pairFromName} ({pair.from})
              </th>
              <th style={{ textAlign: 'left', padding: '8px 4px', borderBottom: '1px solid var(--line)', color: 'var(--heading)' }}>
                {pairToName} ({pair.to})
              </th>
            </tr>
          </thead>
          <tbody>
            {COMMON_VALUES.map((v) => {
              const converted = convertUnit(pair.category, v, pair.from, pair.to);
              return (
                <tr key={v}>
                  <td style={{ padding: '8px 4px', borderBottom: '1px solid var(--line)', color: 'var(--ink)' }}>
                    {fmtSig(v)} {pair.from}
                  </td>
                  <td style={{ padding: '8px 4px', borderBottom: '1px solid var(--line)', color: 'var(--ink)' }}>
                    {converted !== null ? `${fmtSig(converted)} ${pair.to}` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="ev-card" style={{ marginTop: 20, padding: '18px 16px' }} aria-labelledby="pair-related-title">
        <h2 id="pair-related-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
          {t({ bn: 'সম্পর্কিত রূপান্তর', en: 'Related conversions' })}
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2, fontSize: 15 }}>
          {relatedPairs(pair).map((rel) => {
            const relFrom = findUnitDef(rel.category, rel.from);
            const relTo = findUnitDef(rel.category, rel.to);
            const relFromName = relFrom ? (lang === 'bn' ? relFrom.bn : relFrom.en) : rel.from;
            const relToName = relTo ? (lang === 'bn' ? relTo.bn : relTo.en) : rel.to;
            return (
              <li key={rel.slug}>
                <Link to={langUrl(`/convert/${rel.slug}`, lang)}>
                  {lang === 'bn' ? `${relFromName} থেকে ${relToName}` : `${relFromName} to ${relToName}`}
                </Link>
              </li>
            );
          })}
        </ul>
        <p style={{ fontSize: 15, lineHeight: 1.75, margin: '16px 0 0' }}>
          <Link to={langUrl('/tools/unit-converter', lang)} style={{ fontWeight: 600 }}>
            ← {t({ bn: 'ইউনিট কনভার্টারে ফিরে যান', en: 'Back to Unit Converter' })}
          </Link>
        </p>
      </section>
    </PageShell>
  );
}
