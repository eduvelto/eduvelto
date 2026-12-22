// Eduvelto — Answers depth additions, borderline 400-word round
// (22 Dec 2026, lane C thin-enrich).
//
// Audit basis: live prerendered <main> word counts for every
// sitemap URL (22 Dec 2026, ~19:43-19:50 Asia/Dhaka) found no
// page under 300 words, but 24 Bangla answer pages sat at
// 328-349 words — close enough to the floor that a template
// change or a stricter unique-content counter could push them
// back under. This file adds one original, page-specific
// paragraph (bn + en) to each of those 24, lifting each page
// past 400 main words in Bangla (and adding the same depth in
// English). Additions are worked examples, checklists,
// contrasts and mistake-avoidance guidance that follow from
// the answer already on the page; no new fees, dates, limits
// or eligibility claims are introduced, and rules that can
// change stay pointed at the official source each answer
// already cites. No indexation change.

import type { AnswerDepth300Addition } from './verifiedAnswersDepth300';

export const ANSWER_DEPTH_400: Record<string, AnswerDepth300Addition> = {
  'what-is-two-factor-authentication': {
    bn: [
      'আরেকটি বিষয় মনে রাখুন: কোনো প্রতিষ্ঠান ফোন বা মেসেজে আপনার কোড চাইবে না — কেউ কোড চাইলে সেটি প্রতারণা, কোডটি তাকে দিলে দ্বিতীয় ধাপের সুরক্ষাই ভেঙে যায়। মাঝে মাঝে অ্যাকাউন্টের নিরাপত্তা অংশে গিয়ে কোন কোন ডিভাইসে লগইন করা আছে তা দেখুন; অচেনা ডিভাইস দেখলে সেটি সরিয়ে পাসওয়ার্ড বদলে ফেলুন। যেখানে পাসকি (passkey) ব্যবহারের সুযোগ আছে, সেখানে পাসকি চালু করা আরও ভালো, কারণ এটি ফিশিং পাতায় কাজ করে না — ভুয়া সাইটে পাসওয়ার্ড লিখলেও পাসকি সেখানে মিলবে না। তবে পাসকি বা অথেনটিকেটর যেটাই ব্যবহার করুন, ব্যাকআপ পদ্ধতি আগে থেকে ঠিক করে রাখুন, যাতে ফোন হারালেও অ্যাকাউন্টে ফেরা যায়।',
    ],
    en: [
      'One more point to remember: no genuine institution will phone or message you asking for your code — anyone who asks is running a scam, and handing the code over breaks the very protection the second step provides. From time to time, open the security section of your account and review which devices are signed in; if an unfamiliar device appears, remove it and change your password. Where passkeys are offered, turning them on is even better, because a passkey does not work on a phishing page — even if you type your password into a fake site, the passkey will not match there. Whichever method you use, though, set up a backup route in advance so you can still get back into the account if the phone is lost.',
    ],
  },
  'pay-government-fees-bkash': {
    bn: [
      'পেমেন্টের পর রসিদটি শুধু ফোনের গ্যালারিতে রেখে দেবেন না — স্ক্রিনশটের পাশাপাশি ট্রানজাকশন আইডি, তারিখ, সেবার নাম ও রেফারেন্স নম্বর একটি খাতা বা নোটে লিখে রাখুন, কারণ ফোন বদলালে বা ছবি মুছে গেলে এই লেখাই প্রমাণ হবে। ভুল রেফারেন্সে টাকা চলে গেলে নিজে থেকে আবার পেমেন্ট করবেন না; প্রথমে রসিদ নিয়ে সংশ্লিষ্ট অফিস বা bKash-এর অফিসিয়াল সহায়তায় যোগাযোগ করুন এবং তাদের নির্দেশনা অনুযায়ী এগোন। আরেকটি সতর্কতা: কোনো ব্যক্তির ব্যক্তিগত নম্বরে টাকা পাঠিয়ে সরকারি ফি দেওয়া যায় না — ফি সবসময় অ্যাপের নির্ধারিত সেবা বা এ-চালানের মাধ্যমেই দিতে হয়, কেউ ব্যক্তিগত নম্বর দিলে সেটি প্রতারণার লক্ষণ।',
    ],
    en: [
      'After paying, do not rely only on a screenshot in your phone gallery — also write the transaction ID, date, service name and reference number in a notebook or note, because if the phone changes or the image is deleted, that written record is your proof. If money goes to a wrong reference, do not simply pay again; first contact the relevant office or official bKash support with the receipt and follow their guidance. One more caution: a government fee can never be paid by sending money to someone’s personal number — the fee always goes through the designated service in the app or through A-Challan, so anyone offering a personal number is showing a sign of fraud.',
    ],
  },
  'apply-uk-student-visa-bangladesh': {
    bn: [
      'আবেদনের কাগজপত্র সাজানোর সময় একটি আলাদা ফাইলে সব নথির কপি রাখুন — পাসপোর্ট, CAS, আর্থিক প্রমাণ, শিক্ষাগত সনদ ও আবেদন ফরমের কপি — যাতে পরে কোনো তথ্য জানতে চাইলে দ্রুত দেখানো যায়। সাক্ষাৎকারে ডাক পেলে নিজের কোর্স, কেন এই প্রতিষ্ঠান বেছে নিয়েছেন এবং পড়া শেষে পরিকল্পনা কী, তা নিজের ভাষায় স্পষ্ট করে বলার প্রস্তুতি রাখুন; মুখস্থ উত্তর শুনতে অস্বাভাবিক লাগে। ভিসার সিদ্ধান্ত হাতে পাওয়ার আগে বিমানের টিকিট বা থাকার জায়গার জন্য অফেরতযোগ্য খরচ করবেন না, কারণ সিদ্ধান্তে দেরি হলে সেই টাকা ফেরত নাও পেতে পারেন। সবশেষে, আবেদনের প্রতিটি তথ্য যেন CAS ও পাসপোর্টের তথ্যের সঙ্গে হুবহু মেলে — নামের বানানের ছোট অমিলও অপ্রয়োজনীয় জটিলতা তৈরি করে।',
    ],
    en: [
      'While organising your documents, keep copies of everything in a separate file — passport, CAS, financial evidence, academic certificates and a copy of the application form — so anything asked for later can be shown quickly. If you are called to an interview, be ready to explain in your own words what your course is, why you chose this institution and what your plan is after studying; memorised answers sound unnatural. Do not spend non-refundable money on flights or accommodation before the visa decision arrives, because a delayed decision may mean that money is not returned. Finally, make sure every detail in the application matches the CAS and passport exactly — even a small spelling difference in a name creates unnecessary complications.',
    ],
  },
  'spot-phishing-email': {
    bn: [
      'ফিশিং এখন শুধু ইমেইলে আসে না — এসএমএস, মেসেঞ্জার বার্তা, এমনকি কিউআর কোডের মাধ্যমেও ভুয়া লিংকে নেওয়ার চেষ্টা হয়, তাই অচেনা জায়গার কিউআর কোড স্ক্যান করার আগে ভাবুন সেটি কোথায় নিয়ে যাবে। সংযুক্ত ফাইলের ক্ষেত্রে ফাইলের ধরন দেখুন: বিল বা রসিদের নামে পাঠানো অচেনা ফাইল খোলা ঝুঁকিপূর্ণ, বিশেষ করে যেসব ফাইল চালু করলে প্রোগ্রাম চলে। সন্দেহজনক বার্তা পেলে সেটি মুছে ফেলার আগে সম্ভব হলে প্রতিষ্ঠানের অফিসিয়াল চ্যানেলে রিপোর্ট করুন, এতে অন্যদেরও সতর্ক করা যায়। আর ভুল করে লিংকে তথ্য দিয়ে ফেললে দেরি না করে সেই অ্যাকাউন্টের পাসওয়ার্ড বদলান, দ্বিতীয় ধাপের যাচাই চালু করুন এবং ব্যাংকের তথ্য দিয়ে থাকলে সঙ্গে সঙ্গে ব্যাংকে জানান।',
    ],
    en: [
      'Phishing no longer arrives only by email — attempts to lead you to fake links also come through SMS, messenger messages and even QR codes, so before scanning a QR code in an unfamiliar place, consider where it will take you. With attachments, check the file type: opening an unknown file sent in the name of a bill or receipt is risky, especially files that run a program when opened. If a suspicious message arrives, report it through the institution’s official channel before deleting it where possible, so others can be warned too. And if you have already entered information on such a link by mistake, change that account’s password without delay, turn on two-step verification, and if bank details were given, inform the bank immediately.',
    ],
  },
  'why-is-ocean-blue': {
    bn: [
      'গভীরে রঙ হারিয়ে যাওয়ার এই ক্রমের কারণেই অনেক গভীর সমুদ্রের প্রাণী লাল রঙের হয় — সেখানে লাল আলো পৌঁছায় না বলে লাল শরীর প্রায় কালো দেখায় এবং শিকারির চোখ এড়ানো সহজ হয়। ডুবুরিরাও একই অভিজ্ঞতা পান: গভীরে নামলে প্রথমে লাল, তারপর কমলা ও হলুদ রং ম্লান হয়ে যায়, শেষে সবকিছু নীলচে-সবুজ লাগে। উপগ্রহ থেকে তোলা ছবিতে সমুদ্রের রঙের তারতম্য দেখে বিজ্ঞানীরা প্লাংকটনের পরিমাণ অনুমান করেন, যা মাছের খাদ্যের সঙ্গে সম্পর্কিত। মোহনা বা নদীর মুখে পানি ঘোলা ও বাদামি দেখালে বোঝা যায় পলি বেশি, আর হঠাৎ পানির রং বদলে গেলে তা দূষণ বা শৈবাল বেড়ে যাওয়ার ইঙ্গিত হতে পারে — তাই পানির রং পরিবেশের অবস্থা বোঝার একটি সহজ সংকেত।',
    ],
    en: [
      'This order in which colours disappear with depth is why many deep-sea creatures are red — red light never reaches there, so a red body looks almost black and is harder for predators to spot. Divers experience the same thing: as they descend, red fades first, then orange and yellow, until everything looks blue-green. In satellite images, scientists use variations in ocean colour to estimate how much plankton is present, which is linked to food for fish. Where water at a river mouth looks muddy and brown, sediment is high, and a sudden change in water colour can signal pollution or an algal bloom — so the colour of water is a simple indicator of the state of the environment.',
    ],
  },
  'why-is-sky-blue': {
    bn: [
      'উঁচু পাহাড়ে বা বিমান থেকে আকাশ আরও গাঢ় নীল দেখায়, কারণ ওপরে বাতাস পাতলা থাকায় ছড়ানোর মতো অণু কম থাকে। মেঘ সাদা দেখানোর কারণ উল্টো: মেঘের পানির ফোঁটা বাতাসের অণুর তুলনায় অনেক বড়, তাই সব রঙের আলো প্রায় সমানভাবে ছড়িয়ে সাদা লাগে। সূর্যোদয় ও সূর্যাস্তের আগে-পরের নীলচে আলোকে অনেক সময় সবচেয়ে সুন্দর আলো বলা হয়, কারণ তখন সরাসরি রোদ না থাকলেও আকাশের ছড়ানো নীল আলো চারদিকে সমানভাবে পড়ে। পোলারাইজড সানগ্লাস পরলে আকাশের নীল আরও গাঢ় লাগতে পারে, কারণ ছড়ানো আলোর একটি অংশ এই কাচ আটকে দেয়। অর্থাৎ আকাশের রং শুধু সূর্যের আলোর নয়, বাতাসে কী আছে এবং আপনি কোথা থেকে দেখছেন তার ওপরও নির্ভর করে।',
    ],
    en: [
      'From a high mountain or an aeroplane the sky looks an even deeper blue, because the air above is thinner and there are fewer molecules to scatter light. Clouds look white for the opposite reason: cloud droplets are far larger than air molecules, so they scatter all colours of light almost equally, which appears white. The bluish light just before sunrise and after sunset is often called the most beautiful light, because the scattered blue light of the sky falls evenly everywhere without direct sun. Wearing polarised sunglasses can make the sky look a deeper blue, because the lenses block part of the scattered light. In other words, the colour of the sky depends not only on sunlight, but also on what is in the air and where you are looking from.',
    ],
  },
  'delete-personal-data-website-app': {
    bn: [
      'অ্যাকাউন্ট নিষ্ক্রিয় করা আর মুছে ফেলা এক জিনিস নয় — নিষ্ক্রিয় করলে তথ্য সাধারণত থেকে যায় এবং আবার লগইন করলেই অ্যাকাউন্ট ফিরে আসে, কিন্তু মুছে ফেলার আবেদনে কোম্পানিকে তথ্য সরাতে হয়। মুছে ফেলার পরও কিছু তথ্য আইনি বা হিসাবের কারণে কিছুদিন রাখা হতে পারে, তাই নিশ্চিতকরণ বার্তায় কী রাখা হচ্ছে তা পড়ে নিন। সার্চ ইঞ্জিনে আপনার পুরোনো পাতা কিছুদিন দেখা যেতে পারে, কারণ তাদের কপি হালনাগাদ হতে সময় লাগে। আরেকটি জায়গা খেয়াল করুন: অন্য অ্যাপগুলোতে ওই অ্যাকাউন্ট দিয়ে লগইন করার অনুমতি দেওয়া থাকলে সেগুলোও বাতিল করুন, নইলে তথ্য ভাগাভাগি চলতে পারে। সবশেষে, মোছার আবেদনের তারিখ ও উত্তরের কপি নিজের কাছে রাখুন, যাতে পরে প্রশ্ন উঠলে দেখানো যায়।',
    ],
    en: [
      'Deactivating an account and deleting it are not the same thing — deactivation usually keeps the data and the account returns as soon as you log in again, whereas a deletion request requires the company to remove the data. Even after deletion, some information may be kept for a while for legal or accounting reasons, so read in the confirmation message what is being retained. Your old pages may still appear in search engines for a while, because their copies take time to update. Check one more place: if other apps were given permission to log in with that account, revoke those too, otherwise data sharing may continue. Finally, keep a copy of the date of your deletion request and the reply, so you can show it if questions arise later.',
    ],
  },
  'how-are-rainbows-formed': {
    bn: [
      'দুটি রংধনুর মাঝখানের আকাশ তুলনামূলক গাঢ় দেখায় — একে আলেকজান্ডারের গাঢ় ব্যান্ড বলা হয়, কারণ ওই দিক থেকে প্রতিফলিত আলো চোখে কম পৌঁছায়। কখনো মূল রংধনুর ভেতরের দিকে হালকা অতিরিক্ত রঙের ব্যান্ড দেখা যায়, যা ছোট ও প্রায় সমান আকারের ফোঁটার কারণে তৈরি হয়। চাঁদের আলোতেও রংধনু হতে পারে, তবে আলো কম থাকায় তা প্রায় সাদা দেখায় এবং চোখে রং ধরা পড়ে না। ছবি তুলতে চাইলে সূর্য পেছনে রেখে বৃষ্টির দিকে ক্যামেরা ধরুন এবং আকাশের বড় অংশ ফ্রেমে রাখুন, কারণ রংধনু অনেক উঁচু পর্যন্ত ওঠে। মনে রাখবেন, প্রত্যেক দর্শক নিজের অবস্থান থেকে আলাদা ফোঁটার আলো দেখেন, তাই দুজনের রংধনু হুবহু এক নয়।',
    ],
    en: [
      'The sky between two rainbows looks comparatively dark — this is called Alexander’s dark band, because less reflected light reaches the eye from that direction. Sometimes faint extra bands of colour appear inside the main rainbow, formed by small raindrops of nearly equal size. A rainbow can also form in moonlight, but the light is so weak that it looks almost white and the eye cannot pick out the colours. To photograph one, keep the sun behind you, point the camera towards the rain and include a large part of the sky in the frame, because a rainbow rises very high. Remember that each viewer sees light from different raindrops depending on position, so no two people see exactly the same rainbow.',
    ],
  },
  'translate-ai': {
    bn: [
      'অনুবাদে সবচেয়ে বেশি ভুল হয় বাগধারা ও সংস্কৃতি-নির্ভর কথায় — আক্ষরিক অনুবাদে অর্থ বদলে যেতে পারে, তাই এমন বাক্য আলাদা করে যাচাই করুন। আনুষ্ঠানিক চিঠি আর বন্ধুর সঙ্গে কথার ভাষা এক নয়; টুলকে প্রসঙ্গ জানালে, যেমন এটি অফিসের চিঠি নাকি বিজ্ঞাপনের লেখা, ফল অনেক ভালো হয়। লম্বা নথিতে একই পরিভাষা বারবার এলে প্রতিবার একই অনুবাদ ব্যবহার হচ্ছে কি না খেয়াল করুন, নইলে পাঠকের কাছে লেখা অসঙ্গত লাগে। সংখ্যা, তারিখ, নাম ও ঠিকানা অনুবাদের পর মূল লেখার সঙ্গে মিলিয়ে নেওয়া বাধ্যতামূলক অভ্যাস করুন। আর গোপন বা ব্যক্তিগত নথি অনুবাদের জন্য অচেনা ওয়েবসাইটে তুলবেন না — কোন টুলে লেখা দিচ্ছেন এবং তা সংরক্ষণ হয় কি না, তা আগে জেনে নিন।',
    ],
    en: [
      'Translation goes wrong most often with idioms and culture-bound expressions — a literal rendering can change the meaning, so check such sentences separately. The language of a formal letter is not the language of a chat with a friend; telling the tool the context, such as whether this is an office letter or advertising copy, improves the result a great deal. In a long document, watch whether the same term is translated the same way every time it appears, otherwise the writing feels inconsistent to the reader. Make it a fixed habit to compare numbers, dates, names and addresses against the original after translating. And do not upload confidential or personal documents to unfamiliar websites for translation — first find out which tool you are giving the text to and whether it is stored.',
    ],
  },
  'how-many-weeks-in-year': {
    bn: [
      'বাস্তব জীবনে এই বাড়তি দিনের প্রভাব দেখা যায় বেতন ও ভাড়ার হিসাবে: সাপ্তাহিক বেতন পেলে কোনো কোনো বছরে বাড়তি একটি বেতনের দিন পড়তে পারে, আবার সাপ্তাহিক ভাড়ায় বছরের মোট খরচ মাসিক ভাড়ার চেয়ে বেশি হতে পারে। পড়াশোনার পরিকল্পনায় বছরকে সপ্তাহে ভাগ করলে বোঝা যায় পরীক্ষার আগে আসলে কত সপ্তাহ হাতে আছে — ছুটি ও উৎসবের সপ্তাহ বাদ দিলে কার্যকর সপ্তাহ আরও কমে যায়। দুই সপ্তাহকে একসঙ্গে পক্ষ বা ফোর্টনাইট বলা হয়, যা অনেক দেশে বেতনের হিসাবে ব্যবহার হয়। ক্যালেন্ডারে সপ্তাহের নম্বর দেখলে মনে রাখুন, বছরের প্রথম ও শেষ সপ্তাহের নম্বর কোন পদ্ধতিতে গণনা করা হচ্ছে তার ওপর নির্ভর করে, তাই দুটি ক্যালেন্ডারে নম্বর আলাদা দেখাতে পারে।',
    ],
    en: [
      'In everyday life the effect of the extra day shows up in pay and rent calculations: with weekly pay, some years contain an extra pay day, while weekly rent can add up to more over a year than monthly rent. Dividing the year into weeks for study planning shows how many weeks really remain before an exam — once holidays and festival weeks are removed, the effective weeks are fewer still. Two weeks together are called a fortnight, which is used for pay cycles in many countries. When you see week numbers in a calendar, remember that the numbering of the first and last weeks depends on the counting method used, so two calendars may show different numbers.',
    ],
  },
  'take-screenshot-windows': {
    bn: [
      'শুধু একটি জানালার ছবি দরকার হলে সেই জানালাটি সক্রিয় করে নির্দিষ্ট জানালার স্ক্রিনশট নেওয়ার শর্টকাট ব্যবহার করুন, এতে আশপাশের অপ্রয়োজনীয় অংশ আসে না। লম্বা ওয়েবপাতার পুরোটা এক ছবিতে ধরতে সাধারণ স্ক্রিনশটে হয় না — সেক্ষেত্রে ব্রাউজারের নিজস্ব পূর্ণ পাতা সংরক্ষণের সুবিধা বা ছাপানোর অপশন থেকে পিডিএফ করে রাখা ভালো। স্ক্রিনশট থেকে লেখা বের করতে হলে ছবিটি পরিষ্কার ও বড় হরফে তুলুন, ঝাপসা ছবিতে অক্ষর চেনার টুল ভুল করে। কাজের প্রমাণ হিসেবে স্ক্রিনশট পাঠালে তারিখ ও সময় দেখা যায় এমন অংশ রাখলে পরে যাচাই সহজ হয়। আর ব্যক্তিগত বার্তা বা ব্যাংকের পাতার ছবি তোলার আগে ভাবুন ছবিটি কোথায় যাবে — একবার পাঠানো ছবি ফেরত নেওয়া যায় না।',
    ],
    en: [
      'If you need only one window, make that window active and use the shortcut for capturing a single window, so the surrounding clutter is left out. A long web page cannot fit into one ordinary screenshot — in that case the browser’s own full-page saving feature, or printing the page to PDF, works better. If you plan to extract text from a screenshot, capture it clearly and in large type, because text-recognition tools make mistakes on blurry images. When sending a screenshot as proof of work, keeping the part that shows the date and time makes later checking easier. And before capturing private messages or a banking page, think about where the image will go — once sent, an image cannot be taken back.',
    ],
  },
  'use-chatgpt-write-cv-cover-letter': {
    bn: [
      'লেখা তৈরি হওয়ার পর প্রতিটি দাবি নিজের সত্য তথ্যের সঙ্গে মেলান — এআই মাঝে মাঝে এমন দক্ষতা বা অভিজ্ঞতা যোগ করে দেয় যা আপনার নেই, আর সাক্ষাৎকারে তা ধরা পড়লে পুরো আবেদনের বিশ্বাসযোগ্যতা নষ্ট হয়। সংখ্যা দিয়ে অর্জন লিখলে তা যেন প্রমাণ করা যায়, যেমন কতজন শিক্ষার্থী পড়িয়েছেন বা কতটা সময় বাঁচিয়েছেন। প্রতিটি চাকরির জন্য একই চিঠি পাঠাবেন না; বিজ্ঞপ্তির মূল চাহিদা অনুযায়ী অন্তত প্রথম অনুচ্ছেদ ও দক্ষতার ক্রম বদলে নিন। নাম, ফোন নম্বর, ইমেইল ও তারিখ নিজে চোখে যাচাই করুন, কারণ এই ছোট ভুলগুলোই সবচেয়ে বেশি ক্ষতি করে। সবশেষে চিঠিটি জোরে পড়ে শুনুন — যেখানে নিজের মুখে আটকে যাবেন, সেখানে ভাষা সরল করা দরকার।',
    ],
    en: [
      'After the draft is generated, check every claim against your true information — AI sometimes adds skills or experience you do not have, and if that surfaces in an interview, the credibility of the whole application is damaged. If you state achievements with numbers, make sure they can be supported, such as how many students you taught or how much time you saved. Do not send the same letter for every job; at least adjust the first paragraph and the order of skills to match the main requirements of each circular. Check your name, phone number, email and dates with your own eyes, because these small mistakes do the most harm. Finally, read the letter aloud — wherever your own voice stumbles, the language needs simplifying.',
    ],
  },
  'protect-personal-data-using-ai': {
    bn: [
      'কাজের প্রয়োজনে লেখা দিতেই হলে আগে একটি কপি বানিয়ে নামের বদলে ছদ্মনাম, নম্বরের বদলে কাল্পনিক নম্বর বসিয়ে দিন — উত্তরের মান প্রায় একই থাকে, কিন্তু আসল তথ্য বাইরে যায় না। ব্রাউজারের এক্সটেনশন আকারে থাকা এআই টুলগুলো কোন কোন পাতা পড়তে পারে, সেই অনুমতি মাঝে মাঝে দেখে নিন; অপ্রয়োজনীয় অনুমতি বন্ধ রাখুন। চ্যাটের ইতিহাস মুছে ফেললেও তা সঙ্গে সঙ্গে সব জায়গা থেকে মুছে যায় কি না, তা সেবার নীতির ওপর নির্ভর করে, তাই মুছে ফেলাকে গোপনীয়তার গ্যারান্টি ভাববেন না। অফিস বা প্রতিষ্ঠানের নথির ক্ষেত্রে প্রতিষ্ঠানের নিয়ম মানুন — অনুমতি ছাড়া অভ্যন্তরীণ তথ্য বাইরের টুলে দেওয়া চাকরির ঝুঁকি তৈরি করতে পারে। সন্দেহ হলে তথ্যটি না দেওয়াই নিরাপদ সিদ্ধান্ত।',
    ],
    en: [
      'If work requires sharing a text, first make a copy and replace names with pseudonyms and numbers with invented ones — the quality of the answer stays almost the same, but the real information never leaves. From time to time, check which pages AI tools installed as browser extensions are allowed to read, and turn off permissions you do not need. Even after deleting chat history, whether it disappears everywhere at once depends on the service’s policy, so do not treat deletion as a guarantee of privacy. For office or institutional documents, follow the institution’s rules — giving internal information to an outside tool without permission can put your job at risk. When in doubt, not sharing the information is the safe decision.',
    ],
  },
  'what-is-tin-certificate': {
    bn: [
      'টিআইএন আর ব্যবসার বিআইএন এক জিনিস নয় — ব্যক্তির কর পরিচয় হলো টিআইএন, আর ব্যবসা প্রতিষ্ঠানের মূল্য সংযোজন কর সংক্রান্ত নিবন্ধন আলাদা বিষয়; কোন কাজে কোনটি লাগবে তা আগেই জেনে নিন। একজনের একটিই টিআইএন থাকা উচিত, তাই পুরোনো নম্বর ভুলে গেলে নতুন খোলার চেষ্টা না করে অফিসিয়াল পোর্টাল বা কর অঞ্চল থেকে আগেরটি উদ্ধারের পথ খুঁজুন। ব্যাংক বা অন্য অফিস অনেক সময় নম্বরটি অনলাইনে যাচাই করে, তাই সার্টিফিকেটের নাম ও জন্মতারিখ জাতীয় পরিচয়পত্রের সঙ্গে মিল থাকা জরুরি। সার্টিফিকেটের ছবি বা পিডিএফ নিজের নিরাপদ জায়গায় রাখুন, কিন্তু অচেনা কাউকে পাঠাবেন না — এই নম্বর দিয়ে আপনার নামে ভুয়া কাজ করার চেষ্টা হতে পারে।',
    ],
    en: [
      'A TIN and a business BIN are not the same thing — the TIN is an individual’s tax identity, while a business’s value-added tax registration is a separate matter, so find out in advance which one a task requires. One person should have only one TIN, so if you have forgotten an old number, look for the route to recover it through the official portal or your tax circle instead of trying to open a new one. Banks and other offices often verify the number online, so the name and date of birth on the certificate must match your National ID card. Keep an image or PDF of the certificate in a safe place of your own, but do not send it to strangers — the number could be misused to attempt fraudulent work in your name.',
    ],
  },
  'interview-weaknesses': {
    bn: [
      'উত্তরটি সাজাতে ছোট একটি কাঠামো ব্যবহার করুন: দুর্বলতাটি এক বাক্যে বলুন, তারপর কী পদক্ষেপ নিয়েছেন তা বলুন, শেষে তার ফলাফলের একটি নির্দিষ্ট উদাহরণ দিন। যেমন শুধু বলা নয় যে এখন তালিকা করে কাজ করেন, বরং বলুন গত কয়েক মাসে কোনো নির্ধারিত কাজ বাদ পড়েনি — নির্দিষ্ট ফল শুনলে উত্তর বিশ্বাসযোগ্য হয়। উত্তরটি বাড়িতে জোরে বলে অনুশীলন করুন এবং সময় মাপুন; এক মিনিটের বেশি লম্বা হলে তা ছোট করুন, কারণ এই প্রশ্নে লম্বা ব্যাখ্যা আত্মরক্ষামূলক শোনায়। পদ অনুযায়ী দুর্বলতা বদলাতে পারে, তাই প্রতিটি সাক্ষাৎকারের আগে ভাবুন ওই কাজের মূল দক্ষতার সঙ্গে কোন দুর্বলতা সাংঘর্ষিক হবে না। সততা আর উন্নতির প্রমাণ — এই দুটো একসঙ্গে থাকলেই উত্তরটি শক্ত হয়।',
    ],
    en: [
      'Use a small structure to shape the answer: state the weakness in one sentence, then say what step you took, and finish with a specific example of the result. Rather than only saying that you now work from a list, add that no scheduled task has been missed in the last few months — a concrete result makes the answer believable. Practise the answer aloud at home and time it; if it runs longer than a minute, shorten it, because a long explanation to this question sounds defensive. The right weakness can differ by post, so before each interview consider which weakness would not conflict with the core skills of that job. Honesty together with evidence of improvement is what makes the answer strong.',
    ],
  },
  'open-bkash-account': {
    bn: [
      'অ্যাকাউন্ট খোলার সময় যে মোবাইল নম্বর ব্যবহার করবেন, সেটি যেন নিজের নামে নিবন্ধিত ও দীর্ঘদিন ব্যবহারের নম্বর হয় — অন্যের সিমে অ্যাকাউন্ট খুললে পরে নম্বর বদল বা যাচাইয়ে জটিলতা তৈরি হয়। অ্যাপটি সবসময় অফিসিয়াল স্টোর থেকে হালনাগাদ রাখুন এবং ফোনে স্ক্রিন লক ব্যবহার করুন, কারণ ফোন হাতে পেলেই অ্যাকাউন্টে ঢোকার চেষ্টা করা যায়। অপরিচিত নম্বর থেকে ফোন করে নিজেকে অফিসের লোক পরিচয় দিয়ে পিন, ওটিপি বা যাচাইয়ের কোড চাইলে সঙ্গে সঙ্গে ফোন কেটে দিন — প্রকৃত প্রতিষ্ঠান এগুলো কখনো চায় না। অ্যাকাউন্টের তথ্যে নামের বানান বা জন্মতারিখে ভুল থাকলে শুরুতেই অফিসিয়াল পথে সংশোধনের চেষ্টা করুন, পরে লেনদেনের সীমা বা যাচাইয়ে আটকে যেতে পারেন।',
    ],
    en: [
      'The mobile number you use to open the account should be registered in your own name and one you will keep for a long time — opening an account on someone else’s SIM creates complications later when the number changes or verification is needed. Always keep the app updated from the official store and use a screen lock on the phone, because anyone holding the phone may try to enter the account. If an unknown number calls claiming to be from the office and asks for your PIN, OTP or verification code, hang up at once — a genuine institution never asks for these. If the spelling of your name or your date of birth is wrong in the account details, try to correct it through the official route at the start, or you may get stuck later on transaction limits or verification.',
    ],
  },
  'write-leave-application-school-office': {
    bn: [
      'আবেদন জমা দেওয়ার পর একটি কপি নিজের কাছে রাখুন এবং সম্ভব হলে গ্রহণের স্বাক্ষর বা তারিখসহ প্রমাণ নিন, যাতে পরে অনুপস্থিতি নিয়ে প্রশ্ন উঠলে দেখানো যায়। অসুস্থতার ছুটিতে চিকিৎসকের সনদ চাওয়া হলে তা আবেদনের সঙ্গে যুক্ত করুন, আর পারিবারিক কারণে ছুটি হলে কারণটি সংক্ষেপে ও সত্যভাবে লিখুন — অতিরিক্ত বিবরণ দেওয়ার প্রয়োজন নেই। অফিসের ক্ষেত্রে ছুটির সময় আপনার জরুরি কাজ কে দেখবেন, তা এক লাইনে উল্লেখ করলে অনুমোদন সহজ হয় এবং কাজ আটকে থাকে না। ছুটি বাড়ানোর প্রয়োজন হলে আগের ছুটি শেষ হওয়ার আগেই জানান, ফিরে এসে ব্যাখ্যা দেওয়ার চেয়ে আগে জানানো সবসময় ভালো। হাতের লেখা আবেদনে কাটাকুটি এড়িয়ে পরিষ্কার করে লিখুন, কারণ প্রথম ধারণাটাই পাঠকের মনে থেকে যায়।',
    ],
    en: [
      'After submitting the application, keep a copy for yourself and, where possible, take proof of receipt with a signature or date, so it can be shown if your absence is questioned later. If a medical certificate is asked for in case of sick leave, attach it to the application, and for family reasons write the cause briefly and truthfully — extra detail is not needed. In an office, mentioning in one line who will handle your urgent work during the leave makes approval easier and keeps work from stalling. If the leave needs extending, inform them before the current leave ends; telling in advance is always better than explaining after returning. In a handwritten application, write cleanly without crossings-out, because the first impression stays with the reader.',
    ],
  },
  'how-is-honey-made': {
    bn: [
      'মৌমাছিরা ফুলের খোঁজ পেলে চাকে ফিরে বিশেষ নাচের মাধ্যমে সঙ্গীদের দিক ও দূরত্ব জানায় — এই নাচ দেখে অন্য কর্মীরা সেই ফুলের জায়গায় পৌঁছে যায়। চাকে আনা অমৃত পাকা হতে সময় লাগে: মৌমাছিরা ডানা ঝাপটিয়ে পানি কমায় এবং পানি যথেষ্ট কমলে কোষের মুখ মোম দিয়ে বন্ধ করে দেয়, যাতে মধু নষ্ট না হয়। কোন ফুল থেকে অমৃত এসেছে তার ওপর মধুর রং, গন্ধ ও স্বাদ বদলায় — সরিষা ফুলের মধু আর লিচু ফুলের মধুর স্বাদ এক নয়। ঋতু বদলালে একই চাকের মধুর স্বাদও বদলাতে পারে, কারণ আশপাশের ফুল বদলে যায়। তাই মধুর স্বাদে পার্থক্য মানেই তা ভেজাল, এমন সিদ্ধান্তে যাওয়া ঠিক নয়।',
    ],
    en: [
      'When bees find flowers, they return to the hive and use a special dance to tell their companions the direction and distance — watching this dance, other workers reach the same flowers. Nectar brought to the hive takes time to ripen: the bees fan their wings to reduce the water, and when the water is low enough they seal the cell with wax so the honey does not spoil. The colour, smell and taste of honey depend on which flowers the nectar came from — mustard-flower honey and litchi-flower honey do not taste the same. As the season changes, honey from the same hive can taste different too, because the surrounding flowers change. So a difference in taste does not by itself mean the honey is adulterated.',
    ],
  },
  'write-genuine-student-requirement-australia': {
    bn: [
      'চারটি উত্তরের মধ্যে যেন একই তথ্যের অমিল না থাকে, সেদিকে খেয়াল রাখুন — এক জায়গায় চাকরির কথা আর অন্য জায়গায় বেকার থাকার কথা লিখলে পুরো আবেদন সন্দেহজনক হয়। কোর্স বাছাইয়ের যুক্তিতে আগের পড়াশোনা থেকে এই কোর্সে যাওয়ার ধারাবাহিকতা দেখান; বিষয় বদলালে কেন বদলাচ্ছেন তার বিশ্বাসযোগ্য কারণ লিখুন। এজেন্টের তৈরি একই লেখা হুবহু জমা দেবেন না, কারণ একই ভাষার অনেক আবেদন দেখলে তা সহজেই ধরা পড়ে এবং আপনার নিজের পরিস্থিতির সঙ্গে মেলে না। প্রতিটি দাবির পাশে কোন কাগজ প্রমাণ হিসেবে যাচ্ছে, তার একটি তালিকা নিজের কাছে রাখুন। জমা দেওয়ার আগে উত্তরগুলো জোরে পড়ুন — যেখানে নিজের কাছেই অস্পষ্ট লাগবে, সেখানে তথ্য যোগ করে স্পষ্ট করুন।',
    ],
    en: [
      'Make sure the four answers do not contradict each other — writing about a job in one place and being unemployed in another makes the whole application look doubtful. In explaining your course choice, show the continuity from your previous studies to this course; if you are changing subjects, give a believable reason for the change. Do not submit identical text prepared by an agent word for word, because many applications in the same language are easily noticed and will not match your own situation. Keep a list for yourself of which document supports each claim. Before submitting, read the answers aloud — wherever they feel unclear even to you, add information to make them clear.',
    ],
  },
  'apostille-document-bangladesh': {
    bn: [
      'কাগজ অনুবাদ লাগলে অনুবাদ ও অ্যাপোস্টিলের ক্রমটি গন্তব্য প্রতিষ্ঠান থেকে আগেই জেনে নিন — কোথাও মূল কাগজে অ্যাপোস্টিলের পর অনুবাদ চাওয়া হয়, কোথাও অনুবাদসহ সত্যায়ন লাগে; ভুল ক্রমে করালে আবার করতে হতে পারে। অ্যাপোস্টিল করা কাগজের স্ক্যান নিজের কাছে সংরক্ষণ করুন এবং মূল কপি যত্নে রাখুন, কারণ হারালে পুরো প্রক্রিয়া আবার করতে হয়। কোন কাগজের মেয়াদ আছে কি না তাও দেখুন — পুরোনো সনদে অ্যাপোস্টিল হলেও গ্রহণকারী প্রতিষ্ঠান সাম্প্রতিক কাগজ চাইতে পারে। দালাল বা অচেনা মধ্যস্থতাকারীকে মূল কাগজ দেওয়ার আগে সাবধান হোন; সরকারি সেবা সরাসরি অফিসিয়াল পথেই নেওয়া নিরাপদ। সবশেষে, জমা দেওয়ার আগে গন্তব্য প্রতিষ্ঠানের তালিকার সঙ্গে প্রতিটি কাগজ মিলিয়ে দেখুন।',
    ],
    en: [
      'If a document needs translation, find out the order of translation and apostille from the destination institution in advance — some places want translation after the apostille on the original, others want certification together with the translation; doing it in the wrong order may mean doing it again. Keep a scan of the apostilled document for yourself and store the original carefully, because losing it means repeating the whole process. Also check whether any document has a validity period — even with an apostille, the receiving institution may ask for a recent document. Be careful before handing originals to brokers or unknown intermediaries; taking a government service directly through the official route is safer. Finally, before submitting, match every document against the destination institution’s list.',
    ],
  },
  'use-google-gemini-google-docs-sheets': {
    bn: [
      'শিটসে জেমিনির দেওয়া ফর্মুলা ব্যবহারের আগে ছোট একটি উদাহরণ দিয়ে যাচাই করুন — জানা উত্তরের সঙ্গে মিললে তবেই পুরো টেবিলে প্রয়োগ করুন, কারণ ভুল ফর্মুলা নীরবে ভুল ফল দেয়। নথিতে বড় পরিবর্তন করার আগে একটি কপি বানিয়ে নিন, যাতে ফল পছন্দ না হলে আগের সংস্করণে ফেরা যায়; সংস্করণ ইতিহাস থেকেও পুরোনো অবস্থা ফিরিয়ে আনা যায়। নির্দেশ দেওয়ার সময় কাঙ্ক্ষিত আকার স্পষ্ট করুন, যেমন কত শব্দে সারাংশ চান বা টেবিলে কোন কোন কলাম থাকবে — নির্দিষ্ট নির্দেশে ফল অনেক নির্ভুল হয়। প্রতিষ্ঠানের গোপন তথ্য বা অন্যের ব্যক্তিগত তথ্য নথিতে থাকলে তা এআই দিয়ে প্রক্রিয়া করার আগে প্রতিষ্ঠানের নিয়ম জেনে নিন। সবশেষে, তৈরি লেখা নিজের ভাষায় একবার পড়ে ঠিক করে নিন, হুবহু জমা দেবেন না।',
    ],
    en: [
      'Before using a formula Gemini gives you in Sheets, test it on a small example — apply it to the whole table only when it matches a known answer, because a wrong formula silently produces wrong results. Before making a big change to a document, make a copy so you can return to the earlier version if you dislike the result; the version history can also restore an older state. When giving instructions, state the shape you want clearly, such as how many words the summary should be or which columns the table should have — specific instructions produce far more accurate results. If the document contains an institution’s confidential information or someone else’s personal data, learn the institution’s rules before processing it with AI. Finally, read the generated text once in your own words and fix it; do not submit it exactly as generated.',
    ],
  },
  'get-e-tin-certificate-online': {
    bn: [
      'নিবন্ধনের পাসওয়ার্ড ও টিআইএন নম্বর আলাদা নিরাপদ জায়গায় লিখে রাখুন — শুধু ফোনে রাখলে ফোন হারালে দুটোই হারাতে পারেন। একবার টিআইএন হয়ে গেলে দ্বিতীয়বার নতুন করে খোলার চেষ্টা করবেন না; নম্বর ভুলে গেলে অফিসিয়াল পোর্টালে লগইন করে বা কর অঞ্চল থেকে আগের নম্বরই উদ্ধার করুন, কারণ একজনের একাধিক নম্বর থাকলে পরে জটিলতা তৈরি হয়। সার্টিফিকেটে ভুল থাকলে তা নিয়ে ব্যাংক বা অফিসে গিয়ে তর্ক না করে সংশোধনের অফিসিয়াল পথ অনুসরণ করুন এবং সংশোধিত কপি পেলে পুরোনোটি বাতিল করে রাখুন। ঠিকানা বা মোবাইল নম্বর বদলালে পোর্টালে হালনাগাদ করুন, যাতে গুরুত্বপূর্ণ নোটিশ অন্যের কাছে না যায়। আর টিআইএন খুলে দেওয়ার নামে কেউ টাকা চাইলে বুঝবেন সেটি অপ্রয়োজনীয় — কাজটি নিজেই করা যায়।',
    ],
    en: [
      'Write the registration password and the TIN number down in a separate safe place — keeping them only on the phone means losing both if the phone is lost. Once a TIN exists, do not try to open a second one; if you forget the number, recover the original by logging in to the official portal or through your tax circle, because having more than one number creates complications later. If the certificate contains a mistake, follow the official correction route instead of arguing at a bank or office, and when the corrected copy arrives, discard the old one. If your address or mobile number changes, update it on the portal so important notices do not go to someone else. And if anyone asks for money to open a TIN for you, understand that it is unnecessary — the task can be done by yourself.',
    ],
  },
  'govt-job-age-limit': {
    bn: [
      'বয়স হিসাবের একটি উদাহরণ দেখুন: বিজ্ঞপ্তিতে যদি বলা থাকে নির্দিষ্ট তারিখে বয়স সীমার মধ্যে থাকতে হবে, তাহলে সেই তারিখে আপনার বয়স কত দাঁড়ায় তা জন্মতারিখ থেকে হিসাব করুন, আবেদনের দিনের বয়স নয়। কোনো কোনো পদের ক্ষেত্রে আলাদা নিয়ম বা ছাড় থাকতে পারে, তাই সামাজিক মাধ্যমের পোস্ট দেখে সিদ্ধান্ত না নিয়ে মূল বিজ্ঞপ্তির শর্ত পড়ুন। আবেদনের শেষ দিনের জন্য অপেক্ষা করবেন না — শেষ দিকে সার্ভারে চাপ বাড়ে এবং ছোট ভুল সংশোধনের সময় থাকে না। আবেদন জমা দেওয়ার পর প্রাপ্তি বা আবেদনপত্রের কপি সংরক্ষণ করুন, যাতে পরে কোনো তথ্য নিয়ে প্রশ্ন উঠলে দেখানো যায়। বয়স নিয়ে সন্দেহ থাকলে আবেদনের আগেই সংশ্লিষ্ট কর্তৃপক্ষের অফিসিয়াল তথ্য থেকে নিশ্চিত হোন।',
    ],
    en: [
      'Consider an example of the age calculation: if the circular says your age must be within the limit on a specified date, calculate your age on that date from your date of birth, not your age on the day you apply. Some posts may have separate rules or relaxations, so read the conditions in the original circular instead of deciding from social media posts. Do not wait for the last day to apply — servers come under pressure near the deadline and there is no time left to correct small mistakes. After submitting, keep the acknowledgement or a copy of the application so it can be shown if any detail is questioned later. If you are unsure about the age rule, confirm it from the relevant authority’s official information before applying.',
    ],
  },
  'why-does-ice-float-water': {
    bn: [
      'পানির এই অস্বাভাবিক আচরণ হ্রদ ও পুকুরের জীবনের জন্য গুরুত্বপূর্ণ: ঠান্ডায় উপরিভাগের পানি ভারী হয়ে নিচে নামে, কিন্তু নির্দিষ্ট তাপমাত্রার নিচে ঠান্ডা পানি হালকা হয়ে ওপরে থেকে জমে যায়, ফলে নিচের পানি তুলনামূলক উষ্ণ থাকে। বসন্ত ও শরতে পানির স্তর উল্টে যাওয়ার এই প্রক্রিয়ায় পুষ্টি উপাদান ওপর-নিচে মিশে যায়, যা জলজ প্রাণীর জন্য উপকারী। ঘরের ক্ষেত্রেও এর প্রভাব আছে: ফ্রিজে পুরো ভরা বোতল রাখলে জমার সময় আয়তন বেড়ে বোতল ফেটে যেতে পারে, তাই কিছুটা খালি জায়গা রাখুন। শীতের দেশে পানির পাইপ জমে ফেটে যাওয়ার কারণও এই প্রসারণ। অর্থাৎ বরফ ভাসার পেছনের একই ধর্ম প্রকৃতি ও দৈনন্দিন জীবন দুই জায়গাতেই কাজ করে।',
    ],
    en: [
      'This unusual behaviour of water matters for life in lakes and ponds: as the surface cools it becomes heavier and sinks, but below a certain temperature cold water becomes lighter, stays on top and freezes, so the water below remains comparatively warm. In spring and autumn this overturning of water layers mixes nutrients up and down, which benefits aquatic life. The same property affects the home too: a completely full bottle in the freezer can crack as the volume expands on freezing, so leave some empty space. Bursting water pipes in cold countries are also caused by this expansion. In other words, the same property behind floating ice is at work both in nature and in everyday life.',
    ],
  },
};
