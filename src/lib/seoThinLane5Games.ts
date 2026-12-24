// Eduvelto — SEO/thin lane 5 (24 Dec 2026): games cluster.
//
// Measured by source content words (game guide + extra guide +
// more/FAQ, excluding shell, game UI labels and related cards) at
// main 993b68dd, these 12 sitemap game pages were the thinnest
// non-tool pages left (292-314 Bangla words; word-scramble already
// carries its own borderline guide, services start at 321, sitemap
// answers at 345, guides at 700+). Each entry below is original,
// game-specific technique and practice guidance in Bangla and
// English, checked against the page's existing guide so nothing
// repeats it. No new features, scores or mechanics are claimed,
// no counts/bylines/labels, no indexation change. Rendered under
// the game by src/pages/games/GameGuide.tsx.

import type { ThinGuide } from './thinLane4Guides';

export const SEO_THIN_LANE5_GAME_GUIDES: Record<string, ThinGuide> = {
  runner: {
    headingBn: 'ফাঁকের উচ্চতা পড়ে আগেভাগে তৈরি হওয়া',
    headingEn: 'Reading the gap heights ahead',
    paragraphsBn: [
      'রানারে শুধু সামনের বাধাটি দেখলেই হয় না, পরপর দুটি ফাঁকের উচ্চতার পার্থক্যটাই আসল পরীক্ষা। ফাঁক যদি হঠাৎ অনেক ওপরে উঠে যায়, আগের ফাঁক পার হওয়ার সঙ্গে সঙ্গেই ট্যাপের গতি বাড়াতে হয়; আবার ফাঁক নিচে নেমে এলে ট্যাপ থামিয়ে বইটিকে নিজে থেকে নামতে দেওয়াই নিরাপদ। অর্থাৎ প্রতিটি ফাঁক পার হওয়ার মুহূর্তেই পরের ফাঁকের দিকে চোখ সরিয়ে নিন — সিদ্ধান্তটা তখনই নেওয়া হয়ে যায়, বাধার কাছে পৌঁছে তাড়াহুড়ো করতে হয় না।',
      'ফাঁকে ঢোকার উচ্চতাও গুরুত্বপূর্ণ। ফাঁকের ঠিক মাঝখান দিয়ে যাওয়ার চেষ্টা করলে ওপর-নিচ দুই দিকেই ভুলের জায়গা থাকে; কিনারা ঘেঁষে ঢুকলে সামান্য ট্যাপের ভুলেই ধাক্কা লাগে। তাই লক্ষ্য রাখুন ফাঁকের মাঝামাঝি থাকা, আর উচ্চতা বদলাতে হলে ছোট ছোট ট্যাপে ধীরে ধীরে বদলান — একবারে বড় লাফ দিলে নামার সময় নিয়ন্ত্রণ হারায়।',
      'অনুশীলনের সময় স্কোরের চেয়ে ধারাবাহিকতার দিকে নজর দিন: পরপর কয়েক রাউন্ডে কাছাকাছি স্কোর আসা মানে ছন্দ তৈরি হয়েছে, তখনই সেরা স্কোর ভাঙার চেষ্টা সফল হয়। হাত ক্লান্ত হলে বা চোখ জ্বালা করলে বিরতি নিন — ক্লান্ত অবস্থায় ট্যাপের সময় এলোমেলো হয়ে যায় এবং ভালো রাউন্ডও মাঝপথে শেষ হয়।',
    ],
    paragraphsEn: [
      'In Runner, watching only the next obstacle is not enough — the real test is the height difference between two gaps in a row. If the gap suddenly jumps higher, you must tap faster the moment you clear the previous one; if it drops lower, stop tapping and let the book sink on its own. Move your eyes to the following gap as soon as you pass each obstacle, so the decision is made early instead of in a panic at the barrier.',
      'Your entry height matters too. Passing through the middle of a gap leaves room for error above and below, while entering near an edge means one mistimed tap ends the run. Aim for the centre of every gap, and change height with small taps rather than one big jump, because a large climb is hard to control on the way down.',
      'While practising, watch consistency more than score: several rounds landing near the same score means your rhythm is set, and that is when record attempts succeed. Rest when your hand tires or your eyes strain — tired tapping loses its timing, and even a good run ends early.',
    ],
    bulletsBn: [
      'ফাঁক পার হলেই চোখ পরের ফাঁকে সরান, বইয়ের দিকে তাকিয়ে থাকবেন না।',
      'ফাঁকের মাঝখান দিয়ে যান — দুই দিকেই ভুল শোধরানোর জায়গা থাকে।',
      'উঁচু ফাঁকের জন্য আগেভাগে গতি বাড়ান, নিচু ফাঁকের জন্য ট্যাপ থামান।',
      'ক্লান্ত হলে বিরতি নিন; এলোমেলো ট্যাপে ভালো রাউন্ডও নষ্ট হয়।',
    ],
    bulletsEn: [
      'Shift your eyes to the next gap as soon as you clear one.',
      'Pass through the centre of each gap to keep margin on both sides.',
      'Speed up early for a high gap; stop tapping for a low one.',
      'Take a break when tired — ragged tapping ruins good runs.',
    ],
  },
  'number-memory': {
    headingBn: 'সংখ্যা মনে রাখার তিনটি আলাদা কৌশল',
    headingEn: 'Three different ways to hold a number',
    paragraphsBn: [
      'সংখ্যাকে দলে ভাগ করা ছাড়াও আরও দুটি কৌশল কাজে দেয়। প্রথমটি হলো ছবি বানানো: অঙ্কগুলোকে পরিচিত জিনিসের সঙ্গে মেলান, যেমন জন্মতারিখ, বাড়ির নম্বর বা বাসের রুট — পরিচিত সংখ্যার সঙ্গে জুড়ে দিলে নতুন সংখ্যা মনে থাকে বেশি দিন। দ্বিতীয়টি হলো ছন্দ: অঙ্কগুলোকে মনে মনে একটি সুর বা তালে পড়ুন, যেমন ছড়া মুখস্থ করার মতো — তাল থাকলে মাঝখানের অঙ্ক বাদ পড়ার সম্ভাবনা কমে।',
      'লেখার সময় তাড়াহুড়ো সবচেয়ে বড় শত্রু। সংখ্যা লুকিয়ে গেলে প্রথমে পুরো সংখ্যাটি মনে মনে একবার বলে নিন, তারপর দল ধরে ধরে লিখুন। কোনো দলে সন্দেহ হলে থামুন, আগের দলগুলো আবার মনে করুন — ধারাবাহিকতা মনে পড়লে হারানো দলটিও প্রায়ই ফিরে আসে। এলোমেলো অনুমানে লিখলে ভুল নিশ্চিত, কিন্তু এক মুহূর্ত ভাবলে সঠিক অঙ্ক মনে পড়তে পারে।',
      'এই অনুশীলন পড়াশোনাতেও কাজে লাগে: সাল, সূত্রের ধ্রুবক বা মানচিত্রের স্থানাঙ্ক মনে রাখতে একই দল-ভাগ আর ছবি-বানানোর কৌশল ব্যবহার করুন। তবে মনে রাখবেন, খেলায় সংখ্যা অল্প সময়ের জন্য মনে রাখতে হয় — পরীক্ষার জন্য দীর্ঘমেয়াদে মনে রাখতে হলে লিখে অনুশীলন ও ব্যবধানে পুনরাবৃত্তি দুটোই দরকার।',
    ],
    paragraphsEn: [
      'Beyond splitting a number into groups, two more techniques help. The first is making a picture: tie the digits to familiar things such as a birth date, a house number or a bus route — a new number attached to a known one stays in memory longer. The second is rhythm: read the digits silently to a beat, the way a rhyme is memorised, because a steady rhythm makes a dropped middle digit less likely.',
      'Rushing while typing is the biggest enemy. When the number hides, say the whole thing silently once, then type it group by group. If one group feels doubtful, pause and recall the groups before it — the sequence often brings the missing group back. Guessing at random guarantees a mistake, while a moment of thought can recover the right digits.',
      'The same practice helps studying: use grouping and picture-making for years, formula constants or map coordinates. Remember, though, that the game only asks for short-term recall — keeping facts for an exam also needs written practice and spaced repetition.',
    ],
    bulletsBn: [
      'অঙ্ককে পরিচিত তারিখ বা নম্বরের সঙ্গে মিলিয়ে ছবি বানান।',
      'মনে মনে তালে পড়ুন — ছন্দ থাকলে মাঝের অঙ্ক বাদ পড়ে না।',
      'লেখার আগে পুরো সংখ্যাটি মনে মনে একবার বলে নিন।',
      'সন্দেহ হলে থামুন; আগের দল মনে করলে হারানো দল ফিরে আসে।',
    ],
    bulletsEn: [
      'Attach digits to a familiar date or number as a picture.',
      'Read silently to a rhythm so middle digits are not dropped.',
      'Say the whole number silently once before typing.',
      'Pause on doubt — recalling earlier groups revives the lost one.',
    ],
  },
  'drive-3d': {
    headingBn: 'যাত্রীর ট্রিপকে তিন ধাপে ভাগ করে চালানো',
    headingEn: 'Driving each passenger trip in three phases',
    paragraphsBn: [
      'প্রতিটি ট্রিপকে তিন ধাপে ভাবুন: যাত্রীর কাছে পৌঁছানো, যাত্রী নিয়ে গন্তব্যের দিকে যাওয়া, আর গন্তব্যের কাছে ধীরে থামা। প্রথম ধাপে তাড়াহুড়ো করে লাভ নেই, কারণ যাত্রী তোলার আগেই ধাক্কা লাগলে সময় ও আয় দুটোই যায়। মাঝের ধাপে সোজা রাস্তায় গতি তুলুন, কিন্তু মোড়ের আগেই গতি কমান — মোড়ে ঢোকার পর ব্রেক করলে গাড়ি বাইরের দিকে সরে গিয়ে অন্য গাড়ির গায়ে লাগতে পারে।',
      'শহরের রাস্তা চেনার সবচেয়ে ভালো উপায় হলো ল্যান্ডমার্ক ধরে মনে রাখা: কোন মোড়ে বড় ভবন, কোন রাস্তা সোজা গিয়ে কোথায় মেশে। প্রতিটি ট্রিপের পর মনে করুন কোথায় সময় নষ্ট হলো — ভুল মোড়, বেশি ধীর গতি, নাকি ট্রাফিকে আটকে থাকা। এই হিসাবটাই পরের ট্রিপে ছোট রাস্তা বেছে নিতে সাহায্য করে, আর ছোট রাস্তা মানেই একই সময়ে বেশি ট্রিপ।',
      'বাস্তব রাস্তায়ও একই নিয়ম: মোড়ের আগে গতি কমানো, সামনের গাড়ি থেকে দূরত্ব রাখা, আর গন্তব্য আগে থেকে জেনে রাস্তা ঠিক করা। খেলায় ধাক্কা লাগলে শুধু পয়েন্ট যায়, বাস্তবে যায় প্রাণ — তাই খেলার সতর্ক অভ্যাসটা রাস্তায় নিয়ে যাওয়াই এই খেলার সবচেয়ে বড় লাভ।',
    ],
    paragraphsEn: [
      'Think of every trip in three phases: reaching the passenger, carrying them towards the destination, and slowing to stop at the end. Hurrying in the first phase gains nothing, because a crash before pickup costs both time and earnings. In the middle phase, build speed on straights but slow down before each turn — braking inside the turn pushes the car outwards into other traffic.',
      'The best way to learn the city is by landmarks: which corner has the big building, which street runs straight into which. After each trip, recall where time was lost — a wrong turn, driving too slowly, or sitting in traffic. That review is what lets you pick shorter routes next time, and shorter routes mean more trips in the same time.',
      'The same rules hold on real roads: slow before turns, keep distance from the vehicle ahead, and decide your route before setting off. In the game a crash only costs points; on the street it can cost lives, so carrying the careful habit out of the game is its biggest reward.',
    ],
    bulletsBn: [
      'যাত্রী তোলার আগে তাড়াহুড়ো নয় — ধাক্কায় সময় ও আয় দুটোই যায়।',
      'মোড়ের আগেই গতি কমান, মোড়ের ভেতরে ব্রেক করবেন না।',
      'ল্যান্ডমার্ক ধরে রাস্তা মনে রাখুন, প্রতিটি ট্রিপের পর ভুল খুঁজুন।',
      'ছোট রাস্তা মানেই একই সময়ে বেশি ট্রিপ ও বেশি আয়।',
    ],
    bulletsEn: [
      'Do not rush before pickup — a crash costs time and earnings.',
      'Slow down before the turn, not inside it.',
      'Learn streets by landmarks and review each trip for lost time.',
      'Shorter routes mean more trips and more fares in the same time.',
    ],
  },
  'human-benchmark': {
    headingBn: 'চারটি স্কোর একসঙ্গে পড়ার নিয়ম',
    headingEn: 'How to read the four scores together',
    paragraphsBn: [
      'চারটি পরীক্ষার স্কোর আলাদা আলাদা সংখ্যা হলেও একসঙ্গে পড়লে নিজের মনোযোগের ছবি পরিষ্কার হয়। প্রতিক্রিয়ার গতি ভালো কিন্তু সংখ্যার স্মৃতি দুর্বল হলে বোঝা যায় সমস্যা গতিতে নয়, মনে রাখায়; আবার লক্ষ্যভেদে ভুল বেশি হলে হাতের নিয়ন্ত্রণ বা তাড়াহুড়োই কারণ। তাই কোন পরীক্ষায় পিছিয়ে আছেন সেটা জানাই অর্ধেক উন্নতি — অনুশীলন তখন ঠিক জায়গায় দেওয়া যায়।',
      'স্কোর মাপার সময় পরিবেশ এক রাখুন: একই যন্ত্র, একই রকম আলো, আর বিশ্রাম নেওয়া মন। ক্লান্ত অবস্থায় বা ভিড়ের মধ্যে মাপলে স্কোর খারাপ আসবে, সেটা ক্ষমতার অভাব নয়। আবার একই পরীক্ষা পরপর অনেকবার দিলে অনুশীলনের প্রভাবেই স্কোর ভালো হয় — সেটাকে আসল উন্নতি ভেবে ভুল করবেন না; কয়েক দিন বিরতি দিয়ে আবার মাপলে প্রকৃত অবস্থা বোঝা যায়।',
      'মনে রাখবেন, এই পরীক্ষাগুলো মজার অনুশীলন, বুদ্ধিমত্তার সনদ নয়। স্কোর কম হলে হতাশ হওয়ার কিছু নেই — স্মৃতি, মনোযোগ আর হাতের নিয়ন্ত্রণ সবই অনুশীলনে বাড়ে, আর পড়াশোনায় এই তিনটিরই সরাসরি কাজ আছে: পাঠ মনে রাখা, প্রশ্নে মনোযোগ ধরে রাখা, আর সময়মতো উত্তর লেখা।',
    ],
    paragraphsEn: [
      'The four scores are separate numbers, but read together they give a clear picture of your attention. Fast reactions with weak number memory point to a memory problem, not a speed problem; many misses in the aim test point to hand control or rushing. Knowing which test lags behind is half the improvement, because practice can then go to the right place.',
      'Keep conditions the same when measuring: the same device, similar light, and a rested mind. Testing while tired or in a noisy crowd lowers scores without meaning lower ability. Repeating one test many times in a row also inflates the score through familiarity — do not mistake that for real improvement; measure again after a few days away to see your true level.',
      'Remember these tests are enjoyable practice, not a certificate of intelligence. A low score is nothing to be upset about — memory, attention and hand control all improve with practice, and all three serve studying directly: remembering lessons, holding focus on questions, and writing answers in time.',
    ],
    bulletsBn: [
      'কোন পরীক্ষায় পিছিয়ে আছেন জানুন — অনুশীলন সেখানেই দিন।',
      'একই যন্ত্র ও বিশ্রাম নেওয়া মনে মাপুন, নইলে তুলনা ভুল হবে।',
      'পরপর অনেকবার দিলে স্কোর বাড়ে অভ্যাসে, সেটা আসল উন্নতি নয়।',
      'এটি অনুশীলন, বুদ্ধির সনদ নয় — কম স্কোরে হতাশ হবেন না।',
    ],
    bulletsEn: [
      'Find which test lags and aim your practice there.',
      'Measure on the same device with a rested mind for fair comparison.',
      'Back-to-back repeats inflate scores through familiarity alone.',
      'This is practice, not an intelligence certificate — low scores improve.',
    ],
  },
  'map-pin': {
    headingBn: 'আপেক্ষিক অবস্থান ধরে জায়গা খোঁজা',
    headingEn: 'Finding places by relative position',
    paragraphsBn: [
      'মানচিত্রে জায়গা খোঁজার সবচেয়ে নির্ভরযোগ্য উপায় হলো আপেক্ষিক অবস্থান: জায়গাটি কোন বড় নদীর কোন পাশে, উপকূল থেকে কতটা ভেতরে, আর পরিচিত কোন শহরের কোন দিকে। যেমন একটি জেলার নাম শুনলে প্রথমে ভাবুন সেটি দেশের উত্তর, দক্ষিণ, পূর্ব না পশ্চিম অংশে — এই মোটা ধারণাটাই পিনকে সঠিক এলাকায় নিয়ে যায়, তারপর নদী ও সীমানা ধরে সূক্ষ্ম অবস্থান ঠিক করুন।',
      'ভুল হলে আসল অবস্থানটি শুধু দেখেই ছেড়ে দেবেন না; নিজের পিন থেকে আসল জায়গা কোন দিকে ও কত দূরে ছিল তা খেয়াল করুন। বারবার একই দিকে ভুল হলে বুঝবেন আপনার মানসিক মানচিত্রে সেই এলাকাটি সরে আছে — তখন ওই বিভাগের জেলাগুলো একসঙ্গে সাজিয়ে মনে রাখুন। ভুলের ধরন বোঝাই দ্রুত শেখার চাবিকাঠি।',
      'ভূগোল পরীক্ষায় মানচিত্র চিহ্নিতকরণে ঠিক এই দক্ষতাই লাগে: জায়গার নাম দেখে বিভাগ, নদী আর প্রতিবেশী জেলা ধরে অবস্থান বের করা। খেলতে খেলতে যে মানসিক মানচিত্র তৈরি হয়, তা বইয়ের মানচিত্র মুখস্থ করার চেয়ে বেশি দিন মনে থাকে, কারণ প্রতিটি জায়গা ভুল ও সংশোধনের মধ্য দিয়ে শেখা হয়।',
    ],
    paragraphsEn: [
      'The most reliable way to find a place on a map is relative position: which side of a big river it sits on, how far inland from the coast, and in which direction from a city you know. Hearing a district name, first decide whether it lies in the north, south, east or west of the country — that rough idea puts the pin in the right region, then rivers and borders refine the exact spot.',
      'When you miss, do not just glance at the real location; note which direction and how far it was from your pin. Missing repeatedly in the same direction means that region sits shifted in your mental map — then memorise that division’s districts together in order. Understanding your error pattern is the key to learning fast.',
      'Map-marking in geography exams needs exactly this skill: from a place name, work out the position through its division, rivers and neighbouring districts. The mental map built while playing lasts longer than memorising a book map, because every place is learned through a mistake and its correction.',
    ],
    bulletsBn: [
      'আগে দেশের কোন অংশে, তারপর নদী-সীমানা ধরে সূক্ষ্ম অবস্থান।',
      'ভুলের দিক ও দূরত্ব খেয়াল করুন — একই দিকে বারবার ভুল মানে মানসিক মানচিত্র সরে আছে।',
      'দুর্বল বিভাগের জেলাগুলো একসঙ্গে সাজিয়ে মনে রাখুন।',
      'এই দক্ষতাই ভূগোল পরীক্ষার মানচিত্র চিহ্নিতকরণে কাজে লাগে।',
    ],
    bulletsEn: [
      'Fix the region of the country first, then refine by rivers and borders.',
      'Note the direction and distance of each miss — repeated same-direction errors reveal a shifted mental map.',
      'Memorise a weak division’s districts together in order.',
      'This is the same skill geography map-marking questions require.',
    ],
  },
  'math-duel': {
    headingBn: 'অঙ্কভেদে ছোট ছোট শর্টকাট',
    headingEn: 'Small shortcuts for each operation',
    paragraphsBn: [
      'দ্রুত হিসাবের আসল রহস্য প্রতিটি অঙ্কের ধরন অনুযায়ী ছোট কৌশল। যোগের ক্ষেত্রে গোল সংখ্যা বানিয়ে নিন: ৪৭ + ৩৮ মানে ৪৭ + ৪০ − ২ = ৮৫। বিয়োগে একইভাবে ৯২ − ৩৭ মানে ৯২ − ৪০ + ৩ = ৫৫। গুণের ক্ষেত্রে দ্বিগুণ-অর্ধেক কৌশল কাজে দেয়: ১৬ × ২৫ মানে ৮ × ৫০ = ৪০০। ভাগে গুণের উল্টো ভাবুন — ভাগফল কত হলে গুণ মিলবে, সেটা ভাবলেই উত্তর আসে।',
      'উত্তর দেওয়ার আগে এক মুহূর্তে আন্দাজ যাচাই করুন: দুটি দুই-অঙ্কের সংখ্যার যোগফল দুই অঙ্কের বেশি হলে শতক পেরোবে কি না, গুণফল জোড় না বিজোড় হবে — এই ছোট যাচাই ভুল অপশন বেছে নেওয়া থেকে বাঁচায়। ধারাবাহিক সঠিক উত্তরের বোনাস থাকায় একটি ভুল শুধু সেই অঙ্কের পয়েন্ট নয়, জমে ওঠা বোনাসের ধারাও ভেঙে দেয়; তাই সন্দেহ হলে এক সেকেন্ড ভেবে নেওয়া লাভজনক।',
      'অনুশীলনের সময় কোন ধরনের অঙ্কে সময় বেশি লাগছে তা লক্ষ করুন। বেশিরভাগের ক্ষেত্রে ভাগ আর বড় গুণেই সময় যায় — সেই দুটি আলাদা করে অনুশীলন করলে মোট স্কোর দ্রুত বাড়ে। পরীক্ষার হলে বড় অঙ্কের ভেতরের ছোট হিসাবগুলোতেই এই গতি কাজে লাগে, ভুলও কমে।',
    ],
    paragraphsEn: [
      'Fast calculation is really a set of small tricks, one per operation. For addition, make a round number: 47 + 38 is 47 + 40 − 2 = 85. Subtraction works the same way: 92 − 37 is 92 − 40 + 3 = 55. For multiplication, doubling and halving helps: 16 × 25 is 8 × 50 = 400. For division, think backwards from multiplication — what number multiplied back gives the total?',
      'Before answering, spend a split second on a sanity check: whether adding two two-digit numbers crosses a hundred, or whether a product should be even or odd. These small checks prevent choosing a wrong option. Because streaks earn bonus points, one mistake costs not only that sum but the whole bonus chain, so pausing a second when unsure is profitable.',
      'While practising, notice which operation eats your time. For most players it is division and larger multiplication — drilling those two separately raises the total score fastest. In exam halls, this speed serves the small calculations inside bigger problems, and errors fall too.',
    ],
    bulletsBn: [
      'যোগ-বিয়োগে গোল সংখ্যা বানিয়ে পরে ঠিক করে নিন।',
      'গুণে দ্বিগুণ-অর্ধেক কৌশল, ভাগে গুণের উল্টো ভাবনা।',
      'উত্তরের আগে জোড়-বিজোড় ও শতক পেরোনোর আন্দাজ যাচাই করুন।',
      'যে অঙ্কে সময় বেশি লাগে, সেটি আলাদা করে অনুশীলন করুন।',
    ],
    bulletsEn: [
      'Make round numbers in addition and subtraction, then adjust.',
      'Double-and-halve for multiplication; reverse-think division.',
      'Sanity-check even/odd and crossing a hundred before answering.',
      'Drill separately whichever operation costs you the most time.',
    ],
  },
  'color-blind': {
    headingBn: 'গ্রিড ভাগ করে খোঁজার পদ্ধতি',
    headingEn: 'Searching the grid in sections',
    paragraphsBn: [
      'আলাদা রঙের ঘরটি খুঁজতে পুরো গ্রিডে এলোমেলো চোখ বোলালে অনেক ঘর দুবার দেখা হয়, আবার কিছু ঘর বাদও পড়ে। তার বদলে গ্রিডকে মনে মনে চার ভাগে ভাগ করুন এবং এক ভাগ শেষ করে পরের ভাগে যান। প্রতিটি ভাগে চোখ ধীরে সারি ধরে এগোক — হালকা ঘরটি প্রায়ই চোখের কোণে ধরা পড়ে, সরাসরি তাকালে মিলিয়ে যায়।',
      'পরিবেশও ফল বদলে দেয়। পর্দার উজ্জ্বলতা মাঝারি রাখুন, ঘরে পর্যাপ্ত আলো থাকুক, আর পর্দায় সরাসরি রোদ পড়লে জায়গা বদলান। চোখ ক্লান্ত হলে সূক্ষ্ম রঙের পার্থক্য ধরা পড়ে না — কিছুক্ষণ দূরে তাকিয়ে চোখ বিশ্রাম দিয়ে আবার শুরু করুন। ভুল ঘরে চাপ দিলে সময় নষ্ট হয়, তাই সন্দেহ হলে আরেকবার পুরো ভাগটা দেখে নিন।',
      'মনে রাখবেন, এটি মজার খেলা, চোখের চিকিৎসা পরীক্ষা নয়। রঙ চেনায় সত্যিই সমস্যা মনে হলে বিশেষজ্ঞ চিকিৎসকের কাছে সঠিক পরীক্ষা করান। তবে রঙের সূক্ষ্ম পার্থক্য লক্ষ করার অভ্যাস ছবি আঁকা, নকশা আর বিজ্ঞান ব্যবহারিক ক্লাসে রঙের পরিবর্তন দেখার কাজে সত্যিই সাহায্য করে।',
    ],
    paragraphsEn: [
      'Scanning the whole grid at random makes you check some squares twice and skip others entirely. Instead, divide the grid mentally into four sections and finish one before moving to the next. Let your eyes travel slowly row by row within each section — the lighter square often shows at the corner of your vision and vanishes when stared at directly.',
      'Your surroundings change the result too. Keep screen brightness moderate, play in a well-lit room, and move if sunlight falls on the screen. Tired eyes miss subtle shade differences, so look into the distance for a while and restart rested. Tapping a wrong square wastes time, so when in doubt, scan that section once more.',
      'Remember this is a fun game, not a medical eye test. If you genuinely suspect a colour-vision problem, get a proper examination from a specialist. Still, the habit of noticing fine colour differences genuinely helps in drawing, design, and watching colour changes in science practicals.',
    ],
    bulletsBn: [
      'গ্রিডকে চার ভাগে ভাগ করে এক ভাগ씩 শেষ করুন।',
      'সারি ধরে ধীরে চোখ বোলান; হালকা ঘর চোখের কোণে ধরা পড়ে।',
      'মাঝারি উজ্জ্বলতা ও ভালো আলোতে খেলুন, রোদ এড়িয়ে চলুন।',
      'সন্দেহ হলে আবার দেখুন — ভুল চাপে সময় নষ্ট হয়।',
    ],
    bulletsEn: [
      'Divide the grid into four sections and finish one at a time.',
      'Scan slowly row by row; the odd square shows in peripheral vision.',
      'Play at moderate brightness in good light, away from glare.',
      'When unsure, look again — a wrong tap wastes time.',
    ],
  },
  'perfect-circle': {
    headingBn: 'বৃত্তের কোথায় ভুল হয়, সেটা পড়া',
    headingEn: 'Reading where your circle goes wrong',
    paragraphsBn: [
      'স্কোর কম হলে শুধু আবার আঁকলেই হবে না, বৃত্তের কোন অংশে ভুল হচ্ছে তা দেখুন। এক পাশ চ্যাপ্টা হলে বুঝবেন সেই জায়গায় গতি বদলেছে বা হাত থেমেছে; শুরু ও শেষের জোড়া না মিললে শেষ অংশে তাড়াহুড়ো হয়েছে। বেশিরভাগের বৃত্ত একদিকে ডিমের মতো লম্বা হয়, কারণ কবজি ঘোরানো সহজ কিন্তু আঙুল টানা কঠিন — তাই পুরো বাহু ঘোরানোর অভ্যাসই আকার গোল রাখে।',
      'শুরুর বিন্দুও ফল বদলায়। ওপর থেকে শুরু করলে শেষ অংশ নিচে এসে মেলাতে হয়, যেখানে হাতের নিয়ন্ত্রণ কম; পাশ থেকে শুরু করলে জোড়া মেলানো অনেকের জন্য সহজ হয়। দুই জায়গা থেকেই কয়েকবার এঁকে দেখুন কোনটিতে স্কোর স্থির থাকে। বড় বৃত্তে ছোট ভুল শতাংশে কম ধরা পড়ে, তাই প্রথমে বড় আকারে ছন্দ তৈরি করে ধীরে ধীরে ছোট আকারে যান।',
      'হাতের স্থিরতা লেখা, জ্যামিতির চিত্র আর যন্ত্র ব্যবহারে সরাসরি কাজে লাগে। প্রতিদিন অল্প কয়েকবার আঁকলেই বোঝা যাবে কোন গতিতে আপনার হাত সবচেয়ে স্থির থাকে — সেই গতিটাই ধরে রাখা আসল কৌশল, জোর করে ধীরে আঁকা নয়।',
    ],
    paragraphsEn: [
      'When the score is low, simply redrawing is not enough — look at which part of the circle goes wrong. A flattened side means your speed changed or your hand paused there; a gap where start and end meet means you rushed the finish. Most circles stretch into an egg shape because rotating the wrist is easy while pulling the fingers is hard, so turning the whole arm keeps the shape round.',
      'Your starting point changes the result too. Starting at the top means closing the loop at the bottom, where hand control is weakest; starting from the side makes joining easier for many players. Try both a few times and keep whichever gives steadier scores. Small errors count for less on a large circle, so build rhythm big first, then move to smaller sizes.',
      'Hand steadiness serves handwriting, geometry diagrams and using instruments directly. A few attempts a day reveal the speed at which your hand is steadiest — holding that speed is the real technique, not forcing yourself to draw slowly.',
    ],
    bulletsBn: [
      'চ্যাপ্টা পাশ মানে সেখানে গতি বদলেছে বা হাত থেমেছে।',
      'কবজি নয়, পুরো বাহু ঘোরান — আকার গোল থাকবে।',
      'ওপর ও পাশ, দুই জায়গা থেকে শুরু করে স্থির স্কোরেরটা বেছে নিন।',
      'বড় বৃত্তে ছন্দ তৈরি করে ধীরে ধীরে ছোট আকারে যান।',
    ],
    bulletsEn: [
      'A flattened side means speed changed or the hand paused there.',
      'Rotate the whole arm, not just the wrist, to stay round.',
      'Try starting at the top and the side; keep the steadier one.',
      'Build rhythm on large circles before shrinking the size.',
    ],
  },
  reaction: {
    headingBn: 'আন্দাজ আর আসল প্রতিক্রিয়ার পার্থক্য',
    headingEn: 'Anticipation versus real reaction',
    paragraphsBn: [
      'এই খেলায় সবচেয়ে বড় ফাঁদ হলো আন্দাজে চাপ দেওয়া। সবুজ হওয়ার আগেই চাপ দিলে সেই চেষ্টা বাতিল হয়, আর আন্দাজে পাওয়া কম সময় আসল প্রতিক্রিয়াও নয়। প্রকৃত প্রতিক্রিয়া মানে চোখে সবুজ দেখা, মস্তিষ্কে সিদ্ধান্ত, তারপর আঙুলের নড়াচড়া — এই তিন ধাপের মোট সময়ই মাপা হয়। তাই মন শান্ত রেখে শুধু রঙ বদলের দিকে তাকিয়ে থাকাই সঠিক পদ্ধতি।',
      'যন্ত্রও ফলে প্রভাব ফেলে: পর্দা ও স্পর্শের সাড়া দেওয়ার সময় যন্ত্রভেদে আলাদা, তাই বন্ধুর সঙ্গে তুলনা করতে হলে একই যন্ত্রে পালা করে খেলুন। নিজের উন্নতি মাপতে একই যন্ত্রে, একই রকম অবস্থায় কয়েকবারের গড় নিন — একবারের সেরা সময় ভাগ্যেরও হতে পারে, গড়ই আসল ছবি দেয়।',
      'ঘুম কম হলে বা মন ক্লান্ত থাকলে প্রতিক্রিয়া ধীর হয়, খেলাতেই তা ধরা পড়ে। পরীক্ষা বা খেলাধুলার আগের রাতে পর্যাপ্ত ঘুম কেন জরুরি, এই ছোট পরীক্ষাটি তা হাতে-কলমে বুঝিয়ে দেয়। দ্রুত প্রতিক্রিয়া রাস্তা পারাপার, খেলাধুলা আর গাড়ি চালানায় সরাসরি নিরাপত্তার সঙ্গে জড়িত।',
    ],
    paragraphsEn: [
      'The biggest trap in this game is tapping on a guess. Pressing before green cancels the attempt, and a lucky early tap is not a real reaction anyway. True reaction time covers seeing the green, the brain deciding, and the finger moving — all three stages together. Keeping your mind calm and watching only for the colour change is the right method.',
      'The device affects results as well: screen and touch response differ between phones, so compare with a friend by taking turns on the same device. To measure your own improvement, average several attempts on the same device in similar conditions — a single best time can be luck, while the average shows the true picture.',
      'Short sleep or a tired mind slows reactions, and the game makes that visible. This small test shows in practice why enough sleep matters before exams or sport. Fast reactions connect directly to safety in crossing roads, playing sport and driving.',
    ],
    bulletsBn: [
      'আন্দাজে চাপ দিলে চেষ্টা বাতিল — শুধু রঙ বদল দেখে চাপ দিন।',
      'তুলনা করতে একই যন্ত্রে পালা করে খেলুন।',
      'একবারের সেরা নয়, কয়েকবারের গড়ই আসল গতি।',
      'ঘুম কম হলে প্রতিক্রিয়া ধীর হয় — খেলাতেই ধরা পড়ে।',
    ],
    bulletsEn: [
      'Guessing cancels the attempt — tap only on seeing green.',
      'Compare fairly by taking turns on the same device.',
      'The average of several attempts, not one best, is your true speed.',
      'Short sleep slows reactions, and the game reveals it.',
    ],
  },
  'higher-or-lower': {
    headingBn: 'পরিচিত মাপকাঠি দিয়ে আন্দাজ করা',
    headingEn: 'Estimating against familiar benchmarks',
    paragraphsBn: [
      'অপরিচিত তথ্য আন্দাজের সবচেয়ে ভালো উপায় হলো পরিচিত মাপকাঠির সঙ্গে তুলনা। জনসংখ্যার প্রশ্নে নিজের দেশের জনসংখ্যাকে মাপকাঠি ধরুন, উচ্চতায় পরিচিত পাহাড় বা ভবন, দৈর্ঘ্যে পরিচিত নদী। বামের মানটি মাপকাঠির তুলনায় অনেক বড় হলে ডানেরটি সাধারণত কম হবে, আর মানটি ছোট হলে বেশি হওয়ার সম্ভাবনা বাড়ে — এই সম্ভাবনার হিসাবই ধারাবাহিক সঠিক উত্তরের ভিত্তি।',
      'একক সবসময় খেয়াল করুন: মিটার আর কিলোমিটার, বর্গকিলোমিটার আর হেক্টর গুলিয়ে ফেললেই উত্তর উল্টে যায়। সংখ্যা দুটি কাছাকাছি মনে হলে তাড়াহুড়ো না করে ভাবুন কোন তথ্যটি আপনি আগে শুনেছেন — পরিচিত নাম মানেই বড় মান নয়, অনেক বিখ্যাত জায়গার আয়তন বা জনসংখ্যা প্রত্যাশার চেয়ে কম।',
      'প্রতিটি রাউন্ডে আসল মান দেখানো হয়, সেটাই শেখার সুযোগ। ভুল হলে সঠিক মানটি মনে মনে মাপকাঠির সঙ্গে বেঁধে রাখুন — যেমন এই নদীটি পরিচিত নদীর চেয়ে লম্বা না ছোট। এভাবে খেলতে খেলতে জনসংখ্যা, উচ্চতা আর আয়তনের একটি মানসিক তালিকা তৈরি হয়, যা সাধারণ জ্ঞান পরীক্ষায় সরাসরি কাজে লাগে।',
    ],
    paragraphsEn: [
      'The best way to estimate an unfamiliar fact is against a familiar benchmark. For population, use your own country’s population as the yardstick; for height, a known mountain or building; for length, a known river. If the left value is far above your benchmark, the right one is usually lower, and if it is small, higher becomes more likely — this probability thinking is the basis of long streaks.',
      'Always check the units: mixing up metres with kilometres, or square kilometres with hectares, flips the answer. When the two numbers feel close, slow down and ask which fact you have heard before — a famous name does not mean a bigger value, and many well-known places have smaller area or population than expected.',
      'Every round reveals the true value, and that is the learning opportunity. When wrong, tie the correct value to your benchmark in memory — longer or shorter than the river you know, for example. Playing this way builds a mental table of populations, heights and areas that serves general-knowledge tests directly.',
    ],
    bulletsBn: [
      'জনসংখ্যা, উচ্চতা, দৈর্ঘ্যে পরিচিত মাপকাঠির সঙ্গে তুলনা করুন।',
      'একক যাচাই করুন — মিটার-কিলোমিটার গুলালেই উত্তর উল্টে যায়।',
      'বিখ্যাত নাম মানেই বড় মান নয়, সাবধানে ভাবুন।',
      'ভুল হলে সঠিক মান মাপকাঠির সঙ্গে বেঁধে মনে রাখুন।',
    ],
    bulletsEn: [
      'Compare against familiar benchmarks for population, height and length.',
      'Check units — metres versus kilometres flips answers.',
      'A famous name does not guarantee a bigger value.',
      'When wrong, anchor the true value to your benchmark in memory.',
    ],
  },
  'amar-jibon-3d': {
    headingBn: 'সপ্তাহ ধরে লক্ষ্য সাজিয়ে খেলা',
    headingEn: 'Planning goals week by week',
    paragraphsBn: [
      'এই খেলায় প্রতিদিনের সিদ্ধান্তের চেয়ে সপ্তাহের পরিকল্পনা বেশি কাজে দেয়। সপ্তাহের শুরুতে একটি প্রধান লক্ষ্য ঠিক করুন — যেমন বাড়ির উন্নতি, পড়াশোনার ধাপ, বা নির্দিষ্ট পরিমাণ সঞ্চয় — তারপর প্রতিদিনের কাজ, বাজার আর বিশ্রাম সেই লক্ষ্য অনুযায়ী সাজান। লক্ষ্য ছাড়া খেললে আয় খরচ হয়ে যায় ছোট ছোট জিনিসে, বড় ধাপ আর আসে না।',
      'যাতায়াতের সময় বাঁচানোই এখানে লুকানো লাভ। কাছাকাছি কাজগুলো একই যাত্রায় সেরে ফেলুন: কাজের পথে বাজার, ফেরার পথে পড়াশোনা। পাড়ার রাস্তা ভালো করে চিনলে কোন কাজ কোথায় তা ভাবতে হয় না, দিনের বেশি অংশ কাজে লাগে। গাড়ি থাকলে দূরের কাজে ব্যবহার করুন, কাছের কাজে হাঁটাই সাশ্রয়ী।',
      'আয়ের একটি অংশ সবসময় জরুরি খরচের জন্য আলাদা রাখুন। স্বাস্থ্য খারাপ হলে বা হঠাৎ খরচ এলে সঞ্চয় না থাকলে পুরো পরিকল্পনা ভেঙে পড়ে। বাস্তব জীবনেও একই নিয়ম: লক্ষ্য ঠিক করা, যাতায়াত ও সময়ের হিসাব, আর জরুরি সঞ্চয় — এই তিন অভ্যাসই খেলার বাইরেও সম্পদ গড়ে।',
    ],
    paragraphsEn: [
      'In this game, a weekly plan beats daily improvisation. At the start of each week, set one main goal — improving the home, a study milestone, or a savings target — then arrange work, market trips and rest around it. Playing without a goal lets income leak away on small things, and the big stages never arrive.',
      'Saving travel time is the hidden profit here. Combine nearby tasks into one journey: market on the way to work, study on the way back. Once you know the streets well, you stop wasting time deciding where things are, and more of the day becomes useful. Use a vehicle for distant tasks and walk the short ones to save money.',
      'Always keep part of your income aside for emergencies. Illness or a sudden expense breaks the whole plan when there are no savings. Real life follows the same rules: set a goal, account for time and travel, and keep an emergency reserve — these three habits build wealth beyond the game too.',
    ],
    bulletsBn: [
      'সপ্তাহের শুরুতে একটি প্রধান লক্ষ্য ঠিক করুন।',
      'কাছাকাছি কাজ একই যাত্রায় সারুন — যাতায়াতের সময় বাঁচে।',
      'দূরের কাজে গাড়ি, কাছের কাজে হাঁটা সাশ্রয়ী।',
      'জরুরি খরচের জন্য আয়ের অংশ আলাদা রাখুন।',
    ],
    bulletsEn: [
      'Set one main goal at the start of each week.',
      'Combine nearby tasks into one journey to save travel time.',
      'Drive for distant tasks, walk the short ones.',
      'Keep part of your income aside for emergencies.',
    ],
  },
  'infinite-alchemy': {
    headingBn: 'শ্রেণি ধরে আবিষ্কারের মানচিত্র বানানো',
    headingEn: 'Mapping discoveries by category',
    paragraphsBn: [
      'আবিষ্কার বাড়তে থাকলে এলোমেলো মেশানোতে সময় নষ্ট হয়। তার বদলে উপাদানগুলোকে শ্রেণিতে ভাগ করে ভাবুন: প্রকৃতি, জীবন, মানুষ, হাতিয়ার, প্রযুক্তি। নতুন উপাদান পেলে ভাবুন সেটি কোন শ্রেণির এবং পরের শ্রেণির দিকে কীভাবে এগোতে পারে। যেমন প্রকৃতির উপাদান থেকে জীবন, জীবন থেকে মানুষ, মানুষ থেকে হাতিয়ার — এই ধারাটি মনে রাখলে আটকে যাওয়া কমে।',
      'বাস্তব জগতের সম্পর্কই এখানে সূত্র: তাপে বরফ গলে পানি হয়, মাটি পুড়িয়ে ইট হয়, গাছ থেকে কাঠ আর কাগজ আসে। বিজ্ঞান বইয়ের পদার্থের অবস্থা, রাসায়নিক পরিবর্তন আর জীবের বৃদ্ধির ধারণাগুলো মনে করলে অনেক মিশ্রণ নিজে থেকেই মাথায় আসে। আটকে গেলে সাম্প্রতিক আবিষ্কারগুলোর সঙ্গে পুরোনো উপাদান আবার মেলান — অনেক সময় পুরোনো জিনিসই নতুন দরজা খোলে।',
      'প্রতিদিন অল্প কয়েকটি নতুন আবিষ্কারের লক্ষ্য রাখুন, এক বসায় সব শেষ করার চেষ্টা করবেন না। কোন মিশ্রণে কী হলো তা মনে রাখলে একই ব্যর্থ চেষ্টা বারবার হয় না। কৌতূহল ধরে রেখে ধাপে ধাপে এগোনোই এই খেলার আসল মজা, আর বিজ্ঞানের ধারণাগুলো খেলতে খেলতে ঝালাই হয়ে যায়।',
    ],
    paragraphsEn: [
      'As discoveries grow, random mixing wastes time. Instead, think of elements in categories: nature, life, humans, tools, technology. When a new element appears, ask which category it belongs to and how it might lead to the next. Nature leads to life, life to humans, humans to tools — holding that chain in mind means getting stuck far less often.',
      'Real-world relationships are the clues: heat melts ice into water, firing earth makes brick, trees give wood and paper. Recalling states of matter, chemical change and growth from science class brings many combinations to mind by itself. When stuck, mix recent discoveries with old elements again — often an old item opens the new door.',
      'Aim for a few new discoveries a day rather than finishing everything in one sitting. Remembering what each mixture produced prevents repeating the same failed attempt. Advancing step by step with curiosity intact is the real pleasure of this game, and science ideas get revised along the way.',
    ],
    bulletsBn: [
      'উপাদানকে শ্রেণিতে ভাগ করুন: প্রকৃতি, জীবন, মানুষ, হাতিয়ার, প্রযুক্তি।',
      'বাস্তব সম্পর্ক ভাবুন — তাপে বরফ গলে, মাটি পুড়িয়ে ইট হয়।',
      'আটকে গেলে নতুন আবিষ্কারের সঙ্গে পুরোনো উপাদান আবার মেলান।',
      'কোন মিশ্রণে কী হলো মনে রাখুন, ব্যর্থ চেষ্টা পুনরাবৃত্তি নয়।',
    ],
    bulletsEn: [
      'Sort elements into categories: nature, life, humans, tools, technology.',
      'Think in real relationships — heat melts ice, fired earth makes brick.',
      'When stuck, remix new discoveries with old elements.',
      'Remember mixture results so failed attempts are not repeated.',
    ],
  },
};

export function seoThinLane5GameGuideBySlug(slug: string): ThinGuide | undefined {
  return SEO_THIN_LANE5_GAME_GUIDES[slug];
}
