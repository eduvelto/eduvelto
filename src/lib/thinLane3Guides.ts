// Thin-page enrichment, lane 3 (22 Dec 2026): games, services and
// life clusters. The 22 Dec audit found games leaves ~34, services
// ~20 and life ~10 indexable locale pages under 300 main words even
// after the first games-guide pass (guide median 124 words). Each
// entry below is original, page-specific help in Bangla and English:
// for games, how scoring works, common mistakes and practice advice;
// for services, preparation, common mistakes and what to do after
// applying; for life pages, real use cases, tips and cautions.
// Rendered by src/pages/ThinLane3Guide.tsx (games inside GameGuide,
// services inside ServicesDetailPage so its language toggle applies,
// life + hubs at route level in App.tsx). No indexation change, no
// invented fees/dates — service facts stay in src/lib/services.ts.

export interface ExtraGuide {
  slug: string;
  introBn: string;
  introEn: string;
  pointsBn: readonly string[];
  pointsEn: readonly string[];
  closingBn: string;
  closingEn: string;
}

// ---------------------------------------------------------------------------
// Games: scoring + common mistakes + practice (20 games)
// ---------------------------------------------------------------------------

export const GAME_EXTRA_GUIDES: readonly ExtraGuide[] = [
  {
    slug: 'wordle',
    introBn: 'স্কোরের দিক থেকে ওয়ার্ডলে সবচেয়ে গুরুত্বপূর্ণ হলো কত কম চেষ্টায় শব্দটি ধরা যায়। প্রথম দুই চেষ্টা তথ্য সংগ্রহের জন্য, মাঝের চেষ্টাগুলো সম্ভাবনা কমানোর জন্য, আর শেষ চেষ্টা চূড়ান্ত অনুমানের জন্য রাখলে সাফল্যের হার বাড়ে। দৈনিক শব্দ একবারই খেলা যায় বলে অনুশীলন মোডে কৌশল ঝালাই করে নেওয়াই বুদ্ধিমানের কাজ।',
    introEn: 'For scoring, what matters in Wordle is how few guesses you need. Use the first two guesses to gather information, the middle ones to narrow possibilities, and keep the last for the final answer. Because the daily word can be played only once, sharpening your strategy in practice mode first is the smart move.',
    pointsBn: [
      'সবচেয়ে সাধারণ ভুল হলো ধূসর হয়ে যাওয়া অক্ষর আবার ব্যবহার করা — এতে একটি চেষ্টা পুরোপুরি নষ্ট হয়।',
      'হলুদ অক্ষর একই জায়গায় আবার বসানোও ভুল; সেটি অন্য জায়গায় সরাতেই হবে।',
      'দ্বৈত অক্ষরের শব্দ (যেমন LETTER-এর মতো) অনেকেই ভাবে না, অথচ উত্তর প্রায়ই এমনই হয়।',
    ],
    pointsEn: [
      'The most common mistake is reusing a grey letter — it wastes a whole guess.',
      'Placing a yellow letter in the same slot again is also wrong; it must move.',
      'Many players forget double letters, yet answers like LETTER are common.',
    ],
    closingBn: 'প্রতিদিন একটি করে দৈনিক শব্দ খেললে ইংরেজি শব্দভান্ডার ধীরে ধীরে বাড়ে, আর অজানা শব্দ পেলে Eduvelto অভিধানে তার অর্থ দেখে নিলে খেলাটি পড়াশোনারও অংশ হয়ে ওঠে। টানা কয়েক দিনের ধারাবাহিকতা ধরে রাখাই আসল চ্যালেঞ্জ।',
    closingEn: 'Playing one daily word builds English vocabulary steadily, and looking up unfamiliar words in the Eduvelto dictionary turns the game into study as well. Keeping a streak going for many days is the real challenge.',
  },
  {
    slug: 'amar-jibon',
    introBn: 'এই খেলায় স্কোর বলতে বোঝায় আপনার মোট সম্পদ আর জীবনের ধাপ — দোকান থেকে ব্যবসা, ব্যবসা থেকে বাড়ি ও পরিবার। আয় সময়ের সঙ্গে জমতে থাকে, তাই অল্প সময় পরপর ফিরে এসে জমা আয় আবার বিনিয়োগ করলেই বৃদ্ধি সবচেয়ে দ্রুত হয়। একবারে সব খরচ করে ফেললে পরের ধাপের জন্য অপেক্ষা দীর্ঘ হয়।',
    introEn: 'Your score here is your total wealth and life stage — from shop to business, then home and family. Earnings accumulate over time, so returning regularly to reinvest what has built up gives the fastest growth. Spending everything at once makes the wait for the next stage much longer.',
    pointsBn: [
      'সাধারণ ভুল: শুরুতেই দামি জিনিস কিনে ফেলা, যখন সস্তা আয়ের উৎস বাড়ানোই বেশি লাভজনক।',
      'জমা আয় সংগ্রহ না করে অনেক দিন ফেলে রাখলে চক্রবৃদ্ধির সুবিধা হারায়।',
      'একটিমাত্র উৎসে সব বিনিয়োগ করলে অন্য ধাপগুলো খুলতে দেরি হয়।',
    ],
    pointsEn: [
      'Common mistake: buying expensive items early, when expanding cheap income sources pays more.',
      'Leaving accumulated earnings uncollected for days loses the compounding benefit.',
      'Putting everything into one source delays unlocking the other life stages.',
    ],
    closingBn: 'বাস্তব জীবনের মতোই এখানেও ধৈর্য আর নিয়মিত সঞ্চয় জেতে। প্রতিদিন অল্প সময় দিলেই কয়েক সপ্তাহে চায়ের দোকান থেকে বড় ব্যবসায় পৌঁছানো যায়, আর প্রতিটি নতুন ধাপ আগের সিদ্ধান্তের ফল হিসেবে চোখে পড়ে।',
    closingEn: 'As in real life, patience and regular saving win here. A few minutes a day can take you from a tea shop to a big business within weeks, and each new stage visibly reflects your earlier decisions.',
  },
  {
    slug: 'amar-jibon-3d',
    introBn: 'ত্রিমাত্রিক সংস্করণে অগ্রগতি মাপা হয় আয়, বাড়ির অবস্থা, পড়াশোনা আর স্বাস্থ্যের সমন্বয়ে। শুধু টাকা জমানোই যথেষ্ট নয় — স্বাস্থ্য খারাপ হলে কাজের গতি কমে, আবার পড়াশোনা না বাড়ালে ভালো কাজ মেলে না। তাই প্রতিদিনের সময় ভাগ করে দেওয়াই এই খেলার আসল কৌশল।',
    introEn: 'In the 3D version, progress is a balance of income, housing, study and health. Saving money alone is not enough — poor health slows your work, and without study better jobs stay locked. Dividing each day wisely is the real strategy of this game.',
    pointsBn: [
      'সাধারণ ভুল: সারাদিন শুধু কাজ করা, স্বাস্থ্য আর বিশ্রাম উপেক্ষা করে গতি হারানো।',
      'পাড়ার রাস্তা না চিনে ঘুরতে থাকলে যাতায়াতেই অর্ধেক দিন শেষ হয়ে যায়।',
      'আয় হলেই খরচ করে ফেললে বাড়ি বা পড়াশোনার বড় লক্ষ্য কখনোই পূরণ হয় না।',
    ],
    pointsEn: [
      'Common mistake: working all day and ignoring health and rest until you slow down.',
      'Wandering without learning the streets wastes half the day on travel.',
      'Spending income as soon as it arrives means big goals like a home or study never happen.',
    ],
    closingBn: 'প্রথম কয়েক দিন পাড়াটা ভালো করে চিনে নিন — কোথায় কাজ, কোথায় বাজার, কোথায় পড়াশোনা। তারপর প্রতিদিনের একটি নির্দিষ্ট রুটিন বানালে অগ্রগতি স্থির ও দ্রুত হয়, ঠিক বাস্তব জীবনের পরিকল্পনার মতোই।',
    closingEn: 'Spend the first days learning the neighbourhood — where work, the market and study are. Then a fixed daily routine makes progress steady and fast, just like planning in real life.',
  },
  {
    slug: '2048',
    introBn: 'স্কোর বাড়ে প্রতিটি মিলনে: দুটি টাইল মিললে নতুন টাইলের মানই পয়েন্ট হিসেবে যোগ হয়, তাই বড় টাইল মেলানোতেই সবচেয়ে বেশি স্কোর আসে। ২০৪৮ টাইল বানানো জয় হলেও খেলা তার পরেও চালিয়ে যাওয়া যায়, আর অভিজ্ঞ খেলোয়াড়রা ৪০৯৬ পর্যন্ত পৌঁছানোর চেষ্টা করেন।',
    introEn: 'Score grows with every merge: the value of the new tile is added as points, so merging large tiles earns the most. Creating the 2048 tile wins, but play can continue afterwards, and experienced players aim for 4096.',
    pointsBn: [
      'সবচেয়ে বড় ভুল হলো বড় টাইলটিকে কোণ থেকে সরিয়ে ফেলা — তখন সেটি মাঝখানে আটকে যায়।',
      'ছোট টাইলগুলো ছড়িয়ে রাখলে মেলানোর জায়গা থাকে না এবং ছক দ্রুত ভরে যায়।',
      'একটি চালের পরের অবস্থা না ভেবে দ্রুত চাল দিলে শৃঙ্খলা ভেঙে পড়ে।',
    ],
    pointsEn: [
      'The biggest mistake is pulling the largest tile out of its corner — it then gets stuck in the middle.',
      'Scattering small tiles leaves no room to merge and the board fills quickly.',
      'Moving fast without picturing the next state breaks your ordering.',
    ],
    closingBn: 'অনুশীলনের জন্য প্রতিবার একই কোণ বেছে নিন এবং বড় থেকে ছোট ক্রম ধরে রাখার চেষ্টা করুন। কয়েকটি খেলার পর দেখবেন ৫১২ টাইল নিয়মিত আসছে, আর সেখান থেকে ২০৪৮ শুধু ধৈর্যের ব্যাপার।',
    closingEn: 'For practice, always choose the same corner and keep tiles in descending order. After a few games the 512 tile will come regularly, and from there 2048 is only a matter of patience.',
  },
  {
    slug: 'sudoku',
    introBn: 'সুডোকুতে স্কোরের বদলে মাপা হয় সম্পূর্ণ করার সময় আর ভুলের সংখ্যা। সহজ ধাঁধা কয়েক মিনিটে শেষ হলেও কঠিন ধাঁধায় আধঘণ্টাও লাগতে পারে। সময়ের চেয়ে গুরুত্বপূর্ণ হলো যুক্তি দিয়ে প্রতিটি সংখ্যা বসানো — অনুমানভিত্তিক সমাধান শেষে গিয়ে আটকে যায়।',
    introEn: 'Sudoku measures completion time and mistakes rather than score. An easy puzzle takes a few minutes, a hard one can take half an hour. More important than speed is placing every digit by logic — guessing leads to a dead end near the finish.',
    pointsBn: [
      'সাধারণ ভুল: একটি ঘরে মনোযোগ আটকে রাখা, অথচ অন্য সারিতে সহজ উত্তর অপেক্ষা করছে।',
      'সম্ভাব্য সংখ্যা লিখে না রাখলে একই যুক্তি বারবার ভাবতে হয় এবং সময় নষ্ট হয়।',
      'সারি ও কলাম দেখলেও ৩×৩ বাক্সের শর্ত ভুলে যাওয়া খুব সাধারণ ভুল।',
    ],
    pointsEn: [
      'Common mistake: fixating on one cell while an easy answer waits in another row.',
      'Not noting candidates means rethinking the same logic again and again.',
      'Checking rows and columns but forgetting the 3×3 box rule is very common.',
    ],
    closingBn: 'প্রতিদিন একটি করে ধাঁধা সমাধান করলে যুক্তিবোধ ও মনোযোগ দুটোই বাড়ে, যা পড়াশোনা ও পরীক্ষার জন্যও উপকারী। সহজ থেকে শুরু করে ধীরে ধীরে কঠিনের দিকে যান, আর আটকে গেলে বিরতি নিয়ে ফিরে আসুন — নতুন চোখে উত্তর ধরা পড়ে।',
    closingEn: 'Solving one puzzle a day strengthens reasoning and concentration, which also helps study and exams. Start easy and move to harder grids, and if stuck, take a break and return — fresh eyes spot the answer.',
  },
  {
    slug: 'reaction',
    introBn: 'ফলাফল মিলিসেকেন্ডে দেখানো হয় — সংখ্যা যত কম, প্রতিক্রিয়া তত দ্রুত। বেশিরভাগ মানুষের সময় ২০০ থেকে ৩০০ মিলিসেকেন্ডের মধ্যে থাকে; ২০০-এর নিচে নামা মানে খুবই দ্রুত প্রতিক্রিয়া। একবারের ফলের চেয়ে পাঁচবারের গড়ই নিজের আসল গতি বোঝায়।',
    introEn: 'Results are shown in milliseconds — lower means faster. Most people score between 200 and 300 milliseconds; below 200 is very fast. The average of five attempts says more about your true speed than a single result.',
    pointsBn: [
      'সাধারণ ভুল: সবুজ হওয়ার আগেই অনুমান করে চাপ দেওয়া — সেই চেষ্টা বাতিল হয়ে যায়।',
      'মাউস বা আঙুল দূরে রাখলে পৌঁছাতেই অতিরিক্ত সময় লেগে যায়।',
      'ক্লান্ত বা অন্যমনস্ক অবস্থায় খেললে ফল নিজের আসল গতির চেয়ে খারাপ আসে।',
    ],
    pointsEn: [
      'Common mistake: tapping in anticipation before green — that attempt is cancelled.',
      'Keeping your finger or mouse far away adds travel time to every attempt.',
      'Playing tired or distracted gives results worse than your real speed.',
    ],
    closingBn: 'খেলাধুলা, গাড়ি চালনা আর প্রতিযোগিতামূলক গেমে দ্রুত প্রতিক্রিয়া সরাসরি সুবিধা দেয়। সপ্তাহে কয়েকবার অনুশীলন করে গড় সময় লিখে রাখলে নিজের উন্নতি স্পষ্ট দেখা যায়, আর বন্ধুদের সঙ্গে তুলনা করলে অনুশীলনে মজাও বাড়ে।',
    closingEn: 'Fast reactions give a direct edge in sport, driving and competitive games. Practising a few times a week and noting your average makes improvement visible, and comparing with friends makes practice fun.',
  },
  {
    slug: 'math-duel',
    introBn: '৬০ সেকেন্ডে প্রতিটি সঠিক উত্তরে পয়েন্ট মেলে, আর পরপর সঠিক উত্তর দিলে ধারাবাহিকতার বোনাস যোগ হয় — তাই একটি ভুল শুধু পয়েন্টই কমায় না, বোনাসের ধারাও ভেঙে দেয়। গতি আর নির্ভুলতার ভারসাম্যই এখানে সর্বোচ্চ স্কোরের চাবিকাঠি।',
    introEn: 'Each correct answer in the 60 seconds earns points, and consecutive correct answers add a streak bonus — so one mistake not only loses points, it breaks the bonus chain. Balancing speed with accuracy is the key to a high score.',
    pointsBn: [
      'সাধারণ ভুল: কঠিন অঙ্কে বেশি সময় দেওয়া, অথচ সহজ অঙ্কগুলোতেই বেশি পয়েন্ট জমে।',
      'তাড়াহুড়োয় যোগ-বিয়োগের চিহ্ন খেয়াল না করে উত্তর দেওয়া।',
      'নামতা মুখস্থ না থাকায় গুণ ও ভাগে প্রতিবার হিসাব করে সময় নষ্ট করা।',
    ],
    pointsEn: [
      'Common mistake: spending too long on a hard sum when easy ones stack up more points.',
      'Answering in a rush without noticing whether it is addition or subtraction.',
      'Working out multiplication from scratch each time because tables are not memorised.',
    ],
    closingBn: 'পরীক্ষার হলে দ্রুত হিসাব করার দক্ষতা সরাসরি নম্বর বাড়ায়, বিশেষ করে গণিত ও বিজ্ঞানের প্রশ্নে। প্রতিদিন এক রাউন্ড করে খেললে কয়েক সপ্তাহেই উত্তরের গতি ও আত্মবিশ্বাস দুটোই চোখে পড়ার মতো বাড়বে।',
    closingEn: 'Fast calculation directly raises marks in exam halls, especially in maths and science. One round a day will visibly improve both speed and confidence within a few weeks.',
  },
  {
    slug: 'perfect-circle',
    introBn: 'স্কোর শতাংশে দেওয়া হয় — আপনার আঁকা বৃত্তের প্রতিটি বিন্দু আদর্শ বৃত্ত থেকে কতটা দূরে, তার গড় বিচ্যুতি দিয়েই হিসাব হয়। ৯০ শতাংশের বেশি পাওয়া ভালো, ৯৫-এর বেশি অসাধারণ, আর ৯৯ প্রায় অসম্ভবের কাছাকাছি। সেরা স্কোর সংরক্ষিত থাকে বলে নিজের রেকর্ডই প্রতিপক্ষ।',
    introEn: 'The score is a percentage based on how far each point of your drawing sits from a perfect circle. Above 90 percent is good, above 95 is excellent, and 99 is near impossible. Your best score is saved, so your own record is the opponent.',
    pointsBn: [
      'সাধারণ ভুল: খুব ছোট বৃত্ত আঁকা — সামান্য কাঁপুনিতেই শতাংশ অনেক কমে যায়।',
      'শুরু আর শেষের বিন্দু না মেলানো; ফাঁক থাকলে স্কোর সরাসরি কমে।',
      'মাঝপথে গতি বদলে ফেললে বৃত্তের একদিক চ্যাপ্টা হয়ে যায়।',
    ],
    pointsEn: [
      'Common mistake: drawing a very small circle — a tiny shake costs many percent.',
      'Not closing the loop; a gap between start and end directly lowers the score.',
      'Changing speed midway flattens one side of the circle.',
    ],
    closingBn: 'হাতের স্থিরতা লেখা, আঁকা আর যন্ত্রপাতি ব্যবহারে কাজে লাগে। প্রতিদিন কয়েকবার চেষ্টা করে সেরা স্কোরের অগ্রগতি দেখুন, আর বন্ধুদের চ্যালেঞ্জ করলে বোঝা যাবে কার হাত সবচেয়ে স্থির।',
    closingEn: 'Hand steadiness helps writing, drawing and using instruments. Try a few times daily and watch your best score climb, and challenge friends to see whose hand is steadiest.',
  },
  {
    slug: 'infinite-alchemy',
    introBn: 'এখানে স্কোর হলো আবিষ্কৃত উপাদানের সংখ্যা। শুরুতে মাত্র চারটি মৌল থাকে, কিন্তু প্রতিটি নতুন আবিষ্কার আরও নতুন মিশ্রণের দরজা খুলে দেয় — তাই অগ্রগতি প্রথমে ধীর, পরে দ্রুত বাড়তে থাকে। সব উপাদান খুঁজে পাওয়া দীর্ঘমেয়াদি লক্ষ্য।',
    introEn: 'Your score is the number of elements discovered. You start with only four, but each discovery opens doors to more combinations — so progress is slow at first, then accelerates. Finding every element is the long-term goal.',
    pointsBn: [
      'সাধারণ ভুল: একই জোড়া বারবার মেলানো, অথচ নতুন উপাদান দিয়ে চেষ্টা না করা।',
      'শুধু প্রযুক্তির জিনিস খোঁজা; প্রকৃতির ধাপগুলো না পেরোলে সেগুলো আসে না।',
      'আবিষ্কারের তালিকা না দেখে এলোমেলো মেলালে অগ্রগতি ধীর হয়ে যায়।',
    ],
    pointsEn: [
      'Common mistake: retrying the same pair instead of experimenting with new elements.',
      'Hunting only for technology; those come after the nature steps are found.',
      'Combining at random without checking your collection slows progress down.',
    ],
    closingBn: 'এই খেলা বিজ্ঞানের মৌলিক ধারণা — পদার্থ, শক্তি আর পরিবর্তন — মজার ছলে শেখায়। প্রতিদিন কয়েকটি নতুন উপাদান আবিষ্কারের লক্ষ্য রাখলে কৌতূহল ধরে থাকে, আর আটকে গেলে বাস্তব জীবনের সম্পর্ক ভাবলেই সূত্র মেলে।',
    closingEn: 'The game playfully teaches basic science ideas — matter, energy and change. Aiming for a few new discoveries a day keeps curiosity alive, and when stuck, thinking of real-world relationships reveals the clue.',
  },
  {
    slug: 'human-benchmark',
    introBn: 'চারটি পরীক্ষার প্রতিটির আলাদা স্কোর থাকে — প্রতিক্রিয়ার সময় মিলিসেকেন্ডে, সংখ্যা মনে রাখা অঙ্কের সংখ্যায়, কর্মস্মৃতি ধাপে, আর লক্ষ্যের নির্ভুলতা সময় ও আঘাতে। সবগুলো মিলিয়ে নিজের শক্তি ও দুর্বল দিকের পরিষ্কার ছবি পাওয়া যায়।',
    introEn: 'Each of the four tests has its own score — reaction in milliseconds, number memory in digits, working memory in levels, and aim in time and hits. Together they give a clear picture of your strengths and weak spots.',
    pointsBn: [
      'সাধারণ ভুল: একটি পরীক্ষাতেই বারবার চেষ্টা করে বাকিগুলো অবহেলা করা।',
      'সংখ্যা মনে রাখায় পুরো সংখ্যা একসঙ্গে মুখস্থের চেষ্টা; দলে ভাগ করলে সহজ হয়।',
      'লক্ষ্যের পরীক্ষায় অতিরিক্ত তাড়াহুড়ো করে নির্ভুলতা হারানো।',
    ],
    pointsEn: [
      'Common mistake: repeating one test endlessly and neglecting the others.',
      'Trying to memorise a long number whole; splitting it into groups is easier.',
      'Rushing the aim test and losing accuracy for speed.',
    ],
    closingBn: 'স্মৃতি ও মনোযোগের এই দক্ষতাগুলো পড়াশোনায় সরাসরি কাজে লাগে। মাসে একবার সব পরীক্ষা দিয়ে স্কোর লিখে রাখলে নিজের উন্নতি মাপা যায়, আর দুর্বল দিকটিতে বেশি অনুশীলন করলেই সামগ্রিক ফল বাড়ে।',
    closingEn: 'These memory and attention skills help studying directly. Taking all four tests once a month and noting scores lets you measure improvement, and practising your weakest area lifts the overall result.',
  },
  {
    slug: 'spend-billionaire-money',
    introBn: 'এখানে স্কোর হলো মোট খরচ — একশো বিলিয়ন ডলারের কতটা খরচ করা গেল। বেশিরভাগ মানুষ প্রথম চেষ্টায় অর্ধেকও খরচ করতে পারে না, কারণ বিলাসী জিনিসের দামও এই অঙ্কের তুলনায় ছোট। শেষে রসিদে দেখা যায় কোন খাতে সবচেয়ে বেশি টাকা গেছে।',
    introEn: 'Your score is total spending — how much of the one hundred billion dollars you managed to spend. Most people cannot spend even half on the first try, because even luxury prices are small next to that sum. The final receipt shows where most money went.',
    pointsBn: [
      'সাধারণ ভুল: সস্তা জিনিস একটা একটা করে কেনা — তাতে মোট খরচ প্রায় বাড়েই না।',
      'পরিমাণ বাড়ানোর সুবিধা ব্যবহার না করলে খরচের গতি খুব ধীর থাকে।',
      'সবচেয়ে দামি জিনিসগুলো শেষে রাখলে টাকা শেষ করা প্রায় অসম্ভব হয়ে পড়ে।',
    ],
    pointsEn: [
      'Common mistake: buying cheap items one by one — the total barely moves.',
      'Ignoring the quantity controls makes spending painfully slow.',
      'Leaving the most expensive items for last makes finishing nearly impossible.',
    ],
    closingBn: 'খেলার ছলে বড় সংখ্যার ধারণা তৈরি হয় — বিলিয়ন মানে কত, বাজেটের অঙ্ক কত বড় হতে পারে। গণিতের ক্লাসে স্থানীয় মান ও বড় সংখ্যা শেখার সময় এই অভিজ্ঞতা সরাসরি কাজে লাগে, আর রসিদ বন্ধুদের দেখানোও মজার।',
    closingEn: 'The game builds a feel for huge numbers — what a billion means and how large budgets can be. That intuition helps directly when learning place value and large numbers in maths class, and showing the receipt to friends is fun too.',
  },
  {
    slug: 'suika',
    introBn: 'প্রতিটি মিলনে পয়েন্ট বাড়ে, আর বড় ফল মেলালে পয়েন্ট অনেক বেশি মেলে — দুটি তরমুজের কাছাকাছি ফল মেলানোই সর্বোচ্চ স্কোরের পথ। খেলা শেষ হয় ফলের স্তূপ লাল রেখা ছুঁলে, তাই স্কোরের পাশাপাশি জায়গা বাঁচানোও সমান গুরুত্বপূর্ণ।',
    introEn: 'Every merge earns points, and merging large fruits earns far more — joining near-watermelon fruits is the path to the highest score. The game ends when the pile touches the red line, so saving space matters as much as scoring.',
    pointsBn: [
      'সাধারণ ভুল: বড় ফল মাঝখানে ফেলা — তখন ছোট ফল মেলানোর জায়গা বন্ধ হয়ে যায়।',
      'একই ফল দুই প্রান্তে ছড়িয়ে রাখলে তারা কখনো মিলতে পারে না।',
      'স্তূপ উঁচু হলে তাড়াহুড়ো করে ফল ফেললে গড়িয়ে আরও জায়গা নষ্ট হয়।',
    ],
    pointsEn: [
      'Common mistake: dropping a big fruit in the middle — it blocks small fruits from merging.',
      'Keeping matching fruits at opposite ends means they can never meet.',
      'Dropping hastily on a tall pile makes fruit roll and waste more space.',
    ],
    closingBn: 'ধৈর্য আর পরিকল্পনার এই খেলায় প্রতিটি ফেলার আগে পরের ফলটির কথা ভাবুন। বড় ফল একদিকে, ছোট ফল অন্যদিকে — এই শৃঙ্খলা ধরে রাখলেই তরমুজ বানানো সম্ভব, আর স্কোরও নিয়মিত বাড়তে থাকে।',
    closingEn: 'In this game of patience and planning, think about the next fruit before each drop. Big fruits on one side, small on the other — keeping that order makes the watermelon possible and the score keeps climbing.',
  },
  {
    slug: 'password-game',
    introBn: 'এখানে স্কোর হলো কয়টি নিয়ম একসঙ্গে পূরণ করা গেছে। প্রতিটি নতুন নিয়ম আগেরগুলোর সঙ্গে মিলিয়ে রাখতে হয়, তাই শেষের দিকে একটি অক্ষর বদলালেই কয়েকটি নিয়ম ভেঙে যেতে পারে। সব নিয়ম সবুজ হলেই জয়, আর সেটাই এই খেলার আসল তৃপ্তি।',
    introEn: 'Your score is how many rules you satisfy at once. Each new rule must coexist with the earlier ones, so near the end changing one character can break several rules. Winning means every rule green at the same time, and that is the real satisfaction.',
    pointsBn: [
      'সাধারণ ভুল: অঙ্কের যোগফল প্রথমেই ঠিক করে ফেলা — পরে অঙ্ক যোগ হলেই আবার ভেঙে যায়।',
      'রোমান সংখ্যার অক্ষর অন্য শব্দের অংশ হয়ে গেলে হিসাব বদলে যায়, খেয়াল রাখুন।',
      'পুরো পাসওয়ার্ড মুছে আবার শুরু করা; ছোট বদলেই সাধারণত সমাধান মেলে।',
    ],
    pointsEn: [
      'Common mistake: fixing the digit sum first — later digits break it again.',
      'Roman numeral letters inside other words change the count, so watch for them.',
      'Deleting the whole password and restarting; small edits usually solve it.',
    ],
    closingBn: 'খেলাটি শেখায় শক্তিশালী পাসওয়ার্ডের ধারণা — লম্বা, মিশ্র অক্ষর ও সংখ্যার সমন্বয়। তবে খেলায় বানানো পাসওয়ার্ড আসল অ্যাকাউন্টে ব্যবহার করবেন না; প্রতিটি অ্যাকাউন্টের জন্য আলাদা ও গোপন পাসওয়ার্ড রাখাই নিরাপদ অভ্যাস।',
    closingEn: 'The game teaches what a strong password looks like — long, with mixed letters and numbers. But never use a password built in the game for a real account; a separate secret password per account is the safe habit.',
  },
  {
    slug: 'higher-or-lower',
    introBn: 'স্কোর হলো পরপর সঠিক অনুমানের ধারাবাহিকতা — একটি ভুলেই খেলা শেষ। তাই প্রতিটি সিদ্ধান্তে সম্ভাবনা ভাবতে হয়: বাম পাশের মান অস্বাভাবিক বড় হলে পরেরটি কম হওয়ার সম্ভাবনাই বেশি। সেরা ধারাবাহিকতা সংরক্ষিত থাকে, সেটি ভাঙাই লক্ষ্য।',
    introEn: 'Your score is the streak of correct guesses — one mistake ends the game. So weigh probability each time: if the left value is unusually large, the next is probably lower. Your best streak is saved, and beating it is the goal.',
    pointsBn: [
      'সাধারণ ভুল: একক না দেখে শুধু সংখ্যা তুলনা করা — মিটার বনাম কিলোমিটারেই ভুল হয়।',
      'চেনা নাম দেখলেই বেশি ধরে নেওয়া; তথ্য প্রায়ই ধারণার উল্টো হয়।',
      'তাড়াহুড়ো করে বেছে নেওয়া, অথচ এখানে সময়ের কোনো চাপ নেই।',
    ],
    pointsEn: [
      'Common mistake: comparing numbers without units — metres versus kilometres causes errors.',
      'Assuming a famous name must be higher; facts often go the other way.',
      'Choosing in a rush when there is no time pressure at all.',
    ],
    closingBn: 'প্রতিটি রাউন্ডে সঠিক মান দেখা যায় বলে খেলতে খেলতে জনসংখ্যা, উচ্চতা ও আয়তনের অনেক তথ্য শেখা হয়ে যায়। সাধারণ জ্ঞানের প্রস্তুতিতে এই তথ্যগুলো কাজে লাগে, আর ধারাবাহিকতা বাড়ানোর চেষ্টায় মনোযোগও বাড়ে।',
    closingEn: 'Because each round reveals the true value, you learn many facts about population, height and area while playing. Those facts help general-knowledge preparation, and chasing a longer streak sharpens attention too.',
  },
  {
    slug: 'map-pin',
    introBn: 'প্রতিটি রাউন্ডে পয়েন্ট নির্ভর করে পিন আসল জায়গা থেকে কত দূরে পড়ল তার উপর — কাছাকাছি হলে প্রায় পূর্ণ পয়েন্ট, দূরে হলে সামান্য। মোট স্কোরই বলে দেয় বাংলাদেশ ও বিশ্বের মানচিত্র সম্পর্কে আপনার ধারণা কতটা পরিষ্কার।',
    introEn: 'Points in each round depend on how far your pin lands from the real place — very close earns nearly full points, far away earns little. Your total score shows how clear your mental map of Bangladesh and the world is.',
    pointsBn: [
      'সাধারণ ভুল: বিভাগ না ভেবে সরাসরি নির্দিষ্ট জায়গা অনুমান করা।',
      'নদী ও উপকূলের অবস্থান উপেক্ষা করে মাঝখানে পিন বসানো।',
      'একই নামের একাধিক জায়গা থাকতে পারে — প্রসঙ্গ খেয়াল না করা।',
    ],
    pointsEn: [
      'Common mistake: guessing the exact spot without first recalling the division.',
      'Dropping the pin in the middle while ignoring rivers and the coastline.',
      'Forgetting that several places can share one name — context matters.',
    ],
    closingBn: 'ভূগোলের পরীক্ষায় মানচিত্র চিহ্নিতকরণে এই অনুশীলন সরাসরি সাহায্য করে। নিজের জেলা ও আশপাশের এলাকা দিয়ে শুরু করে ধীরে ধীরে সারা দেশে ছড়িয়ে যান; প্রতিটি ভুলের পর আসল অবস্থান মনে রাখলেই উন্নতি দ্রুত হয়।',
    closingEn: 'This practice helps directly with map-marking in geography exams. Start with your own district and nearby areas, then spread across the country; memorising each revealed location after a mistake speeds up improvement.',
  },
  {
    slug: 'runner',
    introBn: 'প্রতিটি বাধা পার হলেই এক পয়েন্ট, আর স্কোর বাড়ার সঙ্গে সঙ্গে গতি ও আকাশের রঙ বদলাতে থাকে। সেরা স্কোর সংরক্ষিত থাকে বলে প্রতিবার নিজের রেকর্ড ভাঙার চেষ্টাই খেলার মূল আকর্ষণ। ছোট রাউন্ড বলে বিরতির ফাঁকে খেলার জন্য এটি আদর্শ।',
    introEn: 'Each obstacle passed earns a point, and as the score rises the speed and sky colour change. Your best score is saved, so beating your own record is the main attraction. Short rounds make it ideal for a quick break.',
    pointsBn: [
      'সাধারণ ভুল: বেশি উপরে উঠে যাওয়া — নামতে সময় লেগে বাধায় আঘাত লাগে।',
      'বইয়ের দিকে তাকিয়ে থাকা, সামনের ফাঁকের দিকে নয়।',
      'ছন্দ ভেঙে গেলে আতঙ্কে পরপর ট্যাপ করা।',
    ],
    pointsEn: [
      'Common mistake: flying too high — the descent takes long and you hit the obstacle.',
      'Watching the book instead of the gap ahead.',
      'Panicking and tapping repeatedly when the rhythm breaks.',
    ],
    closingBn: 'মনোযোগ আর ছন্দের এই খেলায় নিয়মিত অনুশীলনে স্কোর ধীরে ধীরে বাড়ে। একটানা অনেকক্ষণ না খেলে ছোট ছোট সেশনে খেলুন, চোখকে বিশ্রাম দিন, আর প্রতিবার সেরা স্কোরের কাছাকাছি পৌঁছানোর লক্ষ্য রাখুন।',
    closingEn: 'With regular practice your score in this rhythm-and-focus game climbs steadily. Play in short sessions rather than one long stretch, rest your eyes, and aim to get close to your best score each time.',
  },
  {
    slug: 'color-blind',
    introBn: 'স্কোর নির্ভর করে নির্দিষ্ট সময়ে কয়টি ধাপ পার হওয়া গেল তার উপর। ধাপ বাড়লে বর্গের সংখ্যা বাড়ে আর রঙের পার্থক্য কমে, তাই শেষের ধাপগুলো সত্যিই কঠিন। এটি মজার খেলা, চোখের চিকিৎসাগত পরীক্ষা নয় — সমস্যা মনে হলে বিশেষজ্ঞ দেখান।',
    introEn: 'Your score depends on how many levels you clear within the time limit. Higher levels have more squares and smaller colour differences, so the later levels are genuinely hard. This is a fun game, not a medical eye test — see a specialist if you suspect a problem.',
    pointsBn: [
      'সাধারণ ভুল: এক জায়গায় স্থির তাকিয়ে থাকা — পুরো ছক স্ক্যান করাই সঠিক পদ্ধতি।',
      'ভুল বর্গে চাপ দিয়ে সময় নষ্ট করা; নিশ্চিত না হলে আরেকবার দেখুন।',
      'কম উজ্জ্বল পর্দায় খেলা, যেখানে হালকা পার্থক্য ধরা প্রায় অসম্ভব।',
    ],
    pointsEn: [
      'Common mistake: staring at one spot — scanning the whole grid is the right method.',
      'Tapping a wrong square and wasting time; look again if unsure.',
      'Playing on a dim screen, where faint differences are nearly impossible to see.',
    ],
    closingBn: 'রঙের সূক্ষ্ম পার্থক্য ধরার ক্ষমতা নকশা, ছবি সম্পাদনা আর বিজ্ঞান পর্যবেক্ষণে কাজে লাগে। চোখ ক্লান্ত হলে বিরতি নিন, পর্যাপ্ত আলোতে খেলুন, আর নিজের সেরা ধাপের রেকর্ড ভাঙার চেষ্টা করুন।',
    closingEn: 'Spotting subtle colour differences helps in design, photo editing and scientific observation. Rest tired eyes, play in good light, and try to beat your own best level.',
  },
  {
    slug: 'drive-3d',
    introBn: 'স্কোর আসে যাত্রী পৌঁছে দেওয়ার ভাড়া থেকে — দ্রুত ও নিরাপদে পৌঁছালে আয় বেশি, ধাক্কা লাগলে সময় ও আয় দুটোই কমে। শহরের রাস্তা চেনা থাকলে সংক্ষিপ্ত পথে যাওয়া যায়, তাই প্রতিটি যাত্রায় শহরটা আরও ভালো করে শেখা হয়।',
    introEn: 'Score comes from passenger fares — arriving quickly and safely earns more, while collisions cost both time and income. Knowing the city streets lets you take shorter routes, so every trip teaches you the city better.',
    pointsBn: [
      'সাধারণ ভুল: সবসময় সর্বোচ্চ গতিতে চালানো — মোড়ে নিয়ন্ত্রণ হারিয়ে ধাক্কা লাগে।',
      'সামনের গাড়ির খুব কাছে থাকা; ব্রেক করার জায়গা থাকে না।',
      'গন্তব্যের দিক না দেখে রাস্তা বেছে নেওয়া, ফলে ঘুরপথে সময় নষ্ট।',
    ],
    pointsEn: [
      'Common mistake: driving at full speed everywhere — you lose control on turns and crash.',
      'Following the car ahead too closely, leaving no room to brake.',
      'Choosing roads without checking the destination direction, wasting time on detours.',
    ],
    closingBn: 'খেলার ছলে গতি নিয়ন্ত্রণ, দূরত্ব বজায় রাখা আর মোড়ে সতর্কতার মতো নিরাপদ চালনার অভ্যাস তৈরি হয়। বাস্তবে গাড়ি চালানোর সময়ও এই সতর্কতাই জীবন বাঁচায় — খেলায় অনুশীলন, রাস্তায় প্রয়োগ।',
    closingEn: 'The game builds safe-driving habits — speed control, keeping distance and care on turns. On real roads that same caution saves lives: practise in the game, apply it on the street.',
  },
  {
    slug: 'number-memory',
    introBn: 'স্কোর হলো কত অঙ্কের সংখ্যা সঠিকভাবে মনে রাখা গেল। শুরুতে ছোট সংখ্যা থাকে, প্রতিটি সাফল্যে একটি করে অঙ্ক বাড়ে। বেশিরভাগ মানুষ সাত থেকে নয় অঙ্ক পর্যন্ত যেতে পারে; দলে ভাগ করে মনে রাখার কৌশল শিখলে আরও এগোনো যায়।',
    introEn: 'Your score is how many digits you remembered correctly. Numbers start short and grow by one digit after each success. Most people reach seven to nine digits; learning to chunk numbers into groups takes you further.',
    pointsBn: [
      'সাধারণ ভুল: পুরো সংখ্যা এক নিঃশ্বাসে মুখস্থের চেষ্টা করা।',
      'মনে মনে উচ্চারণ না করে শুধু চোখে দেখা — শব্দে মনে রাখা বেশি টেকে।',
      'তাড়াহুড়ো করে লিখতে গিয়ে মাঝের অঙ্ক বাদ দেওয়া।',
    ],
    pointsEn: [
      'Common mistake: trying to memorise the whole number in one breath.',
      'Only looking without silently saying the digits — sound-based memory lasts longer.',
      'Typing in a rush and dropping a digit in the middle.',
    ],
    closingBn: 'ফোন নম্বর, হিসাবের অঙ্ক আর পরীক্ষার তথ্য মনে রাখায় এই দক্ষতা সরাসরি কাজে লাগে। প্রতিদিন কয়েক রাউন্ড অনুশীলন করলে কয়েক সপ্তাহেই ধারণক্ষমতা বাড়তে দেখবেন, বিশেষ করে দলে ভাগ করার কৌশল ব্যবহার করলে।',
    closingEn: 'This skill helps directly with phone numbers, figures and exam facts. A few rounds of daily practice will grow your capacity within weeks, especially when you use the chunking technique.',
  },
  {
    slug: 'word-scramble',
    introBn: 'স্কোর বাড়ে প্রতিটি সঠিক শব্দে, আর লম্বা শব্দ মেলালে পয়েন্ট বেশি মেলে। সময়ের মধ্যে যত বেশি শব্দ, তত ভালো ফল — তাই ছোট শব্দ দ্রুত শেষ করে লম্বা শব্দে সময় দেওয়াই কৌশল। ভুল উত্তরে সময় নষ্ট হয়, পয়েন্ট কমে না।',
    introEn: 'Each correct word adds to your score, and longer words earn more points. The more words you solve in the time, the better — so finish short words quickly and spend time on long ones. Wrong answers waste time but do not deduct points.',
    pointsBn: [
      'সাধারণ ভুল: একটি শব্দে আটকে থেকে বাকি সময় নষ্ট করা।',
      'স্বরবর্ণগুলো আগে না খোঁজা — শব্দের কাঠামো স্বরবর্ণেই ধরা পড়ে।',
      'পরিচিত শেষাংশ (যেমন -ING বা -ED) খেয়াল না করা।',
    ],
    pointsEn: [
      'Common mistake: getting stuck on one word and wasting the remaining time.',
      'Not finding the vowels first — they reveal the word structure.',
      'Missing familiar endings such as -ING or -ED.',
    ],
    closingBn: 'শব্দের গঠন বোঝা ইংরেজি পড়া ও লেখা দুটোতেই সাহায্য করে। অজানা শব্দ পেলে খেলার পর অভিধানে অর্থ দেখে নিন; এভাবে প্রতিটি রাউন্ড শব্দভান্ডার বাড়ানোর অনুশীলন হয়ে ওঠে।',
    closingEn: 'Understanding word structure helps both English reading and writing. After a round, look up unfamiliar words in the dictionary; that turns every game into vocabulary practice.',
  },
];

// ---------------------------------------------------------------------------
// Services: preparation + common mistakes + after applying (19 guides)
// ---------------------------------------------------------------------------

export const SERVICE_EXTRA_GUIDES: readonly ExtraGuide[] = [
  {
    slug: 'government-school-admission-2027',
    introBn: 'ভর্তির প্রস্তুতিতে সবচেয়ে গুরুত্বপূর্ণ হলো সময়সূচি ঠিকমতো অনুসরণ করা — আবেদন, লটারি, প্রবেশপত্র ও পরীক্ষার প্রতিটি ধাপের আলাদা তারিখ থাকে। শিশুর জন্ম নিবন্ধন ও অভিভাবকের পরিচয়পত্রের তথ্য আবেদনের আগেই মিলিয়ে নিন, কারণ নাম বা জন্মতারিখে গরমিল থাকলে পরে সংশোধন কঠিন হয়।',
    introEn: 'The most important preparation is following the schedule exactly — application, lottery, admit card and tests each have separate dates. Check the child’s birth registration and the guardian’s ID details before applying, because a mismatch in name or date of birth is hard to correct later.',
    pointsBn: [
      'সাধারণ ভুল: শেষ দিনে আবেদন করা — সার্ভার ব্যস্ত থাকলে আবেদন জমাই পড়ে না।',
      'একাধিক স্কুলে আবেদনের নিয়ম না জেনে পছন্দের ক্রম ভুল করা।',
      'প্রবেশপত্র ছাপিয়ে না রাখা; পরীক্ষার দিনে ডাউনলোড করতে গিয়ে বিপদে পড়া।',
    ],
    pointsEn: [
      'Common mistake: applying on the last day — a busy server can reject the submission.',
      'Choosing school preferences without knowing the rules for multiple applications.',
      'Not printing the admit card in advance and struggling to download it on exam day.',
    ],
    closingBn: 'লটারি বা পরীক্ষার ফল প্রকাশের পর ভর্তি নিশ্চিত করার নির্দিষ্ট সময় থাকে — সেই সময়ের মধ্যে প্রয়োজনীয় কাগজপত্রসহ স্কুলে যোগাযোগ করুন। ফল যাই হোক, শিশুর পড়াশোনার ধারাবাহিকতা ধরে রাখাই সবচেয়ে বড় প্রস্তুতি।',
    closingEn: 'After lottery or test results, there is a fixed window to confirm admission — contact the school with the required documents within that time. Whatever the result, keeping the child’s study routine going is the best preparation.',
  },
  {
    slug: 'khatian-namjari',
    introBn: 'নামজারির প্রস্তুতিতে প্রথমে জমির খতিয়ান, দলিল ও আগের মালিকের তথ্য একসঙ্গে মিলিয়ে নিন। ক্রয়, উত্তরাধিকার বা দান — কোন সূত্রে জমি পেয়েছেন তার উপর কাগজপত্রের তালিকা বদলায়, তাই আবেদনের আগেই নিজের ক্ষেত্রের কাগজগুলো গুছিয়ে রাখুন। অনলাইনে খতিয়ান দেখা বিনামূল্যে করা যায়।',
    introEn: 'Before applying for mutation, match the khatian, deed and previous owner’s details together. The document list depends on whether the land came by purchase, inheritance or gift, so gather the papers for your case first. Looking up a khatian online is free.',
    pointsBn: [
      'সাধারণ ভুল: দাগ ও খতিয়ান নম্বর ভুল লেখা — এতে আবেদন আটকে যায়।',
      'উত্তরাধিকারের ক্ষেত্রে ওয়ারিশ সনদ ছাড়াই আবেদন করা।',
      'আবেদনের পর শুনানির তারিখ খেয়াল না করে অনুপস্থিত থাকা।',
    ],
    pointsEn: [
      'Common mistake: writing the wrong dag or khatian number — the application stalls.',
      'Applying in an inheritance case without the heir certificate.',
      'Missing the hearing date after applying and failing to appear.',
    ],
    closingBn: 'নামজারি সম্পন্ন হলে নতুন খতিয়ান সংগ্রহ করে যাচাই করুন নাম, দাগ ও জমির পরিমাণ ঠিক আছে কিনা। এরপর ভূমি উন্নয়ন কর নিজের নামে দেওয়ার ব্যবস্থা করুন, যাতে ভবিষ্যতে বিক্রি বা উত্তরাধিকারে জটিলতা না হয়।',
    closingEn: 'Once mutation is complete, collect the new khatian and verify the name, dag and land amount. Then arrange land development tax in your own name so future sale or inheritance stays simple.',
  },
  {
    slug: 'nid-correction',
    introBn: 'সংশোধনের প্রস্তুতিতে আগে ঠিক করুন কোন তথ্য বদলাতে হবে — নাম, জন্মতারিখ নাকি ঠিকানা — এবং তার প্রমাণ হিসেবে কোন কাগজ আছে। জন্ম নিবন্ধন, শিক্ষাগত সনদ বা পাসপোর্টের মতো প্রমাণপত্রের তথ্য আবেদনের তথ্যের সঙ্গে মিলতে হবে, নাহলে আবেদন ফেরত আসতে পারে।',
    introEn: 'First decide exactly what must change — name, date of birth or address — and which document proves it. Supporting papers such as birth registration, education certificates or a passport must match the correction you request, or the application may be returned.',
    pointsBn: [
      'সাধারণ ভুল: প্রমাণপত্র ছাড়াই বড় পরিবর্তন (যেমন জন্মতারিখ) চাওয়া।',
      'বাংলা ও ইংরেজি নামের বানান দুই জায়গায় দুই রকম লেখা।',
      'আবেদনের পর স্ট্যাটাস না দেখে দীর্ঘদিন অপেক্ষা করা।',
    ],
    pointsEn: [
      'Common mistake: requesting a major change such as date of birth without proof.',
      'Spelling the name differently in Bangla and English fields.',
      'Not checking the application status for a long time after submitting.',
    ],
    closingBn: 'সংশোধন অনুমোদিত হলে নতুন কার্ড সংগ্রহের নির্দেশনা অনুসরণ করুন এবং ব্যাংক, মোবাইল সিম ও অন্যান্য জায়গায় পুরনো তথ্য থাকলে সেগুলোও হালনাগাদ করুন। পরিচয়পত্রের তথ্য সব জায়গায় এক থাকলে ভবিষ্যতের সব সেবা সহজ হয়।',
    closingEn: 'After approval, follow the instructions to collect the new card and update old details at banks, mobile SIM registration and elsewhere. Keeping identity information consistent everywhere makes every future service easier.',
  },
  {
    slug: 'e-passport-guide',
    introBn: 'ই-পাসপোর্টের প্রস্তুতিতে জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধনের তথ্য হুবহু ব্যবহার করুন — নামের বানান ও জন্মতারিখে সামান্য গরমিল থাকলেও আবেদন আটকে যেতে পারে। ফি জমা দেওয়ার আগে পাসপোর্টের মেয়াদ ও পৃষ্ঠা সংখ্যা ঠিক করুন, কারণ ফি জমার পর তা বদলানো যায় না।',
    introEn: 'Use your National ID or birth registration details exactly as written — even a small mismatch in name spelling or date of birth can stall the application. Decide the validity period and page count before paying the fee, because they cannot be changed afterwards.',
    pointsBn: [
      'সাধারণ ভুল: অন্যের মোবাইল নম্বর বা ইমেইল দিয়ে আবেদন করা — বার্তা পাওয়া যায় না।',
      'অ্যাপয়েন্টমেন্টের দিন মূল কাগজপত্র না নিয়ে শুধু ছাপানো ফরম নেওয়া।',
      'ঠিকানা যাচাইয়ের জন্য ভুল বা অসম্পূর্ণ ঠিকানা দেওয়া।',
    ],
    pointsEn: [
      'Common mistake: applying with someone else’s mobile number or email — messages never arrive.',
      'Taking only the printed form to the appointment without the original documents.',
      'Giving a wrong or incomplete address for police verification.',
    ],
    closingBn: 'বায়োমেট্রিক দেওয়ার পর ডেলিভারি স্লিপ যত্নে রাখুন এবং স্ট্যাটাস অনলাইনে দেখুন। পাসপোর্ট হাতে পেলে নাম, জন্মতারিখ ও ছবি যাচাই করুন; ভুল থাকলে সঙ্গে সঙ্গে পাসপোর্ট অফিসে জানান। পাসপোর্টের একটি ছবি নিরাপদ জায়গায় সংরক্ষণ করুন।',
    closingEn: 'After biometrics, keep the delivery slip safe and track the status online. When the passport arrives, check the name, date of birth and photo; report any error to the passport office immediately. Keep a copy stored safely.',
  },
  {
    slug: 'birth-registration',
    introBn: 'জন্ম নিবন্ধনের প্রস্তুতিতে শিশুর নামের বানান বাংলায় ও ইংরেজিতে আগে থেকে ঠিক করে নিন — এই বানানই পরে স্কুল, জাতীয় পরিচয়পত্র ও পাসপোর্টে ব্যবহৃত হবে। বাবা-মায়ের পরিচয়পত্রের তথ্য সঙ্গে রাখুন, কারণ আবেদনে সেগুলো হুবহু লাগবে।',
    introEn: 'Decide the spelling of the child’s name in Bangla and English beforehand — that spelling will later appear in school records, the National ID and passport. Keep both parents’ ID details ready, because the application needs them exactly.',
    pointsBn: [
      'সাধারণ ভুল: নামের ইংরেজি বানান অনুমান করে লেখা, পরে সব জায়গায় গরমিল হয়।',
      'অনলাইন আবেদনের পর স্থানীয় অফিসে কাগজ জমা না দেওয়া — আবেদন অসম্পূর্ণ থাকে।',
      'জন্মের অনেক বছর পর নিবন্ধন করতে গিয়ে অতিরিক্ত প্রমাণের ঝামেলায় পড়া।',
    ],
    pointsEn: [
      'Common mistake: guessing the English spelling, creating mismatches everywhere later.',
      'Applying online but never submitting papers at the local office — the application stays incomplete.',
      'Waiting many years after birth and facing extra proof requirements.',
    ],
    closingBn: 'সনদ হাতে পেলে নাম, জন্মতারিখ ও বাবা-মায়ের নাম যাচাই করুন। অনলাইনে নম্বর দিয়ে যাচাই করা যায় কিনা দেখে নিন এবং সনদের ছবি নিরাপদে সংরক্ষণ করুন — ভর্তি থেকে শুরু করে প্রতিটি ধাপে এই সনদ লাগবে।',
    closingEn: 'When the certificate arrives, verify the name, date of birth and parents’ names. Check that it verifies online by number and store a copy safely — this certificate is needed at every stage from school admission onwards.',
  },
  {
    slug: 'land-tax-guide',
    introBn: 'ভূমি উন্নয়ন কর দেওয়ার আগে খতিয়ান নম্বর ও জমির পরিমাণ মিলিয়ে নিন, বিশেষ করে নামজারির পর প্রথমবার দিলে। অনলাইনে নিবন্ধন করে খতিয়ান যুক্ত করলেই বকেয়া ও চলতি বছরের কর দেখা যায়। একাধিক খতিয়ান থাকলে প্রতিটির হিসাব আলাদা করে দেখুন।',
    introEn: 'Before paying land development tax, match the khatian number and land amount, especially the first time after mutation. Registering online and linking your khatian shows arrears and the current year’s tax. If you hold several khatians, check each account separately.',
    pointsBn: [
      'সাধারণ ভুল: অন্যের খতিয়ানে টাকা জমা দেওয়া — নম্বর মিলিয়ে নিন।',
      'বকেয়া থাকা অবস্থায় শুধু চলতি বছর দিয়ে হিসাব শেষ ভাবা।',
      'পেমেন্টের রসিদ সংরক্ষণ না করা; পরে প্রমাণ দিতে সমস্যা হয়।',
    ],
    pointsEn: [
      'Common mistake: paying into someone else’s khatian — double-check the number.',
      'Paying only the current year while arrears remain and assuming the account is clear.',
      'Not saving the payment receipt, which causes trouble when proof is needed later.',
    ],
    closingBn: 'কর পরিশোধের পর রসিদ ছাপিয়ে বা ছবি তুলে সংরক্ষণ করুন। প্রতি বছর নির্দিষ্ট সময়ে কর দিলে বকেয়া ও জরিমানার ঝামেলা থাকে না, আর জমি বিক্রি বা নামজারির সময় হালনাগাদ রসিদ কাজে লাগে।',
    closingEn: 'After paying, print or photograph the receipt and keep it. Paying every year on time avoids arrears and penalties, and an up-to-date receipt helps when selling land or completing mutation.',
  },
  {
    slug: 'mouza-map-deed',
    introBn: 'মৌজা ম্যাপ ও দলিলের প্রস্তুতিতে জমির মৌজা, দাগ ও খতিয়ান নম্বর জানা থাকলে খোঁজা সহজ হয়। অনলাইনে ম্যাপ ও খতিয়ানের কপি পাওয়া গেলেও সার্টিফাইড দলিলের কপি সাব-রেজিস্ট্রি অফিস থেকে নিতে হয় — কোনটি কোথায় পাওয়া যাবে আগে জেনে নিন।',
    introEn: 'Knowing the mouza, dag and khatian numbers makes searching for maps and deeds much easier. Maps and khatian copies are available online, but a certified deed copy must come from the sub-registry office — know which document comes from where before you start.',
    pointsBn: [
      'সাধারণ ভুল: দাগ নম্বর না জেনে শুধু মালিকের নামে খোঁজা।',
      'পুরনো দলিলের সাল ও নম্বর ছাড়া সার্টিফাইড কপি চাওয়া।',
      'ম্যাপে জমির অবস্থান না মিলিয়েই সীমানা নিয়ে সিদ্ধান্ত নেওয়া।',
    ],
    pointsEn: [
      'Common mistake: searching only by owner name without the dag number.',
      'Requesting a certified copy without the old deed’s year and number.',
      'Deciding a boundary dispute without matching the plot on the map first.',
    ],
    closingBn: 'কাগজপত্র হাতে পেলে দাগ, পরিমাণ ও মালিকের নাম খতিয়ানের সঙ্গে মিলিয়ে দেখুন। জমি কেনার আগে দলিলের ধারাবাহিকতা যাচাই করা সবচেয়ে গুরুত্বপূর্ণ — সন্দেহ থাকলে অভিজ্ঞ আইনজীবীর পরামর্শ নিন।',
    closingEn: 'When the documents arrive, match the dag, amount and owner name against the khatian. Before buying land, verifying the chain of deeds is the most important step — if in doubt, consult an experienced lawyer.',
  },
  {
    slug: 'police-clearance',
    introBn: 'পুলিশ ক্লিয়ারেন্সের প্রস্তুতিতে পাসপোর্ট ও জাতীয় পরিচয়পত্রের তথ্য হুবহু মিলিয়ে নিন, কারণ সনদে সেই তথ্যই ছাপা হয়। কোন দেশের জন্য সনদ লাগবে তা আগে জানুন — দেশভেদে সনদের ধরন বা অতিরিক্ত যাচাই লাগতে পারে। বর্তমান ও স্থায়ী ঠিকানা সঠিকভাবে দিন।',
    introEn: 'Match your passport and National ID details exactly, because the certificate prints that information. Know which country the certificate is for — requirements can differ by destination. Give your present and permanent addresses accurately.',
    pointsBn: [
      'সাধারণ ভুল: পাসপোর্টের নামের বানানের সঙ্গে আবেদনের বানান না মেলা।',
      'ঠিকানা যাচাইয়ে পুলিশ এলে প্রয়োজনীয় কাগজ দেখাতে না পারা।',
      'ভিসার আবেদনের শেষ মুহূর্তে ক্লিয়ারেন্সের জন্য আবেদন করা।',
    ],
    pointsEn: [
      'Common mistake: spelling the name differently from the passport.',
      'Being unable to show documents when police come for address verification.',
      'Applying for clearance at the last moment before a visa deadline.',
    ],
    closingBn: 'সনদ পেলে নাম, পাসপোর্ট নম্বর ও মেয়াদ যাচাই করুন এবং ছবি সংরক্ষণ করুন। অনেক দেশে সনদের নির্দিষ্ট মেয়াদ থাকে, তাই ভিসা আবেদনের সময়ের সঙ্গে মিলিয়ে আবেদন করলেই বারবার নেওয়ার ঝামেলা এড়ানো যায়।',
    closingEn: 'When the certificate arrives, verify the name, passport number and validity, and keep a copy. Many countries accept it only within a set period, so timing the application with your visa submission avoids repeating the process.',
  },
  {
    slug: 'trade-licence',
    introBn: 'ট্রেড লাইসেন্সের প্রস্তুতিতে ব্যবসার ধরন, ঠিকানা ও মালিকের তথ্য ঠিক করে নিন। লাইসেন্স দেয় স্থানীয় সরকার প্রতিষ্ঠান — সিটি কর্পোরেশন, পৌরসভা বা ইউনিয়ন পরিষদ — তাই নিজের এলাকার প্রতিষ্ঠান কোনটি তা আগে জানুন। ব্যবসার জায়গার ভাড়ার চুক্তি বা মালিকানার কাগজ লাগতে পারে।',
    introEn: 'Decide the business type, address and owner details before applying. The licence is issued by the local government body — City Corporation, Pourashava or Union Parishad — so first confirm which one covers your area. A rent agreement or ownership paper for the premises may be required.',
    pointsBn: [
      'সাধারণ ভুল: ভুল এলাকার প্রতিষ্ঠানে আবেদন করা।',
      'ব্যবসার ধরন অস্পষ্ট লেখা, ফলে ফি ও ক্যাটাগরি নিয়ে জটিলতা।',
      'নবায়নের সময় পার হয়ে গেলে জরিমানাসহ দিতে হয় — তারিখ মনে না রাখা।',
    ],
    pointsEn: [
      'Common mistake: applying to the wrong local authority for your area.',
      'Describing the business type vaguely, causing fee and category complications.',
      'Forgetting the renewal date and paying with a late penalty.',
    ],
    closingBn: 'লাইসেন্স পেলে ব্যবসার জায়গায় দৃশ্যমান স্থানে রাখুন এবং নবায়নের তারিখ ক্যালেন্ডারে লিখে রাখুন। ব্যাংক অ্যাকাউন্ট, ঋণ বা সরকারি কাজে ট্রেড লাইসেন্স প্রায়ই লাগে, তাই হালনাগাদ রাখা ব্যবসার জন্য জরুরি।',
    closingEn: 'Display the licence visibly at your business premises and note the renewal date in a calendar. Bank accounts, loans and government work often require it, so keeping it current is essential for the business.',
  },
  {
    slug: 'train-ticket',
    introBn: 'ট্রেনের টিকিটের প্রস্তুতিতে যাত্রার তারিখ, স্টেশন ও যাত্রীর নাম-পরিচয় ঠিক করে রাখুন। জনপ্রিয় রুটে টিকিট দ্রুত শেষ হয়ে যায়, তাই বিক্রি শুরুর সময়েই চেষ্টা করা ভালো। অ্যাকাউন্টে লগইন ও পেমেন্টের মাধ্যম আগে থেকে প্রস্তুত রাখলে শেষ মুহূর্তে ঝামেলা হয় না।',
    introEn: 'Keep the travel date, stations and passenger name and ID ready before booking. Tickets on popular routes sell out fast, so try as soon as sales open. Having your account logged in and payment method ready avoids last-minute trouble.',
    pointsBn: [
      'সাধারণ ভুল: যাত্রীর নামের বানান পরিচয়পত্রের সঙ্গে না মেলা।',
      'ভুল তারিখ বা উল্টো রুটের টিকিট কেটে ফেলা।',
      'টিকিটের ছবি বা পিডিএফ সংরক্ষণ না করে শুধু বার্তার উপর নির্ভর করা।',
    ],
    pointsEn: [
      'Common mistake: spelling the passenger name differently from the ID card.',
      'Booking the wrong date or the reverse route.',
      'Relying only on a message instead of saving the ticket image or PDF.',
    ],
    closingBn: 'টিকিট কাটার পর যাত্রার দিন পরিচয়পত্র সঙ্গে রাখুন এবং স্টেশনে আগেভাগে পৌঁছান। যাত্রা বাতিল বা তারিখ বদলের প্রয়োজন হলে রেলওয়ের নিয়ম অনুযায়ী আগেই ব্যবস্থা নিন — শেষ মুহূর্তে ফেরত পাওয়া কঠিন।',
    closingEn: 'After booking, carry your ID on the travel day and reach the station early. If plans change, arrange cancellation or date change under railway rules in advance — refunds are hard at the last moment.',
  },
  {
    slug: 'driving-licence-guide',
    introBn: 'ড্রাইভিং লাইসেন্সের প্রস্তুতিতে প্রথমে লার্নার, তারপর পরীক্ষা, তারপর স্মার্ট কার্ড — এই ধাপগুলো বুঝে নিন। জাতীয় পরিচয়পত্রের তথ্য ও ছবি প্রস্তুত রাখুন এবং কোন শ্রেণির যানবাহনের লাইসেন্স লাগবে তা ঠিক করুন, কারণ শ্রেণি অনুযায়ী পরীক্ষা ও ফি বদলায়।',
    introEn: 'Understand the stages first — learner licence, then the test, then the smart card. Keep your National ID details and photo ready, and decide which vehicle class you need, because the test and fee differ by class.',
    pointsBn: [
      'সাধারণ ভুল: লার্নারের মেয়াদ শেষ হওয়ার পর পরীক্ষার তারিখ নেওয়া।',
      'লিখিত পরীক্ষার প্রস্তুতি ছাড়াই হাজির হওয়া — ট্রাফিক চিহ্ন জানা জরুরি।',
      'আবেদনের তথ্যে মোবাইল নম্বর ভুল দেওয়া, ফলে বার্তা পাওয়া যায় না।',
    ],
    pointsEn: [
      'Common mistake: booking the test after the learner licence has expired.',
      'Appearing without preparing for the written test — traffic signs matter.',
      'Giving a wrong mobile number, so official messages never arrive.',
    ],
    closingBn: 'পরীক্ষায় পাসের পর স্মার্ট কার্ড সংগ্রহের নির্দেশনা অনুসরণ করুন এবং কার্ডের তথ্য যাচাই করুন। লাইসেন্সের মেয়াদ শেষের তারিখ মনে রাখুন — নবায়ন দেরি হলে জরিমানা ও পুনরায় পরীক্ষার ঝামেলা হতে পারে। নিরাপদ চালনাই লাইসেন্সের আসল উদ্দেশ্য।',
    closingEn: 'After passing, follow the instructions to collect the smart card and verify its details. Remember the expiry date — late renewal can mean penalties and retesting. Safe driving is the real purpose of the licence.',
  },
  {
    slug: 'mygov-guide',
    introBn: 'myGov অ্যাকাউন্টের প্রস্তুতিতে নিজের মোবাইল নম্বর ও জাতীয় পরিচয়পত্রের তথ্য ব্যবহার করুন, যাতে সব সরকারি সেবার আবেদন এক জায়গা থেকে অনুসরণ করা যায়। একটি অ্যাকাউন্টেই আবেদন, স্ট্যাটাস ও নথি সংরক্ষণের সুবিধা থাকে বলে তথ্য সঠিক দেওয়া জরুরি।',
    introEn: 'Use your own mobile number and National ID details for the myGov account, so every government application can be tracked from one place. Because applications, status and stored documents live in this single account, accurate information matters.',
    pointsBn: [
      'সাধারণ ভুল: অন্যের নম্বরে অ্যাকাউন্ট খোলা — পরে লগইন ও বার্তা নিয়ে সমস্যা হয়।',
      'পাসওয়ার্ড অন্যের সঙ্গে ভাগ করা; এটি ব্যক্তিগত অ্যাকাউন্ট।',
      'আবেদনের পর স্ট্যাটাস না দেখে অফিসে অফিসে ঘোরা।',
    ],
    pointsEn: [
      'Common mistake: opening the account on someone else’s number — login and messages become a problem.',
      'Sharing the password; this is a personal account.',
      'Visiting offices instead of checking the application status online.',
    ],
    closingBn: 'অ্যাকাউন্ট তৈরি হলে প্রোফাইলের তথ্য যাচাই করে রাখুন এবং গুরুত্বপূর্ণ নথির ছবি সংরক্ষণ করুন। নতুন সেবার আবেদনের সময় আগের তথ্য ব্যবহার করা গেলে সময় বাঁচে, আর প্রতিটি আবেদনের স্ট্যাটাস এক জায়গায় দেখা যায়।',
    closingEn: 'Once the account exists, verify your profile information and store copies of important documents. Reusing saved details saves time on new applications, and every application status is visible in one place.',
  },
  {
    slug: 'germany-student-visa',
    introBn: 'জার্মানিতে পড়াশোনার প্রস্তুতি দীর্ঘমেয়াদি — বিশ্ববিদ্যালয়ের অফার, ব্লকড অ্যাকাউন্ট, ভাষা বা ইংরেজি দক্ষতার প্রমাণ এবং কাগজপত্রের সত্যায়ন, সবকিছু ধাপে ধাপে গোছাতে হয়। সেমিস্টার শুরুর তারিখ ধরে পেছন দিকে হিসাব করে সময়সূচি বানান, যাতে কোনো ধাপে দেরি না হয়।',
    introEn: 'Preparing to study in Germany is a long process — university offer, blocked account, language or English proficiency proof and document attestation must be arranged step by step. Build a schedule backwards from the semester start date so no stage runs late.',
    pointsBn: [
      'সাধারণ ভুল: অফার পাওয়ার পর ব্লকড অ্যাকাউন্টের প্রস্তুতি শুরু করা — সময় লাগে।',
      'কাগজপত্রের অনুবাদ ও সত্যায়ন শেষ মুহূর্তে করা।',
      'ভিসা সাক্ষাৎকারে নিজের পড়াশোনার পরিকল্পনা স্পষ্ট করে বলতে না পারা।',
    ],
    pointsEn: [
      'Common mistake: starting the blocked account only after the offer arrives — it takes time.',
      'Leaving document translation and attestation to the last moment.',
      'Being unable to explain your study plan clearly at the visa interview.',
    ],
    closingBn: 'ভিসা পেলে যাত্রার আগে বিশ্ববিদ্যালয়ের ভর্তি নিশ্চিতকরণ, থাকার ব্যবস্থা ও স্বাস্থ্য বীমার কাগজ গুছিয়ে নিন। সব মূল কাগজের ছবি আলাদা জায়গায় সংরক্ষণ করুন — বিদেশে প্রতিটি ধাপে এগুলো লাগবে।',
    closingEn: 'After the visa, arrange university enrolment confirmation, accommodation and health insurance papers before travelling. Store copies of all originals separately — you will need them at every step abroad.',
  },
  {
    slug: 'flight-ticket',
    introBn: 'বিমান টিকিটের প্রস্তুতিতে পাসপোর্টের নামের বানান হুবহু ব্যবহার করুন — টিকিটের নাম পাসপোর্টের সঙ্গে না মিললে বিমানবন্দরে সমস্যা হয়। যাত্রার তারিখ, গন্তব্য ও ব্যাগেজের সীমা আগে জেনে নিন, আর ফেরত বা তারিখ বদলের শর্ত কেনার আগেই পড়ুন।',
    introEn: 'Use the exact name spelling from your passport — a mismatch between ticket and passport causes problems at the airport. Know your travel date, destination and baggage allowance in advance, and read the refund and date-change conditions before buying.',
    pointsBn: [
      'সাধারণ ভুল: নামের বানান অনুমান করে টিকিট কাটা।',
      'সংযোগ ফ্লাইটের মাঝে খুব কম সময় রাখা — একটি দেরি হলেই পরেরটি মিস হয়।',
      'ওয়েব চেক-ইন না করে বিমানবন্দরে দেরি করে পৌঁছানো।',
    ],
    pointsEn: [
      'Common mistake: guessing the name spelling when booking.',
      'Leaving too little time between connecting flights — one delay misses the next.',
      'Skipping web check-in and arriving late at the airport.',
    ],
    closingBn: 'টিকিট কেনার পর ইমেইলে পাওয়া নিশ্চিতকরণ সংরক্ষণ করুন এবং যাত্রার আগে ফ্লাইটের সময় আবার যাচাই করুন। পাসপোর্টের মেয়াদ ও গন্তব্য দেশের ভিসা শর্ত আগেই দেখে নিলে যাত্রা নিশ্চিন্ত হয়।',
    closingEn: 'After buying, save the email confirmation and re-check the flight time before travelling. Verifying passport validity and the destination’s visa rules in advance makes the journey worry-free.',
  },
  {
    slug: 'online-shopping',
    introBn: 'অনলাইন কেনাকাটার প্রস্তুতিতে বিক্রেতার পরিচয়, পণ্যের বিবরণ ও ফেরতের নিয়ম আগে পড়ুন। অগ্রিম টাকা পাঠানোর আগে বিক্রেতা বিশ্বস্ত কিনা যাচাই করুন — পরিচিত প্ল্যাটফর্ম ও ক্যাশ অন ডেলিভারি তুলনামূলক নিরাপদ। দামের সঙ্গে ডেলিভারি চার্জ যোগ করে মোট খরচ হিসাব করুন।',
    introEn: 'Before buying online, read the seller’s identity, product description and return rules. Verify the seller before sending advance payment — known platforms and cash on delivery are comparatively safer. Add the delivery charge to the price to know the true total.',
    pointsBn: [
      'সাধারণ ভুল: অস্বাভাবিক কম দাম দেখে যাচাই ছাড়াই অগ্রিম টাকা পাঠানো।',
      'পণ্যের আকার, পরিমাণ বা মডেল না পড়ে অর্ডার করা।',
      'ডেলিভারির সময় পণ্য যাচাই না করে টাকা দিয়ে দেওয়া।',
    ],
    pointsEn: [
      'Common mistake: sending advance payment for an unusually cheap offer without checking.',
      'Ordering without reading size, quantity or model details.',
      'Paying at delivery without inspecting the product first.',
    ],
    closingBn: 'অর্ডারের পর নিশ্চিতকরণ বার্তা ও রসিদ সংরক্ষণ করুন। পণ্যে সমস্যা থাকলে সঙ্গে সঙ্গে বিক্রেতাকে জানান এবং প্রমাণ হিসেবে ছবি রাখুন। সতর্ক কেনাকাটাই অনলাইন প্রতারণা থেকে বাঁচার সবচেয়ে ভালো উপায়।',
    closingEn: 'Save the order confirmation and receipt. If the product has a problem, inform the seller immediately and keep photos as proof. Careful shopping is the best protection against online fraud.',
  },
  {
    slug: 'utility-bills',
    introBn: 'বিদ্যুৎ, গ্যাস ও পানির বিল দেওয়ার প্রস্তুতিতে গ্রাহক নম্বর ও বিলের মাস মিলিয়ে নিন — ভুল নম্বরে টাকা গেলে ফেরত পাওয়া কঠিন। কোন এলাকায় কোন সংস্থা (যেমন DESCO, DPDC, NESCO, তিতাস বা ঢাকা ওয়াসা) সেবা দেয় তা জানলে সঠিক পোর্টালে যাওয়া সহজ হয়।',
    introEn: 'Match the customer number and billing month before paying electricity, gas or water bills — money sent to a wrong number is hard to recover. Knowing which provider serves your area (such as DESCO, DPDC, NESCO, Titas or Dhaka WASA) makes finding the right portal easy.',
    pointsBn: [
      'সাধারণ ভুল: আগের মাসের বিল আবার দিয়ে দেওয়া — মাস মিলিয়ে নিন।',
      'প্রিপেইড মিটারে ভুল মিটার নম্বরে রিচার্জ করা।',
      'পেমেন্টের রসিদ বা লেনদেন নম্বর সংরক্ষণ না করা।',
    ],
    pointsEn: [
      'Common mistake: paying last month’s bill again — check the month.',
      'Recharging a prepaid meter with the wrong meter number.',
      'Not saving the payment receipt or transaction number.',
    ],
    closingBn: 'বিল পরিশোধের পর রসিদ সংরক্ষণ করুন এবং পরের মাসের বিলে আগের পরিশোধ প্রতিফলিত হয়েছে কিনা দেখুন। নির্ধারিত তারিখের আগে দিলে জরিমানা ও সংযোগ বিচ্ছিন্নের ঝামেলা এড়ানো যায়।',
    closingEn: 'Save the receipt after paying and check that the next bill reflects the payment. Paying before the due date avoids penalties and disconnection trouble.',
  },
  {
    slug: 'doctor-hospital',
    introBn: 'চিকিৎসা সেবা নেওয়ার প্রস্তুতিতে জরুরি নম্বরগুলো আগে জেনে রাখুন — জরুরি অবস্থায় ৯৯৯, স্বাস্থ্য পরামর্শে ১৬২৬৩। হাসপাতালে যাওয়ার সময় আগের প্রেসক্রিপশন, পরীক্ষার রিপোর্ট ও চলমান ওষুধের তালিকা সঙ্গে নিন, এতে চিকিৎসকের সিদ্ধান্ত নেওয়া সহজ হয়।',
    introEn: 'Know the emergency numbers before you need them — 999 in an emergency, 16263 for health advice. When visiting a hospital, take previous prescriptions, test reports and a list of current medicines; it makes the doctor’s decisions easier.',
    pointsBn: [
      'সাধারণ ভুল: জরুরি অবস্থায় হাসপাতাল খুঁজতে সময় নষ্ট করা — আগে ৯৯৯-এ কল করুন।',
      'ওষুধের নাম না জানিয়ে নতুন চিকিৎসা শুরু করা।',
      'পরীক্ষার রিপোর্ট বাড়িতে ফেলে যাওয়া।',
    ],
    pointsEn: [
      'Common mistake: wasting time searching for a hospital in an emergency — call 999 first.',
      'Starting new treatment without mentioning current medicines.',
      'Leaving test reports at home.',
    ],
    closingBn: 'চিকিৎসকের পরামর্শ ও প্রেসক্রিপশন যত্নে সংরক্ষণ করুন এবং ওষুধের নিয়ম ঠিকমতো মেনে চলুন। অবস্থার অবনতি হলে দেরি না করে আবার চিকিৎসা নিন — স্বাস্থ্যের ক্ষেত্রে সময়মতো সিদ্ধান্তই সবচেয়ে গুরুত্বপূর্ণ।',
    closingEn: 'Keep the doctor’s advice and prescription safely and follow the medicine schedule properly. If the condition worsens, seek care again without delay — timely decisions matter most in health.',
  },
  {
    slug: 'bhata-allowance',
    introBn: 'ভাতার প্রস্তুতিতে আগে জানুন কোন ভাতার জন্য আপনি যোগ্য — বয়স্ক, বিধবা নাকি প্রতিবন্ধী ভাতা — এবং যোগ্যতার শর্তগুলো কী। জাতীয় পরিচয়পত্র ও মোবাইল ব্যাংকিং হিসাব নিজের নামে থাকলে আবেদন ও টাকা পাওয়া দুটোই সহজ হয়।',
    introEn: 'First learn which allowance you are eligible for — old-age, widow or disability — and what the conditions are. Having a National ID and a mobile banking account in your own name makes both applying and receiving payment easier.',
    pointsBn: [
      'সাধারণ ভুল: অন্যের মোবাইল নম্বরে আবেদন করা — টাকা ও বার্তা অন্যের কাছে যায়।',
      'যোগ্যতা যাচাই না করেই আবেদন করে প্রত্যাখ্যাত হওয়া।',
      'কেউ টাকা চাইলে দিয়ে দেওয়া — সরকারি ভাতায় আবেদনে টাকা লাগে না।',
    ],
    pointsEn: [
      'Common mistake: applying with someone else’s mobile number — money and messages go to them.',
      'Applying without checking eligibility and being rejected.',
      'Paying anyone who asks for money — applying for a government allowance is free.',
    ],
    closingBn: 'আবেদনের পর তালিকায় নাম এসেছে কিনা স্থানীয় সমাজসেবা অফিসে খোঁজ নিন। ভাতা পাওয়া শুরু হলে হিসাবের তথ্য গোপন রাখুন এবং কোনো সমস্যা হলে সরাসরি অফিসে যোগাযোগ করুন, মধ্যস্থতাকারীর কাছে নয়।',
    closingEn: 'After applying, check with the local social services office whether your name is listed. Once payments start, keep account details private and contact the office directly about problems, not intermediaries.',
  },
  {
    slug: 'visa-check',
    introBn: 'বিদেশে চাকরির ভিসা যাচাইয়ের প্রস্তুতিতে পাসপোর্ট নম্বর ও নিয়োগকর্তার তথ্য হাতে রাখুন। BMET ছাড়পত্রের অবস্থা ও ভিসার সত্যতা যাচাই না করে কোনো এজেন্টকে টাকা দেবেন না — যাচাই করাই প্রতারণা থেকে বাঁচার প্রথম ধাপ।',
    introEn: 'Keep your passport number and employer details ready when checking a work visa. Never pay an agent before verifying BMET clearance status and the visa’s authenticity — verification is the first step to avoiding fraud.',
    pointsBn: [
      'সাধারণ ভুল: শুধু এজেন্টের কথায় বিশ্বাস করে অগ্রিম টাকা দেওয়া।',
      'ভিসার কপিতে নাম ও পাসপোর্ট নম্বর মিলিয়ে না দেখা।',
      'চুক্তিপত্র না পড়ে সই করা — বেতন ও কাজের ধরন লেখা থাকতে হবে।',
    ],
    pointsEn: [
      'Common mistake: paying in advance on an agent’s word alone.',
      'Not matching the name and passport number on the visa copy.',
      'Signing a contract without reading it — salary and job type must be written.',
    ],
    closingBn: 'যাচাইয়ে সব ঠিক থাকলে BMET ছাড়পত্র ও প্রয়োজনীয় প্রশিক্ষণ সম্পন্ন করে যাত্রার প্রস্তুতি নিন। সব কাগজের ছবি পরিবারের কাছে রেখে যান, যাতে জরুরি প্রয়োজনে তারা সাহায্য করতে পারে।',
    closingEn: 'If verification is clean, complete BMET clearance and required training before travelling. Leave copies of all documents with your family so they can help in an emergency.',
  },
];

// ---------------------------------------------------------------------------
// Life pages + games/services hubs: use cases + tips + cautions
// ---------------------------------------------------------------------------

export const LIFE_EXTRA_GUIDES: readonly ExtraGuide[] = [
  {
    slug: 'life',
    introBn: 'দৈনন্দিন জীবনের ছোট ছোট কাজ — বাজেট, হিসাব, একক রূপান্তর, দিনের পরিকল্পনা, স্বাস্থ্য তথ্য, সরকারি সেবা ও ভ্রমণ — এক জায়গায় গোছানো থাকলে সময় বাঁচে। পড়াশোনার পাশাপাশি শিক্ষার্থী, অভিভাবক ও চাকরিজীবী সবারই এসব কাজ নিয়মিত লাগে, তাই প্রয়োজন অনুযায়ী বিভাগ বেছে শুরু করুন।',
    introEn: 'Everyday tasks — budget, calculations, unit conversion, daily planning, health information, government services and travel — save time when they are organised in one place. Students, parents and working people all need these regularly alongside study, so pick the section you need and start.',
    pointsBn: [
      'বাজেট ও পরিকল্পনা নিয়মিত ব্যবহার করলে মাসের খরচ ও দিনের কাজ দুটোই নিয়ন্ত্রণে থাকে।',
      'সরকারি সেবার ক্ষেত্রে এখানে প্রস্তুতি নিন, আসল আবেদন অফিসিয়াল পোর্টালেই করুন।',
      'স্বাস্থ্য তথ্য সাধারণ নির্দেশনার জন্য; অসুস্থতায় চিকিৎসকের পরামর্শই চূড়ান্ত।',
    ],
    pointsEn: [
      'Using the budget and planner regularly keeps both monthly spending and daily tasks under control.',
      'For government services, prepare here and make the real application on the official portal.',
      'Health information is general guidance; a doctor’s advice is final when you are ill.',
    ],
    closingBn: 'প্রতিটি বিভাগে ধাপে ধাপে নির্দেশনা দেওয়া আছে, তাই প্রথমবার ব্যবহারেও অসুবিধা হয় না। যে কাজটি সবচেয়ে বেশি লাগে সেটি দিয়ে শুরু করুন, তারপর ধীরে ধীরে বাকিগুলোও অভ্যাসে পরিণত হবে — ছোট ছোট সাশ্রয়ই বড় স্বস্তি আনে।',
    closingEn: 'Every section includes step-by-step guidance, so first-time use is easy. Start with the task you need most, then let the others become habits too — small savings of time bring real relief.',
  },
  {
    slug: 'life/budget',
    introBn: 'মাসিক বাজেটের মূল উদ্দেশ্য হলো আয়ের মধ্যে খরচ রাখা এবং সঞ্চয়ের জন্য নির্দিষ্ট অংশ আলাদা করা। বাসা ভাড়া, খাবার, যাতায়াত, পড়াশোনা ও স্বাস্থ্য — খাত অনুযায়ী খরচ লিখলে বোঝা যায় টাকা কোথায় যাচ্ছে এবং কোথায় কমানো সম্ভব। শিক্ষার্থীদের হাতখরচ ব্যবস্থাপনায়ও এটি সমান কার্যকর।',
    introEn: 'The purpose of a monthly budget is keeping spending within income and setting aside a fixed part for savings. Recording expenses by category — rent, food, transport, education and health — shows where money goes and where it can be reduced. It works equally well for managing a student’s allowance.',
    pointsBn: [
      'মাসের শুরুতেই সঞ্চয়ের লক্ষ্য ঠিক করুন; মাস শেষে বাঁচলে সঞ্চয় — এই অভ্যাসে সঞ্চয় হয় না।',
      'ছোট ছোট দৈনন্দিন খরচ লিখুন, এগুলোই মাস শেষে বড় অঙ্ক হয়।',
      'প্রতি মাস শেষে আগের মাসের সঙ্গে তুলনা করুন, কোন খাতে খরচ বাড়ল দেখুন।',
    ],
    pointsEn: [
      'Set the savings goal at the start of the month; saving whatever remains rarely works.',
      'Record small daily expenses — they add up to a large sum by month end.',
      'Compare each month with the previous one to see which category grew.',
    ],
    closingBn: 'বাজেট মানে কৃপণতা নয়, বরং সচেতন খরচ। তিন মাস নিয়মিত হিসাব রাখলেই নিজের খরচের ধরন পরিষ্কার হয়ে যায়, আর তখন বড় কেনাকাটা বা জরুরি খরচের জন্য পরিকল্পনা করা সহজ হয়।',
    closingEn: 'Budgeting is not miserliness, it is conscious spending. Three months of regular records make your spending pattern clear, and then planning for big purchases or emergencies becomes easy.',
  },
  {
    slug: 'life/calculators',
    introBn: 'দৈনন্দিন হিসাবের মধ্যে ঋণের কিস্তি, সুদ, শতকরা, বয়স ও BMI সবচেয়ে বেশি লাগে। ঋণ নেওয়ার আগে মাসিক কিস্তি ও মোট সুদ জানলে সিদ্ধান্ত সহজ হয়, আবার ছাড়ের হিসাব বা বয়স বের করতেও প্রতিটি ক্যালকুলেটরের সূত্র দেখানো আছে যাতে ফল যাচাই করা যায়।',
    introEn: 'Loan instalments, interest, percentages, age and BMI are the calculations people need most. Knowing the monthly instalment and total interest before borrowing makes the decision easier, and every calculator shows its formula so results can be checked.',
    pointsBn: [
      'ঋণের ক্ষেত্রে শুধু কিস্তি নয়, মোট পরিশোধের অঙ্কটাই আসল খরচ বোঝায়।',
      'শতকরার হিসাবে ছাড় ও বৃদ্ধির ভিত্তি কোন সংখ্যা, তা খেয়াল করুন।',
      'BMI একটি মোটামুটি ধারণা মাত্র, রোগ নির্ণয় নয় — সিদ্ধান্তে চিকিৎসকের পরামর্শ নিন।',
    ],
    pointsEn: [
      'For loans, the total repayment — not just the instalment — shows the real cost.',
      'In percentage calculations, notice which number is the base for discount or increase.',
      'BMI is only a rough guide, not a diagnosis — consult a doctor for decisions.',
    ],
    closingBn: 'হিসাবের ফল দেখার পর সূত্রটি একবার পড়ে নিলে গণিতের ধারণাও পরিষ্কার হয়। বড় আর্থিক সিদ্ধান্তের আগে একই হিসাব দুইভাবে যাচাই করুন এবং শর্তগুলো লিখিতভাবে বুঝে নিন।',
    closingEn: 'Reading the formula after seeing a result also clarifies the underlying maths. Before a big financial decision, verify the same calculation two ways and understand the terms in writing.',
  },
  {
    slug: 'life/converters',
    introBn: 'একক ও মুদ্রা রূপান্তর পড়াশোনা, কেনাকাটা আর ভ্রমণে প্রতিদিন লাগে — কিলোগ্রাম থেকে পাউন্ড, সেলসিয়াস থেকে ফারেনহাইট, কিংবা বিদেশি মুদ্রা থেকে টাকা। সঠিক একক না জানলে রেসিপি, ওষুধের মাত্রা বা দামের হিসাবে বড় ভুল হতে পারে, তাই রূপান্তর যাচাই করা জরুরি।',
    introEn: 'Unit and currency conversion is needed daily in study, shopping and travel — kilograms to pounds, Celsius to Fahrenheit, or foreign currency to taka. Without the right unit, recipes, medicine doses or prices can go badly wrong, so verifying conversions matters.',
    pointsBn: [
      'রূপান্তরের আগে কোন একক থেকে কোন এককে যাচ্ছেন তা নিশ্চিত করুন।',
      'মুদ্রার হার প্রতিদিন বদলায়; বড় লেনদেনের আগে সেদিনের হার যাচাই করুন।',
      'ফলাফল অস্বাভাবিক মনে হলে উল্টো রূপান্তর করে মিলিয়ে দেখুন।',
    ],
    pointsEn: [
      'Confirm which unit you are converting from and to before calculating.',
      'Currency rates change daily; check the day’s rate before a large transaction.',
      'If a result looks unusual, convert it back to verify.',
    ],
    closingBn: 'বিজ্ঞান ও গণিতের প্রশ্নে একক রূপান্তর সরাসরি নম্বর আনে, আবার বিদেশে কেনাকাটায় দামের ধারণা পরিষ্কার রাখে। ঘন ঘন লাগে এমন রূপান্তরগুলো মনে রাখলে প্রতিবার হিসাব ছাড়াই আন্দাজ করা যায়।',
    closingEn: 'Unit conversion earns direct marks in science and maths questions, and keeps prices clear when shopping abroad. Memorising the conversions you use often lets you estimate without calculating every time.',
  },
  {
    slug: 'life/planner',
    introBn: 'দিনের পরিকল্পনা মানে কাজগুলো মাথা থেকে নামিয়ে তালিকায় আনা — পড়াশোনা, কাজ ও ব্যক্তিগত কাজ আলাদা করে সাজালে কোনটি আগে করতে হবে তা পরিষ্কার হয়। সকালে পাঁচ মিনিট পরিকল্পনা করলে সারাদিনের দৌড়ঝাঁপ কমে এবং গুরুত্বপূর্ণ কাজ বাদ পড়ে না।',
    introEn: 'Planning your day means moving tasks out of your head into a list — separating study, work and personal tasks makes priorities clear. Five minutes of planning in the morning reduces the day’s rush and stops important work from being forgotten.',
    pointsBn: [
      'প্রতিদিনের সবচেয়ে গুরুত্বপূর্ণ তিনটি কাজ আগে ঠিক করুন, বাকিগুলো পরে।',
      'কাজের সঙ্গে নির্দিষ্ট সময় বেঁধে দিলে সম্পন্ন হওয়ার সম্ভাবনা বাড়ে।',
      'সম্পন্ন কাজ চিহ্নিত করুন — অগ্রগতি দেখলে মনোযোগ ধরে থাকে।',
    ],
    pointsEn: [
      'Choose the day’s three most important tasks first, the rest afterwards.',
      'Attaching a specific time to a task makes completion more likely.',
      'Mark finished tasks — visible progress keeps motivation up.',
    ],
    closingBn: 'পরীক্ষার প্রস্তুতি, অ্যাসাইনমেন্ট আর পারিবারিক কাজ একসঙ্গে সামলাতে পরিকল্পনাই সবচেয়ে বড় সহায়। সপ্তাহ শেষে তালিকা দেখে বুঝুন কোন কাজ বারবার পিছিয়ে যাচ্ছে, তারপর সেটিকে ছোট ধাপে ভাগ করুন।',
    closingEn: 'Planning is the biggest help when balancing exam preparation, assignments and family work. At week’s end, see which task keeps slipping and break it into smaller steps.',
  },
  {
    slug: 'life/pdf-tools',
    introBn: 'পিডিএফ নিয়ে সবচেয়ে সাধারণ দুটি কাজ হলো লেখা থেকে পিডিএফ বানানো এবং একাধিক পিডিএফ একত্র করা — আবেদনপত্র, অ্যাসাইনমেন্ট, সিভি বা নোট জমা দেওয়ার সময় এগুলো লাগে। বাংলা লেখার ক্ষেত্রে যুক্তাক্ষর ঠিকমতো আসছে কিনা তৈরি ফাইলে যাচাই করে নিন।',
    introEn: 'The two most common PDF tasks are making a PDF from text and merging several PDFs into one — needed for applications, assignments, CVs and notes. For Bangla text, check the finished file to confirm conjunct letters render correctly.',
    pointsBn: [
      'একত্র করার আগে ফাইলগুলোর ক্রম ঠিক করুন; ভুল ক্রমে পৃষ্ঠা সাজালে পড়তে অসুবিধা হয়।',
      'ফাইলের নাম অর্থবহ রাখুন, যাতে পরে খুঁজে পাওয়া সহজ হয়।',
      'জমা দেওয়ার আগে তৈরি পিডিএফটি খুলে প্রতিটি পৃষ্ঠা একবার দেখে নিন।',
    ],
    pointsEn: [
      'Arrange files in the right order before merging; wrong page order makes reading hard.',
      'Give files meaningful names so they are easy to find later.',
      'Open the finished PDF and glance at every page before submitting.',
    ],
    closingBn: 'ভর্তি, চাকরির আবেদন ও পড়াশোনার নোট — সব জায়গায় পিডিএফই প্রচলিত ফরম্যাট। মূল ফাইলগুলো আলাদা করে সংরক্ষণ রাখুন, যাতে প্রয়োজনে আবার তৈরি করা যায়, আর গুরুত্বপূর্ণ নথির অতিরিক্ত কপি নিরাপদ জায়গায় রাখুন।',
    closingEn: 'PDF is the standard format for admissions, job applications and study notes. Keep the original files separately so you can rebuild if needed, and store an extra copy of important documents somewhere safe.',
  },
  {
    slug: 'life/health',
    introBn: 'সুস্থ জীবনযাপনের ভিত্তি হলো সুষম খাদ্য, নিয়মিত শারীরিক সক্রিয়তা, পর্যাপ্ত ঘুম ও হাতের স্বাস্থ্যবিধি। বিশ্ব স্বাস্থ্য সংস্থার নির্দেশনা অনুযায়ী প্রাপ্তবয়স্কদের সপ্তাহে নির্দিষ্ট পরিমাণ ব্যায়াম ও প্রতিদিন পর্যাপ্ত ঘুম দরকার। ছোট অভ্যাসের ধারাবাহিকতাই দীর্ঘমেয়াদে স্বাস্থ্য রক্ষা করে।',
    introEn: 'Healthy living rests on a balanced diet, regular physical activity, enough sleep and hand hygiene. World Health Organization guidance recommends a set amount of weekly exercise and sufficient daily sleep for adults. Consistent small habits protect health in the long term.',
    pointsBn: [
      'খাবারে ফল-সবজি বাড়ান, অতিরিক্ত চিনি, লবণ ও চর্বি কমান।',
      'খাওয়ার আগে ও বাইরে থেকে ফিরে সাবানে হাত ধোয়ার অভ্যাস করুন।',
      'জরুরি অবস্থায় ৯৯৯ এবং স্বাস্থ্য পরামর্শে ১৬২৬৩ নম্বর মনে রাখুন।',
    ],
    pointsEn: [
      'Eat more fruit and vegetables, and cut excess sugar, salt and fat.',
      'Make handwashing with soap a habit before eating and after coming home.',
      'Remember 999 for emergencies and 16263 for health advice.',
    ],
    closingBn: 'এই তথ্য সাধারণ নির্দেশনার জন্য, চিকিৎসার বিকল্প নয়। দীর্ঘদিনের অসুস্থতা, ওষুধ বা বিশেষ অবস্থায় অবশ্যই চিকিৎসকের পরামর্শ নিন। প্রতিদিনের হাঁটা, ঘুম ও খাবারের নিয়ম ধরে রাখলেই শরীর ও মন দুটোই ভালো থাকে।',
    closingEn: 'This information is general guidance, not a substitute for treatment. For long-term illness, medication or special conditions, always consult a doctor. Daily walking, sleep and regular meals keep both body and mind well.',
  },
  {
    slug: 'life/government',
    introBn: 'সরকারি সেবার মধ্যে জাতীয় পরিচয়পত্র, ই-পাসপোর্ট, জন্ম নিবন্ধন ও ড্রাইভিং লাইসেন্স সবচেয়ে বেশি প্রয়োজন হয়। প্রতিটি সেবার অফিসিয়াল পোর্টাল আলাদা, তাই সঠিক ঠিকানা জানা থাকলে ভুয়া সাইট ও দালালের প্রতারণা থেকে বাঁচা যায়। আবেদনের আগে কাগজপত্র গুছিয়ে নিন।',
    introEn: 'National ID, e-passport, birth registration and driving licence are the government services people need most. Each has its own official portal, so knowing the correct address protects you from fake sites and middleman fraud. Gather your documents before applying.',
    pointsBn: [
      'সরকারি সাইটের ঠিকানা সাধারণত .gov.bd দিয়ে শেষ হয় — যাচাই করে ঢুকুন।',
      'আবেদনে নিজের মোবাইল নম্বর ব্যবহার করুন, যাতে বার্তা নিজেই পান।',
      'কেউ অতিরিক্ত টাকা চাইলে অফিসিয়াল ফি যাচাই না করে দেবেন না।',
    ],
    pointsEn: [
      'Government site addresses usually end in .gov.bd — check before entering.',
      'Use your own mobile number in applications so messages reach you directly.',
      'If anyone asks for extra money, do not pay without verifying the official fee.',
    ],
    closingBn: 'Eduvelto এখানে প্রস্তুতি ও নির্দেশনা দেয়; আসল আবেদন, ফি ও বায়োমেট্রিক অফিসিয়াল পোর্টাল ও অফিসেই হয়। প্রতিটি সেবার বিস্তারিত ধাপ সেবা নির্দেশিকা বিভাগে দেওয়া আছে — আবেদনের আগে একবার পড়ে নিলে ভুল কমে।',
    closingEn: 'Eduvelto provides preparation and guidance here; the real application, fee and biometrics happen on the official portal and at offices. Detailed steps for each service are in the services directory — reading them before applying reduces mistakes.',
  },
  {
    slug: 'life/travel',
    introBn: 'ভ্রমণের পরিকল্পনায় যাতায়াত, থাকার জায়গা, বাজেট ও প্রয়োজনীয় কাগজপত্র — এই চারটি আগে ঠিক করলে যাত্রা নিশ্চিন্ত হয়। ট্রেন বা বিমানের টিকিট আগেভাগে কাটলে পছন্দের সময় পাওয়া যায়, আর জরুরি নম্বর ও ঠিকানা লিখে রাখলে অচেনা জায়গায়ও আত্মবিশ্বাস থাকে।',
    introEn: 'Planning transport, accommodation, budget and documents in advance makes a trip worry-free. Booking train or flight tickets early gets your preferred time, and writing down emergency numbers and addresses keeps you confident in unfamiliar places.',
    pointsBn: [
      'টিকিটের নাম পরিচয়পত্রের সঙ্গে মিলিয়ে কাটুন, যাত্রার দিন পরিচয়পত্র সঙ্গে রাখুন।',
      'মোট বাজেটের একটি অংশ জরুরি খরচের জন্য আলাদা রাখুন।',
      'পর্যটকদের সহায়তায় ট্যুরিস্ট পুলিশের হেল্পলাইন নম্বর সংরক্ষণ করুন।',
    ],
    pointsEn: [
      'Book tickets matching your ID name and carry the ID on the travel day.',
      'Keep part of the total budget aside for unexpected expenses.',
      'Save the Tourist Police helpline number for help while travelling.',
    ],
    closingBn: 'যাত্রার আগে আবহাওয়া ও যানবাহনের সময়সূচি আবার যাচাই করুন এবং গুরুত্বপূর্ণ কাগজের ছবি আলাদা জায়গায় রাখুন। পরিকল্পিত ভ্রমণ শুধু নিরাপদই নয়, খরচও কম হয় এবং সময়ের সদ্ব্যবহার হয়।',
    closingEn: 'Before travelling, re-check the weather and transport schedule and keep copies of important documents separately. A planned trip is not only safer, it costs less and uses time better.',
  },
  {
    slug: 'life/services',
    introBn: 'প্রতিদিনের প্রয়োজনীয় সেবাগুলো — সরকারি আবেদন, টিকিট, বিল, চিকিৎসা ও ভাতা — এক জায়গায় গোছানো থাকলে কোন কাজ কোথায় করতে হবে তা খুঁজতে সময় নষ্ট হয় না। প্রতিটি সেবার নির্দেশিকায় ধাপ, কাগজপত্র, ফি ও অফিসিয়াল লিংক দেওয়া আছে।',
    introEn: 'When everyday services — government applications, tickets, bills, healthcare and allowances — are organised in one place, no time is wasted wondering where each task is done. Every service guide lists steps, documents, fees and official links.',
    pointsBn: [
      'আবেদনের আগে নির্দেশিকাটি পুরো পড়ুন; অর্ধেক জেনে শুরু করলে ভুল হয়।',
      'আসল আবেদন ও টাকা সবসময় অফিসিয়াল পোর্টালেই দিন, অন্য কোথাও নয়।',
      'সেবার শর্ত বা ফি বদলাতে পারে — আবেদনের দিন অফিসিয়াল সাইটে যাচাই করুন।',
    ],
    pointsEn: [
      'Read the full guide before applying; starting half-informed causes mistakes.',
      'Always submit the real application and money only on the official portal.',
      'Terms or fees can change — verify on the official site on the day you apply.',
    ],
    closingBn: 'সঠিক প্রস্তুতি থাকলে বেশিরভাগ সেবাই নিজে নিজে করা যায়, দালালের প্রয়োজন পড়ে না। পরিবারের বয়স্ক সদস্যদের জন্যও এই নির্দেশিকাগুলো কাজে লাগবে — প্রয়োজনীয় সেবাটি বেছে ধাপে ধাপে এগিয়ে যান।',
    closingEn: 'With the right preparation, most services can be done yourself without middlemen. These guides also help elderly family members — choose the service you need and follow the steps.',
  },
];

export const HUB_EXTRA_GUIDES: readonly ExtraGuide[] = [
  {
    slug: 'games',
    introBn: 'Eduvelto গেমসে শব্দ, সংখ্যা, স্মৃতি, ভূগোল ও কৌশলের নানা খেলা আছে — প্রতিটির নিজস্ব নিয়ম ও স্কোর পদ্ধতি রয়েছে। কোন খেলা কোন দক্ষতা বাড়ায় তা বুঝে বেছে নিলে মজার পাশাপাশি অনুশীলনও হয়: ওয়ার্ডল ও শব্দের খেলায় শব্দভান্ডার, গণিতের লড়াইয়ে হিসাবের গতি, ম্যাপ পিনে ভূগোল।',
    introEn: 'Eduvelto Games includes word, number, memory, geography and strategy games — each with its own rules and scoring. Choosing by the skill you want to build turns fun into practice: Wordle and word games build vocabulary, Math Duel builds calculation speed, Map Pin builds geography.',
    pointsBn: [
      'প্রতিটি খেলার পৃষ্ঠায় নিয়ম, কৌশল, স্কোর পদ্ধতি ও সাধারণ ভুলের নির্দেশনা আছে।',
      'সেরা স্কোর সংরক্ষিত থাকে, তাই নিজের রেকর্ড ভাঙাই প্রতিদিনের লক্ষ্য হতে পারে।',
      'অল্প সময়ের বিরতিতে ছোট রাউন্ডের খেলা, অবসরে কৌশলের খেলা বেছে নিন।',
    ],
    pointsEn: [
      'Every game page explains the rules, strategy, scoring and common mistakes.',
      'Best scores are saved, so beating your own record can be a daily goal.',
      'Pick short-round games for quick breaks and strategy games for leisure time.',
    ],
    closingBn: 'খেলাধুলা মনোযোগ ও স্মৃতির অনুশীলন হিসেবেও কাজ করে, তবে পড়াশোনার সময়ের সঙ্গে ভারসাম্য রাখুন। বন্ধুদের চ্যালেঞ্জ করে স্কোর তুলনা করলে অনুশীলনে আগ্রহ বাড়ে, আর প্রতিদিন অল্প অল্প খেললেই দক্ষতার উন্নতি চোখে পড়ে।',
    closingEn: 'Games also train attention and memory, but keep balance with study time. Challenging friends and comparing scores raises motivation, and a little play each day makes skill improvement visible.',
  },
  {
    slug: 'services',
    introBn: 'বাংলাদেশে মানুষ সবচেয়ে বেশি যেসব সেবা খোঁজে — সরকারি আবেদন, টিকিট, বিল, চিকিৎসা, ভাতা ও অনলাইন কেনাকাটা — সেগুলোর নির্দেশিকা এখানে এক জায়গায় সাজানো। প্রতিটি নির্দেশিকায় ধাপে ধাপে প্রক্রিয়া, প্রয়োজনীয় কাগজপত্র, ফি এবং অফিসিয়াল লিংক দেওয়া আছে, যাতে প্রস্তুতি সম্পূর্ণ করে আবেদন করা যায়।',
    introEn: 'The services people in Bangladesh search for most — government applications, tickets, bills, healthcare, allowances and online shopping — are organised here in one place. Each guide gives the step-by-step process, required documents, fees and official links, so you can prepare fully before applying.',
    pointsBn: [
      'আসল আবেদন, ফি ও বায়োমেট্রিক সবসময় অফিসিয়াল পোর্টাল ও অফিসেই হয়।',
      'সরকারি সাইটের ঠিকানা সাধারণত .gov.bd দিয়ে শেষ হয় — লিংক যাচাই করে ঢুকুন।',
      'কেউ অতিরিক্ত টাকা বা গোপন তথ্য চাইলে সতর্ক হোন; অফিসিয়াল ফি নির্দেশিকায় দেখুন।',
    ],
    pointsEn: [
      'The real application, fee and biometrics always happen on the official portal and at offices.',
      'Government site addresses usually end in .gov.bd — verify links before entering.',
      'Be careful if anyone asks for extra money or secret information; check the official fee in the guide.',
    ],
    closingBn: 'সঠিক নির্দেশনা থাকলে বেশিরভাগ সেবা নিজেই করা যায়, দালাল বা অতিরিক্ত খরচের প্রয়োজন পড়ে না। প্রয়োজনীয় সেবাটি বেছে নির্দেশিকা পড়ুন, কাগজপত্র গুছিয়ে অফিসিয়াল লিংকে আবেদন করুন — এটাই নিরাপদ ও সাশ্রয়ী পথ।',
    closingEn: 'With correct guidance, most services can be done yourself without middlemen or extra cost. Choose the service you need, read the guide, gather your documents and apply through the official link — that is the safe and economical path.',
  },
];

export function gameExtraGuideBySlug(slug: string): ExtraGuide | undefined {
  return GAME_EXTRA_GUIDES.find((g) => g.slug === slug);
}

export function serviceExtraGuideBySlug(slug: string): ExtraGuide | undefined {
  return SERVICE_EXTRA_GUIDES.find((g) => g.slug === slug);
}

export function lifeExtraGuideBySlug(slug: string): ExtraGuide | undefined {
  return LIFE_EXTRA_GUIDES.find((g) => g.slug === slug);
}

export function hubExtraGuideBySlug(slug: string): ExtraGuide | undefined {
  return HUB_EXTRA_GUIDES.find((g) => g.slug === slug);
}

// Second paragraph per guide (practice plan / timeline care / weekly
// routine), keyed by slug — slugs are unique across the three
// clusters. Rendered after the closing paragraph.

export interface ExtraGuideMore {
  bn: string;
  en: string;
}

export const EXTRA_GUIDE_MORE: Record<string, ExtraGuideMore> = {
  wordle: {
    bn: 'অনুশীলনের পরিকল্পনা হিসেবে প্রতিদিন দৈনিক শব্দের আগে অনুশীলন মোডে দুটি রাউন্ড খেলুন — প্রথমটিতে স্বরবর্ণসমৃদ্ধ শব্দ, দ্বিতীয়টিতে সাধারণ ব্যঞ্জনবর্ণের শব্দ দিয়ে শুরু করে দেখুন কোন কৌশলে কম চেষ্টা লাগে। সপ্তাহ শেষে নিজের গড় চেষ্টার সংখ্যা মিলিয়ে দেখলে বোঝা যাবে কোন শুরুটা আপনার জন্য সবচেয়ে কার্যকর, আর অজানা শব্দগুলো খাতায় লিখে রাখলে শব্দভান্ডার স্থায়ীভাবে বাড়ে।',
    en: 'As a practice plan, play two practice rounds before the daily word — open one with a vowel-rich word and the other with common consonants, and see which strategy needs fewer guesses. Comparing your average guesses at the end of the week shows which opening works best for you, and writing unfamiliar words in a notebook makes vocabulary stick permanently.',
  },
  'amar-jibon': {
    bn: 'সাপ্তাহিক পরিকল্পনা হিসেবে প্রতিদিন নির্দিষ্ট সময়ে একবার করে ঢুকে জমা আয় সংগ্রহ ও পুনর্বিনিয়োগ করুন, আর সপ্তাহে একদিন বড় সিদ্ধান্ত নিন — নতুন ব্যবসা, বাড়ি বা পরিবারের ধাপ। এভাবে খেললে অগ্রগতি চোখে পড়ে এবং কোন বিনিয়োগে সবচেয়ে বেশি ফেরত আসছে তা বোঝা যায়। বাস্তব জীবনের বাজেটের সঙ্গে মিলিয়ে ভাবলে সঞ্চয়ের অভ্যাসও মজবুত হয়।',
    en: 'As a weekly plan, check in once a day at a fixed time to collect and reinvest earnings, and make one big decision a week — a new business, a home or a family stage. Playing this way makes progress visible and shows which investment returns the most. Comparing it with your real-life budget also strengthens the saving habit.',
  },
  'amar-jibon-3d': {
    bn: 'প্রতিদিনের রুটিন সাজান এভাবে: সকালে কাজ, দুপুরে বাজার ও খাবার, বিকেলে পড়াশোনা, সন্ধ্যায় বিশ্রাম ও স্বাস্থ্যের যত্ন। একই পথে কাছাকাছি কাজগুলো একসঙ্গে সারলে যাতায়াতের সময় বাঁচে। সপ্তাহ শেষে আয়, স্বাস্থ্য ও পড়াশোনা — তিনটির অগ্রগতি মিলিয়ে দেখুন; কোনো একটি পিছিয়ে থাকলে পরের সপ্তাহে সেদিকে বেশি সময় দিন।',
    en: 'Arrange the daily routine like this: work in the morning, market and food at midday, study in the afternoon, rest and health care in the evening. Combining nearby tasks on one route saves travel time. At the end of the week, compare progress in income, health and study; if one lags, give it more time the next week.',
  },
  '2048': {
    bn: 'অনুশীলনের জন্য প্রথমে লক্ষ্য রাখুন প্রতিবার অন্তত ৫১২ টাইল বানানো, তারপর ১০২৪, তারপর ২০৪৮। প্রতিটি খেলার পর ভাবুন কোন চালে শৃঙ্খলা ভেঙেছিল — সাধারণত বড় টাইল কোণ থেকে সরে যাওয়াই কারণ। এই বিশ্লেষণের অভ্যাস গণিতের ধাপে ধাপে সমস্যা সমাধানের মতোই কাজ করে: একবারে পুরোটা নয়, প্রতিটি চালের পরের অবস্থা ভাবা।',
    en: 'For practice, first aim to reach the 512 tile every game, then 1024, then 2048. After each game, recall which move broke your ordering — usually the large tile leaving its corner. This habit of analysis works like step-by-step maths problem solving: not the whole board at once, but the state after each move.',
  },
  sudoku: {
    bn: 'সাপ্তাহিক অনুশীলনে সহজ ধাঁধা দিয়ে শুরু করে প্রতিদিন একটি করে কঠিনের দিকে যান এবং সময় লিখে রাখুন। আটকে গেলে একটি সংখ্যা ধরে পুরো ছকে তার সম্ভাব্য জায়গা খুঁজুন — এই পদ্ধতিতে বেশিরভাগ ধাঁধা খুলে যায়। পরীক্ষার হলে যুক্তিভিত্তিক প্রশ্নে এই ধৈর্য ও পদ্ধতিগত চিন্তা সরাসরি কাজে লাগে, তাই সুডোকু শুধু খেলা নয়, মানসিক অনুশীলনও।',
    en: 'In weekly practice, start with easy puzzles, move one step harder each day and note your time. When stuck, pick one digit and scan the whole grid for where it can go — this method opens most puzzles. The patience and systematic thinking help directly with logic questions in exams, so Sudoku is mental training, not just a game.',
  },
  reaction: {
    bn: 'নিজের গতি মাপার সঠিক পদ্ধতি হলো একই অবস্থায় পাঁচবার খেলে গড় নেওয়া — একই যন্ত্র, একই সময়ে। সপ্তাহে একবার এভাবে মাপলে বোঝা যাবে অনুশীলনে গতি বাড়ছে কিনা। ঘুম কম হলে বা ক্লান্ত থাকলে ফল খারাপ আসে, তাই পরীক্ষা বা খেলাধুলার আগের রাতে পর্যাপ্ত ঘুমের গুরুত্ব এই খেলাতেই টের পাওয়া যায়।',
    en: 'The right way to measure your speed is five attempts in the same conditions — same device, same time of day — and taking the average. Measuring once a week shows whether practice is making you faster. Poor sleep or tiredness worsens results, so this game itself shows why enough sleep matters before exams or sport.',
  },
  'math-duel': {
    bn: 'অনুশীলনের পরিকল্পনা: প্রথম সপ্তাহে শুধু যোগ-বিয়োগের গতি বাড়ান, দ্বিতীয় সপ্তাহে নামতা ঝালাই করে গুণ-ভাগে মন দিন। প্রতিদিনের স্কোর লিখে রাখলে অগ্রগতি স্পষ্ট হয়। পরীক্ষার আগে এই অনুশীলন মানসিক গণনার আত্মবিশ্বাস বাড়ায়, ফলে বড় অঙ্কের মাঝের ছোট হিসাবগুলোতে সময় বাঁচে এবং ভুল কমে।',
    en: 'Practice plan: spend the first week on addition and subtraction speed, then refresh multiplication tables and focus on multiplication and division. Writing down your daily score makes progress clear. Before exams, this practice builds mental-arithmetic confidence, saving time and reducing errors in the small calculations inside bigger problems.',
  },
  'perfect-circle': {
    bn: 'অনুশীলনে প্রথমে বড় বৃত্ত দিয়ে শুরু করুন, স্কোর স্থির হলে ধীরে ধীরে ছোট বৃত্তে যান — ছোট বৃত্তে নির্ভুলতা বেশি লাগে। মাউস ও আঙুল দুটোতেই চেষ্টা করে দেখুন কোনটিতে স্কোর ভালো আসে। হাতের এই স্থিরতা জ্যামিতির চিত্র আঁকা, হাতের লেখা আর বিজ্ঞান পরীক্ষার পর্যবেক্ষণে কাজে লাগে।',
    en: 'In practice, start with a large circle and move to smaller ones as your score stabilises — small circles demand more precision. Try both mouse and finger to see which scores better. This hand steadiness helps with geometry diagrams, handwriting and observation in science practicals.',
  },
  'infinite-alchemy': {
    bn: 'আবিষ্কারের কৌশল হিসেবে নতুন উপাদান পেলেই সেটিকে প্রথমে চার মৌলের সঙ্গে, তারপর সাম্প্রতিক আবিষ্কারগুলোর সঙ্গে মেলান। প্রকৃতি থেকে জীবন, জীবন থেকে মানুষ, মানুষ থেকে প্রযুক্তি — এই ধারাবাহিকতা মনে রাখলে আটকে যাওয়া কমে। বিজ্ঞান ক্লাসে পদার্থের অবস্থা ও রাসায়নিক পরিবর্তনের ধারণার সঙ্গে মিলিয়ে ভাবলে খেলাটি পড়াশোনার পরিপূরক হয়।',
    en: 'As a discovery strategy, combine each new element first with the four originals, then with your recent discoveries. Remembering the chain from nature to life, life to humans and humans to technology reduces getting stuck. Connecting it with states of matter and chemical change from science class makes the game a study companion.',
  },
  'human-benchmark': {
    bn: 'মাসে একবার চারটি পরীক্ষাই দিয়ে স্কোর লিখে রাখুন এবং আগের মাসের সঙ্গে তুলনা করুন। যে পরীক্ষায় সবচেয়ে পিছিয়ে আছেন, সপ্তাহে দুই দিন সেটিতেই অনুশীলন করুন — সংখ্যা মনে রাখায় দলে ভাগ করা, লক্ষ্যে ছন্দ ধরে রাখা। স্মৃতি ও মনোযোগের এই উন্নতি পড়া মনে রাখা ও পরীক্ষার হলে মনোযোগ ধরে রাখায় সরাসরি সাহায্য করে।',
    en: 'Take all four tests once a month, write the scores down and compare with the previous month. Practise your weakest test twice a week — chunking for number memory, rhythm for aim. Improvements in memory and attention help directly with remembering lessons and staying focused in exam halls.',
  },
  'spend-billionaire-money': {
    bn: 'দ্বিতীয়বার খেলার সময় লক্ষ্য রাখুন আগেরবারের চেয়ে বেশি খরচ করা — সবচেয়ে দামি জিনিসগুলোর পরিমাণ বাড়িয়ে শুরু করুন। রসিদের সঙ্গে বাস্তব জীবনের বাজেট তুলনা করলে বোঝা যায় ব্যক্তিগত খরচ, ব্যবসার বাজেট আর জাতীয় বাজেটের অঙ্কের পার্থক্য কত বড়। গণিতে বড় সংখ্যা পড়া ও লেখার অনুশীলন হিসেবেও এটি মজার।',
    en: 'On a second play, aim to spend more than before — start by raising quantities of the most expensive items. Comparing the receipt with real budgets shows how different personal spending, business budgets and national budgets are in scale. It is also fun practice for reading and writing large numbers in maths.',
  },
  suika: {
    bn: 'অনুশীলনে প্রথম লক্ষ্য রাখুন স্তূপ অর্ধেকের নিচে রাখা, দ্বিতীয় লক্ষ্য একটি বড় ফল বানানো। পরের ফলটি কী আসছে তা দেখে বর্তমান ফল ফেলার জায়গা ঠিক করুন — এই আগাম ভাবনাই দক্ষ খেলোয়াড়ের লক্ষণ। জায়গা ব্যবস্থাপনার এই দক্ষতা ব্যাগ গোছানো থেকে পড়ার টেবিল সাজানো পর্যন্ত সবখানে কাজে লাগে।',
    en: 'In practice, first aim to keep the pile below halfway, then aim to create one big fruit. Decide where to drop the current fruit by looking at what comes next — that foresight marks a skilled player. This space-management skill helps everywhere from packing a bag to organising a study desk.',
  },
  'password-game': {
    bn: 'আটকে গেলে নিয়মগুলো উপর থেকে নিচে একবার পড়ুন এবং কোন নিয়মটি সবচেয়ে বেশি বাধা দিচ্ছে তা চিহ্নিত করুন। অঙ্কের যোগফলের জন্য একটি পরিবর্তনযোগ্য অঙ্ক শেষে রাখা এবং রোমান সংখ্যাকে শব্দের অংশ করা — এই দুটি কৌশলেই বেশিরভাগ জট খুলে যায়। মনে রাখবেন, আসল পাসওয়ার্ড কখনো কারো সঙ্গে ভাগ করবেন না এবং প্রতিটি অ্যাকাউন্টে আলাদা পাসওয়ার্ড ব্যবহার করুন।',
    en: 'When stuck, read the rules top to bottom and identify which one blocks you most. Keeping one adjustable digit at the end for the sum and making Roman numerals part of words untangles most knots. Remember, never share a real password with anyone and use a different password for every account.',
  },
  'higher-or-lower': {
    bn: 'প্রতিটি রাউন্ডের পর সঠিক মানটি মনে রাখার চেষ্টা করুন — একই তথ্য আবার এলে তখন অনুমান নয়, জ্ঞান কাজে লাগবে। সপ্তাহে কয়েকবার খেললে জনসংখ্যা, পাহাড়ের উচ্চতা, নদীর দৈর্ঘ্যের মতো তথ্য ধীরে ধীরে মুখস্থ হয়ে যায়। সাধারণ জ্ঞানের পরীক্ষা ও ভাইভায় এই তথ্যগুলো সরাসরি কাজে আসে।',
    en: 'After each round, try to remember the true value — when the same fact returns, knowledge replaces guessing. Playing a few times a week gradually memorises facts such as populations, mountain heights and river lengths. Those facts help directly in general-knowledge tests and viva exams.',
  },
  'map-pin': {
    bn: 'অনুশীলনের ধাপ হিসেবে প্রথমে নিজের বিভাগের জেলাগুলো, তারপর সারা দেশ, শেষে বিশ্বের দেশ ও রাজধানীতে যান। প্রতিটি ভুলের পর আসল অবস্থান মানচিত্রে দেখে নিন এবং কাছের নদী বা সীমান্তের সঙ্গে মিলিয়ে মনে রাখুন। ভূগোল পরীক্ষায় মানচিত্র চিহ্নিতকরণে এই পদ্ধতিগত অনুশীলনই সবচেয়ে বেশি নম্বর আনে।',
    en: 'As practice stages, start with districts of your own division, then the whole country, then countries and capitals of the world. After each mistake, look at the real location and memorise it against a nearby river or border. This systematic practice earns the most marks in map-marking in geography exams.',
  },
  runner: {
    bn: 'স্কোর বাড়ানোর পরিকল্পনা: প্রথমে ছন্দ ধরে রাখায় মন দিন, গতি নিজে থেকেই বাড়বে। প্রতিদিন পাঁচটি রাউন্ড খেলে সেরা স্কোর লিখে রাখুন; সপ্তাহ শেষে গড়ের উন্নতি দেখা যাবে। চোখের ক্লান্তি এড়াতে একটানা না খেলে মাঝে বিরতি নিন — মনোযোগের খেলায় সতেজ মনই সেরা ফল দেয়।',
    en: 'Plan to raise your score: focus first on keeping rhythm and speed will follow. Play five rounds a day and note the best score; by week’s end the average will have improved. Take breaks instead of playing continuously to avoid eye strain — a fresh mind gives the best result in a focus game.',
  },
  'color-blind': {
    bn: 'অনুশীলনে পর্দার উজ্জ্বলতা মাঝারি রেখে শুরু করুন এবং ছককে মনে মনে চার ভাগে ভাগ করে একে একে স্ক্যান করুন — এতে কোনো অংশ বাদ পড়ে না। ধাপ বাড়লে তাড়াহুড়ো না করে পদ্ধতিগত স্ক্যান ধরে রাখুন। রঙের পার্থক্য ধরার এই ক্ষমতা ছবি আঁকা, নকশা ও রসায়ন পরীক্ষায় রঙের পরিবর্তন পর্যবেক্ষণে কাজে লাগে।',
    en: 'In practice, start with medium screen brightness and divide the grid mentally into four parts, scanning one by one so nothing is missed. As levels rise, keep the systematic scan instead of rushing. Spotting colour differences helps in drawing, design and observing colour changes in chemistry practicals.',
  },
  'drive-3d': {
    bn: 'দক্ষতা বাড়াতে প্রথমে ধীর গতিতে শহরের প্রধান রাস্তাগুলো চিনুন, তারপর যাত্রী নেওয়ার কাজে গতি বাড়ান। প্রতিটি যাত্রার পর ভাবুন কোন মোড়ে সময় নষ্ট হলো — সংক্ষিপ্ত পথ জানা থাকলে পরেরবার আয় বাড়ে। বাস্তব রাস্তায়ও একই নীতি: গতি নিয়ন্ত্রণ, নিরাপদ দূরত্ব আর মোড়ে সতর্কতাই দুর্ঘটনা এড়ায়।',
    en: 'To build skill, first learn the main streets at low speed, then speed up on passenger trips. After each trip, recall where time was lost — knowing a shorter route raises the next fare. The same principles apply on real roads: speed control, safe distance and care on turns prevent accidents.',
  },
  'number-memory': {
    bn: 'অনুশীলনের পদ্ধতি: সংখ্যাটিকে তিন অঙ্কের দলে ভাগ করে প্রতিটি দল মনে মনে উচ্চারণ করুন, তারপর পুরোটা একসঙ্গে বলুন। প্রতিদিন পাঁচ রাউন্ড খেলে সেরা অঙ্কসংখ্যা লিখে রাখুন। ফোন নম্বর, হিসাবের অঙ্ক ও পরীক্ষার সাল-তারিখ মনে রাখায় এই কৌশল সরাসরি কাজে লাগে এবং কয়েক সপ্তাহেই ধারণক্ষমতা বাড়ে।',
    en: 'Practice method: split the number into groups of three digits, say each group silently, then say the whole number together. Play five rounds daily and note your best digit count. This technique helps directly with phone numbers, figures and exam dates, and capacity grows within a few weeks.',
  },
  'word-scramble': {
    bn: 'গতি বাড়াতে প্রথমে স্বরবর্ণগুলো খুঁজুন, তারপর পরিচিত শুরু বা শেষের অংশ মেলান। আটকে গেলে অক্ষরগুলো মনে মনে অন্য ক্রমে সাজিয়ে দেখুন — প্রায়ই শব্দটি চোখে পড়ে যায়। প্রতিদিন কয়েক রাউন্ড খেলে ইংরেজি শব্দের গঠন সম্পর্কে ধারণা মজবুত হয়, যা পড়া, লেখা ও বানান — তিন ক্ষেত্রেই সাহায্য করে।',
    en: 'To gain speed, find the vowels first, then match familiar beginnings or endings. When stuck, rearrange the letters mentally in a different order — the word often jumps out. A few rounds daily strengthen your feel for English word structure, helping reading, writing and spelling alike.',
  },
  'government-school-admission-2027': {
    bn: 'সময় ব্যবস্থাপনার দিক থেকে আবেদনের শেষ তারিখ, লটারির দিন, প্রবেশপত্র সংগ্রহ ও পরীক্ষার দিন — চারটি তারিখই ক্যালেন্ডারে লিখে রাখুন এবং প্রতিটির আগের দিন কাগজপত্র গুছিয়ে রাখুন। শিশুকে পরীক্ষার পরিবেশের সঙ্গে পরিচিত করতে বাড়িতে হালকা অনুশীলন করান, তবে চাপ দেবেন না। ভর্তি যেখানেই হোক, নিয়মিত পড়ার অভ্যাসই শিশুর আসল ভিত্তি।',
    en: 'For time management, write all four dates in a calendar — application deadline, lottery day, admit card collection and test day — and prepare documents the day before each. Let the child practise lightly at home to feel familiar with a test setting, without pressure. Wherever admission happens, a regular study habit is the child’s real foundation.',
  },
  'khatian-namjari': {
    bn: 'আবেদনের পর শুনানির তারিখ ও নোটিশের দিকে নজর রাখুন এবং মূল দলিলসহ হাজির হোন। প্রক্রিয়া শেষ হতে সময় লাগতে পারে, তাই জমি বিক্রি বা ঋণের পরিকল্পনা থাকলে আগেভাগে নামজারি শুরু করুন। সব কাগজের ছবি আলাদা জায়গায় সংরক্ষণ করুন — মূল কাগজ হারালে এই ছবিই প্রমাণ হিসেবে কাজে লাগবে।',
    en: 'After applying, watch for the hearing date and notices, and appear with the original deed. The process can take time, so start mutation early if you plan to sell the land or take a loan. Store copies of all documents separately — if originals are lost, these copies serve as proof.',
  },
  'nid-correction': {
    bn: 'সংশোধনের আবেদন করার আগে কোন কোন জায়গায় পুরনো তথ্য আছে তার তালিকা করুন — ব্যাংক, সিম, শিক্ষা প্রতিষ্ঠান, পাসপোর্ট। সংশোধন হয়ে গেলে একে একে সব জায়গায় হালনাগাদ করুন, নাহলে ভবিষ্যতে আবার গরমিল ধরা পড়বে। আবেদনের স্ট্যাটাস নিয়মিত দেখুন এবং কোনো কাগজ চাওয়া হলে দ্রুত জমা দিন।',
    en: 'Before applying for correction, list everywhere the old information exists — bank, SIM, educational institution, passport. After correction, update each place one by one, or the mismatch will surface again later. Check the application status regularly and submit any requested document promptly.',
  },
  'e-passport-guide': {
    bn: 'ভ্রমণের পরিকল্পনা থাকলে যাত্রার অন্তত কয়েক মাস আগে আবেদন করুন, যাতে যাচাই বা সংশোধনে সময় লাগলেও যাত্রা আটকে না যায়। অ্যাপয়েন্টমেন্টের দিন মূল কাগজপত্র ও ছাপানো ফরম দুটোই নিন এবং নির্ধারিত সময়ের আগে পৌঁছান। পাসপোর্ট হাতে পাওয়ার পর মেয়াদ শেষের তারিখ ক্যালেন্ডারে লিখে রাখুন, নবায়নের সময় যেন মিস না হয়।',
    en: 'If travel is planned, apply at least a few months ahead so verification or corrections cannot block the trip. Take both original documents and the printed form to the appointment and arrive before the scheduled time. When the passport arrives, note its expiry date in a calendar so renewal is never missed.',
  },
  'birth-registration': {
    bn: 'শিশুর জন্মের পর যত তাড়াতাড়ি সম্ভব নিবন্ধন করুন — দেরি হলে অতিরিক্ত প্রমাণ ও সময় দুটোই বেশি লাগে। সনদে নামের বানান ঠিক থাকলে স্কুলে ভর্তি, জাতীয় পরিচয়পত্র ও পাসপোর্টের প্রতিটি ধাপ সহজ হয়। সনদের নম্বর ও ছবি নিরাপদে সংরক্ষণ করুন এবং প্রয়োজনে অনলাইনে যাচাই করে নিন।',
    en: 'Register as soon as possible after birth — delay means more proof and more time. A correctly spelled name on the certificate makes school admission, National ID and passport steps all easier. Store the certificate number and a copy safely, and verify it online when needed.',
  },
  'land-tax-guide': {
    bn: 'প্রতি বছর কর দেওয়ার নির্দিষ্ট সময় মনে রাখতে ক্যালেন্ডারে তারিখ লিখে রাখুন। একাধিক খতিয়ান থাকলে প্রতিটির রসিদ আলাদা ফাইলে রাখুন এবং কোন বছরের কর দেওয়া হয়েছে তা লিখে রাখুন। জমি বিক্রি বা নামজারির সময় হালনাগাদ করের রসিদ চাওয়া হয়, তাই বকেয়া না রাখাই সবচেয়ে সাশ্রয়ী অভ্যাস।',
    en: 'Note the yearly payment time in a calendar so it is never missed. If you hold several khatians, keep each receipt in a separate file and record which years are paid. Up-to-date tax receipts are asked for during sale or mutation, so avoiding arrears is the most economical habit.',
  },
  'mouza-map-deed': {
    bn: 'জমি কেনার আগে দলিলের ধারাবাহিকতা, খতিয়ান ও ম্যাপের দাগ একসঙ্গে মিলিয়ে দেখুন এবং সম্ভব হলে সরেজমিনে জমি দেখে আসুন। কাগজপত্রে কোনো অসঙ্গতি থাকলে কেনার আগেই সমাধান করুন — কেনার পর সমস্যা মেটানো অনেক কঠিন ও ব্যয়বহুল। প্রয়োজনে অভিজ্ঞ আইনজীবীর মতামত নেওয়া বিনিয়োগের সুরক্ষা।',
    en: 'Before buying land, match the chain of deeds, the khatian and the dag on the map together, and visit the land in person if possible. Resolve any inconsistency in the papers before purchase — fixing problems afterwards is far harder and costlier. An experienced lawyer’s opinion, when needed, protects the investment.',
  },
  'police-clearance': {
    bn: 'ভিসা বা চাকরির আবেদনের সময়সূচির সঙ্গে মিলিয়ে ক্লিয়ারেন্সের আবেদন করুন, কারণ অনেক ক্ষেত্রে সনদের মেয়াদ সীমিত থাকে। আবেদনের পর ঠিকানা যাচাইয়ের জন্য ফোন বা সাক্ষাতের জন্য প্রস্তুত থাকুন এবং প্রয়োজনীয় কাগজ হাতের কাছে রাখুন। সনদ পেলে ছবি সংরক্ষণ করুন এবং মূল কপি যত্নে রাখুন।',
    en: 'Time the clearance application with your visa or job schedule, because the certificate often has a limited validity. After applying, be ready for a verification call or visit and keep documents at hand. When the certificate arrives, store a copy and keep the original safe.',
  },
  'trade-licence': {
    bn: 'ব্যবসা শুরুর আগেই লাইসেন্সের আবেদন করুন, কারণ ব্যাংক অ্যাকাউন্ট, দোকান ভাড়া ও সরকারি কাজে এটি লাগতে পারে। প্রতি বছর নবায়নের তারিখ মনে রাখুন এবং ব্যবসার ধরন বা ঠিকানা বদলালে লাইসেন্সও হালনাগাদ করুন। লাইসেন্সের ছবি সংরক্ষণ করে রাখলে প্রয়োজনে দ্রুত দেখানো যায়।',
    en: 'Apply for the licence before starting the business, because bank accounts, shop rent and government work may require it. Remember the yearly renewal date and update the licence if the business type or address changes. Keeping a copy stored lets you show it quickly when needed.',
  },
  'train-ticket': {
    bn: 'ঈদ বা ছুটির মৌসুমে টিকিটের চাহিদা অনেক বেশি থাকে, তাই বিক্রি শুরুর দিনেই চেষ্টা করুন এবং বিকল্প তারিখ বা রুটের পরিকল্পনাও রাখুন। যাত্রার আগের দিন ট্রেনের সময় আবার যাচাই করুন। টিকিটের ছবি ফোনে ও ছাপানো কপি ব্যাগে রাখলে যেকোনো পরিস্থিতিতে নিশ্চিন্ত থাকা যায়।',
    en: 'During Eid and holiday seasons demand is very high, so try on the first day of sales and keep an alternative date or route in mind. Re-check the train time the day before travel. Keeping the ticket image on your phone and a printed copy in your bag covers every situation.',
  },
  'driving-licence-guide': {
    bn: 'লার্নার পাওয়ার পর নিয়মিত অনুশীলন করুন এবং ট্রাফিক চিহ্ন ও নিয়ম ভালো করে শিখুন — লিখিত ও ব্যবহারিক দুই পরীক্ষাতেই এগুলো লাগে। পরীক্ষার দিন প্রয়োজনীয় কাগজপত্র সঙ্গে নিন এবং সময়ের আগে পৌঁছান। লাইসেন্স পাওয়ার পরও নিরাপদ চালনার অভ্যাস ধরে রাখুন; লাইসেন্স দক্ষতার প্রমাণ, ঝুঁকি নেওয়ার অনুমতি নয়।',
    en: 'After getting the learner licence, practise regularly and learn traffic signs and rules well — both written and practical tests need them. Take the required documents on test day and arrive early. Keep safe-driving habits after licensing too; a licence proves skill, it is not permission to take risks.',
  },
  'mygov-guide': {
    bn: 'অ্যাকাউন্টের পাসওয়ার্ড শক্তিশালী রাখুন এবং কারো সঙ্গে ভাগ করবেন না। প্রোফাইলের তথ্য হালনাগাদ রাখলে নতুন সেবার আবেদনে বারবার একই তথ্য লিখতে হয় না। প্রতিটি আবেদনের স্ট্যাটাস এখান থেকে দেখা যায় বলে অফিসে যাওয়ার আগে অনলাইনে যাচাই করে নিন — সময় ও যাতায়াত দুটোই বাঁচবে।',
    en: 'Keep the account password strong and never share it. An updated profile means you do not retype the same information for every new service. Since each application status is visible here, check online before visiting an office — it saves both time and travel.',
  },
  'germany-student-visa': {
    bn: 'সময়সূচি বানান সেমিস্টার শুরুর তারিখ থেকে পেছনে হিসাব করে: বিশ্ববিদ্যালয়ে আবেদন, অফার, ব্লকড অ্যাকাউন্ট, ভিসা আবেদন ও সাক্ষাৎকার — প্রতিটি ধাপে বাড়তি সময় রাখুন। কাগজপত্রের অনুবাদ ও সত্যায়ন আগেভাগে শেষ করুন। ভিসা সাক্ষাৎকারে নিজের পড়াশোনা ও ভবিষ্যৎ পরিকল্পনা স্পষ্টভাবে বলার অনুশীলন করুন।',
    en: 'Build the schedule backwards from the semester start: university application, offer, blocked account, visa application and interview — leave extra time at each stage. Finish document translation and attestation early. Practise explaining your study and future plans clearly for the visa interview.',
  },
  'flight-ticket': {
    bn: 'টিকিট কেনার আগে ফেরত, তারিখ বদল ও ব্যাগেজের শর্ত পড়ুন — সস্তা টিকিটে প্রায়ই এসব সুবিধা সীমিত থাকে। যাত্রার আগের দিন ওয়েব চেক-ইন করে আসন নিশ্চিত করুন এবং ফ্লাইটের সময় আবার যাচাই করুন। পাসপোর্ট, ভিসা ও টিকিটের ছবি আলাদা জায়গায় সংরক্ষণ রাখলে হারিয়ে গেলেও প্রমাণ থাকে।',
    en: 'Before buying, read the refund, date-change and baggage conditions — cheap tickets often limit these. Do web check-in the day before travel to confirm your seat and re-check the flight time. Storing copies of passport, visa and ticket separately keeps proof even if originals are lost.',
  },
  'online-shopping': {
    bn: 'কেনাকাটার আগে পণ্যের বিবরণ, বিক্রেতার রেটিং ও ফেরতের নিয়ম পড়ুন এবং মোট খরচ ডেলিভারি চার্জসহ হিসাব করুন। অপরিচিত বিক্রেতাকে অগ্রিম টাকা পাঠাবেন না; সম্ভব হলে ক্যাশ অন ডেলিভারি বেছে নিন এবং পণ্য যাচাই করে টাকা দিন। অর্ডারের নিশ্চিতকরণ ও রসিদ সংরক্ষণ করুন, সমস্যা হলে এগুলোই প্রমাণ।',
    en: 'Before buying, read the product description, seller ratings and return rules, and calculate the total including delivery. Never send advance payment to an unknown seller; choose cash on delivery when possible and inspect the product before paying. Save the order confirmation and receipt — they are your proof if problems arise.',
  },
  'utility-bills': {
    bn: 'প্রতি মাসে বিল দেওয়ার নির্দিষ্ট তারিখ মনে রাখতে ক্যালেন্ডারে লিখে রাখুন এবং গ্রাহক নম্বরগুলো এক জায়গায় সংরক্ষণ করুন। বিল অস্বাভাবিক বেশি এলে মিটার রিডিং মিলিয়ে দেখুন এবং সংশ্লিষ্ট অফিসে অভিযোগ করুন। পরিশোধের রসিদগুলো মাস অনুযায়ী সাজিয়ে রাখলে ভবিষ্যতে যেকোনো বিতর্কে প্রমাণ দেওয়া সহজ হয়।',
    en: 'Note the monthly due date in a calendar and store all customer numbers in one place. If a bill looks unusually high, match the meter reading and complain to the relevant office. Keeping receipts organised by month makes proof easy in any future dispute.',
  },
  'doctor-hospital': {
    bn: 'পরিবারের সবার জরুরি নম্বর ও নিকটস্থ হাসপাতালের ঠিকানা লিখে রাখুন, যাতে বিপদের সময় খুঁজতে না হয়। নিয়মিত ওষুধ খেলে ওষুধের তালিকা ও প্রেসক্রিপশনের ছবি ফোনে রাখুন। অসুস্থতায় নিজে নিজে ওষুধ না খেয়ে চিকিৎসকের পরামর্শ নিন — ভুল ওষুধে অবস্থা আরও খারাপ হতে পারে।',
    en: 'Write down emergency numbers and the nearest hospital address for the whole family, so nothing needs searching in a crisis. If you take regular medicine, keep the medicine list and prescription copy on your phone. When ill, consult a doctor instead of self-medicating — the wrong medicine can make things worse.',
  },
  'bhata-allowance': {
    bn: 'আবেদনের আগে যোগ্যতার শর্ত মিলিয়ে নিন এবং নিজের নামে মোবাইল ব্যাংকিং হিসাব খুলুন, যাতে ভাতার টাকা সরাসরি নিজের কাছে আসে। আবেদনের পর তালিকায় নাম এসেছে কিনা স্থানীয় সমাজসেবা অফিসে খোঁজ নিন। কেউ টাকা চাইলে দেবেন না — সরকারি ভাতার আবেদন বিনামূল্যে, প্রতারণার শিকার হলে অফিসে জানান।',
    en: 'Check the eligibility conditions before applying and open a mobile banking account in your own name so the allowance reaches you directly. After applying, ask the local social services office whether your name is listed. Never pay anyone who asks — applying for a government allowance is free, and fraud should be reported to the office.',
  },
  'visa-check': {
    bn: 'বিদেশে যাওয়ার আগে ভিসা, BMET ছাড়পত্র, চুক্তিপত্র ও বিমান টিকিট — সব কাগজ নিজে যাচাই করুন এবং ছবি পরিবারের কাছে রেখে যান। নিয়োগকর্তার নাম, বেতন ও কাজের ধরন চুক্তিতে স্পষ্ট লেখা থাকতে হবে। কোনো ধাপে সন্দেহ হলে টাকা দেওয়ার আগেই যাচাই করুন; প্রতারণার টাকা ফেরত পাওয়া প্রায় অসম্ভব।',
    en: 'Before going abroad, verify the visa, BMET clearance, contract and flight ticket yourself and leave copies with your family. The employer name, salary and job type must be clearly written in the contract. If any stage looks doubtful, verify before paying; recovering fraud money is almost impossible.',
  },
  life: {
    bn: 'সাপ্তাহিক ছন্দ হিসেবে মাসের শুরুতে বাজেট, প্রতিদিন সকালে পরিকল্পনা, আর প্রয়োজনের সময় সেবা নির্দেশিকা — এই তিন অভ্যাস গড়ে তুললেই দৈনন্দিন কাজ অনেক সহজ হয়ে যায়। পরিবারের সদস্যদেরও এই বিভাগগুলো চিনিয়ে দিন, যাতে জরুরি নম্বর, বিল বা আবেদনের কাজে সবাই নিজে নিজে এগিয়ে যেতে পারে। ছোট ছোট প্রস্তুতিই বড় ঝামেলা এড়ায়।',
    en: 'As a weekly rhythm, build three habits — budget at the start of the month, plan each morning, and use the service guides when needed — and everyday tasks become much easier. Show family members these sections too, so everyone can handle emergency numbers, bills or applications themselves. Small preparations prevent big trouble.',
  },
  'life/budget': {
    bn: 'সাপ্তাহিক পর্যালোচনায় দেখুন কোন খাতে বাজেটের চেয়ে বেশি খরচ হচ্ছে এবং পরের সপ্তাহে সেখানে সতর্ক হোন। আয় অনিয়মিত হলে কম আয়ের মাস ধরে বাজেট সাজান, বেশি আয়ের মাসের বাড়তি অংশ সঞ্চয়ে রাখুন। বছরে একবার বড় খরচগুলোর — ভর্তি, উৎসব, মেরামত — তালিকা করে মাসে মাসে অল্প অল্প জমালে চাপ কমে।',
    en: 'In a weekly review, see which category is overspending and be careful there next week. If income is irregular, budget for a low-income month and save the extra from better months. Listing big yearly expenses — admission, festivals, repairs — and saving a little monthly reduces pressure.',
  },
  'life/calculators': {
    bn: 'হিসাবের ফল ব্যবহারের আগে ইনপুটগুলো আবার দেখুন — সুদের হার বার্ষিক নাকি মাসিক, মেয়াদ মাসে নাকি বছরে, এই ভুলেই ফল সবচেয়ে বেশি বদলায়। বড় সিদ্ধান্তে দুটি ভিন্ন হিসাব তুলনা করুন, যেমন দুটি ঋণের মোট পরিশোধ। সূত্র বোঝা থাকলে ক্যালকুলেটর ছাড়াও ফলের যৌক্তিকতা আন্দাজ করা যায়।',
    en: 'Before using a result, re-check the inputs — whether the rate is yearly or monthly and the tenure in months or years changes results the most. For big decisions, compare two calculations, such as total repayment of two loans. Understanding the formula lets you judge whether a result is reasonable even without a calculator.',
  },
  'life/converters': {
    bn: 'ভ্রমণ বা কেনাকাটার আগে প্রচলিত রূপান্তরগুলো জেনে রাখুন — ওজন, দূরত্ব, তাপমাত্রা ও মুদ্রার মোটামুটি হিসাব মনে থাকলে প্রতিবার যন্ত্র লাগে না। তবে ওষুধ, রেসিপি বা বড় লেনদেনের মতো নির্ভুলতা জরুরি ক্ষেত্রে অবশ্যই হিসাব করে যাচাই করুন। একক লিখে রাখার অভ্যাস গণিত ও বিজ্ঞানের খাতাতেও ভুল কমায়।',
    en: 'Before travel or shopping, learn the common conversions — rough weight, distance, temperature and currency figures in your head save reaching for a tool every time. But where precision matters, such as medicine, recipes or large transactions, always calculate and verify. Writing units down also reduces errors in maths and science notebooks.',
  },
  'life/planner': {
    bn: 'সপ্তাহের পরিকল্পনায় পড়াশোনা, কাজ ও বিশ্রামের ভারসাম্য রাখুন — শুধু কাজের তালিকা দীর্ঘ হলে মনোযোগ ধরে রাখা কঠিন হয়। বড় কাজকে ছোট ধাপে ভাগ করে প্রতিদিন একটি ধাপ রাখুন। সপ্তাহ শেষে সম্পন্ন কাজগুলো দেখলে আত্মবিশ্বাস বাড়ে এবং পরের সপ্তাহের পরিকল্পনা বাস্তবসম্মত হয়।',
    en: 'In weekly planning, balance study, work and rest — an endless task list makes focus hard to keep. Break big tasks into small steps and schedule one step a day. Seeing completed work at the end of the week builds confidence and makes next week’s plan realistic.',
  },
  'life/pdf-tools': {
    bn: 'আবেদনের ক্ষেত্রে কোন কোন নথি এক ফাইলে লাগবে তা আগে তালিকা করুন, তারপর ক্রম অনুযায়ী একত্র করুন। ফাইলের আকার বেশি বড় হলে জমা দিতে সমস্যা হতে পারে, তাই প্রয়োজনে ছবির আকার কমিয়ে আবার তৈরি করুন। জমা দেওয়ার পর নিশ্চিতকরণ সংরক্ষণ করুন এবং মূল ফাইলগুলো আলাদা ফোল্ডারে গুছিয়ে রাখুন।',
    en: 'For applications, list which documents must go in one file, then merge them in order. An oversized file can fail to submit, so rebuild with smaller images if needed. Save the submission confirmation afterwards and keep original files organised in a separate folder.',
  },
  'life/health': {
    bn: 'সাপ্তাহিক ছন্দে প্রতিদিন হাঁটা বা ব্যায়াম, নির্দিষ্ট সময়ে ঘুম ও খাবার, আর পর্যাপ্ত পানি — এই অভ্যাসগুলোই স্বাস্থ্যের ভিত্তি। ওজন বা BMI মাঝে মাঝে মেপে দেখুন, তবে সংখ্যা নিয়ে অতিরিক্ত দুশ্চিন্তা না করে ধারাবাহিকতায় মন দিন। শরীরে অস্বাভাবিক লক্ষণ দেখলে দেরি না করে চিকিৎসকের পরামর্শ নিন।',
    en: 'In a weekly rhythm, daily walking or exercise, regular sleep and meals, and enough water are the foundation of health. Check weight or BMI occasionally, but focus on consistency rather than worrying over numbers. If unusual symptoms appear, consult a doctor without delay.',
  },
  'life/government': {
    bn: 'যেকোনো সরকারি আবেদনের আগে নির্দেশিকা পড়ে কাগজপত্রের তালিকা তৈরি করুন এবং মূল কাগজের পাশাপাশি ছবিও প্রস্তুত রাখুন। আবেদনের পর নম্বর বা রসিদ সংরক্ষণ করুন, স্ট্যাটাস দেখতে এগুলো লাগবে। অফিসিয়াল পোর্টাল ছাড়া অন্য কোথাও ব্যক্তিগত তথ্য বা টাকা দেবেন না — এটাই প্রতারণা থেকে বাঁচার মূল নিয়ম।',
    en: 'Before any government application, read the guide, list the documents and prepare copies alongside originals. Save the application number or receipt afterwards; status checks need them. Never give personal information or money anywhere except the official portal — that is the core rule against fraud.',
  },
  'life/travel': {
    bn: 'যাত্রার আগের দিন টিকিট, পরিচয়পত্র, প্রয়োজনীয় ওষুধ ও চার্জার আলাদা করে গুছিয়ে রাখুন এবং গন্তব্যের ঠিকানা লিখে রাখুন। বাজেটের হিসাব রাখলে ভ্রমণ শেষে খরচের ধারণা পরিষ্কার থাকে। অচেনা জায়গায় রাতে চলাচলে সতর্ক থাকুন এবং জরুরি নম্বরগুলো ফোনে সংরক্ষণ করে রাখুন।',
    en: 'The day before travel, pack tickets, ID, essential medicine and charger separately and write down the destination address. Tracking the budget keeps spending clear after the trip. Be careful moving around unfamiliar places at night and save emergency numbers in your phone.',
  },
  'life/services': {
    bn: 'প্রয়োজনীয় সেবার নির্দেশিকা আগে থেকে পড়ে রাখলে জরুরি সময়ে দ্রুত সিদ্ধান্ত নেওয়া যায় — যেমন ভাতা, টিকিট বা বিলের কাজ। পরিবারের বয়স্কদের জন্য ধাপগুলো সহজ করে বুঝিয়ে দিন এবং অফিসিয়াল লিংক চিনিয়ে দিন। সঠিক তথ্য জানা থাকলেই দালাল ও প্রতারণা থেকে বাঁচা যায়।',
    en: 'Reading service guides in advance lets you decide quickly in urgent moments — allowances, tickets or bills. Explain the steps simply to elderly family members and show them the official links. Knowing the correct information is what protects against middlemen and fraud.',
  },
  games: {
    bn: 'সাপ্তাহিক অনুশীলনের পরিকল্পনা হিসেবে শব্দের খেলা, গণিতের খেলা আর স্মৃতির খেলা ঘুরিয়ে ফিরিয়ে খেলুন — এতে একঘেয়েমি আসে না, নানা দক্ষতাও বাড়ে। প্রতিটি খেলার সেরা স্কোরের অগ্রগতি মাসে একবার মিলিয়ে দেখুন। পড়াশোনার বিরতিতে অল্প সময়ের খেলা মন সতেজ করে, তবে সময়ের সীমা নিজেই ঠিক করে রাখুন।',
    en: 'As a weekly practice plan, rotate word games, maths games and memory games — variety prevents boredom and builds different skills. Compare your best-score progress once a month. Short play during study breaks refreshes the mind, but set your own time limit.',
  },
  services: {
    bn: 'যেকোনো সেবা নেওয়ার আগে তিনটি জিনিস যাচাই করুন: অফিসিয়াল লিংক ঠিক আছে কিনা, প্রয়োজনীয় কাগজপত্র প্রস্তুত কিনা, আর ফি কত। এই তিনটি ঠিক থাকলে বেশিরভাগ কাজ নিজেই করা যায়। আবেদনের পর রসিদ ও নম্বর সংরক্ষণ করুন এবং স্ট্যাটাস অনলাইনে দেখুন — অফিসে বারবার যাওয়ার প্রয়োজন কমে যাবে।',
    en: 'Before using any service, verify three things: the official link is correct, your documents are ready, and you know the fee. With those three right, most tasks can be done yourself. Save the receipt and number after applying and check status online — repeated office visits become unnecessary.',
  },
};

// One frequently asked question per guide, keyed by slug.

export interface ExtraGuideFaq {
  qBn: string;
  aBn: string;
  qEn: string;
  aEn: string;
}

export const EXTRA_GUIDE_FAQ: Record<string, ExtraGuideFaq> = {
  wordle: {
    qBn: 'প্রতিদিনের শব্দ শেষ হয়ে গেলে কী করব?',
    aBn: 'অনুশীলন মোডে যত খুশি রাউন্ড খেলা যায়। সেখানে ভিন্ন ভিন্ন শুরুর শব্দ পরীক্ষা করে নিজের কৌশল ঠিক করুন, আর অজানা শব্দ পেলে অভিধানে অর্থ দেখে নিন — পরের দিনের দৈনিক শব্দে সেই অভিজ্ঞতা কাজে লাগবে।',
    qEn: 'What can I do after finishing the daily word?',
    aEn: 'Practice mode allows unlimited rounds. Test different opening words there to refine your strategy, and look up unfamiliar words in the dictionary — that experience will help with the next daily word.',
  },
  'amar-jibon': {
    qBn: 'অগ্রগতি কি সংরক্ষিত থাকে?',
    aBn: 'হ্যাঁ, আপনার ব্যবসা, সম্পদ ও জীবনের ধাপ সংরক্ষিত থাকে, তাই পরে ফিরে এলেও সেখান থেকেই এগিয়ে যাওয়া যায়। মাঝে সময় গেলে জমা আয়ও পাওয়া যায়, তাই নিয়মিত ফিরে এসে সংগ্রহ ও পুনর্বিনিয়োগ করলেই বৃদ্ধি সবচেয়ে দ্রুত হয়।',
    qEn: 'Is my progress saved?',
    aEn: 'Yes, your business, wealth and life stage are saved, so you continue where you left off when you return. Earnings also accumulate while you are away, so returning regularly to collect and reinvest gives the fastest growth.',
  },
  'amar-jibon-3d': {
    qBn: 'দ্বিমাত্রিক সংস্করণের সঙ্গে এর পার্থক্য কী?',
    aBn: 'এখানে ত্রিমাত্রিক পাড়ায় হেঁটে বা গাড়ি চালিয়ে কাজ, বাজার, পড়াশোনা ও স্বাস্থ্যের জায়গায় যেতে হয়, তাই সময় ও পথের পরিকল্পনা গুরুত্বপূর্ণ। দুটি সংস্করণের অগ্রগতি আলাদা, একটিতে এগিয়ে গেলে অন্যটিতে তার প্রভাব পড়ে না।',
    qEn: 'How is this different from the 2D version?',
    aEn: 'Here you walk or drive around a 3D neighbourhood to reach work, market, study and health spots, so planning time and routes matters. Progress in the two versions is separate; advancing in one does not affect the other.',
  },
  '2048': {
    qBn: '২০৪৮ টাইল বানানোর পর কি খেলা শেষ?',
    aBn: 'না, জয়ের পরও খেলা চালিয়ে যাওয়া যায় এবং আরও বড় টাইল বানানোর চেষ্টা করা যায়। অভিজ্ঞ খেলোয়াড়রা ৪০৯৬ টাইল পর্যন্ত পৌঁছানোর লক্ষ্য রাখেন। ছক আটকে গেলেই কেবল খেলা শেষ হয়, তখন মোট স্কোরই ফলাফল।',
    qEn: 'Does the game end after creating the 2048 tile?',
    aEn: 'No, you can keep playing after winning and try for even larger tiles. Experienced players aim for the 4096 tile. The game ends only when the board locks up, and then your total score is the result.',
  },
  sudoku: {
    qBn: 'আটকে গেলে কী করব?',
    aBn: 'অনুমান না করে একটি সংখ্যা বেছে পুরো ছকে তার সম্ভাব্য জায়গাগুলো খুঁজুন, আর প্রতিটি খালি ঘরের সম্ভাব্য সংখ্যা লিখে রাখুন। তবু আটকে থাকলে ছোট বিরতি নিয়ে ফিরে আসুন — নতুন চোখে প্রায়ই সহজ উত্তর ধরা পড়ে।',
    qEn: 'What should I do when stuck?',
    aEn: 'Instead of guessing, pick one digit and scan the whole grid for where it can go, and note candidates for each empty cell. If still stuck, take a short break and return — fresh eyes often spot the easy answer.',
  },
  reaction: {
    qBn: 'ভালো প্রতিক্রিয়ার সময় কত?',
    aBn: 'বেশিরভাগ মানুষের সময় ২০০ থেকে ৩০০ মিলিসেকেন্ডের মধ্যে থাকে। ২০০-এর নিচে নামা খুব দ্রুত প্রতিক্রিয়ার লক্ষণ। একবারের ফলের বদলে পাঁচবারের গড় দেখুন, কারণ মনোযোগ ও ক্লান্তি অনুযায়ী ফল বদলায়।',
    qEn: 'What is a good reaction time?',
    aEn: 'Most people score between 200 and 300 milliseconds. Going below 200 indicates very fast reactions. Look at the average of five attempts rather than a single result, because attention and tiredness change the outcome.',
  },
  'math-duel': {
    qBn: 'স্কোর দ্রুত বাড়ানোর উপায় কী?',
    aBn: 'নামতার ছক মুখস্থ করুন, কঠিন অঙ্কে আটকে না থেকে এগিয়ে যান, আর পরপর সঠিক উত্তরের ধারা ধরে রাখুন — বোনাস পয়েন্ট সেখান থেকেই আসে। প্রতিদিন এক রাউন্ড অনুশীলনেই কয়েক সপ্তাহে গতি ও স্কোর দুটোই বাড়বে।',
    qEn: 'How can I raise my score quickly?',
    aEn: 'Memorise multiplication tables, move on instead of getting stuck on hard sums, and protect your streak of correct answers — that is where bonus points come from. One round of daily practice raises both speed and score within weeks.',
  },
  'perfect-circle': {
    qBn: '৯৫ শতাংশের বেশি পাওয়া কি সম্ভব?',
    aBn: 'সম্ভব, তবে কঠিন। বড় বৃত্ত আঁকুন, মাঝারি গতি ধরে রাখুন, কবজি স্থির রেখে পুরো হাত ঘোরান এবং শুরু ও শেষের বিন্দু মেলান। নিয়মিত অনুশীলনে হাতের স্থিরতা বাড়ে এবং স্কোর ধীরে ধীরে ৯০-এর উপরে স্থির হয়।',
    qEn: 'Is scoring above 95 percent possible?',
    aEn: 'It is possible, but hard. Draw a large circle, keep a medium speed, rotate your whole arm with a steady wrist and close the loop. Regular practice improves steadiness and your score gradually settles above 90.',
  },
  'infinite-alchemy': {
    qBn: 'আটকে গেলে নতুন উপাদান কীভাবে পাব?',
    aBn: 'সবচেয়ে নতুন উপাদানটিকে চার মৌল ও সাম্প্রতিক আবিষ্কারগুলোর সঙ্গে একে একে মেলান। বাস্তব জীবনের সম্পর্ক ভাবুন — যেমন পানি ও মাটিতে কাদা। প্রকৃতি থেকে জীবন, জীবন থেকে প্রযুক্তি — এই ধাপে ধাপে এগোনোর চিন্তাই বেশিরভাগ জট খুলে দেয়।',
    qEn: 'How do I find new elements when stuck?',
    aEn: 'Combine your newest element one by one with the four originals and your recent discoveries. Think of real-world relationships — water and earth make mud, for example. Moving step by step from nature to life to technology untangles most blocks.',
  },
  'human-benchmark': {
    qBn: 'কোন পরীক্ষাটি আগে দেওয়া উচিত?',
    aBn: 'যেকোনোটি দিয়ে শুরু করা যায়, তবে চারটিই দিলে নিজের শক্তি ও দুর্বল দিকের পূর্ণ ছবি পাওয়া যায়। মাসে একবার সবগুলো দিয়ে স্কোর লিখে রাখুন এবং দুর্বল দিকটিতে বেশি অনুশীলন করুন — সামগ্রিক উন্নতি তাতেই দ্রুত হয়।',
    qEn: 'Which test should I take first?',
    aEn: 'Any of them can come first, but taking all four gives a full picture of your strengths and weak spots. Record scores once a month and practise your weakest area more — that brings the fastest overall improvement.',
  },
  'spend-billionaire-money': {
    qBn: 'সব টাকা খরচ করা কি সত্যিই সম্ভব?',
    aBn: 'খুব কঠিন, কারণ একশো বিলিয়ন ডলার এত বড় অঙ্ক যে বিলাসী জিনিস কিনেও অনেক বাকি থাকে। সবচেয়ে দামি জিনিসগুলোর পরিমাণ বাড়িয়ে কিনলেই খরচ সবচেয়ে দ্রুত বাড়ে। শেষে রসিদ দেখে বুঝুন কোন খাতে সবচেয়ে বেশি গেছে।',
    qEn: 'Is it really possible to spend all the money?',
    aEn: 'It is very hard, because one hundred billion dollars is so large that even luxury buying leaves plenty behind. Raising quantities of the most expensive items spends fastest. Check the final receipt to see where most money went.',
  },
  suika: {
    qBn: 'তরমুজ বানানোর কৌশল কী?',
    aBn: 'বড় ফলগুলো এক কোণে জমিয়ে রাখুন, ছোট ফল অন্য দিকে ফেলুন এবং একই ফল পাশাপাশি রাখার চেষ্টা করুন। পরের ফলটি দেখে বর্তমান ফল ফেলার জায়গা ঠিক করুন। স্তূপ নিচু রাখতে পারলেই বড় ফল মেলানোর সুযোগ তৈরি হয়।',
    qEn: 'What is the strategy for making a watermelon?',
    aEn: 'Keep big fruits piled in one corner, drop small ones on the other side and try to keep matching fruits adjacent. Decide each drop by looking at the next fruit. Keeping the pile low creates the chances to merge big fruits.',
  },
  'password-game': {
    qBn: 'খেলার পাসওয়ার্ড কি আসল অ্যাকাউন্টে ব্যবহার করা যাবে?',
    aBn: 'না, খেলায় বানানো পাসওয়ার্ড আসল অ্যাকাউন্টে ব্যবহার করবেন না। প্রতিটি অ্যাকাউন্টের জন্য আলাদা, লম্বা ও গোপন পাসওয়ার্ড রাখুন এবং কারো সঙ্গে ভাগ করবেন না। খেলাটি শুধু শক্তিশালী পাসওয়ার্ডের ধারণা শেখার জন্য।',
    qEn: 'Can I use the game password for a real account?',
    aEn: 'No, never use a password built in the game for a real account. Keep a separate, long and secret password for every account and share it with no one. The game is only for learning what a strong password looks like.',
  },
  'higher-or-lower': {
    qBn: 'অজানা তথ্যে কীভাবে অনুমান করব?',
    aBn: 'একক খেয়াল করুন এবং পরিচিত জিনিসের সঙ্গে তুলনা করে আন্দাজ করুন। বাম পাশের মান অস্বাভাবিক বড় হলে পরেরটি কম হওয়ার সম্ভাবনা বেশি। প্রতিটি রাউন্ডে সঠিক মান মনে রাখলে পরেরবার অনুমানের বদলে জ্ঞান কাজে লাগবে।',
    qEn: 'How should I guess unfamiliar facts?',
    aEn: 'Watch the units and estimate by comparing with something familiar. If the left value is unusually large, the next is probably lower. Remembering each revealed value means knowledge replaces guessing next time.',
  },
  'map-pin': {
    qBn: 'পয়েন্ট কীভাবে হিসাব হয়?',
    aBn: 'পিন আসল জায়গা থেকে যত কাছে পড়বে, পয়েন্ট তত বেশি; দূরে পড়লে পয়েন্ট কম। তাই বিভাগ ও কাছের নদী-উপকূলের মতো চিহ্ন ধরে আগে এলাকা ঠিক করুন, তারপর নির্দিষ্ট জায়গায় পিন বসান — এতে গড় পয়েন্ট অনেক বাড়ে।',
    qEn: 'How are points calculated?',
    aEn: 'The closer your pin lands to the real place, the more points you earn; far away earns little. So first fix the region using the division and landmarks like rivers or the coast, then place the pin precisely — average points rise a lot.',
  },
  runner: {
    qBn: 'স্কোর বাড়াতে সবচেয়ে জরুরি কী?',
    aBn: 'ছন্দ ধরে রাখা। ছোট ছোট নিয়মিত ট্যাপে উচ্চতা স্থির রাখুন, সামনের বাধার ফাঁকের দিকে চোখ রাখুন এবং বেশি উপরে উঠে যাবেন না। প্রতিদিন কয়েক রাউন্ড অনুশীলনেই সেরা স্কোর ধীরে ধীরে বাড়তে থাকবে।',
    qEn: 'What matters most for a higher score?',
    aEn: 'Keeping rhythm. Hold your height with small regular taps, watch the gap in the next obstacle and avoid flying too high. A few rounds of daily practice will steadily raise your best score.',
  },
  'color-blind': {
    qBn: 'এটি কি চোখের পরীক্ষা হিসেবে ধরা যায়?',
    aBn: 'না, এটি মজার খেলা, চিকিৎসাগত পরীক্ষা নয়। পর্দার উজ্জ্বলতা ও আলোর উপর ফল নির্ভর করে। চোখে রঙ চেনা নিয়ে সন্দেহ থাকলে বিশেষজ্ঞ চিকিৎসকের কাছে সঠিক পরীক্ষা করান।',
    qEn: 'Can this be treated as an eye test?',
    aEn: 'No, it is a fun game, not a medical test. Results depend on screen brightness and lighting. If you suspect a colour-vision problem, get a proper test from a specialist doctor.',
  },
  'drive-3d': {
    qBn: 'আয় বাড়ানোর উপায় কী?',
    aBn: 'শহরের রাস্তা চিনে সংক্ষিপ্ত পথে যাত্রী পৌঁছে দিন, গতি নিয়ন্ত্রণে রাখুন এবং ধাক্কা এড়ান — দুর্ঘটনায় সময় ও আয় দুটোই কমে। মোড়ে ধীরে চালানো ও সামনের গাড়ি থেকে দূরত্ব রাখাই নিরাপদ ও লাভজনক চালনা।',
    qEn: 'How can I earn more?',
    aEn: 'Learn the city streets, deliver passengers by shorter routes, control speed and avoid collisions — accidents cost both time and income. Slowing on turns and keeping distance from the car ahead is safe and profitable driving.',
  },
  'number-memory': {
    qBn: 'বেশি অঙ্ক মনে রাখার কৌশল কী?',
    aBn: 'সংখ্যাকে তিন অঙ্কের দলে ভাগ করুন এবং প্রতিটি দল মনে মনে উচ্চারণ করুন। এভাবে সাত-নয় অঙ্কের বেশি মনে রাখা সহজ হয়। প্রতিদিন কয়েক রাউন্ড অনুশীলন করলে ধারণক্ষমতা ধীরে ধীরে বাড়ে।',
    qEn: 'What technique helps remember more digits?',
    aEn: 'Split the number into groups of three digits and say each group silently. This makes remembering more than seven to nine digits easier. A few rounds of daily practice gradually increase your capacity.',
  },
  'word-scramble': {
    qBn: 'শব্দ খুঁজে না পেলে কী করব?',
    aBn: 'স্বরবর্ণগুলো আগে খুঁজুন, পরিচিত শুরু বা শেষের অংশ মেলান, আর অক্ষরগুলো মনে মনে অন্য ক্রমে সাজিয়ে দেখুন। তবু না পেলে পরের শব্দে যান — একটি শব্দে আটকে থেকে সময় নষ্ট করলে মোট স্কোর কমে যায়।',
    qEn: 'What if I cannot find the word?',
    aEn: 'Find the vowels first, match familiar beginnings or endings, and rearrange the letters mentally in a different order. If it still does not come, move to the next word — getting stuck on one word lowers your total score.',
  },
  'government-school-admission-2027': {
    qBn: 'লটারিতে নাম না এলে কী করব?',
    aBn: 'অপেক্ষমাণ তালিকা ও পরবর্তী ধাপের নির্দেশনা স্কুল ও অফিসিয়াল বিজ্ঞপ্তিতে দেখুন। পাশাপাশি বিকল্প স্কুলের ভর্তির সময়সূচিও জেনে রাখুন, যাতে কোনো সুযোগ হাতছাড়া না হয়। শিশুর পড়ার অভ্যাস ধরে রাখাই সবচেয়ে গুরুত্বপূর্ণ।',
    qEn: 'What if my child is not selected in the lottery?',
    aEn: 'Check the waiting list and next-step instructions in school and official notices. Also learn admission schedules of alternative schools so no opportunity is missed. Keeping the child’s study habit going matters most.',
  },
  'khatian-namjari': {
    qBn: 'নামজারি ছাড়া জমি বিক্রি করা যায় কি?',
    aBn: 'নামজারি না থাকলে ক্রেতা সাধারণত কিনতে চান না এবং প্রক্রিয়াও জটিল হয়। তাই বিক্রি বা ঋণের পরিকল্পনার আগেই নামজারি সম্পন্ন করুন। নতুন খতিয়ান হাতে পেলে নাম, দাগ ও পরিমাণ যাচাই করে সংরক্ষণ করুন।',
    qEn: 'Can land be sold without mutation?',
    aEn: 'Without mutation, buyers usually hesitate and the process becomes complicated. So complete mutation before planning a sale or loan. When the new khatian arrives, verify the name, dag and amount and keep it safe.',
  },
  'nid-correction': {
    qBn: 'সংশোধনে কতদিন লাগে?',
    aBn: 'তথ্যের ধরন ও প্রমাণপত্রের উপর সময় নির্ভর করে — সাধারণ সংশোধন দ্রুত হলেও জন্মতারিখের মতো বড় পরিবর্তনে বেশি সময় লাগতে পারে। আবেদনের স্ট্যাটাস অনলাইনে নিয়মিত দেখুন এবং কোনো কাগজ চাওয়া হলে দ্রুত জমা দিন।',
    qEn: 'How long does correction take?',
    aEn: 'Time depends on the type of information and supporting documents — simple corrections are faster, while major changes such as date of birth can take longer. Check the application status online regularly and submit any requested document promptly.',
  },
  'e-passport-guide': {
    qBn: 'পাসপোর্টের তথ্যে ভুল থাকলে কী করব?',
    aBn: 'পাসপোর্ট হাতে পাওয়ার সঙ্গে সঙ্গে নাম, জন্মতারিখ ও ছবি যাচাই করুন। ভুল থাকলে দেরি না করে পাসপোর্ট অফিসে যোগাযোগ করুন — ভ্রমণের সময় ধরা পড়লে যাত্রাই আটকে যেতে পারে। আবেদনের সময় পরিচয়পত্রের তথ্য হুবহু দেওয়াই ভুল এড়ানোর উপায়।',
    qEn: 'What if my passport has wrong information?',
    aEn: 'Check the name, date of birth and photo as soon as the passport arrives. If there is an error, contact the passport office without delay — discovering it while travelling can block the journey. Giving ID details exactly during application prevents errors.',
  },
  'birth-registration': {
    qBn: 'বড়দেরও কি জন্ম নিবন্ধন লাগে?',
    aBn: 'হ্যাঁ, জাতীয় পরিচয়পত্র, পাসপোর্ট ও নানা সরকারি কাজে জন্ম নিবন্ধন লাগতে পারে। নিবন্ধন না থাকলে স্থানীয় অফিসে আবেদন করুন এবং নামের বানান সব কাগজে এক রাখুন। সনদ পেলে অনলাইনে যাচাই করে ছবি সংরক্ষণ করুন।',
    qEn: 'Do adults also need birth registration?',
    aEn: 'Yes, birth registration can be required for National ID, passport and various government tasks. If you do not have one, apply at the local office and keep the name spelling identical across documents. Verify the certificate online and store a copy.',
  },
  'land-tax-guide': {
    qBn: 'বকেয়া থাকলে কী হবে?',
    aBn: 'বকেয়া থাকলে জরিমানা যোগ হতে পারে এবং জমি বিক্রি বা নামজারির সময় সমস্যা হয়। অনলাইনে খতিয়ান যুক্ত করে বকেয়ার পরিমাণ দেখুন এবং পরিশোধ করে রসিদ সংরক্ষণ করুন। প্রতি বছর সময়মতো দিলে এই ঝামেলা থাকে না।',
    qEn: 'What happens if tax is in arrears?',
    aEn: 'Arrears can attract penalties and cause problems during land sale or mutation. Link your khatian online to see the amount due, pay it and save the receipt. Paying on time every year avoids this trouble.',
  },
  'mouza-map-deed': {
    qBn: 'জমি কেনার আগে কোন কাগজগুলো দেখব?',
    aBn: 'দলিলের ধারাবাহিকতা, খতিয়ান, ম্যাপে দাগের অবস্থান ও কর পরিশোধের রসিদ — এই চারটি মিলিয়ে দেখুন। কোনো অসঙ্গতি থাকলে কেনার আগেই সমাধান করুন এবং প্রয়োজনে অভিজ্ঞ আইনজীবীর পরামর্শ নিন। সরেজমিনে জমি দেখাও জরুরি।',
    qEn: 'Which documents should I check before buying land?',
    aEn: 'Match four things together: the chain of deeds, the khatian, the dag position on the map and tax payment receipts. Resolve any inconsistency before purchase and consult an experienced lawyer if needed. Visiting the land in person is also essential.',
  },
  'police-clearance': {
    qBn: 'সনদের মেয়াদ কতদিন থাকে?',
    aBn: 'দেশ ও উদ্দেশ্য অনুযায়ী গ্রহণযোগ্য মেয়াদ বদলায়, তাই ভিসা আবেদনের সময়ের সঙ্গে মিলিয়ে ক্লিয়ারেন্স নিন। খুব আগে নিলে মেয়াদ শেষ হয়ে আবার আবেদন করতে হতে পারে। সনদ পেলে নাম ও পাসপোর্ট নম্বর যাচাই করুন।',
    qEn: 'How long is the certificate valid?',
    aEn: 'Accepted validity varies by country and purpose, so time the clearance with your visa application. Taking it too early can mean it expires and you must apply again. Verify the name and passport number when it arrives.',
  },
  'trade-licence': {
    qBn: 'লাইসেন্স নবায়ন না করলে কী হয়?',
    aBn: 'মেয়াদ শেষের পর নবায়নে জরিমানা লাগতে পারে এবং ব্যাংক বা সরকারি কাজে পুরনো লাইসেন্স গ্রহণ নাও হতে পারে। নবায়নের তারিখ ক্যালেন্ডারে লিখে রাখুন এবং ব্যবসার ধরন বা ঠিকানা বদলালে লাইসেন্স হালনাগাদ করুন।',
    qEn: 'What happens if the licence is not renewed?',
    aEn: 'Late renewal can mean a penalty, and banks or government offices may not accept an expired licence. Note the renewal date in a calendar and update the licence if the business type or address changes.',
  },
  'train-ticket': {
    qBn: 'টিকিট বাতিল বা তারিখ বদল করা যায় কি?',
    aBn: 'রেলওয়ের নিয়ম অনুযায়ী নির্দিষ্ট সময়ের আগে বাতিল বা বদলের আবেদন করা যায়, তবে শর্ত ও ফি প্রযোজ্য হতে পারে। যাত্রার পরিকল্পনা বদলালে যত তাড়াতাড়ি সম্ভব ব্যবস্থা নিন — শেষ মুহূর্তে ফেরত পাওয়া কঠিন হয়ে যায়।',
    qEn: 'Can a ticket be cancelled or the date changed?',
    aEn: 'Under railway rules, cancellation or change can be requested before a set time, though conditions and fees may apply. If plans change, act as early as possible — refunds become difficult at the last moment.',
  },
  'driving-licence-guide': {
    qBn: 'পরীক্ষায় ফেল করলে কী হবে?',
    aBn: 'আবার পরীক্ষা দেওয়ার সুযোগ থাকে, তবে লার্নারের মেয়াদ খেয়াল রাখুন। কোন অংশে দুর্বল ছিলেন — লিখিত, মৌখিক নাকি ব্যবহারিক — সেটি অনুশীলন করে পরেরবার হাজির হোন। ট্রাফিক চিহ্ন ও নিয়ম ভালো করে শেখাই পাসের ভিত্তি।',
    qEn: 'What happens if I fail the test?',
    aEn: 'You can take the test again, but watch the learner licence expiry. Practise whichever part was weak — written, oral or practical — before appearing again. Learning traffic signs and rules well is the foundation of passing.',
  },
  'mygov-guide': {
    qBn: 'অ্যাকাউন্টের তথ্য ভুল হলে কী করব?',
    aBn: 'প্রোফাইলে গিয়ে তথ্য সংশোধন করুন, যাতে পরের আবেদনগুলোতে ভুল তথ্য না যায়। মোবাইল নম্বর বদলালে সেটিও হালনাগাদ করুন, নাহলে বার্তা ও লগইনে সমস্যা হবে। পাসওয়ার্ড কারো সঙ্গে ভাগ করবেন না।',
    qEn: 'What if my account information is wrong?',
    aEn: 'Correct it in your profile so future applications do not carry wrong information. Update your mobile number if it changes, or messages and login will become a problem. Never share your password with anyone.',
  },
  'germany-student-visa': {
    qBn: 'কখন থেকে প্রস্তুতি শুরু করা উচিত?',
    aBn: 'সেমিস্টার শুরুর অন্তত কয়েক মাস আগে থেকে ধাপে ধাপে প্রস্তুতি নিন — বিশ্ববিদ্যালয়ে আবেদন, অফার, ব্লকড অ্যাকাউন্ট, কাগজপত্রের সত্যায়ন ও ভিসা আবেদন। প্রতিটি ধাপে বাড়তি সময় রাখলে শেষ মুহূর্তের চাপ এড়ানো যায়।',
    qEn: 'When should preparation start?',
    aEn: 'Start step by step at least a few months before the semester — university application, offer, blocked account, document attestation and visa application. Leaving extra time at each stage avoids last-minute pressure.',
  },
  'flight-ticket': {
    qBn: 'টিকিটের নামে ভুল হলে কী করব?',
    aBn: 'সঙ্গে সঙ্গে বিমান সংস্থা বা বিক্রেতার সঙ্গে যোগাযোগ করুন — নামের বানান পাসপোর্টের সঙ্গে না মিললে বিমানবন্দরে যাত্রা আটকে যেতে পারে। কেনার সময় পাসপোর্ট দেখে হুবহু নাম লিখলেই এই সমস্যা এড়ানো যায়।',
    qEn: 'What if the name on the ticket is wrong?',
    aEn: 'Contact the airline or seller immediately — a name that does not match the passport can block travel at the airport. Writing the name exactly as in the passport while booking prevents this problem.',
  },
  'online-shopping': {
    qBn: 'প্রতারণার শিকার হলে কী করব?',
    aBn: 'অর্ডারের নিশ্চিতকরণ, পেমেন্টের প্রমাণ ও কথোপকথনের ছবি সংরক্ষণ করে বিক্রেতা ও প্ল্যাটফর্মে অভিযোগ করুন। ভবিষ্যতে অপরিচিত বিক্রেতাকে অগ্রিম টাকা দেবেন না এবং সম্ভব হলে ক্যাশ অন ডেলিভারি বেছে নিন।',
    qEn: 'What should I do if I am defrauded?',
    aEn: 'Save the order confirmation, payment proof and conversation screenshots, and complain to the seller and the platform. In future, never pay unknown sellers in advance and choose cash on delivery when possible.',
  },
  'utility-bills': {
    qBn: 'বিল অস্বাভাবিক বেশি এলে কী করব?',
    aBn: 'মিটার রিডিং নিজে মিলিয়ে দেখুন এবং আগের মাসের বিলের সঙ্গে তুলনা করুন। গরমিল থাকলে সংশ্লিষ্ট অফিসে অভিযোগ করুন এবং রসিদগুলো প্রমাণ হিসেবে সঙ্গে নিন। ভুল নম্বরে টাকা পাঠালে সঙ্গে সঙ্গে সংস্থাকে জানান।',
    qEn: 'What if a bill is unusually high?',
    aEn: 'Check the meter reading yourself and compare with last month’s bill. If there is a mismatch, complain to the relevant office and take receipts as proof. If money went to a wrong number, inform the provider immediately.',
  },
  'doctor-hospital': {
    qBn: 'জরুরি অবস্থায় প্রথমে কী করব?',
    aBn: 'প্রথমে ৯৯৯ নম্বরে কল করুন — পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স এক নম্বরেই পাওয়া যায়। স্বাস্থ্য পরামর্শের জন্য ১৬২৬৩ নম্বরে ফোনে চিকিৎসকের সঙ্গে কথা বলা যায়। হাসপাতালে যাওয়ার সময় আগের প্রেসক্রিপশন ও রিপোর্ট সঙ্গে নিন।',
    qEn: 'What should I do first in an emergency?',
    aEn: 'Call 999 first — police, fire service and ambulance are available on that one number. For health advice, 16263 lets you talk to a doctor by phone. Take previous prescriptions and reports when going to hospital.',
  },
  'bhata-allowance': {
    qBn: 'ভাতার টাকা কীভাবে পাওয়া যায়?',
    aBn: 'তালিকাভুক্ত হলে ভাতা সাধারণত মোবাইল ব্যাংকিং হিসাবে পাঠানো হয়, তাই হিসাব নিজের নামে ও সচল রাখুন। টাকা না এলে স্থানীয় সমাজসেবা অফিসে খোঁজ নিন। কেউ টাকা চাইলে দেবেন না — আবেদন বিনামূল্যে।',
    qEn: 'How is the allowance money received?',
    aEn: 'Once listed, the allowance is usually sent to a mobile banking account, so keep the account in your own name and active. If money does not arrive, ask the local social services office. Never pay anyone who asks — applying is free.',
  },
  'visa-check': {
    qBn: 'এজেন্ট টাকা চাইলে আগে কী যাচাই করব?',
    aBn: 'ভিসার সত্যতা, BMET ছাড়পত্রের অবস্থা এবং চুক্তিপত্রে বেতন ও কাজের ধরন — এই তিনটি যাচাই না করে টাকা দেবেন না। সব কাগজের ছবি পরিবারের কাছে রেখে যান এবং সন্দেহ হলে যাচাই শেষ না হওয়া পর্যন্ত অপেক্ষা করুন।',
    qEn: 'What should I verify before paying an agent?',
    aEn: 'Do not pay before verifying the visa’s authenticity, BMET clearance status, and the salary and job type in the contract. Leave copies of all documents with your family and wait until verification is complete if anything looks doubtful.',
  },
  life: {
    qBn: 'কোন বিভাগ দিয়ে শুরু করব?',
    aBn: 'যে কাজটি সবচেয়ে বেশি লাগে সেটি দিয়ে শুরু করুন — মাসের খরচের জন্য বাজেট, দিনের কাজের জন্য পরিকল্পনা, সরকারি কাজের জন্য সেবা নির্দেশিকা। প্রতিটি বিভাগে ধাপে ধাপে নির্দেশনা আছে, তাই প্রথমবার ব্যবহারেও অসুবিধা হবে না।',
    qEn: 'Which section should I start with?',
    aEn: 'Start with the task you need most — budget for monthly spending, planner for daily tasks, service guides for government work. Every section has step-by-step guidance, so first-time use is easy.',
  },
  'life/budget': {
    qBn: 'আয় কম হলে বাজেট কীভাবে করব?',
    aBn: 'আগে অপরিহার্য খরচ — খাবার, বাসা ভাড়া, যাতায়াত ও পড়াশোনা — আলাদা করুন, তারপর বাকি টাকা অন্য খাতে ভাগ করুন। অল্প হলেও সঞ্চয়ের জন্য নির্দিষ্ট অংশ রাখুন। খাত অনুযায়ী খরচ লিখলেই কোথায় কমানো যায় তা চোখে পড়বে।',
    qEn: 'How do I budget on a small income?',
    aEn: 'Separate essentials first — food, rent, transport and education — then divide the rest among other categories. Keep a fixed part for savings, however small. Recording expenses by category shows where cuts are possible.',
  },
  'life/calculators': {
    qBn: 'ঋণ নেওয়ার আগে কোন হিসাব দেখব?',
    aBn: 'মাসিক কিস্তির পাশাপাশি মোট পরিশোধ ও মোট সুদ দেখুন — আসল খরচ সেখানেই বোঝা যায়। দুটি ঋণের তুলনা করলে একই মেয়াদ ও পরিমাণে হিসাব করুন। শর্ত লিখিতভাবে বুঝে তারপর সিদ্ধান্ত নিন।',
    qEn: 'Which calculation should I check before borrowing?',
    aEn: 'Look at total repayment and total interest alongside the monthly instalment — that is where the real cost shows. When comparing two loans, calculate with the same tenure and amount. Understand the terms in writing before deciding.',
  },
  'life/converters': {
    qBn: 'মুদ্রার হার কি প্রতিদিন বদলায়?',
    aBn: 'হ্যাঁ, মুদ্রার বিনিময় হার প্রতিদিন ওঠানামা করে। ছোট হিসাবের জন্য মোটামুটি হার যথেষ্ট হলেও বড় লেনদেনের আগে সেদিনের হার যাচাই করুন। ফলাফল অস্বাভাবিক মনে হলে উল্টো রূপান্তর করে মিলিয়ে দেখুন।',
    qEn: 'Do currency rates change every day?',
    aEn: 'Yes, exchange rates move daily. An approximate rate is fine for small calculations, but verify the day’s rate before a large transaction. If a result looks unusual, convert it back to check.',
  },
  'life/planner': {
    qBn: 'কাজের তালিকা দীর্ঘ হলে কী করব?',
    aBn: 'সবচেয়ে গুরুত্বপূর্ণ তিনটি কাজ আগে বেছে নিন এবং বাকিগুলো পরের দিনে রাখুন। বড় কাজ ছোট ধাপে ভাগ করুন এবং প্রতিটি কাজের সঙ্গে নির্দিষ্ট সময় বেঁধে দিন। সম্পন্ন কাজ চিহ্নিত করলে অগ্রগতি দেখা যায়।',
    qEn: 'What if my task list is too long?',
    aEn: 'Choose the three most important tasks first and leave the rest for tomorrow. Break big tasks into small steps and attach a specific time to each. Marking finished tasks makes progress visible.',
  },
  'life/pdf-tools': {
    qBn: 'বাংলা লেখা পিডিএফে ঠিকমতো আসবে তো?',
    aBn: 'তৈরি ফাইলটি খুলে যুক্তাক্ষর ও বানান যাচাই করে নিন — জমা দেওয়ার আগে এই পরীক্ষাই সবচেয়ে জরুরি। ফাইলের নাম অর্থবহ রাখুন এবং মূল লেখাটি আলাদা করে সংরক্ষণ করুন, যাতে প্রয়োজনে আবার তৈরি করা যায়।',
    qEn: 'Will Bangla text appear correctly in the PDF?',
    aEn: 'Open the finished file and check conjunct letters and spelling — this check before submitting is the most important step. Give the file a meaningful name and keep the original text separately so you can rebuild if needed.',
  },
  'life/health': {
    qBn: 'প্রতিদিন কতটা ব্যায়াম দরকার?',
    aBn: 'বিশ্ব স্বাস্থ্য সংস্থার নির্দেশনা অনুযায়ী প্রাপ্তবয়স্কদের সপ্তাহে নিয়মিত মাঝারি মাত্রার শারীরিক সক্রিয়তা দরকার — দ্রুত হাঁটাই এর সহজ উপায়। সঙ্গে পর্যাপ্ত ঘুম, সুষম খাদ্য ও হাত ধোয়ার অভ্যাস রাখুন। বিশেষ অবস্থায় চিকিৎসকের পরামর্শ নিন।',
    qEn: 'How much exercise is needed daily?',
    aEn: 'World Health Organization guidance recommends regular moderate physical activity each week for adults — brisk walking is the easy way. Combine it with enough sleep, a balanced diet and handwashing. Consult a doctor in special conditions.',
  },
  'life/government': {
    qBn: 'ভুয়া সাইট চিনব কীভাবে?',
    aBn: 'সরকারি সাইটের ঠিকানা সাধারণত .gov.bd দিয়ে শেষ হয় — লিংক যাচাই করে ঢুকুন। অফিসিয়াল পোর্টাল ছাড়া অন্য কোথাও ব্যক্তিগত তথ্য বা টাকা দেবেন না। সন্দেহ হলে নির্দেশিকায় দেওয়া অফিসিয়াল লিংক থেকেই যান।',
    qEn: 'How do I recognise a fake site?',
    aEn: 'Government site addresses usually end in .gov.bd — verify the link before entering. Never give personal information or money anywhere except the official portal. If in doubt, go through the official link given in the guide.',
  },
  'life/travel': {
    qBn: 'ভ্রমণের বাজেট কীভাবে ঠিক করব?',
    aBn: 'যাতায়াত, থাকা, খাবার ও স্থানীয় যাতায়াত — খাত অনুযায়ী হিসাব করে মোট বাজেট বানান এবং জরুরি খরচের জন্য আলাদা অংশ রাখুন। টিকিট আগেভাগে কাটলে খরচ কমে এবং পছন্দের সময় পাওয়া যায়।',
    qEn: 'How do I set a travel budget?',
    aEn: 'Calculate by category — transport, stay, food and local travel — to build the total budget, and keep a separate part for emergencies. Booking tickets early reduces cost and gets your preferred time.',
  },
  'life/services': {
    qBn: 'আবেদন কি এখান থেকেই করা যাবে?',
    aBn: 'না, এখানে প্রস্তুতি ও নির্দেশনা পাওয়া যায়; আসল আবেদন, ফি ও বায়োমেট্রিক অফিসিয়াল পোর্টাল ও অফিসেই হয়। নির্দেশিকা পড়ে কাগজপত্র গুছিয়ে অফিসিয়াল লিংকে আবেদন করুন — এটাই নিরাপদ পথ।',
    qEn: 'Can I apply from here?',
    aEn: 'No, this section provides preparation and guidance; the real application, fee and biometrics happen on the official portal and at offices. Read the guide, gather documents and apply through the official link — that is the safe path.',
  },
  games: {
    qBn: 'কোন খেলা দিয়ে শুরু করা ভালো?',
    aBn: 'শব্দ পছন্দ হলে ওয়ার্ডল, হিসাব পছন্দ হলে গণিতের লড়াই, আর ধৈর্যের খেলা চাইলে সুডোকু বা ২০৪৮ দিয়ে শুরু করুন। প্রতিটি খেলার পৃষ্ঠায় নিয়ম ও কৌশল দেওয়া আছে। অল্প সময়ের বিরতিতে ছোট রাউন্ডের খেলা বেছে নিন।',
    qEn: 'Which game is good to start with?',
    aEn: 'Start with Wordle if you like words, Math Duel if you like calculation, and Sudoku or 2048 for a patience game. Every game page explains rules and strategy. Choose short-round games for quick breaks.',
  },
  services: {
    qBn: 'সেবার তথ্য কি হালনাগাদ থাকে?',
    aBn: 'নির্দেশিকাগুলোতে যাচাইয়ের তারিখ দেওয়া থাকে, তবে শর্ত বা ফি বদলাতে পারে। আবেদনের দিন অফিসিয়াল সাইটে সর্বশেষ তথ্য যাচাই করে নিন। আসল আবেদন ও টাকা সবসময় অফিসিয়াল পোর্টালেই দিন।',
    qEn: 'Is the service information up to date?',
    aEn: 'Guides show the date facts were checked, but terms or fees can change. Verify the latest information on the official site on the day you apply. Always submit the real application and money only on the official portal.',
  },
};
