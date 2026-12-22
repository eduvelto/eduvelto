// Eduvelto — genuine lesson content for the job hubs that had no
// own preparation content (job prep audit, 22 Dec 2026).
//
// Audit finding: of the 15 job hubs, only 7 carried their own prep
// content in jobUnitData.ts (bcs, bank, primary-teacher, ntrca,
// ministries, dgfood, grade-11-20). The other 8 — bpsc-non-cadre,
// cag, bfsa, others, defence, autonomous, private-ngo and
// it-professional — were honest stubs ("যাচাই হয়নি") with no lesson
// material at all, so a candidate landing on those hubs found
// nothing to study.
//
// What this file adds, and what it deliberately does NOT add:
// - Real, readable lessons: what the recruiting body does, the
//   domain knowledge the post family revolves around, and how to
//   prepare step by step. Written from the body's public role and
//   the common government-exam subject base (Bangla, English,
//   mathematics, general knowledge, ICT) that the verified hubs
//   already use.
// - NO invented exam pattern: these hubs' patterns are not verified
//   (jobExams.ts JOB_PATTERN_STATUS = 'not_verified', and
//   it-professional is scope_pending), so no lesson states marks,
//   question counts, time limits or negative marking for them.
//   Every hub carries a basis note saying the circular governs.
// - NO fabricated questions and NO public counts of any bank.
// Deepened 22 Dec 2026 (fast3 lane2): one further genuine lesson
// per hub (32 -> 40 lessons), same honesty rules.
// - it-professional lessons are foundational computer literacy,
//   explicitly labelled as such — not a syllabus, because that
//   hub's scope is still an owner decision (Step 2 §13.8).

export interface JobHubLesson {
  slug: string;
  titleBn: string;
  titleEn: string;
  /** Two short teaching paragraphs. */
  bodyBn: string[];
  bodyEn: string[];
  /** Key points to remember / practise. */
  pointsBn: string[];
  pointsEn: string[];
  /** One concrete study task that closes the lesson. */
  taskBn: string;
  taskEn: string;
}

export interface JobHubLessons {
  hubSlug: string;
  introBn: string;
  introEn: string;
  /** Honest basis line: circular governs, nothing invented. */
  basisBn: string;
  basisEn: string;
  lessons: JobHubLesson[];
}

const CIRCULAR_BASIS_BN =
  'এই হাবের পরীক্ষার ধরন পদভেদে বদলায়, তাই এখানে কোনো মানবণ্টন অনুমান করে লেখা হয়নি। নিচের পাঠগুলো এই ক্ষেত্রের মৌলিক জ্ঞান ও প্রস্তুতির পদ্ধতি — নিজের পদের বিজ্ঞপ্তিতে দেওয়া বিষয় ও ধরনই চূড়ান্ত ভিত্তি।';
const CIRCULAR_BASIS_EN =
  'The exam pattern for this hub varies by post, so no mark distribution is guessed here. The lessons below teach the field’s core knowledge and how to prepare — the subjects and pattern in your own post’s circular are the final basis.';

export const JOB_HUB_LESSONS: Record<string, JobHubLessons> = {
  'bpsc-non-cadre': {
    hubSlug: 'bpsc-non-cadre',
    introBn:
      'বাংলাদেশ পাবলিক সার্ভিস কমিশন (BPSC) শুধু বিসিএস ক্যাডার নিয়োগই নেয় না — বিভিন্ন মন্ত্রণালয় ও অধিদপ্তরের নন-ক্যাডার পদেও নিয়োগ পরীক্ষা নেয়। ক্যাডার পদের বাইরে সরকারি চাকরিতে ঢোকার এটি একটি গুরুত্বপূর্ণ পথ, আর প্রস্তুতির ভিত্তি বিসিএস প্রিলির মতোই: বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞানে শক্ত ভিত।',
    introEn:
      'The Bangladesh Public Service Commission (BPSC) does not only recruit BCS cadre officers — it also conducts recruitment tests for non-cadre posts in various ministries and directorates. It is an important route into government service outside the cadre, and the preparation base is the same as the BCS preliminary: a strong foundation in Bangla, English, mathematics and general knowledge.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'what-is-non-cadre',
        titleBn: 'নন-ক্যাডার পদ আসলে কী',
        titleEn: 'What a non-cadre post actually is',
        bodyBn: [
          'ক্যাডার পদ হলো বিসিএসের মাধ্যমে নিয়োগ পাওয়া নির্দিষ্ট সার্ভিসের পদ, যেমন প্রশাসন বা পুলিশ ক্যাডার। নন-ক্যাডার পদ সেই ক্যাডার কাঠামোর বাইরের সরকারি পদ — বিভিন্ন মন্ত্রণালয়, অধিদপ্তর ও সংস্থার কর্মকর্তা ও কর্মচারী পর্যায়ের পদ এতে পড়ে। পদগুলোর কাজ, গ্রেড ও যোগ্যতা একেকটির একেক রকম, তাই একই নামে হলেও প্রতিটি বিজ্ঞপ্তি আলাদাভাবে পড়তে হয়।',
          'নন-ক্যাডার নিয়োগে সাধারণত আবেদন যাচাইয়ের পর লিখিত বা ব্যবহারিক পরীক্ষা ও ভাইভা হয়; কোন পদের জন্য কোন ধাপ থাকবে তা বিজ্ঞপ্তিতেই লেখা থাকে। তাই প্রস্তুতির প্রথম কাজ হলো নিজের পদের বিজ্ঞপ্তি মন দিয়ে পড়া — যোগ্যতা, বিষয়ভিত্তিক জ্ঞান লাগবে কি না, আর ব্যবহারিক পরীক্ষা আছে কি না, এই তিনটি জিনিস সেখান থেকেই জানা যায়।',
        ],
        bodyEn: [
          'A cadre post belongs to a specific service recruited through the BCS, such as the administration or police cadre. A non-cadre post is a government post outside that cadre structure — officer and staff-level posts in various ministries, directorates and organisations. Their duties, grades and qualifications differ from post to post, so every circular must be read on its own.',
          'Non-cadre recruitment usually runs application screening, then a written or practical test and a viva; which stages apply to a post is stated in its circular. So the first preparation task is to read your post’s circular carefully — the qualification, whether subject knowledge is required, and whether there is a practical test all come from there.',
        ],
        pointsBn: [
          'ক্যাডার = বিসিএস সার্ভিসের পদ; নন-ক্যাডার = তার বাইরের সরকারি পদ',
          'পদভেদে কাজ, গ্রেড ও যোগ্যতা আলাদা — বিজ্ঞপ্তিই শেষ কথা',
          'বিষয়ভিত্তিক জ্ঞান বা ব্যবহারিক পরীক্ষা লাগবে কি না বিজ্ঞপ্তিতে দেখুন',
        ],
        pointsEn: [
          'Cadre = a BCS service post; non-cadre = a government post outside it',
          'Duties, grade and qualification vary by post — the circular is final',
          'Check the circular for subject knowledge or a practical test',
        ],
        taskBn: 'আজ একটি চলমান নন-ক্যাডার বিজ্ঞপ্তি খুলে যোগ্যতা, পরীক্ষার ধাপ ও বিষয় — এই তিনটি তথ্য খাতায় লিখুন।',
        taskEn: 'Open one current non-cadre circular today and write down three things: qualification, exam stages and subjects.',
      },
      {
        slug: 'common-subject-base',
        titleBn: 'কমন বিষয়ের ভিত গড়া: বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান',
        titleEn: 'Building the common base: Bangla, English, mathematics, GK',
        bodyBn: [
          'নন-ক্যাডার লিখিত পরীক্ষার বড় অংশই কমন বিষয় থেকে আসে। বাংলায় ব্যাকরণের মূল অংশ — সন্ধি, সমাস, কারক, উপসর্গ-প্রত্যয়, বাগধারা ও এক কথায় প্রকাশ — আর সাহিত্যের প্রধান লেখক ও তাঁদের বিখ্যাত রচনা। ইংরেজিতে tense, voice, narration, preposition, right form of verbs-এর মতো grammar এবং synonym-antonym, spelling ও idiom-এর মতো vocabulary। এই বিষয়গুলো বিসিএস, ব্যাংক ও প্রাথমিক শিক্ষক পরীক্ষাতেও একইভাবে কাজে লাগে, তাই একবার ভালো করে শিখলে সব জায়গায় সুবিধা পাওয়া যায়।',
          'গণিতে শতকরা, লাভ-ক্ষতি, অনুপাত, গড়, সরল ও যৌগিক মুনাফা, সময়-কাজ ও বেগ-দূরত্বের মতো পাটিগণিত এবং বীজগণিতের মৌলিক সূত্র সবচেয়ে বেশি কাজে লাগে। সাধারণ জ্ঞানে বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ, সংবিধান, ভূগোল এবং সাম্প্রতিক জাতীয় ও আন্তর্জাতিক ঘটনা পড়তে হয়। প্রতিদিন অল্প অল্প করে চারটি বিষয়ই ছুঁয়ে যাওয়া, একদিনে একটি বিষয় শেষ করার চেয়ে বেশি কার্যকর।',
        ],
        bodyEn: [
          'Most of a non-cadre written test comes from the common subjects. In Bangla: the core grammar — sandhi, samas, karak, prefixes and suffixes, idioms and one-word expressions — plus the major writers and their famous works. In English: grammar such as tense, voice, narration, preposition and right form of verbs, and vocabulary such as synonyms, antonyms, spelling and idioms. These same topics serve in BCS, bank and primary teacher exams, so learning them well once pays off everywhere.',
          'In mathematics, arithmetic topics such as percentage, profit and loss, ratio, average, simple and compound interest, time-and-work and speed-and-distance, plus basic algebra formulas, are the most useful. General knowledge means Bangladesh’s history, the Liberation War, the constitution, geography and recent national and international events. Touching all four subjects a little every day works better than finishing one subject in a single day.',
        ],
        pointsBn: [
          'বাংলা ব্যাকরণ + প্রধান লেখকদের রচনা',
          'ইংরেজি grammar ও vocabulary — দুটোই সমান জরুরি',
          'পাটিগণিতের ব্যবহারিক অধ্যায় আগে, তারপর বীজগণিতের সূত্র',
          'সাধারণ জ্ঞান: ইতিহাস, মুক্তিযুদ্ধ, সংবিধান, সাম্প্রতিক ঘটনা',
        ],
        pointsEn: [
          'Bangla grammar plus the major writers’ works',
          'English grammar and vocabulary — both matter equally',
          'Practical arithmetic chapters first, then algebra formulas',
          'GK: history, Liberation War, constitution, current events',
        ],
        taskBn: 'চারটি বিষয়ের জন্য সাপ্তাহিক রুটিন বানান — প্রতিদিন প্রতিটি বিষয়ে অন্তত কিছুটা সময় রাখুন।',
        taskEn: 'Make a weekly routine for the four subjects — keep some time for each one every day.',
      },
      {
        slug: 'subject-knowledge-posts',
        titleBn: 'বিষয়ভিত্তিক পদের প্রস্তুতি',
        titleEn: 'Preparing for subject-specific posts',
        bodyBn: [
          'অনেক নন-ক্যাডার পদে নির্দিষ্ট বিষয়ে পড়াশোনা চাওয়া হয় — যেমন প্রকৌশল, কৃষি, চিকিৎসা, আইন বা হিসাববিজ্ঞান। এসব পদে কমন বিষয়ের পাশাপাশি নিজের বিষয়ের মৌলিক ধারণা থেকে প্রশ্ন আসে। বিশ্ববিদ্যালয়ের পড়া বইয়ের মূল অধ্যায়গুলো আবার ঝালিয়ে নেওয়া, গুরুত্বপূর্ণ সংজ্ঞা ও সূত্র আলাদা খাতায় তোলা — এটাই সবচেয়ে নির্ভরযোগ্য পথ।',
          'বিষয়ভিত্তিক প্রস্তুতিতে একটি ভুল অনেকেই করে: শুধু নিজের বিষয় পড়ে কমন বিষয় বাদ দেওয়া। লিখিত পরীক্ষায় দুটোই থাকে, আর ভাইভায় নিজের বিষয়ের পাশাপাশি পদের কাজ সম্পর্কেও জানতে চাওয়া হয়। তাই পড়ার সময় ভাগ করুন — কমন বিষয় নিয়মিত, আর নিজের বিষয়ের পুনরাবৃত্তি সপ্তাহে নির্দিষ্ট দিনে।',
        ],
        bodyEn: [
          'Many non-cadre posts ask for study in a specific subject — engineering, agriculture, medicine, law or accounting, for example. For these posts, questions come from the core concepts of your own subject alongside the common subjects. Revisiting the main chapters of your university books and noting key definitions and formulas in a separate notebook is the most reliable route.',
          'One common mistake in subject-specific preparation is reading only your own subject and dropping the common ones. The written test contains both, and the viva asks about the post’s work as well as your subject. So split your time — common subjects regularly, and revision of your own subject on fixed days each week.',
        ],
        pointsBn: [
          'নিজের বিষয়ের মূল অধ্যায় ও সংজ্ঞা-সূত্র ঝালিয়ে নিন',
          'কমন বিষয় বাদ দেওয়া যাবে না — দুটোই পরীক্ষায় থাকে',
          'ভাইভার জন্য পদের কাজ সম্পর্কেও ধারণা রাখুন',
        ],
        pointsEn: [
          'Revise your subject’s core chapters, definitions and formulas',
          'Never drop the common subjects — both appear in the test',
          'For the viva, also understand what the post’s work involves',
        ],
        taskBn: 'নিজের বিষয়ের সবচেয়ে গুরুত্বপূর্ণ অধ্যায়গুলোর তালিকা বানিয়ে একে একে পুনরাবৃত্তির তারিখ ঠিক করুন।',
        taskEn: 'List your subject’s most important chapters and set a revision date for each.',
      },
      {
        slug: 'application-and-viva',
        titleBn: 'আবেদন নির্ভুল করা ও ভাইভার প্রস্তুতি',
        titleEn: 'An error-free application and viva preparation',
        bodyBn: [
          'নন-ক্যাডার নিয়োগে আবেদন যাচাই একটি আলাদা ধাপ — ভুল তথ্য, অসম্পূর্ণ কাগজপত্র বা যোগ্যতার শর্ত না মিললে আবেদন বাতিল হয়ে যেতে পারে। আবেদনের আগে শিক্ষাগত সনদ, জাতীয় পরিচয়পত্র ও ছবি হাতের কাছে রাখুন, নাম ও জন্মতারিখ সনদের সঙ্গে মিলিয়ে লিখুন, আর জমা দেওয়ার আগে পুরো ফরম একবার পড়ে দেখুন।',
          'ভাইভায় সাধারণত নিজের পরিচয়, শিক্ষাগত পটভূমি, পদের কাজ ও সংশ্লিষ্ট প্রতিষ্ঠান সম্পর্কে জানতে চাওয়া হয়। প্রতিষ্ঠানটি কী কাজ করে, কোন মন্ত্রণালয়ের অধীনে, সাম্প্রতিক কোনো গুরুত্বপূর্ণ কাজ করেছে কি না — এই তথ্যগুলো অফিসিয়াল ওয়েবসাইট থেকে জেনে যান। উত্তর সংক্ষিপ্ত ও স্পষ্ট রাখুন; না জানলে অনুমান না করে বিনয়ের সঙ্গে বলুন যে এই মুহূর্তে মনে পড়ছে না।',
        ],
        bodyEn: [
          'In non-cadre recruitment, application screening is a separate stage — wrong information, incomplete documents or an unmet qualification condition can get an application rejected. Before applying, keep your academic certificates, national ID and photo at hand, write your name and date of birth exactly as on the certificates, and read the whole form once before submitting.',
          'The viva usually covers your introduction, educational background, the post’s work and the organisation itself. Learn from the official website what the organisation does, which ministry it sits under, and any important recent work. Keep answers short and clear; if you do not know, say politely that you cannot recall it right now instead of guessing.',
        ],
        pointsBn: [
          'নাম-জন্মতারিখ সনদের সঙ্গে হুবহু মিলিয়ে লিখুন',
          'জমা দেওয়ার আগে পুরো আবেদন ফরম পড়ে দেখুন',
          'ভাইভার আগে প্রতিষ্ঠানের কাজ অফিসিয়াল সাইট থেকে জানুন',
        ],
        pointsEn: [
          'Write name and date of birth exactly as on your certificates',
          'Read the full application form before submitting',
          'Before the viva, learn the organisation’s work from its official site',
        ],
        taskBn: 'সব সনদ ও পরিচয়পত্রের একটি ফোল্ডার তৈরি করে রাখুন, যাতে বিজ্ঞপ্তি এলেই আবেদন করা যায়।',
        taskEn: 'Prepare one folder with all certificates and ID so you can apply as soon as a circular appears.',
      },
      {
        slug: 'written-answer-writing',
        titleBn: 'লিখিত পরীক্ষায় উত্তর লেখার কৌশল',
        titleEn: 'How to write answers in a written test',
        bodyBn: [
          'জানা উত্তরও খারাপভাবে লিখলে নম্বর হারায়। ভালো উত্তরের তিনটি অংশ থাকে: শুরুতে প্রশ্নের সরাসরি জবাব, মাঝখানে যুক্তি বা উদাহরণ দিয়ে ব্যাখ্যা, আর শেষে ছোট উপসংহার। প্রশ্নে যা চাওয়া হয়েছে ঠিক ততটুকুই লিখুন — ‘ব্যাখ্যা করুন’ বললে কারণসহ বুঝিয়ে লিখতে হয়, ‘তালিকা করুন’ বললে পয়েন্ট আকারে সাজাতে হয়। অপ্রাসঙ্গিক তথ্য দিয়ে উত্তর লম্বা করলে পরীক্ষকের সময় নষ্ট হয় এবং মূল পয়েন্ট চাপা পড়ে যায়।',
          'পরীক্ষার হলে প্রথমে সব প্রশ্ন পড়ে সহজগুলো আগে শেষ করুন, তারপর কঠিনগুলোতে যান। প্রতিটি উত্তরের জন্য মোটামুটি সময় ভাগ করে নিন এবং একটি প্রশ্নে আটকে গেলে সেটি ছেড়ে পরেরটিতে যান — শেষে সময় থাকলে ফিরে আসুন। হাতের লেখা পরিষ্কার রাখা, অনুচ্ছেদ ভাগ করা এবং গুরুত্বপূর্ণ শব্দ আন্ডারলাইন করা পরীক্ষকের পড়া সহজ করে। বাড়িতে ঘড়ি ধরে লেখার অভ্যাস করলেই এই দক্ষতা তৈরি হয়।',
        ],
        bodyEn: [
          'A known answer still loses marks if it is written badly. A good answer has three parts: a direct reply to the question at the start, explanation with reasons or examples in the middle, and a short conclusion at the end. Write exactly what the question asks — ‘explain’ means giving reasons, ‘list’ means arranging points. Padding an answer with irrelevant information wastes the examiner’s time and buries the main point.',
          'In the exam hall, first read all the questions and finish the easy ones before the hard ones. Divide your time roughly between answers, and if you get stuck on one question, leave it and move on — return at the end if time remains. Clear handwriting, separate paragraphs and underlining key words make the examiner’s reading easier. Practising timed writing at home is what builds this skill.',
        ],
        pointsBn: [
          'শুরুতে সরাসরি জবাব, মাঝে ব্যাখ্যা, শেষে উপসংহার',
          'প্রশ্নের নির্দেশনা অনুযায়ী লিখুন — ব্যাখ্যা, তালিকা বা তুলনা',
          'সহজ প্রশ্ন আগে, কঠিন প্রশ্নে আটকে থাকবেন না',
          'পরিষ্কার লেখা ও অনুচ্ছেদ ভাগ পরীক্ষকের পড়া সহজ করে',
        ],
        pointsEn: [
          'Direct answer first, explanation in the middle, conclusion last',
          'Follow the question’s instruction — explain, list or compare',
          'Easy questions first; never stay stuck on a hard one',
          'Clear writing and paragraphs help the examiner',
        ],
        taskBn: 'আজ একটি পরিচিত বিষয়ে ঘড়ি ধরে একটি উত্তর লিখুন — সরাসরি জবাব, ব্যাখ্যা ও উপসংহারসহ।',
        taskEn: 'Write one timed answer on a familiar topic today — direct reply, explanation and conclusion included.',
      },
    ],
  },

  cag: {
    hubSlug: 'cag',
    introBn:
      'মহাহিসাব নিরীক্ষক ও নিয়ন্ত্রক (CAG)-এর কার্যালয় বাংলাদেশের সরকারি অর্থের হিসাব নিরীক্ষা করে — সরকারি টাকা ঠিকমতো খরচ হয়েছে কি না, হিসাব ঠিক আছে কি না, তা যাচাই করাই এই প্রতিষ্ঠানের কাজ। এই হাবের পদগুলোতে হিসাব, নিরীক্ষা ও অফিস ব্যবস্থাপনার জ্ঞান সবচেয়ে বেশি কাজে লাগে।',
    introEn:
      'The Office of the Comptroller and Auditor General (CAG) audits Bangladesh’s public money — checking whether government funds were spent properly and whether the accounts are correct. For posts in this hub, knowledge of accounting, audit and office management is the most useful.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'what-cag-does',
        titleBn: 'CAG কার্যালয় কী কাজ করে',
        titleEn: 'What the CAG office does',
        bodyBn: [
          'সংবিধান অনুযায়ী মহাহিসাব নিরীক্ষক ও নিয়ন্ত্রক সরকারি হিসাব নিরীক্ষার দায়িত্বে থাকেন। সরকারি দপ্তর, স্বায়ত্তশাসিত প্রতিষ্ঠান ও রাষ্ট্রায়ত্ত সংস্থার আয়-ব্যয়ের হিসাব যাচাই করে তিনি প্রতিবেদন দেন, যা জাতীয় সংসদে আলোচিত হয়। অর্থাৎ এই কার্যালয় সরকারের খরচের ওপর জনগণের পক্ষ থেকে নজরদারি করে।',
          'নিরীক্ষা মানে শুধু ভুল ধরা নয় — টাকা নিয়ম মেনে খরচ হয়েছে কি না (compliance), হিসাবের খাতা সঠিক কি না (financial), আর খরচ করে কাঙ্ক্ষিত ফল পাওয়া গেছে কি না (performance) — এই তিন দিক থেকেই যাচাই হয়। এই তিন ধরনের নিরীক্ষার পার্থক্য বুঝলে CAG-সংক্রান্ত যেকোনো প্রশ্নের উত্তর দেওয়া সহজ হয়।',
        ],
        bodyEn: [
          'Under the constitution, the Comptroller and Auditor General is responsible for auditing government accounts. The office examines the income and expenditure of government departments, autonomous bodies and state-owned organisations and reports to the National Parliament. In other words, it watches over government spending on behalf of the public.',
          'Audit is not only about finding faults — it checks whether money was spent following the rules (compliance), whether the books are correct (financial), and whether the spending achieved its intended result (performance). Understanding these three kinds of audit makes any CAG-related question easier to answer.',
        ],
        pointsBn: [
          'CAG সরকারি হিসাব নিরীক্ষা করে সংসদে প্রতিবেদন দেন',
          'তিন ধরনের নিরীক্ষা: compliance, financial, performance',
          'নিরীক্ষা মানে নিয়ম, হিসাব ও ফলাফল — তিনটিই যাচাই',
        ],
        pointsEn: [
          'The CAG audits government accounts and reports to Parliament',
          'Three kinds of audit: compliance, financial, performance',
          'Audit checks rules, accounts and results — all three',
        ],
        taskBn: 'তিন ধরনের নিরীক্ষার প্রতিটির জন্য নিজের ভাষায় একটি করে উদাহরণ লিখুন।',
        taskEn: 'Write one example in your own words for each of the three kinds of audit.',
      },
      {
        slug: 'accounting-basics',
        titleBn: 'হিসাববিজ্ঞানের মৌলিক ধারণা',
        titleEn: 'Basic concepts of accounting',
        bodyBn: [
          'হিসাবের ভিত্তি হলো দ্বৈত দাখিলা পদ্ধতি (double entry): প্রতিটি লেনদেনে একটি হিসাব ডেবিট ও আরেকটি ক্রেডিট হয়, এবং দুই পক্ষের অঙ্ক সমান থাকে। সম্পদ, দায়, মূলধন, আয় ও ব্যয় — এই পাঁচটি মৌলিক খাত চিনলে যেকোনো লেনদেন কোন খাতে যাবে তা বোঝা যায়। জাবেদা (journal) থেকে খতিয়ান (ledger), সেখান থেকে রেওয়ামিল (trial balance) — এই ধারাবাহিকতাই হিসাব তৈরির মূল কাঠামো।',
          'সরকারি হিসাবের ক্ষেত্রে বাজেট, বরাদ্দ ও ব্যয়ের ধারণা গুরুত্বপূর্ণ: সংসদে অনুমোদিত বাজেট অনুযায়ী প্রতিটি দপ্তর বরাদ্দ পায়, সেই বরাদ্দের মধ্যে খরচ করতে হয়, এবং খরচের প্রমাণ হিসেবে ভাউচার ও নথি সংরক্ষণ করতে হয়। নিরীক্ষার সময় এই নথিগুলোই যাচাই করা হয়, তাই নথি ঠিকমতো রাখা হিসাবের কাজের অর্ধেক।',
        ],
        bodyEn: [
          'Accounting rests on the double-entry system: in every transaction one account is debited and another credited, and the two sides stay equal. Once you know the five basic heads — assets, liabilities, capital, income and expenses — you can tell which head any transaction belongs to. Journal to ledger to trial balance is the core structure of building accounts.',
          'In government accounting, budget, allocation and expenditure matter most: each department receives an allocation under the budget approved by Parliament, must spend within it, and must keep vouchers and documents as proof of spending. Auditors examine exactly these documents, so keeping records properly is half of accounting work.',
        ],
        pointsBn: [
          'Double entry: প্রতিটি লেনদেনে ডেবিট = ক্রেডিট',
          'পাঁচটি মৌলিক খাত: সম্পদ, দায়, মূলধন, আয়, ব্যয়',
          'জাবেদা → খতিয়ান → রেওয়ামিল এই ধারায় হিসাব তৈরি হয়',
          'সরকারি খরচে বরাদ্দ ও ভাউচার-নথি সবচেয়ে গুরুত্বপূর্ণ',
        ],
        pointsEn: [
          'Double entry: debit equals credit in every transaction',
          'Five basic heads: assets, liabilities, capital, income, expenses',
          'Accounts are built journal → ledger → trial balance',
          'In government spending, allocation and vouchers matter most',
        ],
        taskBn: 'বাসার এক সপ্তাহের খরচ পাঁচটি খাতে ভাগ করে একটি ছোট খতিয়ান বানান।',
        taskEn: 'Split one week of household spending into the five heads and make a small ledger.',
      },
      {
        slug: 'common-and-typing',
        titleBn: 'কমন বিষয় ও টাইপিং দক্ষতা',
        titleEn: 'Common subjects and typing skill',
        bodyBn: [
          'CAG-এর অনেক পদে লিখিত পরীক্ষার পাশাপাশি টাইপিং বা ব্যবহারিক পরীক্ষা থাকে, কারণ অফিসের কাজের বড় অংশই কম্পিউটারে নথি তৈরি ও হিসাব সংরক্ষণ। বাংলা ও ইংরেজি দুই ভাষাতেই নির্ভুল টাইপিং অনুশীলন করা, ওয়ার্ড প্রসেসিং ও স্প্রেডশিটের মৌলিক কাজ — টেবিল বানানো, যোগ-বিয়োগের সূত্র, ফাইল সংরক্ষণ — জানা থাকলে ব্যবহারিক পরীক্ষায় এগিয়ে থাকা যায়।',
          'লিখিত অংশে বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান — এই কমন বিষয়গুলোই মূল ভিত্তি। গণিতে শতকরা, অনুপাত ও গড়ের মতো হিসাব-ঘেঁষা অধ্যায়গুলো এই হাবের জন্য বিশেষভাবে উপযোগী। প্রতিদিন নির্দিষ্ট সময় টাইপিং অনুশীলন আর কমন বিষয়ের পড়া — দুটোই রুটিনে রাখুন।',
        ],
        bodyEn: [
          'Many CAG posts include a typing or practical test alongside the written exam, because much of the office work is preparing documents and keeping accounts on a computer. Accurate typing practice in both Bangla and English, plus basic word processing and spreadsheet work — making tables, sum formulas, saving files — puts you ahead in the practical test.',
          'For the written part, Bangla, English, mathematics and general knowledge are the core base. In mathematics, calculation-heavy chapters such as percentage, ratio and average are especially useful for this hub. Keep both daily typing practice and common-subject study in your routine.',
        ],
        pointsBn: [
          'বাংলা ও ইংরেজি — দুই ভাষাতেই নির্ভুল টাইপিং অনুশীলন করুন',
          'ওয়ার্ড প্রসেসিং ও স্প্রেডশিটের মৌলিক কাজ শিখুন',
          'গণিতে শতকরা, অনুপাত, গড় আগে শেষ করুন',
        ],
        pointsEn: [
          'Practise accurate typing in both Bangla and English',
          'Learn basic word processing and spreadsheet work',
          'Finish percentage, ratio and average in mathematics first',
        ],
        taskBn: 'প্রতিদিন নির্দিষ্ট সময় ধরে বাংলা ও ইংরেজি টাইপিং অনুশীলন শুরু করুন এবং ভুলের হার খেয়াল করুন।',
        taskEn: 'Start daily timed typing practice in Bangla and English and watch your error rate.',
      },
      {
        slug: 'office-and-ethics',
        titleBn: 'অফিস ব্যবস্থাপনা ও পেশাগত সততা',
        titleEn: 'Office management and professional integrity',
        bodyBn: [
          'নিরীক্ষা ও হিসাবের কাজে সততা ও গোপনীয়তা সবচেয়ে বড় যোগ্যতা। হিসাবের নথিতে যা আছে তা হুবহু তুলে ধরা, কারো প্রভাবে সংখ্যা না বদলানো, আর অফিসের তথ্য বাইরে না দেওয়া — এই নীতিগুলোই এই পেশার ভিত্তি। ভাইভায় প্রায়ই জানতে চাওয়া হয়, অনিয়ম দেখলে আপনি কী করবেন — উত্তর হবে নিয়ম অনুযায়ী ঊর্ধ্বতন কর্তৃপক্ষকে জানানো ও নথিতে সঠিকভাবে উল্লেখ করা।',
          'অফিস ব্যবস্থাপনার মৌলিক কাজের মধ্যে আছে নথি ফাইলিং, চিঠিপত্রের খসড়া, সভার কার্যবিবরণী লেখা ও সময়মতো প্রতিবেদন তৈরি। এসব কাজে ভাষার স্পষ্টতা ও তারিখ-সংখ্যার নির্ভুলতা জরুরি। বাংলা ও ইংরেজিতে ছোট ছোট অফিসিয়াল চিঠি লেখার অনুশীলন করলে লিখিত ও ভাইভা দুটোতেই সুবিধা হয়।',
        ],
        bodyEn: [
          'In audit and accounting work, integrity and confidentiality are the greatest qualifications. Reporting exactly what the records show, never changing a figure under pressure, and never taking office information outside — these principles are the foundation of the profession. Vivas often ask what you would do on seeing an irregularity — the answer is to report it to the higher authority following the rules and record it correctly.',
          'Basic office management includes filing documents, drafting letters, writing meeting minutes and preparing reports on time. Clarity of language and accuracy of dates and figures are essential. Practising short official letters in Bangla and English helps in both the written test and the viva.',
        ],
        pointsBn: [
          'সততা ও গোপনীয়তা এই পেশার ভিত্তি',
          'অনিয়ম দেখলে নিয়ম মেনে ঊর্ধ্বতনকে জানানোই সঠিক পথ',
          'নথি ফাইলিং, চিঠির খসড়া ও প্রতিবেদন লেখা অনুশীলন করুন',
        ],
        pointsEn: [
          'Integrity and confidentiality are this profession’s foundation',
          'On seeing an irregularity, report it upward by the rules',
          'Practise filing, letter drafting and report writing',
        ],
        taskBn: 'বাংলা ও ইংরেজিতে একটি করে ছোট অফিসিয়াল চিঠির খসড়া লিখুন।',
        taskEn: 'Draft one short official letter in Bangla and one in English.',
      },
      {
        slug: 'vouchers-and-audit-trail',
        titleBn: 'ভাউচার, রেকর্ড ও অডিট ট্রেইল',
        titleEn: 'Vouchers, records and the audit trail',
        bodyBn: [
          'সরকারি অর্থ ব্যয়ের প্রতিটি ধাপের প্রমাণ থাকতে হয়। ভাউচার হলো সেই প্রমাণপত্র — বিল, রসিদ, চালান বা অনুমোদনের কাগজ, যা দেখায় টাকা কেন, কাকে এবং কার অনুমতিতে দেওয়া হয়েছে। শুধু টাকা খরচ করলেই হয় না; খরচের আগে যথাযথ কর্তৃপক্ষের অনুমোদন, খরচের সময় সঠিক ভাউচার সংগ্রহ এবং পরে সেগুলো তারিখ ও ক্রম অনুযায়ী সংরক্ষণ — এই তিনটি মিলেই একটি সম্পূর্ণ রেকর্ড তৈরি হয়।',
          'অডিট ট্রেইল বলতে বোঝায় এমন ধারাবাহিক কাগজপত্রের শৃঙ্খল, যা অনুসরণ করে একজন নিরীক্ষক বাজেট অনুমোদন থেকে শুরু করে চূড়ান্ত পরিশোধ পর্যন্ত প্রতিটি ধাপ যাচাই করতে পারেন। কোনো একটি ধাপের কাগজ হারিয়ে গেলে পুরো ব্যয়টাই প্রশ্নের মুখে পড়ে, যদিও কাজটি সৎভাবে হয়ে থাকতে পারে। তাই অডিট বিভাগের কাজে নির্ভুল রেকর্ড রাখা, নথি সাজানো এবং পুরনো কাগজ খুঁজে বের করার দক্ষতা হিসাব জানার মতোই গুরুত্বপূর্ণ।',
        ],
        bodyEn: [
          'Every step of spending public money must leave proof. A voucher is that proof — a bill, receipt, invoice or approval paper showing why money was paid, to whom, and with whose permission. Spending alone is not enough; approval by the proper authority before spending, collecting the right voucher at the time of payment, and preserving them in date and serial order afterwards — these three together make a complete record.',
          'An audit trail is the continuous chain of documents that lets an auditor verify every step from budget approval to final payment. If the paper for one step is lost, the whole expense comes under question, even if the work was done honestly. So in audit work, keeping accurate records, organising files and retrieving old papers are as important as knowing accounts.',
        ],
        pointsBn: [
          'ভাউচার = ব্যয়ের প্রমাণ: কেন, কাকে, কার অনুমতিতে',
          'অনুমোদন → পরিশোধ → সংরক্ষণ, এই ক্রম ভাঙা যাবে না',
          'অডিট ট্রেইল দিয়ে প্রতিটি ধাপ যাচাই করা যায়',
          'একটি কাগজ হারালে পুরো ব্যয় প্রশ্নের মুখে পড়ে',
        ],
        pointsEn: [
          'Voucher = proof of spending: why, to whom, with whose permission',
          'Approval, payment, preservation — never break this order',
          'The audit trail lets every step be verified',
          'One lost paper puts the whole expense in question',
        ],
        taskBn: 'বাড়ির একটি খরচের জন্য ভাউচার-শৃঙ্খল সাজান: অনুমোদন, বিল ও পরিশোধের প্রমাণ এক ফাইলে রাখুন।',
        taskEn: 'Build a voucher chain for one household expense: keep approval, bill and payment proof in one file.',
      },
    ],
  },

  bfsa: {
    hubSlug: 'bfsa',
    introBn:
      'বাংলাদেশ নিরাপদ খাদ্য কর্তৃপক্ষ (BFSA) দেশের খাদ্য নিরাপত্তা নিশ্চিত করার দায়িত্বে থাকা প্রতিষ্ঠান — খাদ্য উৎপাদন, প্রক্রিয়াজাতকরণ, সংরক্ষণ ও বিক্রির প্রতিটি ধাপে নিরাপত্তার মান ঠিক রাখা এর কাজ। এই হাবের প্রস্তুতিতে খাদ্য নিরাপত্তার মৌলিক জ্ঞানই সবচেয়ে বড় শক্তি।',
    introEn:
      'The Bangladesh Food Safety Authority (BFSA) is responsible for ensuring food safety in the country — keeping safety standards at every step of food production, processing, storage and sale. For this hub, basic knowledge of food safety is the greatest strength.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'food-safety-act',
        titleBn: 'নিরাপদ খাদ্য আইন ও কর্তৃপক্ষের ভূমিকা',
        titleEn: 'The Food Safety Act and the authority’s role',
        bodyBn: [
          'বাংলাদেশে খাদ্য নিরাপত্তার মূল আইন হলো নিরাপদ খাদ্য আইন, ২০১৩। এই আইনের অধীনেই বাংলাদেশ নিরাপদ খাদ্য কর্তৃপক্ষ গঠিত হয়েছে। আইনটি খাদ্যে ভেজাল, ক্ষতিকর রাসায়নিকের ব্যবহার, মেয়াদোত্তীর্ণ খাদ্য বিক্রি ও অস্বাস্থ্যকর পরিবেশে খাদ্য তৈরিকে অপরাধ হিসেবে চিহ্নিত করে এবং শাস্তির বিধান রাখে।',
          'কর্তৃপক্ষের কাজের মধ্যে আছে খাদ্য নিরাপত্তার মান নির্ধারণে সহায়তা, খাদ্য ব্যবসায়ীদের সচেতন করা, পরীক্ষাগারে খাদ্যের নমুনা পরীক্ষার ব্যবস্থা এবং অন্যান্য সংস্থার সঙ্গে সমন্বয় করে অভিযান ও তদারকি। ভাইভা ও লিখিত — দুটোতেই আইনটির নাম, সাল ও মূল উদ্দেশ্য জানা থাকা জরুরি।',
        ],
        bodyEn: [
          'The main food safety law in Bangladesh is the Food Safety Act, 2013, and the Bangladesh Food Safety Authority was formed under this act. The act treats food adulteration, use of harmful chemicals, selling expired food and preparing food in unhygienic conditions as offences and provides penalties.',
          'The authority’s work includes helping set food safety standards, raising awareness among food businesses, arranging laboratory testing of food samples, and coordinating drives and supervision with other agencies. For both the written test and the viva, knowing the act’s name, year and main purpose is essential.',
        ],
        pointsBn: [
          'মূল আইন: নিরাপদ খাদ্য আইন, ২০১৩',
          'ভেজাল, ক্ষতিকর রাসায়নিক ও মেয়াদোত্তীর্ণ খাদ্য বিক্রি অপরাধ',
          'কর্তৃপক্ষ মান নির্ধারণ, সচেতনতা ও তদারকিতে কাজ করে',
        ],
        pointsEn: [
          'Main law: the Food Safety Act, 2013',
          'Adulteration, harmful chemicals and expired-food sales are offences',
          'The authority works on standards, awareness and supervision',
        ],
        taskBn: 'নিরাপদ খাদ্য আইন, ২০১৩-এর মূল উদ্দেশ্য নিজের ভাষায় পাঁচ লাইনে লিখুন।',
        taskEn: 'Write the main purpose of the Food Safety Act, 2013 in five lines in your own words.',
      },
      {
        slug: 'farm-to-fork',
        titleBn: 'খামার থেকে টেবিল পর্যন্ত: নিরাপদ খাদ্যের শৃঙ্খল',
        titleEn: 'Farm to fork: the safe food chain',
        bodyBn: [
          'খাদ্য নিরাপত্তা শুধু দোকানের বিষয় নয় — খামারে ফসল ফলানো থেকে শুরু করে পরিবহন, সংরক্ষণ, প্রক্রিয়াজাতকরণ, প্যাকেজিং ও রান্না পর্যন্ত প্রতিটি ধাপে ঝুঁকি থাকতে পারে। একে বলা হয় “খামার থেকে টেবিল পর্যন্ত” (farm to fork) ধারণা। যেকোনো এক ধাপে অসতর্কতা হলে শেষ পর্যন্ত ভোক্তাই ক্ষতিগ্রস্ত হন।',
          'প্রতিটি ধাপে আলাদা সতর্কতা লাগে: খামারে কীটনাশকের সঠিক ব্যবহার, পরিবহনে পরিষ্কার যানবাহন, সংরক্ষণে সঠিক তাপমাত্রা, প্রক্রিয়াজাতকরণে স্বাস্থ্যবিধি, আর বিক্রির সময় মেয়াদ ও মোড়কের তথ্য ঠিক রাখা। এই শৃঙ্খলের ধারণা পরিষ্কার থাকলে খাদ্য নিরাপত্তার যেকোনো প্রশ্নের কাঠামো নিজে থেকেই তৈরি হয়ে যায়।',
        ],
        bodyEn: [
          'Food safety is not only a shop matter — risk can enter at every step from growing crops on the farm through transport, storage, processing and packaging to cooking. This is the “farm to fork” idea. Carelessness at any one step ultimately harms the consumer.',
          'Each step needs its own care: correct pesticide use on the farm, clean vehicles in transport, right temperature in storage, hygiene in processing, and correct expiry and label information at sale. With this chain clear in mind, the structure of any food safety answer builds itself.',
        ],
        pointsBn: [
          'খামার থেকে টেবিল পর্যন্ত প্রতিটি ধাপেই ঝুঁকি থাকতে পারে',
          'ধাপভেদে সতর্কতা আলাদা: কীটনাশক, তাপমাত্রা, স্বাস্থ্যবিধি, মেয়াদ',
          'এক ধাপের ভুলের ফল ভোগ করেন শেষ ভোক্তা',
        ],
        pointsEn: [
          'Risk can enter at every step from farm to fork',
          'Care differs by step: pesticide, temperature, hygiene, expiry',
          'A mistake at one step is suffered by the final consumer',
        ],
        taskBn: 'একটি খাদ্যপণ্যের খামার থেকে আপনার টেবিল পর্যন্ত যাত্রার ধাপগুলো লিখুন ও প্রতিটি ধাপের ঝুঁকি উল্লেখ করুন।',
        taskEn: 'Write the journey of one food item from farm to your table, noting the risk at each step.',
      },
      {
        slug: 'contamination-and-hygiene',
        titleBn: 'খাদ্য দূষণ ও স্বাস্থ্যবিধি',
        titleEn: 'Food contamination and hygiene',
        bodyBn: [
          'খাদ্য দূষণ প্রধানত তিন ধরনের: জীবাণুঘটিত (ব্যাকটেরিয়া, ভাইরাস), রাসায়নিক (কীটনাশক, ক্ষতিকর রং বা সংরক্ষণকারী) এবং ভৌত (কাচ, ধাতু বা অন্য বাইরের বস্তু মিশে যাওয়া)। কোন দূষণ কীভাবে হয় ও কীভাবে ঠেকানো যায় — এই পার্থক্য জানা খাদ্য নিরাপত্তার সবচেয়ে মৌলিক জ্ঞান।',
          'স্বাস্থ্যবিধির মূল নিয়মগুলো সহজ: খাদ্য তৈরির আগে ও পরে হাত ধোয়া, কাঁচা ও রান্না করা খাদ্য আলাদা রাখা, সঠিক তাপমাত্রায় সংরক্ষণ, পরিষ্কার পানি ব্যবহার এবং অসুস্থ অবস্থায় খাদ্য না ছোঁয়া। খাদ্য ব্যবসায়ীদের জন্য এই নিয়মগুলো মানা আইনি বাধ্যবাধকতাও বটে। নিজের বাসার রান্নাঘর থেকেই এই অভ্যাসগুলো চর্চা করা যায়।',
        ],
        bodyEn: [
          'Food contamination is mainly of three kinds: biological (bacteria, viruses), chemical (pesticides, harmful colours or preservatives) and physical (glass, metal or other foreign objects mixed in). Knowing how each kind happens and how to prevent it is the most basic food safety knowledge.',
          'The core hygiene rules are simple: wash hands before and after handling food, keep raw and cooked food separate, store at the right temperature, use clean water, and do not handle food while ill. For food businesses these rules are also a legal obligation. You can practise them starting in your own kitchen.',
        ],
        pointsBn: [
          'তিন ধরনের দূষণ: জীবাণুঘটিত, রাসায়নিক, ভৌত',
          'হাত ধোয়া, কাঁচা-রান্না আলাদা রাখা, সঠিক তাপমাত্রা — মূল নিয়ম',
          'খাদ্য ব্যবসায় স্বাস্থ্যবিধি আইনি বাধ্যবাধকতা',
        ],
        pointsEn: [
          'Three kinds of contamination: biological, chemical, physical',
          'Handwashing, separating raw and cooked, right temperature — core rules',
          'Hygiene is a legal obligation in food business',
        ],
        taskBn: 'তিন ধরনের দূষণের প্রতিটির একটি করে বাস্তব উদাহরণ ও প্রতিরোধের উপায় লিখুন।',
        taskEn: 'Write one real example and one prevention method for each kind of contamination.',
      },
      {
        slug: 'labelling-and-common',
        titleBn: 'মোড়ক ও লেবেল পড়া, সঙ্গে কমন বিষয়ের প্রস্তুতি',
        titleEn: 'Reading packaging and labels, plus common-subject preparation',
        bodyBn: [
          'প্যাকেটজাত খাদ্যের লেবেলে পণ্যের নাম, উপকরণ, উৎপাদন ও মেয়াদ শেষের তারিখ, উৎপাদকের নাম-ঠিকানা ও ওজন থাকার কথা। লেবেল পড়ার অভ্যাস একজন সচেতন ভোক্তা তৈরি করে, আর এই হাবের প্রার্থীর জন্য এটি ব্যবহারিক জ্ঞানও বটে — কোন তথ্য না থাকলে পণ্যটি সন্দেহজনক, তা বুঝতে পারা কাজের অংশ।',
          'বিষয়জ্ঞানের পাশাপাশি লিখিত পরীক্ষার কমন অংশ — বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান — নিয়মিত পড়তে হবে। সাধারণ জ্ঞানে স্বাস্থ্য, পুষ্টি ও পরিবেশ-সংক্রান্ত সাম্প্রতিক তথ্যের দিকে বিশেষ নজর দিন, কারণ এই হাবের সঙ্গে এগুলো সরাসরি সম্পর্কিত।',
        ],
        bodyEn: [
          'The label of packaged food should carry the product name, ingredients, manufacturing and expiry dates, the producer’s name and address, and the weight. The habit of reading labels makes a conscious consumer, and for this hub’s candidate it is practical knowledge too — knowing which missing information makes a product suspicious is part of the job.',
          'Alongside subject knowledge, the common written part — Bangla, English, mathematics and general knowledge — needs regular study. In general knowledge, pay special attention to recent health, nutrition and environment information, because these connect directly with this hub.',
        ],
        pointsBn: [
          'লেবেলে উপকরণ, মেয়াদ, উৎপাদক ও ওজন থাকতে হবে',
          'তথ্য অনুপস্থিত থাকলে পণ্য সন্দেহজনক',
          'সাধারণ জ্ঞানে স্বাস্থ্য, পুষ্টি ও পরিবেশে বিশেষ নজর দিন',
        ],
        pointsEn: [
          'A label must carry ingredients, expiry, producer and weight',
          'Missing information makes a product suspicious',
          'In GK, watch health, nutrition and environment closely',
        ],
        taskBn: 'বাসার তিনটি প্যাকেটজাত খাদ্যের লেবেল পড়ে কোন তথ্য আছে ও কোনটি নেই, তা লিখুন।',
        taskEn: 'Read the labels of three packaged foods at home and note which information is present or missing.',
      },
      {
        slug: 'licensing-and-inspection',
        titleBn: 'খাদ্য ব্যবসার লাইসেন্স ও পরিদর্শন',
        titleEn: 'Food business licensing and inspection',
        bodyBn: [
          'খাদ্য তৈরি, সংরক্ষণ, পরিবহন বা বিক্রির ব্যবসা শুরু করতে হলে সাধারণত সংশ্লিষ্ট কর্তৃপক্ষের লাইসেন্স বা নিবন্ধন লাগে। লাইসেন্স মানে শুধু একটি সনদ নয় — এর মাধ্যমে ব্যবসাটি কর্তৃপক্ষের নজরদারির আওতায় আসে এবং ব্যবসায়ীকে খাদ্য নিরাপত্তার শর্ত মেনে চলার অঙ্গীকার করতে হয়। কোন ব্যবসার জন্য কোন ধরনের অনুমতি লাগবে, তা ব্যবসার ধরন ও আকার অনুযায়ী বদলায়, তাই নির্দিষ্ট তথ্যের জন্য সবসময় কর্তৃপক্ষের প্রকাশিত নির্দেশনা দেখতে হয়।',
          'পরিদর্শনে কর্মকর্তারা প্রতিষ্ঠানের পরিচ্ছন্নতা, কর্মীদের স্বাস্থ্য ও প্রশিক্ষণ, কাঁচামালের উৎস, সংরক্ষণের তাপমাত্রা এবং লেবেলের সত্যতা যাচাই করেন। প্রয়োজনে খাদ্যের নমুনা সংগ্রহ করে পরীক্ষাগারে পাঠানো হয়। ত্রুটি পাওয়া গেলে প্রথমে সংশোধনের সুযোগ দেওয়া হতে পারে, কিন্তু গুরুতর বা বারবার লঙ্ঘনে জরিমানা, লাইসেন্স স্থগিত এমনকি ব্যবসা বন্ধের মতো ব্যবস্থাও আইনে রয়েছে। এই প্রক্রিয়াগুলো জানা থাকলে মাঠপর্যায়ের কাজের ধারণা পরিষ্কার হয়।',
        ],
        bodyEn: [
          'Starting a business that produces, stores, transports or sells food usually requires a licence or registration from the relevant authority. A licence is not just a certificate — it brings the business under the authority’s supervision and commits the owner to follow food safety conditions. Which permission a business needs depends on its type and size, so for specific information always check the authority’s published guidance.',
          'During inspection, officers check the premises’ cleanliness, workers’ health and training, the source of raw materials, storage temperature and the truthfulness of labels. Food samples may be collected and sent to a laboratory when needed. If faults are found, a chance to correct them may come first, but for serious or repeated violations the law provides fines, licence suspension and even closure. Knowing these processes clarifies what field-level work involves.',
        ],
        pointsBn: [
          'লাইসেন্স মানে নজরদারির আওতায় আসা ও শর্ত মানার অঙ্গীকার',
          'পরিদর্শনে পরিচ্ছন্নতা, সংরক্ষণ, লেবেল ও কর্মী যাচাই হয়',
          'প্রয়োজনে নমুনা পরীক্ষাগারে পাঠানো হয়',
          'গুরুতর লঙ্ঘনে জরিমানা থেকে ব্যবসা বন্ধ পর্যন্ত ব্যবস্থা আছে',
        ],
        pointsEn: [
          'A licence means supervision plus a commitment to conditions',
          'Inspection checks cleanliness, storage, labels and workers',
          'Samples go to a laboratory when needed',
          'Serious violations can bring fines up to closure',
        ],
        taskBn: 'আপনার এলাকার একটি খাদ্যের দোকান পর্যবেক্ষণ করে পরিচ্ছন্নতা ও সংরক্ষণের তিনটি ভালো ও তিনটি দুর্বল দিক লিখুন।',
        taskEn: 'Observe one food shop in your area and write three strengths and three weaknesses in cleanliness and storage.',
      },
    ],
  },

  others: {
    hubSlug: 'others',
    introBn:
      'বিসিএস, ব্যাংক বা প্রাথমিক শিক্ষকের মতো নির্দিষ্ট পরীক্ষার বাইরে বিভিন্ন অধিদপ্তর ও সংস্থার নিয়োগ এই হাবে পড়ে। এখানে কোনো একক পরীক্ষা নেই — প্রতিটি বিজ্ঞপ্তি আলাদা। তাই এই হাবের সবচেয়ে বড় দক্ষতা হলো বিজ্ঞপ্তি পড়ে নিজের প্রস্তুতি সাজিয়ে নেওয়া।',
    introEn:
      'Recruitment by various directorates and organisations outside specific exams like BCS, bank or primary teacher falls under this hub. There is no single exam here — every circular is different. So the greatest skill for this hub is reading a circular and arranging your own preparation from it.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'reading-a-circular',
        titleBn: 'বিজ্ঞপ্তি পড়ার সঠিক পদ্ধতি',
        titleEn: 'How to read a circular properly',
        bodyBn: [
          'একটি নিয়োগ বিজ্ঞপ্তিতে সাধারণত পদের নাম, পদের সংখ্যা, শিক্ষাগত যোগ্যতা, বয়সসীমা, আবেদনের শেষ তারিখ, ফি ও পরীক্ষার ধাপ দেওয়া থাকে। প্রথমবার পড়ার সময় এই তথ্যগুলো আলাদা করে লিখে রাখুন। যোগ্যতা মিলছে কি না নিশ্চিত না হয়ে আবেদন করবেন না — যোগ্যতা না মিললে আবেদন বাতিল হয় এবং ফি ফেরত পাওয়া যায় না।',
          'বিজ্ঞপ্তির শর্তাবলি অংশটি সবচেয়ে গুরুত্বপূর্ণ, অথচ সবচেয়ে কম পড়া হয়। সেখানে আবেদনের নিয়ম, কাগজপত্র, কোটা বা বিশেষ শর্তের কথা থাকে। অফিসিয়াল ওয়েবসাইট থেকে বিজ্ঞপ্তি যাচাই করুন — সামাজিক মাধ্যমে ছড়ানো ছবি বা লিংক থেকে তথ্য নিয়ে আবেদন করা ঝুঁকিপূর্ণ, ভুয়া বিজ্ঞপ্তিও ছড়ায়।',
        ],
        bodyEn: [
          'A recruitment circular usually states the post name, number of posts, educational qualification, age limit, application deadline, fee and exam stages. Write these down separately on your first read. Do not apply until you are sure the qualification matches — an unmatched application is rejected and the fee is not refunded.',
          'The terms-and-conditions part is the most important and the least read. It holds the application rules, documents, quota or special conditions. Verify the circular on the official website — applying from an image or link spread on social media is risky, because fake circulars also circulate.',
        ],
        pointsBn: [
          'যোগ্যতা, বয়সসীমা, শেষ তারিখ, ফি, ধাপ — আগে লিখে রাখুন',
          'শর্তাবলি অংশ পুরোটা পড়ুন',
          'তথ্য যাচাই করুন অফিসিয়াল ওয়েবসাইট থেকে, সোশ্যাল মিডিয়া থেকে নয়',
        ],
        pointsEn: [
          'Write down qualification, age limit, deadline, fee and stages first',
          'Read the full terms and conditions',
          'Verify information on the official website, not social media',
        ],
        taskBn: 'একটি চলমান বিজ্ঞপ্তি অফিসিয়াল সাইট থেকে খুলে উপরের তথ্যগুলো খাতায় সাজিয়ে লিখুন।',
        taskEn: 'Open one current circular from its official site and arrange the above information in your notebook.',
      },
      {
        slug: 'common-subject-method',
        titleBn: 'কমন বিষয়ের প্রস্তুতির পদ্ধতি',
        titleEn: 'A method for common-subject preparation',
        bodyBn: [
          'বেশিরভাগ অধিদপ্তরের লিখিত পরীক্ষায় বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান থাকে। বাংলায় ব্যাকরণ ও সাহিত্য, ইংরেজিতে grammar ও vocabulary, গণিতে পাটিগণিতের ব্যবহারিক অধ্যায়, আর সাধারণ জ্ঞানে বাংলাদেশ ও আন্তর্জাতিক বিষয় — এই কাঠামো প্রায় সব জায়গায় এক। একটি বিষয়ের প্রস্তুতি তাই অন্য পরীক্ষাতেও কাজে লাগে।',
          'পড়ার পদ্ধতিতে তিনটি জিনিস কাজ করে: প্রতিদিন নির্দিষ্ট সময় পড়া, পড়া শেষে নিজে নিজে যাচাই করা, আর ভুলগুলো আলাদা খাতায় লিখে রাখা। ভুলের খাতা সবচেয়ে মূল্যবান — পরীক্ষার আগের দিনগুলোতে শুধু এই খাতাটা পড়লেই নিজের দুর্বল জায়গাগুলো ঝালিয়ে নেওয়া যায়।',
        ],
        bodyEn: [
          'Most directorate written tests cover Bangla, English, mathematics and general knowledge. Bangla grammar and literature, English grammar and vocabulary, practical arithmetic chapters, and Bangladesh and international affairs in GK — this structure is nearly the same everywhere. Preparation in one subject therefore serves in other exams too.',
          'Three things work in study method: reading at a fixed time every day, testing yourself after reading, and writing your mistakes in a separate notebook. The mistake notebook is the most valuable — in the days before the exam, reading only it revises your weak spots.',
        ],
        pointsBn: [
          'বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান — কমন কাঠামো প্রায় সবখানে এক',
          'প্রতিদিন নির্দিষ্ট সময়ে পড়ুন',
          'ভুলের খাতা রাখুন — শেষ মুহূর্তের সেরা পুনরাবৃত্তি',
        ],
        pointsEn: [
          'Bangla, English, mathematics, GK — the common structure is nearly universal',
          'Read at a fixed time every day',
          'Keep a mistake notebook — the best last-minute revision',
        ],
        taskBn: 'আজ থেকে একটি ভুলের খাতা শুরু করুন — প্রতিটি ভুলের পাশে সঠিক নিয়মটি লিখুন।',
        taskEn: 'Start a mistake notebook today — write the correct rule beside every mistake.',
      },
      {
        slug: 'application-checklist',
        titleBn: 'আবেদনের চেকলিস্ট ও কাগজপত্র গোছানো',
        titleEn: 'Application checklist and organising documents',
        bodyBn: [
          'আবেদনের সময় লাগে শিক্ষাগত সনদ, জাতীয় পরিচয়পত্র, ছবি ও স্বাক্ষরের স্ক্যান কপি। এগুলো আগে থেকে পরিষ্কারভাবে স্ক্যান করে একটি ফোল্ডারে রাখলে শেষ মুহূর্তের তাড়াহুড়ো এড়ানো যায়। ছবি ও স্বাক্ষরের আকার বিজ্ঞপ্তিতে নির্দিষ্ট করে দেওয়া থাকে — সেই মাপ অনুযায়ী ফাইল তৈরি রাখুন।',
          'আবেদন জমা দেওয়ার পর প্রাপ্তি স্বীকারপত্র বা আবেদনপত্রের কপি সংরক্ষণ করুন, প্রবেশপত্র ডাউনলোডের তারিখ খেয়াল রাখুন। অনেক প্রার্থী পরীক্ষায় বসতে পারেন না শুধু প্রবেশপত্রের খবর না রাখার কারণে। আবেদন করা প্রতিটি পদের একটি তালিকা রাখুন — প্রতিষ্ঠান, পদ, শেষ তারিখ ও প্রবেশপত্রের অবস্থাসহ।',
        ],
        bodyEn: [
          'Applying needs scanned copies of academic certificates, national ID, photo and signature. Scanning them clearly in advance and keeping them in one folder avoids last-minute rush. Photo and signature sizes are specified in the circular — prepare the files to those sizes.',
          'After submitting, keep the acknowledgement or application copy, and note the admit-card download date. Many candidates miss the exam simply by not tracking the admit card. Keep a list of every post you apply to — organisation, post, deadline and admit-card status.',
        ],
        pointsBn: [
          'সনদ, পরিচয়পত্র, ছবি, স্বাক্ষর আগে থেকে স্ক্যান করে রাখুন',
          'ছবি-স্বাক্ষরের মাপ বিজ্ঞপ্তি অনুযায়ী তৈরি রাখুন',
          'আবেদনের তালিকা ও প্রবেশপত্রের তারিখ লিখে রাখুন',
        ],
        pointsEn: [
          'Scan certificates, ID, photo and signature in advance',
          'Prepare photo and signature files to the circular’s sizes',
          'Keep an application list and note admit-card dates',
        ],
        taskBn: 'সব কাগজপত্রের স্ক্যান কপি একটি ফোল্ডারে গুছিয়ে আবেদনের তালিকা বানান।',
        taskEn: 'Organise scanned copies of all documents in one folder and make an application list.',
      },
      {
        slug: 'viva-basics',
        titleBn: 'ভাইভার মৌলিক প্রস্তুতি',
        titleEn: 'Basic viva preparation',
        bodyBn: [
          'ভাইভায় প্রথম ছাপ তৈরি হয় পরিচ্ছন্ন পোশাক, সময়মতো উপস্থিতি ও ভদ্র আচরণে। নিজের পরিচয়, শিক্ষাগত পটভূমি ও কেন এই পদে আবেদন করেছেন — এই তিনটি প্রশ্নের উত্তর আগে থেকে গুছিয়ে রাখুন। প্রতিষ্ঠানটি কী কাজ করে তা অফিসিয়াল ওয়েবসাইট থেকে জেনে যাওয়া অপরিহার্য।',
          'উত্তর দেওয়ার সময় সংক্ষিপ্ত ও স্পষ্ট থাকুন, প্রশ্ন না বুঝলে বিনয়ের সঙ্গে আবার বলতে অনুরোধ করুন। না জানা প্রশ্নে অনুমান করে ভুল উত্তর দেওয়ার চেয়ে সততার সঙ্গে বলা ভালো। ভাইভা বোর্ড জ্ঞানের পাশাপাশি আত্মবিশ্বাস ও সততাও যাচাই করে।',
        ],
        bodyEn: [
          'The first impression in a viva comes from neat dress, arriving on time and polite behaviour. Prepare answers to three questions in advance: your introduction, your educational background, and why you applied for this post. Learning what the organisation does from its official website is essential.',
          'Answer briefly and clearly; if you do not understand a question, politely ask for it to be repeated. On a question you do not know, honesty is better than a guessed wrong answer. The viva board tests confidence and honesty alongside knowledge.',
        ],
        pointsBn: [
          'পরিচ্ছন্ন পোশাক ও সময়মতো উপস্থিতি প্রথম ছাপ',
          'পরিচয়, শিক্ষা ও আবেদনের কারণ — তিনটি উত্তর গুছিয়ে রাখুন',
          'না জানলে অনুমান নয়, সততার সঙ্গে বলুন',
        ],
        pointsEn: [
          'Neat dress and punctuality make the first impression',
          'Prepare three answers: introduction, education, reason for applying',
          'If you do not know, be honest instead of guessing',
        ],
        taskBn: 'নিজের পরিচয় ও আবেদনের কারণ আয়নার সামনে দাঁড়িয়ে উচ্চারণ করে অনুশীলন করুন।',
        taskEn: 'Practise your introduction and reason for applying aloud in front of a mirror.',
      },
      {
        slug: 'exam-day-and-results',
        titleBn: 'পরীক্ষার দিনের প্রস্তুতি ও ফলাফল যাচাই',
        titleEn: 'Exam-day readiness and checking results',
        bodyBn: [
          'ভালো প্রস্তুতির পরেও পরীক্ষার দিনের ছোট ভুলে অনেকের পরীক্ষা নষ্ট হয়। প্রবেশপত্রে দেওয়া কেন্দ্র, তারিখ ও সময় আগের দিনই যাচাই করুন এবং কেন্দ্রে পৌঁছানোর পথ ও সময় হাতে রেখে বের হন। প্রবেশপত্র, জাতীয় পরিচয়পত্র, কলমসহ প্রয়োজনীয় জিনিস আগের রাতে গুছিয়ে রাখুন। পরীক্ষার হলে মোবাইল ফোন বা নিষিদ্ধ জিনিস নেওয়ার চেষ্টা করবেন না — এতে পরীক্ষা বাতিল পর্যন্ত হতে পারে।',
          'ফলাফল ও পরবর্তী ধাপের খবর সবসময় নিয়োগকারী প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইট বা বিজ্ঞপ্তি থেকে যাচাই করুন। সামাজিক মাধ্যমে ছড়ানো স্ক্রিনশট বা তালিকা ভুয়া হতে পারে, এবং ভুয়া খবরে বিশ্বাস করে অনেকে গুরুত্বপূর্ণ তারিখ মিস করেন। ফলাফল প্রকাশের পর লিখিত, ব্যবহারিক বা ভাইভা — পরের ধাপের তারিখ ও প্রয়োজনীয় কাগজপত্রের তালিকা অফিসিয়াল নোটিশ থেকেই সংগ্রহ করুন এবং ক্যালেন্ডারে লিখে রাখুন।',
        ],
        bodyEn: [
          'Even after good preparation, small exam-day mistakes ruin many candidates’ tests. Check the centre, date and time on your admit card the day before, and leave with enough time for the journey. Pack the admit card, national ID, pens and other required items the night before. Never try to carry a mobile phone or prohibited items into the hall — it can lead to cancellation of your exam.',
          'Always verify results and next-step news from the recruiting organisation’s official website or notice. Screenshots and lists spreading on social media can be fake, and trusting them makes many candidates miss important dates. After results, collect the next stage’s date — written, practical or viva — and the list of required documents from the official notice, and write them in your calendar.',
        ],
        pointsBn: [
          'আগের দিন কেন্দ্র, তারিখ, সময় ও পথ যাচাই করুন',
          'প্রবেশপত্র ও পরিচয়পত্র আগের রাতে গুছিয়ে রাখুন',
          'নিষিদ্ধ জিনিস নিলে পরীক্ষা বাতিল হতে পারে',
          'ফলাফল শুধু অফিসিয়াল ওয়েবসাইট/নোটিশে যাচাই করুন',
        ],
        pointsEn: [
          'Check centre, date, time and route the day before',
          'Pack admit card and ID the night before',
          'Prohibited items can cancel your exam',
          'Verify results only on the official website or notice',
        ],
        taskBn: 'আপনার পরবর্তী পরীক্ষার জন্য একটি চেকলিস্ট বানান: কাগজপত্র, যাতায়াতের সময় ও অফিসিয়াল ওয়েবসাইটের ঠিকানা।',
        taskEn: 'Make a checklist for your next exam: documents, travel time and the official website address.',
      },
    ],
  },

  defence: {
    hubSlug: 'defence',
    introBn:
      'পুলিশ, সেনাবাহিনী, নৌবাহিনী ও বিমান বাহিনীর নিয়োগ এই হাবে পড়ে। এসব বাহিনীর নিয়োগে লিখিত পরীক্ষার পাশাপাশি শারীরিক যোগ্যতা, স্বাস্থ্য পরীক্ষা ও শৃঙ্খলার বিষয়টি বড় ভূমিকা রাখে, আর প্রতিটি বাহিনীর নিজস্ব বিধি অনুযায়ী নিয়োগ হয়।',
    introEn:
      'Recruitment for the Police, Army, Navy and Air Force falls under this hub. Alongside the written test, physical fitness, medical examination and discipline play a big role, and each force recruits under its own rules.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'forces-and-roles',
        titleBn: 'বাহিনীগুলোর ভূমিকা বোঝা',
        titleEn: 'Understanding the roles of the forces',
        bodyBn: [
          'বাংলাদেশ পুলিশ দেশের অভ্যন্তরীণ আইনশৃঙ্খলা রক্ষা করে, সেনাবাহিনী স্থল প্রতিরক্ষা, নৌবাহিনী সমুদ্রসীমা ও নৌপথের নিরাপত্তা এবং বিমান বাহিনী আকাশসীমার প্রতিরক্ষার দায়িত্বে থাকে। প্রতিটি বাহিনীর কাজের ধরন আলাদা, তাই কোন বাহিনীতে আবেদন করছেন, তার কাজ সম্পর্কে পরিষ্কার ধারণা থাকা জরুরি — ভাইভায় এটি প্রায়ই জানতে চাওয়া হয়।',
          'প্রতিটি বাহিনীর নিয়োগের যোগ্যতা, বয়সসীমা ও শারীরিক মাপকাঠি নিজস্ব বিধি অনুযায়ী নির্ধারিত হয় এবং বিজ্ঞপ্তিতে স্পষ্টভাবে দেওয়া থাকে। সাধারণ সরকারি চাকরির বয়সসীমার নিয়ম এখানে প্রযোজ্য নয়। তাই আবেদনের আগে নিজের বাহিনীর বিজ্ঞপ্তির শর্তগুলো একে একে মিলিয়ে দেখুন।',
        ],
        bodyEn: [
          'Bangladesh Police maintains internal law and order, the Army handles land defence, the Navy guards the maritime boundary and sea routes, and the Air Force defends the airspace. Each force’s work is different, so a clear idea of the force you are applying to is essential — vivas often ask about it.',
          'Each force sets its qualification, age limit and physical standards under its own rules, stated clearly in the circular. The general government age rule does not apply here. So before applying, match yourself against your force’s circular conditions one by one.',
        ],
        pointsBn: [
          'পুলিশ: আইনশৃঙ্খলা; সেনা: স্থল; নৌ: সমুদ্র; বিমান: আকাশ প্রতিরক্ষা',
          'প্রতিটি বাহিনীর নিজস্ব বিধি ও শারীরিক মাপকাঠি আছে',
          'সাধারণ সরকারি বয়সসীমার নিয়ম এখানে প্রযোজ্য নয়',
        ],
        pointsEn: [
          'Police: law and order; Army: land; Navy: sea; Air Force: air defence',
          'Each force has its own rules and physical standards',
          'The general government age rule does not apply here',
        ],
        taskBn: 'যে বাহিনীতে আবেদন করতে চান, তার কাজ ও দায়িত্ব সম্পর্কে অফিসিয়াল ওয়েবসাইট থেকে পড়ুন।',
        taskEn: 'Read about the work and responsibilities of the force you want to join from its official website.',
      },
      {
        slug: 'physical-preparation',
        titleBn: 'শারীরিক প্রস্তুতি নিরাপদে গড়া',
        titleEn: 'Building physical preparation safely',
        bodyBn: [
          'বাহিনীর নিয়োগে দৌড়, পুশ-আপ ও অন্যান্য শারীরিক পরীক্ষা থাকতে পারে। শারীরিক প্রস্তুতি একদিনে হয় না — নিয়মিত হাঁটা ও হালকা দৌড় দিয়ে শুরু করে ধীরে ধীরে গতি ও দূরত্ব বাড়ানোই নিরাপদ পথ। হঠাৎ করে অতিরিক্ত পরিশ্রম করলে আঘাত পাওয়ার ঝুঁকি থাকে, যা পুরো প্রস্তুতি নষ্ট করে দিতে পারে।',
          'ঘুম, পুষ্টিকর খাবার ও পর্যাপ্ত পানি শারীরিক প্রস্তুতির অংশ। ধূমপান ও অনিয়মিত জীবনযাপন শারীরিক সক্ষমতা কমিয়ে দেয়। শরীরে কোনো সমস্যা থাকলে আগেই চিকিৎসকের পরামর্শ নিন — স্বাস্থ্য পরীক্ষায় অযোগ্য হওয়ার চেয়ে আগে থেকে জানা ভালো।',
        ],
        bodyEn: [
          'Force recruitment may include running, push-ups and other physical tests. Physical preparation does not happen in a day — starting with regular walking and light running, then gradually increasing speed and distance, is the safe path. Sudden excessive exertion risks injury, which can ruin the whole preparation.',
          'Sleep, nutritious food and enough water are part of physical preparation. Smoking and an irregular lifestyle reduce physical capacity. If you have any health problem, take a doctor’s advice early — knowing in advance is better than being declared unfit at the medical test.',
        ],
        pointsBn: [
          'হালকা দৌড় দিয়ে শুরু করে ধীরে ধীরে বাড়ান',
          'হঠাৎ অতিরিক্ত পরিশ্রমে আঘাতের ঝুঁকি থাকে',
          'ঘুম, পুষ্টি ও পানি প্রস্তুতির অংশ',
        ],
        pointsEn: [
          'Start with light running and increase gradually',
          'Sudden excessive exertion risks injury',
          'Sleep, nutrition and water are part of preparation',
        ],
        taskBn: 'সাপ্তাহিক শারীরিক অনুশীলনের একটি সহজ রুটিন বানান এবং প্রতিদিন তা মেনে চলুন।',
        taskEn: 'Make a simple weekly physical exercise routine and follow it daily.',
      },
      {
        slug: 'written-basics',
        titleBn: 'লিখিত পরীক্ষার মৌলিক প্রস্তুতি',
        titleEn: 'Basic written-test preparation',
        bodyBn: [
          'বাহিনীর লিখিত পরীক্ষায় সাধারণত বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান থেকে প্রশ্ন আসে। মাধ্যমিক পর্যায়ের বইয়ের মৌলিক বিষয়গুলো — বাংলা ব্যাকরণ, ইংরেজি grammar, পাটিগণিত ও বাংলাদেশ বিষয়ক সাধারণ জ্ঞান — ভালো করে ঝালিয়ে নিলে বেশিরভাগ প্রশ্নের উত্তর দেওয়া যায়।',
          'সাধারণ জ্ঞানে বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ, জাতীয় প্রতীক ও বাহিনী-সংক্রান্ত মৌলিক তথ্য গুরুত্বপূর্ণ। পড়ার পাশাপাশি সময় ধরে অনুশীলন করুন, কারণ লিখিত পরীক্ষায় গতি ও নির্ভুলতা দুটোই লাগে।',
        ],
        bodyEn: [
          'Force written tests usually draw questions from Bangla, English, mathematics and general knowledge. Revising the basics from secondary-level books — Bangla grammar, English grammar, arithmetic and Bangladesh general knowledge — covers most questions.',
          'In general knowledge, Bangladesh’s history, the Liberation War, national symbols and basic facts about the forces are important. Alongside reading, practise against the clock, because the written test needs both speed and accuracy.',
        ],
        pointsBn: [
          'বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান — মৌলিক ভিত শক্ত করুন',
          'মুক্তিযুদ্ধ ও জাতীয় প্রতীক সম্পর্কে জানুন',
          'সময় ধরে অনুশীলন করুন',
        ],
        pointsEn: [
          'Bangla, English, mathematics, GK — strengthen the basics',
          'Know the Liberation War and national symbols',
          'Practise against the clock',
        ],
        taskBn: 'মাধ্যমিক পর্যায়ের বাংলা ব্যাকরণ ও পাটিগণিতের মূল অধ্যায়গুলো ঝালিয়ে নেওয়া শুরু করুন।',
        taskEn: 'Start revising the core chapters of secondary-level Bangla grammar and arithmetic.',
      },
      {
        slug: 'discipline-and-medical',
        titleBn: 'শৃঙ্খলা, স্বাস্থ্য পরীক্ষা ও সততা',
        titleEn: 'Discipline, medical test and honesty',
        bodyBn: [
          'বাহিনীর জীবন শৃঙ্খলার ওপর দাঁড়িয়ে — সময়ানুবর্তিতা, ঊর্ধ্বতনের নির্দেশ মানা ও দলগত কাজ এই পেশার মূল ভিত্তি। নিয়োগের প্রতিটি ধাপে এই মনোভাব যাচাই করা হয়। মাঠে বা পরীক্ষাকেন্দ্রে নির্দেশ মন দিয়ে শোনা ও ঠিকমতো পালন করা প্রার্থীর পক্ষে বড় সুবিধা।',
          'স্বাস্থ্য পরীক্ষায় চোখ, কান, হৃদ্‌যন্ত্রসহ শরীরের বিভিন্ন দিক যাচাই হয়। আবেদনের সময় নিজের স্বাস্থ্য বা যোগ্যতা সম্পর্কে ভুল তথ্য দেবেন না — যাচাইয়ে ধরা পড়লে প্রার্থিতা বাতিল হয়। সততা ও শৃঙ্খলাই এই পেশায় ঢোকার প্রথম যোগ্যতা।',
        ],
        bodyEn: [
          'Life in the forces stands on discipline — punctuality, obeying superiors’ instructions and teamwork are the profession’s foundation. This attitude is assessed at every recruitment stage. Listening carefully to instructions on the field or in the exam hall and following them exactly is a big advantage.',
          'The medical test examines eyes, ears, heart and other aspects of the body. Never give false information about your health or qualification when applying — if verification catches it, the candidacy is cancelled. Honesty and discipline are the first qualifications for entering this profession.',
        ],
        pointsBn: [
          'সময়ানুবর্তিতা ও নির্দেশ মানা এই পেশার ভিত্তি',
          'স্বাস্থ্য পরীক্ষায় শরীরের বিভিন্ন দিক যাচাই হয়',
          'ভুল তথ্য দিলে প্রার্থিতা বাতিল হয়',
        ],
        pointsEn: [
          'Punctuality and following instructions are this profession’s base',
          'The medical test examines various aspects of the body',
          'False information cancels the candidacy',
        ],
        taskBn: 'প্রতিদিন নির্দিষ্ট সময়ে ঘুম থেকে ওঠা ও অনুশীলনের অভ্যাস গড়ে তুলুন।',
        taskEn: 'Build the habit of waking and exercising at a fixed time every day.',
      },
      {
        slug: 'training-life-and-teamwork',
        titleBn: 'প্রশিক্ষণ জীবন ও দলগত কাজ',
        titleEn: 'Training life and teamwork',
        bodyBn: [
          'বাহিনীতে যোগ দেওয়ার পর প্রথম বড় ধাপ হলো প্রশিক্ষণ। প্রশিক্ষণ জীবনে দিন শুরু হয় ভোরে, নির্দিষ্ট রুটিনে শারীরিক অনুশীলন, ড্রিল, ক্লাস ও দায়িত্ব ভাগ করে দেওয়া থাকে। বাড়ির স্বাধীন জীবন থেকে এই কঠোর রুটিনে মানিয়ে নেওয়াটাই অনেকের জন্য সবচেয়ে কঠিন অংশ। আগে থেকে ভোরে ওঠা, নিজের কাজ নিজে করা এবং সময় মেনে চলার অভ্যাস থাকলে এই পরিবর্তন অনেক সহজ হয়।',
          'বাহিনীর কাজ প্রায় সবসময়ই দলগত। একটি দলের সাফল্য নির্ভর করে প্রত্যেক সদস্যের নিজের দায়িত্ব ঠিকমতো পালন এবং সঙ্গীদের সহায়তা করার ওপর। প্রশিক্ষণে শেখানো হয় নির্দেশ মন দিয়ে শোনা, স্পষ্টভাবে যোগাযোগ করা এবং কঠিন পরিস্থিতিতে শান্ত থাকা। খেলাধুলা, সামাজিক কাজ বা যেকোনো দলীয় কর্মকাণ্ডে অংশ নেওয়ার অভিজ্ঞতা এই গুণগুলো গড়তে সাহায্য করে এবং ভাইভাতেও ইতিবাচক ছাপ ফেলে।',
        ],
        bodyEn: [
          'The first big stage after joining a force is training. Training life starts at dawn, with physical exercise, drill, classes and assigned duties in a fixed routine. Adjusting from free life at home to this strict routine is the hardest part for many. Habits formed beforehand — waking early, doing your own work yourself and keeping time — make this change much easier.',
          'Work in the forces is almost always teamwork. A team’s success depends on every member doing their own duty properly and supporting their companions. Training teaches listening to instructions carefully, communicating clearly and staying calm in difficult situations. Experience in sports, social work or any team activity builds these qualities and also leaves a positive impression at the viva.',
        ],
        pointsBn: [
          'প্রশিক্ষণে ভোর থেকে নির্দিষ্ট রুটিন মেনে চলতে হয়',
          'ভোরে ওঠা ও সময় মানার অভ্যাস আগে থেকে গড়ুন',
          'দলের সাফল্য প্রত্যেকের দায়িত্ব ও সহায়তার ওপর নির্ভর করে',
          'দলীয় কর্মকাণ্ডের অভিজ্ঞতা ভাইভাতেও কাজে লাগে',
        ],
        pointsEn: [
          'Training follows a fixed routine from dawn',
          'Build early waking and time-keeping habits beforehand',
          'Team success depends on each member’s duty and support',
          'Team activity experience also helps at the viva',
        ],
        taskBn: 'আগামী সাত দিন ভোরে উঠে নির্দিষ্ট রুটিন মেনে চলুন এবং প্রতিদিনের অভিজ্ঞতা খাতায় লিখুন।',
        taskEn: 'Wake at dawn and follow a fixed routine for the next seven days, noting each day’s experience.',
      },
    ],
  },

  autonomous: {
    hubSlug: 'autonomous',
    introBn:
      'বিশ্ববিদ্যালয়, কর্পোরেশন, বোর্ড ও বিভিন্ন স্বায়ত্তশাসিত প্রতিষ্ঠানের নিয়োগ এই হাবে পড়ে। এসব প্রতিষ্ঠান নিজস্ব বিধি অনুযায়ী নিয়োগ দেয়, তাই প্রতিষ্ঠানভেদে পরীক্ষার ধরন ও শর্ত বদলে যায়।',
    introEn:
      'Recruitment by universities, corporations, boards and various autonomous institutions falls under this hub. These institutions recruit under their own rules, so the exam pattern and conditions change from institution to institution.',
    basisBn: CIRCULAR_BASIS_BN,
    basisEn: CIRCULAR_BASIS_EN,
    lessons: [
      {
        slug: 'what-is-autonomous',
        titleBn: 'স্বায়ত্তশাসিত প্রতিষ্ঠান কী',
        titleEn: 'What an autonomous institution is',
        bodyBn: [
          'স্বায়ত্তশাসিত প্রতিষ্ঠান হলো আইন বা অধ্যাদেশ দ্বারা গঠিত প্রতিষ্ঠান, যা সরকারের অধীনে থেকেও নিজস্ব পরিচালনা পর্ষদ ও বিধিমালা অনুযায়ী চলে। পাবলিক বিশ্ববিদ্যালয়, বিভিন্ন কর্পোরেশন ও বোর্ড এর উদাহরণ। এসব প্রতিষ্ঠানের কর্মচারীরা সরকারি কর্মচারীর মতোই সুযোগ-সুবিধা পেলেও নিয়োগ ও চাকরির শর্ত প্রতিষ্ঠানের নিজস্ব বিধি অনুযায়ী হয়।',
          'এ কারণে একটি প্রতিষ্ঠানের বিজ্ঞপ্তির শর্ত অন্য প্রতিষ্ঠানের সঙ্গে মিলবে না। আবেদনের আগে প্রতিষ্ঠানটির কাজ, কোন মন্ত্রণালয়ের অধীনে এবং পদের দায়িত্ব সম্পর্কে জেনে নিন। এই তথ্য ভাইভাতেও সরাসরি কাজে লাগে।',
        ],
        bodyEn: [
          'An autonomous institution is formed by law or ordinance and, while under the government, runs through its own governing board and rules. Public universities, various corporations and boards are examples. Their employees receive facilities similar to government employees, but recruitment and service conditions follow the institution’s own rules.',
          'For this reason, one institution’s circular conditions will not match another’s. Before applying, learn what the institution does, which ministry it sits under, and what the post’s duties are. This information also helps directly in the viva.',
        ],
        pointsBn: [
          'আইন দ্বারা গঠিত, নিজস্ব পর্ষদ ও বিধিমালায় চলে',
          'নিয়োগ ও চাকরির শর্ত প্রতিষ্ঠানের নিজস্ব বিধি অনুযায়ী',
          'আবেদনের আগে প্রতিষ্ঠানের কাজ জেনে নিন',
        ],
        pointsEn: [
          'Formed by law, run by its own board and rules',
          'Recruitment and service conditions follow its own rules',
          'Learn the institution’s work before applying',
        ],
        taskBn: 'যে প্রতিষ্ঠানে আবেদন করতে চান, তার ওয়েবসাইট থেকে কাজ ও কাঠামো সম্পর্কে পড়ুন।',
        taskEn: 'Read about the work and structure of the institution you want to apply to from its website.',
      },
      {
        slug: 'institution-research',
        titleBn: 'প্রতিষ্ঠান সম্পর্কে গবেষণা করার পদ্ধতি',
        titleEn: 'How to research an institution',
        bodyBn: [
          'প্রতিষ্ঠান সম্পর্কে জানার সবচেয়ে নির্ভরযোগ্য উৎস তার অফিসিয়াল ওয়েবসাইট — সেখানে প্রতিষ্ঠানের লক্ষ্য, বিভাগসমূহ, কর্মকর্তাদের তালিকা ও সাম্প্রতিক কার্যক্রম থাকে। বার্ষিক প্রতিবেদন থাকলে তা পড়লে প্রতিষ্ঠানের কাজের পরিধি পরিষ্কার বোঝা যায়।',
          'গবেষণার সময় তিনটি প্রশ্নের উত্তর খুঁজুন: প্রতিষ্ঠানটি কী সেবা দেয়, কাদের জন্য দেয়, এবং আপনি যে পদে আবেদন করছেন সেই পদের কাজ এই সেবার কোন অংশে লাগে। এই তিনটি উত্তর পরিষ্কার থাকলে ভাইভায় আত্মবিশ্বাসের সঙ্গে কথা বলা যায়।',
        ],
        bodyEn: [
          'The most reliable source about an institution is its official website — it carries the institution’s goals, departments, officer list and recent activities. If there is an annual report, reading it makes the scope of the institution’s work clear.',
          'While researching, find answers to three questions: what service the institution provides, for whom, and where the post you are applying for fits into that service. With these three answers clear, you can speak confidently in the viva.',
        ],
        pointsBn: [
          'অফিসিয়াল ওয়েবসাইটই সবচেয়ে নির্ভরযোগ্য উৎস',
          'কী সেবা, কাদের জন্য, আপনার পদের ভূমিকা — তিনটি উত্তর খুঁজুন',
          'বার্ষিক প্রতিবেদন পড়লে কাজের পরিধি বোঝা যায়',
        ],
        pointsEn: [
          'The official website is the most reliable source',
          'Find three answers: what service, for whom, your post’s role',
          'An annual report reveals the scope of work',
        ],
        taskBn: 'একটি প্রতিষ্ঠান বেছে নিয়ে উপরের তিনটি প্রশ্নের উত্তর খাতায় লিখুন।',
        taskEn: 'Choose one institution and write answers to the three questions above.',
      },
      {
        slug: 'common-and-post-specific',
        titleBn: 'কমন বিষয় ও পদভিত্তিক জ্ঞান',
        titleEn: 'Common subjects and post-specific knowledge',
        bodyBn: [
          'স্বায়ত্তশাসিত প্রতিষ্ঠানের লিখিত পরীক্ষায় সাধারণত বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞানের পাশাপাশি পদের সঙ্গে সম্পর্কিত বিষয় থাকে। যেমন হিসাবের পদে হিসাববিজ্ঞান, প্রকৌশল পদে সংশ্লিষ্ট প্রকৌশল জ্ঞান, আর অফিস সহায়ক পদে কম্পিউটার ও টাইপিং দক্ষতা। বিজ্ঞপ্তিতে বিষয়ের উল্লেখ থাকলে সেই অনুযায়ী প্রস্তুতি সাজান।',
          'কম্পিউটার দক্ষতা প্রায় সব অফিস পদের জন্যই এখন মৌলিক যোগ্যতা — বাংলা ও ইংরেজি টাইপিং, ওয়ার্ড প্রসেসিং, স্প্রেডশিট ও ইমেইলের ব্যবহার। এই দক্ষতাগুলো একবার শিখলে প্রতিটি প্রতিষ্ঠানের পরীক্ষাতেই কাজে লাগে।',
        ],
        bodyEn: [
          'Written tests at autonomous institutions usually include Bangla, English, mathematics and general knowledge alongside the post-related subject — accounting for an accounts post, relevant engineering knowledge for an engineering post, computer and typing skill for an office support post. If the circular names subjects, arrange preparation accordingly.',
          'Computer skill is now a basic qualification for almost every office post — Bangla and English typing, word processing, spreadsheets and email. Learned once, these skills serve in every institution’s test.',
        ],
        pointsBn: [
          'কমন বিষয়ের পাশাপাশি পদভিত্তিক বিষয় থাকে',
          'বিজ্ঞপ্তিতে বিষয় উল্লেখ থাকলে সেই অনুযায়ী পড়ুন',
          'কম্পিউটার দক্ষতা প্রায় সব অফিস পদের মৌলিক যোগ্যতা',
        ],
        pointsEn: [
          'Post-specific subjects sit alongside the common ones',
          'If the circular names subjects, study accordingly',
          'Computer skill is a basic qualification for almost every office post',
        ],
        taskBn: 'নিজের লক্ষ্য পদের জন্য কোন পদভিত্তিক জ্ঞান লাগবে, তার তালিকা বানান।',
        taskEn: 'List the post-specific knowledge your target post will require.',
      },
      {
        slug: 'service-rules',
        titleBn: 'চাকরির শর্ত ও সার্ভিস রুল বোঝা',
        titleEn: 'Understanding service conditions and rules',
        bodyBn: [
          'চাকরিতে যোগ দেওয়ার আগে বেতন কাঠামো, পদোন্নতির সুযোগ, ছুটি ও অবসর সুবিধা সম্পর্কে ধারণা থাকা ভালো। এসব তথ্য প্রতিষ্ঠানের সার্ভিস রুল বা বিজ্ঞপ্তিতে উল্লেখ থাকে। শুধু পদের নাম দেখে নয়, দীর্ঘমেয়াদে এই চাকরি আপনার লক্ষ্যের সঙ্গে মেলে কি না ভেবে আবেদন করুন।',
          'ভাইভায় কখনো কখনো জানতে চাওয়া হয়, কেন এই প্রতিষ্ঠানেই চাকরি করতে চান। প্রতিষ্ঠানের কাজ ও নিজের দক্ষতার মিল দেখিয়ে উত্তর দিলে তা বিশ্বাসযোগ্য হয়। শুধু “সরকারি চাকরি চাই” বললে উত্তর দুর্বল শোনায়।',
        ],
        bodyEn: [
          'Before joining a job, it is good to understand the pay structure, promotion prospects, leave and retirement benefits. This information appears in the institution’s service rules or circular. Apply thinking about whether the job matches your long-term goals, not only by the post’s name.',
          'Vivas sometimes ask why you want to work at this institution in particular. An answer showing the match between the institution’s work and your own skills sounds credible. Saying only “I want a government job” sounds weak.',
        ],
        pointsBn: [
          'বেতন, পদোন্নতি, ছুটি ও অবসর সুবিধা জেনে আবেদন করুন',
          'দীর্ঘমেয়াদি লক্ষ্যের সঙ্গে মিলিয়ে সিদ্ধান্ত নিন',
          'ভাইভায় প্রতিষ্ঠান ও নিজের দক্ষতার মিল দেখান',
        ],
        pointsEn: [
          'Apply knowing pay, promotion, leave and retirement benefits',
          'Decide by matching with your long-term goals',
          'In the viva, show the match between institution and your skills',
        ],
        taskBn: '“কেন এই প্রতিষ্ঠানে চাকরি করতে চাই” — এই প্রশ্নের উত্তর নিজের ভাষায় লিখুন।',
        taskEn: 'Write your answer to “Why do I want to work at this institution?” in your own words.',
      },
      {
        slug: 'governance-and-accountability',
        titleBn: 'পরিচালনা পর্ষদ ও জবাবদিহি',
        titleEn: 'Governing boards and accountability',
        bodyBn: [
          'স্বায়ত্তশাসিত প্রতিষ্ঠান নিজের সিদ্ধান্ত নিজে নিলেও তা কারও কাছে জবাবদিহির বাইরে নয়। সাধারণত একটি পরিচালনা পর্ষদ বা সিন্ডিকেট প্রতিষ্ঠানের বড় সিদ্ধান্ত — বাজেট, নিয়োগ নীতি, নতুন কর্মসূচি — অনুমোদন করে, আর প্রধান নির্বাহী বা উপাচার্য দৈনন্দিন পরিচালনা করেন। পর্ষদে সরকারি প্রতিনিধি, বিশেষজ্ঞ ও প্রতিষ্ঠানের নিজস্ব সদস্যরা থাকতে পারেন, যাতে সিদ্ধান্তে ভারসাম্য থাকে।',
          'জবাবদিহির আরেকটি দিক হলো হিসাব ও প্রতিবেদন। প্রতিষ্ঠানকে তার আয়-ব্যয়ের হিসাব নিরীক্ষার জন্য উপস্থাপন করতে হয় এবং বার্ষিক প্রতিবেদনে কাজের অগ্রগতি প্রকাশ করতে হয়। কর্মী হিসেবে এর অর্থ হলো প্রতিটি সিদ্ধান্তের লিখিত রেকর্ড রাখা, আর্থিক নিয়ম মেনে চলা এবং নিজের কাজের ফলাফল ব্যাখ্যা করতে পারা। যে প্রতিষ্ঠানে আবেদন করছেন, তার পর্ষদ কাঠামো ও বার্ষিক প্রতিবেদন দেখলে প্রতিষ্ঠানটির কাজের ধরন অনেকটা বোঝা যায়।',
        ],
        bodyEn: [
          'An autonomous institution takes its own decisions, but it is not beyond accountability. Usually a governing board or syndicate approves the big decisions — budget, recruitment policy, new programmes — while the chief executive or vice-chancellor runs daily operations. The board may include government representatives, experts and the institution’s own members, so decisions stay balanced.',
          'Another side of accountability is accounts and reporting. The institution must present its income and expenditure for audit and publish progress in an annual report. For an employee this means keeping a written record of every decision, following financial rules, and being able to explain the results of your work. Looking at the board structure and annual report of the institution you apply to reveals much about how it works.',
        ],
        pointsBn: [
          'পর্ষদ বড় সিদ্ধান্ত অনুমোদন করে, প্রধান নির্বাহী দৈনন্দিন কাজ চালান',
          'হিসাব নিরীক্ষা ও বার্ষিক প্রতিবেদন জবাবদিহির অংশ',
          'কর্মীর দায়িত্ব: লিখিত রেকর্ড ও আর্থিক নিয়ম মানা',
          'আবেদনের আগে প্রতিষ্ঠানের বার্ষিক প্রতিবেদন পড়ুন',
        ],
        pointsEn: [
          'The board approves big decisions; the chief executive runs daily work',
          'Audit of accounts and annual reports are part of accountability',
          'Employee duty: written records and financial rules',
          'Read the institution’s annual report before applying',
        ],
        taskBn: 'একটি স্বায়ত্তশাসিত প্রতিষ্ঠানের ওয়েবসাইট থেকে তার পরিচালনা পর্ষদের গঠন ও সর্বশেষ বার্ষিক প্রতিবেদনের মূল বিষয়গুলো লিখুন।',
        taskEn: 'From one autonomous institution’s website, note its board structure and the main points of its latest annual report.',
      },
    ],
  },

  'private-ngo': {
    hubSlug: 'private-ngo',
    introBn:
      'বেসরকারি প্রতিষ্ঠান ও এনজিওর চাকরিতে সরকারি পরীক্ষার মতো একক ধরন নেই — এখানে সিভি, কভার লেটার, ইন্টারভিউ ও কাজের দক্ষতাই মূল মূল্যায়ন। এই হাবের পাঠগুলো সেই দক্ষতাগুলো গড়ে তোলার জন্য।',
    introEn:
      'Private and NGO jobs have no single exam pattern like government tests — here the CV, cover letter, interview and work skills are the real evaluation. This hub’s lessons build exactly those skills.',
    basisBn:
      'বেসরকারি ও এনজিও নিয়োগে প্রতিষ্ঠানভেদে প্রক্রিয়া আলাদা, তাই এখানে কোনো নির্দিষ্ট পরীক্ষার ধরন লেখা হয়নি। নিচের পাঠগুলো সিভি, ইন্টারভিউ ও কর্মক্ষেত্রের দক্ষতার মৌলিক শিক্ষা — নিজের পদের বিজ্ঞপ্তির শর্তই চূড়ান্ত ভিত্তি।',
    basisEn:
      'Private and NGO recruitment processes differ by organisation, so no specific exam pattern is stated here. The lessons below teach the basics of CVs, interviews and workplace skills — the conditions in your own post’s circular are the final basis.',
    lessons: [
      {
        slug: 'writing-a-cv',
        titleBn: 'কার্যকর সিভি লেখা',
        titleEn: 'Writing an effective CV',
        bodyBn: [
          'সিভি হলো আপনার শিক্ষা, দক্ষতা ও অভিজ্ঞতার সংক্ষিপ্ত পরিচয়। ভালো সিভিতে থাকে: নাম ও যোগাযোগের তথ্য, পেশাগত উদ্দেশ্য এক-দুই লাইনে, শিক্ষাগত যোগ্যতা, কাজের অভিজ্ঞতা বা ইন্টার্নশিপ, দক্ষতা এবং ভাষাজ্ঞান। তথ্য সাজান সবচেয়ে সাম্প্রতিকটি আগে রেখে, আর প্রতিটি অভিজ্ঞতার পাশে আপনি কী কাজ করেছেন তা নির্দিষ্ট করে লিখুন।',
          'সিভিতে মিথ্যা তথ্য কখনোই দেবেন না — যাচাইয়ে ধরা পড়লে চাকরি তো হবেই না, ভবিষ্যতের সুযোগও নষ্ট হয়। প্রতিটি পদের জন্য সিভি কিছুটা সাজিয়ে নিন: যে দক্ষতা ওই পদের জন্য জরুরি, সেটি আগে ও স্পষ্টভাবে তুলে ধরুন। বানান ভুলমুক্ত ও পরিষ্কার বিন্যাসের সিভি প্রথম ছাপেই এগিয়ে রাখে।',
        ],
        bodyEn: [
          'A CV is a brief introduction to your education, skills and experience. A good CV contains: name and contact information, a professional objective in one or two lines, educational qualifications, work experience or internships, skills and language ability. Arrange information with the most recent first, and state specifically what you did in each role.',
          'Never put false information in a CV — if verification catches it, you lose not only this job but future opportunities too. Tailor the CV a little for each post: bring the skill that matters for that post first and clearly. A spelling-error-free CV with clean layout puts you ahead at first impression.',
        ],
        pointsBn: [
          'সাম্প্রতিক তথ্য আগে, কাজের বিবরণ নির্দিষ্ট করে লিখুন',
          'মিথ্যা তথ্য কখনোই নয়',
          'প্রতিটি পদের জন্য প্রাসঙ্গিক দক্ষতা আগে তুলে ধরুন',
        ],
        pointsEn: [
          'Most recent first; describe your work specifically',
          'Never include false information',
          'For each post, bring the relevant skill forward',
        ],
        taskBn: 'নিজের সিভি তৈরি করে বানান ও বিন্যাস যাচাই করুন, তারপর একজন বিশ্বস্ত মানুষকে পড়তে দিন।',
        taskEn: 'Prepare your CV, check spelling and layout, then have a trusted person read it.',
      },
      {
        slug: 'cover-letter-and-application',
        titleBn: 'কভার লেটার ও আবেদনের শিষ্টাচার',
        titleEn: 'Cover letters and application etiquette',
        bodyBn: [
          'কভার লেটারে তিনটি বিষয় থাকতে হয়: কোন পদের জন্য আবেদন করছেন, কেন আপনি ওই পদের জন্য উপযুক্ত, এবং প্রতিষ্ঠানটি সম্পর্কে আপনার আগ্রহের কারণ। চিঠি সংক্ষিপ্ত রাখুন, বিজ্ঞপ্তিতে চাওয়া যোগ্যতার সঙ্গে নিজের দক্ষতার মিল দেখান, আর একই চিঠি সব প্রতিষ্ঠানে হুবহু পাঠাবেন না।',
          'ইমেইলে আবেদন করলে বিষয়ের ঘরে পদের নাম স্পষ্ট লিখুন, সিভি ফাইলের নাম নিজের নামে রাখুন, আর পাঠানোর আগে ঠিকানা ও সংযুক্তি যাচাই করুন। ভুল ঠিকানায় পাঠানো বা সংযুক্তি ছাড়া আবেদন খুবই সাধারণ ভুল — পাঠানোর আগে এক মিনিট সময় নিয়ে যাচাই করলেই এড়ানো যায়।',
        ],
        bodyEn: [
          'A cover letter needs three things: which post you are applying for, why you are suitable for it, and why you are interested in the organisation. Keep it brief, show the match between the circular’s requirements and your skills, and never send the identical letter to every organisation.',
          'When applying by email, write the post name clearly in the subject line, name the CV file with your own name, and check the address and attachment before sending. Sending to a wrong address or without the attachment is a very common mistake — one minute of checking before sending avoids it.',
        ],
        pointsBn: [
          'পদ, উপযুক্ততা ও আগ্রহের কারণ — তিনটি বিষয় কভার লেটারে',
          'ইমেইলের বিষয়ে পদের নাম স্পষ্ট লিখুন',
          'পাঠানোর আগে ঠিকানা ও সংযুক্তি যাচাই করুন',
        ],
        pointsEn: [
          'Post, suitability and reason for interest — the cover letter’s three parts',
          'Write the post name clearly in the email subject',
          'Check address and attachment before sending',
        ],
        taskBn: 'একটি কাল্পনিক পদের জন্য কভার লেটার লিখে নিজে পড়ে সংক্ষিপ্ত করুন।',
        taskEn: 'Write a cover letter for an imaginary post, then read and shorten it yourself.',
      },
      {
        slug: 'interview-skills',
        titleBn: 'ইন্টারভিউর প্রস্তুতি',
        titleEn: 'Interview preparation',
        bodyBn: [
          'ইন্টারভিউর আগে প্রতিষ্ঠান ও পদ সম্পর্কে জানুন: প্রতিষ্ঠানটি কী কাজ করে, পদের দায়িত্ব কী, আর আপনার কোন দক্ষতা সেখানে কাজে লাগবে। “নিজের সম্পর্কে বলুন”, “কেন এই চাকরি চান”, “আপনার শক্তি ও দুর্বলতা কী” — এই সাধারণ প্রশ্নগুলোর উত্তর আগে থেকে গুছিয়ে রাখুন, তবে মুখস্থ বক্তৃতার মতো শোনালে চলবে না।',
          'ইন্টারভিউতে সময়মতো পৌঁছান, পরিচ্ছন্ন পোশাক পরুন, চোখে চোখ রেখে আত্মবিশ্বাসের সঙ্গে উত্তর দিন। বেতন নিয়ে আলোচনা হলে আগে নিজের প্রত্যাশা ও বাজারের ধারণা রাখুন, তবে প্রথমেই বেতনের প্রসঙ্গ তুলবেন না। শেষে প্রতিষ্ঠান সম্পর্কে একটি-দুটি প্রশ্ন করা আগ্রহের পরিচয় দেয়।',
        ],
        bodyEn: [
          'Before an interview, learn about the organisation and the post: what the organisation does, what the post’s duties are, and which of your skills fit there. Prepare answers to common questions — “Tell us about yourself”, “Why do you want this job”, “What are your strengths and weaknesses” — but they must not sound like a memorised speech.',
          'Arrive on time, dress neatly, and answer confidently with eye contact. If salary comes up, know your expectation and the market beforehand, but do not raise salary first. Asking one or two questions about the organisation at the end shows genuine interest.',
        ],
        pointsBn: [
          'প্রতিষ্ঠান ও পদ সম্পর্কে আগে থেকে জানুন',
          'সাধারণ প্রশ্নের উত্তর গুছিয়ে রাখুন, মুখস্থ নয়',
          'সময়মতো পৌঁছান, আত্মবিশ্বাসের সঙ্গে উত্তর দিন',
        ],
        pointsEn: [
          'Learn about the organisation and post beforehand',
          'Prepare common answers — organised, not memorised',
          'Arrive on time and answer with confidence',
        ],
        taskBn: 'বন্ধু বা পরিবারের কারো সঙ্গে মক ইন্টারভিউ অনুশীলন করুন।',
        taskEn: 'Practise a mock interview with a friend or family member.',
      },
      {
        slug: 'workplace-and-ngo-basics',
        titleBn: 'কর্মক্ষেত্রের দক্ষতা ও এনজিও খাতের ধারণা',
        titleEn: 'Workplace skills and understanding the NGO sector',
        bodyBn: [
          'বেসরকারি ও এনজিও চাকরিতে ইংরেজি যোগাযোগ, কম্পিউটার দক্ষতা (ওয়ার্ড, স্প্রেডশিট, ইমেইল), প্রতিবেদন লেখা ও দলগত কাজ সবচেয়ে বেশি চাওয়া হয়। এই দক্ষতাগুলো ধারাবাহিক অনুশীলনে বাড়ে — প্রতিদিন কিছুটা ইংরেজি পড়া ও লেখা, স্প্রেডশিটে ছোট ছোট হিসাব করা, এভাবেই শুরু করা যায়।',
          'এনজিও খাতে কাজ হয় প্রকল্পভিত্তিক: নির্দিষ্ট লক্ষ্য, নির্দিষ্ট সময় ও বাজেটের মধ্যে কাজ শেষ করে প্রতিবেদন দিতে হয়। মাঠপর্যায়ের কাজে মানুষের সঙ্গে যোগাযোগ, তথ্য সংগ্রহ ও সততার সঙ্গে প্রতিবেদন তৈরি গুরুত্বপূর্ণ। উপকারভোগীর মর্যাদা ও গোপনীয়তা রক্ষা এই খাতের মৌলিক নীতি।',
        ],
        bodyEn: [
          'Private and NGO jobs most often ask for English communication, computer skills (word processing, spreadsheets, email), report writing and teamwork. These skills grow with steady practice — reading and writing some English daily, doing small calculations in a spreadsheet, is how to start.',
          'NGO work is project-based: work must be finished within a set goal, time and budget, then reported. In field work, communicating with people, collecting information and reporting honestly matter most. Protecting beneficiaries’ dignity and confidentiality is a basic principle of this sector.',
        ],
        pointsBn: [
          'ইংরেজি, কম্পিউটার, প্রতিবেদন লেখা ও দলগত কাজ মূল দক্ষতা',
          'এনজিওর কাজ প্রকল্পভিত্তিক — লক্ষ্য, সময় ও বাজেট নির্দিষ্ট',
          'উপকারভোগীর মর্যাদা ও গোপনীয়তা মৌলিক নীতি',
        ],
        pointsEn: [
          'English, computer skills, report writing and teamwork are core',
          'NGO work is project-based — set goal, time and budget',
          'Beneficiary dignity and confidentiality are basic principles',
        ],
        taskBn: 'প্রতিদিন ইংরেজি পড়া ও স্প্রেডশিট অনুশীলনের জন্য নির্দিষ্ট সময় ঠিক করুন।',
        taskEn: 'Fix a daily time for English reading and spreadsheet practice.',
      },
      {
        slug: 'project-cycle-and-reporting',
        titleBn: 'প্রকল্প চক্র ও রিপোর্টিং',
        titleEn: 'The project cycle and reporting',
        bodyBn: [
          'এনজিও ও উন্নয়ন সংস্থার বেশিরভাগ কাজ প্রকল্প আকারে চলে। প্রকল্প চক্রের ধাপগুলো হলো: প্রথমে মাঠে গিয়ে মানুষের প্রকৃত প্রয়োজন বোঝা, তারপর সেই অনুযায়ী পরিকল্পনা ও বাজেট তৈরি, এরপর কার্যক্রম বাস্তবায়ন, চলমান অবস্থায় পর্যবেক্ষণ, এবং শেষে ফলাফল মূল্যায়ন। প্রতিটি ধাপেই লিখিত নথি থাকে, কারণ দাতা সংস্থা ও সুবিধাভোগী — দুই পক্ষের কাছেই কাজের হিসাব দিতে হয়।',
          'রিপোর্টিং এই কাজের অবিচ্ছেদ্য অংশ। মাঠকর্মীকে কার্যক্রমের তারিখ, অংশগ্রহণকারী, ব্যয় ও অর্জন সঠিকভাবে লিখতে হয়; ভুল বা বাড়িয়ে লেখা তথ্য পুরো সংস্থার বিশ্বাসযোগ্যতা নষ্ট করে। ভালো রিপোর্টে থাকে কী করা হয়েছে, কী ফল এসেছে, কী সমস্যা হয়েছে এবং পরবর্তী পরিকল্পনা কী — সংক্ষেপে কিন্তু প্রমাণসহ। বাংলা ও ইংরেজি দুই ভাষাতেই পরিষ্কার করে লেখার দক্ষতা তাই এই খাতে সরাসরি কাজে লাগে।',
        ],
        bodyEn: [
          'Most work in NGOs and development organisations runs as projects. The project cycle steps are: first understanding people’s real needs in the field, then planning and budgeting accordingly, then implementing activities, monitoring while work continues, and finally evaluating results. Every step has written documents, because the organisation must account for its work to both donors and beneficiaries.',
          'Reporting is an inseparable part of this work. Field staff must record activity dates, participants, spending and achievements accurately; wrong or inflated information destroys the whole organisation’s credibility. A good report states what was done, what resulted, what problems arose and what comes next — briefly but with evidence. Writing clearly in both Bangla and English is therefore directly useful in this sector.',
        ],
        pointsBn: [
          'প্রকল্প চক্র: প্রয়োজন বোঝা → পরিকল্পনা → বাস্তবায়ন → পর্যবেক্ষণ → মূল্যায়ন',
          'প্রতিটি ধাপে লিখিত নথি ও হিসাব রাখতে হয়',
          'ভুল বা বাড়ানো তথ্য সংস্থার বিশ্বাসযোগ্যতা নষ্ট করে',
          'ভালো রিপোর্ট: কাজ, ফল, সমস্যা ও পরবর্তী পরিকল্পনা',
        ],
        pointsEn: [
          'Project cycle: needs, planning, implementation, monitoring, evaluation',
          'Every step needs written documents and accounts',
          'Wrong or inflated data destroys organisational credibility',
          'A good report: work, results, problems, next plan',
        ],
        taskBn: 'আপনার এলাকার একটি ছোট সমস্যা নিয়ে এক পৃষ্ঠার প্রকল্প পরিকল্পনা লিখুন: প্রয়োজন, কাজ, বাজেটের খাত ও প্রত্যাশিত ফল।',
        taskEn: 'Write a one-page project plan for a small problem in your area: need, activities, budget heads and expected result.',
      },
    ],
  },

  'it-professional': {
    hubSlug: 'it-professional',
    introBn:
      'এই হাবের পরিসর এখনো ঠিক হচ্ছে — সরকারি IT পদ, বেসরকারি IT চাকরি নাকি পেশাগত সনদ, কোনটি এর ভেতরে থাকবে তা সিদ্ধান্তের অপেক্ষায়। তাই এখানে কোনো পরীক্ষার সিলেবাস দেওয়া হয়নি; নিচের পাঠগুলো কম্পিউটারের মৌলিক সাক্ষরতা, যা যেকোনো IT পথেই কাজে লাগে।',
    introEn:
      'This hub’s scope is still being decided — whether it covers government IT posts, private IT jobs or professional certificates awaits a decision. So no exam syllabus is given here; the lessons below are foundational computer literacy, useful on any IT path.',
    basisBn:
      'এই হাবের পরিসর ঠিক না হওয়া পর্যন্ত এখানে কোনো ধরন, মানবণ্টন বা সিলেবাস অনুমান করে লেখা হয়নি। নিচের পাঠগুলো মৌলিক কম্পিউটার জ্ঞান — নির্দিষ্ট পদের বিজ্ঞপ্তি এলে সেই অনুযায়ী প্রস্তুতি সাজাতে হবে।',
    basisEn:
      'Until this hub’s scope is decided, no pattern, mark distribution or syllabus is guessed here. The lessons below are foundational computer knowledge — when a specific post’s circular appears, preparation must follow it.',
    lessons: [
      {
        slug: 'computer-fundamentals',
        titleBn: 'কম্পিউটারের মৌলিক ধারণা',
        titleEn: 'Computer fundamentals',
        bodyBn: [
          'কম্পিউটারের দুটি প্রধান অংশ: হার্ডওয়্যার (যন্ত্রাংশ — প্রসেসর, মেমোরি, স্টোরেজ, মনিটর, কিবোর্ড) এবং সফটওয়্যার (প্রোগ্রাম — অপারেটিং সিস্টেম ও অ্যাপ্লিকেশন)। অপারেটিং সিস্টেম হার্ডওয়্যার ও ব্যবহারকারীর মধ্যে সেতু হিসেবে কাজ করে; ফাইল তৈরি, সংরক্ষণ ও খোঁজার কাজ এর মাধ্যমেই হয়।',
          'ফাইল ও ফোল্ডারের সুশৃঙ্খল ব্যবস্থাপনা মৌলিক দক্ষতা: বিষয় অনুযায়ী ফোল্ডার বানানো, ফাইলের অর্থবহ নাম দেওয়া এবং গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখা। এই অভ্যাসগুলো যেকোনো অফিস বা IT কাজে প্রতিদিন লাগে এবং তথ্য হারানোর ঝুঁকি কমায়।',
        ],
        bodyEn: [
          'A computer has two main parts: hardware (the physical components — processor, memory, storage, monitor, keyboard) and software (programs — the operating system and applications). The operating system bridges hardware and user; creating, saving and finding files all happen through it.',
          'Orderly file and folder management is a basic skill: making folders by topic, giving files meaningful names, and keeping backups of important files. These habits are needed daily in any office or IT work and reduce the risk of losing data.',
        ],
        pointsBn: [
          'হার্ডওয়্যার = যন্ত্রাংশ, সফটওয়্যার = প্রোগ্রাম',
          'অপারেটিং সিস্টেম হার্ডওয়্যার ও ব্যবহারকারীর সেতু',
          'ফোল্ডার ব্যবস্থাপনা ও ব্যাকআপ মৌলিক অভ্যাস',
        ],
        pointsEn: [
          'Hardware = physical parts, software = programs',
          'The operating system bridges hardware and user',
          'Folder management and backup are basic habits',
        ],
        taskBn: 'নিজের ফাইলগুলো বিষয় অনুযায়ী ফোল্ডারে সাজিয়ে গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখুন।',
        taskEn: 'Organise your files into topic folders and back up the important ones.',
      },
      {
        slug: 'internet-and-security',
        titleBn: 'ইন্টারনেট ও তথ্য নিরাপত্তা',
        titleEn: 'Internet and information security',
        bodyBn: [
          'ইন্টারনেট হলো বিশ্বজুড়ে যুক্ত কম্পিউটারের জাল; ওয়েবসাইট, ইমেইল ও ক্লাউড সেবা এর ওপর চলে। ব্রাউজারে ঠিকানা যাচাই করা, অফিসিয়াল ওয়েবসাইট চেনা এবং সন্দেহজনক লিংকে ক্লিক না করা — এই সতর্কতাগুলো প্রতারণা থেকে বাঁচায়। চাকরির বিজ্ঞপ্তি বা আবেদনের ক্ষেত্রে সবসময় অফিসিয়াল ঠিকানা ব্যবহার করুন।',
          'তথ্য নিরাপত্তার মৌলিক নিয়ম: শক্তিশালী ও আলাদা পাসওয়ার্ড ব্যবহার, সম্ভব হলে দুই ধাপের যাচাই (two-factor authentication) চালু রাখা, অপরিচিত কারো সঙ্গে OTP বা পাসওয়ার্ড ভাগ না করা। কোনো প্রতিষ্ঠানই ফোনে OTP চায় না — চাইলে সেটি প্রতারণা।',
        ],
        bodyEn: [
          'The internet is a worldwide network of connected computers; websites, email and cloud services run on it. Checking addresses in the browser, recognising official websites and not clicking suspicious links protect you from fraud. For job circulars and applications, always use the official address.',
          'Basic information-security rules: use strong, separate passwords, turn on two-factor authentication where possible, and never share an OTP or password with anyone. No organisation asks for an OTP by phone — if someone does, it is fraud.',
        ],
        pointsBn: [
          'অফিসিয়াল ওয়েবসাইট যাচাই করে ব্যবহার করুন',
          'শক্তিশালী আলাদা পাসওয়ার্ড ও দুই ধাপের যাচাই চালু রাখুন',
          'OTP বা পাসওয়ার্ড কারো সঙ্গে ভাগ করবেন না',
        ],
        pointsEn: [
          'Verify and use official websites',
          'Use strong separate passwords and two-factor authentication',
          'Never share an OTP or password with anyone',
        ],
        taskBn: 'নিজের গুরুত্বপূর্ণ অ্যাকাউন্টগুলোতে দুই ধাপের যাচাই চালু আছে কি না দেখুন।',
        taskEn: 'Check whether two-factor authentication is on for your important accounts.',
      },
      {
        slug: 'office-productivity',
        titleBn: 'অফিসের কাজের সফটওয়্যার দক্ষতা',
        titleEn: 'Office productivity software skills',
        bodyBn: [
          'ওয়ার্ড প্রসেসিংয়ে চিঠি ও প্রতিবেদন তৈরি, স্প্রেডশিটে হিসাব ও তালিকা, আর প্রেজেন্টেশনে তথ্য উপস্থাপন — এই তিনটি দক্ষতা প্রায় সব অফিস পদের মৌলিক চাহিদা। স্প্রেডশিটে যোগ, গড় ও শতকরার সূত্র এবং তথ্য সাজানো (sort) ও ছাঁকনি (filter) শিখলে দৈনন্দিন হিসাবের কাজ অনেক সহজ হয়।',
          'বাংলা টাইপিং দক্ষতা বাংলাদেশের অফিস কাজে বিশেষভাবে মূল্যবান। প্রতিদিন নির্দিষ্ট সময় অনুশীলন করলে গতি ও নির্ভুলতা দুটোই বাড়ে। ইমেইলে পেশাদার ভাষায় লেখা ও সংযুক্তি ঠিকমতো পাঠানোও এই দক্ষতার অংশ।',
        ],
        bodyEn: [
          'Preparing letters and reports in word processing, calculations and lists in spreadsheets, and presenting information in presentations — these three skills are a basic requirement of almost every office post. Learning sum, average and percentage formulas, plus sorting and filtering in spreadsheets, makes daily calculation work much easier.',
          'Bangla typing skill is especially valuable in Bangladeshi office work. Practising for a fixed time daily improves both speed and accuracy. Writing email in professional language and sending attachments correctly are also part of this skill set.',
        ],
        pointsBn: [
          'ওয়ার্ড, স্প্রেডশিট ও প্রেজেন্টেশন — তিনটি মৌলিক দক্ষতা',
          'স্প্রেডশিটের সূত্র, sort ও filter শিখুন',
          'বাংলা টাইপিং প্রতিদিন অনুশীলন করুন',
        ],
        pointsEn: [
          'Word processing, spreadsheets and presentations — three core skills',
          'Learn spreadsheet formulas, sort and filter',
          'Practise Bangla typing daily',
        ],
        taskBn: 'স্প্রেডশিটে নিজের মাসিক খরচের একটি তালিকা বানিয়ে যোগ ও গড়ের সূত্র ব্যবহার করুন।',
        taskEn: 'Make a monthly expense list in a spreadsheet using sum and average formulas.',
      },
      {
        slug: 'programming-logic',
        titleBn: 'প্রোগ্রামিংয়ের যুক্তি বোঝা',
        titleEn: 'Understanding programming logic',
        bodyBn: [
          'প্রোগ্রামিং মানে কম্পিউটারকে ধাপে ধাপে নির্দেশ দেওয়া। এর মৌলিক ধারণাগুলো হলো: চলক (variable — তথ্য রাখার জায়গা), শর্ত (condition — যদি এমন হয় তবে ওমন), পুনরাবৃত্তি (loop — একই কাজ বারবার) এবং ফাংশন (একটি কাজের পুনঃব্যবহারযোগ্য অংশ)। এই চারটি ধারণা বুঝলে যেকোনো প্রোগ্রামিং ভাষা শেখা সহজ হয়, কারণ সব ভাষাতেই এগুলো আছে।',
          'সমস্যা সমাধানের পদ্ধতিটাই আসল: বড় সমস্যাকে ছোট ছোট ধাপে ভাগ করা, প্রতিটি ধাপের যুক্তি আগে কাগজে লেখা, তারপর কোডে রূপ দেওয়া। এই চিন্তার অভ্যাস শুধু প্রোগ্রামিংয়ে নয়, যেকোনো বিশ্লেষণী কাজে লাগে। কোন ভাষা দিয়ে শুরু করবেন তা লক্ষ্যের ওপর নির্ভর করে — তবে যুক্তির ভিত সবার জন্য এক।',
        ],
        bodyEn: [
          'Programming means giving a computer step-by-step instructions. Its basic concepts are: variables (places to hold data), conditions (if this, then that), loops (repeating the same work) and functions (reusable pieces of work). Understanding these four makes any programming language easier to learn, because all languages have them.',
          'The problem-solving method is what matters: breaking a big problem into small steps, writing each step’s logic on paper first, then turning it into code. This thinking habit serves not only programming but any analytical work. Which language to start with depends on your goal — but the logical foundation is the same for everyone.',
        ],
        pointsBn: [
          'চারটি মৌলিক ধারণা: variable, condition, loop, function',
          'বড় সমস্যাকে ছোট ধাপে ভাগ করুন',
          'আগে কাগজে যুক্তি, তারপর কোড',
        ],
        pointsEn: [
          'Four basic concepts: variable, condition, loop, function',
          'Break a big problem into small steps',
          'Logic on paper first, then code',
        ],
        taskBn: 'দৈনন্দিন একটি কাজকে ধাপে ধাপে নির্দেশের আকারে লিখুন, যেন কম্পিউটারকে বোঝাচ্ছেন।',
        taskEn: 'Write one everyday task as step-by-step instructions, as if explaining to a computer.',
      },
      {
        slug: 'data-and-spreadsheets',
        titleBn: 'ডেটা সাজানো ও স্প্রেডশিট চিন্তা',
        titleEn: 'Organising data and spreadsheet thinking',
        bodyBn: [
          'কম্পিউটারে কাজের বড় অংশই হলো তথ্য বা ডেটা সাজানো। স্প্রেডশিটে প্রতিটি সারি একটি রেকর্ড — যেমন একজন ছাত্র বা একটি পণ্য — আর প্রতিটি কলাম সেই রেকর্ডের একটি তথ্য, যেমন নাম, বয়স বা দাম। ডেটা এইভাবে সাজানো থাকলে সাজানো (sort), ছাঁকনি (filter) এবং হিসাব করা সহজ হয়। একই তথ্য বারবার হাতে লিখলে ভুল বাড়ে; বরং একবার ঠিকভাবে তুলে সূত্র দিয়ে হিসাব বের করাই সঠিক পদ্ধতি।',
          'ভালো ডেটা অভ্যাসের মধ্যে আছে: প্রতিটি কলামের স্পষ্ট শিরোনাম দেওয়া, একই ধরনের তথ্য একই ফরম্যাটে লেখা, খালি ঘর ও দ্বৈত রেকর্ড যাচাই করা এবং নিয়মিত ব্যাকআপ রাখা। যোগ, গড়, সর্বোচ্চ-সর্বনিম্নের মতো মৌলিক সূত্র এবং শর্ত দিয়ে খোঁজার কৌশল শিখলে অফিসের বেশিরভাগ হিসাবের কাজ নিজে করা যায়। এই দক্ষতা যেকোনো পদের জন্যই কাজে লাগে, শুধু আইটি পদের জন্য নয়।',
        ],
        bodyEn: [
          'A large part of computer work is organising information, or data. In a spreadsheet each row is one record — such as one student or one product — and each column is one piece of information about that record, such as name, age or price. Data arranged this way is easy to sort, filter and calculate with. Typing the same information repeatedly by hand increases errors; entering it once correctly and deriving results with formulas is the right method.',
          'Good data habits include giving every column a clear heading, writing the same kind of information in the same format, checking for blank cells and duplicate records, and keeping regular backups. Learning basic formulas such as sum, average, maximum and minimum, plus searching with conditions, lets you handle most office calculation work yourself. This skill is useful for any post, not only IT posts.',
        ],
        pointsBn: [
          'সারি = একটি রেকর্ড, কলাম = একটি তথ্যের ধরন',
          'একবার তুলুন, সূত্র দিয়ে হিসাব বের করুন',
          'শিরোনাম, একই ফরম্যাট, দ্বৈত রেকর্ড যাচাই ও ব্যাকআপ',
          'যোগ, গড়, সর্বোচ্চ-সর্বনিম্ন সূত্র আগে শিখুন',
        ],
        pointsEn: [
          'Row = one record, column = one kind of information',
          'Enter once, derive results with formulas',
          'Headings, consistent format, duplicate checks, backups',
          'Learn sum, average, maximum and minimum first',
        ],
        taskBn: 'দশজন পরিচিত মানুষের নাম, পেশা ও জেলা স্প্রেডশিটে তুলে জেলা অনুযায়ী সাজান ও ছাঁকনি দিয়ে একটি জেলার তালিকা বের করুন।',
        taskEn: 'Enter ten known people’s name, profession and district in a spreadsheet, sort by district and filter one district’s list.',
      },
    ],
  },
};

/** Hubs that had no own prep content in the 22 Dec 2026 audit and
 * now carry lessons from this file. The other 7 hubs keep their
 * existing jobUnitData prep content — this file adds nothing there,
 * so no hub shows duplicated preparation material. */
export const JOB_HUB_LESSON_SLUGS = Object.keys(JOB_HUB_LESSONS);

/** Lessons for one hub, or null when the hub already has its own
 * prep content (or is unknown). */
export function jobHubLessons(slug: string): JobHubLessons | null {
  return JOB_HUB_LESSONS[slug] ?? null;
}
