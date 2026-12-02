// Higher or Lower — design blueprint (first AI Mode thread,
// turn 8): split screen (top-bottom on mobile, left-right on PC);
// left card's value is shown, right card has Higher ▲ / Lower ▼
// buttons; correct → the number animates up and the right card
// moves left; current streak + high score. JSON list of 100–200
// data points.
//
// DATA (honest, verifiable public reference facts — never
// invented): country populations are UN World Population Prospects
// 2024 estimates, rounded to the nearest million; heights and
// lengths are standard reference values (metres / km); country
// areas are km² from standard atlases. Every comparison happens
// inside ONE unit group (people / metres / km / km²), so a
// population is never compared with a height. Values within 2% of
// each other are never offered as the next card (near-ties are
// skipped), and an exact tie counts as correct either way.

import { toBnDigits } from './games';

export type HLGroup = 'population' | 'height' | 'length' | 'area';

export interface HLItem {
  id: string;
  labelEn: string;
  labelBn: string;
  /** population: millions of people · height: metres · length: km · area: km². */
  value: number;
  group: HLGroup;
}

/**
 * The dataset — 200 items (62 populations ≥ 15M, 38 heights, 28
 * lengths, 72 areas ≥ 300,000 km² plus Bangladesh at 147,570 km²,
 * kept as the home country below the area cut). Populations: UN
 * WPP 2024, rounded to the nearest million. Heights/lengths/areas:
 * standard reference values. Bangla labels are the usual Bangla names.
 */
export const HIGHER_LOWER_ITEMS: readonly HLItem[] = [
  // -- Populations (millions) -------------------------------------------
  { id: 'pop-india', labelEn: 'India', labelBn: 'ভারত', value: 1450, group: 'population' },
  { id: 'pop-china', labelEn: 'China', labelBn: 'চীন', value: 1410, group: 'population' },
  { id: 'pop-usa', labelEn: 'United States', labelBn: 'যুক্তরাষ্ট্র', value: 340, group: 'population' },
  { id: 'pop-indonesia', labelEn: 'Indonesia', labelBn: 'ইন্দোনেশিয়া', value: 283, group: 'population' },
  { id: 'pop-pakistan', labelEn: 'Pakistan', labelBn: 'পাকিস্তান', value: 245, group: 'population' },
  { id: 'pop-nigeria', labelEn: 'Nigeria', labelBn: 'নাইজেরিয়া', value: 229, group: 'population' },
  { id: 'pop-brazil', labelEn: 'Brazil', labelBn: 'ব্রাজিল', value: 216, group: 'population' },
  { id: 'pop-bangladesh', labelEn: 'Bangladesh', labelBn: 'বাংলাদেশ', value: 173, group: 'population' },
  { id: 'pop-russia', labelEn: 'Russia', labelBn: 'রাশিয়া', value: 144, group: 'population' },
  { id: 'pop-ethiopia', labelEn: 'Ethiopia', labelBn: 'ইথিওপিয়া', value: 130, group: 'population' },
  { id: 'pop-mexico', labelEn: 'Mexico', labelBn: 'মেক্সিকো', value: 130, group: 'population' },
  { id: 'pop-japan', labelEn: 'Japan', labelBn: 'জাপান', value: 124, group: 'population' },
  { id: 'pop-philippines', labelEn: 'Philippines', labelBn: 'ফিলিপাইন', value: 118, group: 'population' },
  { id: 'pop-egypt', labelEn: 'Egypt', labelBn: 'মিসর', value: 115, group: 'population' },
  { id: 'pop-drcongo', labelEn: 'DR Congo', labelBn: 'কঙ্গো', value: 105, group: 'population' },
  { id: 'pop-vietnam', labelEn: 'Vietnam', labelBn: 'ভিয়েতনাম', value: 99, group: 'population' },
  { id: 'pop-iran', labelEn: 'Iran', labelBn: 'ইরান', value: 89, group: 'population' },
  { id: 'pop-turkey', labelEn: 'Turkey', labelBn: 'তুরস্ক', value: 87, group: 'population' },
  { id: 'pop-germany', labelEn: 'Germany', labelBn: 'জার্মানি', value: 85, group: 'population' },
  { id: 'pop-thailand', labelEn: 'Thailand', labelBn: 'থাইল্যান্ড', value: 72, group: 'population' },
  { id: 'pop-uk', labelEn: 'United Kingdom', labelBn: 'যুক্তরাজ্য', value: 69, group: 'population' },
  { id: 'pop-france', labelEn: 'France', labelBn: 'ফ্রান্স', value: 68, group: 'population' },
  { id: 'pop-tanzania', labelEn: 'Tanzania', labelBn: 'তানজানিয়া', value: 66, group: 'population' },
  { id: 'pop-south-africa', labelEn: 'South Africa', labelBn: 'দক্ষিণ আফ্রিকা', value: 64, group: 'population' },
  { id: 'pop-italy', labelEn: 'Italy', labelBn: 'ইতালি', value: 59, group: 'population' },
  { id: 'pop-kenya', labelEn: 'Kenya', labelBn: 'কেনিয়া', value: 56, group: 'population' },
  { id: 'pop-myanmar', labelEn: 'Myanmar', labelBn: 'মিয়ানমার', value: 55, group: 'population' },
  { id: 'pop-colombia', labelEn: 'Colombia', labelBn: 'কলম্বিয়া', value: 53, group: 'population' },
  { id: 'pop-south-korea', labelEn: 'South Korea', labelBn: 'দক্ষিণ কোরিয়া', value: 52, group: 'population' },
  { id: 'pop-sudan', labelEn: 'Sudan', labelBn: 'সুদান', value: 51, group: 'population' },
  { id: 'pop-uganda', labelEn: 'Uganda', labelBn: 'উগান্ডা', value: 50, group: 'population' },
  { id: 'pop-spain', labelEn: 'Spain', labelBn: 'স্পেন', value: 49, group: 'population' },
  { id: 'pop-argentina', labelEn: 'Argentina', labelBn: 'আর্জেন্টিনা', value: 46, group: 'population' },
  { id: 'pop-algeria', labelEn: 'Algeria', labelBn: 'আলজেরিয়া', value: 46, group: 'population' },
  { id: 'pop-iraq', labelEn: 'Iraq', labelBn: 'ইরাক', value: 46, group: 'population' },
  { id: 'pop-canada', labelEn: 'Canada', labelBn: 'কানাডা', value: 40, group: 'population' },
  { id: 'pop-morocco', labelEn: 'Morocco', labelBn: 'মরক্কো', value: 38, group: 'population' },
  { id: 'pop-angola', labelEn: 'Angola', labelBn: 'অ্যাঙ্গোলা', value: 37, group: 'population' },
  { id: 'pop-uzbekistan', labelEn: 'Uzbekistan', labelBn: 'উজবেকিস্তান', value: 36, group: 'population' },
  { id: 'pop-malaysia', labelEn: 'Malaysia', labelBn: 'মালয়েশিয়া', value: 35, group: 'population' },
  { id: 'pop-ghana', labelEn: 'Ghana', labelBn: 'ঘানা', value: 35, group: 'population' },
  { id: 'pop-yemen', labelEn: 'Yemen', labelBn: 'ইয়েমেন', value: 35, group: 'population' },
  { id: 'pop-mozambique', labelEn: 'Mozambique', labelBn: 'মোজাম্বিক', value: 34, group: 'population' },
  { id: 'pop-nepal', labelEn: 'Nepal', labelBn: 'নেপাল', value: 31, group: 'population' },
  { id: 'pop-venezuela', labelEn: 'Venezuela', labelBn: 'ভেনেজুয়েলা', value: 29, group: 'population' },
  { id: 'pop-niger', labelEn: 'Niger', labelBn: 'নাইজার', value: 28, group: 'population' },
  { id: 'pop-australia', labelEn: 'Australia', labelBn: 'অস্ট্রেলিয়া', value: 27, group: 'population' },
  { id: 'pop-north-korea', labelEn: 'North Korea', labelBn: 'উত্তর কোরিয়া', value: 26, group: 'population' },
  { id: 'pop-taiwan', labelEn: 'Taiwan', labelBn: 'তাইওয়ান', value: 24, group: 'population' },
  { id: 'pop-burkina-faso', labelEn: 'Burkina Faso', labelBn: 'বুরকিনা ফাসো', value: 24, group: 'population' },
  { id: 'pop-mali', labelEn: 'Mali', labelBn: 'মালি', value: 24, group: 'population' },
  { id: 'pop-sri-lanka', labelEn: 'Sri Lanka', labelBn: 'শ্রীলঙ্কা', value: 23, group: 'population' },
  { id: 'pop-chile', labelEn: 'Chile', labelBn: 'চিলি', value: 20, group: 'population' },
  { id: 'pop-kazakhstan', labelEn: 'Kazakhstan', labelBn: 'কাজাখস্তান', value: 20, group: 'population' },
  { id: 'pop-romania', labelEn: 'Romania', labelBn: 'রোমানিয়া', value: 19, group: 'population' },
  { id: 'pop-netherlands', labelEn: 'Netherlands', labelBn: 'নেদারল্যান্ডস', value: 18, group: 'population' },
  { id: 'pop-ecuador', labelEn: 'Ecuador', labelBn: 'ইকুয়েডর', value: 18, group: 'population' },
  { id: 'pop-guatemala', labelEn: 'Guatemala', labelBn: 'গুয়াতেমালা', value: 18, group: 'population' },
  { id: 'pop-senegal', labelEn: 'Senegal', labelBn: 'সেনেগাল', value: 18, group: 'population' },
  { id: 'pop-cambodia', labelEn: 'Cambodia', labelBn: 'কম্বোডিয়া', value: 17, group: 'population' },
  { id: 'pop-zimbabwe', labelEn: 'Zimbabwe', labelBn: 'জিম্বাবুয়ে', value: 17, group: 'population' },
  { id: 'pop-guinea', labelEn: 'Guinea', labelBn: 'গিনি', value: 15, group: 'population' },
  // -- Heights (metres) -----------------------------------------------------
  { id: 'h-everest', labelEn: 'Mount Everest', labelBn: 'মাউন্ট এভারেস্ট', value: 8849, group: 'height' },
  { id: 'h-k2', labelEn: 'K2', labelBn: 'কে-টু', value: 8611, group: 'height' },
  { id: 'h-kangchenjunga', labelEn: 'Kangchenjunga', labelBn: 'কাঞ্চনজঙ্ঘা', value: 8586, group: 'height' },
  { id: 'h-lhotse', labelEn: 'Lhotse', labelBn: 'লোৎসে', value: 8516, group: 'height' },
  { id: 'h-makalu', labelEn: 'Makalu', labelBn: 'মাকালু', value: 8485, group: 'height' },
  { id: 'h-cho-oyu', labelEn: 'Cho Oyu', labelBn: 'চো ওইয়ু', value: 8188, group: 'height' },
  { id: 'h-dhaulagiri', labelEn: 'Dhaulagiri', labelBn: 'ধবলগিরি', value: 8167, group: 'height' },
  { id: 'h-manaslu', labelEn: 'Manaslu', labelBn: 'মানাসলু', value: 8163, group: 'height' },
  { id: 'h-nanga-parbat', labelEn: 'Nanga Parbat', labelBn: 'নাঙ্গা পর্বত', value: 8126, group: 'height' },
  { id: 'h-annapurna', labelEn: 'Annapurna', labelBn: 'অন্নপূর্ণা', value: 8091, group: 'height' },
  { id: 'h-aconcagua', labelEn: 'Aconcagua', labelBn: 'আকোঙ্কাগুয়া', value: 6961, group: 'height' },
  { id: 'h-denali', labelEn: 'Denali', labelBn: 'ডেনালি', value: 6190, group: 'height' },
  { id: 'h-kilimanjaro', labelEn: 'Kilimanjaro', labelBn: 'কিলিমাঞ্জারো', value: 5895, group: 'height' },
  { id: 'h-elbrus', labelEn: 'Mount Elbrus', labelBn: 'এলব্রুস', value: 5642, group: 'height' },
  { id: 'h-kenya', labelEn: 'Mount Kenya', labelBn: 'কেনিয়া পর্বত', value: 5199, group: 'height' },
  { id: 'h-mont-blanc', labelEn: 'Mont Blanc', labelBn: 'মঁ ব্লঁ', value: 4808, group: 'height' },
  { id: 'h-whitney', labelEn: 'Mount Whitney', labelBn: 'হুইটনি পর্বত', value: 4421, group: 'height' },
  { id: 'h-rainier', labelEn: 'Mount Rainier', labelBn: 'রেইনিয়ার পর্বত', value: 4392, group: 'height' },
  { id: 'h-fuji', labelEn: 'Mount Fuji', labelBn: 'ফুজি পর্বত', value: 3776, group: 'height' },
  { id: 'h-burj-khalifa', labelEn: 'Burj Khalifa', labelBn: 'বুর্জ খলিফা', value: 828, group: 'height' },
  { id: 'h-merdeka', labelEn: 'Merdeka 118', labelBn: 'মেরডেকা ১১৮', value: 679, group: 'height' },
  { id: 'h-shanghai-tower', labelEn: 'Shanghai Tower', labelBn: 'সাংহাই টাওয়ার', value: 632, group: 'height' },
  { id: 'h-abraj', labelEn: 'Abraj Al-Bait Clock Tower', labelBn: 'আবরাজ আল-বাইত', value: 601, group: 'height' },
  { id: 'h-ping-an', labelEn: 'Ping An Finance Centre', labelBn: 'পিং আন ফাইন্যান্স সেন্টার', value: 599, group: 'height' },
  { id: 'h-lotte', labelEn: 'Lotte World Tower', labelBn: 'লোটে ওয়ার্ল্ড টাওয়ার', value: 555, group: 'height' },
  { id: 'h-cn-tower', labelEn: 'CN Tower', labelBn: 'সিএন টাওয়ার', value: 553, group: 'height' },
  { id: 'h-one-wtc', labelEn: 'One World Trade Center', labelBn: 'ওয়ান ওয়ার্ল্ড ট্রেড সেন্টার', value: 541, group: 'height' },
  { id: 'h-eiffel', labelEn: 'Eiffel Tower', labelBn: 'আইফেল টাওয়ার', value: 330, group: 'height' },
  { id: 'h-gateway-arch', labelEn: 'Gateway Arch', labelBn: 'গেটওয়ে আর্চ', value: 192, group: 'height' },
  { id: 'h-space-needle', labelEn: 'Space Needle', labelBn: 'স্পেস নিডল', value: 184, group: 'height' },
  { id: 'h-sagrada', labelEn: 'Sagrada Família', labelBn: 'সাগ্রাদা ফামিলিয়া', value: 172, group: 'height' },
  { id: 'h-washington-monument', labelEn: 'Washington Monument', labelBn: 'ওয়াশিংটন মনুমেন্ট', value: 169, group: 'height' },
  { id: 'h-cologne', labelEn: 'Cologne Cathedral', labelBn: 'কোলন ক্যাথেড্রাল', value: 157, group: 'height' },
  { id: 'h-great-pyramid', labelEn: 'Great Pyramid of Giza', labelBn: 'গিজার বড় পিরামিড', value: 139, group: 'height' },
  { id: 'h-big-ben', labelEn: 'Big Ben (Elizabeth Tower)', labelBn: 'বিগ বেন', value: 96, group: 'height' },
  { id: 'h-liberty', labelEn: 'Statue of Liberty', labelBn: 'স্ট্যাচু অব লিবার্টি', value: 93, group: 'height' },
  { id: 'h-taj', labelEn: 'Taj Mahal', labelBn: 'তাজমহল', value: 73, group: 'height' },
  { id: 'h-opera', labelEn: 'Sydney Opera House', labelBn: 'সিডনি অপেরা হাউস', value: 65, group: 'height' },
  // -- Lengths (km) ---------------------------------------------------------
  { id: 'l-great-wall', labelEn: 'Great Wall of China', labelBn: 'চীনের মহাপ্রাচীর', value: 21196, group: 'length' },
  { id: 'l-nile', labelEn: 'Nile River', labelBn: 'নীল নদ', value: 6650, group: 'length' },
  { id: 'l-amazon', labelEn: 'Amazon River', labelBn: 'আমাজন নদী', value: 6400, group: 'length' },
  { id: 'l-yangtze', labelEn: 'Yangtze River', labelBn: 'ইয়াংসি নদী', value: 6300, group: 'length' },
  { id: 'l-mississippi', labelEn: 'Mississippi River', labelBn: 'মিসিসিপি নদী', value: 6275, group: 'length' },
  { id: 'l-yenisei', labelEn: 'Yenisei River', labelBn: 'ইয়েনিসি নদী', value: 5539, group: 'length' },
  { id: 'l-yellow', labelEn: 'Yellow River', labelBn: 'হলুদ নদী', value: 5464, group: 'length' },
  { id: 'l-ob', labelEn: 'Ob River', labelBn: 'ওব নদী', value: 5410, group: 'length' },
  { id: 'l-parana', labelEn: 'Paraná River', labelBn: 'পারানা নদী', value: 4880, group: 'length' },
  { id: 'l-congo', labelEn: 'Congo River', labelBn: 'কঙ্গো নদী', value: 4700, group: 'length' },
  { id: 'l-mekong', labelEn: 'Mekong River', labelBn: 'মেকং নদী', value: 4350, group: 'length' },
  { id: 'l-lena', labelEn: 'Lena River', labelBn: 'লেনা নদী', value: 4294, group: 'length' },
  { id: 'l-mackenzie', labelEn: 'Mackenzie River', labelBn: 'ম্যাকেঞ্জি নদী', value: 4241, group: 'length' },
  { id: 'l-niger', labelEn: 'Niger River', labelBn: 'নাইজার নদী', value: 4180, group: 'length' },
  { id: 'l-volga', labelEn: 'Volga River', labelBn: 'ভলগা নদী', value: 3645, group: 'length' },
  { id: 'l-indus', labelEn: 'Indus River', labelBn: 'সিন্ধু নদ', value: 3180, group: 'length' },
  { id: 'l-brahmaputra', labelEn: 'Brahmaputra River', labelBn: 'ব্রহ্মপুত্র নদ', value: 3100, group: 'length' },
  { id: 'l-danube', labelEn: 'Danube River', labelBn: 'দানিয়ুব নদী', value: 2850, group: 'length' },
  { id: 'l-ganges', labelEn: 'Ganges River', labelBn: 'গঙ্গা নদী', value: 2525, group: 'length' },
  { id: 'l-murray', labelEn: 'Murray River', labelBn: 'মারে নদী', value: 2508, group: 'length' },
  { id: 'l-danyang', labelEn: 'Danyang–Kunshan Grand Bridge', labelBn: 'দানইয়াং-কুনশান সেতু', value: 164.8, group: 'length' },
  { id: 'l-hzmb', labelEn: 'Hong Kong–Zhuhai–Macau Bridge', labelBn: 'হংকং-জুহাই-ম্যাকাও সেতু', value: 55, group: 'length' },
  { id: 'l-channel', labelEn: 'Channel Tunnel', labelBn: 'চ্যানেল টানেল', value: 50.5, group: 'length' },
  { id: 'l-pontchartrain', labelEn: 'Lake Pontchartrain Causeway', labelBn: 'পনচারট্রেন সেতু', value: 38.4, group: 'length' },
  { id: 'l-padma', labelEn: 'Padma Bridge', labelBn: 'পদ্মা সেতু', value: 6.15, group: 'length' },
  { id: 'l-jamuna', labelEn: 'Jamuna Bridge', labelBn: 'যমুনা সেতু', value: 4.8, group: 'length' },
  { id: 'l-akashi', labelEn: 'Akashi Kaikyo Bridge', labelBn: 'আকাশি কাইকিও সেতু', value: 3.9, group: 'length' },
  { id: 'l-golden-gate', labelEn: 'Golden Gate Bridge', labelBn: 'গোল্ডেন গেট সেতু', value: 2.7, group: 'length' },
  // -- Areas (km²) ----------------------------------------------------------
  { id: 'a-russia', labelEn: 'Russia', labelBn: 'রাশিয়া', value: 17098246, group: 'area' },
  { id: 'a-canada', labelEn: 'Canada', labelBn: 'কানাডা', value: 9984670, group: 'area' },
  { id: 'a-china', labelEn: 'China', labelBn: 'চীন', value: 9596961, group: 'area' },
  { id: 'a-usa', labelEn: 'United States', labelBn: 'যুক্তরাষ্ট্র', value: 9525067, group: 'area' },
  { id: 'a-brazil', labelEn: 'Brazil', labelBn: 'ব্রাজিল', value: 8514877, group: 'area' },
  { id: 'a-australia', labelEn: 'Australia', labelBn: 'অস্ট্রেলিয়া', value: 7692024, group: 'area' },
  { id: 'a-india', labelEn: 'India', labelBn: 'ভারত', value: 3287263, group: 'area' },
  { id: 'a-argentina', labelEn: 'Argentina', labelBn: 'আর্জেন্টিনা', value: 2780400, group: 'area' },
  { id: 'a-kazakhstan', labelEn: 'Kazakhstan', labelBn: 'কাজাখস্তান', value: 2724900, group: 'area' },
  { id: 'a-algeria', labelEn: 'Algeria', labelBn: 'আলজেরিয়া', value: 2381741, group: 'area' },
  { id: 'a-drcongo', labelEn: 'DR Congo', labelBn: 'কঙ্গো', value: 2344858, group: 'area' },
  { id: 'a-saudi', labelEn: 'Saudi Arabia', labelBn: 'সৌদি আরব', value: 2149690, group: 'area' },
  { id: 'a-mexico', labelEn: 'Mexico', labelBn: 'মেক্সিকো', value: 1964375, group: 'area' },
  { id: 'a-indonesia', labelEn: 'Indonesia', labelBn: 'ইন্দোনেশিয়া', value: 1904569, group: 'area' },
  { id: 'a-sudan', labelEn: 'Sudan', labelBn: 'সুদান', value: 1861484, group: 'area' },
  { id: 'a-libya', labelEn: 'Libya', labelBn: 'লিবিয়া', value: 1759540, group: 'area' },
  { id: 'a-iran', labelEn: 'Iran', labelBn: 'ইরান', value: 1648195, group: 'area' },
  { id: 'a-mongolia', labelEn: 'Mongolia', labelBn: 'মঙ্গোলিয়া', value: 1564116, group: 'area' },
  { id: 'a-peru', labelEn: 'Peru', labelBn: 'পেরু', value: 1285216, group: 'area' },
  { id: 'a-chad', labelEn: 'Chad', labelBn: 'চাদ', value: 1284000, group: 'area' },
  { id: 'a-niger', labelEn: 'Niger', labelBn: 'নাইজার', value: 1267000, group: 'area' },
  { id: 'a-angola', labelEn: 'Angola', labelBn: 'অ্যাঙ্গোলা', value: 1246700, group: 'area' },
  { id: 'a-mali', labelEn: 'Mali', labelBn: 'মালি', value: 1240192, group: 'area' },
  { id: 'a-south-africa', labelEn: 'South Africa', labelBn: 'দক্ষিণ আফ্রিকা', value: 1221037, group: 'area' },
  { id: 'a-colombia', labelEn: 'Colombia', labelBn: 'কলম্বিয়া', value: 1141748, group: 'area' },
  { id: 'a-ethiopia', labelEn: 'Ethiopia', labelBn: 'ইথিওপিয়া', value: 1104300, group: 'area' },
  { id: 'a-bolivia', labelEn: 'Bolivia', labelBn: 'বলিভিয়া', value: 1098581, group: 'area' },
  { id: 'a-mauritania', labelEn: 'Mauritania', labelBn: 'মৌরিতানিয়া', value: 1030700, group: 'area' },
  { id: 'a-egypt', labelEn: 'Egypt', labelBn: 'মিসর', value: 1002450, group: 'area' },
  { id: 'a-tanzania', labelEn: 'Tanzania', labelBn: 'তানজানিয়া', value: 945087, group: 'area' },
  { id: 'a-nigeria', labelEn: 'Nigeria', labelBn: 'নাইজেরিয়া', value: 923768, group: 'area' },
  { id: 'a-venezuela', labelEn: 'Venezuela', labelBn: 'ভেনেজুয়েলা', value: 916445, group: 'area' },
  { id: 'a-pakistan', labelEn: 'Pakistan', labelBn: 'পাকিস্তান', value: 881913, group: 'area' },
  { id: 'a-namibia', labelEn: 'Namibia', labelBn: 'নামিবিয়া', value: 825615, group: 'area' },
  { id: 'a-mozambique', labelEn: 'Mozambique', labelBn: 'মোজাম্বিক', value: 801590, group: 'area' },
  { id: 'a-turkey', labelEn: 'Turkey', labelBn: 'তুরস্ক', value: 783562, group: 'area' },
  { id: 'a-chile', labelEn: 'Chile', labelBn: 'চিলি', value: 756102, group: 'area' },
  { id: 'a-zambia', labelEn: 'Zambia', labelBn: 'জাম্বিয়া', value: 752612, group: 'area' },
  { id: 'a-myanmar', labelEn: 'Myanmar', labelBn: 'মিয়ানমার', value: 676578, group: 'area' },
  { id: 'a-afghanistan', labelEn: 'Afghanistan', labelBn: 'আফগানিস্তান', value: 652867, group: 'area' },
  { id: 'a-somalia', labelEn: 'Somalia', labelBn: 'সোমালিয়া', value: 637657, group: 'area' },
  { id: 'a-central-african', labelEn: 'Central African Republic', labelBn: 'মধ্য আফ্রিকান প্রজাতন্ত্র', value: 622984, group: 'area' },
  { id: 'a-south-sudan', labelEn: 'South Sudan', labelBn: 'দক্ষিণ সুদান', value: 619745, group: 'area' },
  { id: 'a-ukraine', labelEn: 'Ukraine', labelBn: 'ইউক্রেন', value: 603550, group: 'area' },
  { id: 'a-madagascar', labelEn: 'Madagascar', labelBn: 'মাদাগাস্কার', value: 587041, group: 'area' },
  { id: 'a-botswana', labelEn: 'Botswana', labelBn: 'বতসোয়ানা', value: 581730, group: 'area' },
  { id: 'a-kenya', labelEn: 'Kenya', labelBn: 'কেনিয়া', value: 580876, group: 'area' },
  { id: 'a-yemen', labelEn: 'Yemen', labelBn: 'ইয়েমেন', value: 527968, group: 'area' },
  { id: 'a-thailand', labelEn: 'Thailand', labelBn: 'থাইল্যান্ড', value: 513120, group: 'area' },
  { id: 'a-spain', labelEn: 'Spain', labelBn: 'স্পেন', value: 505990, group: 'area' },
  { id: 'a-turkmenistan', labelEn: 'Turkmenistan', labelBn: 'তুর্কমেনিস্তান', value: 488100, group: 'area' },
  { id: 'a-cameroon', labelEn: 'Cameroon', labelBn: 'ক্যামেরুন', value: 475442, group: 'area' },
  { id: 'a-papua', labelEn: 'Papua New Guinea', labelBn: 'পাপুয়া নিউ গিনি', value: 462840, group: 'area' },
  { id: 'a-sweden', labelEn: 'Sweden', labelBn: 'সুইডেন', value: 450295, group: 'area' },
  { id: 'a-uzbekistan', labelEn: 'Uzbekistan', labelBn: 'উজবেকিস্তান', value: 447400, group: 'area' },
  { id: 'a-morocco', labelEn: 'Morocco', labelBn: 'মরক্কো', value: 446550, group: 'area' },
  { id: 'a-iraq', labelEn: 'Iraq', labelBn: 'ইরাক', value: 438317, group: 'area' },
  { id: 'a-paraguay', labelEn: 'Paraguay', labelBn: 'প্যারাগুয়ে', value: 406752, group: 'area' },
  { id: 'a-zimbabwe', labelEn: 'Zimbabwe', labelBn: 'জিম্বাবুয়ে', value: 390757, group: 'area' },
  { id: 'a-japan', labelEn: 'Japan', labelBn: 'জাপান', value: 377975, group: 'area' },
  { id: 'a-germany', labelEn: 'Germany', labelBn: 'জার্মানি', value: 357588, group: 'area' },
  { id: 'a-congo-rep', labelEn: 'Republic of Congo', labelBn: 'কঙ্গো প্রজাতন্ত্র', value: 342000, group: 'area' },
  { id: 'a-finland', labelEn: 'Finland', labelBn: 'ফিনল্যান্ড', value: 338424, group: 'area' },
  { id: 'a-vietnam', labelEn: 'Vietnam', labelBn: 'ভিয়েতনাম', value: 331212, group: 'area' },
  { id: 'a-malaysia', labelEn: 'Malaysia', labelBn: 'মালয়েশিয়া', value: 330803, group: 'area' },
  { id: 'a-norway', labelEn: 'Norway', labelBn: 'নরওয়ে', value: 323802, group: 'area' },
  { id: 'a-ivory-coast', labelEn: 'Ivory Coast', labelBn: 'আইভরি কোস্ট', value: 322463, group: 'area' },
  { id: 'a-poland', labelEn: 'Poland', labelBn: 'পোল্যান্ড', value: 312679, group: 'area' },
  { id: 'a-oman', labelEn: 'Oman', labelBn: 'ওমান', value: 309500, group: 'area' },
  { id: 'a-italy', labelEn: 'Italy', labelBn: 'ইতালি', value: 301340, group: 'area' },
  { id: 'a-philippines', labelEn: 'Philippines', labelBn: 'ফিলিপাইন', value: 300000, group: 'area' },
  { id: 'a-bangladesh', labelEn: 'Bangladesh', labelBn: 'বাংলাদেশ', value: 147570, group: 'area' },
];

export const HL_GROUP_LABEL: Record<HLGroup, { en: string; bn: string }> = {
  population: { en: 'Population', bn: 'জনসংখ্যা' },
  height: { en: 'Height', bn: 'উচ্চতা' },
  length: { en: 'Length', bn: 'দৈর্ঘ্য' },
  area: { en: 'Area', bn: 'আয়তন' },
};

/** Human-readable value with its unit. */
export function formatHLValue(item: HLItem, lang: 'bn' | 'en'): string {
  const bn = lang === 'bn';
  // Bangla digits for an already-formatted string ("8,849", "1.45").
  const bnStr = (s: string): string =>
    s.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const num = (v: number): string => {
    const s = v.toLocaleString('en-US');
    return bn ? bnStr(s) : s;
  };
  switch (item.group) {
    case 'population': {
      // English uses billion for ≥ 1,000M; Bangla uses crore
      // (1 crore = 10 million) for every large value.
      if (!bn && item.value >= 1000) {
        const b = item.value / 1000;
        const s = b % 1 === 0 ? String(b) : b.toFixed(2);
        return `${s} billion people`;
      }
      // 1 crore = 10 million, so millions ÷ 10 = crore.
      if (item.value >= 10) {
        const c = item.value / 10;
        const s = c % 1 === 0 ? String(c) : c.toFixed(1);
        return bn ? `${bnStr(s)} কোটি মানুষ` : `${item.value} million people`;
      }
      return bn ? `${toBnDigits(item.value)} মিলিয়ন মানুষ` : `${item.value} million people`;
    }
    case 'height':
      return bn ? `${num(item.value)} মিটার` : `${num(item.value)} m`;
    case 'length': {
      if (item.value < 1) {
        const m = Math.round(item.value * 1000);
        return bn ? `${toBnDigits(m)} মিটার` : `${m} m`;
      }
      return bn ? `${num(item.value)} কিমি` : `${num(item.value)} km`;
    }
    case 'area':
      return bn ? `${num(item.value)} বর্গকিমি` : `${num(item.value)} km²`;
  }
}

export type HLGuess = 'higher' | 'lower';

/**
 * Judge a guess. An exact tie counts as correct either way (the
 * dataset avoids near-ties, but rounding can still produce one).
 */
export function judgeHLGuess(current: number, next: number, guess: HLGuess): boolean {
  if (next === current) return true;
  return guess === 'higher' ? next > current : next < current;
}

/**
 * Pick the next card: same unit group, not used yet, and at least
 * 2% away from the current value (near-ties are never offered).
 * Returns null when the group is exhausted (the page then starts a
 * new group).
 */
export function pickNextHLItem(
  current: HLItem,
  usedIds: ReadonlySet<string>,
  rng: () => number = Math.random,
): HLItem | null {
  const pool = HIGHER_LOWER_ITEMS.filter(
    (i) =>
      i.group === current.group &&
      i.id !== current.id &&
      !usedIds.has(i.id) &&
      Math.abs(i.value - current.value) / current.value > 0.02,
  );
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)];
}

/** A random first card. */
export function pickFirstHLItem(rng: () => number = Math.random): HLItem {
  return HIGHER_LOWER_ITEMS[Math.floor(rng() * HIGHER_LOWER_ITEMS.length)];
}

export const HIGHER_LOWER_BEST_KEY = 'eduvelto_higherlower_best';

export function loadHigherLowerBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(HIGHER_LOWER_BEST_KEY);
    const v = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveHigherLowerBest(streak: number): void {
  try {
    if (typeof window === 'undefined') return;
    if (streak > loadHigherLowerBest()) {
      window.localStorage.setItem(HIGHER_LOWER_BEST_KEY, String(streak));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — the page labels it as Eduvelto's scale).
 */
export function higherLowerPercentile(streak: number): number {
  if (streak >= 25) return 99;
  if (streak >= 18) return 95;
  if (streak >= 12) return 90;
  if (streak >= 8) return 80;
  if (streak >= 5) return 70;
  if (streak >= 3) return 60;
  return 50;
}

export function higherLowerShareText(streak: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `🔼🔽 Eduvelto বেশি না কম — আমার ধারাবাহিক স্কোর ${toBnDigits(streak)}!\nসেরা: ${toBnDigits(best)}\nআপনি কতদূর যেতে পারবেন? খেলুন: eduvelto.com/games/higher-or-lower`;
  }
  return `🔼🔽 Eduvelto Higher or Lower — my streak is ${streak}!\nBest: ${best}\nHow far can you go? Play: eduvelto.com/games/higher-or-lower`;
}
