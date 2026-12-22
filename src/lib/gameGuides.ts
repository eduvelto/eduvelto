// Per-game guide content (22 Dec 2026, thin-page enrichment).
//
// The 20 game detail pages were the thinnest indexable cluster on
// the site (live main-content median 88 bn / 95 en words; 36 of 40
// locale pages under 150 words — the interactive shell carries
// almost no text). Each guide below is original, game-specific
// help written for Eduvelto: what the game is, how a round works,
// and strategy a player can actually use. Rendered under the game
// by src/pages/games/GameGuide.tsx. No indexation change.

export interface GameGuide {
  slug: string;
  aboutBn: string;
  aboutEn: string;
  howBn: readonly string[];
  howEn: readonly string[];
  tipsBn: readonly string[];
  tipsEn: readonly string[];
}

export const GAME_GUIDES: readonly GameGuide[] = [
  {
    slug: 'wordle',
    aboutBn: 'ওয়ার্ডলে প্রতিদিন একটি করে পাঁচ অক্ষরের ইংরেজি শব্দ লুকিয়ে থাকে, আর আপনার হাতে থাকে ছয়টি চেষ্টা। Eduvelto-র নিজের অভিধান থেকেই শব্দ আসে, তাই খেলতে খেলতে নতুন শব্দের অর্থও শেখা যায়। দৈনিক শব্দের পাশাপাশি অনুশীলন মোডে যত খুশি খেলা যায়।',
    aboutEn: 'Wordle hides one five-letter English word each day and gives you six guesses to find it. The words come from Eduvelto’s own dictionary, so a round doubles as vocabulary practice. Alongside the daily word, practice mode lets you play as many rounds as you like.',
    howBn: [
      'পাঁচ অক্ষরের একটি ইংরেজি শব্দ লিখে জমা দিন; প্রতিটি অক্ষর রঙ দিয়ে ফল জানায়।',
      'সবুজ মানে অক্ষরটি সঠিক জায়গায় আছে, হলুদ মানে শব্দে আছে কিন্তু জায়গা ভুল, ধূসর মানে শব্দে নেই।',
      'রঙের সূত্র মিলিয়ে পরের অনুমান সাজান; ছয় চেষ্টার মধ্যে শব্দটি ধরলেই জয়।',
    ],
    howEn: [
      'Type a five-letter English word and submit it; every letter is coloured with feedback.',
      'Green means the letter is in the right place, yellow means it is in the word but misplaced, grey means it is absent.',
      'Use the colour clues to shape your next guess; find the word within six tries to win.',
    ],
    tipsBn: [
      'প্রথম শব্দে স্বরবর্ণসমৃদ্ধ শব্দ (যেমন ADIEU বা AUDIO) ব্যবহার করলে অনেক তথ্য একসঙ্গে পাওয়া যায়।',
      'হলুদ অক্ষর পরের চেষ্টায় অন্য জায়গায় বসান, একই জায়গায় আবার রাখবেন না।',
      'শেষ দুই চেষ্টায় সম্ভাব্য শব্দগুলো মনে মনে তালিকা করে সবচেয়ে সম্ভাব্যটি আগে পরীক্ষা করুন।',
    ],
    tipsEn: [
      'Open with a vowel-rich word such as ADIEU or AUDIO to gather maximum information at once.',
      'Move yellow letters to a different position in the next guess instead of repeating the same slot.',
      'In the last two guesses, list the possible words mentally and test the most likely one first.',
    ],
  },
  {
    slug: 'amar-jibon',
    aboutBn: 'আমার জীবন একটি জীবন-গড়ার সিমুলেশন: ছোট চায়ের দোকান থেকে শুরু করে আয় বাড়িয়ে ধাপে ধাপে ব্যবসা, বাড়ি, পরিবার আর সমাজসেবার দিকে এগিয়ে যেতে হয়। সময়ের সঙ্গে আয় জমে, তাই প্রতিবার ফিরে এলেই অগ্রগতি চোখে পড়ে। প্রতিটি সিদ্ধান্তই পরের ধাপের গতি ঠিক করে দেয়।',
    aboutEn: 'My Life is a life-building simulation: you start with a small tea shop and grow your income step by step towards a bigger business, a home, a family and serving your community. Earnings accumulate over time, so every return visit shows visible progress. Each decision shapes how fast the next stage arrives.',
    howBn: [
      'দোকান থেকে আয় শুরু করুন এবং জমা টাকা দিয়ে আয়ের উৎস বাড়ান বা উন্নত করুন।',
      'লেভেল বাড়লে নতুন সুযোগ খুলে যায় — বড় ব্যবসা, বাড়ি, বিয়ে ও সন্তানের মতো জীবনের ধাপ।',
      'আয় আর খরচের ভারসাম্য রাখুন; সব টাকা এক জায়গায় ঢাললে পরের ধাপে পৌঁছাতে দেরি হয়।',
    ],
    howEn: [
      'Start earning from the shop and spend your savings on new or upgraded income sources.',
      'Levelling up unlocks new opportunities — bigger businesses, a home, marriage and children.',
      'Balance earning and spending; putting everything into one upgrade delays the next milestone.',
    ],
    tipsBn: [
      'শুরুতে সস্তা কিন্তু দ্রুত ফেরত দেয় এমন উন্নতিতে বিনিয়োগ করুন, বড় কেনাকাটা পরে।',
      'নিয়মিত ফিরে এসে জমা আয় সংগ্রহ করে আবার বিনিয়োগ করলে বৃদ্ধি দ্রুত হয়।',
      'একটি বড় লক্ষ্য ঠিক করে সেদিকে সঞ্চয় করুন, ছোট ছোট খরচে টাকা ছড়িয়ে দেবেন না।',
    ],
    tipsEn: [
      'Early on, invest in cheap upgrades that pay back quickly and save big purchases for later.',
      'Return regularly, collect accumulated earnings and reinvest them to compound your growth.',
      'Pick one big goal and save towards it instead of scattering money on small purchases.',
    ],
  },
  {
    slug: 'amar-jibon-3d',
    aboutBn: 'আমার জীবন থ্রিডিতে একটি ত্রিমাত্রিক পাড়ায় হেঁটে বা গাড়ি চালিয়ে জীবন গড়তে হয় — বাড়ি, কাজ, পড়াশোনা, স্বাস্থ্য আর বাজার, সবই একই এলাকায়। প্রতিদিনের কাজগুলো ঘুরে ঘুরে করতে হয় বলে পরিকল্পনা করে চলাই সাফল্যের চাবিকাঠি। দ্বিমাত্রিক সংস্করণের অগ্রগতি থেকে এটি সম্পূর্ণ আলাদা।',
    aboutEn: 'In My Life 3D you walk or drive around a three-dimensional neighbourhood building your life — home, work, study, health and the market all sit in the same area. Because daily tasks repeat, planning your route is the key to progress. It is completely separate from the 2D version’s progress.',
    howBn: [
      'পাড়ায় ঘুরে কাজের জায়গা, বাজার, পড়াশোনা ও স্বাস্থ্যের জায়গাগুলো চিনে নিন।',
      'কাজ করে আয় করুন, তারপর সেই আয় বাড়ি, খাবার ও নিজের উন্নতিতে খরচ করুন।',
      'স্বাস্থ্য আর শক্তির দিকে খেয়াল রাখুন; অবহেলা করলে কাজের গতি কমে যায়।',
    ],
    howEn: [
      'Explore the neighbourhood and learn where work, the market, study and health spots are.',
      'Earn money by working, then spend it on your home, food and self-improvement.',
      'Watch your health and energy; neglecting them slows down everything else.',
    ],
    tipsBn: [
      'একই যাত্রায় কাছাকাছি কাজগুলো সেরে ফেলুন, এতে সময় ও শক্তি দুটোই বাঁচে।',
      'আয়ের একটি অংশ সবসময় জরুরি খরচের জন্য আলাদা রাখুন।',
      'পড়াশোনায় বিনিয়োগ করলে পরে ভালো কাজের সুযোগ বাড়ে — শুরু থেকেই অল্প অল্প করে এগোন।',
    ],
    tipsEn: [
      'Combine nearby tasks into one trip to save both time and energy.',
      'Always keep part of your income aside for unexpected expenses.',
      'Investing in study opens better work later, so build it up little by little from the start.',
    ],
  },
  {
    slug: '2048',
    aboutBn: '২০৪৮ হলো টাইল মেলানোর ধাঁধা: ছকে একই সংখ্যার দুটি টাইল পাশাপাশি এনে মেলালে তাদের যোগফলের নতুন টাইল তৈরি হয়। লক্ষ্য ২০৪৮ সংখ্যার টাইল বানানো, কিন্তু ছক ভরে গেলে আর চাল দেওয়ার জায়গা থাকে না। সহজ নিয়মের আড়ালে এটি পুরোপুরি কৌশলের খেলা।',
    aboutEn: '2048 is a tile-merging puzzle: slide two tiles with the same number together and they combine into a tile worth their sum. The goal is to create the 2048 tile, but if the board fills up with no moves left, the game ends. Behind the simple rules it is a game of pure strategy.',
    howBn: [
      'তীর চিহ্নের বোতাম বা সোয়াইপ করে সব টাইল একদিকে সরান; প্রতিটি চালে নতুন একটি টাইল আসে।',
      'একই সংখ্যার দুটি টাইল মুখোমুখি হলে মিলে দ্বিগুণ সংখ্যার একটি টাইল হয়।',
      '২০৪৮ টাইল বানালেই জয়; ছক আটকে গেলে খেলা শেষ, তখন স্কোরই আপনার ফল।',
    ],
    howEn: [
      'Use the arrow keys or swipe to slide every tile in one direction; a new tile appears after each move.',
      'When two tiles with the same number collide, they merge into one tile of double the value.',
      'Creating the 2048 tile wins the game; if the board locks up, your score is the result.',
    ],
    tipsBn: [
      'সবচেয়ে বড় টাইলটি একটি কোণে রাখুন এবং সেই কোণ থেকে টাইল সরাবেন না।',
      'বড় থেকে ছোট ক্রমে টাইল সাজালে মেলানো সহজ হয় এবং ছক আটকায় কম।',
      'তাড়াহুড়ো করে চারদিকে চাল দেবেন না; মূলত দুটি দিক ব্যবহার করলেই শৃঙ্খলা থাকে।',
    ],
    tipsEn: [
      'Keep your largest tile in one corner and avoid moves that pull it out of that corner.',
      'Arrange tiles in descending order from the corner so merges happen smoothly.',
      'Do not swipe in all four directions randomly; mainly using two directions keeps the board ordered.',
    ],
  },
  {
    slug: 'sudoku',
    aboutBn: 'সুডোকু বিশ্বের সবচেয়ে পরিচিত সংখ্যা-ধাঁধা: ৯×৯ ছকে ১ থেকে ৯ পর্যন্ত সংখ্যা এমনভাবে বসাতে হয় যাতে প্রতিটি সারি, কলাম ও ৩×৩ বাক্সে প্রতিটি সংখ্যা ঠিক একবারই থাকে। গণিতের হিসাব লাগে না, লাগে শুধু যুক্তি আর ধৈর্য। প্রতিদিনের অনুশীলনে মনোযোগ ও যুক্তিবোধ দুটোই বাড়ে।',
    aboutEn: 'Sudoku is the world’s best-known number puzzle: fill a 9×9 grid with the digits 1 to 9 so that every row, column and 3×3 box contains each digit exactly once. No arithmetic is needed — only logic and patience. Daily practice strengthens both concentration and reasoning.',
    howBn: [
      'খালি ঘরে এমন সংখ্যা বসান যা ওই সারি, কলাম ও বাক্সে আগে থেকে নেই।',
      'আটকে গেলে সম্ভাব্য সংখ্যাগুলো ছোট করে লিখে রাখুন এবং একে একে বাদ দিন।',
      'সব ঘর পূরণ হলে ধাঁধা সম্পূর্ণ; ভুল সংখ্যা বসালে পরে মিল খুঁজে পাওয়া কঠিন হয়।',
    ],
    howEn: [
      'Place a digit in an empty cell only if it does not already appear in that row, column or box.',
      'When stuck, note the possible candidates for a cell and eliminate them one by one.',
      'The puzzle is complete when every cell is filled; a wrong early digit makes the rest hard to solve.',
    ],
    tipsBn: [
      'যে সারি বা বাক্সে সবচেয়ে বেশি সংখ্যা দেওয়া আছে, সেখান থেকে শুরু করুন।',
      'একটি সংখ্যা ধরে পুরো ছকে তার সম্ভাব্য জায়গাগুলো খুঁজুন — অনেক সময় একটাই জায়গা থাকে।',
      'অনুমান করে বসাবেন না; প্রতিটি সংখ্যার পেছনে যুক্তি থাকলে ভুল হয় না।',
    ],
    tipsEn: [
      'Start with the row or box that already has the most given digits.',
      'Pick one digit and scan the whole grid for where it can go — often only one cell fits.',
      'Never guess; if every placement has a logical reason, mistakes disappear.',
    ],
  },
  {
    slug: 'reaction',
    aboutBn: 'রিঅ্যাকশন টাইম আপনার প্রতিক্রিয়ার গতি মিলিসেকেন্ডে মাপে: পর্দা সবুজ হওয়ার সঙ্গে সঙ্গে চাপ দিতে হয়। খেলাধুলা, গাড়ি চালনা কিংবা প্রতিযোগিতামূলক গেমে এই গতি সরাসরি কাজে লাগে। কয়েকবার খেললেই নিজের গড় গতি সম্পর্কে পরিষ্কার ধারণা পাওয়া যায়। সাধারণত মানুষের প্রতিক্রিয়ার সময় আড়াইশো মিলিসেকেন্ডের আশেপাশে থাকে, অনুশীলনে তা আরও কমানো যায়।',
    aboutEn: 'Reaction Time measures your reflexes in milliseconds: tap the moment the screen turns green. This speed matters directly in sport, driving and competitive gaming. A few rounds give you a clear picture of your average reaction speed.',
    howBn: [
      'শুরু করে অপেক্ষা করুন; পর্দা লাল থাকা অবস্থায় চাপ দিলে সেই চেষ্টা বাতিল হবে।',
      'পর্দা সবুজ হলেই যত দ্রুত সম্ভব চাপ দিন; সময় মিলিসেকেন্ডে দেখানো হবে।',
      'কয়েকবার খেলে সেরা ও গড় সময় মিলিয়ে নিজের অগ্রগতি দেখুন।',
    ],
    howEn: [
      'Start and wait; tapping while the screen is still red cancels that attempt.',
      'The instant the screen turns green, tap as fast as you can; your time is shown in milliseconds.',
      'Play several rounds and compare your best and average times to track progress.',
    ],
    tipsBn: [
      'আঙুল পর্দার কাছাকাছি রাখুন এবং চোখ মাঝখানে স্থির রাখুন।',
      'আগাম অনুমান করে চাপ দেবেন না — সবুজ দেখার পরের প্রতিক্রিয়াই আসল মাপ।',
      'ক্লান্ত অবস্থায় গতি কমে; সতেজ মনে খেললে নিজের সেরা সময় পাওয়া যায়।',
    ],
    tipsEn: [
      'Keep your finger close to the screen and your eyes fixed on the centre.',
      'Do not tap in anticipation — only the reaction after seeing green is the real measure.',
      'Tiredness slows you down; play with a fresh mind to reach your best time.',
    ],
  },
  {
    slug: 'math-duel',
    aboutBn: 'গণিতের লড়াইয়ে ৬০ সেকেন্ডে যত বেশি সম্ভব অঙ্কের উত্তর দিতে হয় — যোগ, বিয়োগ, গুণ ও ভাগ মিলিয়ে। পরপর সঠিক উত্তর দিলে ধারাবাহিকতার বোনাস পয়েন্ট যোগ হয়। পরীক্ষার হলে দ্রুত হিসাব করার অভ্যাস গড়তে এই অনুশীলন সরাসরি কাজে দেয়। শিক্ষার্থীদের জন্য এটি প্রতিদিনের মানসিক গণিত অনুশীলনের সহজ ও মজার মাধ্যম হতে পারে।',
    aboutEn: 'Math Duel asks you to solve as many sums as you can in 60 seconds — a mix of addition, subtraction, multiplication and division. Consecutive correct answers earn streak bonus points. The practice builds exactly the fast calculation habit that helps in exam halls.',
    howBn: [
      'পর্দায় আসা অঙ্কটির উত্তর যত দ্রুত সম্ভব বেছে নিন বা লিখুন।',
      'সঠিক উত্তরে পয়েন্ট বাড়ে; পরপর সঠিক হলে বোনাস যোগ হতে থাকে।',
      '৬০ সেকেন্ড শেষ হলে মোট স্কোর ও সঠিক উত্তরের সংখ্যা দেখানো হয়।',
    ],
    howEn: [
      'Answer each sum on screen as quickly as you can.',
      'Correct answers earn points, and a run of correct answers adds streak bonuses.',
      'When the 60 seconds end, your total score and number of correct answers are shown.',
    ],
    tipsBn: [
      'নামতার ছক ভালো করে মুখস্থ থাকলে গুণ ও ভাগের উত্তর মুহূর্তে আসে।',
      'কঠিন অঙ্কে আটকে না থেকে দ্রুত এগিয়ে যান; সময়ই এখানে আসল প্রতিপক্ষ।',
      'প্রতিদিন একবার খেললেই কয়েক সপ্তাহে গতি চোখে পড়ার মতো বাড়ে।',
    ],
    tipsEn: [
      'Knowing your multiplication tables by heart makes multiplication and division instant.',
      'Do not get stuck on one hard sum; move on quickly because time is the real opponent.',
      'One round a day noticeably improves your speed within a few weeks.',
    ],
  },
  {
    slug: 'perfect-circle',
    aboutBn: 'পারফেক্ট সার্কেলে খালি হাতে একটি বৃত্ত আঁকতে হয়, আর খেলাটি মাপে আপনার বৃত্তটি কত শতাংশ নিখুঁত। শুনতে সহজ মনে হলেও ৯৫ শতাংশের বেশি পাওয়া সত্যিই কঠিন। হাতের স্থিরতা ও চোখ-হাতের সমন্বয় যাচাইয়ের মজার উপায় এটি। বন্ধুদের সঙ্গে পালা করে খেললে কার হাত সবচেয়ে স্থির, তা নিয়েও মজার প্রতিযোগিতা হয়।',
    aboutEn: 'In Draw a Perfect Circle you sketch a circle freehand and the game scores how many percent perfect it is. It sounds easy, but scoring above 95 percent is genuinely hard. It is a fun test of hand steadiness and eye–hand coordination.',
    howBn: [
      'পর্দায় আঙুল বা মাউস দিয়ে একটানা ঘুরিয়ে একটি বৃত্ত আঁকুন।',
      'আঁকা শেষ হলে খেলাটি বৃত্তের আকারের বিচ্যুতি মেপে শতাংশ স্কোর দেয়।',
      'সেরা স্কোরটি সংরক্ষিত থাকে, তাই নিজের রেকর্ড ভাঙার চেষ্টা চালিয়ে যাওয়া যায়।',
    ],
    howEn: [
      'Draw one continuous circle on the screen with your finger or mouse.',
      'When you finish, the game measures the deviation from a true circle and gives a percentage score.',
      'Your best score is saved, so you can keep trying to beat your own record.',
    ],
    tipsBn: [
      'খুব ধীরে আঁকলে হাত কাঁপে, খুব দ্রুত আঁকলে আকার বেঁকে যায় — মাঝারি গতি রাখুন।',
      'কনুই বা কবজি স্থির রেখে পুরো হাত ঘোরালে বৃত্ত মসৃণ হয়।',
      'বড় বৃত্ত আঁকলে ছোট ভুলের প্রভাব শতাংশে কম পড়ে।',
    ],
    tipsEn: [
      'Drawing too slowly makes your hand shake and too fast bends the shape — keep a medium speed.',
      'Rotate your whole arm with a steady wrist for a smoother circle.',
      'A larger circle makes small mistakes count for less in the percentage.',
    ],
  },
  {
    slug: 'infinite-alchemy',
    aboutBn: 'ইনফিনিট অ্যালকেমিতে পানি, আগুন, মাটি ও বাতাস — এই চার মৌল মিলিয়ে নতুন নতুন জিনিস আবিষ্কার করতে হয়। দুটি জিনিসের সঠিক মিশ্রণে তৈরি হয় সম্পূর্ণ নতুন উপাদান, এভাবে ধাপে ধাপে জীবন, রকেট কিংবা কৃত্রিম বুদ্ধিমত্তা পর্যন্ত পৌঁছানো যায়। কৌতূহল আর পরীক্ষা-নিরীক্ষাই এই খেলার প্রাণ।',
    aboutEn: 'Infinite Alchemy starts with four elements — Water, Fire, Earth and Wind — which you combine to discover new things. The right pair creates a brand-new element, and step by step you can reach Life, Rockets or even Artificial Intelligence. Curiosity and experimentation are the heart of the game.',
    howBn: [
      'তালিকা থেকে দুটি উপাদান বেছে মেলান; মিশ্রণ সফল হলে নতুন উপাদান তালিকায় যোগ হয়।',
      'নতুন উপাদান আবার অন্য উপাদানের সঙ্গে মিলিয়ে আরও জটিল জিনিস বানান।',
      'আবিষ্কারের সংখ্যা বাড়তে থাকলেই অগ্রগতি বোঝা যায়; সব উপাদান খুঁজে পাওয়াই লক্ষ্য।',
    ],
    howEn: [
      'Pick two elements from your collection and combine them; a successful mix adds a new element.',
      'Combine new elements with others to create increasingly complex things.',
      'Your discovery count shows progress; the goal is to find every element.',
    ],
    tipsBn: [
      'বাস্তব জীবনের সম্পর্ক ভাবুন — পানি ও মাটি মিলে কাদা, আগুন ও মাটি মিলে ইটের মতো।',
      'নতুন উপাদান পেলেই সেটি পুরনো মৌলগুলোর সঙ্গে একবার করে মিলিয়ে দেখুন।',
      'আটকে গেলে প্রকৃতি থেকে প্রযুক্তির দিকে ধাপে ধাপে এগোনোর কথা ভাবুন।',
    ],
    tipsEn: [
      'Think of real-world relationships — water and earth make mud, fire and earth make brick.',
      'Whenever you discover a new element, try combining it with each of the original four.',
      'When stuck, think in steps from nature towards technology.',
    ],
  },
  {
    slug: 'human-benchmark',
    aboutBn: 'হিউম্যান বেঞ্চমার্কে চারটি ছোট পরীক্ষা একসঙ্গে আছে — প্রতিক্রিয়ার গতি, সংখ্যা মনে রাখা, শিম্পাঞ্জি-ধাঁচের কর্মস্মৃতি এবং লক্ষ্যে আঘাতের নির্ভুলতা। প্রতিটি পরীক্ষা মস্তিষ্কের আলাদা দক্ষতা মাপে। বন্ধুদের সঙ্গে স্কোর মেলালে বোঝা যায় কার কোন দিকে শক্তি বেশি। নিয়মিত অনুশীলনে কোন পরীক্ষায় কতটা উন্নতি হচ্ছে, তা স্কোর দেখেই বোঝা যায়।',
    aboutEn: 'Human Benchmark bundles four short tests — reaction speed, number memory, chimp-style working memory and aim accuracy. Each test measures a different mental skill. Comparing scores with friends shows who is strongest at what. Repeating the tests regularly makes improvement in each skill easy to see from the scores.',
    howBn: [
      'চারটি পরীক্ষার যেকোনো একটি বেছে নিন এবং পর্দার নির্দেশনা অনুসরণ করুন।',
      'প্রতিটি পরীক্ষা শেষে স্কোর দেখানো হয়; আবার খেলে স্কোর উন্নত করা যায়।',
      'সবগুলো পরীক্ষা শেষ করলে নিজের সামগ্রিক দক্ষতার ছবি পাওয়া যায়।',
    ],
    howEn: [
      'Choose any of the four tests and follow the on-screen instructions.',
      'Each test shows a score at the end, and replaying lets you improve it.',
      'Finishing all four gives a picture of your overall mental performance.',
    ],
    tipsBn: [
      'সংখ্যা মনে রাখার পরীক্ষায় সংখ্যাগুলোকে ছোট ছোট দলে ভাগ করে মনে রাখুন।',
      'লক্ষ্যের পরীক্ষায় তাড়াহুড়োর চেয়ে ছন্দ ধরে রাখলে নির্ভুলতা বাড়ে।',
      'একই পরীক্ষা পরপর কয়েকবার দিলে অনুশীলনের প্রভাব স্পষ্ট বোঝা যায়।',
    ],
    tipsEn: [
      'In the number memory test, split long numbers into small groups to remember them.',
      'In the aim test, keeping a steady rhythm beats rushing for accuracy.',
      'Repeating the same test a few times makes the practice effect clearly visible.',
    ],
  },
  {
    slug: 'spend-billionaire-money',
    aboutBn: 'এই খেলায় আপনার হাতে থাকে একশো বিলিয়ন ডলার, আর কেনার তালিকায় থাকে সুপারকার, জেট, দ্বীপসহ নানা বিলাসী জিনিস। মজার ছলে বোঝা যায় বিশাল অঙ্কের টাকা আসলে কত বড় — সবকিছু কিনেও অনেক টাকা বাকি থেকে যায়। শেষে কেনাকাটার রসিদ ছাপিয়ে বন্ধুদের দেখানো যায়। পাশাপাশি বড় সংখ্যা ও অর্থের পরিমাণ সম্পর্কে বাস্তব ধারণাও তৈরি হয় খেলতে খেলতে।',
    aboutEn: 'This game hands you one hundred billion dollars and a shopping list of supercars, jets, islands and other luxuries. It playfully shows how enormous such a sum really is — even after buying everything, plenty remains. At the end you can print your receipt to show friends.',
    howBn: [
      'তালিকার জিনিসগুলো কিনুন; প্রতিটি কেনাকাটায় মোট অর্থ থেকে দাম কমে।',
      'একই জিনিস বারবার কেনা যায়, সংখ্যা বাড়িয়ে খরচের গতি বাড়ান।',
      'টাকা শেষ করার চেষ্টা শেষ হলে রসিদে সব কেনাকাটার হিসাব দেখা যায়।',
    ],
    howEn: [
      'Buy items from the list; each purchase deducts its price from your fortune.',
      'You can buy the same item repeatedly and raise quantities to spend faster.',
      'When you finish trying to spend it all, the receipt shows everything you bought.',
    ],
    tipsBn: [
      'সবচেয়ে দামি জিনিসগুলো আগে কিনলে মোট খরচ দ্রুত বাড়ে।',
      'পরিমাণ বাড়ানোর বোতাম ব্যবহার করলে একবারে অনেক কেনা যায়।',
      'শেষে রসিদটি দেখুন — কোন খাতে সবচেয়ে বেশি গেল, সেটাই মজার অংশ।',
    ],
    tipsEn: [
      'Buying the most expensive items first makes the total climb fastest.',
      'Use the quantity controls to buy many units at once.',
      'Check the final receipt — seeing where most of the money went is the fun part.',
    ],
  },
  {
    slug: 'suika',
    aboutBn: 'সুইকায় উপর থেকে ফল ফেলে একই ফল মিলিয়ে বড় ফল বানাতে হয় — ছোট চেরি থেকে শুরু করে তরমুজ পর্যন্ত। ফল জমে লাল রেখা ছুঁলেই খেলা শেষ। জায়গা ব্যবস্থাপনা আর ধৈর্যের এই খেলাটি দেখতে সহজ হলেও স্কোর বাড়ানো বেশ চ্যালেঞ্জিং। শিশু থেকে বড় সবার জন্যই খেলাটি সহজে বোঝা যায়, কিন্তু দক্ষ হতে সময় লাগে।',
    aboutEn: 'In Suika you drop fruits from above and merge matching ones into bigger fruit — starting from a tiny cherry all the way to a watermelon. If the pile touches the red line, the game is over. This game of space management and patience looks simple, but raising your score is a real challenge.',
    howBn: [
      'ফলটি বামে-ডানে সরিয়ে পছন্দের জায়গায় ছেড়ে দিন।',
      'একই ধরনের দুটি ফল স্পর্শ করলেই মিলে পরের বড় ফল তৈরি হয় এবং পয়েন্ট বাড়ে।',
      'ফলের স্তূপ লাল রেখা পর্যন্ত উঠলেই খেলা শেষ; তরমুজ বানানোই সবচেয়ে বড় অর্জন।',
    ],
    howEn: [
      'Move the fruit left or right and drop it where you want.',
      'When two fruits of the same kind touch, they merge into the next bigger fruit and score points.',
      'If the pile reaches the red line the game ends; creating a watermelon is the biggest achievement.',
    ],
    tipsBn: [
      'বড় ফলগুলো এক কোণে জমিয়ে রাখুন, ছোট ফল অন্য দিকে ফেলুন।',
      'একই ফল পাশাপাশি রাখার চেষ্টা করুন যাতে মিলতে দেরি না হয়।',
      'উঁচু স্তূপের উপর ফল ফেলবেন না; গড়িয়ে পড়ে জায়গা নষ্ট হয়।',
    ],
    tipsEn: [
      'Keep big fruits piled in one corner and drop small ones on the other side.',
      'Try to keep matching fruits next to each other so they merge quickly.',
      'Avoid dropping fruit on top of a tall pile; it rolls away and wastes space.',
    ],
  },
  {
    slug: 'password-game',
    aboutBn: 'পাসওয়ার্ড গেমে এমন একটি পাসওয়ার্ড বানাতে হয় যা একের পর এক আসা সব নিয়ম একসঙ্গে মেনে চলে — অঙ্কের যোগফল নির্দিষ্ট হতে হবে, জেলার নাম থাকতে হবে, রোমান সংখ্যাও লাগবে। একটি নিয়ম মানতে গেলে আরেকটি ভেঙে যায়, সেখানেই মজা। ধৈর্য আর চতুরতার পরীক্ষা এটি।',
    aboutEn: 'The Password Game asks you to build a password that satisfies a growing list of rules all at once — digits must add up to a set total, a district name must appear, a Roman numeral is required. Satisfying one rule tends to break another, and that is the fun. It is a test of patience and cleverness.',
    howBn: [
      'পাসওয়ার্ড লিখতে শুরু করুন; প্রথম নিয়ম পূরণ হলেই পরের নিয়ম হাজির হয়।',
      'নতুন নিয়ম মানতে পাসওয়ার্ড বদলান, কিন্তু আগের নিয়মগুলো যেন ভেঙে না যায় সেদিকে খেয়াল রাখুন।',
      'সব নিয়ম একসঙ্গে সবুজ হলেই জয়; মাঝপথে হাল ছাড়লে আবার শুরু করা যায়।',
    ],
    howEn: [
      'Start typing a password; as soon as the first rule is satisfied, the next rule appears.',
      'Edit the password to meet new rules while keeping the earlier ones satisfied.',
      'You win when every rule is green at the same time; you can restart if you get stuck.',
    ],
    tipsBn: [
      'অঙ্কের যোগফলের নিয়মের জন্য শেষে একটি বদলানো যায় এমন অঙ্ক রাখুন।',
      'রোমান সংখ্যার অক্ষরগুলো অন্য নিয়মেও কাজে লাগতে পারে — দ্বিগুণ ব্যবহার ভাবুন।',
      'একবারে সব ঠিক করতে না গিয়ে একটা একটা নিয়ম স্থির করুন।',
    ],
    tipsEn: [
      'Keep one adjustable digit at the end to fix the digit-sum rule.',
      'Roman numeral letters can serve other rules too — think about double duty.',
      'Stabilise one rule at a time instead of trying to fix everything at once.',
    ],
  },
  {
    slug: 'higher-or-lower',
    aboutBn: 'বেশি না কম খেলায় বাম পাশের মান দেখে অনুমান করতে হয় ডান পাশের মান বেশি হবে নাকি কম — জনসংখ্যা, উচ্চতা, দৈর্ঘ্য কিংবা আয়তনের মতো তথ্য নিয়ে। প্রতিটি সঠিক অনুমানে ধারাবাহিকতা বাড়ে, একটি ভুলেই শেষ। সাধারণ জ্ঞান যাচাইয়ের চমৎকার উপায় এটি। প্রতিটি উত্তরের পর সঠিক মানটি দেখা যায় বলে খেলতে খেলতে অনেক তথ্য শেখা হয়ে যায়।',
    aboutEn: 'In Higher or Lower you see the value on the left and guess whether the one on the right is higher or lower — using facts such as population, height, length or area. Every correct guess extends your streak, and one mistake ends it. It is an excellent way to test general knowledge.',
    howBn: [
      'বাম পাশের জিনিস ও তার মান পড়ুন, তারপর ডান পাশের জিনিসটি দেখুন।',
      'ডান পাশের মান বেশি মনে হলে "বেশি", কম মনে হলে "কম" বেছে নিন।',
      'সঠিক হলে ডান পাশেরটি নতুন বাম পাশ হয় এবং খেলা চলতে থাকে।',
    ],
    howEn: [
      'Read the item and value on the left, then look at the item on the right.',
      'Choose “Higher” if you think the right value is bigger, or “Lower” if smaller.',
      'If correct, the right item becomes the new left item and the game continues.',
    ],
    tipsBn: [
      'চরম মানের ক্ষেত্রে সতর্ক থাকুন — খুব বড় মানের পর সাধারণত কমই আসে।',
      'একক খেয়াল করুন; মিটার আর কিলোমিটারের তুলনা ভুলের বড় কারণ।',
      'অজানা তথ্যে পরিচিত জিনিসের সঙ্গে তুলনা করে আন্দাজ করুন।',
    ],
    tipsEn: [
      'Be careful with extreme values — after a very large number, lower is usually more likely.',
      'Watch the units; mixing up metres and kilometres is a common cause of mistakes.',
      'For unfamiliar facts, estimate by comparing with something you know.',
    ],
  },
  {
    slug: 'map-pin',
    aboutBn: 'ম্যাপ পিনে একটি জায়গার নাম দেওয়া থাকে, আর মানচিত্রে পিন বসিয়ে তার অবস্থান দেখাতে হয়। আসল জায়গার যত কাছে পিন পড়বে, পয়েন্ট তত বেশি। বাংলাদেশ ও বিশ্বের ভূগোল শেখার জন্য এটি খেলার ছলে অনুশীলন। পরীক্ষায় মানচিত্র-ভিত্তিক প্রশ্নের প্রস্তুতিতেও এই অনুশীলন সরাসরি সাহায্য করে। নিজের জেলা ও আশপাশের এলাকা দিয়ে শুরু করলে আত্মবিশ্বাস বাড়ে দ্রুত।',
    aboutEn: 'In Map Pin you are given the name of a place and must drop a pin on the map where you think it is. The closer your pin lands to the real spot, the more points you earn. It is playful practice for learning the geography of Bangladesh and the world.',
    howBn: [
      'জায়গাটির নাম পড়ুন এবং মানচিত্রে তার সম্ভাব্য এলাকা ভাবুন।',
      'সঠিক মনে হওয়া জায়গায় পিন বসান; দূরত্ব অনুযায়ী পয়েন্ট পাবেন।',
      'প্রতিটি রাউন্ডে আসল অবস্থান দেখানো হয়, তাই ভুল থেকেও শেখা যায়।',
    ],
    howEn: [
      'Read the place name and picture its likely region on the map.',
      'Drop your pin where you think it belongs; points depend on the distance.',
      'Each round reveals the real location, so you learn from mistakes too.',
    ],
    tipsBn: [
      'নদী, উপকূল আর সীমান্তের মতো চেনা চিহ্ন ধরে অবস্থান আন্দাজ করুন।',
      'জেলার নাম শুনলে বিভাগটি আগে ভাবুন, তারপর নির্দিষ্ট জায়গা খুঁজুন।',
      'প্রতিটি রাউন্ডের পর আসল অবস্থান মনে রাখুন — পরেরবার কাজে লাগবে।',
    ],
    tipsEn: [
      'Use landmarks such as rivers, the coast and borders to estimate positions.',
      'For a district name, first recall its division, then narrow down the spot.',
      'Memorise each revealed location — it will help in later rounds.',
    ],
  },
  {
    slug: 'runner',
    aboutBn: 'রানারে ছোট্ট একটি বইকে ট্যাপ করে আকাশে ভাসিয়ে রাখতে হয় এবং বাধা পেরিয়ে এগিয়ে যেতে হয়। প্রতিটি বাধা পার হলেই এক পয়েন্ট, আর নির্দিষ্ট পয়েন্ট পরপর আকাশের রঙ বদলে যায়। এক মুহূর্তের অসতর্কতাই খেলা শেষ করে দিতে পারে। অল্প সময়ের বিরতিতে খেলার জন্য এটি উপযুক্ত, একেকটি রাউন্ড শেষ হয় খুব দ্রুত।',
    aboutEn: 'In Runner you tap to keep a little book flying and thread it past obstacles. Each obstacle passed earns a point, and the sky changes colour as your score grows. A single moment of lost focus can end the run.',
    howBn: [
      'ট্যাপ করলেই বইটি উপরে ওঠে; ট্যাপ না করলে মাধ্যাকর্ষণে নিচে নামে।',
      'বাধার ফাঁক দিয়ে বইটিকে পার করুন; ছুঁলেই খেলা শেষ।',
      'যত বেশি বাধা পার হবেন, স্কোর তত বাড়বে এবং গতি চ্যালেঞ্জিং হবে।',
    ],
    howEn: [
      'Each tap lifts the book; without tapping, gravity pulls it down.',
      'Guide the book through the gaps in obstacles; touching one ends the game.',
      'The more obstacles you pass, the higher your score and the harder it gets.',
    ],
    tipsBn: [
      'ছোট ছোট নিয়মিত ট্যাপে উচ্চতা ধরে রাখুন, বড় লাফ দেবেন না।',
      'বইয়ের দিকে না তাকিয়ে সামনের বাধার ফাঁকের দিকে চোখ রাখুন।',
      'ছন্দ তৈরি হলে ট্যাপের সময় নিজে থেকেই ঠিক হয়ে যায়।',
    ],
    tipsEn: [
      'Use small, regular taps to hold your height instead of big jumps.',
      'Watch the gap in the next obstacle rather than staring at the book.',
      'Once you find a rhythm, tap timing becomes automatic.',
    ],
  },
  {
    slug: 'color-blind',
    aboutBn: 'কালার ব্লাইন্ড খেলায় অনেকগুলো একই রঙের বর্গের মধ্যে একটি বর্গ সামান্য হালকা থাকে — সেটি খুঁজে বের করতে হয় নির্দিষ্ট সময়ের মধ্যে। ধাপ বাড়লে রঙের পার্থক্য কমতে থাকে এবং বর্গের সংখ্যা বাড়ে। চোখের রঙ-পার্থক্য বোঝার ক্ষমতা যাচাইয়ের মজার খেলা এটি। তবে এটি চিকিৎসাগত পরীক্ষা নয়; চোখের সমস্যা মনে হলে বিশেষজ্ঞের পরামর্শ নিন।',
    aboutEn: 'In Color Blind, one square among many is slightly lighter than the rest, and you must find it within the time limit. As levels rise, the colour difference shrinks and the grid grows. It is a fun test of how well your eyes distinguish shades.',
    howBn: [
      'ছকের বর্গগুলোর দিকে তাকিয়ে যেটি সামান্য আলাদা রঙের, সেটিতে চাপ দিন।',
      'সঠিক হলে পরের ধাপে যাবেন; ভুল হলে সময় নষ্ট হয়।',
      'সময় শেষ হওয়ার আগে যত বেশি ধাপ পার হওয়া যায়, স্কোর তত ভালো।',
    ],
    howEn: [
      'Scan the grid and tap the one square whose shade is slightly different.',
      'A correct tap moves you to the next level; a wrong one wastes time.',
      'The more levels you clear before time runs out, the better your score.',
    ],
    tipsBn: [
      'এক জায়গায় তাকিয়ে না থেকে পুরো ছক ধীরে ধীরে স্ক্যান করুন।',
      'পর্দার উজ্জ্বলতা বাড়ালে হালকা পার্থক্য ধরা সহজ হয়।',
      'চোখ ক্লান্ত হলে বিরতি নিন; ক্লান্ত চোখে পার্থক্য ধরা কঠিন।',
    ],
    tipsEn: [
      'Scan the whole grid slowly instead of staring at one spot.',
      'Raising screen brightness makes faint differences easier to spot.',
      'Rest your eyes when tired; a fatigued eye misses subtle shades.',
    ],
  },
  {
    slug: 'drive-3d',
    aboutBn: 'থ্রিডি ড্রাইভে একটি ত্রিমাত্রিক শহরে গাড়ি চালিয়ে যাত্রী তুলতে ও নামাতে হয়, ভাড়া আয় করতে হয়, আবার যানজটও এড়াতে হয়। গতি আর সতর্কতার ভারসাম্যই এখানে সাফল্য। শহরের রাস্তা চিনে ফেললে যাত্রী পৌঁছে দেওয়া দ্রুত হয়। যানবাহন চালানোর মৌলিক সতর্কতা — গতি নিয়ন্ত্রণ ও দূরত্ব বজায় রাখা — এখানেও প্রযোজ্য।',
    aboutEn: 'In 3D Drive you drive through a three-dimensional city picking up and dropping off passengers, earning fares while dodging traffic. Balancing speed with care is the key to success. Once you learn the city streets, deliveries become much faster. The basic cautions of real driving — controlling speed and keeping distance — apply here too.',
    howBn: [
      'গাড়ি চালিয়ে যাত্রীর কাছে পৌঁছান এবং তাকে তুলে নিন।',
      'নির্দেশিত গন্তব্যে পৌঁছে যাত্রী নামালে ভাড়া আয় হয়।',
      'অন্য গাড়ির সঙ্গে ধাক্কা এড়িয়ে চলুন; দুর্ঘটনায় সময় ও আয় দুটোই কমে।',
    ],
    howEn: [
      'Drive to the passenger and pick them up.',
      'Reach the marked destination and drop them off to earn the fare.',
      'Avoid colliding with other vehicles; crashes cost both time and earnings.',
    ],
    tipsBn: [
      'মোড়ে গতি কমান, সোজা রাস্তায় গতি বাড়ান — এতে ধাক্কা কম লাগে।',
      'গন্তব্যের দিক আগে থেকে দেখে রাস্তা ঠিক করুন, শেষ মুহূর্তে ঘুরবেন না।',
      'যানজটের গাড়ির পেছনে ধৈর্য ধরুন; ঝুঁকি নিয়ে ওভারটেক করলে ক্ষতি বেশি।',
    ],
    tipsEn: [
      'Slow down at turns and speed up on straights to avoid collisions.',
      'Check the destination direction early and plan your route instead of turning at the last moment.',
      'Be patient behind traffic; risky overtakes usually cost more than they save.',
    ],
  },
  {
    slug: 'number-memory',
    aboutBn: 'নাম্বার মেমোরিতে একটি সংখ্যা কিছুক্ষণ দেখানো হয়, তারপর লুকিয়ে ফেলা হয় — মনে রেখে ঠিকঠাক লিখতে হয়। প্রতিটি ধাপে একটি করে অঙ্ক বাড়ে, ফলে স্মৃতির উপর চাপ বাড়তে থাকে। পড়াশোনায় সূত্র ও তারিখ মনে রাখার অনুশীলন হিসেবেও এটি উপকারী। বয়স বাড়লেও নিয়মিত স্মৃতির অনুশীলন মস্তিষ্ককে সক্রিয় রাখতে সাহায্য করে।',
    aboutEn: 'In Number Memory a number is shown briefly and then hidden — you must type it back from memory. Each level adds one more digit, steadily increasing the load on your memory. It is also useful practice for remembering formulas and dates while studying.',
    howBn: [
      'পর্দায় আসা সংখ্যাটি মনোযোগ দিয়ে দেখুন ও মনে রাখুন।',
      'সংখ্যাটি লুকিয়ে গেলে হুবহু লিখে জমা দিন।',
      'সঠিক হলে পরের ধাপে আরও লম্বা সংখ্যা আসে; ভুল হলে খেলা শেষ।',
    ],
    howEn: [
      'Study the number shown on screen and commit it to memory.',
      'When it disappears, type it back exactly.',
      'A correct answer brings a longer number next level; a mistake ends the game.',
    ],
    tipsBn: [
      'লম্বা সংখ্যাকে তিন-চার অঙ্কের দলে ভাগ করে মনে রাখুন, যেমন ফোন নম্বর মনে রাখেন।',
      'সংখ্যাটি মনে মনে উচ্চারণ করলে স্মৃতিতে বেশি সময় থাকে।',
      'পরিচিত তারিখ বা সংখ্যার সঙ্গে মিল খুঁজলে মনে রাখা সহজ হয়।',
    ],
    tipsEn: [
      'Split long numbers into groups of three or four digits, like a phone number.',
      'Saying the number silently to yourself keeps it in memory longer.',
      'Linking it to a familiar date or number makes recall easier.',
    ],
  },
  {
    slug: 'word-scramble',
    aboutBn: 'ওয়ার্ড স্ক্র্যাম্বলে এলোমেলো অক্ষর সাজিয়ে সঠিক ইংরেজি শব্দ বানাতে হয়, মোট দশটি রাউন্ডে, প্রয়োজনে ইঙ্গিতও পাওয়া যায়। শব্দভান্ডার বাড়ানোর পাশাপাশি বানান শেখার জন্যও এটি কার্যকর। প্রতিটি রাউন্ডে অক্ষরগুলোর দিকে নতুন চোখে তাকানোই কৌশল। নতুন শব্দ শিখলে প্রতিটির অর্থ অভিধানে দেখে নিলে শেখাটা স্থায়ী হয়। ইংরেজি শেখার পথে থাকা শিক্ষার্থীদের জন্য এটি প্রতিদিনের ছোট্ট অনুশীলন হতে পারে।',
    aboutEn: 'In Word Scramble you rearrange jumbled letters to form the correct English word across ten rounds, with hints available when needed. It builds vocabulary and spelling at the same time. Looking at the letters with fresh eyes each round is the core skill.',
    howBn: [
      'এলোমেলো অক্ষরগুলো দেখে সম্ভাব্য ইংরেজি শব্দটি ভাবুন।',
      'অক্ষর সাজিয়ে শব্দটি লিখে জমা দিন; সঠিক হলে পরের রাউন্ডে যাবেন।',
      'আটকে গেলে ইঙ্গিত নিন — অর্থ বা প্রথম অক্ষর জানলে শব্দ ধরা সহজ হয়।',
    ],
    howEn: [
      'Look at the jumbled letters and think of the English word they can form.',
      'Arrange the letters, submit the word, and move to the next round if correct.',
      'Take a hint when stuck — knowing the meaning or first letter makes it easier.',
    ],
    tipsBn: [
      'আগে স্বরবর্ণগুলো আলাদা করুন; বেশিরভাগ শব্দে স্বর-ব্যঞ্জনের ছন্দ থাকে।',
      'সাধারণ শেষাংশ (-ing, -tion, -er) খুঁজলে বাকি অক্ষর সাজানো সহজ হয়।',
      'অক্ষরগুলো মনে মনে ঘুরিয়ে বিভিন্ন শুরু দিয়ে শব্দ বানানোর চেষ্টা করুন।',
    ],
    tipsEn: [
      'Separate the vowels first; most words follow a vowel–consonant rhythm.',
      'Look for common endings such as -ing, -tion or -er to anchor the word.',
      'Mentally rotate the letters and try different starting letters.',
    ],
  },
];

export function gameGuideBySlug(slug: string): GameGuide | undefined {
  return GAME_GUIDES.find((g) => g.slug === slug);
}
