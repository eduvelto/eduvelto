// Eduvelto — SEO/thin next batch (24 Dec 2026): games cluster, part 2.
//
// Measured by source content words (game guide + extra guide +
// more/FAQ, excluding shell, game UI labels and related cards) at
// main 7358b3dc, these 7 sitemap game pages were the thinnest
// pages left after the lane-5 batch (315-345 Bangla words; every
// other game page already clears 460). Each entry below is
// original, game-specific technique and practice guidance in
// Bangla and English, checked against the page's existing guide
// so nothing repeats it. No new features, scores or mechanics are
// claimed, no counts/bylines/labels, no indexation change.
// Rendered under the game by src/pages/games/GameGuide.tsx.

import type { ThinGuide } from './thinLane4Guides';

export const SEO_THIN_NEXT_GAME_GUIDES: Record<string, ThinGuide> = {
  suika: {
    headingBn: 'শৃঙ্খল মিলন আর স্তূপের আকার সামলানো',
    headingEn: 'Chain merges and shaping the pile',
    paragraphsBn: [
      'সুইকায় সবচেয়ে বেশি জায়গা বাঁচে শৃঙ্খল মিলনে: একটি মিলন থেকে তৈরি বড় ফলটি পাশের একই ফলের গায়ে পড়ে আবার মিলে গেলে এক ফেলাতেই দুই ধাপ এগিয়ে যাওয়া যায়। এমন শৃঙ্খল ঘটাতে ফল ফেলার আগে ভাবুন মিলনের পর নতুন ফলটি কোথায় গিয়ে থামবে — তার ঠিক পাশে একই আকারের ফল থাকলে শৃঙ্খল প্রায় নিশ্চিত। এলোমেলো ফেললে এই সুযোগগুলো চোখেই পড়ে না।',
      'স্তূপের আকারও পরিকল্পনার অংশ। মাঝখানে গর্ত বা খাঁজ থাকলে ছোট ফল সেখানে আটকে যায় এবং বের করা যায় না; তার বদলে একদিকে ঢালু পৃষ্ঠ রাখলে ফল গড়িয়ে নিজের জায়গায় বসে। ফল পড়ার পর এক মুহূর্ত অপেক্ষা করুন — ফলগুলো নড়াচড়া থামার আগেই পরেরটি ফেললে ধাক্কায় সাজানো স্তূপ ভেঙে যেতে পারে, বিশেষ করে উঁচু স্তূপের ক্ষেত্রে এই ধৈর্যটাই রক্ষা করে।',
      'স্তূপ বিপজ্জনক উঁচু হয়ে গেলে লক্ষ্য বদলে ফেলুন: তখন বড় ফল বানানোর চেষ্টা ছেড়ে যেকোনো মিলন ঘটিয়ে জায়গা খালি করাই প্রথম কাজ। ছোট ফলগুলো যেখানে মিলতে পারে সেখানেই ফেলুন, এমনকি তা আপনার সাজানো ক্রম ভাঙলেও। জায়গা ফিরে এলে আবার শৃঙ্খলার দিকে ফিরুন — সংকটে ক্রম ধরে রাখতে গিয়েই বেশিরভাগ খেলা শেষ হয়।',
    ],
    paragraphsEn: [
      'The most space in Suika is saved by chain merges: when a newly merged fruit lands against another fruit of the same size and merges again, one drop advances you two stages. To set up a chain, picture where the merged fruit will settle before you drop — if a matching fruit waits right beside that spot, the chain is almost certain. Dropping at random means these chances never even register.',
      'The shape of the pile is part of the plan too. A hollow or notch in the middle traps small fruit where it can never be retrieved, while a gently sloped surface lets fruit roll into place. Wait a moment after each drop as well — dropping the next fruit while the pile is still shifting can knock a careful arrangement apart, and on a tall pile that patience is what saves the run.',
      'When the pile grows dangerously high, change your goal: stop chasing big fruit and make any merge at all to free space. Drop small fruit wherever it can merge, even if that breaks your tidy ordering. Once space returns, go back to order — most games end because a player defended a neat layout during a crisis instead of clearing room.',
    ],
    bulletsBn: [
      'ফেলার আগে ভাবুন মিলনের পর নতুন ফল কোথায় থামবে — পাশে একই ফল থাকলে শৃঙ্খল হবে।',
      'মাঝখানে গর্ত রাখবেন না; ঢালু পৃষ্ঠে ফল গড়িয়ে জায়গায় বসে।',
      'ফল থামার আগেই পরেরটি ফেলবেন না, ধাক্কায় স্তূপ ভাঙে।',
      'সংকটে ক্রম ছেড়ে যেকোনো মিলনে জায়গা খালি করুন।',
    ],
    bulletsEn: [
      'Picture where the merged fruit will settle — a matching neighbour means a chain.',
      'Avoid hollows in the middle; a slope lets fruit roll into place.',
      'Let the pile settle before dropping the next fruit.',
      'In a crisis, abandon order and merge anything to free space.',
    ],
  },
  'spend-billionaire-money': {
    headingBn: 'শূন্যের হিসাব: অঙ্কটা আসলে কত বড়',
    headingEn: 'Counting the zeros: how big the sum really is',
    paragraphsBn: [
      'এই খেলার আসল শিক্ষা শূন্যের হিসাব। একশো বিলিয়ন মানে একের পরে এগারোটি শূন্য; এক বিলিয়ন খরচ করলেও মোটের মাত্র এক শতাংশ যায়। কেনার সময় প্রতিটি জিনিসের দামকে মোট অর্থের শতাংশে ভাবুন — যে জিনিস দেখতে অসম্ভব দামি মনে হয়, সেটিও হয়তো মোটের এক শতাংশেরও কম। এই শতাংশের চোখ তৈরি হলেই বোঝা যায় কেন টাকা শেষ করা এত কঠিন।',
      'তুলনার জন্য অনুপাত ব্যবহার করুন: একটি জিনিসের দামে আরেকটি কয়টি কেনা যায়, সেই হিসাব মাথায় করলে বড় সংখ্যা আর ভয়ংকর লাগে না। যেমন দশ মিলিয়নের জিনিস এক বিলিয়নের এক শতাংশ — অর্থাৎ একশোটি কিনলেই তবে এক বিলিয়ন হয়। খেলতে খেলতে মিলিয়ন আর বিলিয়নের পার্থক্য হাতে-কলমে পরিষ্কার হয়ে যায়, যা শুধু সংজ্ঞা মুখস্থ করে হয় না।',
      'রসিদ পড়ার সময় খাত অনুযায়ী ভাগ করুন: যানবাহনে কত, সম্পত্তিতে কত, বিলাসিতায় কত। তারপর নিজের মাসের খরচের খাতগুলোর সঙ্গে তুলনা করুন — অনুপাতের দিক থেকে দুটোই একই রকম হিসাব, শুধু শূন্যের সংখ্যা আলাদা। বাজেট বোঝার এই অভ্যাস, অর্থাৎ মোটের কত শতাংশ কোন খাতে যাচ্ছে তা জানা, ব্যক্তিগত অর্থ ব্যবস্থাপনারও মূল ভিত্তি।',
    ],
    paragraphsEn: [
      'The real lesson of this game is counting zeros. One hundred billion is a one followed by eleven zeros; spending a whole billion removes only one percent of the total. While shopping, think of each price as a percentage of the whole sum — an item that looks impossibly expensive may still be under one percent. Once you see prices that way, it becomes clear why the money is so hard to finish.',
      'Use ratios for comparison: working out how many of one item a single other item could buy makes large numbers stop feeling frightening. A ten-million item, for example, is one percent of a billion, so it takes a hundred of them to make one billion. Playing makes the difference between a million and a billion concrete in a way that memorising definitions never does.',
      'When reading the receipt, split it by category: how much went on vehicles, how much on property, how much on luxuries. Then compare it with the categories of your own monthly spending — proportionally it is the same kind of accounting, only the number of zeros differs. Knowing what percentage of a total goes to each category is also the foundation of personal money management.',
    ],
    bulletsBn: [
      'এক বিলিয়ন খরচ মানেও মোটের মাত্র এক শতাংশ গেছে।',
      'প্রতিটি দামকে মোট অর্থের শতাংশে ভাবুন।',
      'অনুপাতে তুলনা করুন — একটির দামে আরেকটি কয়টি হয়।',
      'রসিদ খাত অনুযায়ী ভাগ করে নিজের বাজেটের সঙ্গে মেলান।',
    ],
    bulletsEn: [
      'Spending a billion still removes only one percent of the total.',
      'Think of every price as a percentage of the whole sum.',
      'Compare by ratio — how many of one item buys another.',
      'Split the receipt by category and compare with your own budget.',
    ],
  },
  'password-game': {
    headingBn: 'অংশে ভাগ করে পাসওয়ার্ড সাজানো',
    headingEn: 'Building the password in sections',
    paragraphsBn: [
      'নিয়মের সংখ্যা বাড়লে পাসওয়ার্ডটিকে মনে মনে অংশে ভাগ করে নিন: একটি অংশ শব্দের জন্য, একটি অংশ অঙ্কের জন্য, আর শেষের অংশ বদলানোর জন্য। কোন অংশ কোন নিয়ম সামলাচ্ছে তা জানা থাকলে নতুন নিয়ম এলে পুরো পাসওয়ার্ড না ঘেঁটে শুধু সংশ্লিষ্ট অংশটুকু বদলালেই হয়। অংশগুলোর সীমানা মনে রাখাই এখানে আসল কৌশল — সীমানা গুলিয়ে গেলেই এক নিয়ম ঠিক করতে গিয়ে আরেকটি ভাঙে।',
      'বদলানোর আগে ভাবুন কোন নিয়মগুলো ওই অক্ষরের ওপর নির্ভর করে। একটি অক্ষর একই সঙ্গে শব্দের অংশ, রোমান সংখ্যা আর যোগফলের অঙ্ক হতে পারে — তাকে বদলালে তিনটি নিয়ম একসঙ্গে নড়ে। তাই প্রতিবার একটি মাত্র বদল করে ফল দেখুন; একসঙ্গে অনেক বদল করলে কোন বদলে কোন নিয়ম ভাঙল তা বোঝা যায় না, আর সমাধান আরও দূরে সরে যায়।',
      'আটকে গেলে পাসওয়ার্ডটি কাগজে বা মনে অংশ ধরে ধরে লিখে নিন এবং প্রতিটি নিয়মের পাশে টিক দিন কোন অংশ তা পূরণ করছে। যে নিয়মের কোনো অংশ নেই, সেটাই আপনার পরের কাজ; যে অংশ একাধিক নিয়ম সামলাচ্ছে, সেটি সবচেয়ে সাবধানে বদলাতে হবে। এই পদ্ধতিগত ভাগাভাগি শুধু খেলায় নয়, যেকোনো জটিল শর্তের সমস্যা সমাধানেও কাজে লাগে।',
    ],
    paragraphsEn: [
      'As the rules pile up, divide the password into sections in your mind: one section for words, one for digits, and a final section kept free for adjustments. When you know which section serves which rule, a new rule means editing only the relevant section instead of stirring the whole password. Remembering where the boundaries are is the real technique — once boundaries blur, fixing one rule breaks another.',
      'Before editing, consider which rules depend on that character. A single character can be part of a word, a Roman numeral and a digit in the sum all at once — changing it moves three rules together. So make one change at a time and observe the result; changing many things at once hides which edit broke which rule, and the solution drifts further away.',
      'When stuck, write the password out section by section, on paper or in your head, and tick which section satisfies each rule. A rule with no section is your next job; a section serving several rules is the one to edit most carefully. This systematic division helps beyond the game, in any problem where many conditions must hold at the same time.',
    ],
    bulletsBn: [
      'শব্দ, অঙ্ক আর বদলানোর অংশ আলাদা রাখুন, সীমানা মনে রাখুন।',
      'একটি অক্ষর একাধিক নিয়মে কাজ করতে পারে — বদলের আগে ভাবুন।',
      'একবারে একটি মাত্র বদল করুন, ফল দেখে পরের ধাপ নিন।',
      'কোন অংশ কোন নিয়ম সামলাচ্ছে, টিক দিয়ে মিলিয়ে নিন।',
    ],
    bulletsEn: [
      'Keep word, digit and adjustment sections separate, and remember the boundaries.',
      'One character can serve several rules — think before editing it.',
      'Make one change at a time and observe the result.',
      'Tick off which section satisfies each rule to find the gap.',
    ],
  },
  '2048': {
    headingBn: 'খালি ঘর গোনা আর শিকল সাজানো',
    headingEn: 'Counting empty cells and building the chain',
    paragraphsBn: [
      'ছকের অবস্থা বিচারের সবচেয়ে সহজ মাপকাঠি খালি ঘরের সংখ্যা। খালি ঘর বেশি মানেই চালের স্বাধীনতা বেশি; খালি ঘর দুই-তিনে নেমে এলে প্রতিটি চালই ঝুঁকির। তাই বড় মিলনের লোভে খালি ঘর কমিয়ে ফেলবেন না — মাঝে মাঝে ছোট টাইল মিলিয়ে ঘর খালি করা বড় টাইল বানানোর চেয়েও জরুরি, কারণ ঘর না থাকলে বড় টাইলও আটকে যায়।',
      'টাইলগুলোকে সাপের মতো শিকলে সাজান: সবচেয়ে বড় টাইল কোণে, তার পাশে দ্বিতীয় বড়, তারপর ক্রমে ছোট হতে হতে পরের সারিতে উল্টো দিকে। এই শিকল ঠিক থাকলে নতুন টাইল এলেই ধাপে ধাপে মিলন ঘটে এবং শিকল নিজে থেকেই গুছিয়ে আসে। শিকলের মাঝখানে হঠাৎ বড় টাইল ঢুকে গেলে সেটি সরানোই প্রথম কাজ, নইলে পুরো ক্রম আটকে থাকে।',
      'বাধ্য হয়ে উল্টো দিকে চাল দিতে হলে আগেই পরের চালের পরিকল্পনা রাখুন: কোন চাল দিলে বড় টাইল আবার কোণে ফিরবে, তা ভেবে তারপর চাল দিন। আতঙ্কে পরপর চাল দিলে ছক ছড়িয়ে পড়ে। প্রতিটি চালের আগে এক মুহূর্ত থেমে খালি ঘর গুনুন আর শিকলটা দেখুন — এই দুই সেকেন্ডের বিরতিই দীর্ঘ খেলা আর দ্রুত হারের মধ্যে পার্থক্য গড়ে দেয়।',
    ],
    paragraphsEn: [
      'The simplest measure of your board is the number of empty cells. Many empty cells mean freedom of movement; when empties fall to two or three, every move is a risk. So do not sacrifice empty cells chasing a big merge — sometimes merging small tiles to free space matters more than building a large tile, because with no room even the largest tile is trapped.',
      'Arrange the tiles in a snake-like chain: the largest tile in the corner, the second largest beside it, then decreasing along the row and continuing back along the next row in reverse. With the chain intact, each new tile triggers step-by-step merges and the board tidies itself. If a large tile suddenly lands in the middle of the chain, moving it out is the first job, or the whole order jams.',
      'When forced to move in the wrong direction, plan the recovery move before you commit: decide which following move returns the large tile to its corner, then play. Panic moves in a row scatter the board. Pause a moment before each move to count empty cells and check the chain — that two-second pause is the difference between a long game and a quick loss.',
    ],
    bulletsBn: [
      'খালি ঘর গুনুন — দুই-তিনে নামলেই প্রতিটি চাল ঝুঁকির।',
      'বড় মিলনের লোভে খালি ঘর বিসর্জন দেবেন না।',
      'টাইল সাপের শিকলে সাজান, মাঝখানে বড় টাইল ঢুকলে আগে সরান।',
      'বাধ্য চালের আগে ফেরার চালের পরিকল্পনা রাখুন।',
    ],
    bulletsEn: [
      'Count empty cells — at two or three, every move is a risk.',
      'Do not sacrifice empty space chasing a big merge.',
      'Keep tiles in a snake chain; clear a large tile from its middle first.',
      'Plan the recovery move before a forced move.',
    ],
  },
  sudoku: {
    headingBn: 'লুকানো একক আর সম্ভাব্য সংখ্যা ছাঁটাই',
    headingEn: 'Hidden singles and trimming candidates',
    paragraphsBn: [
      'সহজ ধাঁধা পার হলে দুটি কৌশল সবচেয়ে বেশি কাজে দেয়। প্রথমটি লুকানো একক: কোনো সারি, কলাম বা বাক্সে একটি সংখ্যা বসার মতো জায়গা যদি একটাই থাকে, অন্য ঘরগুলোতে অনেক সম্ভাবনা থাকলেও সেই সংখ্যাটি সেখানেই বসবে। দ্বিতীয়টি জোড়া চেনা: দুটি ঘরে যদি একই দুটি সম্ভাব্য সংখ্যাই থাকে, তবে ওই সারির বাকি ঘর থেকে সেই দুটি সংখ্যা বাদ দেওয়া যায়।',
      'প্রতিটি সংখ্যা বসানোর পর সঙ্গে সঙ্গে সংশ্লিষ্ট সারি, কলাম ও বাক্সের সম্ভাব্য তালিকা থেকে সেই সংখ্যাটি মুছে ফেলুন। এই ছাঁটাই নিয়মিত না করলে তালিকা পুরোনো হয়ে যায় এবং ভুল সিদ্ধান্ত আসে। ছাঁটাইয়ের পর প্রায়ই নতুন লুকানো একক বেরিয়ে আসে — অর্থাৎ প্রতিটি সমাধান পরের সমাধানের পথ খুলে দেয়, ধাঁধা তখন ধাপে ধাপে নিজে থেকেই খুলতে থাকে।',
      'কঠিন ধাঁধায় এক জায়গায় আটকে গেলে অন্য ব্যান্ডে যান: ওপরের তিন সারি শেষ হলে মাঝের বা নিচের অংশে কাজ করুন। একই সংখ্যার অবস্থান বিভিন্ন বাক্সে মিলিয়ে দেখলে প্রায়ই একটি বাক্সে তার জায়গা নির্দিষ্ট হয়ে যায়। ধৈর্য ধরে এই পদ্ধতিতে এগোলে অনুমান ছাড়াই প্রায় সব ধাঁধা শেষ করা যায়, আর যুক্তির এই অভ্যাস গণিতের প্রমাণভিত্তিক প্রশ্নেও সরাসরি কাজে লাগে।',
    ],
    paragraphsEn: [
      'Beyond easy puzzles, two techniques do most of the work. The first is the hidden single: if a digit has only one possible cell in a row, column or box, it belongs there even when other cells hold many candidates. The second is spotting pairs: if two cells contain exactly the same two candidates, those two digits can be removed from every other cell in that row.',
      'After placing each digit, immediately erase it from the candidate lists of the related row, column and box. Skipping this trimming leaves stale lists that lead to wrong decisions. Trimming often reveals a new hidden single — each solution opens the path to the next, and the puzzle begins to unfold step by step on its own.',
      'On a hard puzzle, when one area stalls, move to another band: finish the top three rows, then work the middle or bottom section. Comparing where the same digit sits across different boxes often fixes its place in one of them. With patience, this method finishes nearly every puzzle without guessing, and the reasoning habit serves proof-based maths questions directly.',
    ],
    bulletsBn: [
      'লুকানো একক খুঁজুন — একটাই জায়গা থাকলে সংখ্যাটি সেখানেই বসবে।',
      'একই দুটি সম্ভাবনার জোড়া পেলে বাকি ঘর থেকে সেগুলো বাদ দিন।',
      'সংখ্যা বসিয়েই সারি-কলাম-বাক্সের তালিকা থেকে তা মুছুন।',
      'এক অংশে আটকালে অন্য ব্যান্ডে যান, জোর করে অনুমান নয়।',
    ],
    bulletsEn: [
      'Hunt hidden singles — one possible cell means the digit belongs there.',
      'A matching candidate pair removes those digits from the rest of the row.',
      'Erase each placed digit from row, column and box candidate lists at once.',
      'When one band stalls, work another instead of guessing.',
    ],
  },
  'amar-jibon': {
    headingBn: 'ফেরতের হিসাব করে বিনিয়োগ বাছাই',
    headingEn: 'Choosing investments by payback time',
    paragraphsBn: [
      'কোন উন্নতিতে টাকা ঢালবেন তা ঠিক করতে ফেরতের সময় হিসাব করুন: খরচকে প্রতি ধাপের বাড়তি আয় দিয়ে ভাগ করলেই বোঝা যায় কত সময়ে টাকাটি উঠে আসবে। যে উন্নতির ফেরত দ্রুত, সেটি আগে নিলে সেই বাড়তি আয় দিয়েই পরের উন্নতি কেনা যায়। শুধু বড় আয়ের অঙ্ক দেখে সিদ্ধান্ত নিলে অনেক সময় দামি কিন্তু ধীর ফেরতের জিনিসে টাকা আটকে যায়।',
      'শুরুতে একটি-দুটি আয়ের উৎসে মনোযোগ দিন, কারণ ছড়িয়ে বিনিয়োগ করলে কোনোটিই দ্রুত বড় হয় না। তবে মাঝপথে পৌঁছে উৎস বাড়ানো জরুরি: একটি উৎসের আয় সীমায় পৌঁছালে পরের ধাপের জন্য দ্বিতীয় উৎসই গতি ধরে রাখে। কখন মনোযোগ আর কখন ছড়ানো — এই সময়ের বিচারই অভিজ্ঞ খেলোয়াড়কে আলাদা করে।',
      'বড় ধাপের আগে কিছু টাকা হাতে রাখুন। বাড়ি বা পরিবারের ধাপে হঠাৎ খরচ এলে হাতে টাকা না থাকলে আয়ের উৎস বিক্রি বা থামাতে হতে পারে, তাতে পুরো গতি ভেঙে পড়ে। বাস্তব জীবনেও একই নীতি: বিনিয়োগের ফেরত হিসাব করা, আয়ের উৎস একটিতে সীমাবদ্ধ না রাখা, আর জরুরি তহবিল রাখা — এই তিন অভ্যাসই আর্থিক নিরাপত্তার ভিত্তি।',
    ],
    paragraphsEn: [
      'To decide where to put money, calculate the payback time: divide the cost by the extra income it brings each step, and you know how long until the money returns. Taking fast-payback upgrades first means their extra income funds the next upgrade. Judging only by the size of the income figure often traps money in expensive purchases that pay back slowly.',
      'Early on, focus on one or two income sources, because spreading investment thinly means none of them grows quickly. Midway, though, adding sources becomes essential: when one source reaches its limit, a second source is what keeps momentum going. Knowing when to focus and when to spread is what separates experienced players.',
      'Keep some cash in hand before a big stage. If a home or family milestone brings sudden costs and no cash is available, an income source may have to be sold or paused, breaking your whole momentum. Real life follows the same principles: calculate payback, avoid relying on a single income source, and keep an emergency fund — these three habits are the basis of financial security.',
    ],
    bulletsBn: [
      'খরচকে বাড়তি আয় দিয়ে ভাগ করে ফেরতের সময় হিসাব করুন।',
      'দ্রুত ফেরতের উন্নতি আগে নিন, তার আয়ে পরেরটি কিনুন।',
      'শুরুতে মনোযোগ, মাঝপথে আয়ের উৎস বাড়ান।',
      'বড় ধাপের আগে হাতে কিছু টাকা রাখুন।',
    ],
    bulletsEn: [
      'Divide cost by extra income to find the payback time.',
      'Take fast-payback upgrades first and fund the next from their income.',
      'Focus early, then add income sources midway.',
      'Keep cash in hand before a big life stage.',
    ],
  },
  wordle: {
    headingBn: 'অক্ষরের অবস্থান আর বাদ দেওয়ার চাল',
    headingEn: 'Letter positions and the elimination guess',
    paragraphsBn: [
      'ইংরেজি শব্দে অক্ষরের অবস্থানের নিজস্ব ধরন আছে: S, E, A, R প্রায়ই শেষে আসে, স্বরবর্ণ সাধারণত মাঝখানে থাকে, আর Q এলে পাশে প্রায় সবসময় U থাকে। হলুদ অক্ষর পেলে ভাবুন সেটি শব্দের কোন অংশে স্বাভাবিকভাবে বসে — যেমন T শেষে বা মাঝে দুই জায়গাতেই হতে পারে, কিন্তু E শুরুতে তুলনামূলক কম আসে। অবস্থানের এই ধারণা সম্ভাব্য শব্দের তালিকা দ্রুত ছোট করে দেয়।',
      'কখনো এমন অবস্থা আসে যেখানে একটি জায়গা বদলালেই অনেক শব্দ হতে পারে — যেমন শেষ চার অক্ষর মিলে গেছে, প্রথম অক্ষরেই পার্থক্য। তখন একটা একটা করে অনুমান করলে চেষ্টা শেষ হয়ে যেতে পারে; তার বদলে এমন একটি শব্দ দিন যাতে সম্ভাব্য প্রথম অক্ষরগুলোর কয়েকটি একসঙ্গে পরীক্ষা হয়। এই বাদ দেওয়ার চাল সরাসরি জিতিয়ে দেয় না, কিন্তু পরের চেষ্টাকে নিশ্চিত করে তোলে।',
      'দ্বিতীয় অনুমানে প্রথমটির সঙ্গে মিল নেই এমন অক্ষর ব্যবহার করুন, যাতে মোট দশটি আলাদা অক্ষরের তথ্য পাওয়া যায়। দুটি অনুমানের পর সাধারণত হাতে গোনা কয়েকটি শব্দই বাকি থাকে। প্রতিটি খেলার পর কোন অক্ষরগুলো কাজে লাগল তা মনে রাখলে নিজের শুরুর শব্দজোড়া ধীরে ধীরে নিখুঁত হয়, আর ইংরেজি শব্দের গঠন সম্পর্কে ধারণাও গভীর হয়।',
    ],
    paragraphsEn: [
      'English words have positional habits: S, E, A and R often end words, vowels usually sit in the middle, and Q is almost always followed by U. When a letter turns yellow, ask where it naturally belongs — T can sit at the end or in the middle, while E starts words comparatively rarely. This sense of position shrinks the list of possible words quickly.',
      'Sometimes many words differ by a single slot — the last four letters match and only the first letter varies. Guessing them one by one can exhaust your attempts; instead, play a word that tests several of the possible first letters at once. This elimination guess does not win directly, but it makes the next guess certain.',
      'Make your second guess use letters that do not overlap with the first, so together they give information about ten different letters. After two such guesses, usually only a handful of words remain. Noting which letters proved useful after each game gradually perfects your opening pair, and deepens your feel for how English words are built.',
    ],
    bulletsBn: [
      'অক্ষরের স্বাভাবিক অবস্থান ভাবুন — S, E, A, R প্রায়ই শেষে আসে।',
      'Q এলে পাশে U খুঁজুন, স্বরবর্ণ সাধারণত মাঝখানে থাকে।',
      'এক জায়গায় অনেক সম্ভাবনা থাকলে বাদ দেওয়ার চাল দিন।',
      'দ্বিতীয় অনুমানে নতুন অক্ষর ব্যবহার করে দশটি অক্ষরের তথ্য নিন।',
    ],
    bulletsEn: [
      'Think about natural letter positions — S, E, A, R often end words.',
      'Look for U beside Q; vowels usually sit in the middle.',
      'When one slot has many options, play an elimination guess.',
      'Use fresh letters in the second guess to cover ten letters.',
    ],
  },
};

export function seoThinNextGameGuideBySlug(slug: string): ThinGuide | undefined {
  return SEO_THIN_NEXT_GAME_GUIDES[slug];
}
