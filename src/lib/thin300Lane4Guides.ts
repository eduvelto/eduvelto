// Eduvelto — 300+ word buffer guides, lane 4 (22 Dec 2026):
// news / admissions / jobs / opportunities / convert.
//
// Audit basis: every sitemap URL in those five sections (510 locale
// pages) was measured against the prerendered <main> text in dist
// after commit 459f4af4. None was under 300 words (minimum 301),
// but 16 locale pages sat between 301 and 349 words — close enough
// to the floor that a small template change could push them under.
// The guides below add an original reader buffer to exactly those
// pages. No new facts, dates, fees, seats or eligibility conditions
// are added; study-method and how-to-read-the-page guidance only.
// No public counts, status labels or bylines are introduced, and
// no indexation behaviour changes.

import type { ThinGuide } from './thinLane4Guides';

// ---------------------------------------------------------------------------
// Admission unit pages that measured 301-349 main words
// (keyed by "<institution>/<unit>" route)
// ---------------------------------------------------------------------------

export const ADMISSION_BUFFER_GUIDES: Record<string, ThinGuide> = {
  'engineering/buet': {
    headingBn: 'BUET প্রস্তুতিতে এই পাতাটি যেভাবে ব্যবহার করবেন',
    headingEn: 'How to use this page in your BUET preparation',
    paragraphsBn: [
      'এই পাতার বিষয় ও নম্বর-বণ্টনের তথ্য দিয়ে প্রথমে নিজের শক্তি ও দুর্বলতা আলাদা করুন। যে বিষয়ে ভিত্তি দুর্বল, সেখানে পাঠ্যবইয়ের ধারণা পরিষ্কার না করে সরাসরি কঠিন সমস্যায় যাওয়া ঠিক নয়; আগে মূল সূত্র ও তার প্রয়োগ বুঝুন, তারপর ধাপে ধাপে জটিল প্রশ্নে যান। প্রতিদিনের পড়ায় লেখার অনুশীলন রাখুন, কারণ পরীক্ষার হলে শুধু জানা থাকলেই হয় না — নির্ধারিত সময়ে পরিষ্কারভাবে উপস্থাপন করাও সমান জরুরি।',
      'আবেদন ও পরীক্ষা সংক্রান্ত যেকোনো সিদ্ধান্তের আগে এই পাতায় উল্লেখিত উৎস থেকে সর্বশেষ বিজ্ঞপ্তি মিলিয়ে নিন, কারণ শর্ত ও সময়সূচি প্রতি শিক্ষাবর্ষে বদলাতে পারে। প্রস্তুতির শেষ দিকে নতুন অধ্যায় ধরার বদলে আগের ভুলগুলো পুনরায় দেখা বেশি কাজে দেয়: কোন ধরনের প্রশ্নে বারবার ভুল হচ্ছে তা খাতায় লিখে রাখলে শেষ মুহূর্তের রিভিশন অনেক বেশি লক্ষ্যভিত্তিক হয়।',
    ],
    paragraphsEn: [
      'Start by using the subjects and marks information on this page to separate your strengths from your weak areas. Where the foundation is shaky, jumping straight to hard problems rarely helps; clear the textbook concept first, understand how each formula is applied, and only then move to more complex questions. Keep written practice in your daily routine, because in the examination hall knowing is not enough — presenting the answer clearly within the time limit matters just as much.',
      'Before any decision about applying or sitting the test, check the latest circular from the source named on this page, since conditions and schedules can change from one session to the next. Near the end of preparation, revisiting earlier mistakes usually pays off more than starting new chapters: note down the kinds of questions you keep getting wrong, and your final revision becomes far more focused.',
    ],
    bulletsBn: [
      'দুর্বল বিষয়ে আগে ধারণা পরিষ্কার করুন, তারপর কঠিন সমস্যায় যান।',
      'প্রতিদিন সময় ধরে লেখার অনুশীলন রাখুন।',
      'আবেদনের আগে মূল বিজ্ঞপ্তির সঙ্গে শর্ত মিলিয়ে নিন।',
    ],
    bulletsEn: [
      'Clear the concept in weak subjects before attempting hard problems.',
      'Practise writing against the clock every day.',
      'Match the conditions against the original circular before applying.',
    ],
  },
  'gst/b': {
    headingBn: 'GST বি ইউনিটের প্রস্তুতি সাজানোর পরামর্শ',
    headingEn: 'Planning your GST B unit preparation',
    paragraphsBn: [
      'মানবিক শাখার এই ইউনিটে ভাষা ও সাধারণ জ্ঞানের দখলই প্রস্তুতির কেন্দ্র। বাংলা ও ইংরেজি ব্যাকরণের নিয়ম মুখস্থ করার পাশাপাশি প্রতিটি নিয়মের উদাহরণ নিজে তৈরি করে অনুশীলন করুন; এতে পরীক্ষায় নতুন বাক্য এলেও নিয়ম প্রয়োগ করা সহজ হয়। সাধারণ জ্ঞানের ক্ষেত্রে সাম্প্রতিক তথ্যের পাশাপাশি বাংলাদেশের ইতিহাস, ভূগোল ও সংবিধানভিত্তিক মৌলিক ধারণা বারবার ঝালিয়ে নিন।',
      'এই পাতায় দেওয়া বিষয় ও নম্বরের কাঠামো দেখে সাপ্তাহিক রুটিন ভাগ করুন, যাতে কোনো বিষয় দীর্ঘদিন বাদ না পড়ে। আবেদন, বিশ্ববিদ্যালয় পছন্দ ও ভর্তির ধাপ সম্পর্কে চূড়ান্ত তথ্য সবসময় এই পাতার উৎসে উল্লেখিত অফিসিয়াল বিজ্ঞপ্তি থেকে যাচাই করুন। মডেল টেস্ট দেওয়ার পর শুধু নম্বর দেখে থামবেন না — ভুল প্রশ্নগুলোর বিষয় লিখে রেখে পরের সপ্তাহের পড়ায় সেগুলোকে অগ্রাধিকার দিন।',
    ],
    paragraphsEn: [
      'For this humanities unit, command of language and general knowledge sits at the centre of preparation. Alongside learning Bangla and English grammar rules, build your own examples for each rule and practise with them; that makes applying the rule to an unfamiliar sentence in the exam much easier. For general knowledge, keep refreshing the basic ideas from Bangladesh history, geography and the constitution alongside recent information.',
      'Use the subject and marks structure on this page to divide your weekly routine so no subject is left untouched for long. Always verify the final word on applications, university choice and admission steps from the official circular named as the source on this page. After a model test, do not stop at the score — write down the topics behind your wrong answers and give them priority in the following week of study.',
    ],
    bulletsBn: [
      'ব্যাকরণের নিয়মের সঙ্গে নিজের তৈরি উদাহরণ অনুশীলন করুন।',
      'সাপ্তাহিক রুটিনে সব বিষয় ঘুরিয়ে পড়ুন।',
      'ভুলের বিষয় লিখে রেখে পরের সপ্তাহে অগ্রাধিকার দিন।',
    ],
    bulletsEn: [
      'Practise grammar rules with examples you build yourself.',
      'Rotate every subject through your weekly routine.',
      'Note the topics behind mistakes and prioritise them next week.',
    ],
  },
  'gst/c': {
    headingBn: 'GST সি ইউনিটের প্রস্তুতি সাজানোর পরামর্শ',
    headingEn: 'Planning your GST C unit preparation',
    paragraphsBn: [
      'ব্যবসায় শিক্ষা শাখার এই ইউনিটে হিসাববিজ্ঞান ও অর্থায়নের ধারণাগত ভিত্তি শক্ত করা সবচেয়ে গুরুত্বপূর্ণ। প্রতিটি অধ্যায়ের মূল সংজ্ঞা ও সূত্র নিজের ভাষায় লিখে রাখুন এবং তারপর সমস্যা সমাধানে যান; শুধু সমাধান দেখে গেলে পরীক্ষায় সংখ্যা বদলালেই আটকে যাওয়ার ঝুঁকি থাকে। ব্যবস্থাপনা ও বিপণনের ক্ষেত্রে তত্ত্বের পাশাপাশি বাস্তব উদাহরণের সঙ্গে মিলিয়ে পড়লে মনে রাখা সহজ হয়।',
      'এই পাতার বিষয় ও নম্বরের তথ্য অনুযায়ী কোন বিষয়ে কতটা সময় দেবেন তা আগেই ঠিক করুন, আর দুর্বল বিষয়ের জন্য আলাদা করে বাড়তি সময় রাখুন। আবেদন ও ভর্তির সব ধাপের চূড়ান্ত তথ্য এই পাতায় উল্লেখিত অফিসিয়াল উৎস থেকে মিলিয়ে নিন। নিয়মিত মডেল টেস্টে বসলে সময় ব্যবস্থাপনার অভ্যাস তৈরি হয়, আর প্রতিটি টেস্টের ভুল বিশ্লেষণ করলে পরের প্রস্তুতি আরও নির্ভুল হয়।',
    ],
    paragraphsEn: [
      'For this business studies unit, a strong conceptual base in accounting and finance matters most. Write down the key definitions and formulas of each chapter in your own words before moving to problem solving; only reading worked solutions leaves you stuck when the numbers change in the exam. For management and marketing, connecting theory to real examples makes the material far easier to remember.',
      'Decide in advance how much time each subject deserves, using the subject and marks information on this page, and keep extra time aside for your weakest area. Confirm every step of application and admission against the official source named on this page. Sitting model tests regularly builds time-management habits, and analysing the mistakes from each test makes the next round of preparation more precise.',
    ],
    bulletsBn: [
      'সংজ্ঞা ও সূত্র নিজের ভাষায় লিখে তারপর সমস্যায় যান।',
      'দুর্বল বিষয়ের জন্য বাড়তি সময় আলাদা রাখুন।',
      'মডেল টেস্টের ভুল বিশ্লেষণ করে পরের পড়া সাজান।',
    ],
    bulletsEn: [
      'Write definitions and formulas in your own words before solving problems.',
      'Keep extra time aside for your weakest subject.',
      'Analyse model-test mistakes to plan the next round of study.',
    ],
  },
  'du/kha': {
    headingBn: 'ঢাকা বিশ্ববিদ্যালয় খ ইউনিটের প্রস্তুতি পরিকল্পনা',
    headingEn: 'Planning your Dhaka University Kha unit preparation',
    paragraphsBn: [
      'খ ইউনিটের প্রস্তুতিতে বাংলা, ইংরেজি ও সাধারণ জ্ঞান — তিনটি ক্ষেত্রেই নিয়মিত অনুশীলন দরকার। বাংলা সাহিত্যের ক্ষেত্রে পাঠ্যবইয়ের গদ্য ও পদ্যের মূলভাব, লেখক পরিচিতি ও শব্দার্থ ভালোভাবে আয়ত্ত করুন। ইংরেজিতে ব্যাকরণের পাশাপাশি শব্দভান্ডার বাড়াতে প্রতিদিন নতুন শব্দ বাক্যে ব্যবহার করে শিখুন, শুধু অর্থ মুখস্থ করলে পরীক্ষায় প্রয়োগ কঠিন হয়।',
      'সাধারণ জ্ঞানের জন্য সাম্প্রতিক ঘটনার পাশাপাশি বাংলাদেশ ও আন্তর্জাতিক বিষয়ের মৌলিক তথ্য ধারাবাহিকভাবে পড়ুন এবং গুরুত্বপূর্ণ তথ্য ছোট নোটে সাজিয়ে রাখুন। এই পাতায় দেওয়া কাঠামো অনুযায়ী পড়ার সময় ভাগ করুন, আর আবেদন সংক্রান্ত চূড়ান্ত শর্ত এই পাতার উৎসে উল্লেখিত অফিসিয়াল বিজ্ঞপ্তি থেকে যাচাই করুন। লিখিত অংশের জন্য সংক্ষেপে ও গুছিয়ে লেখার অনুশীলন আগে থেকেই শুরু করা ভালো।',
    ],
    paragraphsEn: [
      'Kha unit preparation needs regular practice across Bangla, English and general knowledge alike. For Bangla literature, master the themes, author introductions and word meanings from the textbook prose and poetry. For English, learn new vocabulary by using each word in a sentence every day alongside grammar; memorising meanings alone makes application in the exam difficult.',
      'For general knowledge, read recent events together with the basic facts of Bangladesh and international affairs, and keep the important points organised in short notes. Divide your study time according to the structure given on this page, and verify the final application conditions from the official circular named as its source. For the written part, start practising concise, well-organised writing well in advance.',
    ],
    bulletsBn: [
      'বাংলা সাহিত্যের মূলভাব ও শব্দার্থ ভালোভাবে আয়ত্ত করুন।',
      'নতুন ইংরেজি শব্দ বাক্যে ব্যবহার করে শিখুন।',
      'লিখিত অংশের জন্য গুছিয়ে লেখার অনুশীলন আগে শুরু করুন।',
    ],
    bulletsEn: [
      'Master the themes and word meanings of Bangla literature.',
      'Learn new English words by using them in sentences.',
      'Start practising organised writing for the written part early.',
    ],
  },
  'agriculture/agriculture': {
    headingBn: 'কৃষি গুচ্ছ ভর্তি প্রস্তুতিতে যা মনে রাখবেন',
    headingEn: 'What to remember in agriculture cluster preparation',
    paragraphsBn: [
      'কৃষি গুচ্ছের প্রস্তুতিতে বিজ্ঞান শাখার মূল বিষয়গুলোর ভিত্তি শক্ত রাখাই প্রধান কাজ। জীববিজ্ঞানের চিত্রভিত্তিক প্রশ্নের জন্য ডায়াগ্রাম আঁকা ও চিহ্নিত করার অনুশীলন করুন, আর রসায়নের ক্ষেত্রে বিক্রিয়া ও সূত্রের ধারাবাহিকতা বুঝে পড়ুন। পদার্থবিজ্ঞান ও গণিতে প্রতিদিন অল্প অল্প করে সমস্যা সমাধানের অভ্যাস গড়লে পরীক্ষার হলে গতি বজায় থাকে।',
      'গুচ্ছভিত্তিক ভর্তিতে আবেদন, বিশ্ববিদ্যালয় পছন্দ ও মেধাক্রমের ধাপগুলো ভালোভাবে বোঝা জরুরি, তাই এই পাতায় উল্লেখিত অফিসিয়াল উৎসের বিজ্ঞপ্তি মনোযোগ দিয়ে পড়ুন এবং কোনো ধাপ নিয়ে সন্দেহ থাকলে মূল বিজ্ঞপ্তির ভাষাকেই চূড়ান্ত ধরুন। প্রস্তুতির শেষ পর্যায়ে নতুন বই ধরার বদলে আগের পড়া ও ভুলের নোট পুনরায় দেখা বেশি ফল দেয়।',
    ],
    paragraphsEn: [
      'In agriculture cluster preparation, the main task is keeping a strong base in the core science subjects. For diagram-based biology questions, practise drawing and labelling; for chemistry, study reactions and formulas as connected sequences rather than isolated facts. A daily habit of solving a few physics and mathematics problems keeps your speed up in the examination hall.',
      'In cluster admission it is essential to understand the steps of application, university choice and merit position, so read the circular from the official source named on this page carefully, and treat the wording of the original circular as final whenever a step seems unclear. In the last phase of preparation, reviewing earlier study and your mistake notes gives more return than starting a new book.',
    ],
    bulletsBn: [
      'জীববিজ্ঞানের ডায়াগ্রাম আঁকা ও চিহ্নিত করা অনুশীলন করুন।',
      'আবেদন ও পছন্দের ধাপ মূল বিজ্ঞপ্তি থেকে বুঝে নিন।',
      'শেষ পর্যায়ে ভুলের নোট পুনরায় দেখুন।',
    ],
    bulletsEn: [
      'Practise drawing and labelling biology diagrams.',
      'Understand the application and choice steps from the original circular.',
      'Review your mistake notes in the final phase.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Job syllabus-mock pages that measured 313-329 main words (bn)
// ---------------------------------------------------------------------------

export const SYLLABUS_MOCK_BUFFER_GUIDES: Record<string, ThinGuide> = {
  'primary-teacher': {
    headingBn: 'প্রাইমারি শিক্ষক মক টেস্ট থেকে সর্বোচ্চ উপকার পাওয়ার উপায়',
    headingEn: 'Getting the most from the primary teacher mock test',
    paragraphsBn: [
      'মক টেস্ট দেওয়ার আসল উদ্দেশ্য শুধু নম্বর জানা নয়, বরং কোন বিষয়ে কোথায় দুর্বলতা আছে তা বের করা। টেস্ট শেষে প্রতিটি ভুল প্রশ্নের বিষয় আলাদা করে লিখুন — বাংলা, ইংরেজি, গণিত নাকি সাধারণ জ্ঞান — এবং দেখুন কোন বিষয়ে ভুল বেশি জমছে। তারপর পরের কয়েক দিনের পড়ায় সেই বিষয়কে আগে রাখুন। একই ভুল বারবার হলে বুঝতে হবে ধারণাটাই পরিষ্কার হয়নি; তখন প্রশ্ন অনুশীলনের আগে মূল নিয়মটা আবার পড়ুন।',
      'সময় ধরে টেস্ট দেওয়ার অভ্যাস পরীক্ষার হলের চাপ কমায়। কোন প্রশ্নে আটকে গেলে সেখানে বেশি সময় নষ্ট না করে এগিয়ে যান এবং শেষে সময় থাকলে ফিরে আসুন — এই কৌশল মক টেস্টেই অনুশীলন করা যায়। এই পাতায় দেওয়া ধরন ও নম্বর-বণ্টন মূল পরীক্ষার কাঠামো বুঝতে সাহায্য করবে, তবে চূড়ান্ত তথ্যের জন্য সবসময় অফিসিয়াল বিজ্ঞপ্তিই অনুসরণ করুন।',
    ],
    paragraphsEn: [
      'The real purpose of a mock test is not just knowing your score, but finding exactly where your weaknesses are. After each test, write down the subject behind every wrong answer — Bangla, English, mathematics or general knowledge — and see where the mistakes pile up. Then put that subject first in the next few days of study. If the same mistake keeps repeating, the concept itself is not clear yet; re-read the underlying rule before practising more questions.',
      'Taking tests against the clock reduces pressure in the real examination hall. When a question stalls you, move on instead of spending too long there and return at the end if time remains — this strategy can be practised right here in the mock. The pattern and marks distribution on this page help you understand the structure of the real exam, but always follow the official circular for final information.',
    ],
    bulletsBn: [
      'প্রতিটি ভুলের বিষয় লিখে দুর্বলতা চিহ্নিত করুন।',
      'আটকে গেলে এগিয়ে যান, শেষে ফিরে আসুন।',
      'চূড়ান্ত তথ্যের জন্য অফিসিয়াল বিজ্ঞপ্তি অনুসরণ করুন।',
    ],
    bulletsEn: [
      'Note the subject behind each mistake to spot weaknesses.',
      'Move on when stuck and return at the end.',
      'Follow the official circular for final information.',
    ],
  },
  ntrca: {
    headingBn: 'NTRCA মক টেস্ট ব্যবহারের সঠিক পদ্ধতি',
    headingEn: 'Using the NTRCA mock test the right way',
    paragraphsBn: [
      'শিক্ষক নিবন্ধনের প্রস্তুতিতে বিষয়ভিত্তিক জ্ঞানের পাশাপাশি সাধারণ অংশের দখলও সমান গুরুত্বপূর্ণ। মক টেস্ট দেওয়ার পর ভুলগুলোকে দুই ভাগে ভাগ করুন: ধারণা না জানার কারণে ভুল, আর জানা থাকলেও তাড়াহুড়োয় ভুল। প্রথম ধরনের ভুলের জন্য মূল বই থেকে সেই অধ্যায় আবার পড়ুন, আর দ্বিতীয় ধরনের জন্য সময় ধরে অনুশীলন বাড়ান। এভাবে ভাগ করলে প্রস্তুতির পরবর্তী ধাপ পরিষ্কার হয়ে যায়।',
      'এই পাতায় উল্লেখিত পরীক্ষার ধরন কোন চক্রের জন্য প্রযোজ্য তা খেয়াল করুন, কারণ নতুন চক্রে ধরন বদলাতে পারে এবং অমীমাংসিত বিষয়ে অনুমান করা ঠিক নয়। আবেদন ও পরীক্ষা সংক্রান্ত সব চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তি থেকে যাচাই করুন। নিয়মিত মক টেস্টের ফলাফল একটি খাতায় তারিখসহ লিখে রাখলে নিজের অগ্রগতি চোখে দেখা যায় এবং দুর্বল বিষয়ে মনোযোগ দেওয়া সহজ হয়।',
    ],
    paragraphsEn: [
      'In teacher registration preparation, command of the general part matters as much as subject knowledge. After a mock test, split your mistakes into two kinds: those from not knowing the concept, and those made in haste despite knowing it. For the first kind, re-read that chapter from the main book; for the second, increase timed practice. Sorting mistakes this way makes the next step of preparation clear.',
      'Notice which cycle the exam pattern on this page applies to, because the pattern can change in a new cycle and unresolved matters should never be guessed. Verify all final information about applications and the exam from the official circular. Writing down each mock result with its date in a notebook makes your progress visible and helps you focus on weak subjects.',
    ],
    bulletsBn: [
      'ভুলকে ধারণাগত ও তাড়াহুড়োর — এই দুই ভাগে ভাগ করুন।',
      'ধরনটি কোন চক্রের জন্য প্রযোজ্য তা খেয়াল করুন।',
      'মক টেস্টের ফলাফল তারিখসহ লিখে রাখুন।',
    ],
    bulletsEn: [
      'Split mistakes into conceptual and hasty kinds.',
      'Notice which cycle the pattern applies to.',
      'Record mock results with their dates.',
    ],
  },
  bank: {
    headingBn: 'ব্যাংক নিয়োগ মক টেস্ট থেকে শেখার উপায়',
    headingEn: 'Learning from the bank recruitment mock test',
    paragraphsBn: [
      'ব্যাংক নিয়োগ পরীক্ষায় গতি ও নির্ভুলতা দুটোই দরকার, তাই মক টেস্টে শুধু সঠিক উত্তরের সংখ্যা নয়, কোন প্রশ্নে কত সময় গেল তাও লক্ষ করুন। গণিতের ক্ষেত্রে দীর্ঘ হিসাবের বদলে সংক্ষিপ্ত পদ্ধতি শিখলে সময় বাঁচে, তবে সংক্ষিপ্ত পদ্ধতি ব্যবহারের আগে মূল ধারণা পরিষ্কার থাকা জরুরি। ইংরেজি অংশে শব্দভান্ডার ও বাক্য গঠনের অনুশীলন প্রতিদিন অল্প অল্প করে চালিয়ে যান।',
      'টেস্ট শেষে ভুল প্রশ্নগুলোর সমাধান নিজে আবার করে দেখুন, শুধু উত্তর মিলিয়ে থেমে যাবেন না। এই পাতায় দেওয়া ধরন প্রস্তুতির কাঠামো বুঝতে সাহায্য করবে, কিন্তু প্রতিটি নিয়োগ বিজ্ঞপ্তির শর্ত আলাদা হতে পারে বলে আবেদনের আগে মূল বিজ্ঞপ্তি মনোযোগ দিয়ে পড়ুন। ধারাবাহিকভাবে মক টেস্ট দিলে পরীক্ষার হলের পরিবেশে অভ্যস্ত হওয়া যায় এবং আত্মবিশ্বাস বাড়ে।',
    ],
    paragraphsEn: [
      'Bank recruitment exams demand both speed and accuracy, so in a mock test watch not only how many answers are right but also how much time each question took. In mathematics, learning shorter methods saves time, but the underlying concept must be clear before shortcuts are safe to use. For the English part, keep up a little vocabulary and sentence-structure practice every day.',
      'After the test, solve the wrong questions again yourself instead of stopping at checking the answer key. The pattern on this page helps you understand the preparation structure, but conditions can differ in each recruitment circular, so read the original notice carefully before applying. Taking mock tests consistently builds familiarity with the examination hall and grows confidence.',
    ],
    bulletsBn: [
      'সঠিক উত্তরের পাশাপাশি সময়ের ব্যবহারও লক্ষ করুন।',
      'ভুল প্রশ্নের সমাধান নিজে আবার করে দেখুন।',
      'আবেদনের আগে মূল নিয়োগ বিজ্ঞপ্তি পড়ুন।',
    ],
    bulletsEn: [
      'Watch your time use alongside correct answers.',
      'Re-solve wrong questions yourself after the test.',
      'Read the original recruitment circular before applying.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Hub / list pages that measured 317-351 main words
// ---------------------------------------------------------------------------

export const OPPORTUNITY_HUB_BUFFER_GUIDE: ThinGuide = {
  headingBn: 'সুযোগ বেছে নেওয়ার সময় যেসব বিষয় ভাববেন',
  headingEn: 'Things to weigh when choosing an opportunity',
  paragraphsBn: [
    'তালিকার সব সুযোগ সবার জন্য নয়; নিজের শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও সময়ের সঙ্গে মিলিয়ে বেছে নেওয়াই বুদ্ধিমানের কাজ। আবেদনের আগে ভাবুন — এই সুযোগটি আপনার দীর্ঘমেয়াদি লক্ষ্যের সঙ্গে মেলে কি না, প্রয়োজনীয় কাগজপত্র তৈরি আছে কি না, এবং শেষ তারিখের আগে মানসম্মত আবেদন জমা দেওয়ার মতো সময় হাতে আছে কি না। তাড়াহুড়ো করে অনেক জায়গায় আবেদন করার চেয়ে কম কিন্তু যত্ন করে আবেদন করলে সাফল্যের সম্ভাবনা বাড়ে।',
    'প্রতিটি সুযোগের বিস্তারিত পাতা খুলে উৎস ও শর্ত মিলিয়ে দেখুন, আর কোনো তথ্য অস্পষ্ট থাকলে মূল বিজ্ঞপ্তির ভাষাকেই চূড়ান্ত ধরুন। মেয়াদ শেষ হয়ে যাওয়া সুযোগ দেখে হতাশ না হয়ে সেটিকে পরের বারের প্রস্তুতির তালিকায় রাখুন — কোন কাগজপত্র বা দক্ষতা লাগবে তা আগে থেকে জানা থাকলে পরের বার সময়মতো আবেদন করা সহজ হয়। নিজের আবেদনগুলোর একটি সহজ তালিকা রাখলে কোনটির অবস্থা কী তা মনে রাখাও সহজ হয়।',
  ],
  paragraphsEn: [
    'Not every opportunity in the list suits everyone; choosing against your own education, experience and available time is the sensible approach. Before applying, ask whether the opportunity fits your longer-term goal, whether the required documents are ready, and whether there is enough time before the deadline to submit a quality application. Fewer, carefully prepared applications usually succeed more often than many rushed ones.',
    'Open the details page of each opportunity and match the source and conditions, and where anything is unclear treat the wording of the original notice as final. Instead of being discouraged by an expired opportunity, keep it on your preparation list for next time — knowing in advance which documents or skills are needed makes applying on time far easier. Keeping a simple list of your own applications also makes their status easy to track.',
  ],
  bulletsBn: [
    'যোগ্যতা ও সময়ের সঙ্গে মিলিয়ে সুযোগ বেছে নিন।',
    'অস্পষ্ট তথ্যে মূল বিজ্ঞপ্তির ভাষাকে চূড়ান্ত ধরুন।',
    'মেয়াদ শেষ সুযোগ পরের বারের প্রস্তুতির তালিকায় রাখুন।',
  ],
  bulletsEn: [
    'Choose opportunities that fit your qualifications and time.',
    'Treat the original notice as final where details are unclear.',
    'Keep expired opportunities on your list for next time.',
  ],
};

export const JOBS_COMMON_BUFFER_GUIDE: ThinGuide = {
  headingBn: 'কমন প্রস্তুতি দিয়ে যেভাবে এগোবেন',
  headingEn: 'How to move forward with common preparation',
  paragraphsBn: [
    'একাধিক চাকরির পরীক্ষায় একসঙ্গে প্রস্তুতি নিলে কমন বিষয়গুলো আগে শক্ত করা সবচেয়ে কার্যকর কৌশল। বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞানের ভিত্তি মজবুত হলে প্রতিটি পরীক্ষার জন্য আলাদা করে শুধু বিশেষ অংশটুকু পড়লেই চলে। তাই প্রতিদিনের রুটিনে কমন বিষয়ের অনুশীলন রাখুন এবং সাপ্তাহিকভাবে নিজের অগ্রগতি যাচাই করুন — কোন বিষয়ে ভুল কমছে আর কোনটিতে এখনো বেশি, তা জানা থাকলে পড়ার সময় ঠিকভাবে ভাগ করা যায়।',
    'কমন টপিকের প্রশ্ন অনুশীলনের সময় শুধু উত্তর মুখস্থ না করে প্রতিটি প্রশ্নের পেছনের নিয়ম বা তথ্যের উৎস বোঝার চেষ্টা করুন; তাহলে একই ধরনের নতুন প্রশ্ন এলেও উত্তর করা যায়। কোন পরীক্ষার তারিখ কাছে এলে সেই পরীক্ষার বিশেষ সিলেবাসে মনোযোগ বাড়ান, আর বাকি সময় কমন ভিত্তি ধরে রাখুন। এভাবে পড়লে এক প্রস্তুতিতেই একাধিক পরীক্ষায় ভালো করার সুযোগ তৈরি হয়।',
  ],
  paragraphsEn: [
    'When preparing for several job exams at once, strengthening the common subjects first is the most effective strategy. With a solid base in Bangla, English, mathematics and general knowledge, each individual exam then needs only its special part studied separately. Keep common-subject practice in your daily routine and review your progress weekly — knowing where mistakes are falling and where they remain high lets you divide study time correctly.',
    'While practising common-topic questions, try to understand the rule or fact behind each question instead of only memorising the answer; then a new question of the same kind is still answerable. When a particular exam date approaches, shift more attention to that exam’s special syllabus, and maintain the common base the rest of the time. Studying this way lets one preparation serve several exams well.',
  ],
  bulletsBn: [
    'কমন বিষয়ের ভিত্তি আগে শক্ত করুন।',
    'উত্তরের পেছনের নিয়ম বুঝে অনুশীলন করুন।',
    'পরীক্ষা কাছে এলে বিশেষ সিলেবাসে মনোযোগ বাড়ান।',
  ],
  bulletsEn: [
    'Strengthen the common-subject base first.',
    'Practise by understanding the rule behind each answer.',
    'Shift focus to the special syllabus as an exam nears.',
  ],
};

export const RECENT_REPEATED_BUFFER_GUIDE: ThinGuide = {
  headingBn: 'বারবার আসা প্রশ্ন দিয়ে প্রস্তুতি যাচাই করার উপায়',
  headingEn: 'Checking your preparation with repeated questions',
  paragraphsBn: [
    'বিভিন্ন পরীক্ষায় বারবার আসা প্রশ্নগুলো দেখায় কোন বিষয়গুলো পরীক্ষকদের কাছে গুরুত্বপূর্ণ। তবে শুধু এই প্রশ্নগুলোর উত্তর মুখস্থ করলেই যথেষ্ট নয়, কারণ পরীক্ষায় প্রশ্নের ভাষা বা সংখ্যা বদলে আসতে পারে। প্রতিটি প্রশ্নের ক্ষেত্রে মূল ধারণাটি বুঝুন এবং একই বিষয়ের কাছাকাছি প্রশ্ন নিজে তৈরি করে অনুশীলন করুন — এতে বিষয়টির ওপর প্রকৃত দখল তৈরি হয়।',
    'এই পাতার প্রশ্নগুলো বিষয় অনুযায়ী ভাগ করে অনুশীলন করলে দুর্বল ক্ষেত্র সহজে ধরা পড়ে। যে বিষয়ে ভুল বেশি হচ্ছে, সেই বিষয়ের মূল অধ্যায় আবার পড়ে তারপর প্রশ্নে ফিরুন। প্রস্তুতির শেষ দিকে এই প্রশ্নগুলো দিয়ে দ্রুত রিভিশন দেওয়া যায়, তবে পাশাপাশি পূর্ণ সিলেবাসের পড়াও চালিয়ে যান, কারণ পরীক্ষায় নতুন প্রশ্নও আসে। ভারসাম্যপূর্ণ প্রস্তুতিই সবচেয়ে নিরাপদ।',
  ],
  paragraphsEn: [
    'Questions that repeat across different exams show which topics examiners consider important. Memorising only these answers is not enough, though, because the wording or numbers can change in the real exam. Understand the core concept behind each question and practise by creating similar questions of your own on the same topic — that builds genuine command of the subject.',
    'Practising the questions on this page topic by topic makes weak areas easy to spot. Where mistakes are frequent, re-read the main chapter on that topic before returning to the questions. Near the end of preparation these questions work well for quick revision, but keep studying the full syllabus alongside, because new questions also appear in the exam. Balanced preparation is the safest kind.',
  ],
  bulletsBn: [
    'উত্তর মুখস্থ না করে মূল ধারণা বুঝুন।',
    'বিষয় অনুযায়ী ভাগ করে দুর্বল ক্ষেত্র খুঁজুন।',
    'পূর্ণ সিলেবাসের পড়াও পাশাপাশি চালিয়ে যান।',
  ],
  bulletsEn: [
    'Understand the core concept instead of memorising answers.',
    'Practise topic by topic to find weak areas.',
    'Keep studying the full syllabus alongside.',
  ],
};

export const BCS_READING_BUFFER_GUIDE: ThinGuide = {
  headingBn: 'রিডিং কম্প্রিহেনশনে ভালো করার অনুশীলন পদ্ধতি',
  headingEn: 'A practice method for reading comprehension',
  paragraphsBn: [
    'রিডিং অংশে ভালো করতে হলে প্রথমে পুরো অনুচ্ছেদটি একবার দ্রুত পড়ে মূলভাব বুঝুন, তারপর প্রশ্নগুলো দেখে প্রয়োজনীয় অংশ আবার পড়ুন। প্রতিটি প্রশ্নের উত্তর অনুচ্ছেদের ভেতরেই থাকে, তাই নিজের ধারণা থেকে উত্তর না দিয়ে লেখকের বক্তব্যের সঙ্গে মিলিয়ে সিদ্ধান্ত নিন। অপরিচিত শব্দ এলে থেমে না গিয়ে বাক্যের প্রসঙ্গ থেকে অর্থ অনুমান করার অভ্যাস গড়ুন; পরীক্ষার হলে অভিধান দেখার সুযোগ থাকে না।',
    'প্রতিদিন অল্প সময় ইংরেজি পড়ার অভ্যাস — সংবাদ, প্রবন্ধ বা পাঠ্যবইয়ের যেকোনো অংশ — পড়ার গতি ও বোঝার ক্ষমতা দুটোই বাড়ায়। অনুশীলনের সময় ঘড়ি ধরে পড়ুন, যাতে নির্ধারিত সময়ের মধ্যে উত্তর শেষ করার অভ্যাস তৈরি হয়। ভুল উত্তরের ক্ষেত্রে দেখুন কোন লাইনটি আপনি ভুল বুঝেছেন; এই বিশ্লেষণই পরের অনুশীলনকে আরও কার্যকর করে তোলে।',
  ],
  paragraphsEn: [
    'To do well in the reading section, first read the whole passage quickly to grasp the main idea, then look at the questions and re-read the relevant parts. Every answer lies inside the passage, so decide by matching the writer’s statement rather than answering from your own assumptions. When an unfamiliar word appears, practise guessing its meaning from the context of the sentence instead of stopping; there is no dictionary in the examination hall.',
    'A daily habit of reading English for a short while — news, essays or any part of a textbook — improves both reading speed and comprehension. Practise against the clock so finishing within the time limit becomes habitual. For wrong answers, find exactly which line you misunderstood; that analysis is what makes the next practice session more effective.',
  ],
  bulletsBn: [
    'আগে মূলভাব বুঝুন, তারপর প্রশ্ন অনুযায়ী আবার পড়ুন।',
    'অপরিচিত শব্দের অর্থ প্রসঙ্গ থেকে অনুমান করুন।',
    'ঘড়ি ধরে পড়ার অনুশীলন করুন।',
  ],
  bulletsEn: [
    'Grasp the main idea first, then re-read by question.',
    'Guess unfamiliar words from context.',
    'Practise reading against the clock.',
  ],
};
