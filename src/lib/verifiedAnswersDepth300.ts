// Eduvelto — Answers depth additions, 300-word round (22 Dec 2026,
// thin-300plus lane 1).
//
// Audit basis (main-content words: question + answer paragraphs +
// details + warning + uncertainty, per language — the definition
// verifiedAnswers.test.ts guards use): after the lane-2 batch
// (commit 459f4af4), 55 indexable answers remained at 250-299
// Bangla words and 8 of them were also under 300 English words.
// This file adds one original, page-specific practical paragraph
// (bn + en) to each of those 55, lifting every indexable answer
// to at least 300 words in both languages.
//
// Two entries instead REPLACE a paragraph that merely restated
// the earlier answer in other words (measured near-duplicate):
// stop-nosebleed and set-up-new-wi-fi-router-home (second
// paragraph in both). Those carry two or three new paragraphs so
// the page still clears 300 words after the duplicated text is
// removed.
//
// The 41 noindex thin answers are untouched: they are held out
// of the index for weak sources as well as thinness, and no
// indexation change is made during the AdSense review.
//
// No new fees, dates, limits or eligibility claims are
// introduced: additions are worked examples, checklists and
// mistake-avoidance guidance that follow from the answer
// already on the page. Rules that can change are pointed back
// to the official source already cited by each answer.

export interface AnswerDepth300Addition {
  /** New paragraphs appended, or substituted when replaceIndex is set. */
  bn: string[];
  en: string[];
  /** Zero-based paragraph index to replace instead of appending. */
  replaceIndex?: number;
}

export const ANSWER_DEPTH_300: Record<string, AnswerDepth300Addition> = {
  'salary-requirements-interview': {
    bn: [
      'প্রশ্নটি সাক্ষাৎকারের শুরুতেই এলে সংখ্যা না বলে আলোচনাটি পিছিয়ে দেওয়ার একটি ভদ্র উপায় হলো পদের কাজ সম্পর্কে আগে জানতে চাওয়া: দায়িত্ব কতটা, দল কত বড়, কাজের সময় কেমন। এই তথ্য জানলে আপনার পরিসরটি যুক্তিসংগত হয় এবং নিয়োগকর্তাও বোঝেন আপনি শুধু টাকার কথা ভাবছেন না। পরিসর বলার সময় নিচের অঙ্কটি এমন রাখুন যাতে সেই বেতনেও চাকরিটি নিতে আপনার আপত্তি না থাকে, কারণ নিয়োগকর্তা সাধারণত নিচের দিকটাই ধরে প্রস্তাব দেন। একই সঙ্গে নিজের বর্তমান আয় নিয়ে অতিরঞ্জন করবেন না; বেতনের কাগজ চাইলে সত্য তথ্যই দেখাতে হবে।',
    ],
    en: [
      'If the question comes early in the interview, a polite way to postpone the number is to ask about the job first: how wide the responsibilities are, how large the team is, and what the working hours look like. With that information your range sounds reasoned, and the employer sees that money is not your only concern. When you do give a range, set the lower figure at a level you would genuinely accept, because employers usually build their offer around the bottom of the range. At the same time, do not exaggerate your current income; if salary documents are asked for, only the true figure can be shown.',
    ],
  },
  'create-strong-password': {
    bn: [
      'বাস্তবে কোন অ্যাকাউন্টকে সবচেয়ে বেশি সুরক্ষা দেবেন, সেই ক্রম ঠিক করুন: প্রথমে মূল ইমেইল, কারণ অন্য সব অ্যাকাউন্টের পাসওয়ার্ড বদলের লিংক সেখানেই আসে; তারপর মোবাইল ব্যাংকিং ও ব্যাংকের অ্যাপ; তারপর সামাজিক মাধ্যম। এই তিন স্তরে আলাদা লম্বা পাসফ্রেজ ও দুই ধাপে যাচাই থাকলে বাকি অ্যাকাউন্টগুলোর ঝুঁকি অনেক কমে যায়। পাসফ্রেজ বাছাইয়ের সময় নিজের জীবনের সঙ্গে যুক্ত শব্দ এড়িয়ে চলুন — প্রিয় দলের নাম, জন্মস্থান বা পোষা প্রাণীর নাম সামাজিক মাধ্যম থেকেই অনুমান করা যায়। এলোমেলো শব্দ বেছে নেওয়ার সহজ উপায় হলো বইয়ের যেকোনো পাতা খুলে চোখে পড়া কয়েকটি অসম্পর্কিত শব্দ জুড়ে দেওয়া।',
    ],
    en: [
      'Decide in practice which accounts deserve the strongest protection, in this order: first your main email, because password-reset links for every other account arrive there; then mobile banking and banking apps; then social media. If these three layers have separate long passphrases and two-step verification, the risk to your remaining accounts falls sharply. When choosing a passphrase, avoid words tied to your own life — a favourite team, birthplace or pet name can be guessed from social media. An easy way to pick random words is to open a book at any page and join a few unrelated words that catch your eye.',
    ],
  },
  'lose-weight-fast': {
    bn: [
      'প্রথম দুই সপ্তাহে ওজন দ্রুত কমতে দেখলে উৎসাহ বাড়ে, কিন্তু সেই কমার বড় অংশ পানি; এরপর গতি ধীর হওয়াটাই স্বাভাবিক এবং তখনই অনেকে হাল ছেড়ে দেন। এই পর্যায়ে ওজনের পাশাপাশি কোমরের মাপ ও জামার ফিট দেখুন — ওজন একই থাকলেও মাপ কমতে পারে। খাবারের ক্ষেত্রে একটি সহজ কৌশল হলো প্লেট ছোট করা ও দ্বিতীয়বার নেওয়ার আগে দশ মিনিট অপেক্ষা করা, কারণ পেট ভরার সংকেত মস্তিষ্কে পৌঁছাতে সময় লাগে। রাতে ঘুম কম হলে পরদিন ক্ষুধা ও মিষ্টি খাওয়ার ইচ্ছা বাড়ে, তাই ওজন কমানোর পরিকল্পনায় ঘুমের সময়টাও লিখে রাখুন।',
    ],
    en: [
      'Weight often drops quickly in the first two weeks, which is encouraging, but much of that loss is water; a slower pace afterwards is normal, and that is exactly when many people give up. At that stage, watch your waist measurement and how clothes fit alongside the scale — measurements can shrink even when weight stays the same. A simple food tactic is to use a smaller plate and wait ten minutes before taking a second helping, because the fullness signal takes time to reach the brain. Short sleep also increases next-day hunger and cravings for sweet food, so write your sleep time into the weight-loss plan as well.',
    ],
  },
  'pack-week-long-trip-carry-on': {
    bn: [
      'ব্যাগ গোছানোর সময় ফেরার পথের কথাও ভাবুন: যাওয়ার সময় ব্যাগ একদম ঠাসা থাকলে ফেরার সময় কেনাকাটা বা ধোয়া কাপড় রাখার জায়গা থাকবে না, তাই এক পঞ্চমাংশ জায়গা ফাঁকা রাখুন। নোংরা কাপড়ের জন্য একটি আলাদা পাতলা ব্যাগ রাখলে পরিষ্কার কাপড়ে গন্ধ লাগে না। তরল জিনিসের বোতলগুলো একটি স্বচ্ছ জিপ ব্যাগে রাখুন যাতে নিরাপত্তা চেকে আলাদা করে বের করতে সুবিধা হয়, আর বোতলের মুখে টেপ লাগালে চাপে তরল ছিটকে পড়ে না। সবচেয়ে জরুরি কাগজ ও ওষুধ ব্যাগের বাইরের পকেটে নয়, নিজের কাছে আলাদা ছোট পাউচে রাখুন — ক্যারি-অন কখনো কখনো গেটে চেক-ইন করতে বলা হতে পারে।',
    ],
    en: [
      'While packing, think about the return journey too: if the bag is completely stuffed on the way out, there will be no room for purchases or laundry on the way back, so leave about a fifth of the space free. A separate thin bag for dirty clothes keeps smells away from clean ones. Put liquid bottles in one clear zip bag so they are easy to take out at security, and tape over bottle caps so pressure changes do not make them leak. Keep your most important documents and medicines not in the outer pocket but in a small pouch on your person — a carry-on can occasionally be taken for gate check-in.',
    ],
  },
  'safe-use-public-wi-fi-banking': {
    bn: [
      'একটি সাধারণ ভুল ধারণা হলো পাসওয়ার্ড দেওয়া ওয়াই-ফাই মানেই নিরাপদ; ক্যাফের দেয়ালে লেখা পাসওয়ার্ড সব গ্রাহকই জানেন, তাই একই নেটওয়ার্কে থাকা অন্য কেউও আপনার ডিভাইসের দিকে নজর রাখতে পারেন। আরেকটি ঝুঁকি হলো নকল লগইন পেজ: কিছু পাবলিক নেটওয়ার্ক যুক্ত হওয়ার পর একটি পেজ খোলে, সেখানে ব্যাংক বা ইমেইলের পাসওয়ার্ড চাইলে কখনোই দেবেন না — আসল নেটওয়ার্ক শুধু শর্ত মেনে নেওয়ার বোতাম দেখায়। জরুরি লেনদেনের ক্ষেত্রে ব্যাংকের নিজস্ব অ্যাপ ব্যবহার করা ব্রাউজারের চেয়ে নিরাপদ, কারণ অ্যাপ সরাসরি ব্যাংকের সার্ভারের সঙ্গে যুক্ত হয়। কাজ শেষে অ্যাপ থেকে লগআউট করে ফেলুন, শুধু বন্ধ করে রাখলেই হবে না।',
    ],
    en: [
      'A common misconception is that a password-protected Wi-Fi must be safe; the password written on a cafe wall is known to every customer, so someone else on the same network can still watch your device. Another risk is the fake login page: some public networks open a page after connecting, and if it asks for your bank or email password, never enter it — a genuine network only shows a button to accept the terms. For urgent transactions, the bank\'s own app is safer than a browser because the app connects directly to the bank server. When you finish, log out of the app properly instead of merely closing it.',
    ],
  },
  'requirements-commonwealth-scholarship': {
    bn: [
      'আবেদনের আগে নিজের যোগ্যতা একটি তালিকা ধরে যাচাই করুন: ডিগ্রির ফল শর্ত অনুযায়ী আছে কি না, রেফারেন্স দেবেন এমন শিক্ষকদের সঙ্গে আগে থেকে কথা বলা হয়েছে কি না, আর পছন্দের কোর্সটি অনুমোদিত তালিকায় আছে কি না। ডেভেলপমেন্ট ইমপ্যাক্ট বক্তব্যে শুধু নিজের উন্নতির কথা না লিখে দেশে ফিরে কোন নির্দিষ্ট সমস্যায়, কোন প্রতিষ্ঠান বা ক্ষেত্রে কাজ করবেন তা পরিষ্কার করুন — নির্বাচকরা এই অংশেই প্রার্থীদের আলাদা করেন। ইংরেজি ভাষার প্রমাণ লাগবে কি না তা কোর্স ও বিশ্ববিদ্যালয় অনুযায়ী বদলায়, তাই পছন্দের বিশ্ববিদ্যালয়ের শর্ত আগেভাগে দেখে পরীক্ষার প্রস্তুতি শুরু করুন। শেষ মুহূর্তে জমা দিলে পোর্টালের ভিড়ে আটকে যাওয়ার ঝুঁকি থাকে।',
    ],
    en: [
      'Before applying, check your eligibility against a list: whether your degree result meets the requirement, whether you have already spoken to teachers who will give references, and whether your chosen course is on the approved list. In the development impact statement, do not write only about your own advancement; make clear which specific problem, and in which institution or sector, you will work on after returning home — selectors separate candidates largely on this part. Whether proof of English is needed varies by course and university, so check your chosen university requirements early and start test preparation in time. Submitting at the last moment risks getting stuck in portal traffic.',
    ],
  },
  'make-family-budget': {
    bn: [
      'বাজেট শুরু করার প্রথম মাসে নিখুঁত হিসাব আশা করবেন না; প্রথম মাসের কাজ শুধু তথ্য সংগ্রহ — টাকা আসলে কোথায় যাচ্ছে তা জানা। দ্বিতীয় মাস থেকে সেই তথ্যের ভিত্তিতে প্রতিটি খাতে সীমা বসান। আয় অনিয়মিত হলে, যেমন ব্যবসা বা ফ্রিল্যান্সিংয়ে, সবচেয়ে কম আয়ের মাসটিকে ভিত্তি ধরে বাজেট বানান এবং বাড়তি আয় এলে তা সঞ্চয় বা ঋণ শোধে পাঠান। পরিবারের শিশুদেরও বয়স অনুযায়ী হিসাবের সঙ্গে যুক্ত করুন — নিজের ছোট খরচের টাকা নিজে ভাগ করে চলতে শিখলে তারা বাজেটের মূল ধারণাটি ছোটবেলা থেকেই বোঝে।',
    ],
    en: [
      'Do not expect a perfect budget in the first month; the first month is only for collecting information — learning where the money actually goes. From the second month, set a limit for each category based on that information. If income is irregular, as in business or freelancing, build the budget on your lowest-income month and send any extra income to savings or debt repayment. Involve children in the household accounts according to their age as well — learning to divide and manage their own small spending money teaches them the core idea of budgeting from childhood.',
    ],
  },
  'report-cybercrime-bangladesh': {
    bn: [
      'অভিযোগের ধরন অনুযায়ী জায়গা বাছাই করুন: টাকা চলে গেলে প্রথমে ব্যাংক বা মোবাইল ব্যাংকিংয়ের হেল্পলাইনে জানান, কারণ দ্রুত জানালে লেনদেন আটকানোর সুযোগ থাকে; এরপর থানা বা সাইবার পুলিশে অভিযোগ করুন। ছবি বা ভিডিও ছড়িয়ে দেওয়ার হুমকি থাকলে প্রমাণ মুছতে বলা ব্যক্তির সঙ্গে দর-কষাকষি করবেন না, বরং বার্তাগুলো সংরক্ষণ করে সরাসরি অভিযোগ করুন — টাকা দিলে দাবি সাধারণত বাড়তেই থাকে। অভিযোগের কপি ও নম্বর নিজের কাছে রাখুন এবং তদন্তকারী কর্মকর্তা চাইলে মূল ডিভাইস বা অ্যাকাউন্টের তথ্য দেখাতে প্রস্তুত থাকুন। একই ঘটনায় একাধিক জায়গায় অভিযোগ করলে প্রতিটি অভিযোগের নম্বর আলাদা করে লিখে রাখুন।',
    ],
    en: [
      'Choose where to report according to the type of incident: if money has been taken, inform the bank or mobile banking helpline first, because a quick report gives a chance to freeze the transaction; then file with the police station or cyber police. If someone threatens to spread photos or videos, do not bargain with them over deletion; preserve the messages and report directly — paying usually only increases the demands. Keep a copy and the number of your complaint, and be ready to show the original device or account details if the investigating officer asks. If you report the same incident in several places, write down each complaint number separately.',
    ],
  },
  'plan-trip-budget': {
    bn: [
      'বাজেটের হিসাব করার সময় ছোট খরচগুলো আলাদা করে লিখুন — বিমানবন্দর থেকে হোটেলের যাতায়াত, সিম বা ইন্টারনেট, প্রবেশ ফি, টিপস — কারণ এগুলো যোগ হলে মোটের বড় অংশ হয়ে যায় অথচ পরিকল্পনার সময় চোখে পড়ে না। থাকার জায়গা বাছাইয়ে শুধু রাতের ভাড়া নয়, অবস্থানও হিসাব করুন: দূরে সস্তা হোটেল নিলে প্রতিদিনের যাতায়াত খরচ ও সময় দুটোই বাড়ে। খাবারের ক্ষেত্রে প্রতিদিন একটি বড় খাবার ও বাকি সময় হালকা খাবারের পরিকল্পনা করলে খরচ নিয়ন্ত্রণে থাকে। ফেরার তারিখের জন্য হাতে কিছু টাকা আলাদা রাখুন, যাতে শেষ দিনে জরুরি খরচে ধার করতে না হয়।',
    ],
    en: [
      'When working out the budget, list the small costs separately — transport from the airport to the hotel, a SIM or internet, entry fees, tips — because together they become a large part of the total yet are easy to overlook while planning. When choosing where to stay, count the location as well as the nightly price: a cheaper hotel far away raises both daily transport cost and travel time. For food, planning one main meal a day and lighter meals otherwise keeps spending under control. Keep some money set aside for the return date, so an urgent expense on the last day does not force you to borrow.',
    ],
  },
  'sleep-better': {
    bn: [
      'ঘুমের রুটিন গড়তে হলে ঘুমাতে যাওয়ার সময়ের চেয়ে ঘুম থেকে ওঠার সময়টি স্থির রাখা বেশি কাজের, কারণ সকালের আলো শরীরের ঘড়িকে ঠিক করে দেয়। উঠেই দিনের আলোতে কিছুক্ষণ থাকুন — জানালার পাশে দাঁড়ানো বা বাইরে হাঁটা দুটোই চলে। দিনে ঘুম পেলে লম্বা ঘুম না দিয়ে বিশ-ত্রিশ মিনিটের ছোট ঘুম নিন এবং বিকেলের পর ঘুমাবেন না, নইলে রাতের ঘুম পিছিয়ে যায়। বিছানায় শুয়ে পরদিনের কাজের চিন্তা এলে একটি খাতায় কাজগুলো লিখে রাখুন; মাথা থেকে কাগজে নামিয়ে দিলে চিন্তার ঘূর্ণি কমে এবং ঘুম আসা সহজ হয়।',
    ],
    en: [
      'To build a sleep routine, keeping your wake-up time fixed matters more than the time you go to bed, because morning light sets the body clock. Get into daylight soon after waking — standing by a window or walking outside both work. If you feel sleepy in the daytime, take a short nap of twenty to thirty minutes rather than a long sleep, and do not nap after the afternoon, or night sleep gets pushed later. If thoughts about the next day\'s work keep circling in bed, write the tasks in a notebook; moving them from your head onto paper calms the loop and makes falling asleep easier.',
    ],
  },
  'check-password-has-leaked': {
    bn: [
      'পরীক্ষার ফলাফল পড়ার সময় খেয়াল করুন ফাঁসে শুধু ইমেইল ঠিকানা ছিল, নাকি পাসওয়ার্ডও ছিল — শুধু ইমেইল থাকলে স্প্যাম ও ফিশিং বার্তা বাড়তে পারে, কিন্তু পাসওয়ার্ড থাকলে সঙ্গে সঙ্গে বদলানো জরুরি। ফাঁসের তারিখটিও দেখুন: পাসওয়ার্ড বদলানোর আগের ফাঁস হলে এবং এরপর নতুন আলাদা পাসওয়ার্ড দিয়ে থাকলে ঝুঁকি কম। পরিবারের সদস্যদের ইমেইলও একইভাবে পরীক্ষা করে দিতে পারেন, বিশেষ করে যারা একই পাসওয়ার্ড অনেক জায়গায় ব্যবহার করেন। ফাঁস পাওয়া গেলে সেই সাইটের নামে আসা ইমেইলের লিংকে ক্লিক না করে নিজে ঠিকানা টাইপ করে সাইটে যান, কারণ ফাঁসের খবরকে কাজে লাগিয়ে ফিশিং বার্তাও পাঠানো হয়।',
    ],
    en: [
      'When reading the result, notice whether the breach contained only your email address or the password as well — email alone may bring more spam and phishing, but a leaked password must be changed at once. Check the date of the breach too: if it happened before you changed the password and you have since set a new, unique one, the risk is lower. You can check family members\' email addresses the same way, especially those who reuse one password in many places. If a leak is found, do not click links in emails claiming to be from that site; type the address yourself, because breach news is also used to send phishing messages.',
    ],
  },
  'vpn-should-i-use-one': {
    bn: [
      'কর্মক্ষেত্রের ক্ষেত্রে ছবিটা আলাদা: অফিসের সিস্টেমে ঢুকতে অনেক প্রতিষ্ঠান নিজস্ব VPN ব্যবহার করতে বলে, সেটি তাদের নেটওয়ার্কে নিরাপদে যুক্ত হওয়ার ব্যবস্থা এবং সেক্ষেত্রে অফিসের নির্দেশনাই মানতে হবে। ব্যক্তিগত VPN বাছাই করলে দেখুন সেবাটি কোন দেশের আইনের অধীনে চলে এবং স্বাধীন নিরীক্ষায় তাদের লগিং দাবি যাচাই হয়েছে কি না। একই সঙ্গে মনে রাখুন, VPN চালু থাকলেও ডাউনলোড করা ফাইল বা অ্যাপের ভেতরে থাকা ক্ষতিকর কোড থামে না — অচেনা উৎস থেকে সফটওয়্যার নামানো VPN থাকলেও ঝুঁকিপূর্ণ। সিদ্ধান্ত সহজ: বিশ্বস্ত নেটওয়ার্কে দৈনন্দিন কাজে VPN বাধ্যতামূলক নয়, অচেনা নেটওয়ার্কে সংবেদনশীল কাজে এটি বাড়তি স্তর।',
    ],
    en: [
      'The picture differs at work: many organisations require their own VPN to reach office systems, which is a way of joining their network securely, and in that case the office instructions are what you follow. If you choose a personal VPN, check which country\'s laws the service operates under and whether its logging claims have been verified by an independent audit. Remember too that even with a VPN on, harmful code inside a downloaded file or app is not stopped — installing software from unknown sources stays risky with a VPN. The decision is simple: on a trusted network a VPN is not essential for everyday use; on an unfamiliar network with sensitive work, it is an extra layer.',
    ],
  },
  'how-to-write-cover-letter': {
    bn: [
      'ইমেইলে আবেদন পাঠালে বিষয়ের লাইনে পদের নাম ও নিজের নাম লিখুন, যাতে নিয়োগকর্তা ইনবক্সেই আবেদনটি চিনতে পারেন। কভার লেটারটি ইমেইলের মূল অংশে দেবেন নাকি আলাদা ফাইল হিসেবে জুড়ে দেবেন, তা বিজ্ঞপ্তিতে বলা থাকলে সেই নির্দেশই মানুন; বলা না থাকলে সংক্ষিপ্ত ইমেইলের সঙ্গে PDF জুড়ে দেওয়া নিরাপদ। প্রথম লাইনে শুধু আবেদনের কথা না বলে একটি নির্দিষ্ট কারণ যোগ করুন — যেমন প্রতিষ্ঠানের কোন কাজ বা পণ্য আপনার আগ্রহের সঙ্গে মেলে। শেষে নিজের ফোন নম্বর আবার লিখে দিন, কারণ নিয়োগকর্তা প্রায়ই চিঠি থেকেই নম্বর নিয়ে কল করেন।',
    ],
    en: [
      'When applying by email, put the post name and your own name in the subject line so the employer can recognise the application in the inbox. If the advertisement says whether the cover letter should be in the email body or attached as a separate file, follow that instruction; if it does not say, a short email with a PDF attached is the safe choice. In the first line, add one specific reason beyond the application itself — for example which work or product of the organisation matches your interest. Write your phone number again at the end, because employers often take the number from the letter itself when they call.',
    ],
  },
  'negotiate-salary': {
    bn: [
      'আলোচনায় বসার আগে নিজের ন্যূনতম গ্রহণযোগ্য অঙ্কটি মনে মনে ঠিক করে নিন, যাতে চাপের মুখে তার নিচে রাজি হয়ে পরে আফসোস করতে না হয়। প্রস্তাব শুনে সঙ্গে সঙ্গে হ্যাঁ বা না না বলে ধন্যবাদ জানিয়ে ভাবার সময় চাওয়া পেশাদার আচরণ, এতে দুর্বলতা প্রকাশ পায় না। যুক্তি দেওয়ার সময় ব্যক্তিগত খরচের কথা — যেমন বাসা ভাড়া বেড়েছে — না বলে পদের বাজারদর ও নিজের কাজের ফলাফলের কথা বলুন, কারণ নিয়োগকর্তা পদের মূল্য দেন, ব্যক্তিগত প্রয়োজন নয়। প্রস্তাব গ্রহণ করলে যোগদানের তারিখ, পদবি ও বেতন লিখিত অফার লেটারে মিলিয়ে দেখে তবেই স্বাক্ষর করুন।',
    ],
    en: [
      'Before sitting down to negotiate, settle in your own mind the lowest figure you can accept, so that pressure does not push you below it and leave regret afterwards. Hearing an offer and asking for time to think, with thanks, is professional behaviour; it does not show weakness. When making your case, talk about the market rate for the post and the results of your work rather than personal expenses such as rising house rent, because employers pay for the value of the post, not personal need. If you accept, check the joining date, job title and salary in the written offer letter before signing.',
    ],
  },
  'stop-nosebleed': {
    replaceIndex: 1,
    bn: [
      'নাক দিয়ে রক্ত পড়া বেশিরভাগ ক্ষেত্রেই গুরুতর নয়: নাকের সামনের অংশের ছোট রক্তনালি ফেটে গেলেই এমন হয়। শুষ্ক বা ঠান্ডা বাতাস, সর্দি, জোরে নাক ঝাড়া, নাক খোঁটা, নাকে আঘাত এবং রক্ত পাতলা করার কিছু ওষুধ এর সাধারণ কারণ। শিশুদের ক্ষেত্রে এটি খুবই সাধারণ, কারণ তাদের নাকের ভেতরের আবরণ নরম থাকে। রক্ত বন্ধ হওয়ার পর সেদিন গরম খাবার ও গরম পানীয় এড়িয়ে চলুন, হাঁচি এলে মুখ খুলে হাঁচি দিন যাতে নাকে চাপ না পড়ে, আর ঘুমানোর সময় মাথা কিছুটা উঁচুতে রাখুন।',
      'বারবার নাক দিয়ে রক্ত পড়লে কারণ খোঁজা দরকার: সপ্তাহে কয়েকবার হলে, সবসময় একই নাকের ছিদ্র দিয়ে হলে, রক্ত বন্ধ হতে দীর্ঘ সময় লাগলে, কিংবা শরীরের অন্য জায়গা থেকেও সহজে রক্ত পড়লে বা গায়ে কালশিটে পড়লে চিকিৎসকের পরামর্শ নিন। প্রতিরোধে নাক খোঁটা বন্ধ করুন, শিশুদের নখ ছোট রাখুন, আর শুষ্ক আবহাওয়ায় ঘরের বাতাসে আর্দ্রতা রাখার চেষ্টা করুন। রক্তচাপ বেশি থাকলে তা নিয়ন্ত্রণে রাখাও জরুরি, কারণ অনিয়ন্ত্রিত রক্তচাপে রক্তপাত থামতে দেরি হতে পারে। নিজে থেকে নাকের ভেতরে ওষুধ বা তুলা গুঁজে রাখবেন না।',
      'শিশুর নাক দিয়ে রক্ত পড়লে তাকে কোলে বসিয়ে সামনের দিকে সামান্য ঝুঁকিয়ে ধরুন এবং নাকের নরম অংশ চেপে ধরে শান্তভাবে আশ্বস্ত করুন; কান্না ও ছটফট করলে রক্তপাত বাড়তে পারে। ঘড়ি দেখে সময় মাপুন, কারণ উদ্বেগের মধ্যে দশ মিনিট অনেক লম্বা মনে হয় এবং আগেভাগে ছেড়ে দিলে জমাট ভেঙে আবার রক্ত পড়তে পারে। রক্ত বন্ধ হওয়ার পর মুখ ও নাকের চারপাশ আলতো করে পরিষ্কার করুন এবং কিছুক্ষণ বিশ্রাম নিতে দিন।',
    ],
    en: [
      'A nosebleed is usually not serious: it happens when a small blood vessel at the front of the nose bursts. Dry or cold air, a cold, blowing the nose hard, nose picking, an injury to the nose and some blood-thinning medicines are common causes. In children it is very common because the lining inside the nose is delicate. After the bleeding stops, avoid hot food and hot drinks that day, sneeze with your mouth open so pressure does not build in the nose, and keep your head slightly raised while sleeping.',
      'If nosebleeds keep happening, the cause needs looking into: see a doctor if they occur several times a week, always from the same nostril, take a long time to stop, or if you also bleed easily elsewhere or bruise readily. To prevent them, stop picking the nose, keep children\'s nails short, and try to keep indoor air moist in dry weather. Keeping blood pressure controlled also matters, because uncontrolled blood pressure can make bleeding slower to stop. Do not put medicine or cotton wool inside the nose on your own.',
      'If a child has a nosebleed, sit them on your lap leaning slightly forward, pinch the soft part of the nose and reassure them calmly; crying and struggling can make the bleeding worse. Time it with a clock, because ten minutes feels very long when you are anxious, and letting go too early can break the clot and restart the bleeding. After it stops, gently clean around the mouth and nose and let them rest for a while.',
    ],
  },
  'claude-different-chatgpt': {
    bn: [
      'কোনটি আপনার কাজের জন্য ভালো, তা বোঝার সহজ উপায় হলো একই কাজ দুটোতেই দিয়ে ফল তুলনা করা: যেমন একটি লম্বা লেখার সারসংক্ষেপ, একটি ইমেইলের খসড়া, বা একটি ছোট কোডের ভুল খোঁজা। লেখার সুর, উত্তরের গভীরতা ও ভুলের ধরন দেখলেই নিজের পছন্দ পরিষ্কার হয়ে যায়। দুটোতেই ফ্রি প্ল্যান থাকায় শুরুতে টাকা খরচ না করেই পরীক্ষা করা যায়; পেইড প্ল্যান নেওয়ার আগে দেখুন ফ্রি সীমা আপনার দৈনন্দিন কাজে সত্যিই বাধা হচ্ছে কি না। যেটাই ব্যবহার করুন, গুরুত্বপূর্ণ তথ্য — তারিখ, সংখ্যা, আইনি বা চিকিৎসা বিষয় — মূল সূত্রে মিলিয়ে নেওয়ার অভ্যাস দুটোর ক্ষেত্রেই সমান জরুরি।',
    ],
    en: [
      'An easy way to learn which suits your work is to give both the same task and compare the results: summarising a long text, drafting an email, or finding the error in a short piece of code. The tone of the writing, the depth of the answer and the kinds of mistakes make your own preference clear. Since both have free plans, you can test without spending money first; before paying, check whether the free limits genuinely block your daily work. Whichever you use, the habit of verifying important information — dates, numbers, legal or medical matters — against the original source is equally necessary for both.',
    ],
  },
  'prepare-japanese-mext-scholarship': {
    bn: [
      'লিখিত পরীক্ষার প্রস্তুতিতে আগের বছরের প্রশ্নের ধরন দেখে নিন — ইংরেজি অংশে ব্যাকরণ, শব্দভান্ডার ও পঠন বোঝার প্রশ্ন থাকে, আর জাপানি অংশ জানা থাকলে বাড়তি সুবিধা মেলে। গবেষণা পরিকল্পনা লেখার সময় বিষয়টি খুব বড় না রেখে একটি নির্দিষ্ট প্রশ্নে সীমাবদ্ধ রাখুন, যাতে প্রফেসর বুঝতে পারেন কাজটি নির্দিষ্ট সময়ে শেষ করা সম্ভব। পছন্দের বিশ্ববিদ্যালয় ও প্রফেসরের গবেষণার সঙ্গে নিজের বিষয়ের মিল খুঁজে বের করুন; মিল না থাকলে পরিকল্পনা ভালো হলেও গ্রহণযোগ্যতা পাওয়া কঠিন। ইন্টারভিউতে নিজের পরিকল্পনা সহজ ভাষায় দুই-তিন মিনিটে বলার অনুশীলন আগে থেকে করুন।',
    ],
    en: [
      'For the written examination, look at the pattern of previous years\' questions — the English part covers grammar, vocabulary and reading comprehension, and knowing some Japanese gives an extra advantage. When writing the research plan, keep the topic narrow around one specific question rather than very broad, so a professor can see the work can be finished in the time available. Find the match between your subject and the research of your chosen university and professor; without that match, even a good plan is hard to get accepted. Practise explaining your plan in simple language in two or three minutes before the interview.',
    ],
  },
  'stop-spam-calls-messages': {
    bn: [
      'নতুন সিম কিনলে বা নম্বর বদলালে আগের ব্যবহারকারীর জন্য আসা কল-মেসেজও পেতে পারেন; এমন হলে ভদ্রভাবে জানিয়ে ব্লক করে দিন, প্রতিটি কল ধরে ব্যাখ্যা করার দরকার নেই। শিশুদের ফোনে অচেনা নম্বরের কল না ধরার নিয়ম শেখান এবং গেম বা অ্যাপে নম্বর দেওয়ার আগে বড়দের জিজ্ঞেস করতে বলুন। প্রতারণামূলক মেসেজ পেলে শুধু মুছে না ফেলে রিপোর্ট করুন — রিপোর্টের সংখ্যা বাড়লেই অপারেটর সেই নম্বরের বিরুদ্ধে ব্যবস্থা নিতে পারে। নিজের নম্বরটি সামাজিক মাধ্যমের প্রোফাইলে প্রকাশ্যে না রেখে শুধু পরিচিতদের জন্য সীমাবদ্ধ রাখুন।',
    ],
    en: [
      'With a new SIM or a changed number, you may receive calls and messages meant for the previous user; in that case, say so politely and block, without explaining yourself on every call. Teach children not to answer calls from unknown numbers and to ask an adult before giving the number in a game or app. When a fraudulent message arrives, report it rather than only deleting it — as reports accumulate, the operator can act against that number. Keep your own number off public social media profiles and limit it to people you know.',
    ],
  },
  'write-cover-letter-scholarship-application': {
    bn: [
      'চিঠির দৈর্ঘ্য এক পৃষ্ঠার মধ্যে রাখতে হলে প্রতিটি অনুচ্ছেদের কাজ আগে ঠিক করুন: পরিচয়, প্রমাণ, লক্ষ্য ও সমাপ্তি — কোনো অনুচ্ছেদ দুটি কাজ একসঙ্গে করলে লেখা এলোমেলো হয়ে যায়। আর্থিক প্রয়োজনের কথা লিখলে আবেগের বদলে সংক্ষিপ্ত তথ্য দিন, যেমন পরিবারের আয়ের উৎস ও নিজের পড়ার খরচের বাস্তব চিত্র। সুপারিশপত্রে শিক্ষক যা লিখেছেন, চিঠিতে হুবহু তাই না লিখে নিজের কণ্ঠে অন্য উদাহরণ দিন, যাতে দুটি নথি একে অপরের পরিপূরক হয়। জমা দেওয়ার আগে ফাইলের নামে নিজের নাম ও স্কলারশিপের নাম রাখুন এবং নির্দেশিত ফরম্যাটেই পাঠান।',
    ],
    en: [
      'To keep the letter within one page, decide the job of each paragraph first: introduction, evidence, goal and closing — when one paragraph tries to do two jobs, the writing becomes muddled. If you mention financial need, give brief facts instead of emotion, such as the family\'s source of income and a realistic picture of your study costs. Do not repeat exactly what a teacher wrote in the recommendation letter; give a different example in your own voice so the two documents complement each other. Before submitting, put your name and the scholarship name in the file name and send it in the format instructed.',
    ],
  },
  'get-birth-certificate-online-bangladesh': {
    bn: [
      'শিশুর জন্মের পরপরই নিবন্ধন করে ফেললে কাগজপত্রের ঝামেলা সবচেয়ে কম থাকে, কারণ হাসপাতাল বা ক্লিনিকের ছাড়পত্র ও টিকার কার্ড তখন হাতের কাছেই থাকে। নাম ঠিক করার সময় পরিবারের সবাই মিলে চূড়ান্ত বানানটি লিখে রাখুন — ডাকনাম ও ভালো নামের মধ্যে গোলমাল থেকেই পরে অনেক সংশোধনের আবেদন জমে। অনলাইনে আবেদনের সময় ইংরেজি বানানটি পাসপোর্টে যেভাবে লিখতে চান সেভাবেই দিন, কারণ ভবিষ্যতের সব নথিতে এই বানানটাই অনুসরণ করা হবে। সনদের একটি স্ক্যান কপি নিজের ইমেইল বা নিরাপদ জায়গায় সংরক্ষণ করুন, যাতে মূল কপি হারালেও তথ্য হাতে থাকে।',
    ],
    en: [
      'Registering soon after a child is born keeps the paperwork simplest, because the hospital or clinic discharge paper and vaccination card are still close at hand. When fixing the name, write down the final spelling agreed by the whole family — confusion between a nickname and the formal name is behind many later correction applications. In the online application, give the English spelling exactly as you want it in a passport, because every future document will follow this spelling. Keep a scanned copy of the certificate in your email or another safe place, so the information stays available even if the original is lost.',
    ],
  },
  'daad-scholarship-germany': {
    bn: [
      'আবেদনের কাগজপত্রের মধ্যে সিভির ধারাবাহিকতা খুব গুরুত্বপূর্ণ: পড়াশোনা ও চাকরির মাঝে ফাঁক থাকলে তার কারণ সংক্ষেপে উল্লেখ করুন, ফাঁক লুকাতে গেলে সন্দেহ বাড়ে। নিয়োগকর্তার সুপারিশপত্রে শুধু প্রশংসা নয়, আপনার কাজের ধরন ও দায়িত্বের নির্দিষ্ট উল্লেখ থাকলে তা বেশি বিশ্বাসযোগ্য হয়; তাই সুপারিশকারীকে কোর্সের তথ্য আগেই জানিয়ে দিন। ভাষার প্রমাণের পরীক্ষার তারিখ আবেদনের সময়সীমা থেকে পেছনে হিসাব করে ঠিক করুন, কারণ ফলাফল পেতে কয়েক সপ্তাহ লাগতে পারে। একাধিক কোর্সে আবেদন করলে অগ্রাধিকারের ক্রম ভেবেচিন্তে দিন — পরে ক্রম বদলানো সাধারণত যায় না।',
    ],
    en: [
      'Among the application documents, continuity in the CV matters greatly: if there is a gap between study and work, mention the reason briefly; trying to hide a gap only raises suspicion. An employer recommendation is more credible when it mentions your specific duties and type of work, not praise alone, so tell the recommender about the course in advance. Fix the date of your language test by counting backwards from the application deadline, because results can take several weeks. If you apply to several courses, decide the order of priority carefully — it usually cannot be changed later.',
    ],
  },
  'check-nid-status-online': {
    bn: [
      'পোর্টালে তথ্য না মিললে হতাশ হয়ে বারবার চেষ্টা না করে প্রথমে দেখুন জন্মতারিখটি দিন-মাস-বছর ক্রমে ঠিকভাবে দিয়েছেন কি না এবং নম্বরে কোনো অঙ্ক বাদ পড়েছে কি না। ভোটার নিবন্ধনের সময় দেওয়া মোবাইল নম্বরটি বদলে গেলে অ্যাকাউন্ট খোলার ধাপে সমস্যা হতে পারে; সেক্ষেত্রে নিকটস্থ নির্বাচন অফিসে গিয়ে তথ্য হালনাগাদের পদ্ধতি জেনে নিন। কার্ড সংগ্রহের নির্দেশনা পেলে সঙ্গে কী কী কাগজ নিতে হবে তা আগেই জেনে যান, যাতে একবারেই কাজ শেষ হয়। অবস্থা যাচাইয়ের ফলাফলের স্ক্রিনশট তারিখসহ সংরক্ষণ করলে পরে কোনো বিতর্ক হলে প্রমাণ থাকে।',
    ],
    en: [
      'If the portal does not match your information, do not keep retrying in frustration; first check that the date of birth is entered in the correct day-month-year order and that no digit of the number is missing. If the mobile number given at voter registration has changed, opening the account may run into problems; in that case, visit the nearest election office to learn how to update the information. When you receive collection instructions, find out beforehand which documents to bring so the job finishes in one visit. Saving a dated screenshot of the status result leaves proof if any dispute arises later.',
    ],
  },
  'e-passport-cost-bangladesh': {
    bn: [
      'পরিবারের সবার পাসপোর্ট একসঙ্গে করালে মোট খরচের হিসাব আগে থেকে করে রাখুন, কারণ প্রত্যেকের ফি আলাদা এবং শিশুদের ক্ষেত্রে মেয়াদের নিয়মও আলাদা হতে পারে। ফি জমা দেওয়ার মাধ্যমটি পোর্টালের নির্দেশনা অনুযায়ী বেছে নিন এবং পেমেন্টের রসিদ বা ট্রানজাকশন নম্বর সংরক্ষণ করুন — অ্যাপয়েন্টমেন্ট বা সংগ্রহের সময় এটি চাওয়া হতে পারে। দালালের মাধ্যমে অতিরিক্ত টাকা দিয়ে দ্রুত পাসপোর্ট পাওয়ার প্রতিশ্রুতিতে ভরসা করবেন না; জরুরি ডেলিভারির আনুষ্ঠানিক ব্যবস্থাই একমাত্র নির্ভরযোগ্য পথ। পাসপোর্ট হাতে পাওয়ার পর নাম, জন্মতারিখ ও ছবি মিলিয়ে দেখুন, ভুল থাকলে তখনই অফিসে জানান।',
    ],
    en: [
      'If the whole family is getting passports together, work out the total cost in advance, because each person\'s fee is separate and validity rules for children can differ. Choose the payment method according to the portal instructions and keep the payment receipt or transaction number — it may be asked for at the appointment or at collection. Do not rely on promises from middlemen to get a passport quickly for extra money; the official urgent delivery options are the only dependable route. After receiving the passport, check the name, date of birth and photo, and report any error to the office at once.',
    ],
  },
  'learn-spoken-english-home': {
    bn: [
      'কথা বলার অনুশীলনে বিষয় বাছাই গুরুত্বপূর্ণ: প্রথমে নিজের দৈনন্দিন জীবনের বিষয় — পরিবার, পড়াশোনা, কাজ, শখ — নিয়ে বলুন, কারণ এসব শব্দ আপনার আগে থেকেই জানা থাকে এবং বাক্য বানানো সহজ হয়। প্রতিদিন একটি ছোট লক্ষ্য রাখুন, যেমন আজ পাঁচটি নতুন ফ্রেজ ব্যবহার করে কথা বলা; বড় লক্ষ্যের চেয়ে ছোট নিয়মিত লক্ষ্যই অভ্যাস টিকিয়ে রাখে। ইংরেজি গান বা সিনেমার সংলাপ শুনে সঙ্গে সঙ্গে বলার চেষ্টা করলে স্বরভঙ্গি ও গতি দুটোই উন্নত হয়। আয়নার সামনে দাঁড়িয়ে বললে মুখের নড়াচড়া দেখে উচ্চারণের জড়তা কমে।',
    ],
    en: [
      'Choosing topics matters in speaking practice: start with subjects from your daily life — family, studies, work, hobbies — because you already know those words and building sentences is easier. Set one small goal each day, such as speaking using five new phrases today; small regular goals sustain the habit better than big ones. Listening to English songs or film dialogue and speaking along improves both intonation and speed. Speaking while standing in front of a mirror reduces hesitation in pronunciation because you can see your mouth move.',
    ],
  },
  'ntrca-preliminary-pattern': {
    bn: [
      'পরীক্ষার হলে সময় ভাগের একটি কার্যকর কৌশল হলো প্রথম ধাপে শুধু নিশ্চিত জানা প্রশ্নগুলোর উত্তর দেওয়া, তারপর বাকি সময়ে চিহ্ন দেওয়া প্রশ্নগুলোতে ফেরা। এতে সহজ নম্বর হাতছাড়া হয় না এবং কঠিন প্রশ্নে সময় আটকে থাকে না। উত্তরপত্রে বৃত্ত ভরাটের সময় প্রশ্নের ক্রম মিলিয়ে দেখুন — একটি সারি সরে গেলে পরের সব উত্তর ভুল হয়ে যেতে পারে। প্রস্তুতির শেষ মাসে নতুন বই না ধরে পুরোনো মডেল টেস্টের ভুলগুলোই বারবার দেখুন; নিবন্ধন পরীক্ষায় একই ধরনের প্রশ্ন ঘুরেফিরে আসে বলে ভুলের ধরন চেনাটাই নম্বর বাড়ায়।',
    ],
    en: [
      'An effective time strategy in the exam hall is to answer only the questions you know for certain in the first pass, then return to the marked questions with the remaining time. Easy marks are not lost this way, and time does not get trapped on hard questions. When filling circles on the answer sheet, keep checking the question order — if one row slips, every following answer can go wrong. In the last month of preparation, instead of starting a new book, review the mistakes from your old model tests again and again; similar question types recur in registration exams, so recognising your mistake patterns is what raises the score.',
    ],
  },
  'make-study-timetable': {
    bn: [
      'রুটিনে প্রতিটি ব্লকের জন্য নির্দিষ্ট কাজ লিখুন — শুধু বিষয়ের নাম নয়, যেমন গণিতের বদলে গণিতের তৃতীয় অধ্যায়ের অনুশীলনী। কাজ নির্দিষ্ট থাকলে বসার পর ভাবতে সময় নষ্ট হয় না এবং ব্লক শেষে অগ্রগতি চোখে দেখা যায়। মোবাইল ফোনটি পড়ার ব্লকের সময় অন্য ঘরে বা উল্টো করে রেখে দিন; বিরতির সময়েই বার্তা দেখুন। কোনো দিন রুটিন পুরোপুরি ভেঙে গেলে পরের দিন দ্বিগুণ পড়ে পুষিয়ে দেওয়ার চেষ্টা না করে স্বাভাবিক রুটিনে ফিরুন — অপরাধবোধ থেকে বানানো অতিরিক্ত চাপ রুটিনটাকেই ভেঙে দেয়।',
    ],
    en: [
      'Write a specific task for each block in the timetable — not just the subject name, but for example the exercises of the third chapter of maths instead of maths. When the task is specific, no time is wasted deciding after you sit down, and progress is visible at the end of the block. Keep the mobile phone in another room or face down during study blocks; check messages only in the breaks. If the routine collapses completely one day, return to the normal routine the next day instead of trying to compensate with double study — extra pressure built from guilt is what breaks the routine itself.',
    ],
  },
  'primary-teacher-exam-pattern': {
    bn: [
      'লিখিত পরীক্ষার প্রস্তুতিতে প্রাথমিক স্তরের পাঠ্যবইগুলো আবার পড়া বিশেষভাবে কাজে দেয়, কারণ বাংলা, গণিত ও দৈনন্দিন বিজ্ঞানের অনেক প্রশ্ন সেই বইয়ের বিষয়বস্তু থেকেই আসে এবং শিক্ষক হিসেবে সেই বই পড়াতেই হবে। ইংরেজিতে ব্যাকরণের পাশাপাশি শব্দভান্ডার বাড়াতে প্রতিদিন অল্প করে নতুন শব্দ বাক্যে ব্যবহার করে শিখুন। মৌখিক পরীক্ষায় শিশুদের পড়ানোর পদ্ধতি নিয়ে প্রশ্ন এলে বাস্তব উদাহরণ দিয়ে উত্তর দিন — যেমন ছড়া, ছবি বা খেলার মাধ্যমে কীভাবে একটি ধারণা শেখাবেন। পোশাক ও আচরণে পরিপাটি থাকা মৌখিক পরীক্ষায় ভালো ধারণা তৈরি করে।',
    ],
    en: [
      'Re-reading the primary-level textbooks is especially useful for the written exam, because many Bangla, maths and everyday science questions come from those books, and as a teacher you will have to teach from them anyway. For English, learn a few new words every day by using them in sentences, alongside grammar, to grow your vocabulary. If the viva asks about teaching methods for children, answer with a real example — for instance how you would teach a concept through a rhyme, a picture or a game. Neat dress and polite conduct also create a good impression in the viva.',
    ],
  },
  'tax-free-income-limit-bangladesh': {
    bn: [
      'নিজের ক্ষেত্রে কোন সীমা প্রযোজ্য তা বের করতে প্রথমে দেখুন আপনি কোন শ্রেণিতে পড়েন এবং সেই শ্রেণির প্রমাণ — যেমন বয়সের ক্ষেত্রে জাতীয় পরিচয়পত্র — হাতে আছে কি না। বছরের মাঝখানে আয় বদলে গেলে, যেমন চাকরি বদল বা নতুন ভাড়া আয় শুরু হলে, পুরো করবর্ষের মোট আয় ধরেই হিসাব করতে হয়, শুধু শেষ বেতন ধরে নয়। স্বামী-স্ত্রী দুজনেই আয় করলে প্রত্যেকের সীমা আলাদাভাবে প্রযোজ্য হয়। হিসাবের খসড়া করে রাখলে রিটার্ন জমার সময় তাড়াহুড়ো কমে এবং কোন খাতে ছাড় পাওয়া যেতে পারে তা আগেই বোঝা যায়।',
    ],
    en: [
      'To work out which limit applies to you, first check which category you fall into and whether you have proof for that category at hand — for age, for example, your national identity card. If income changes during the year, such as a job change or new rental income starting, the calculation is based on total income for the whole tax year, not only the last salary. When both spouses earn, the limit applies to each of them separately. Keeping a draft calculation reduces hurry at filing time and shows in advance which heads may qualify for relief.',
    ],
  },
  'convert-bangla-date-english-date': {
    bn: [
      'আরও দুটি উদাহরণে নিয়মটি যাচাই করুন: ১ বৈশাখ ১৪৩৩ মানে ১৪ এপ্রিল ২০২৬, কারণ পহেলা বৈশাখ সবসময় ১৪ এপ্রিল। আবার ১০ মাঘ ১৪৩৩ বের করতে মাঘ মাসের শুরুর তারিখ জানতে হবে; মাস শুরুর তালিকা হাতে না থাকলে কনভার্টার টুল ব্যবহার করাই নিরাপদ, কারণ মাঝের মাসগুলোর শুরুর তারিখ মুখস্থ রাখা কঠিন। সরকারি কাগজে বাংলা তারিখ লিখতে হলে পাশে ইংরেজি তারিখও লিখে দিলে বিভ্রান্তি কমে। পুরোনো দলিল বা পারিবারিক নথিতে বাংলা তারিখ থাকলে কোন ক্যালেন্ডার অনুযায়ী লেখা হয়েছিল তা বিবেচনা করুন, কারণ সংশোধনের আগের হিসাবের সঙ্গে এক দিনের পার্থক্য থাকতে পারে।',
    ],
    en: [
      'Check the rule with two more examples: 1 Boishakh 1433 means 14 April 2026, because Pohela Boishakh is always 14 April. To work out 10 Magh 1433, on the other hand, you need the start date of Magh; without the month-start list at hand, using the converter tool is safer, because the start dates of the middle months are hard to memorise. When writing a Bangla date on an official paper, adding the English date beside it reduces confusion. If an old deed or family document carries a Bangla date, consider which calendar it followed, because the pre-reform reckoning can differ by a day.',
    ],
  },
  'apply-land-mutation-online': {
    bn: [
      'আবেদনের আগে কাগজপত্রের স্ক্যান পরিষ্কার কি না বড় করে দেখে নিন; অস্পষ্ট স্ক্যানের কারণে আবেদন ফেরত এলে পুরো প্রক্রিয়া আবার শুরু করতে হয়। দলিলের তারিখ, দাগ নম্বর ও জমির পরিমাণ আবেদন ফরমে হুবহু দলিল অনুযায়ী লিখুন — একটি অঙ্কের ভুলও শুনানিতে জটিলতা তৈরি করে। আবেদন জমা দেওয়ার পর প্রাপ্ত আবেদন নম্বরটি লিখে রাখুন এবং পোর্টালে মাঝে মাঝে অবস্থা দেখুন, শুধু বার্তার অপেক্ষায় বসে থাকবেন না। শুনানির দিন মূল কাগজপত্র সঙ্গে নিয়ে যান, শুধু ফটোকপি নিয়ে গেলে আবার তারিখ পড়তে পারে।',
    ],
    en: [
      'Before applying, zoom in and check that the scans of your documents are clear; if an application comes back because of an unclear scan, the whole process has to start again. Write the deed date, dag number and land area in the application form exactly as in the deed — even one wrong digit creates complications at the hearing. After submitting, note down the application number you receive and check the status on the portal from time to time instead of only waiting for a message. Take the original documents to the hearing; going with photocopies alone can mean another date is fixed.',
    ],
  },
  'get-duplicate-nid-lost': {
    bn: [
      'জিডি করার সময় কার্ডের নম্বর মনে থাকলে তা উল্লেখ করুন, না থাকলে অনলাইন কপি বা পুরোনো ফটোকপি থেকে নম্বরটি বের করে নিন — নম্বর থাকলে খুঁজে পাওয়া ও যাচাই দুটোই সহজ হয়। আবেদনের ফি পোর্টালের নির্দেশিত মাধ্যমেই দিন এবং পেমেন্টের রসিদ সংরক্ষণ করুন। কার্ড সংগ্রহের বার্তা পেলে নির্দেশিত অফিসে জিডির কপি ও আবেদনের রসিদ সঙ্গে নিয়ে যান। নতুন কার্ড পাওয়ার পর পুরোনো কার্ডটি হঠাৎ খুঁজে পেলে দুটি কার্ড ব্যবহার করবেন না; নির্বাচন অফিসে জানিয়ে একটি জমা দিয়ে দিন, কারণ একই ব্যক্তির দুটি সক্রিয় কার্ড থাকা উচিত নয়।',
    ],
    en: [
      'When filing the GD, mention the card number if you remember it; if not, find it from an online copy or an old photocopy — having the number makes both searching and verification easier. Pay the application fee only through the method the portal directs and keep the payment receipt. When the collection message arrives, take the GD copy and application receipt to the office named. If the old card turns up after you receive the new one, do not use both cards; inform the election office and hand one in, because one person should not hold two active cards.',
    ],
  },
  'check-land-record-khatian-online': {
    bn: [
      'খতিয়ান নম্বর জানা না থাকলে দাগ নম্বর দিয়েও খোঁজা যায়, তবে একই দাগে একাধিক খতিয়ান থাকতে পারে বলে ফলাফল মনোযোগ দিয়ে মেলাতে হয়। মৌজার নামের বানান পোর্টালের তালিকার সঙ্গে না মিললে কাছাকাছি বানান দিয়ে খুঁজুন, কারণ একই মৌজা ভিন্ন বানানে লেখা থাকতে পারে। অনলাইনে পাওয়া তথ্যের স্ক্রিনশট তারিখসহ রেখে দিলে পরে রেকর্ড বদলালে তুলনা করা যায়। উত্তরাধিকার সূত্রে পাওয়া জমির ক্ষেত্রে খতিয়ানে এখনো পূর্বপুরুষের নাম থাকলে নামজারি না করা পর্যন্ত বিক্রি বা ব্যাংক ঋণে জটিলতা হতে পারে, তাই আগেভাগে নামজারির ব্যবস্থা করুন।',
    ],
    en: [
      'If you do not know the khatian number, you can search by dag number, but several khatians can exist on the same dag, so the results must be matched carefully. If the mouza name spelling does not match the portal list, search with a close spelling, because the same mouza may be written in different ways. Keeping a dated screenshot of the information found online lets you compare later if the record changes. For inherited land, if the khatian still carries an ancestor\'s name, selling or taking a bank loan can run into complications until mutation is done, so arrange mutation in good time.',
    ],
  },
  'last-date-income-tax-return-without-penalty': {
    bn: [
      'নিজের জন্য একটি ব্যক্তিগত শেষ তারিখ ঠিক করুন যা আনুষ্ঠানিক তারিখের অন্তত দুই সপ্তাহ আগে — তাহলে কাগজপত্রের ঘাটতি বা পোর্টালের সমস্যায় হাতে সময় থাকে। চাকরিজীবী হলে অফিস থেকে বেতন সনদ আগেভাগে চেয়ে রাখুন, কারণ বছরের শেষে হিসাব বিভাগের ওপর চাপ বাড়ে। ব্যাংক স্টেটমেন্ট ও বিনিয়োগের প্রমাণ সংগ্রহে সময় লাগলে কোনটি বাকি আছে তার তালিকা বানিয়ে একে একে শেষ করুন। রিটার্ন জমা দেওয়ার পর স্বীকৃতিপত্রটি ছাপিয়ে ও ডিজিটাল দুইভাবেই সংরক্ষণ করুন; ভবিষ্যতে ঋণ বা ভিসার আবেদনে এই কাগজটি প্রায়ই চাওয়া হয়।',
    ],
    en: [
      'Set a personal deadline at least two weeks before the official date — then missing documents or portal problems still leave you time in hand. If you are an employee, ask the office for your salary certificate early, because pressure on the accounts department grows at year end. If collecting bank statements and investment proofs takes time, list what is outstanding and finish them one by one. After filing, keep the acknowledgement both printed and digital; this document is often asked for later in loan or visa applications.',
    ],
  },
  'medical-admission-pattern': {
    bn: [
      'পরীক্ষার দিনের জন্য সময় ব্যবস্থাপনার অনুশীলন আলাদাভাবে করুন: প্রথম ধাপে সহজ প্রশ্নগুলো শেষ করে কঠিনগুলো চিহ্ন দিয়ে রাখুন, যাতে শেষের দিকে ফিরে আসা যায়। জীববিজ্ঞানের প্রশ্নে বইয়ের লাইন হুবহু মনে রাখা কাজে দেয়, তাই অধ্যায় শেষে বইয়ের সারণি ও চিত্রের নামগুলো আবার দেখুন। ভর্তির আবেদনের সময় ছবি, স্বাক্ষর ও কাগজপত্রের স্ক্যান আগে থেকে প্রস্তুত রাখুন, কারণ আবেদনের শেষ দিনগুলোতে ওয়েবসাইটে ভিড় থাকে। ফল প্রকাশের পর মেধাতালিকা অনুযায়ী কলেজ পছন্দের ক্রম ভেবেচিন্তে দিন — পছন্দের ক্রমই অনেক সময় নির্ধারণ করে কোন কলেজে সুযোগ মিলবে।',
    ],
    en: [
      'Practise time management for the exam day separately: finish the easy questions in the first pass and mark the hard ones so you can return to them near the end. For biology questions, remembering lines from the book exactly as written pays off, so after each chapter look again at the tables and the names in diagrams. Keep your photo, signature and document scans ready before the admission application opens, because the website is crowded in the final days. After results are published, choose the order of college preference thoughtfully according to the merit list — that order often decides which college you get.',
    ],
  },
  'apply-dutch-bangla-bank-scholarship': {
    bn: [
      'আবেদনের আগে নিজের প্রতিষ্ঠান শহর নাকি গ্রামীণ এলাকায় পড়ে তা নিশ্চিত করুন, কারণ ন্যূনতম জিপিএর শর্ত এই শ্রেণির ওপর নির্ভর করে এবং ভুল শ্রেণি বাছাই করলে আবেদন বাতিল হতে পারে। ফরমে মোবাইল নম্বরটি এমন দিন যেটি সবসময় চালু থাকে এবং যার মালিক নিজে বা অভিভাবক — প্রাথমিক বাছাইয়ের খবর ওই নম্বরেই আসবে। মার্কশিট ও টেস্টিমোনিয়ালের স্ক্যানে সিল ও স্বাক্ষর স্পষ্ট দেখা যাচ্ছে কি না যাচাই করুন। আবেদন জমা দেওয়ার পর প্রাপ্ত নম্বর বা স্ক্রিনশট সংরক্ষণ করুন, যাতে পরে অবস্থা জানতে চাইলে প্রমাণ দেখাতে পারেন।',
    ],
    en: [
      'Before applying, confirm whether your institution falls in a city or a rural area, because the minimum GPA requirement depends on this category and choosing the wrong one can cancel the application. Give a mobile number in the form that stays active and belongs to you or a guardian — news of the primary selection will come to that number. Check that the seal and signature are clearly visible in the scans of the marksheet and testimonial. After submitting, save the number or screenshot you receive so you can show proof if you need to ask about the status later.',
    ],
  },
  'receive-remittance-bangladesh': {
    bn: [
      'প্রেরক ও প্রাপক দুজনের নামের বানান কাগজপত্রের সঙ্গে মিলিয়ে পাঠানো জরুরি, কারণ বানানের অমিলে ব্যাংকে টাকা আটকে যেতে পারে এবং সংশোধনে সময় লাগে। নিয়মিত রেমিট্যান্স এলে ব্যাংক অ্যাকাউন্টে নেওয়ার বাড়তি সুবিধা হলো লেনদেনের রেকর্ড তৈরি হয়, যা ভবিষ্যতে ঋণ বা অন্য আর্থিক সেবায় আয়ের প্রমাণ হিসেবে কাজে লাগে। ক্যাশ পিকআপে টাকা তুলতে গেলে পরিচয়পত্র ও রেফারেন্স নম্বর সঙ্গে নিন এবং টাকা গুনে নিয়ে রসিদ সংরক্ষণ করুন। অপরিচিত কেউ বেশি হারে টাকা পাইয়ে দেওয়ার কথা বললে সতর্ক হোন — সরকারি চ্যানেলের বাইরে গেলে প্রণোদনা ও আইনি সুরক্ষা দুটোই হারাবেন।',
    ],
    en: [
      'The spelling of both sender and receiver names must match their documents, because a spelling mismatch can hold the money at the bank and correction takes time. If remittance arrives regularly, receiving it into a bank account has the extra benefit of building a transaction record, which later works as proof of income for loans or other financial services. When collecting cash pickup, take your identity document and reference number, count the money, and keep the receipt. Be careful if a stranger offers a better rate — going outside the formal channel loses both the incentive and legal protection.',
    ],
  },
  'resign-from-job-properly': {
    bn: [
      'পদত্যাগের চিঠিতে কারণ সংক্ষেপে ও ভদ্রভাবে লিখুন — ব্যক্তিগত কারণ বা নতুন সুযোগের কথা বললেই যথেষ্ট, প্রতিষ্ঠানের বিরুদ্ধে অভিযোগের তালিকা চিঠিতে দেওয়ার দরকার নেই। শেষ কর্মদিবসের তারিখটি নোটিশের মেয়াদ হিসাব করে স্পষ্টভাবে উল্লেখ করুন, যাতে দুই পক্ষের কাছেই সময়সূচি পরিষ্কার থাকে। অফিসের সম্পদ — ল্যাপটপ, পরিচয়পত্র, চাবি — ফেরত দেওয়ার সময় প্রাপ্তির স্বীকারপত্র নিন। পাওনা পরিশোধের তারিখ লিখিতভাবে জেনে নিন এবং সেই তারিখ পার হয়ে গেলে ভদ্রভাবে লিখিতভাবে মনে করিয়ে দিন; মৌখিক তাগাদার চেয়ে লিখিত যোগাযোগের প্রমাণ থাকে।',
    ],
    en: [
      'Write the reason in the resignation letter briefly and politely — personal reasons or a new opportunity is enough; there is no need to list complaints against the organisation in the letter. State the last working day clearly, calculated from the notice period, so the schedule is clear to both sides. When returning office property — laptop, identity card, keys — take an acknowledgement of receipt. Find out the date for payment of your dues in writing, and if that date passes, remind them politely in writing; written communication leaves proof, unlike verbal reminders.',
    ],
  },
  'recover-hacked-gmail-account': {
    bn: [
      'পুনরুদ্ধারের চেষ্টা ব্যর্থ হলে সঙ্গে সঙ্গে বারবার চেষ্টা না করে কিছুক্ষণ অপেক্ষা করে পরিচিত ডিভাইস ও নেটওয়ার্ক থেকে আবার চেষ্টা করুন; ঘন ঘন ব্যর্থ চেষ্টায় সাময়িকভাবে প্রক্রিয়া বন্ধ হয়ে যেতে পারে। অ্যাকাউন্ট ফিরে পাওয়ার পর পাঠানো বার্তার ফোল্ডারও দেখুন — হ্যাকার আপনার নামে কাউকে বার্তা পাঠিয়ে থাকলে তাদের সতর্ক করা জরুরি। তৃতীয় পক্ষের যেসব অ্যাপকে অ্যাকাউন্টে প্রবেশের অনুমতি দেওয়া আছে, তার তালিকা দেখে অচেনাগুলো বাতিল করুন। ভবিষ্যতের জন্য ব্যাকআপ কোড ছাপিয়ে নিরাপদ জায়গায় রাখুন, যাতে ফোন হারালেও অ্যাকাউন্টে ঢুকতে পারেন।',
    ],
    en: [
      'If a recovery attempt fails, do not retry again and again at once; wait a while and try again from a familiar device and network, because repeated failed attempts can temporarily lock the process. After regaining the account, check the sent folder too — if the hacker sent messages in your name, warning those people is important. Review the list of third-party apps allowed into the account and revoke the unfamiliar ones. For the future, print backup codes and keep them in a safe place, so you can still get in even if the phone is lost.',
    ],
  },
  'check-whether-ai-answer-correct': {
    bn: [
      'যাচাইয়ের একটি কার্যকর কৌশল হলো এআইকে তার উত্তরের পক্ষে যুক্তি ও বিপক্ষে যুক্তি দুটোই দিতে বলা — দুর্বল জায়গাগুলো তখন নিজে থেকেই বেরিয়ে আসে। হিসাবের ক্ষেত্রে এআইয়ের দেওয়া সংখ্যা নিজে ক্যালকুলেটরে মিলিয়ে দেখুন, কারণ ধাপে ধাপে সাজানো হিসাবও মাঝপথে ভুল হতে পারে। স্থানীয় তথ্যের ক্ষেত্রে — যেমন বাংলাদেশের কোনো নিয়ম, ফি বা তারিখ — এআইয়ের তথ্য পুরোনো হওয়ার সম্ভাবনা বেশি, তাই সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইটই যাচাইয়ের প্রথম জায়গা। যাচাই শেষে নিজের ভাষায় উত্তরটি আবার লিখলে বোঝা যায় আপনি বিষয়টি সত্যিই বুঝেছেন কি না।',
    ],
    en: [
      'An effective checking technique is to ask the AI for arguments both for and against its answer — the weak points then surface on their own. For calculations, verify the numbers the AI gives on a calculator yourself, because even a neatly stepped calculation can go wrong midway. For local information — such as a Bangladeshi rule, fee or date — AI information is more likely to be outdated, so the official website of the institution concerned is the first place to verify. After checking, rewriting the answer in your own words shows whether you have truly understood the subject.',
    ],
  },
  'pay-land-development-tax-online': {
    bn: [
      'হোল্ডিং যোগ করার সময় খতিয়ান নম্বর ও দাগ নম্বর মূল কাগজ দেখে লিখুন, মুখস্থ থেকে নয় — একটি অঙ্কের ভুলে অন্যের হোল্ডিং যোগ হয়ে যেতে পারে। পরিবারের জমি হলে কার নামে হোল্ডিং খোলা হবে তা আগে ঠিক করুন, যাতে পরে খাজনার রেকর্ড নিয়ে বিভ্রান্তি না হয়। প্রতি বছর একই সময়ে খাজনা দেওয়ার অভ্যাস করলে বকেয়া ও সুদের বোঝা জমে না; মোবাইলে বার্ষিক স্মরণিকা বসিয়ে রাখুন। জমি কেনার পর নামজারি শেষ হলে নতুন হোল্ডিংয়ে খাজনা দেওয়া শুরু করুন, নইলে পুরোনো মালিকের নামে বকেয়া জমতে থাকবে।',
    ],
    en: [
      'When adding a holding, write the khatian and dag numbers from the original paper, not from memory — one wrong digit can attach someone else\'s holding. For family land, decide beforehand in whose name the holding will be opened, so the tax record does not cause confusion later. Paying the tax at the same time every year prevents arrears and interest from piling up; set a yearly reminder on your phone. After buying land and completing mutation, start paying tax on the new holding, otherwise arrears will keep accumulating in the previous owner\'s name.',
    ],
  },
  'bank-job-exam-pattern': {
    bn: [
      'প্রিলিমিনারির পর লিখিত পরীক্ষাও থাকে বলে শুধু MCQ অনুশীলনে আটকে থাকবেন না; বাংলা ও ইংরেজিতে সংক্ষিপ্ত রচনা, অনুবাদ ও গণিতের লিখিত সমাধান আগে থেকেই অনুশীলন করুন। ব্যাংকিং জ্ঞানের জন্য বাংলাদেশ ব্যাংকের কাজ, মুদ্রানীতি ও ব্যাংক খাতের মৌলিক পরিভাষা ধারাবাহিকভাবে পড়ুন, তবে চলতি বছরের তথ্য নির্ভরযোগ্য সূত্র থেকে নিন। পরীক্ষার হলে একটি প্রশ্নে আটকে গেলে চিহ্ন দিয়ে এগিয়ে যাওয়ার অভ্যাস মডেল টেস্টেই গড়ে তুলুন। আবেদনের পর প্রবেশপত্র ও পরীক্ষার তারিখের খবর নিজে নিয়মিত দেখুন, অন্যের খবরের ওপর নির্ভর করবেন না।',
    ],
    en: [
      'Because a written exam follows the preliminary, do not stay limited to MCQ practice; practise short essays, translation and written maths solutions in Bangla and English in advance. For banking knowledge, study the work of Bangladesh Bank, monetary policy and basic banking terminology steadily, taking current-year information from reliable sources. Build the habit of marking a question and moving on when stuck during model tests themselves. After applying, check the admit card and exam date news yourself regularly instead of depending on word from others.',
    ],
  },
  'check-ssc-hsc-result-online-bangladesh': {
    bn: [
      'ফল প্রকাশের দিন সাইট ধীর হলে বারবার পেজ নবায়ন না করে কিছুক্ষণ অপেক্ষা করুন অথবা SMS পদ্ধতি ব্যবহার করুন — অতিরিক্ত চাপে সাইট আরও ধীর হয়ে যায়। প্রতিষ্ঠানের ফল দেখতে চাইলে EIIN নম্বরটি স্কুল বা কলেজের কাগজ থেকে মিলিয়ে নিন। ফলাফলে কোনো বিষয়ে অনুপস্থিত বা ভুল গ্রেড দেখালে প্রথমে প্রতিষ্ঠানের মাধ্যমে বোর্ডে যোগাযোগের পদ্ধতি জানুন এবং নির্ধারিত সময়ের মধ্যে আবেদন করুন। ফলাফলের কপি ভর্তির আবেদনের জন্য সংরক্ষণ করুন, তবে মূল সনদ ও নম্বরপত্র প্রতিষ্ঠান থেকে সংগ্রহের তারিখও খেয়াল রাখুন।',
    ],
    en: [
      'If the site is slow on result day, wait a while or use the SMS method instead of refreshing the page again and again — extra load only makes the site slower. To see an institution result, match the EIIN number from the school or college documents. If the result shows an absence or a wrong grade in a subject, first learn through your institution how to contact the board and apply within the fixed time. Keep a copy of the result for admission applications, and also note the date for collecting the original certificate and marksheet from the institution.',
    ],
  },
  'recover-hacked-facebook-account': {
    bn: [
      'পুনরুদ্ধারের চেষ্টার সময় হ্যাকারের পাঠানো বার্তা বা ইমেইলের লিংকে ক্লিক করবেন না — অনেক সময় ভুয়া সতর্কবার্তা পাঠিয়ে আবার পাসওয়ার্ড হাতিয়ে নেওয়া হয়। অ্যাকাউন্ট ফিরে পাওয়ার পর বিজ্ঞাপন অ্যাকাউন্ট বা পেমেন্ট পদ্ধতি যুক্ত আছে কি না দেখুন, কারণ হ্যাকাররা কখনো কখনো অন্যের কার্ড বা বিজ্ঞাপনের খরচ চালু করে রাখে। বন্ধু তালিকায় অচেনা কাউকে যোগ করা হয়েছে কি না যাচাই করুন। ভবিষ্যতের জন্য বিশ্বস্ত যোগাযোগের ব্যবস্থা ও দুই ধাপের যাচাই চালু রাখুন এবং একই পাসওয়ার্ড অন্য কোথাও ব্যবহার করবেন না।',
    ],
    en: [
      'During recovery attempts, do not click links in messages or emails sent by the hacker — fake warning messages are often used to steal the password again. After regaining the account, check whether an advertising account or payment method has been attached, because hackers sometimes set up charges on someone else\'s card or run advertisements. Verify whether any stranger has been added to the friend list. For the future, keep trusted contacts and two-step verification switched on, and never use the same password anywhere else.',
    ],
  },
  'spot-fake-job-offer-freelancing-scam': {
    bn: [
      'প্রস্তাব পাওয়ার পর প্রথম যাচাইটি হলো প্রতিষ্ঠানের অস্তিত্ব: অফিসের ঠিকানা, ওয়েবসাইট ও ফোন নম্বর স্বাধীনভাবে খুঁজে মিলিয়ে দেখুন, শুধু প্রস্তাবপত্রে লেখা তথ্য বিশ্বাস করবেন না। সাক্ষাৎকারে কোম্পানি সম্পর্কে প্রশ্ন করুন — আসল নিয়োগকর্তা কাজের ধরন, দল ও বেতন কাঠামো পরিষ্কারভাবে বলতে পারেন, প্রতারকরা এসব প্রশ্ন এড়িয়ে টাকার প্রসঙ্গে ফিরে আসে। ফ্রিল্যান্সিংয়ে নতুন ক্লায়েন্টের ক্ষেত্রে প্ল্যাটফর্মের ভেতরেই যোগাযোগ ও পেমেন্ট রাখুন এবং কাজ শুরুর আগে শর্তগুলো লিখিতভাবে ঠিক করুন। সন্দেহ হলে পরিবার বা অভিজ্ঞ কারো সঙ্গে প্রস্তাবটি আলোচনা করুন — তাড়াহুড়োর চাপই প্রতারকের প্রধান অস্ত্র।',
    ],
    en: [
      'The first check after receiving an offer is whether the organisation exists: find and match its office address, website and phone number independently, and do not trust only the information written in the offer letter. Ask questions about the company in the interview — a real employer can explain the type of work, the team and the salary structure clearly, while scammers avoid such questions and return to the subject of money. In freelancing with a new client, keep communication and payment inside the platform and fix the terms in writing before starting work. If in doubt, discuss the offer with family or someone experienced — pressure to hurry is the scammer\'s main weapon.',
    ],
  },
  'write-job-application-bangla': {
    bn: [
      'আবেদনপত্রের মূল অংশে নিজের যোগ্যতার কথা বিজ্ঞপ্তির চাহিদার সঙ্গে মিলিয়ে লিখুন — বিজ্ঞপ্তিতে যে দক্ষতা বা অভিজ্ঞতা চাওয়া হয়েছে, তার সঙ্গে মেলে এমন তথ্যই সামনে আনুন। শিক্ষাগত যোগ্যতা লেখার সময় সর্বোচ্চ ডিগ্রি থেকে শুরু করুন এবং ফলাফল সংক্ষেপে উল্লেখ করুন; বিস্তারিত বিবরণ জীবনবৃত্তান্তে থাকবে। হাতে লিখলে পরিষ্কার হাতের লেখায়, কাটাকুটি ছাড়া লিখুন এবং পৃষ্ঠার দুই পাশে যথেষ্ট ফাঁকা জায়গা রাখুন। আবেদনের শেষে মোবাইল নম্বরটি সচল ও নিজের কি না নিশ্চিত করুন, কারণ সাক্ষাৎকারের ডাক ওই নম্বরেই আসবে।',
    ],
    en: [
      'In the main body of the application, present your qualifications matched against what the advertisement asks for — bring forward the information that fits the skills or experience requested. When writing educational qualifications, start from the highest degree and mention results briefly; the detailed account belongs in the CV. If writing by hand, write in clear handwriting without crossings-out and leave enough margin on both sides of the page. At the end of the application, make sure the mobile number is active and your own, because the interview call will come to that number.',
    ],
  },
  'start-small-business-bangladesh': {
    bn: [
      'নিবন্ধনের পাশাপাশি ব্যবসার প্রথম বছরের নগদ প্রবাহের একটি সরল হিসাব বানান: প্রতি মাসে ভাড়া, বেতন ও মাল কেনার খরচ কত, আর বিক্রি থেকে কত আসতে পারে। বিক্রি শুরু হওয়ার আগেই সব টাকা সাজসজ্জায় খরচ করে ফেললে চলতি খরচের টাকায় টান পড়ে। গ্রাহক পাওয়ার জন্য প্রথমে ছোট পরিসরে পরীক্ষা করুন — কোন পণ্য বা সেবা সত্যিই চলছে তা জেনে তারপর বড় বিনিয়োগ করুন। সব লেনদেনের রসিদ ও হিসাব শুরু থেকেই সংরক্ষণ করুন; পরে ব্যাংক ঋণ বা করের কাজে এই রেকর্ডই সবচেয়ে বেশি কাজে লাগে।',
    ],
    en: [
      'Alongside registration, make a simple cash-flow estimate for the first year of the business: how much rent, wages and stock will cost each month, and how much may come in from sales. Spending all the money on decoration before sales begin leaves running costs short of cash. To find customers, test on a small scale first — learn which product or service truly sells, and only then invest heavily. Keep receipts and accounts of every transaction from the start; this record is what helps most later with bank loans or tax matters.',
    ],
  },
  'find-qibla-direction': {
    bn: [
      'ফোনের কম্পাস ব্যবহারের সময় খেয়াল করুন অ্যাপটি আসল উত্তর (true north) নাকি চৌম্বকীয় উত্তর দেখাচ্ছে — বাংলাদেশে পার্থক্য সামান্য হলেও অন্য দেশে ভ্রমণে গেলে এই পার্থক্য বড় হতে পারে। মসজিদ বা নামাজের ঘরে থাকলে সেখানকার চিহ্নই অনুসরণ করুন, নিজের অ্যাপের সঙ্গে মিল না হলে অ্যাপের ক্যালিব্রেশন আবার করুন। বাসায় দিক ঠিক করার সময় দুটি আলাদা পদ্ধতিতে — যেমন অ্যাপ ও সূর্যের অবস্থান — মিলিয়ে নিলে নিশ্চিত হওয়া যায়। ভ্রমণে অচেনা জায়গায় থাকলে স্থানীয় মুসলিমদের জিজ্ঞেস করাও সহজ ও নির্ভরযোগ্য উপায়।',
    ],
    en: [
      'When using a phone compass, notice whether the app shows true north or magnetic north — the difference is small in Bangladesh, but when travelling in another country it can be large. In a mosque or prayer room, follow the mark there; if it disagrees with your app, calibrate the app again. When fixing the direction at home, confirming it by two different methods — such as an app and the position of the sun — gives confidence. In an unfamiliar place while travelling, asking local Muslims is also an easy and reliable way.',
    ],
  },
  'write-cv-first-job': {
    bn: [
      'সিভির দৈর্ঘ্য এক পৃষ্ঠায় রাখতে অপ্রাসঙ্গিক তথ্য বাদ দিন — যেমন প্রাথমিক বিদ্যালয়ের ফল বা চাকরির সঙ্গে সম্পর্কহীন শখের লম্বা তালিকা। প্রতিটি দক্ষতার পাশে তার প্রমাণের একটি ছোট ইঙ্গিত দিন: কোথায় শিখেছেন বা কোন কাজে ব্যবহার করেছেন। রেফারেন্স হিসেবে যাদের নাম দেবেন, তাদের আগেই জানিয়ে রাখুন যাতে নিয়োগকর্তা ফোন করলে তারা প্রস্তুত থাকেন। সিভি পাঠানোর পর আবেদনের একটি তালিকা রাখুন — কোন প্রতিষ্ঠানে, কবে, কোন পদের জন্য পাঠিয়েছেন — যাতে ডাক পেলে প্রস্তুতি নিতে সুবিধা হয়।',
    ],
    en: [
      'To keep the CV to one page, cut irrelevant information — such as primary school results or a long list of hobbies unrelated to the job. Beside each skill, give a small hint of its evidence: where you learned it or in which work you used it. Tell the people you name as references in advance, so they are prepared if the employer phones. After sending the CV, keep a list of applications — which organisation, when, and for which post — so preparation is easier if you are called.',
    ],
  },
  'check-electricity-bill-online-bangladesh': {
    bn: [
      'প্রতি মাসের বিলের একটি ছোট রেকর্ড রাখুন — মাস, ব্যবহৃত ইউনিট ও টাকার অঙ্ক — তাহলে হঠাৎ বিল বেড়ে গেলে কোন মাস থেকে বেড়েছে তা সহজে বোঝা যায় এবং অভিযোগের সময় প্রমাণ থাকে। বিল অস্বাভাবিক বেশি মনে হলে মিটারের রিডিং নিজে দেখে বিলের রিডিংয়ের সঙ্গে মেলান; অমিল থাকলে বিতরণ কোম্পানির অফিসে লিখিতভাবে জানান। বাসা বদলালে আগের বাসার বকেয়া পরিশোধের রসিদ সংরক্ষণ করুন, নইলে পরে সেই বকেয়া নিয়ে বিরোধ হতে পারে। শেষ তারিখ পার হওয়ার আগেই বিল দেওয়ার অভ্যাস করলে জরিমানা ও সংযোগ বিচ্ছিন্নের ঝুঁকি এড়ানো যায়।',
    ],
    en: [
      'Keep a small record of each month\'s bill — the month, units used and amount — so if the bill suddenly rises you can easily see from which month, and you have proof when complaining. If a bill seems unusually high, read the meter yourself and compare it with the reading on the bill; if they differ, inform the distribution company office in writing. When moving house, keep the receipt for clearing the previous home dues, or that arrears can become a dispute later. Paying before the due date as a habit avoids both fines and the risk of disconnection.',
    ],
  },
  'what-causes-rain': {
    bn: [
      'বৃষ্টি কেন সব জায়গায় সমান হয় না, তার কারণ বাতাসের গতিপথ: আর্দ্র বাতাস যেদিকে বয়, সেদিকেই বেশি বৃষ্টি হয়, আর পাহাড়ের বাতাসের দিকের ঢালে বৃষ্টি বেশি হলেও উল্টো দিক শুষ্ক থাকতে পারে। শহরে কংক্রিট ও ভবনের তাপে বাতাস বেশি গরম হয়ে ওপরে ওঠে বলে কখনো কখনো শহরের ওপরেই হঠাৎ ভারী বৃষ্টি নামে। বৃষ্টির ফোঁটার আকারও গুরুত্বপূর্ণ: বড় ফোঁটা দ্রুত পড়ে মাটিতে আঘাত করে, আর গুঁড়ি গুঁড়ি বৃষ্টি বাতাসে ভেসে অনেক দূর যায়। তাই একই মেঘ থেকে এক এলাকায় মুষলধারে বৃষ্টি আর পাশের এলাকায় সামান্য ছিটেফোঁটা হতে পারে।',
    ],
    en: [
      'Rain is not equal everywhere because of the path the air takes: moist air brings more rain wherever it flows, and the windward slope of a hill can be wet while the opposite side stays dry. In cities, heat from concrete and buildings makes air rise more strongly, so heavy rain sometimes falls suddenly over the city itself. Droplet size matters too: large drops fall fast and strike the ground, while fine drizzle drifts far on the wind. That is why the same cloud can pour over one area and only sprinkle the next.',
    ],
  },
  'set-up-new-wi-fi-router-home': {
    replaceIndex: 1,
    bn: [
      'সেটআপের সময় দুটি পাসওয়ার্ড আলাদা করে মনে রাখুন: একটি ওয়াই-ফাইয়ে যুক্ত হওয়ার পাসওয়ার্ড, আরেকটি রাউটারের সেটিংসে ঢোকার অ্যাডমিন পাসওয়ার্ড। দুটোই ডিফল্ট থেকে বদলে শক্ত পাসওয়ার্ড দিন এবং নিরাপদ জায়গায় লিখে রাখুন, কারণ অ্যাডমিন পাসওয়ার্ড ভুলে গেলে রাউটার রিসেট করা ছাড়া উপায় থাকে না। অতিথিদের জন্য আলাদা গেস্ট নেটওয়ার্ক চালু করা গেলে মূল পাসওয়ার্ড ভাগ করতে হয় না। সেটআপ শেষে রাউটারের ফার্মওয়্যার হালনাগাদ আছে কি না দেখুন — হালনাগাদে নিরাপত্তার ত্রুটি ঠিক হয়।',
      'সংযোগ না এলে ধাপে ধাপে যাচাই করুন: প্রথমে ক্যাবল ঠিক পোর্টে লাগানো আছে কি না, তারপর মডেম ও রাউটার দুটোই বন্ধ করে মডেম আগে চালু করে অপেক্ষা করে রাউটার চালু করুন। ISP-র সংযোগের ধরন ভুল বাছাই করলে ওয়াই-ফাই দেখা গেলেও ইন্টারনেট আসবে না; PPPoE হলে ISP-র দেওয়া ব্যবহারকারীর নাম ও পাসওয়ার্ড হুবহু বসাতে হয়। বাসা বড় হলে একটি রাউটারে সব ঘরে সংকেত নাও পৌঁছাতে পারে; সেক্ষেত্রে রাউটারের জায়গা বদলানো বা অতিরিক্ত অ্যাক্সেস পয়েন্টের কথা ভাবুন। তবু সমস্যা থাকলে ISP-র হেল্পলাইনে ফোন করার আগে রাউটারের গায়ের আলোগুলোর অবস্থা নোট করে রাখুন।',
    ],
    en: [
      'During setup, keep two passwords distinct in your mind: one for joining the Wi-Fi, and another admin password for entering the router settings. Change both from their defaults to strong passwords and write them down in a safe place, because a forgotten admin password leaves resetting the router as the only way back in. If a separate guest network can be switched on, you do not have to share the main password with visitors. After setup, check whether the router firmware is up to date — updates fix security flaws.',
      'If there is no connection, check step by step: first whether the cable is in the right port, then switch both modem and router off, turn the modem on first, wait, and then turn the router on. Choosing the wrong ISP connection type means Wi-Fi appears but the internet does not; with PPPoE, the username and password given by the ISP must be entered exactly. In a large home one router may not reach every room; consider moving the router or adding an access point. If the problem remains, note the state of the lights on the router before phoning the ISP helpline.',
    ],
  },
  'bangladeshi-banks-give-education-loans-studying-abroad': {
    bn: [
      'ঋণের আবেদনের আগে নিজের মোট খরচের একটি বাস্তব হিসাব বানান: টিউশন ফি, থাকা-খাওয়া, বিমান ভাড়া ও প্রাথমিক খরচ মিলিয়ে কত লাগবে এবং পরিবার থেকে কতটা জোগাড় সম্ভব। ঋণের অঙ্ক এই ঘাটতির সঙ্গে মিলিয়ে ঠিক করুন, সর্বোচ্চ সীমা পর্যন্ত নেওয়ার দরকার নেই। জামানত হিসেবে জমি বা ফ্ল্যাটের কাগজ লাগলে তার মালিকানা ও দলিল ঠিক আছে কি না আগেই যাচাই করুন, কারণ কাগজের জটিলতায় অনুমোদন আটকে যায়। কিস্তি শুরুর সময় ও মাসিক অঙ্ক লিখিতভাবে বুঝে নিন এবং পড়া শেষে চাকরি পেতে দেরি হলে বিকল্প পরিকল্পনা পরিবারের সঙ্গে আলোচনা করে রাখুন।',
    ],
    en: [
      'Before applying for a loan, make a realistic estimate of your total cost: tuition fees, living expenses, air fare and initial costs together, and how much the family can arrange. Fix the loan amount against that shortfall; there is no need to borrow up to the maximum limit. If land or flat documents are needed as collateral, check the ownership and deed in advance, because paperwork complications hold up approval. Understand in writing when repayment starts and what the monthly instalment will be, and discuss a fallback plan with the family in case finding work after studies takes time.',
    ],
  },
  'file-income-tax-return-online-bangladesh': {
    bn: [
      'রেজিস্ট্রেশনের সময় মোবাইল নম্বরটি নিজের নামে ও সচল রাখুন, কারণ যাচাইয়ের কোড ও গুরুত্বপূর্ণ বার্তা ওই নম্বরেই আসবে। ফরম পূরণের মাঝপথে তথ্য সংরক্ষণ করে রাখার সুবিধা থাকলে তা ব্যবহার করুন, যাতে সংযোগ বিচ্ছিন্ন হলেও আবার শুরু থেকে করতে না হয়। জমা দেওয়ার আগে হিসাবের সারসংক্ষেপটি পড়ুন — মোট আয়, করযোগ্য আয় ও প্রদেয় করের অঙ্ক আপনার কাগজপত্রের সঙ্গে মিলছে কি না। ভুল ধরা পড়লে জমা দেওয়ার আগেই সংশোধন করুন; জমার পর সংশোধনের প্রক্রিয়া তুলনামূলক জটিল। পাসওয়ার্ড ভুলে গেলে পোর্টালের নির্দেশিত পদ্ধতিতেই পুনরুদ্ধার করুন, কারো সাহায্যে অন্যের কম্পিউটারে লগইন করবেন না।',
    ],
    en: [
      'At registration, use a mobile number in your own name that stays active, because verification codes and important messages will come to that number. If the form lets you save progress midway, use it, so a dropped connection does not force you to start over. Before submitting, read the calculation summary — whether total income, taxable income and tax payable match your documents. Correct any error before submitting; correction afterwards is comparatively complicated. If you forget the password, recover it only through the method the portal directs, and do not log in on someone else\'s computer with another person\'s help.',
    ],
  },
  'write-professional-email-ai': {
    bn: [
      'প্রম্পটে নিজের লেখার একটি নমুনা দিয়ে বলতে পারেন এই সুরে লিখতে — তাহলে খসড়াটি আপনার স্বাভাবিক ভাষার কাছাকাছি আসে এবং সম্পাদনার কাজ কমে। উত্তরের ইমেইল লিখতে হলে মূল বার্তার সারকথা প্রম্পটে দিন, পুরো থ্রেড হুবহু তুলে দেবেন না, বিশেষ করে তাতে অন্যের ব্যক্তিগত তথ্য থাকলে। খসড়া পাওয়ার পর প্রথম ও শেষ লাইনটি নিজে লিখুন — সম্বোধন ও বিদায়ের লাইনেই পাঠক আপনার আন্তরিকতা বোঝেন। একই ধরনের ইমেইল বারবার লিখতে হলে ভালো একটি খসড়া সংরক্ষণ করে টেমপ্লেট হিসেবে ব্যবহার করুন, প্রতিবার নতুন করে এআইকে বলার দরকার নেই।',
    ],
    en: [
      'You can give the prompt a sample of your own writing and ask for that tone — the draft then comes closer to your natural voice and needs less editing. When writing a reply, give the prompt the gist of the original message rather than pasting the whole thread, especially if it contains someone else\'s personal information. After receiving the draft, write the first and last lines yourself — the greeting and closing are where the reader senses your sincerity. If you write the same kind of email repeatedly, save a good draft as a template instead of asking the AI afresh every time.',
    ],
  },
  'documents-needed-student-visa': {
    bn: [
      'কাগজপত্র গোছানোর সময় প্রতিটি নথির মেয়াদ যাচাই করুন: পাসপোর্টের মেয়াদ, ভাষা পরীক্ষার ফলের বৈধতা এবং আর্থিক কাগজের তারিখ — মেয়াদ পার হওয়া কাগজ আবেদন বাতিলের সাধারণ কারণ। ব্যাংক স্টেটমেন্টে হঠাৎ বড় অঙ্ক জমা হলে তার উৎসের প্রমাণ সঙ্গে রাখুন, কারণ ভিসা কর্মকর্তা টাকার উৎস সম্পর্কে প্রশ্ন করতে পারেন। সব কাগজের একটি করে ফটোকপি ও স্ক্যান আলাদা ফোল্ডারে রাখুন এবং মূল কাগজের তালিকা মিলিয়ে জমা দিন। সাক্ষাৎকার থাকলে নিজের কোর্স, বিশ্ববিদ্যালয় ও পড়া শেষের পরিকল্পনা সম্পর্কে স্পষ্ট ধারণা রাখুন — কাগজের সঙ্গে উত্তরের মিলই বিশ্বাসযোগ্যতা বাড়ায়।',
    ],
    en: [
      'While organising documents, check the validity of each one: passport expiry, language test result validity and the dates on financial papers — an expired document is a common reason for refusal. If a large sum was deposited suddenly into the bank statement, keep proof of its source with it, because the visa officer may ask where the money came from. Keep a photocopy and a scan of every document in a separate folder, and submit against a list of the originals. If there is an interview, have a clear idea of your course, university and plans after studying — answers that match the documents are what build credibility.',
    ],
  },
};
