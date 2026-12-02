// "আমার জীবন: শূন্য থেকে শিখরে" — life simulator (2 Dec 2026,
// owner order). Playable prototype: levels 1–20 only (birth →
// first job/shop, age 0–19). Marriage (level 20+), children
// (level 30+), house and country come in later builds.
//
// Design (owner, 2 Dec 09:00): birth → study → small job/shop →
// business → parents' care → marriage → children → house →
// country. MANY downfalls like real life — but a downfall is NEVER
// Game Over: survival + debt + comeback (Wisdom/Resilience stats,
// shareable comeback card). Offline income while away
// (localStorage + lastVisitTime). 100 levels over 15–30 days;
// daily events; shareable Life Status Card.
//
// This module is pure logic — no React, no window — so it is fully
// unit-testable. The page (LifeSimGamePage) only renders state and
// calls these functions. No login, no Firestore, no paid API.

export interface LifeStats {
  /** Taka on hand (never negative — shortfalls become debt). */
  money: number;
  /** 0–100. */
  health: number;
  /** 0–100. */
  happiness: number;
  /** 0–100. */
  knowledge: number;
  /** 0–100. */
  relationships: number;
  /** 0–100 — grows through hard lessons; drives comebacks. */
  wisdom: number;
  /** 0–100 — grows by surviving downfalls and setbacks. */
  resilience: number;
}

export interface LifeLogEntry {
  level: number;
  textBn: string;
  textEn: string;
}

export interface LifeSave {
  /** Current level, 1–20. Level N = age N-1. */
  level: number;
  stats: LifeStats;
  /** Outstanding debt in taka (0 = debt-free). */
  debt: number;
  /** True once the level-14 downfall has hit this life. */
  downfallHit: boolean;
  /** True when the player has cleared all debt after a downfall. */
  comebackDone: boolean;
  /** Most recent events first, max 6. */
  log: LifeLogEntry[];
  /** Epoch ms of the last visit (offline income). */
  lastVisitTime: number;
  /** Dhaka date (YYYY-MM-DD) of the last daily event played. */
  lastDailyDate: string;
  /** Lives finished (reached the level-20 end card). */
  livesCompleted: number;
  /** Best level ever reached in any life. */
  bestLevel: number;
}

export const LIFE_SAVE_KEY = 'eduvelto-games-life-v1';
export const LIFE_MAX_LEVEL = 20;
export const LIFE_PROTOTYPE_END_LEVEL = 20;

export function emptyStats(): LifeStats {
  return {
    money: 0,
    health: 80,
    happiness: 70,
    knowledge: 10,
    relationships: 70,
    wisdom: 5,
    resilience: 10,
  };
}

export function newLife(now = Date.now()): LifeSave {
  return {
    level: 1,
    stats: emptyStats(),
    debt: 0,
    downfallHit: false,
    comebackDone: false,
    log: [],
    lastVisitTime: now,
    lastDailyDate: '',
    livesCompleted: 0,
    bestLevel: 1,
  };
}

function clampStat(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/** A stat/money/debt change from one choice. */
export interface LifeEffect {
  money?: number;
  /** Positive adds debt, negative repays it (floored at 0). */
  debt?: number;
  health?: number;
  happiness?: number;
  knowledge?: number;
  relationships?: number;
  wisdom?: number;
  resilience?: number;
}

export function applyEffect(stats: LifeStats, debt: number, e: LifeEffect): { stats: LifeStats; debt: number } {
  const next: LifeStats = {
    money: Math.max(0, stats.money + (e.money ?? 0)),
    health: clampStat(stats.health + (e.health ?? 0)),
    happiness: clampStat(stats.happiness + (e.happiness ?? 0)),
    knowledge: clampStat(stats.knowledge + (e.knowledge ?? 0)),
    relationships: clampStat(stats.relationships + (e.relationships ?? 0)),
    wisdom: clampStat(stats.wisdom + (e.wisdom ?? 0)),
    resilience: clampStat(stats.resilience + (e.resilience ?? 0)),
  };
  return { stats: next, debt: Math.max(0, debt + (e.debt ?? 0)) };
}

export interface LifeChoice {
  labelBn: string;
  labelEn: string;
  effect: LifeEffect;
  resultBn: string;
  resultEn: string;
}

export interface LifeLevel {
  level: number;
  age: number;
  stageBn: string;
  stageEn: string;
  titleBn: string;
  titleEn: string;
  storyBn: string;
  storyEn: string;
  choices: LifeChoice[];
}

// ---------------------------------------------------------------------------
// The 20 levels (age 0–19). Every choice is a real trade-off —
// nothing is free, and no choice ends the life.
// ---------------------------------------------------------------------------

export const LIFE_LEVELS: readonly LifeLevel[] = [
  {
    level: 1, age: 0, stageBn: 'শৈশব', stageEn: 'Childhood',
    titleBn: 'জন্ম', titleEn: 'Birth',
    storyBn: 'আপনি জন্ম নিলেন কক্সবাজারের এক ছোট্ট পরিবারে। বাবা দোকানদার, মা গৃহিণী। আপনার প্রথম কান্নায় পুরো বাড়ি হেসে উঠল।',
    storyEn: 'You are born into a small family in Cox\'s Bazar. Father runs a shop, mother keeps the home. Your first cry makes the whole house smile.',
    choices: [
      { labelBn: 'জোরে কাঁদুন', labelEn: 'Cry loudly', effect: { health: 5, happiness: 5 }, resultBn: 'আপনার কান্না শুনে মা হাসলেন — ফুসফুস শক্ত হচ্ছে!', resultEn: 'Mother smiles at your cry — your lungs are getting strong!' },
      { labelBn: 'চুপচাপ ঘুমান', labelEn: 'Sleep quietly', effect: { health: 10 }, resultBn: 'শান্ত ঘুম — শরীর ভালো বাড়ছে।', resultEn: 'Peaceful sleep — your body is growing well.' },
      { labelBn: 'মায়ের দিকে তাকিয়ে হাসুন', labelEn: 'Smile at mother', effect: { relationships: 10, happiness: 5 }, resultBn: 'আপনার প্রথম হাসি! মা সারাদিন খুশি।', resultEn: 'Your first smile! Mother is happy all day.' },
    ],
  },
  {
    level: 2, age: 1, stageBn: 'শৈশব', stageEn: 'Childhood',
    titleBn: 'প্রথম হাঁটা', titleEn: 'First steps',
    storyBn: 'আপনি দাঁড়াতে শিখেছেন। সামনে মায়ের হাত, পেছনে বাবার উৎসাহ। প্রথম পা ফেলার সময় এসেছে।',
    storyEn: 'You have learned to stand. Mother\'s hand ahead, father\'s encouragement behind. Time for your first step.',
    choices: [
      { labelBn: 'পড়ে গিয়ে আবার উঠুন', labelEn: 'Fall, then get up again', effect: { resilience: 10, health: -5 }, resultBn: 'পড়ে গেলেন, কিন্তু উঠে দাঁড়ালেন! এটাই জীবনের প্রথম শিক্ষা।', resultEn: 'You fell, but you stood up again! That is life\'s first lesson.' },
      { labelBn: 'মায়ের হাত ধরে হাঁটুন', labelEn: 'Walk holding mother\'s hand', effect: { relationships: 5, health: 5 }, resultBn: 'মায়ের হাতে নিরাপদে হাঁটলেন।', resultEn: 'You walked safely holding mother\'s hand.' },
      { labelBn: 'বসে খেলনা নিয়ে খেলুন', labelEn: 'Sit and play with toys', effect: { happiness: 10 }, resultBn: 'খেলনায় মেতে রইলেন — আনন্দে দিন কাটল।', resultEn: 'You stayed lost in toys — a joyful day.' },
    ],
  },
  {
    level: 3, age: 2, stageBn: 'শৈশব', stageEn: 'Childhood',
    titleBn: 'প্রথম কথা', titleEn: 'First words',
    storyBn: 'আপনি শব্দ বলতে শিখছেন। "মা", "বাবা", "পানি" — প্রতিটি শব্দে বাড়ির সবাই খুশি।',
    storyEn: 'You are learning words. "Ma", "Baba", "pani" — every word delights the whole house.',
    choices: [
      { labelBn: '"মা" বলুন', labelEn: 'Say "Ma"', effect: { relationships: 10 }, resultBn: '"মা!" — মা আপনাকে কোলে তুলে নিলেন।', resultEn: '"Ma!" — mother lifts you into her arms.' },
      { labelBn: '"বাবা" বলুন', labelEn: 'Say "Baba"', effect: { relationships: 10 }, resultBn: '"বাবা!" — বাবা গর্বে বুক ফুলিয়ে হাঁটলেন।', resultEn: '"Baba!" — father walks with pride.' },
      { labelBn: 'নিজের নাম বলার চেষ্টা করুন', labelEn: 'Try saying your own name', effect: { knowledge: 5, happiness: 5 }, resultBn: 'নামটা আধো আধো হলো, কিন্তু সবাই হাততালি দিল!', resultEn: 'The name came out half-formed, but everyone clapped!' },
    ],
  },
  {
    level: 4, age: 3, stageBn: 'শৈশব', stageEn: 'Childhood',
    titleBn: 'নার্সারি', titleEn: 'Nursery',
    storyBn: 'আপনাকে নার্সারিতে ভর্তি করা হলো। নতুন বই, নতুন বন্ধু, নতুন শিক্ষিকা। প্রথম দিন স্কুলে যেতে কেমন লাগবে?',
    storyEn: 'You are enrolled in nursery. New books, new friends, a new teacher. How will the first day at school feel?',
    choices: [
      { labelBn: 'উৎসাহে স্কুলে যান', labelEn: 'Go to school excitedly', effect: { knowledge: 10, happiness: -5 }, resultBn: 'প্রথম দিন একটু ভয় লাগল, কিন্তু অনেক কিছু শিখলেন।', resultEn: 'The first day felt a little scary, but you learned a lot.' },
      { labelBn: 'বাড়িতে থাকতে চান', labelEn: 'Stay home instead', effect: { happiness: 5, knowledge: -5 }, resultBn: 'বাড়িতে মায়ের সঙ্গে খেললেন — পড়া একটু পিছিয়ে গেল।', resultEn: 'You played at home with mother — studies slipped a little.' },
      { labelBn: 'বন্ধুদের সঙ্গে খেলুন', labelEn: 'Play with friends', effect: { relationships: 10, happiness: 5 }, resultBn: 'নতুন বন্ধু হলো — স্কুল এখন মজার জায়গা!', resultEn: 'You made new friends — school is fun now!' },
    ],
  },
  {
    level: 5, age: 4, stageBn: 'শৈশব', stageEn: 'Childhood',
    titleBn: 'কিন্ডারগার্টেন', titleEn: 'Kindergarten',
    storyBn: 'কিন্ডারগার্টেনে আপনি ছবি আঁকা আর সংখ্যা শিখছেন। শিক্ষিকা বললেন, আপনার আঁকা সূর্যটা ক্লাসের সেরা।',
    storyEn: 'In kindergarten you are learning to draw and count. The teacher says your drawing of the sun is the best in class.',
    choices: [
      { labelBn: 'ছবি আঁকুন', labelEn: 'Draw pictures', effect: { happiness: 10, knowledge: 5 }, resultBn: 'আপনার আঁকা সূর্য ক্লাসের দেয়ালে টাঙানো হলো!', resultEn: 'Your sun drawing is pinned on the classroom wall!' },
      { labelBn: 'সংখ্যা শিখুন', labelEn: 'Learn numbers', effect: { knowledge: 10 }, resultBn: '১ থেকে ২০ পর্যন্ত গুনতে শিখলেন!', resultEn: 'You learned to count from 1 to 20!' },
      { labelBn: 'বন্ধুদের সঙ্গে খেলুন', labelEn: 'Play with friends', effect: { relationships: 10 }, resultBn: 'খেলার মাঠে আপনার দল জিতল!', resultEn: 'Your team won on the playground!' },
    ],
  },
  {
    level: 6, age: 5, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'প্রাথমিক বিদ্যালয়', titleEn: 'Primary school',
    storyBn: 'প্রাথমিক বিদ্যালয়ে ভর্তি হলেন। নতুন বইয়ের গন্ধ, নতুন বেঞ্চ, নতুন বন্ধু। বাবা বললেন — পড়াশোনাই আসল সম্পদ।',
    storyEn: 'You join primary school. The smell of new books, new benches, new friends. Father says — education is the real wealth.',
    choices: [
      { labelBn: 'মন দিয়ে পড়ুন', labelEn: 'Study with focus', effect: { knowledge: 10 }, resultBn: 'প্রথম সাময়িকীতে ভালো ফল করলেন!', resultEn: 'You did well in the first term exam!' },
      { labelBn: 'খেলাধুলা করুন', labelEn: 'Play sports', effect: { health: 10, happiness: 5 }, resultBn: 'দৌড়ে প্রথম হলেন — শরীর শক্ত হচ্ছে।', resultEn: 'You came first in the race — your body is getting strong.' },
      { labelBn: 'দুটোই করুন', labelEn: 'Do both', effect: { knowledge: 5, health: 5, happiness: 5 }, resultBn: 'পড়া আর খেলা — দুটোতেই ভালো করলেন।', resultEn: 'Studies and play — you did well in both.' },
    ],
  },
  {
    level: 7, age: 6, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'প্রথম পরীক্ষা', titleEn: 'First exam',
    storyBn: 'প্রথম বড় পরীক্ষা আসছে। ক্লাসের সবাই নার্ভাস। শিক্ষক বললেন, ভয় নয় — প্রস্তুতিই আসল।',
    storyEn: 'Your first big exam is coming. Everyone in class is nervous. The teacher says — not fear, preparation is what matters.',
    choices: [
      { labelBn: 'ভালো করে প্রস্তুতি নিন', labelEn: 'Prepare well', effect: { knowledge: 10, happiness: 5 }, resultBn: 'পরীক্ষায় ভালো ফল! মা-বাবা খুশি।', resultEn: 'Good exam result! Parents are happy.' },
      { labelBn: 'খেলায় মেতে থাকুন', labelEn: 'Stay lost in play', effect: { happiness: 10, knowledge: -5 }, resultBn: 'খেলা মজা হলো, কিন্তু পরীক্ষা মোটামুটি হলো।', resultEn: 'Play was fun, but the exam went only so-so.' },
      { labelBn: 'বন্ধুকে পড়ায় সাহায্য করুন', labelEn: 'Help a friend study', effect: { relationships: 10, knowledge: 5 }, resultBn: 'বন্ধুর সঙ্গে পড়ে দুজনেই ভালো করলেন!', resultEn: 'Studying with your friend, you both did well!' },
    ],
  },
  {
    level: 8, age: 7, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'নতুন বন্ধু', titleEn: 'New friend',
    storyBn: 'ক্লাসে নতুন এক বন্ধু এলো — রাহাত। ও ক্রিকেট খেলতে ভালোবাসে। টিফিনের সময় ও আপনাকে খেলতে ডাকল।',
    storyEn: 'A new friend joined the class — Rahat. He loves cricket. At lunch break he invites you to play.',
    choices: [
      { labelBn: 'ক্রিকেট খেলুন', labelEn: 'Play cricket', effect: { health: 10, relationships: 5 }, resultBn: 'রাহাতের সঙ্গে দারুণ বন্ধুত্ব হলো — আর একটা ছক্কা মারলেন!', resultEn: 'A great friendship with Rahat began — and you hit a six!' },
      { labelBn: 'একসাথে পড়ুন', labelEn: 'Study together', effect: { knowledge: 10, relationships: 5 }, resultBn: 'দুজনে মিলে অঙ্ক করলেন — দুজনেরই ভালো হলো।', resultEn: 'You did maths together — both of you improved.' },
      { labelBn: 'ঝগড়া করুন', labelEn: 'Pick a fight', effect: { relationships: -10, resilience: 5 }, resultBn: 'ঝগড়া হলো — কিন্তু পরে বুঝলেন, বন্ধুত্বই বড়।', resultEn: 'You fought — but later realised friendship matters more.' },
    ],
  },
  {
    level: 9, age: 8, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'বাবার দোকানে সাহায্য', titleEn: 'Helping at father\'s shop',
    storyBn: 'ছুটির দিনে বাবা বললেন, দোকানে বসে সাহায্য করলে টাকা-পয়সার হিসাব শেখা যায়। দোকানে কাস্টমার আসছে।',
    storyEn: 'On the holiday, father says sitting at the shop teaches you how money works. Customers are coming in.',
    choices: [
      { labelBn: 'দোকানে বসে সাহায্য করুন', labelEn: 'Sit at the shop and help', effect: { money: 200, knowledge: 5, relationships: 5 }, resultBn: 'হিসাব শিখলেন, আর বাবা হাতখরচ হিসেবে ৳২০০ দিলেন!', resultEn: 'You learned the accounts, and father gave you ৳200 pocket money!' },
      { labelBn: 'পড়ায় মন দিন', labelEn: 'Focus on studies', effect: { knowledge: 10 }, resultBn: 'বাড়িতে পড়লেন — পরীক্ষায় ভালো হবে।', resultEn: 'You studied at home — the exam should go well.' },
      { labelBn: 'খেলতে যান', labelEn: 'Go out to play', effect: { happiness: 10 }, resultBn: 'সারাদিন খেললেন — আনন্দে দিন কাটল।', resultEn: 'You played all day — a joyful day.' },
    ],
  },
  {
    level: 10, age: 9, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'গণিত প্রতিযোগিতা', titleEn: 'Maths competition',
    storyBn: 'স্কুলে গণিত প্রতিযোগিতা হচ্ছে। বিজয়ী পাবে পুরস্কার আর ৳৫০০। শিক্ষক বললেন, আপনার অঙ্কে হাত ভালো।',
    storyEn: 'The school is holding a maths competition. The winner gets a prize and ৳500. The teacher says you are good at maths.',
    choices: [
      { labelBn: 'অংশ নিন ও জেতার চেষ্টা করুন', labelEn: 'Take part and try to win', effect: { knowledge: 15, money: 500, happiness: 10 }, resultBn: 'জিতলেন! পুরস্কার আর ৳৫০০ পেলেন — সবাই হাততালি দিল।', resultEn: 'You won! Prize and ৳500 — everyone clapped.' },
      { labelBn: 'অংশ নিন, হারলেও শিখুন', labelEn: 'Take part and learn even if you lose', effect: { resilience: 10, knowledge: 5 }, resultBn: 'জিততে পারলেন না, কিন্তু অনেক কিছু শিখলেন।', resultEn: 'You did not win, but you learned a lot.' },
      { labelBn: 'অংশ নেবেন না', labelEn: 'Do not take part', effect: { happiness: 5 }, resultBn: 'দর্শক হয়ে দেখলেন — পরের বার চেষ্টা করবেন।', resultEn: 'You watched from the crowd — next time you will try.' },
    ],
  },
  {
    level: 11, age: 10, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'বৃত্তি পরীক্ষা', titleEn: 'Scholarship exam',
    storyBn: 'প্রাথমিক বৃত্তি পরীক্ষা আসছে। বৃত্তি পেলে পরিবারের খরচ কিছুটা কমবে। মা-বাবা আপনার দিকে তাকিয়ে আছেন।',
    storyEn: 'The primary scholarship exam is coming. A scholarship would ease the family\'s expenses. Your parents are counting on you.',
    choices: [
      { labelBn: 'কঠোর পরিশ্রম করুন', labelEn: 'Work very hard', effect: { knowledge: 15, health: -5, money: 1000 }, resultBn: 'বৃত্তি পেলেন! ৳১,০০০ পেলেন — পরিবারের মুখে হাসি।', resultEn: 'You won the scholarship! ৳1,000 — smiles all around the family.' },
      { labelBn: 'মাঝারি চেষ্টা করুন', labelEn: 'Try moderately', effect: { knowledge: 5 }, resultBn: 'বৃত্তি হলো না, তবে পড়া ভালো হলো।', resultEn: 'No scholarship, but your studies improved.' },
      { labelBn: 'খেলায় সময় দিন', labelEn: 'Spend time playing', effect: { happiness: 10, knowledge: -5 }, resultBn: 'খেলায় মজা হলো, পরীক্ষা মাঝারি হলো।', resultEn: 'Play was fun, the exam was average.' },
    ],
  },
  {
    level: 12, age: 11, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'হাই স্কুল', titleEn: 'High school',
    storyBn: 'হাই স্কুলে উঠলেন। নতুন বিষয় — বিজ্ঞান, ইংরেজি, গণিত। নতুন শিক্ষক, নতুন বন্ধু। জীবনের নতুন অধ্যায় শুরু।',
    storyEn: 'You move up to high school. New subjects — science, English, maths. New teachers, new friends. A new chapter of life begins.',
    choices: [
      { labelBn: 'নতুন বিষয়ে মন দিন', labelEn: 'Focus on the new subjects', effect: { knowledge: 10 }, resultBn: 'বিজ্ঞানে ভালো করলেন — শিক্ষক প্রশংসা করলেন।', resultEn: 'You did well in science — the teacher praised you.' },
      { labelBn: 'নতুন বন্ধু বানান', labelEn: 'Make new friends', effect: { relationships: 10 }, resultBn: 'নতুন বন্ধুদের সঙ্গে দারুণ সময় কাটছে।', resultEn: 'You are having a great time with new friends.' },
      { labelBn: 'সাইকেল চালানো শিখুন', labelEn: 'Learn to ride a bicycle', effect: { health: 10, happiness: 5 }, resultBn: 'সাইকেল চালানো শিখলেন — এখন স্কুল যাওয়া সহজ!', resultEn: 'You learned to ride a bicycle — school is easy to reach now!' },
    ],
  },
  {
    level: 13, age: 12, stageBn: 'স্কুল', stageEn: 'School',
    titleBn: 'টিফিনের টাকা জমানো', titleEn: 'Saving lunch money',
    storyBn: 'বাবা প্রতিদিন টিফিনের টাকা দেন। আপনি ভাবছেন — কিছু টাকা জমিয়ে রাখলে একদিন নিজের কিছু কেনা যাবে।',
    storyEn: 'Father gives you lunch money every day. You wonder — saving a little each day could buy something of your own one day.',
    choices: [
      { labelBn: 'টাকা জমিয়ে রাখুন', labelEn: 'Save the money', effect: { money: 1500, wisdom: 10 }, resultBn: 'এক বছরে ৳১,৫০০ জমালেন! সঞ্চয়ের অভ্যাস তৈরি হলো।', resultEn: 'You saved ৳1,500 in a year! The habit of saving is formed.' },
      { labelBn: 'খরচ করুন', labelEn: 'Spend it', effect: { happiness: 10, money: 200 }, resultBn: 'চটপটি আর আইসক্রিম খেলেন — মজা হলো, জমানো হলো না।', resultEn: 'You ate chotpoti and ice cream — fun, but nothing saved.' },
      { labelBn: 'বন্ধুকে ধার দিন', labelEn: 'Lend it to a friend', effect: { relationships: 10, money: 500 }, resultBn: 'বন্ধুকে সাহায্য করলেন — বন্ধুত্ব আরও গভীর হলো।', resultEn: 'You helped a friend — the friendship grew deeper.' },
    ],
  },
  {
    level: 14, age: 13, stageBn: 'বিপদ', stageEn: 'Crisis',
    titleBn: 'বাবার দোকানে আগুন', titleEn: 'Fire at father\'s shop',
    storyBn: 'এক রাতে বাবার দোকানে আগুন লাগল। দোকানের সব মাল পুড়ে গেল। জমানো টাকা সব শেষ — চিকিৎসা আর মেরামতের জন্য ৳১৫,০০০ ঋণ নিতে হলো। পরিবার কঠিন সময়ে পড়ল। কিন্তু মনে রাখবেন — এটা শেষ নয়, এটা জীবনের পরীক্ষা। হাল ছাড়া যাবে না।',
    storyEn: 'One night a fire broke out at father\'s shop. Everything burned. All savings are gone — ৳15,000 had to be borrowed for treatment and repairs. The family is in a hard time. But remember — this is not the end, it is life\'s test. Never give up.',
    choices: [
      { labelBn: 'স্কুলের পর দোকানে কাজ করুন', labelEn: 'Work at the shop after school', effect: { money: 1000, resilience: 10, health: -5 }, resultBn: 'দিনে পড়া, সন্ধ্যায় কাজ — কষ্ট হচ্ছে, কিন্তু পরিবার টিকে আছে।', resultEn: 'Study by day, work by evening — it is hard, but the family survives.' },
      { labelBn: 'ধার নিয়ে দোকান মেরামত করুন', labelEn: 'Borrow more to repair the shop', effect: { debt: 5000, money: 3000, relationships: 5, resilience: 5 }, resultBn: 'আরও ৳৫,০০০ ধার নিয়ে দোকান মেরামত হলো — ঋণ বাড়ল, কিন্তু দোকান আবার খুলল।', resultEn: 'Another ৳5,000 borrowed, the shop is repaired — debt grew, but the shop reopened.' },
      { labelBn: 'পড়াশোনায় আরও মন দিন', labelEn: 'Focus even harder on studies', effect: { knowledge: 10, wisdom: 10 }, resultBn: 'বইয়ের মধ্যে শক্তি খুঁজলেন — জ্ঞানই একদিন এই ঋণ শোধ করবে।', resultEn: 'You found strength in books — knowledge will repay this debt one day.' },
    ],
  },
  {
    level: 15, age: 14, stageBn: 'কামব্যাক', stageEn: 'Comeback',
    titleBn: 'কামব্যাক শুরু', titleEn: 'The comeback begins',
    storyBn: 'আগুনের এক বছর পেরিয়ে গেছে। দোকান আবার চলছে, কিন্তু ঋণ এখনো আছে। আপনি ঠিক করলেন — নিজের পায়ে দাঁড়িয়ে ঋণ শোধ করবেন।',
    storyEn: 'A year has passed since the fire. The shop runs again, but the debt remains. You decide — you will stand on your own feet and repay the debt.',
    choices: [
      { labelBn: 'টিউশনি শুরু করুন', labelEn: 'Start tutoring', effect: { money: 2000, debt: -2000, knowledge: 5 }, resultBn: 'ছোটদের পড়িয়ে ৳২,০০০ আয় করলেন — ঋণ ৳২,০০০ কমল!', resultEn: 'Tutoring younger kids earned ৳2,000 — debt down by ৳2,000!' },
      { labelBn: 'দোকানে বেশি সময় দিন', labelEn: 'Spend more time at the shop', effect: { money: 3000, debt: -3000, health: -5 }, resultBn: 'দোকানে বেশি কাজ করে ৳৩,০০০ আয় — ঋণ ৳৩,০০০ কমল!', resultEn: 'More work at the shop earned ৳3,000 — debt down by ৳3,000!' },
      { labelBn: 'শুধু পড়াশোনা করুন', labelEn: 'Study only', effect: { knowledge: 15 }, resultBn: 'পড়ায় মন দিলেন — ভালো ফল একদিন সব ঋণ শোধ করবে।', resultEn: 'You focused on studies — good results will repay all debt one day.' },
    ],
  },
  {
    level: 16, age: 15, stageBn: 'কামব্যাক', stageEn: 'Comeback',
    titleBn: 'এসএসসি প্রস্তুতি', titleEn: 'SSC preparation',
    storyBn: 'এসএসসি পরীক্ষা সামনে। ভালো ফল মানে ভালো কলেজ, ভালো ভবিষ্যৎ। ঋণের বোঝা মাথায়, কিন্তু আপনি থামবেন না।',
    storyEn: 'The SSC exam is ahead. Good results mean a good college, a good future. The debt weighs on you, but you will not stop.',
    choices: [
      { labelBn: 'কঠোর পড়ুন', labelEn: 'Study very hard', effect: { knowledge: 15, health: -5 }, resultBn: 'রাত জেগে পড়লেন — প্রস্তুতি দারুণ হলো।', resultEn: 'You studied late into the night — preparation is excellent.' },
      { labelBn: 'টিউশনি চালিয়ে যান', labelEn: 'Keep tutoring', effect: { money: 2000, debt: -2000, knowledge: 5 }, resultBn: 'টিউশনি চালিয়ে ৳২,০০০ আয় — ঋণ আরও ৳২,০০০ কমল!', resultEn: 'Tutoring earned ৳2,000 — debt down another ৳2,000!' },
      { labelBn: 'বন্ধুদের সঙ্গে আড্ডা দিন', labelEn: 'Hang out with friends', effect: { happiness: 10, knowledge: -5 }, resultBn: 'বন্ধুদের সঙ্গে সময় কাটল — মন ভালো হলো, পড়া একটু কম হলো।', resultEn: 'Time with friends lifted your mood — studies slipped a little.' },
    ],
  },
  {
    level: 17, age: 16, stageBn: 'কামব্যাক', stageEn: 'Comeback',
    titleBn: 'এসএসসি পরীক্ষা', titleEn: 'SSC exam',
    storyBn: 'এসএসসি পরীক্ষা দিলেন। ফল বেরিয়েছে — সবাই আপনার ফলের অপেক্ষায়।',
    storyEn: 'You sat the SSC exam. The results are out — everyone is waiting for yours.',
    choices: [
      { labelBn: 'ভালো ফল করুন', labelEn: 'Get a good result', effect: { knowledge: 10, money: 2000, happiness: 15, debt: -2000 }, resultBn: 'ভালো ফল! বৃত্তির ৳২,০০০ পেলেন — ঋণ আরও কমল, পরিবার গর্বিত।', resultEn: 'Good result! ৳2,000 scholarship — debt down more, the family is proud.' },
      { labelBn: 'মাঝারি ফল করুন', labelEn: 'Get an average result', effect: { knowledge: 5, happiness: 5 }, resultBn: 'মাঝারি ফল হলো — কলেজে ভর্তি হওয়া যাবে।', resultEn: 'An average result — enough to get into college.' },
      { labelBn: 'খারাপ ফল — তবু হাল ছাড়বেন না', labelEn: 'Bad result — but never give up', effect: { resilience: 15, wisdom: 10 }, resultBn: 'ফল খারাপ হলো, কিন্তু আপনি ভেঙে পড়লেন না। পরের বার আরও ভালো হবে — এটাই সহনশীলতা।', resultEn: 'The result was bad, but you did not break. Next time will be better — that is resilience.' },
    ],
  },
  {
    level: 18, age: 17, stageBn: 'কামব্যাক', stageEn: 'Comeback',
    titleBn: 'কলেজ ও ছোট ব্যবসা', titleEn: 'College and a small business',
    storyBn: 'কলেজে ভর্তি হলেন। পাশাপাশি ভাবছেন — নিজের ছোট কিছু শুরু করলে ঋণ আরও দ্রুত শোধ হবে।',
    storyEn: 'You join college. Alongside, you think — starting something small of your own would repay the debt faster.',
    choices: [
      { labelBn: 'চায়ের দোকান খুলুন', labelEn: 'Open a tea stall', effect: { money: 4000, debt: -3000, resilience: 5 }, resultBn: 'ছোট চায়ের দোকান চলছে! ৳৪,০০০ আয় — ঋণ ৳৩,০০০ কমল।', resultEn: 'The small tea stall is running! ৳4,000 earned — debt down ৳3,000.' },
      { labelBn: 'টিউশনি বাড়ান', labelEn: 'Take on more tutoring', effect: { money: 3000, knowledge: 10, debt: -2000 }, resultBn: 'আরও ছাত্র পড়ালেন — ৳৩,০০০ আয়, ঋণ ৳২,০০০ কমল।', resultEn: 'More students, ৳3,000 earned, debt down ৳2,000.' },
      { labelBn: 'শুধু পড়াশোনা করুন', labelEn: 'Study only', effect: { knowledge: 15 }, resultBn: 'কলেজের পড়ায় মন দিলেন — জ্ঞান বাড়ছে।', resultEn: 'You focused on college studies — knowledge is growing.' },
    ],
  },
  {
    level: 19, age: 18, stageBn: 'কামব্যাক', stageEn: 'Comeback',
    titleBn: 'এইচএসসি', titleEn: 'HSC',
    storyBn: 'এইচএসসি পরীক্ষার বছর। ব্যবসা, টিউশনি, পড়া — সব একসাথে সামলাচ্ছেন। শরীর ক্লান্ত, কিন্তু মন শক্ত।',
    storyEn: 'The HSC year. Business, tutoring, studies — you are juggling it all. Your body is tired, but your mind is strong.',
    choices: [
      { labelBn: 'ভালো প্রস্তুতি নিন', labelEn: 'Prepare well', effect: { knowledge: 15, happiness: 5 }, resultBn: 'পরীক্ষার প্রস্তুতি দারুণ হলো!', resultEn: 'Exam preparation is excellent!' },
      { labelBn: 'ব্যবসা ও পড়া দুটোই', labelEn: 'Business and studies together', effect: { money: 4000, debt: -3000, knowledge: 5 }, resultBn: 'দুটোই সামলালেন — ৳৪,০০০ আয়, ঋণ ৳৩,০০০ কমল।', resultEn: 'You managed both — ৳4,000 earned, debt down ৳3,000.' },
      { labelBn: 'অসুস্থ হয়ে পড়লেন', labelEn: 'Fall ill', effect: { health: -15, resilience: 10, wisdom: 10 }, resultBn: 'জ্বরে পড়লেন, কিন্তু সুস্থ হয়ে ফিরলেন — কঠিন সময় মানুষকে শক্ত করে।', resultEn: 'Fever struck, but you recovered — hard times make people strong.' },
    ],
  },
  {
    level: 20, age: 19, stageBn: 'নতুন শুরু', stageEn: 'New beginning',
    titleBn: 'প্রথম চাকরি', titleEn: 'First job',
    storyBn: 'এইচএসসি শেষ। এখন সামনে বড় সিদ্ধান্ত — চাকরি নেবেন, নাকি নিজের দোকান বড় করবেন, নাকি পড়াশোনা চালিয়ে যাবেন?',
    storyEn: 'HSC is done. Now a big decision — take a job, grow your own shop, or continue studying?',
    choices: [
      { labelBn: 'চাকরি নিন', labelEn: 'Take a job', effect: { money: 8000, debt: -5000, happiness: 10 }, resultBn: 'প্রথম চাকরি পেলেন! ৳৮,০০০ বেতন — ঋণ ৳৫,০০০ কমল।', resultEn: 'You got your first job! ৳8,000 salary — debt down ৳5,000.' },
      { labelBn: 'নিজের দোকান বড় করুন', labelEn: 'Grow your own shop', effect: { money: 5000, debt: -5000, resilience: 10 }, resultBn: 'নিজের দোকান বড় হলো — নিজের ব্যবসা, নিজের স্বাধীনতা!', resultEn: 'Your own shop grew — your own business, your own freedom!' },
      { labelBn: 'পড়াশোনা চালিয়ে যান', labelEn: 'Continue studying', effect: { knowledge: 15, money: 2000 }, resultBn: 'বিশ্ববিদ্যালয়ের স্বপ্ন নিয়ে পড়া চালিয়ে গেলেন।', resultEn: 'You continue studying, dreaming of university.' },
    ],
  },
];

export function lifeLevel(level: number): LifeLevel | undefined {
  return LIFE_LEVELS.find((l) => l.level === level);
}

// ---------------------------------------------------------------------------
// The level-14 downfall — applied when the player ENTERS level 14.
// Money is wiped, ৳15,000 debt is taken on. Never a game over.
// ---------------------------------------------------------------------------

export const DOWNFALL_LEVEL = 14;
export const DOWNFALL_DEBT = 15000;

export function applyDownfall(save: LifeSave): LifeSave {
  if (save.downfallHit) return save;
  const { stats } = applyEffect(save.stats, save.debt, {
    money: -save.stats.money,
    debt: DOWNFALL_DEBT,
    health: -10,
    happiness: -20,
  });
  return {
    ...save,
    stats,
    debt: save.debt + DOWNFALL_DEBT,
    downfallHit: true,
    log: [
      {
        level: DOWNFALL_LEVEL,
        textBn: 'বিপদ! বাবার দোকানে আগুন — সব শেষ, ৳১৫,০০০ ঋণ।',
        textEn: 'Crisis! Fire at father\'s shop — everything lost, ৳15,000 debt.',
      },
      ...save.log,
    ].slice(0, 6),
  };
}

/**
 * Apply one choice at the current level. Returns the new save plus
 * the result text to show. Pure — the page persists the result.
 */
export function applyChoice(
  save: LifeSave,
  level: number,
  choiceIndex: number,
): { save: LifeSave; resultBn: string; resultEn: string } | null {
  const def = lifeLevel(level);
  if (!def) return null;
  const choice = def.choices[choiceIndex];
  if (!choice) return null;
  const { stats, debt } = applyEffect(save.stats, save.debt, choice.effect);
  const comebackDone = save.downfallHit && debt === 0 && !save.comebackDone;
  const next: LifeSave = {
    ...save,
    stats,
    debt,
    comebackDone: save.comebackDone || comebackDone,
    bestLevel: Math.max(save.bestLevel, level),
    log: [
      { level, textBn: choice.resultBn, textEn: choice.resultEn },
      ...save.log,
    ].slice(0, 6),
  };
  return { save: next, resultBn: choice.resultBn, resultEn: choice.resultEn };
}

// ---------------------------------------------------------------------------
// Daily events — one per Dhaka day, deterministic by date.
// ---------------------------------------------------------------------------

export interface DailyEvent {
  id: string;
  titleBn: string;
  titleEn: string;
  storyBn: string;
  storyEn: string;
  choices: LifeChoice[];
}

export const DAILY_EVENTS: readonly DailyEvent[] = [
  {
    id: 'rain', titleBn: 'বৃষ্টির দিন', titleEn: 'A rainy day',
    storyBn: 'আজ সারাদিন বৃষ্টি। বাইরে যাওয়া যাচ্ছে না — ঘরে বসে কী করবেন?',
    storyEn: 'Rain all day. You cannot go out — what will you do at home?',
    choices: [
      { labelBn: 'ঘরে বসে পড়ুন', labelEn: 'Study at home', effect: { knowledge: 5 }, resultBn: 'বৃষ্টির শব্দে পড়া হলো দারুণ!', resultEn: 'Studying to the sound of rain was wonderful!' },
      { labelBn: 'বৃষ্টিতে ভিজুন', labelEn: 'Play in the rain', effect: { health: -5, happiness: 10 }, resultBn: 'বৃষ্টিতে ভিজে মজা হলো — তবে সর্দি লাগতে পারে!', resultEn: 'Playing in the rain was fun — but you may catch a cold!' },
    ],
  },
  {
    id: 'uncle', titleBn: 'মামা এলেন', titleEn: 'Uncle visits',
    storyBn: 'মামা এলেন ঢাকা থেকে। সঙ্গে এনেছেন গল্প আর উপহার।',
    storyEn: 'Uncle visits from Dhaka, bringing stories and a gift.',
    choices: [
      { labelBn: 'গল্প শুনুন', labelEn: 'Listen to his stories', effect: { wisdom: 5, happiness: 5 }, resultBn: 'মামার জীবনের গল্প শুনে অনেক কিছু শিখলেন।', resultEn: 'You learned a lot from uncle\'s life stories.' },
      { labelBn: 'উপহার নিন', labelEn: 'Take the gift', effect: { money: 200 }, resultBn: 'মামা ৳২০০ দিলেন — জমিয়ে রাখুন!', resultEn: 'Uncle gave you ৳200 — save it!' },
    ],
  },
  {
    id: 'cricket', titleBn: 'পাড়ার ক্রিকেট', titleEn: 'Street cricket',
    storyBn: 'পাড়ায় ক্রিকেট ম্যাচ হচ্ছে। আপনার দলে একজন খেলোয়াড় কম।',
    storyEn: 'A cricket match is on in the neighbourhood. Your team is one player short.',
    choices: [
      { labelBn: 'খেলুন', labelEn: 'Play', effect: { health: 10, happiness: 5 }, resultBn: 'খেললেন আর জিতলেন — দারুণ দিন!', resultEn: 'You played and won — a great day!' },
      { labelBn: 'দর্শক হয়ে দেখুন', labelEn: 'Watch as a spectator', effect: { happiness: 5 }, resultBn: 'খেলা দেখে মজা পেলেন।', resultEn: 'Watching the match was fun.' },
    ],
  },
  {
    id: 'market', titleBn: 'বাজারে যাওয়া', titleEn: 'Going to market',
    storyBn: 'মা বললেন বাজার থেকে সবজি আনতে। দোকানদার দরদাম করছে।',
    storyEn: 'Mother asks you to buy vegetables from the market. The shopkeeper is bargaining.',
    choices: [
      { labelBn: 'দরদাম শিখুন', labelEn: 'Learn to bargain', effect: { wisdom: 5, money: 100 }, resultBn: 'দরদাম করে ৳১০০ বাঁচালেন — মা খুশি!', resultEn: 'You bargained and saved ৳100 — mother is happy!' },
      { labelBn: 'মিষ্টি খান', labelEn: 'Eat sweets', effect: { happiness: 10, money: -100 }, resultBn: 'মিষ্টি খেলেন — মজা হলো, টাকা কমল।', resultEn: 'You ate sweets — fun, but money went down.' },
    ],
  },
  {
    id: 'loadshedding', titleBn: 'লোডশেডিং', titleEn: 'Power cut',
    storyBn: 'বিদ্যুৎ চলে গেছে। মোমবাতির আলোয় বাড়ি অন্ধকার।',
    storyEn: 'The power is out. The house is dark in candlelight.',
    choices: [
      { labelBn: 'মোমবাতির আলোয় পড়ুন', labelEn: 'Study by candlelight', effect: { resilience: 5, knowledge: 5 }, resultBn: 'অন্ধকারেও পড়লেন — ইচ্ছাশক্তি বাড়ল!', resultEn: 'You studied in the dark — willpower grew!' },
      { labelBn: 'ঘুমিয়ে পড়ুন', labelEn: 'Go to sleep', effect: { health: 5 }, resultBn: 'তাড়াতাড়ি ঘুমালেন — শরীর ভালো থাকবে।', resultEn: 'You slept early — your body will thank you.' },
    ],
  },
  {
    id: 'culture', titleBn: 'সাংস্কৃতিক অনুষ্ঠান', titleEn: 'Cultural programme',
    storyBn: 'স্কুলে সাংস্কৃতিক অনুষ্ঠান। শিক্ষক আপনাকে গান গাইতে বললেন।',
    storyEn: 'A cultural programme at school. The teacher asks you to sing.',
    choices: [
      { labelBn: 'গান গান', labelEn: 'Sing a song', effect: { happiness: 10, relationships: 5 }, resultBn: 'গান গাইলেন — সবাই হাততালি দিল!', resultEn: 'You sang — everyone applauded!' },
      { labelBn: 'দর্শক হোন', labelEn: 'Watch from the audience', effect: { happiness: 5 }, resultBn: 'অন্যদের গান শুনে ভালো লাগল।', resultEn: 'Listening to others sing felt good.' },
    ],
  },
  {
    id: 'book', titleBn: 'নতুন বই', titleEn: 'A new book',
    storyBn: 'বন্ধুর কাছে একটা নতুন বই দেখলেন — গল্পের বই, খুব মজার।',
    storyEn: 'You spot a new book with a friend — a storybook, very interesting.',
    choices: [
      { labelBn: 'বইটি পড়ুন', labelEn: 'Read the book', effect: { knowledge: 10 }, resultBn: 'বইটি পড়ে অনেক কিছু জানলেন!', resultEn: 'Reading the book taught you a lot!' },
      { labelBn: 'বন্ধুকে ধার দিন', labelEn: 'Lend your friend a book', effect: { relationships: 10 }, resultBn: 'নিজের বই ধার দিলেন — বন্ধুত্ব বাড়ল।', resultEn: 'You lent your own book — friendship grew.' },
    ],
  },
];

/** Dhaka date string YYYY-MM-DD (Asia/Dhaka). */
export function dhakaDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Deterministic daily event for a Dhaka date (same event for everyone). */
export function dailyEventForDate(dateStr: string): DailyEvent {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  return DAILY_EVENTS[hash % DAILY_EVENTS.length];
}

// ---------------------------------------------------------------------------
// Offline income — returning after time away earns money from the
// current stage of life. Before any income source (level < 15)
// there is nothing to earn. Capped at 24h away.
// ---------------------------------------------------------------------------

export function hourlyIncome(level: number): number {
  if (level < 15) return 0;
  if (level <= 17) return 10; // part-time tutoring / shop work
  if (level === 18) return 25; // tea stall + tutoring
  return 50; // level 19–20: job / bigger shop
}

export function offlineIncome(
  save: LifeSave,
  now = Date.now(),
): { hours: number; amount: number } {
  const rate = hourlyIncome(save.level);
  if (rate === 0) return { hours: 0, amount: 0 };
  const elapsedMs = now - save.lastVisitTime;
  if (elapsedMs < 60 * 60 * 1000) return { hours: 0, amount: 0 };
  const hours = Math.min(24, Math.floor(elapsedMs / (60 * 60 * 1000)));
  // Round down to the nearest ৳10 — an honest, simple figure.
  const amount = Math.floor((rate * hours) / 10) * 10;
  return { hours, amount };
}

// ---------------------------------------------------------------------------
// Save / load (localStorage, guarded for SSR) + share card.
// ---------------------------------------------------------------------------

export function loadLifeSave(): LifeSave {
  try {
    if (typeof window === 'undefined') return newLife();
    const raw = window.localStorage.getItem(LIFE_SAVE_KEY);
    if (!raw) return newLife();
    const parsed = JSON.parse(raw) as Partial<LifeSave>;
    const base = newLife();
    if (typeof parsed.level !== 'number' || parsed.level < 1 || parsed.level > LIFE_MAX_LEVEL) {
      return base;
    }
    return {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      log: Array.isArray(parsed.log) ? parsed.log.slice(0, 6) : [],
    };
  } catch {
    return newLife();
  }
}

export function saveLifeSave(save: LifeSave): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LIFE_SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage unavailable — the game still works this session.
  }
}

/** Bangla digits for Bangla UI strings. */
export function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export function lifeShareText(save: LifeSave, lang: 'bn' | 'en'): string {
  const age = save.level - 1;
  const comeback = save.comebackDone
    ? lang === 'bn'
      ? '\n💪 বিপদ থেকে কামব্যাক! ঋণ শোধ করে ফিরে এসেছি।'
      : '\n💪 Comeback from crisis! I repaid the debt and bounced back.'
    : save.downfallHit && save.debt > 0
      ? lang === 'bn'
        ? `\n⚠️ এখনো ঋণ বাকি: ৳${toBnDigits(save.debt)} — তবু হাল ছাড়িনি।`
        : `\n⚠️ Debt still left: ৳${save.debt} — but I never gave up.`
      : '';
  if (lang === 'bn') {
    return `🌱 আমার জীবন — Eduvelto\nবয়স ${toBnDigits(age)} বছর · লেভেল ${toBnDigits(save.level)}/২০\n💰 টাকা: ৳${toBnDigits(save.stats.money)} · 📚 জ্ঞান: ${toBnDigits(save.stats.knowledge)} · 💪 সহনশীলতা: ${toBnDigits(save.stats.resilience)}${comeback}\nআপনিও খেলুন: eduvelto.com/games/life`;
  }
  return `🌱 My Life — Eduvelto\nAge ${age} · Level ${save.level}/20\n💰 Money: ৳${save.stats.money} · 📚 Knowledge: ${save.stats.knowledge} · 💪 Resilience: ${save.stats.resilience}${comeback}\nPlay it: eduvelto.com/games/life`;
}
