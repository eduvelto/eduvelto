// "আমার জীবন" — visual idle-tycoon life simulator (2 Dec 2026,
// owner order). REBUILT exactly from the Google AI Mode code
// (recovered verbatim in the spec file — see src/lib/amarJibon.ts).
// The old text-story version is gone: /games/life 301s here.
//
// The game itself uses the CODE's palette and CSS inside the
// 600px game container (classes prefixed aj-* so they never touch
// the site chrome); the site header/nav/footer stay Eduvelto's
// standard chrome, as on other game pages.
//
// All CSS values are the recovered code values (second-link read,
// 2 Dec 18:39). Canvas drawing positions the code left unspecified
// (hut roof, house windows, shop awning/text, cloud circles) are
// filled with plain geometry in the code's palette and flagged in
// the verification report.
//
// No login, no Firestore — the life lives in localStorage under
// 'eduvelto_real_life_v1'. A downfall is never a game over.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  AMAR_BUSINESSES,
  AMAR_HOMES,
  AMAR_SKY,
  AMAR_WEATHER_LABEL,
  SHARE_COPIED_ALERT,
  ageOf,
  applyEvent,
  businessIcon,
  buyBusiness,
  buyCost,
  buyHome,
  careParents,
  clickEarn,
  currency,
  donate,
  formatNum,
  incomePerSec,
  levelTitle,
  loadAmarGame,
  marry,
  num,
  payDebt,
  pickRandomEvent,
  raiseChild,
  reputationTitle,
  requiredXP,
  saveAmarGame,
  shareText,
  tick,
  totalBusinesses,
  workClick,
  type AmarEventDef,
  type AmarLang,
  type AmarState,
  type AmarTab,
} from '../../lib/amarJibon';

// ---------------------------------------------------------------------------
// UI strings — the code is BN; the EN version mirrors it with the same
// values (same costs, same gates, same formulas).
// ---------------------------------------------------------------------------

interface UiStrings {
  intro: string;
  money: string;
  income: string;
  happiness: string;
  respect: string;
  work: (earn: string) => string;
  tabBusiness: string;
  tabFamily: string;
  tabHome: string;
  tabCountry: string;
  lockedLevel: (lvl: string) => string;
  incomeLine: (inc: string) => string;
  buy: (cost: string) => string;
  lockedBtn: string;
  parentsTitle: string;
  parentsDesc: string;
  parentsBtn: string;
  marryTitle: string;
  marriedText: string;
  marryNeed: string;
  marryBtn: string;
  marryDone: string;
  childrenTitle: (n: string) => string;
  childrenNeedMarry: string;
  childrenDesc: string;
  childrenBtn: string;
  homeBonus: (bonus: string) => string;
  bought: string;
  currentHome: string;
  debtTitle: string;
  debtLine: (debt: string) => string;
  donateSchoolTitle: string;
  donateSchoolDesc: string;
  donateSchoolBtn: string;
  donateClinicTitle: string;
  donateClinicDesc: string;
  donateClinicBtn: string;
  countryTitle: string;
  respectLine: (title: string) => string;
  diaryTitle: string;
  modalDefaultTitle: string;
  modalDefaultDesc: string;
  modalAction: string;
  shareBtn: string;
  debtLabel: (debt: string) => string;
  loading: string;
  footerNote: string;
  allGames: string;
  personMe: string;
  personParents: string;
  personPartner: string;
  personChild: string;
  shopLabel: string;
  shareTitle: string;
}

const STR: Record<AmarLang, UiStrings> = {
  bn: {
    intro:
      'ছোট চায়ের দোকান থেকে সাম্রাজ্য — প্রতি সেকেন্ডে আয় করুন, বাবা-মায়ের সেবা করুন, বিয়ে করুন, সন্তান লালন করুন, বাড়ি কিনুন আর দেশের সেবা করুন। বিপদ আসবে, কিন্তু হাল ছাড়া যাবে না।',
    money: '💰 টাকা',
    income: '⚡ আয়/সেকেন্ড',
    happiness: '❤️ সুখ ও স্বাস্থ্য',
    respect: '⭐ সম্মান',
    work: (earn) => `💪 পরিশ্রম করুন (+৳${earn})`,
    tabBusiness: '💼 কাজ ও ব্যবসা',
    tabFamily: '👨‍👩‍👧‍👦 পরিবার ও সংসার',
    tabHome: '🏡 বাড়ি ও সম্পদ',
    tabCountry: '🇧🇩 সমাজ ও দেশ',
    lockedLevel: (lvl) => `🔒 লেভেল ${lvl} প্রয়োজন`,
    incomeLine: (inc) => `আয়: +৳${inc}/সেকেন্ড`,
    buy: (cost) => `কিনুন ৳${cost}`,
    lockedBtn: 'লক করা',
    parentsTitle: '👴👵 মা-বাবার সেবা ও ওষুধ',
    parentsDesc: 'মা-বাবার খোঁজ নিন ও উপহার দিন (+১০% সুখ, +৫ সম্মান)',
    parentsBtn: 'সেবা করুন ৳৩০০',
    marryTitle: '💍 বিয়ে ও সংসার শুরু',
    marriedText: '✅ আপনি বিবাহিত ও সুখী সংসার করছেন',
    marryNeed: 'লেভেল ১০ ও ৳১০,০০০ প্রয়োজন',
    marryBtn: 'বিয়ে করুন ৳১০,০০০',
    marryDone: 'সম্পন্ন',
    childrenTitle: (n) => `👶 সন্তান ও পড়াশোনা (${n} জন)`,
    childrenNeedMarry: 'আগে বিয়ে করুন',
    childrenDesc: 'সন্তানের ভবিষ্যৎ গড়ুন (+১৫% সুখ, +১০ সম্মান)',
    childrenBtn: 'সন্তান লালন ৳১৫,০০০',
    homeBonus: (bonus) => `পারিবারিক সুখ বোনাস: +${bonus}%`,
    bought: 'কেনা হয়েছে',
    currentHome: '(বর্তমান)',
    debtTitle: '💳 ঋণ পরিশোধ করুন',
    debtLine: (debt) => `বর্তমান ঋণ: ৳${debt}`,
    donateSchoolTitle: '🏫 গ্রামের স্কুল ও লাইব্রেরিতে দান',
    donateSchoolDesc: 'শিক্ষার উন্নয়নে অবদান রাখুন (+২০ সম্মান, +১০০ XP)',
    donateSchoolBtn: 'দান করুন ৳৫,০০০',
    donateClinicTitle: '🏥 দাতব্য চিকিৎসালয় প্রতিষ্ঠা',
    donateClinicDesc: 'গরিব মানুষের বিনামূল্যে চিকিৎসা (+১০০ সম্মান, +১০০০ XP)',
    donateClinicBtn: 'দান করুন ৳১ লক্ষ',
    countryTitle: '🇧🇩 দেশের অর্থনীতিতে অবদান',
    respectLine: (title) => `বর্তমান সামাজিক সম্মান: ⭐ ${title}`,
    diaryTitle: '📖 জীবনের ডায়েরি',
    modalDefaultTitle: 'জীবনের কঠিন পরীক্ষা!',
    modalDefaultDesc: 'বিবরণ',
    modalAction: 'পরিস্থিতি সামাল দিন',
    shareBtn: '📤 জীবনের গল্প শেয়ার করুন',
    debtLabel: (debt) => `ঋণ: ৳${debt}`,
    loading: 'জীবন লোড হচ্ছে…',
    footerNote:
      'আপনার অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে — গেম বন্ধ করলেও ব্যবসা থেকে আয় জমতে থাকে।',
    allGames: 'সব গেম',
    personMe: 'আমি',
    personParents: 'বাবা-মা',
    personPartner: 'সঙ্গী',
    personChild: 'সন্তান',
    shopLabel: 'আমার ব্যবসা',
    shareTitle: 'আমার জীবন - Eduvelto',
  },
  en: {
    intro:
      'From a small tea shop to an empire — earn every second, care for your parents, marry, raise children, buy a home and serve the country. Hard times will come, but never give up.',
    money: '💰 Cash',
    income: '⚡ Income/sec',
    happiness: '❤️ Happiness',
    respect: '⭐ Respect',
    work: (earn) => `💪 Work Hard (+$${earn})`,
    tabBusiness: '💼 Work & Biz',
    tabFamily: '👨‍👩‍👧‍👦 Family',
    tabHome: '🏡 Property',
    tabCountry: '🇧🇩 Society',
    lockedLevel: (lvl) => `🔒 Level ${lvl} needed`,
    incomeLine: (inc) => `Income: +$${inc}/second`,
    buy: (cost) => `Buy for $${cost}`,
    lockedBtn: 'Locked',
    parentsTitle: '👴👵 Care & Medicine for Parents',
    parentsDesc: 'Check on your parents and give gifts (+10% happiness, +5 respect)',
    parentsBtn: 'Care for $300',
    marryTitle: '💍 Marriage & Starting a Family',
    marriedText: '✅ You are married and living a happy family life',
    marryNeed: 'Level 10 and $10,000 needed',
    marryBtn: 'Marry for $10,000',
    marryDone: 'Done',
    childrenTitle: (n) => `👶 Children & Education (${n})`,
    childrenNeedMarry: 'Marry first',
    childrenDesc: "Build your child's future (+15% happiness, +10 respect)",
    childrenBtn: 'Raise a child $15,000',
    homeBonus: (bonus) => `Family happiness bonus: +${bonus}%`,
    bought: 'Bought',
    currentHome: '(current)',
    debtTitle: '💳 Repay the loan',
    debtLine: (debt) => `Current debt: $${debt}`,
    donateSchoolTitle: '🏫 Donate to the Village School & Library',
    donateSchoolDesc: 'Contribute to education (+20 respect, +100 XP)',
    donateSchoolBtn: 'Donate $5,000',
    donateClinicTitle: '🏥 Establish a Charitable Clinic',
    donateClinicDesc: 'Free treatment for poor people (+100 respect, +1000 XP)',
    donateClinicBtn: 'Donate $100,000',
    countryTitle: "🇧🇩 Contribution to the Country's Economy",
    respectLine: (title) => `Current social respect: ⭐ ${title}`,
    diaryTitle: '📖 Life diary',
    modalDefaultTitle: "Life's tough test!",
    modalDefaultDesc: 'Details',
    modalAction: 'Handle the situation',
    shareBtn: '📤 Share your life story',
    debtLabel: (debt) => `Debt: $${debt}`,
    loading: 'Loading your life…',
    footerNote:
      'Your progress is saved in this browser — your business keeps earning even when the game is closed.',
    allGames: 'All games',
    personMe: 'Me',
    personParents: 'Parents',
    personPartner: 'Spouse',
    personChild: 'Kid',
    shopLabel: 'MY BUSINESS',
    shareTitle: 'My Life - Eduvelto',
  },
};

// ---------------------------------------------------------------------------
// The code's CSS, scoped with the aj- prefix (the code's own class names
// — .header, .btn, .tabs — would collide with the site chrome).
// ALL values are the recovered code values (second-link read, 2 Dec
// 18:39); the English code differs only in font stack, badge padding,
// work-btn font-size, weather-tag background and log-box max-height.
// ---------------------------------------------------------------------------

function gameCss(lang: AmarLang): string {
  const en = lang === 'en';
  return `
.aj-game { --primary: #0f766e; --primary-dark: #115e59; --bg: #f0fdf4; --card: #ffffff; --text: #1e293b; --danger: #dc2626; --gold: #d97706; box-sizing: border-box; background: var(--bg); color: var(--text); max-width: 600px; margin: 0 auto; padding-bottom: 70px; user-select: none; font-family: ${en ? "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" : "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"}; }
.aj-header { background: var(--primary); color: #fff; padding: 10px 15px; display: flex; justify-content: space-between; align-items: center; gap: 8px; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
.aj-header h1 { font-size: 16px; font-weight: 700; margin: 0; }
.aj-badge { background: rgba(255,255,255,0.2); padding: ${en ? '3px 10px' : '3px 8px'}; border-radius: 12px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.aj-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 8px 10px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.aj-stat-box { background: #f8fafc; padding: 6px; border-radius: 8px; text-align: center; border: 1px solid #e2e8f0; min-width: 0; }
.aj-stat-label { font-size: 11px; color: #64748b; }
.aj-stat-val { font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 2px; overflow-wrap: anywhere; }
.aj-scene-wrapper { position: relative; width: 100%; height: 220px; background: #bae6fd; overflow: hidden; border-bottom: 3px solid #334155; }
.aj-scene-wrapper canvas { display: block; width: 100%; height: 100%; }
.aj-work-btn { position: absolute; bottom: 12px; right: 12px; background: linear-gradient(135deg, #f59e0b, #d97706); color: #fff; border: 2px solid #fff; padding: 10px 16px; border-radius: 25px; font-weight: 700; font-size: ${en ? '13px' : '14px'}; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: transform 0.1s; }
.aj-work-btn:active { transform: scale(0.92); }
.aj-weather-tag { position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,${en ? '0.6' : '0.55'}); color: #fff; padding: 4px 10px; border-radius: 15px; font-size: 11px; }
.aj-level-bar-container { padding: 8px 12px; background: #fff; border-bottom: 1px solid #e2e8f0; }
.aj-level-info { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.aj-progress-bg { width: 100%; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
.aj-progress-fill { height: 100%; background: var(--primary); width: 0%; transition: width 0.3s; }
.aj-tabs { display: flex; background: #fff; border-bottom: 1px solid #cbd5e1; position: sticky; top: 42px; z-index: 90; }
.aj-tab { flex: 1; padding: 10px 5px; text-align: center; font-size: 12px; font-weight: 700; color: #64748b; cursor: pointer; border: none; border-bottom: 3px solid transparent; background: none; font-family: inherit; }
.aj-tab.active { color: var(--primary); border-bottom-color: var(--primary); background: #f0fdf4; }
.aj-content { padding: 12px; }
.aj-section { display: none; }
.aj-section.active { display: block; }
.aj-card { background: var(--card); border-radius: 10px; padding: 12px; margin-bottom: 10px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.aj-card-info h3 { font-size: 14px; color: #0f172a; margin: 0 0 3px; }
.aj-card-info p { font-size: 12px; color: #64748b; margin: 0; }
.aj-btn { background: var(--primary); color: #fff; border: none; padding: 8px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; min-width: 95px; text-align: center; flex-shrink: 0; }
.aj-btn:disabled { background: #cbd5e1; color: #64748b; cursor: not-allowed; }
.aj-btn-danger { background: var(--danger); }
.aj-btn-gold { background: var(--gold); }
.aj-log-box { background: #1e293b; color: #f8fafc; padding: 10px; border-radius: 8px; font-size: 12px; max-height: ${en ? '135px' : '130px'}; overflow-y: auto; margin-top: 10px; }
.aj-log-item { padding: 4px 0; border-bottom: 1px solid #334155; }
.aj-log-bad { color: #fca5a5; }
.aj-log-good { color: #86efac; }
.aj-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; z-index: 999; padding: 15px; }
.aj-modal { background: #fff; border-radius: 14px; padding: 20px; max-width: 400px; width: 100%; animation: ajPopIn 0.25s ease; }
@keyframes ajPopIn { from { transform: scale(0.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.aj-modal h2 { font-size: 18px; margin: 0 0 8px; }
.aj-modal p { font-size: 13px; color: #475569; margin: 0 0 16px; line-height: 1.5; }
.aj-modal-btns { display: flex; gap: 10px; justify-content: center; }
.aj-share-bar { position: fixed; bottom: 0; left: 0; right: 0; max-width: 600px; margin: 0 auto; background: #fff; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e2e8f0; z-index: 100; }
`;
}

// ---------------------------------------------------------------------------
// Canvas engine — exact from the code. Positions the code left
// unspecified (hut roof, house windows, shop awning/text, cloud
// circles) are filled with plain geometry in the code's palette;
// flagged in the verification report.
// ---------------------------------------------------------------------------

interface Walker {
  x: number;
  speed: number;
  color: string;
  dir: 1 | -1;
}

interface Cloud {
  x: number;
  y: number;
}

interface FloatText {
  x: number;
  y: number;
  text: string;
  alpha: number;
}

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  isChild = false,
): void {
  const scale = isChild ? 0.75 : 1;
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(x, y - 22 * scale, 5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 4 * scale, y - 16 * scale, 8 * scale, 16 * scale);
  if (label) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 30 * scale);
  }
}

function drawScene(
  canvas: HTMLCanvasElement,
  state: AmarState,
  lang: AmarLang,
  clouds: Cloud[],
  walkers: Walker[],
  floatTexts: FloatText[],
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // The code resizes the canvas to its offset size every frame.
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  if (w === 0 || h === 0) return;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const s = STR[lang];

  // Sky by weather.
  ctx.fillStyle = AMAR_SKY[state.weather];
  ctx.fillRect(0, 0, w, h);
  // Sun (sunny) or dark cloud.
  ctx.fillStyle = state.weather === 'sunny' ? '#fde047' : '#94a3b8';
  ctx.beginPath();
  ctx.arc(w - 50, 40, 22, 0, Math.PI * 2);
  ctx.fill();
  // Moving clouds — three overlapping circles each.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const c of clouds) {
    c.x += 0.25;
    if (c.x > w + 50) c.x = -50;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 16, 0, Math.PI * 2);
    ctx.arc(c.x + 14, c.y - 8, 20, 0, Math.PI * 2);
    ctx.arc(c.x + 30, c.y, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass + road + dashes.
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, h - 65, w, 30);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, h - 35, w, 35);
  ctx.fillStyle = '#f8fafc';
  for (let i = 10; i < w; i += 45) {
    ctx.fillRect(i, h - 19, 22, 3);
  }
  // Home, drawn by homeLevel.
  const homeX = 25;
  const homeY = h - 65;
  if (state.homeLevel === 0) {
    // Small rented hut: amber rect + brown triangle roof.
    ctx.fillStyle = '#d97706';
    ctx.fillRect(homeX, homeY - 35, 55, 35);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(homeX - 5, homeY - 35);
    ctx.lineTo(homeX + 27, homeY - 52);
    ctx.lineTo(homeX + 60, homeY - 35);
    ctx.closePath();
    ctx.fill();
  } else if (state.homeLevel <= 2) {
    // Brick house: white body, red roof strip, blue window.
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(homeX, homeY - 55, 75, 55);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(homeX, homeY - 55, 75, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(homeX + 28, homeY - 38, 18, 18);
  } else {
    // Duplex / mansion: cream body, teal roof, light-blue windows.
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(homeX, homeY - 85, 95, 85);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(homeX, homeY - 85, 95, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(homeX + 12, homeY - 62, 16, 16);
    ctx.fillRect(homeX + 62, homeY - 62, 16, 16);
  }
  // Family figures near the home.
  drawPerson(ctx, homeX + 105, homeY, '#0f766e', s.personMe);
  drawPerson(ctx, homeX + 122, homeY, '#64748b', s.personParents);
  if (state.married) drawPerson(ctx, homeX + 140, homeY, '#ec4899', s.personPartner);
  if (state.children > 0) drawPerson(ctx, homeX + 156, homeY - 4, '#f59e0b', s.personChild, true);
  // Shop when any business is owned.
  if (totalBusinesses(state) > 0) {
    const shopX = w - 150;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shopX, homeY - 50, 85, 50);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(shopX, homeY - 50, 85, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.shopLabel, shopX + 42, homeY - 22);
  }
  // Walking people.
  for (const p of walkers) {
    p.x += p.speed * p.dir;
    if (p.x > w - 15) p.dir = -1;
    if (p.x < 15) p.dir = 1;
    drawPerson(ctx, p.x, h - 22, p.color, '');
  }
  // Rain streaks in rain / storm.
  if (state.weather === 'rain' || state.weather === 'storm') {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    for (let i = 0; i < 35; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
    }
    ctx.stroke();
  }
  // Floating +money text.
  ctx.textAlign = 'left';
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const ft = floatTexts[i];
    ctx.fillStyle = `rgba(22, 163, 74, ${ft.alpha})`;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(ft.text, ft.x, ft.y);
    ft.y -= 1;
    ft.alpha -= 0.025;
    if (ft.alpha <= 0) floatTexts.splice(i, 1);
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AmarJibonGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const cur: AmarLang = bn ? 'bn' : 'en';
  const s = STR[cur];
  const [state, setState] = useState<AmarState | null>(null);
  const [tab, setTab] = useState<AmarTab>('business');
  const [modalEvent, setModalEvent] = useState<AmarEventDef | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<AmarState | null>(null);
  const langRef = useRef<AmarLang>(cur);
  // The save key follows the language the life was LOADED in
  // (BN 'eduvelto_real_life_v1', EN 'eduvelto_real_life_en_v1').
  const saveLangRef = useRef<AmarLang>(cur);
  const cloudsRef = useRef<Cloud[]>([
    { x: 40, y: 30 },
    { x: 200, y: 20 },
    { x: 380, y: 40 },
  ]);
  const walkersRef = useRef<Walker[]>([
    { x: 20, speed: 0.7, color: '#ef4444', dir: 1 },
    { x: 250, speed: 0.5, color: '#3b82f6', dir: -1 },
    { x: 140, speed: 0.9, color: '#8b5cf6', dir: 1 },
  ]);
  const floatTextsRef = useRef<FloatText[]>([]);
  const weatherTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    langRef.current = cur;
  }, [cur]);

  // Load the saved life client-side only (SSR has no window).
  useEffect(() => {
    saveLangRef.current = langRef.current;
    setState(loadAmarGame(langRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 1-second tick: per-second income + XP (exact from the code).
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((prev) => (prev ? tick(prev) : prev));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-save every 10 seconds (exact from the code).
  useEffect(() => {
    const id = window.setInterval(() => {
      if (stateRef.current) saveAmarGame(stateRef.current, saveLangRef.current);
    }, 10000);
    return () => window.clearInterval(id);
  }, []);

  // Random event every 50 seconds (exact from the code).
  useEffect(() => {
    const id = window.setInterval(() => {
      const curState = stateRef.current;
      if (!curState) return;
      const ev = pickRandomEvent(curState);
      if (!ev) return;
      setState((prev) => (prev ? { ...prev, crisisActive: true } : prev));
      setModalEvent(ev);
    }, 50000);
    return () => window.clearInterval(id);
  }, []);

  // Canvas loop.
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      const st = stateRef.current;
      if (canvas && st) {
        drawScene(canvas, st, langRef.current, cloudsRef.current, walkersRef.current, floatTextsRef.current);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Save on unmount.
  useEffect(
    () => () => {
      if (stateRef.current) saveAmarGame(stateRef.current, saveLangRef.current);
      if (weatherTimerRef.current !== null) window.clearTimeout(weatherTimerRef.current);
    },
    [],
  );

  function spawnFloat(text: string) {
    const canvas = canvasRef.current;
    floatTextsRef.current.push({
      x: (canvas?.width ?? 300) - 90,
      y: (canvas?.height ?? 220) - 50,
      text,
      alpha: 1,
    });
  }

  function doWork() {
    const curState = stateRef.current;
    if (!curState) return;
    spawnFloat(`+${currency(langRef.current)}${formatNum(clickEarn(curState), langRef.current)}`);
    setState(workClick(curState));
  }

  function closeEvent() {
    if (!modalEvent) return;
    const ev = modalEvent;
    setModalEvent(null);
    setState((prev) => {
      if (!prev) return prev;
      const next = applyEvent(prev, ev);
      return { ...next, crisisActive: false };
    });
    if (ev.weatherMs) {
      if (weatherTimerRef.current !== null) window.clearTimeout(weatherTimerRef.current);
      weatherTimerRef.current = window.setTimeout(() => {
        setState((prev) => (prev ? { ...prev, weather: 'sunny' } : prev));
      }, ev.weatherMs);
    }
  }

  async function share() {
    const curState = stateRef.current;
    if (!curState) return;
    const txt = shareText(curState, langRef.current);
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: s.shareTitle, text: txt });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(txt);
        window.alert(SHARE_COPIED_ALERT[langRef.current]);
      } catch {
        // Clipboard unavailable — nothing to do.
      }
    }
  }

  if (!state) {
    return (
      <PageShell titleBn="আমার জীবন" titleEn="My Life" wide maxWidth={720}>
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>{s.loading}</p>
        <GameGuide slug="amar-jibon" />
      </PageShell>
    );
  }

  const life: AmarState = state;
  const rate = incomePerSec(life);
  const reqXP = requiredXP(life.level);
  const xpPct = Math.min(100, (life.xp / reqXP) * 100);
  const age = ageOf(life);
  const earn = clickEarn(life);

  return (
    <PageShell titleBn="আমার জীবন" titleEn="My Life" wide maxWidth={720}>
      <Breadcrumb items={[{ label: 'Eduvelto Games', to: '/games' }, { label: bn ? 'আমার জীবন' : 'My Life' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>{s.intro}</p>
      <p style={{ margin: '0 0 16px' }}>
        <Link
          to="/games/amar-jibon-3d"
          data-testid="aj-3d-link"
          style={{
            display: 'inline-block', background: '#0a3d2c', color: '#fff', fontWeight: 800,
            padding: '10px 18px', borderRadius: 99, textDecoration: 'none',
          }}
        >
          🏙️ {bn ? 'নতুন: থ্রিডি মোডে হাঁটুন ও গাড়ি চালান →' : 'New: walk & drive in 3D mode →'}
        </Link>
      </p>

      <style>{gameCss(cur)}</style>
      <div className="aj-game">
        <div className="aj-header">
          <h1>🌱 {bn ? 'আমার জীবন (Real Life)' : 'My Life (Real Life)'}</h1>
          <span className="aj-badge" id="ageDisplay" data-testid="aj-age">
            {bn ? `বয়স: ${num(age, 'bn')} বছর | দিন: ${num(life.day, 'bn')}` : `Age: ${age} | Day: ${life.day}`}
          </span>
        </div>

        <div className="aj-stats-grid">
          <div className="aj-stat-box">
            <div className="aj-stat-label">{s.money}</div>
            <div className="aj-stat-val" id="moneyVal" data-testid="aj-money">
              {currency(cur)}
              {formatNum(life.money, cur)}
            </div>
          </div>
          <div className="aj-stat-box">
            <div className="aj-stat-label">{s.income}</div>
            <div className="aj-stat-val" id="incomeVal" data-testid="aj-income">
              {currency(cur)}
              {formatNum(rate, cur)}/s
            </div>
          </div>
          <div className="aj-stat-box">
            <div className="aj-stat-label">{s.happiness}</div>
            <div className="aj-stat-val" id="happyVal" data-testid="aj-happy">
              {num(life.happiness, cur)}%
            </div>
          </div>
          <div className="aj-stat-box">
            <div className="aj-stat-label">{s.respect}</div>
            <div className="aj-stat-val" id="repVal" data-testid="aj-rep">
              {num(life.reputation, cur)}
            </div>
          </div>
        </div>

        <div className="aj-scene-wrapper">
          <canvas id="lifeCanvas" ref={canvasRef} data-testid="aj-canvas" />
          <div className="aj-weather-tag" id="weatherTag" data-testid="aj-weather">
            {AMAR_WEATHER_LABEL[life.weather][cur]}
          </div>
          <button type="button" className="aj-work-btn" id="workBtn" data-testid="aj-work" onClick={doWork}>
            {s.work(formatNum(earn, cur))}
          </button>
        </div>

        <div className="aj-level-bar-container">
          <div className="aj-level-info">
            <span id="levelTitle" data-testid="aj-level-title">
              {bn
                ? `লেভেল ${num(life.level, 'bn')} / ১০০ — ${levelTitle(life.level, 'bn')}`
                : `Level ${life.level} / 100 — ${levelTitle(life.level, 'en')}`}
            </span>
            <span id="xpText" data-testid="aj-xp-text">
              {formatNum(life.xp, cur)} / {formatNum(reqXP, cur)} XP
            </span>
          </div>
          <div className="aj-progress-bg">
            <div className="aj-progress-fill" id="xpFill" data-testid="aj-xp-fill" style={{ width: `${xpPct}%` }} />
          </div>
        </div>

        <div className="aj-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'business'} className={`aj-tab${tab === 'business' ? ' active' : ''}`} data-testid="aj-tab-business" onClick={() => setTab('business')}>
            {s.tabBusiness}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'family'} className={`aj-tab${tab === 'family' ? ' active' : ''}`} data-testid="aj-tab-family" onClick={() => setTab('family')}>
            {s.tabFamily}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'home'} className={`aj-tab${tab === 'home' ? ' active' : ''}`} data-testid="aj-tab-home" onClick={() => setTab('home')}>
            {s.tabHome}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'country'} className={`aj-tab${tab === 'country' ? ' active' : ''}`} data-testid="aj-tab-country" onClick={() => setTab('country')}>
            {s.tabCountry}
          </button>
        </div>

        <div className="aj-content">
          {/* Business tab */}
          <div id="business" className={`aj-section${tab === 'business' ? ' active' : ''}`}>
            {AMAR_BUSINESSES.map((b, idx) => {
              const locked = life.level < b.reqLvl;
              const cost = buyCost(b, life.counts[idx] ?? 0);
              return (
                <div className="aj-card" key={b.id}>
                  <div className="aj-card-info">
                    <h3>
                      {businessIcon(b, cur)} {bn ? b.nameBn : b.nameEn} ({num(life.counts[idx] ?? 0, cur)}
                      {bn ? 'টি' : ''})
                    </h3>
                    <p>{locked ? s.lockedLevel(num(b.reqLvl, cur)) : s.incomeLine(formatNum(b.income, cur))}</p>
                  </div>
                  <button
                    type="button"
                    className="aj-btn"
                    data-testid={`aj-buy-business-${idx}`}
                    disabled={locked || life.money < cost}
                    onClick={() => setState((prev) => (prev ? buyBusiness(prev, idx) : prev))}
                  >
                    {locked ? s.lockedBtn : s.buy(formatNum(cost, cur))}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Family tab */}
          <div id="family" className={`aj-section${tab === 'family' ? ' active' : ''}`}>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.parentsTitle}</h3>
                <p>{s.parentsDesc}</p>
              </div>
              <button
                type="button"
                className="aj-btn"
                data-testid="aj-care-parents"
                disabled={life.money < 300}
                onClick={() => setState((prev) => (prev ? careParents(prev) : prev))}
              >
                {s.parentsBtn}
              </button>
            </div>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.marryTitle}</h3>
                <p>{life.married ? s.marriedText : s.marryNeed}</p>
              </div>
              <button
                type="button"
                className="aj-btn"
                data-testid="aj-marry"
                disabled={life.married || life.level < 10 || life.money < 10000}
                onClick={() => setState((prev) => (prev ? marry(prev) : prev))}
              >
                {life.married ? s.marryDone : s.marryBtn}
              </button>
            </div>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.childrenTitle(num(life.children, cur))}</h3>
                <p>{life.married ? s.childrenDesc : s.childrenNeedMarry}</p>
              </div>
              <button
                type="button"
                className="aj-btn"
                data-testid="aj-raise-child"
                disabled={!life.married || life.money < 15000}
                onClick={() => setState((prev) => (prev ? raiseChild(prev) : prev))}
              >
                {s.childrenBtn}
              </button>
            </div>
          </div>

          {/* Home tab */}
          <div id="home" className={`aj-section${tab === 'home' ? ' active' : ''}`}>
            {AMAR_HOMES.slice(1).map((h, i) => {
              const idx = i + 1;
              const owned = life.homeLevel >= idx;
              const currentHome = life.homeLevel === idx;
              return (
                <div className="aj-card" key={idx}>
                  <div className="aj-card-info">
                    <h3>
                      🏡 {bn ? h.nameBn : h.nameEn} {currentHome ? s.currentHome : ''}
                    </h3>
                    <p>{s.homeBonus(num(h.happyBonus, cur))}</p>
                  </div>
                  <button
                    type="button"
                    className="aj-btn"
                    data-testid={`aj-buy-home-${idx}`}
                    disabled={owned || life.money < h.cost}
                    onClick={() => setState((prev) => (prev ? buyHome(prev, idx) : prev))}
                  >
                    {owned ? s.bought : s.buy(formatNum(h.cost, cur))}
                  </button>
                </div>
              );
            })}
            {life.debt > 0 && (
              <div className="aj-card">
                <div className="aj-card-info">
                  <h3>{s.debtTitle}</h3>
                  <p>{s.debtLine(formatNum(life.debt, cur))}</p>
                </div>
                <button
                  type="button"
                  className="aj-btn aj-btn-danger"
                  data-testid="aj-pay-debt"
                  disabled={life.money < life.debt}
                  onClick={() => setState((prev) => (prev ? payDebt(prev) : prev))}
                >
                  {s.debtTitle}
                </button>
              </div>
            )}
          </div>

          {/* Country tab */}
          <div id="country" className={`aj-section${tab === 'country' ? ' active' : ''}`}>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.donateSchoolTitle}</h3>
                <p>{s.donateSchoolDesc}</p>
              </div>
              <button
                type="button"
                className="aj-btn"
                data-testid="aj-donate-school"
                disabled={life.money < 5000}
                onClick={() =>
                  setState((prev) =>
                    prev ? donate(prev, 5000, 20, 'স্কুলে বই ও বেঞ্চ দান করেছেন', 'donated books and benches to the school') : prev,
                  )
                }
              >
                {s.donateSchoolBtn}
              </button>
            </div>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.donateClinicTitle}</h3>
                <p>{s.donateClinicDesc}</p>
              </div>
              <button
                type="button"
                className="aj-btn"
                data-testid="aj-donate-clinic"
                disabled={life.money < 100000}
                onClick={() =>
                  setState((prev) =>
                    prev ? donate(prev, 100000, 100, 'এলাকায় দাতব্য চিকিৎসালয় গড়েছেন', 'built a charitable clinic in the area') : prev,
                  )
                }
              >
                {s.donateClinicBtn}
              </button>
            </div>
            <div className="aj-card">
              <div className="aj-card-info">
                <h3>{s.countryTitle}</h3>
                <p>{s.respectLine(reputationTitle(life.reputation, cur))}</p>
              </div>
            </div>
          </div>

          {/* Life diary */}
          <h3 style={{ margin: '14px 0 8px', fontSize: 16, color: 'var(--heading, #0f172a)' }}>{s.diaryTitle}</h3>
          <div className="aj-log-box" id="lifeLog" data-testid="aj-log">
            {life.log.map((entry, i) => (
              <div
                key={i}
                className={`aj-log-item${entry.kind === 'bad' ? ' aj-log-bad' : entry.kind === 'good' ? ' aj-log-good' : ''}`}
                dangerouslySetInnerHTML={{ __html: `• ${bn ? entry.bn : entry.en}` }}
              />
            ))}
          </div>
        </div>

        {/* Event modal */}
        {modalEvent && (
          <div className="aj-modal-overlay" id="eventModal" data-testid="aj-event-modal">
            <div className="aj-modal">
              <div id="modalIcon" style={{ fontSize: 40, marginBottom: 8 }}>
                {modalEvent.icon}
              </div>
              <h2 id="modalTitle">{bn ? modalEvent.titleBn : modalEvent.titleEn}</h2>
              <p id="modalDesc">{bn ? modalEvent.descBn : modalEvent.descEn}</p>
              <div className="aj-modal-btns" id="modalActions">
                <button
                  type="button"
                  className={`aj-btn${modalEvent.type === 'bad' ? ' aj-btn-danger' : ''}`}
                  data-testid="aj-event-action"
                  onClick={closeEvent}
                >
                  {s.modalAction}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Share bar */}
        <div className="aj-share-bar">
          <span
            style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}
            id="debtStatus"
            data-testid="aj-debt"
          >
            {s.debtLabel(formatNum(life.debt, cur))}
          </span>
          <button type="button" className="aj-btn aj-btn-gold" data-testid="aj-share" onClick={share}>
            {s.shareBtn}
          </button>
        </div>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>{s.footerNote}</p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--amber, #d9a441)', fontWeight: 700 }}>
          ← {s.allGames}
        </Link>
      </p>
      <GameGuide slug="amar-jibon" />
    </PageShell>
  );
}
