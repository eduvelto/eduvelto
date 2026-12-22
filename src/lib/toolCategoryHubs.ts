// Eduvelto — tool category hubs (17 Dec 2026, quality programme).
//
// One indexable landing page per tool category: what the category
// is for, which tool fits which job, practical cautions, FAQs and
// the full live tool list from TOOLS_META. The hubs explain and
// link; they never duplicate a tool's own logic. Copy rules: no
// tool counts, no browser/upload privacy claims, no guarantees,
// health/finance limits stated plainly. `calc` (one date tool) is
// grouped into Daily Life & Utility — see toolCategoryHubSlugs.ts.

import type { ToolCategory } from './toolsMeta';

export interface ToolCategoryHubTask {
  slug: string;
  noteBn: string;
  noteEn: string;
}

export interface ToolCategoryHubFaq {
  qBn: string;
  qEn: string;
  aBn: string;
  aEn: string;
}

export interface ToolCategoryHub {
  slug: string;
  categories: ToolCategory[];
  titleBn: string;
  titleEn: string;
  seoTitleBn: string;
  seoTitleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  introBn: string;
  introEn: string;
  tasks: ToolCategoryHubTask[];
  tipsBn: string[];
  tipsEn: string[];
  faq: ToolCategoryHubFaq[];
}

export const TOOL_CATEGORY_HUBS: ToolCategoryHub[] = [
  {
    slug: 'pdf-tools',
    categories: ['pdf'],
    titleBn: 'পিডিএফ টুলস',
    titleEn: 'PDF Tools',
    seoTitleBn: 'পিডিএফ টুলস — মার্জ, স্প্লিট, কমপ্রেস | Eduvelto',
    seoTitleEn: 'PDF Tools — Merge, Split & Compress | Eduvelto',
    descriptionBn: 'PDF মার্জ, স্প্লিট, কমপ্রেস, পাতা সাজানো ও রূপান্তরের ফ্রি টুল — কোন কাজে কোনটি ব্যবহার করবেন, সহজ নির্দেশনাসহ। Eduvelto।',
    descriptionEn: 'Free PDF tools to merge, split, compress, organize and convert files — with plain guidance on which tool fits which job. Eduvelto.',
    introBn: 'আবেদন, অ্যাসাইনমেন্ট বা অফিসের কাজে PDF নিয়ে সবচেয়ে বেশি ঝামেলা হয় ফাইল বড় হওয়া, পাতার ক্রম উল্টে যাওয়া আর একাধিক ফাইল একত্র করা নিয়ে। এই পাতায় কাজ অনুযায়ী সঠিক টুল বেছে নেওয়ার নির্দেশনা ও সব PDF টুল এক জায়গায় দেওয়া আছে।',
    introEn: 'Most PDF trouble in applications, assignments and office work comes from oversized files, pages in the wrong order and several files that must become one. This page explains which tool fits which job and lists every PDF tool in one place.',
    tasks: [
      { slug: 'pdf-merger', noteBn: 'একাধিক PDF এক ফাইলে আনতে, নিজের ঠিক করা ক্রমে।', noteEn: 'Combine several PDFs into one file, in your chosen order.' },
      { slug: 'pdf-splitter', noteBn: 'বড় PDF থেকে দরকারি পাতা আলাদা করতে।', noteEn: 'Pull the pages you need out of a large PDF.' },
      { slug: 'pdf-compressor', noteBn: 'আপলোডের সীমা অনুযায়ী ফাইলের আকার কমাতে।', noteEn: 'Shrink a file to fit an upload size limit.' },
      { slug: 'pdf-page-reorder', noteBn: 'পাতা ঘোরানো, সরানো বা বাদ দিয়ে সাজাতে।', noteEn: 'Rotate, move or remove pages to fix the order.' },
    ],
    tipsBn: [
      'কমপ্রেস করার আগে মূল ফাইলের একটি কপি রাখুন — বেশি কমপ্রেস করলে লেখা ও ছবি ঝাপসা হতে পারে।',
      'আবেদনের ক্ষেত্রে নির্দিষ্ট KB সীমা থাকলে লক্ষ্য আকার বসিয়ে যাচাই করুন, অনুমানে ছোট করবেন না।',
      'পাসওয়ার্ড-সুরক্ষিত PDF খুলতে হলে সঠিক পাসওয়ার্ড জানা থাকতে হবে; অন্যের ফাইলের সুরক্ষা ভাঙা যাবে না।',
    ],
    tipsEn: [
      'Keep a copy of the original before compressing — heavy compression can blur text and images.',
      'When an application sets a KB limit, enter that target size and check the result instead of guessing.',
      'A password-protected PDF needs its correct password; do not try to break protection on someone else’s file.',
    ],
    faq: [
      {
        qBn: 'PDF মার্জ আর PDF স্প্লিটের পার্থক্য কী?',
        qEn: 'What is the difference between merging and splitting a PDF?',
        aBn: 'মার্জ একাধিক ফাইলকে এক ফাইলে জোড়ে, আর স্প্লিট একটি ফাইল থেকে বেছে নেওয়া পাতা আলাদা করে। দুটোই পাতার ক্রম ঠিক রাখতে সাহায্য করে।',
        aEn: 'Merging joins several files into one, while splitting extracts chosen pages from a single file. Both help you control page order.',
      },
      {
        qBn: 'কমপ্রেস করলে কি মান নষ্ট হবে?',
        qEn: 'Will compression ruin the quality?',
        aBn: 'লক্ষ্য আকার যত ছোট, মান তত কমতে পারে — বিশেষ করে স্ক্যান করা ছবিতে। ফলাফল ডাউনলোড করে লেখা পড়া যায় কি না দেখে নিন।',
        aEn: 'The smaller the target, the more quality can drop, especially in scanned images. Download the result and check the text is still readable.',
      },
    ],
  },
  {
    slug: 'image-tools',
    categories: ['image'],
    titleBn: 'ছবির টুলস',
    titleEn: 'Image Tools',
    seoTitleBn: 'ছবির টুলস — কমপ্রেস, রিসাইজ, রূপান্তর | Eduvelto',
    seoTitleEn: 'Image Tools — Compress, Resize & Convert | Eduvelto',
    descriptionBn: 'ছবি নির্দিষ্ট KB-তে কমপ্রেস, রিসাইজ, ক্রপ, ব্যাকগ্রাউন্ড সরানো ও JPG/PNG/WebP/HEIC রূপান্তরের ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free image tools to compress to a target KB, resize, crop, remove backgrounds and convert JPG, PNG, WebP and HEIC. Eduvelto.',
    introBn: 'চাকরির আবেদনে ছবি ও স্বাক্ষরের নির্দিষ্ট মাপ ও KB সীমা থাকে, আবার ওয়েবসাইটে ছবি ভারী হলে পাতা ধীরে খোলে। এখানে আকার কমানো, মাপ বদলানো, ফরম্যাট রূপান্তর ও ব্যাকগ্রাউন্ড সরানোর টুল কাজ অনুযায়ী সাজানো আছে।',
    introEn: 'Job applications demand exact photo and signature sizes with KB limits, while heavy images slow web pages down. Here the tools for shrinking, resizing, converting formats and removing backgrounds are grouped by the job you need done.',
    tasks: [
      { slug: 'image-compressor', noteBn: 'ছবিকে নির্দিষ্ট KB লক্ষ্যে নামাতে।', noteEn: 'Bring an image down to a target size in KB.' },
      { slug: 'image-resizer', noteBn: 'প্রস্থ-উচ্চতা বা আবেদনের প্রিসেট মাপে বদলাতে।', noteEn: 'Change width and height, including application presets.' },
      { slug: 'background-remover', noteBn: 'ছবির ব্যাকগ্রাউন্ড সরিয়ে স্বচ্ছ PNG পেতে।', noteEn: 'Remove the background and get a transparent PNG.' },
      { slug: 'heic-to-jpg', noteBn: 'আইফোনের HEIC ছবি JPG-তে বদলাতে।', noteEn: 'Convert iPhone HEIC photos to JPG.' },
    ],
    tipsBn: [
      'আবেদনের ছবিতে মুখ স্পষ্ট রাখুন; অতিরিক্ত কমপ্রেসে মুখ ঝাপসা হলে আবেদন বাতিল হতে পারে।',
      'স্বচ্ছ ব্যাকগ্রাউন্ড দরকার হলে PNG রাখুন — JPG-তে স্বচ্ছতা থাকে না।',
      'মাপ বদলানোর সময় অনুপাত ঠিক রাখলে ছবি টানা বা চ্যাপ্টা দেখাবে না।',
    ],
    tipsEn: [
      'Keep the face clear in application photos; an over-compressed, blurry face can get an application rejected.',
      'Use PNG when you need transparency — JPG cannot store a transparent background.',
      'Keep the aspect ratio locked when resizing so the picture does not stretch or squash.',
    ],
    faq: [
      {
        qBn: 'JPG, PNG আর WebP — কোনটি কখন?',
        qEn: 'JPG, PNG or WebP — which one when?',
        aBn: 'ছবির জন্য JPG ছোট হয়, স্বচ্ছতা বা লোগোর জন্য PNG ভালো, আর ওয়েবসাইটে WebP সাধারণত সবচেয়ে হালকা। আবেদনে যে ফরম্যাট চাওয়া হয়েছে সেটাই দিন।',
        aEn: 'JPG is small for photos, PNG suits transparency and logos, and WebP is usually lightest for websites. For applications, always send the format asked for.',
      },
      {
        qBn: 'ছবি ছোট করলে কি আবার বড় করা যায়?',
        qEn: 'Can a shrunk image be made large again?',
        aBn: 'মাপ বাড়ানো যায়, কিন্তু হারানো বিস্তারিত ফিরে আসে না — ছবি ঝাপসা দেখাবে। তাই মূল ছবিটি আলাদা করে রাখুন।',
        aEn: 'You can enlarge the dimensions, but lost detail does not come back and the result looks blurry. Keep the original photo separately.',
      },
    ],
  },
  {
    slug: 'finance-calculators',
    categories: ['finance'],
    titleBn: 'অর্থ ও ঋণের ক্যালকুলেটর',
    titleEn: 'Finance & Loan Calculators',
    seoTitleBn: 'অর্থের ক্যালকুলেটর — EMI, সুদ, কর, যাকাত | Eduvelto',
    seoTitleEn: 'Finance Calculators — EMI, Interest, Tax | Eduvelto',
    descriptionBn: 'ঋণের কিস্তি (EMI), সুদ, সঞ্চয়, বেতন, আয়কর ও যাকাতের হিসাব — সূত্র ও উদাহরণসহ ফ্রি ক্যালকুলেটর। Eduvelto।',
    descriptionEn: 'Free calculators for loan EMI, interest, savings, salary, income tax and zakat — with formulas and worked examples. Eduvelto.',
    introBn: 'ঋণ নেওয়ার আগে কিস্তি, সঞ্চয়ের আগে সুদ আর বেতনের আগে করের হিসাব জানা থাকলে সিদ্ধান্ত সহজ হয়। এই ক্যালকুলেটরগুলো সূত্রসহ হিসাব দেখায়, যাতে ফলাফল নিজে যাচাই করা যায়। হার ও নিয়ম বদলাতে পারে — চূড়ান্ত সিদ্ধান্তের আগে ব্যাংক বা অফিসিয়াল সূত্রে মিলিয়ে নিন।',
    introEn: 'Knowing the instalment before a loan, the interest before saving and the tax before salary day makes decisions easier. These calculators show the formula with the result so you can check it yourself. Rates and rules change — confirm with your bank or an official source before a final decision.',
    tasks: [
      { slug: 'loan-emi-calculator', noteBn: 'ঋণের মাসিক কিস্তি ও মোট সুদ জানতে।', noteEn: 'Find the monthly instalment and total interest on a loan.' },
      { slug: 'compound-interest-calculator', noteBn: 'সঞ্চয়ে চক্রবৃদ্ধি সুদে টাকা কত বাড়বে দেখতে।', noteEn: 'See how savings grow with compound interest.' },
      { slug: 'income-tax-calculator', noteBn: 'বার্ষিক আয়ে করের আনুমানিক হিসাব পেতে।', noteEn: 'Estimate tax on annual income.' },
      { slug: 'zakat-calculator', noteBn: 'সম্পদ অনুযায়ী যাকাতের হিসাব করতে।', noteEn: 'Calculate zakat from your assets.' },
    ],
    tipsBn: [
      'কিস্তির হিসাবে সুদের হার, মেয়াদ ও প্রসেসিং ফি — তিনটিই মোট খরচ বদলে দেয়।',
      'করের স্ল্যাব ও ছাড় প্রতি অর্থবছরে বদলাতে পারে; হিসাবটি পরিকল্পনার জন্য, রিটার্নের বিকল্প নয়।',
      'সঞ্চয়ের হিসাবে মুদ্রাস্ফীতি ধরা হয় না, তাই প্রকৃত ক্রয়ক্ষমতা ফলাফলের চেয়ে কম হতে পারে।',
    ],
    tipsEn: [
      'For instalments, the rate, the term and processing fees all change the total cost.',
      'Tax slabs and exemptions can change each fiscal year; the estimate is for planning, not a substitute for filing.',
      'Savings projections ignore inflation, so real purchasing power may be lower than the figure shown.',
    ],
    faq: [
      {
        qBn: 'EMI হিসাব কি ব্যাংকের হিসাবের সঙ্গে হুবহু মিলবে?',
        qEn: 'Will the EMI match my bank exactly?',
        aBn: 'সূত্র একই হলেও ব্যাংক ফি, বীমা বা ভিন্ন কিস্তি-তারিখ যোগ করতে পারে। তাই ফলাফলকে কাছাকাছি হিসাব ধরে ব্যাংকের অফার লেটার মিলিয়ে দেখুন।',
        aEn: 'The formula is the same, but banks may add fees, insurance or different payment dates. Treat the result as a close estimate and compare it with the bank’s offer letter.',
      },
      {
        qBn: 'সরল সুদ আর চক্রবৃদ্ধি সুদের পার্থক্য কী?',
        qEn: 'What is the difference between simple and compound interest?',
        aBn: 'সরল সুদ শুধু মূল টাকার ওপর, চক্রবৃদ্ধি সুদ মূল ও জমা সুদ দুটোর ওপরই হয় — তাই দীর্ঘ মেয়াদে চক্রবৃদ্ধিতে টাকা দ্রুত বাড়ে।',
        aEn: 'Simple interest applies to the principal only; compound interest applies to principal plus earned interest, so money grows faster over long periods.',
      },
    ],
  },
  {
    slug: 'health-calculators',
    categories: ['health'],
    titleBn: 'স্বাস্থ্যের ক্যালকুলেটর',
    titleEn: 'Health Calculators',
    seoTitleBn: 'স্বাস্থ্য ক্যালকুলেটর — BMI, ক্যালরি, ঘুম | Eduvelto',
    seoTitleEn: 'Health Calculators — BMI, Calories, Sleep | Eduvelto',
    descriptionBn: 'BMI, ক্যালরি (TDEE), পানি, ঘুম ও গর্ভাবস্থার তারিখের হিসাব — সাধারণ ধারণার জন্য ফ্রি টুল, চিকিৎসা পরামর্শ নয়। Eduvelto।',
    descriptionEn: 'Free tools for BMI, calories (TDEE), water, sleep and pregnancy dates — general estimates only, not medical advice. Eduvelto.',
    introBn: 'ওজন, ক্যালরি, পানি ও ঘুমের সাধারণ হিসাব নিজের অবস্থা বুঝতে সাহায্য করে। তবে এই ফলাফলগুলো গড় সূত্রের অনুমান — বয়স, অসুখ বা ওষুধ অনুযায়ী প্রকৃত প্রয়োজন আলাদা হতে পারে। শরীর নিয়ে সিদ্ধান্তের আগে চিকিৎসকের পরামর্শ নিন।',
    introEn: 'Simple estimates for weight, calories, water and sleep help you understand where you stand. They come from average formulas, though — age, illness or medication can change your real needs. Talk to a doctor before making health decisions.',
    tasks: [
      { slug: 'bmi-calculator', noteBn: 'উচ্চতা ও ওজন থেকে BMI ও ওজনের শ্রেণি জানতে।', noteEn: 'Get BMI and its weight category from height and weight.' },
      { slug: 'calorie-tdee-calculator', noteBn: 'দৈনিক ক্যালরির প্রয়োজন অনুমান করতে।', noteEn: 'Estimate daily calorie needs.' },
      { slug: 'water-intake-calculator', noteBn: 'দিনে কতটা পানি দরকার তার ধারণা পেতে।', noteEn: 'Get a guide for daily water intake.' },
      { slug: 'pregnancy-due-date-calculator', noteBn: 'সম্ভাব্য প্রসবের তারিখ হিসাব করতে।', noteEn: 'Estimate the expected delivery date.' },
    ],
    tipsBn: [
      'BMI পেশিবহুল শরীরে বেশি দেখাতে পারে; একা BMI দিয়ে স্বাস্থ্য বিচার করবেন না।',
      'ক্যালরির হিসাব কার্যকলাপের মাত্রার ওপর নির্ভর করে — মাত্রা বেশি ধরলে ফলাফল বেড়ে যাবে।',
      'গর্ভাবস্থা, ডায়াবেটিস বা কিডনির সমস্যায় খাদ্য ও পানির সিদ্ধান্ত চিকিৎসকের সঙ্গে নিন।',
    ],
    tipsEn: [
      'BMI can read high on muscular bodies; never judge health by BMI alone.',
      'Calorie estimates depend on the activity level you pick — overstating activity inflates the result.',
      'With pregnancy, diabetes or kidney problems, decide food and water intake with your doctor.',
    ],
    faq: [
      {
        qBn: 'এই হিসাবগুলো কি চিকিৎসকের পরামর্শের বিকল্প?',
        qEn: 'Do these calculators replace a doctor?',
        aBn: 'না। এগুলো সাধারণ ধারণা দেওয়ার জন্য। উপসর্গ, রিপোর্ট বা ওষুধ নিয়ে প্রশ্ন থাকলে চিকিৎসকই সঠিক জায়গা।',
        aEn: 'No. They give general guidance only. For symptoms, test reports or medication questions, a doctor is the right place.',
      },
      {
        qBn: 'BMI স্বাভাবিকের বাইরে হলে কী করব?',
        qEn: 'What if my BMI is outside the normal range?',
        aBn: 'আতঙ্কিত না হয়ে খাদ্য, ঘুম ও হাঁটার অভ্যাস দেখুন এবং প্রয়োজনে চিকিৎসক বা পুষ্টিবিদের সঙ্গে পরিকল্পনা করুন। হঠাৎ কঠোর ডায়েট শুরু করবেন না।',
        aEn: 'Do not panic. Review food, sleep and walking habits, and plan with a doctor or nutritionist if needed. Avoid starting an extreme diet suddenly.',
      },
    ],
  },
  {
    slug: 'education-tools',
    categories: ['education'],
    titleBn: 'শিক্ষা ও শিক্ষার্থীর টুলস',
    titleEn: 'Education & Student Tools',
    seoTitleBn: 'শিক্ষার টুলস — GPA, CGPA, পড়ার হিসাব | Eduvelto',
    seoTitleEn: 'Education Tools — GPA, CGPA & Study | Eduvelto',
    descriptionBn: 'SSC/HSC GPA, বিশ্ববিদ্যালয়ের CGPA, উপস্থিতি, পরীক্ষার সময় ও পড়ার পরিকল্পনার ফ্রি টুল শিক্ষার্থীদের জন্য। Eduvelto।',
    descriptionEn: 'Free student tools for SSC/HSC GPA, university CGPA, attendance, exam timing and study planning. Eduvelto.',
    introBn: 'ফলাফলের হিসাব, পরীক্ষার প্রস্তুতি আর পড়ার রুটিন — শিক্ষার্থীর প্রতিদিনের কাজগুলো এখানে এক জায়গায়। GPA ও CGPA-র নিয়ম বোর্ড ও বিশ্ববিদ্যালয়ভেদে আলাদা, তাই নিজের প্রতিষ্ঠানের গ্রেডিং পদ্ধতি বেছে নিয়ে হিসাব করুন।',
    introEn: 'Result calculations, exam preparation and study routines — a student’s everyday tasks in one place. GPA and CGPA rules differ by board and university, so pick your own institution’s grading scale before calculating.',
    tasks: [
      { slug: 'ssc-hsc-gpa-calculator', noteBn: 'SSC ও HSC-র GPA হিসাব করতে।', noteEn: 'Calculate SSC and HSC GPA.' },
      { slug: 'nu-cgpa-calculator', noteBn: 'বিশ্ববিদ্যালয়ের সেমিস্টার CGPA বের করতে।', noteEn: 'Work out semester CGPA for university courses.' },
      { slug: 'attendance-calculator', noteBn: 'উপস্থিতির হার ও প্রয়োজনীয় ক্লাস জানতে।', noteEn: 'Check attendance percentage and classes still needed.' },
      { slug: 'pomodoro-timer', noteBn: 'মনোযোগ ধরে রেখে পড়ার সেশন চালাতে।', noteEn: 'Run focused study sessions with breaks.' },
    ],
    tipsBn: [
      'CGPA-তে ক্রেডিট আওয়ার ভুল বসালে ফলাফল ভুল হবে — কোর্সের ক্রেডিট মিলিয়ে নিন।',
      'চতুর্থ বিষয়ের নিয়ম বোর্ডভেদে আলাদা; GPA হিসাবের আগে নিয়মটি দেখুন।',
      'রুটিন বানানোর সময় ঘুম ও বিরতির জায়গা রাখুন, শুধু পড়ার ঘণ্টা নয়।',
    ],
    tipsEn: [
      'Wrong credit hours give a wrong CGPA — check each course’s credits first.',
      'Fourth-subject rules differ by board; read the rule before calculating GPA.',
      'Leave room for sleep and breaks in a study routine, not only study hours.',
    ],
    faq: [
      {
        qBn: 'GPA আর CGPA-র পার্থক্য কী?',
        qEn: 'What is the difference between GPA and CGPA?',
        aBn: 'GPA সাধারণত একটি পরীক্ষা বা সেমিস্টারের ফল, আর CGPA একাধিক সেমিস্টারের ক্রেডিট-ভিত্তিক গড়।',
        aEn: 'GPA is usually one exam or semester result, while CGPA is the credit-weighted average across semesters.',
      },
      {
        qBn: 'হিসাব প্রতিষ্ঠানের ফলাফলের সঙ্গে না মিললে?',
        qEn: 'What if the result differs from my institution’s?',
        aBn: 'গ্রেড পয়েন্ট ও ক্রেডিটের নিয়ম মিলিয়ে দেখুন। প্রতিষ্ঠানের প্রকাশিত ফলাফলই চূড়ান্ত — টুলটি পরিকল্পনার জন্য।',
        aEn: 'Check the grade-point and credit rules you used. Your institution’s published result is final — the tool is for planning.',
      },
    ],
  },
  {
    slug: 'job-tools',
    categories: ['job'],
    titleBn: 'চাকরি ও ক্যারিয়ারের টুলস',
    titleEn: 'Job & Career Tools',
    seoTitleBn: 'চাকরির টুলস — সিভি, বয়স, টাইপিং | Eduvelto',
    seoTitleEn: 'Job Tools — CV, Age Limit & Typing | Eduvelto',
    descriptionBn: 'সরকারি চাকরির বয়স, সিভি ও কভার লেটার, টাইপিং গতি এবং আবেদনের প্রস্তুতির ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for government job age limits, CV and cover letters, typing speed and application preparation. Eduvelto.',
    introBn: 'চাকরির আবেদনে বয়সের হিসাব, সিভি, টাইপিং গতি আর শেষ তারিখ — প্রতিটিতেই ভুলের সুযোগ থাকে। এই টুলগুলো আবেদনের আগে নিজেকে যাচাই করতে সাহায্য করে। বয়স ও যোগ্যতার চূড়ান্ত নিয়ম সবসময় সংশ্লিষ্ট বিজ্ঞপ্তিতে দেখে নিন।',
    introEn: 'Age limits, CVs, typing speed and deadlines — every part of a job application leaves room for a costly mistake. These tools help you check yourself before applying. Always confirm age and eligibility rules in the official circular.',
    tasks: [
      { slug: 'govt-job-age-calculator', noteBn: 'বিজ্ঞপ্তির তারিখ অনুযায়ী বয়স যোগ্য কি না দেখতে।', noteEn: 'Check age eligibility against a circular date.' },
      { slug: 'cv-builder', noteBn: 'সাজানো সিভি তৈরি করতে।', noteEn: 'Build a clean, structured CV.' },
      { slug: 'typing-speed-test', noteBn: 'বাংলা ও ইংরেজি টাইপিং গতি মাপতে।', noteEn: 'Measure Bangla and English typing speed.' },
      { slug: 'application-deadline-tracker', noteBn: 'আবেদনের শেষ তারিখগুলো গুছিয়ে রাখতে।', noteEn: 'Keep application deadlines organized.' },
    ],
    tipsBn: [
      'বয়সের হিসাব বিজ্ঞপ্তিতে উল্লেখিত নির্দিষ্ট তারিখ অনুযায়ী হয়, আবেদনের দিন অনুযায়ী নয়।',
      'সিভিতে এমন দক্ষতা লিখবেন না যা সাক্ষাৎকারে দেখাতে পারবেন না।',
      'টাইপিং পরীক্ষায় গতি ও নির্ভুলতা দুটোই গণনা হয় — শুধু দ্রুত লিখলেই হবে না।',
    ],
    tipsEn: [
      'Age is counted on the date named in the circular, not the day you apply.',
      'Never list a skill on your CV that you cannot demonstrate in an interview.',
      'Typing tests count speed and accuracy together — fast alone is not enough.',
    ],
    faq: [
      {
        qBn: 'বয়স একদিন বেশি হলে কি আবেদন করা যাবে?',
        qEn: 'Can I apply if I am one day over the age limit?',
        aBn: 'সাধারণত না — বিজ্ঞপ্তির তারিখে বয়স সীমার মধ্যে থাকতে হয়। বিশেষ ছাড় থাকলে বিজ্ঞপ্তিতেই লেখা থাকে।',
        aEn: 'Usually no — age must be within the limit on the circular’s date. Any special relaxation is stated in the circular itself.',
      },
      {
        qBn: 'সিভি কত পাতার হওয়া উচিত?',
        qEn: 'How long should a CV be?',
        aBn: 'নতুনদের জন্য এক থেকে দুই পাতাই যথেষ্ট। প্রাসঙ্গিক অভিজ্ঞতা ও দক্ষতা আগে রাখুন, অপ্রয়োজনীয় তথ্য বাদ দিন।',
        aEn: 'One to two pages is enough for most applicants. Put relevant experience and skills first and drop filler.',
      },
    ],
  },
  {
    slug: 'teacher-tools',
    categories: ['teacher'],
    titleBn: 'শিক্ষক ও প্রতিষ্ঠানের টুলস',
    titleEn: 'Teacher & Institution Tools',
    seoTitleBn: 'শিক্ষকের টুলস — সিট প্ল্যান, ফলাফল, সার্টিফিকেট | Eduvelto',
    seoTitleEn: 'Teacher Tools — Seat Plans & Results | Eduvelto',
    descriptionBn: 'পরীক্ষার সিট প্ল্যান, মেধা তালিকা, ফলাফল বিশ্লেষণ, সার্টিফিকেট ও ক্লাসের কাজের ফ্রি টুল শিক্ষকদের জন্য। Eduvelto।',
    descriptionEn: 'Free tools for exam seat plans, merit lists, result analysis, certificates and classroom work for teachers. Eduvelto.',
    introBn: 'সিট প্ল্যান, ফলাফলের শিট আর সার্টিফিকেট — পরীক্ষার মৌসুমে শিক্ষকের টেবিলে এই কাজগুলোই জমে। এখানকার টুলগুলো সেই পুনরাবৃত্ত কাজ দ্রুত ও গোছানোভাবে করতে সাহায্য করে, যাতে যাচাইয়ের সময় বাঁচে।',
    introEn: 'Seat plans, result sheets and certificates pile up on a teacher’s desk every exam season. These tools speed up that repetitive work in an organized way, leaving more time for checking.',
    tasks: [
      { slug: 'exam-seat-plan-generator', noteBn: 'পরীক্ষার আসন বিন্যাস সাজাতে।', noteEn: 'Arrange exam seating plans.' },
      { slug: 'merit-rank-result-sheet', noteBn: 'নম্বর অনুযায়ী মেধা তালিকা বানাতে।', noteEn: 'Build merit lists from marks.' },
      { slug: 'certificate-maker', noteBn: 'শিক্ষার্থীদের সার্টিফিকেট তৈরি করতে।', noteEn: 'Create student certificates.' },
      { slug: 'random-student-group-maker', noteBn: 'ক্লাসের কাজের জন্য দল ভাগ করতে।', noteEn: 'Split the class into groups for activities.' },
    ],
    tipsBn: [
      'ফলাফল প্রকাশের আগে কয়েকটি শিক্ষার্থীর হিসাব হাতে মিলিয়ে দেখুন।',
      'সিট প্ল্যানে একই শ্রেণির শিক্ষার্থী পাশাপাশি না বসানোই ভালো।',
      'সার্টিফিকেটে নামের বানান রেজিস্টারের সঙ্গে মিলিয়ে নিন।',
    ],
    tipsEn: [
      'Hand-check a few students’ calculations before publishing results.',
      'Avoid seating students of the same class side by side in a seat plan.',
      'Match certificate name spellings against the register.',
    ],
    faq: [
      {
        qBn: 'মেধা তালিকায় সমান নম্বর হলে কী হয়?',
        qEn: 'What happens when marks are tied in a merit list?',
        aBn: 'প্রতিষ্ঠানের নিয়ম অনুযায়ী যৌথ অবস্থান বা বিষয়ভিত্তিক নম্বর দিয়ে ক্রম ঠিক হয়। টুলের ফলাফল প্রকাশের আগে নিয়মটি মিলিয়ে নিন।',
        aEn: 'Institutions either share the position or break ties by subject marks. Check your institution’s rule before publishing.',
      },
      {
        qBn: 'এই টুলগুলো কি প্রতিষ্ঠানের সফটওয়্যারের বিকল্প?',
        qEn: 'Do these replace institutional software?',
        aBn: 'না, এগুলো দ্রুত হিসাব ও খসড়ার জন্য। অফিসিয়াল রেকর্ড প্রতিষ্ঠানের নির্ধারিত ব্যবস্থাতেই রাখুন।',
        aEn: 'No, they are for quick calculations and drafts. Keep official records in your institution’s own system.',
      },
    ],
  },
  {
    slug: 'text-tools',
    categories: ['text'],
    titleBn: 'লেখা ও ভাষার টুলস',
    titleEn: 'Text & Language Tools',
    seoTitleBn: 'লেখার টুলস — শব্দ গণনা, বিজয়-ইউনিকোড | Eduvelto',
    seoTitleEn: 'Text Tools — Word Counter & Bijoy | Eduvelto',
    descriptionBn: 'শব্দ গণনা, বিজয়-ইউনিকোড রূপান্তর, কেস বদল, লেখা তুলনা ও সংখ্যা থেকে কথায় লেখার ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for word counting, Bijoy–Unicode conversion, case changes, text comparison and number-to-words. Eduvelto.',
    introBn: 'বাংলা লেখায় বিজয় থেকে ইউনিকোড, শব্দের সীমা মেনে লেখা, আর একই লেখার দুটি সংস্করণের পার্থক্য — এই কাজগুলো প্রতিদিনের। এখানে লেখা গণনা, রূপান্তর ও পরিষ্কার করার টুল এক জায়গায় পাবেন।',
    introEn: 'Converting Bangla from Bijoy to Unicode, writing to a word limit, and spotting differences between two versions of a text are everyday jobs. Here the counting, converting and cleaning tools sit in one place.',
    tasks: [
      { slug: 'word-counter', noteBn: 'শব্দ, অক্ষর ও বাক্যের সংখ্যা জানতে।', noteEn: 'Count words, characters and sentences.' },
      { slug: 'bijoy-to-unicode-converter', noteBn: 'বিজয় লেখা ইউনিকোড বাংলায় বদলাতে।', noteEn: 'Convert Bijoy text to Unicode Bangla.' },
      { slug: 'unicode-to-bijoy-converter', noteBn: 'ইউনিকোড বাংলা বিজয় ফন্টের জন্য বদলাতে।', noteEn: 'Convert Unicode Bangla for Bijoy fonts.' },
      { slug: 'text-diff-checker', noteBn: 'দুটি লেখার পার্থক্য খুঁজতে।', noteEn: 'Find differences between two texts.' },
    ],
    tipsBn: [
      'রূপান্তরের পর যুক্তাক্ষর ও কার-চিহ্ন ঠিক আছে কি না একবার পড়ে দেখুন।',
      'শব্দসীমা থাকলে শিরোনাম ও পাদটীকা গণনায় আছে কি না নিশ্চিত হোন।',
      'গুরুত্বপূর্ণ লেখা বদলানোর আগে মূল কপি রেখে দিন।',
    ],
    tipsEn: [
      'After converting, read through once to check conjuncts and vowel signs.',
      'When a word limit applies, confirm whether headings and footnotes count.',
      'Keep the original copy before transforming important text.',
    ],
    faq: [
      {
        qBn: 'বিজয় আর ইউনিকোডের পার্থক্য কী?',
        qEn: 'What is the difference between Bijoy and Unicode?',
        aBn: 'বিজয় পুরনো ফন্ট-ভিত্তিক পদ্ধতি, ইউনিকোড আন্তর্জাতিক মান — ওয়েব, মোবাইল ও সার্চে ইউনিকোডই ঠিকভাবে কাজ করে।',
        aEn: 'Bijoy is an older font-based encoding; Unicode is the international standard that works properly on web, mobile and search.',
      },
      {
        qBn: 'শব্দ গণনায় বাংলা শব্দ কীভাবে ধরা হয়?',
        qEn: 'How are Bangla words counted?',
        aBn: 'ফাঁকা জায়গা দিয়ে আলাদা করা অংশকে শব্দ ধরা হয়। যতিচিহ্ন শব্দের সঙ্গে থাকলেও আলাদা শব্দ হয় না।',
        aEn: 'Parts separated by spaces count as words. Punctuation attached to a word does not create a new word.',
      },
    ],
  },
  {
    slug: 'developer-tools',
    categories: ['developer'],
    titleBn: 'ডেভেলপার ও ওয়েব টুলস',
    titleEn: 'Developer & Web Tools',
    seoTitleBn: 'ডেভেলপার টুলস — JSON, Regex, Base64 | Eduvelto',
    seoTitleEn: 'Developer Tools — JSON, Regex & Base64 | Eduvelto',
    descriptionBn: 'JSON ফরম্যাট, Regex পরীক্ষা, Base64, URL এনকোড, কালার ও মেটা ট্যাগের ফ্রি টুল ডেভেলপারদের জন্য। Eduvelto।',
    descriptionEn: 'Free developer tools for JSON formatting, regex testing, Base64, URL encoding, colours and meta tags. Eduvelto.',
    introBn: 'ডিবাগিংয়ের সময় ছোট ছোট রূপান্তর ও যাচাই বারবার লাগে — JSON সাজানো, Regex মেলানো, এনকোড করা লেখা পড়া। এই টুলগুলো সেই কাজগুলো দ্রুত করে, যাতে মূল সমস্যায় মনোযোগ থাকে।',
    introEn: 'Debugging means constant small conversions and checks — formatting JSON, testing a regex, reading encoded text. These tools handle those quickly so your attention stays on the real problem.',
    tasks: [
      { slug: 'json-formatter', noteBn: 'JSON পড়ার মতো করে সাজাতে ও ভুল ধরতে।', noteEn: 'Format JSON readably and spot errors.' },
      { slug: 'regex-tester', noteBn: 'Regex প্যাটার্ন মিলছে কি না পরীক্ষা করতে।', noteEn: 'Test whether a regex pattern matches.' },
      { slug: 'base64-encoder-decoder', noteBn: 'Base64 এনকোড ও ডিকোড করতে।', noteEn: 'Encode and decode Base64.' },
      { slug: 'meta-tag-generator', noteBn: 'পাতার মেটা ট্যাগ তৈরি করতে।', noteEn: 'Generate meta tags for a page.' },
    ],
    tipsBn: [
      'Base64 এনকোডিং, এনক্রিপশন নয় — গোপন তথ্য এতে লুকানো যায় না।',
      'Regex প্রোডাকশনে দেওয়ার আগে খালি ও বড় ইনপুট দিয়ে পরীক্ষা করুন।',
      'টোকেন বা পাসওয়ার্ড কোনো অনলাইন টুলে বসানোর আগে দুবার ভাবুন।',
    ],
    tipsEn: [
      'Base64 is encoding, not encryption — it does not hide secret data.',
      'Test a regex with empty and large inputs before using it in production.',
      'Think twice before pasting tokens or passwords into any online tool.',
    ],
    faq: [
      {
        qBn: 'JSON ফরম্যাট করলে কি ডেটা বদলে যায়?',
        qEn: 'Does formatting JSON change the data?',
        aBn: 'না, শুধু ফাঁকা জায়গা ও লাইন সাজানো হয়। মান ও ক্রম একই থাকে; ভুল থাকলে তা দেখিয়ে দেওয়া হয়।',
        aEn: 'No, only spacing and line breaks change. Values and order stay the same, and errors are pointed out.',
      },
      {
        qBn: 'URL এনকোড কেন দরকার?',
        qEn: 'Why encode a URL?',
        aBn: 'ফাঁকা জায়গা ও বিশেষ চিহ্ন URL-এ সরাসরি চলতে পারে না; এনকোড করলে লিংক ভাঙে না।',
        aEn: 'Spaces and special characters cannot travel raw in a URL; encoding keeps the link intact.',
      },
    ],
  },
  {
    slug: 'data-conversion-tools',
    categories: ['data'],
    titleBn: 'ডেটা রূপান্তরের টুলস',
    titleEn: 'Data Conversion Tools',
    seoTitleBn: 'ডেটা টুলস — CSV, JSON, Excel রূপান্তর | Eduvelto',
    seoTitleEn: 'Data Tools — CSV, JSON & Excel | Eduvelto',
    descriptionBn: 'CSV, JSON, YAML, XML ও Excel-এর মধ্যে রূপান্তর, ডুপ্লিকেট সরানো ও কলাম বাছাইয়ের ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools to convert between CSV, JSON, YAML, XML and Excel, remove duplicates and pick columns. Eduvelto.',
    introBn: 'এক সিস্টেমের ডেটা অন্য সিস্টেমে নিতে ফরম্যাট বদলাতেই হয় — স্প্রেডশিট থেকে JSON, JSON থেকে টেবিল। এখানে রূপান্তরের পাশাপাশি ডুপ্লিকেট সরানো ও দরকারি কলাম বেছে নেওয়ার টুল আছে।',
    introEn: 'Moving data between systems means changing formats — spreadsheet to JSON, JSON to a table. Alongside conversion, these tools remove duplicates and pick the columns you need.',
    tasks: [
      { slug: 'excel-to-json', noteBn: 'Excel শিট JSON ডেটায় বদলাতে।', noteEn: 'Turn an Excel sheet into JSON data.' },
      { slug: 'csv-viewer', noteBn: 'CSV ফাইল টেবিল আকারে দেখতে।', noteEn: 'View a CSV file as a table.' },
      { slug: 'csv-remove-duplicates', noteBn: 'একই সারি বারবার থাকলে সরাতে।', noteEn: 'Remove repeated rows.' },
      { slug: 'json-to-yaml', noteBn: 'JSON কনফিগ YAML-এ বদলাতে।', noteEn: 'Convert JSON config to YAML.' },
    ],
    tipsBn: [
      'রূপান্তরের আগে শিরোনামের সারি ঠিক আছে কি না দেখুন — ভুল শিরোনামে পুরো ডেটা এলোমেলো হয়।',
      'বাংলা লেখা থাকলে UTF-8 এনকোডিং রাখুন, নইলে অক্ষর ভেঙে যাবে।',
      'বড় ফাইলে প্রথমে ছোট অংশ দিয়ে পরীক্ষা করে নিন।',
    ],
    tipsEn: [
      'Check the header row before converting — wrong headers scramble the whole dataset.',
      'Keep UTF-8 encoding when Bangla text is present, or characters will break.',
      'With a large file, test on a small slice first.',
    ],
    faq: [
      {
        qBn: 'CSV আর Excel ফাইলের পার্থক্য কী?',
        qEn: 'What is the difference between CSV and Excel files?',
        aBn: 'CSV শুধু লেখা-ভিত্তিক টেবিল, Excel-এ ফরম্যাটিং, সূত্র ও একাধিক শিট থাকে। ডেটা আদান-প্রদানে CSV সহজ।',
        aEn: 'CSV is a plain-text table; Excel adds formatting, formulas and multiple sheets. CSV is simpler for exchanging data.',
      },
      {
        qBn: 'রূপান্তরে তারিখ বা সংখ্যা বদলে গেলে?',
        qEn: 'What if dates or numbers change during conversion?',
        aBn: 'স্প্রেডশিট অনেক সময় নিজে থেকে ফরম্যাট বদলে দেয়। মূল ফাইলে কলামকে লেখা (text) হিসেবে রাখলে মান অপরিবর্তিত থাকে।',
        aEn: 'Spreadsheets often reformat values on their own. Keeping the column as text in the source preserves the original values.',
      },
    ],
  },
  {
    slug: 'design-tools',
    categories: ['design'],
    titleBn: 'ডিজাইনের টুলস',
    titleEn: 'Design Tools',
    seoTitleBn: 'ডিজাইন টুলস — রঙ, ছায়া, প্লেসহোল্ডার | Eduvelto',
    seoTitleEn: 'Design Tools — Colour, Shadow & CSS | Eduvelto',
    descriptionBn: 'রঙের শেড, বক্স শ্যাডো, বর্ডার রেডিয়াস, প্লেসহোল্ডার ছবি ও CSS মান তৈরির ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for colour shades, box shadows, border radius, placeholder images and CSS values. Eduvelto.',
    introBn: 'ডিজাইনের ছোট সিদ্ধান্তগুলো — রঙের শেড, ছায়ার গভীরতা, কোণার বাঁক — চোখে দেখে ঠিক করা সহজ। এই টুলগুলো মান বদলে সঙ্গে সঙ্গে ফলাফল ও ব্যবহারযোগ্য CSS দেখায়।',
    introEn: 'Small design decisions — a colour shade, shadow depth, corner curve — are easier made by eye. These tools show the result and usable CSS as you adjust the values.',
    tasks: [
      { slug: 'color-shades-generator', noteBn: 'একটি রঙের হালকা-গাঢ় শেড বানাতে।', noteEn: 'Generate light and dark shades of a colour.' },
      { slug: 'box-shadow-generator', noteBn: 'কার্ড বা বাটনের ছায়া সাজাতে।', noteEn: 'Tune shadows for cards and buttons.' },
      { slug: 'placeholder-image-generator', noteBn: 'লেআউট পরীক্ষায় অস্থায়ী ছবি বানাতে।', noteEn: 'Make placeholder images for layout testing.' },
      { slug: 'color-blindness-simulator', noteBn: 'রঙ-অন্ধ ব্যবহারকারীর চোখে ডিজাইন দেখতে।', noteEn: 'Preview a design as colour-blind users see it.' },
    ],
    tipsBn: [
      'শুধু রঙ দিয়ে অর্থ বোঝাবেন না — লেখা বা আইকনও রাখুন, যাতে সবাই বুঝতে পারে।',
      'হালকা লেখা হালকা পটভূমিতে পড়া যায় না; কনট্রাস্ট যাচাই করুন।',
      'প্লেসহোল্ডার ছবি প্রকাশের আগে আসল ছবি দিয়ে বদলে নিন।',
    ],
    tipsEn: [
      'Never rely on colour alone to carry meaning — add text or an icon too.',
      'Light text on a light background is unreadable; check contrast.',
      'Replace placeholder images with real ones before publishing.',
    ],
    faq: [
      {
        qBn: 'কনট্রাস্ট কেন গুরুত্বপূর্ণ?',
        qEn: 'Why does contrast matter?',
        aBn: 'কম কনট্রাস্টে লেখা পড়তে কষ্ট হয়, বিশেষ করে রোদে মোবাইলে ও বয়স্ক ব্যবহারকারীর জন্য। যথেষ্ট কনট্রাস্ট সবার জন্য সহজ।',
        aEn: 'Low contrast makes text hard to read, especially on a phone in sunlight and for older users. Enough contrast helps everyone.',
      },
      {
        qBn: 'CSS মান কপি করে কোথায় বসাব?',
        qEn: 'Where do I paste the copied CSS?',
        aBn: 'আপনার স্টাইলশিটে সংশ্লিষ্ট উপাদানের নিয়মের ভেতরে বসান। মানগুলো সাধারণ CSS, কোনো লাইব্রেরি লাগে না।',
        aEn: 'Paste it inside the rule for that element in your stylesheet. The values are plain CSS — no library needed.',
      },
    ],
  },
  {
    slug: 'business-tools',
    categories: ['business'],
    titleBn: 'ব্যবসার কাগজপত্রের টুলস',
    titleEn: 'Business Document Tools',
    seoTitleBn: 'ব্যবসার টুলস — কোটেশন, চালান, অর্ডার | Eduvelto',
    seoTitleEn: 'Business Tools — Quotes & Invoices | Eduvelto',
    descriptionBn: 'কোটেশন, ক্রয়াদেশ, প্যাকিং স্লিপ, ক্রেডিট নোট ও টাইমশিট চালান তৈরির ফ্রি টুল ছোট ব্যবসার জন্য। Eduvelto।',
    descriptionEn: 'Free tools for quotations, purchase orders, packing slips, credit notes and timesheet invoices for small businesses. Eduvelto.',
    introBn: 'ছোট ব্যবসায় কোটেশন, অর্ডার আর চালানের কাগজপত্র গোছানো থাকলে ক্রেতার আস্থা বাড়ে ও হিসাব মেলানো সহজ হয়। এখানে সেই নথিগুলো দ্রুত তৈরির টুল আছে। কর ও হিসাবের নিয়মের জন্য নিজের হিসাবরক্ষকের সঙ্গে মিলিয়ে নিন। কাজের ধারাটা সাধারণত এমন: আগে কোটেশনে দাম ও শর্ত ঠিক হয়, ক্রেতা রাজি হলে অর্ডার নিশ্চিত হয়, পণ্য পাঠানোর সময় প্যাকিং তালিকা যায়, আর শেষে চালান বা প্রয়োজনে ক্রেডিট নোট দিয়ে হিসাব বন্ধ হয়। প্রতিটি ধাপে একই পণ্যের নাম, পরিমাণ ও একক ব্যবহার করলে পরে কোনো অমিল খুঁজে বের করা সহজ থাকে।',
    introEn: 'Tidy quotations, orders and delivery papers build buyer trust and make accounts easier to reconcile. These tools create those documents quickly. Confirm tax and accounting rules with your own accountant. The usual flow runs like this: a quotation fixes the price and terms first, the order is confirmed once the buyer agrees, a packing list travels with the goods, and an invoice — or a credit note when needed — closes the account. Using the same item names, quantities and units at every step makes any later mismatch easy to trace.',
    tasks: [
      { slug: 'quote-generator', noteBn: 'ক্রেতাকে দামের কোটেশন পাঠাতে।', noteEn: 'Send a price quotation to a buyer.' },
      { slug: 'purchase-order-generator', noteBn: 'সরবরাহকারীকে ক্রয়াদেশ দিতে।', noteEn: 'Issue a purchase order to a supplier.' },
      { slug: 'packing-slip-generator', noteBn: 'পণ্যের সঙ্গে প্যাকিং তালিকা পাঠাতে।', noteEn: 'Include a packing list with goods.' },
      { slug: 'credit-note-generator', noteBn: 'ফেরত বা ছাড়ের ক্রেডিট নোট বানাতে।', noteEn: 'Create a credit note for returns or discounts.' },
    ],
    tipsBn: [
      'প্রতিটি নথিতে তারিখ, নম্বর ও দুই পক্ষের নাম-ঠিকানা স্পষ্ট রাখুন।',
      'মোট টাকার পাশাপাশি কথায় লেখা অঙ্ক মিলিয়ে দেখুন।',
      'পাঠানো নথির কপি নিজের কাছে সংরক্ষণ করুন।',
      'পরিশোধের সময়সীমা ও বিলম্বে কী হবে, তা আগেই লিখে রাখুন — পরে মুখের কথায় বিবাদ বাড়ে।',
      'ছাড় বা ভ্যাট থাকলে তা আলাদা লাইনে দেখান, মোটের ভেতরে লুকিয়ে রাখবেন না।',
    ],
    tipsEn: [
      'Keep the date, document number and both parties’ names and addresses clear on every document.',
      'Check the amount in words against the numeric total.',
      'Keep a copy of every document you send.',
      'Write the payment deadline and what happens if it slips down in advance — verbal promises breed disputes later.',
      'Show any discount or VAT on its own line instead of hiding it inside the total.',
    ],
    faq: [
      {
        qBn: 'কোটেশন আর চালানের পার্থক্য কী?',
        qEn: 'What is the difference between a quotation and an invoice?',
        aBn: 'কোটেশন কাজ শুরুর আগে দামের প্রস্তাব, চালান কাজ বা পণ্য দেওয়ার পর পাওনা টাকার দাবি।',
        aEn: 'A quotation proposes a price before work starts; an invoice claims payment after goods or work are delivered.',
      },
      {
        qBn: 'ক্রেডিট নোট কখন লাগে?',
        qEn: 'When is a credit note needed?',
        aBn: 'পণ্য ফেরত, ভুল চালান বা পরে ছাড় দিলে আগের চালানের বিপরীতে ক্রেডিট নোট দেওয়া হয়।',
        aEn: 'When goods are returned, an invoice was wrong, or a discount is given later, a credit note offsets the earlier invoice.',
      },
      {
        qBn: 'কোটেশনের মেয়াদ কেন লিখতে হয়?',
        qEn: 'Why put an expiry date on a quotation?',
        aBn: 'কাঁচামাল বা ডলারের দাম বদলালে পুরোনো দামে কাজ করা লোকসান হতে পারে। মেয়াদ লিখে রাখলে কোন তারিখ পর্যন্ত দামটি প্রযোজ্য তা দুই পক্ষের কাছেই পরিষ্কার থাকে, আর মেয়াদ শেষে নতুন করে দাম জানানো যায়।',
        aEn: 'If material or currency prices move, honouring an old price can mean a loss. An expiry date makes clear to both sides how long the price holds, and lets you quote afresh once it passes.',
      },
    ],
  },
  {
    slug: 'privacy-security-tools',
    categories: ['privacy'],
    titleBn: 'গোপনীয়তা ও নিরাপত্তার টুলস',
    titleEn: 'Privacy & Security Tools',
    seoTitleBn: 'নিরাপত্তার টুলস — পাসফ্রেজ, এনক্রিপশন | Eduvelto',
    seoTitleEn: 'Security Tools — Passphrase & Encryption | Eduvelto',
    descriptionBn: 'শক্তিশালী পাসফ্রেজ, লেখা এনক্রিপ্ট-ডিক্রিপ্ট, সংবেদনশীল তথ্য ঢাকা ও TOTP কোডের ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for strong passphrases, encrypting and decrypting text, redacting sensitive details and TOTP codes. Eduvelto.',
    introBn: 'শক্তিশালী পাসওয়ার্ড, সংবেদনশীল লেখা ঢাকা আর দুই-ধাপ যাচাই — নিজের তথ্য রক্ষার মূল অভ্যাসগুলো এখানে। কোনো টুলই সতর্কতার বিকল্প নয়: পাসওয়ার্ড কারও সঙ্গে ভাগ করবেন না, আর একই পাসওয়ার্ড সব জায়গায় ব্যবহার করবেন না। সবচেয়ে ঝুঁকির জায়গা সাধারণত ইমেইল অ্যাকাউন্ট, কারণ অন্য সব সেবার পাসওয়ার্ড বদলানোর লিংক সেখানেই যায়; তাই ইমেইলের পাসওয়ার্ড সবচেয়ে শক্তিশালী রাখুন এবং সেখানে দুই-ধাপ যাচাই আগে চালু করুন। তারপর ব্যাংক ও মোবাইল ব্যাংকিং, তারপর বাকি অ্যাকাউন্টগুলো একে একে গুছিয়ে নিন।',
    introEn: 'Strong passwords, hiding sensitive text and two-step verification are the core habits that protect your information. No tool replaces caution: never share passwords, and never reuse the same one everywhere. The riskiest account is usually email, because password-reset links for every other service land there; give email your strongest password and switch on two-step verification there first. Then do banking and mobile banking, and tidy the remaining accounts one by one.',
    tasks: [
      { slug: 'passphrase-generator', noteBn: 'মনে রাখা সহজ, শক্তিশালী পাসফ্রেজ বানাতে।', noteEn: 'Create a strong passphrase that is easy to remember.' },
      { slug: 'encrypt-text', noteBn: 'পাসওয়ার্ড দিয়ে লেখা গোপন করতে।', noteEn: 'Protect text with a password.' },
      { slug: 'text-redactor', noteBn: 'শেয়ারের আগে সংবেদনশীল অংশ ঢাকতে।', noteEn: 'Hide sensitive parts before sharing.' },
      { slug: 'totp-generator', noteBn: 'দুই-ধাপ যাচাইয়ের কোড তৈরি করতে।', noteEn: 'Generate two-step verification codes.' },
    ],
    tipsBn: [
      'এনক্রিপ্ট করা লেখার পাসওয়ার্ড হারালে তা ফেরত পাওয়া যায় না — নিরাপদ জায়গায় রাখুন।',
      'ঢাকা অংশ যেন মূল লেখা থেকে সত্যিই সরানো হয়, শুধু রঙে ঢাকা না থাকে।',
      'যাচাইয়ের কোড কেউ ফোনে চাইলে দেবেন না — ব্যাংক বা প্রতিষ্ঠান কখনো চায় না।',
      'জন্মতারিখ, ফোন নম্বর বা প্রিয় দলের নাম পাসওয়ার্ডে রাখবেন না — এগুলো অনুমান করা সহজ।',
      'কোনো সেবায় তথ্য ফাঁসের খবর পেলে সেই পাসওয়ার্ড ব্যবহার করা সব অ্যাকাউন্টের পাসওয়ার্ড বদলে ফেলুন।',
    ],
    tipsEn: [
      'Lose the password to encrypted text and it cannot be recovered — store it safely.',
      'Make sure redacted parts are truly removed, not merely covered with colour.',
      'Never read a verification code to a caller — banks and institutions never ask for it.',
      'Keep birth dates, phone numbers and favourite team names out of passwords — they are easy to guess.',
      'If a service reports a data leak, change the password everywhere you reused that same one.',
    ],
    faq: [
      {
        qBn: 'পাসফ্রেজ কেন সাধারণ পাসওয়ার্ডের চেয়ে ভালো?',
        qEn: 'Why is a passphrase better than a short password?',
        aBn: 'লম্বা হওয়ায় অনুমান করা কঠিন, অথচ শব্দের সারি মনে রাখা সহজ। দৈর্ঘ্যই এখানে মূল শক্তি।',
        aEn: 'Length makes it hard to guess, while a string of words stays easy to remember. Length is the main strength.',
      },
      {
        qBn: 'দুই-ধাপ যাচাই চালু করলে কী লাভ?',
        qEn: 'What does two-step verification add?',
        aBn: 'পাসওয়ার্ড ফাঁস হলেও কোড ছাড়া ঢোকা যায় না। গুরুত্বপূর্ণ অ্যাকাউন্টে এটি চালু রাখুন।',
        aEn: 'Even if a password leaks, nobody gets in without the code. Keep it on for important accounts.',
      },
      {
        qBn: 'স্ক্রিনশট শেয়ারের আগে কী ঢাকব?',
        qEn: 'What should I hide before sharing a screenshot?',
        aBn: 'অ্যাকাউন্ট নম্বর, ফোন নম্বর, ঠিকানা, লেনদেনের নম্বর ও যেকোনো কোড ঢেকে দিন। ছবির কোণে থাকা নোটিফিকেশনেও ব্যক্তিগত তথ্য থাকতে পারে, তাই পুরো ছবিটা একবার ভালো করে দেখে তারপর পাঠান।',
        aEn: 'Hide account numbers, phone numbers, addresses, transaction IDs and any codes. Notifications at the edge of the image can also carry private details, so look over the whole picture once before sending it.',
      },
    ],
  },
  {
    slug: 'social-media-tools',
    categories: ['social'],
    titleBn: 'সোশ্যাল মিডিয়ার টুলস',
    titleEn: 'Social Media Tools',
    seoTitleBn: 'সোশ্যাল টুলস — ক্যাপশন, থ্রেড, UTM | Eduvelto',
    seoTitleEn: 'Social Tools — Captions, Threads & UTM | Eduvelto',
    descriptionBn: 'ইনস্টাগ্রাম লাইন ব্রেক, থ্রেড ভাগ করা, লিংক পরিষ্কার, UTM তৈরি ও OG ছবির ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for Instagram line breaks, splitting threads, cleaning links, building UTM tags and OG images. Eduvelto.',
    introBn: 'পোস্টের লাইন ভাঙা, লম্বা লেখা থ্রেডে ভাগ করা আর শেয়ারের লিংক গোছানো — সোশ্যাল মিডিয়ার ছোট কিন্তু বিরক্তিকর কাজগুলো এখানে সহজ করা হয়েছে। ভালো পোস্টের গঠন সাধারণত সহজ: প্রথম লাইনে মূল কথা, তারপর ছোট ছোট অনুচ্ছেদে বিস্তারিত, শেষে পাঠকের জন্য একটি স্পষ্ট প্রশ্ন বা পরবর্তী পদক্ষেপ। লিংক শেয়ার করলে তার সঙ্গে কোন ছবি ও শিরোনাম দেখাবে, সেটাও আগে থেকে ঠিক করে রাখা যায়, যাতে পোস্টটি অর্ধেক কাটা বা ভুল ছবিসহ না যায়।',
    introEn: 'Line breaks that survive posting, long text split into threads and tidy share links — the small, annoying social media jobs are made simple here. A good post usually has a simple shape: the main point in the first line, the detail in short paragraphs, and one clear question or next step for the reader at the end. When you share a link, the image and title shown with it can also be set in advance, so the post does not go out half-cut or with the wrong picture.',
    tasks: [
      { slug: 'instagram-line-breaks', noteBn: 'ক্যাপশনের লাইন ব্রেক ঠিক রাখতে।', noteEn: 'Keep line breaks in captions.' },
      { slug: 'thread-splitter', noteBn: 'লম্বা লেখা ধারাবাহিক পোস্টে ভাগ করতে।', noteEn: 'Split long text into a thread of posts.' },
      { slug: 'url-cleaner', noteBn: 'লিংক থেকে অপ্রয়োজনীয় ট্র্যাকিং অংশ সরাতে।', noteEn: 'Strip tracking clutter from links.' },
      { slug: 'utm-builder', noteBn: 'প্রচারের লিংকে UTM ট্যাগ যোগ করতে।', noteEn: 'Add UTM tags to campaign links.' },
    ],
    tipsBn: [
      'পোস্টের আগে প্রিভিউতে লাইন ও হ্যাশট্যাগ ঠিক দেখাচ্ছে কি না দেখুন।',
      'UTM নামে ছোট হাতের অক্ষর ও হাইফেন ব্যবহার করলে রিপোর্ট পরিষ্কার থাকে।',
      'অন্যের ছবি বা লেখা অনুমতি ছাড়া নিজের বলে চালাবেন না।',
      'একই লেখা সব প্ল্যাটফর্মে হুবহু না দিয়ে প্রতিটির ধরন অনুযায়ী ছোট করে সাজান।',
      'থ্রেডের প্রতিটি পোস্ট যেন আলাদাভাবেও বোঝা যায় — মাঝখান থেকে পড়া শুরু করেন অনেকেই।',
    ],
    tipsEn: [
      'Check the preview for line breaks and hashtags before posting.',
      'Lowercase UTM names with hyphens keep reports clean.',
      'Never pass off someone else’s photo or writing as your own.',
      'Instead of pasting the same text everywhere, trim it to fit each platform’s style.',
      'Make every post in a thread understandable on its own — many readers start in the middle.',
    ],
    faq: [
      {
        qBn: 'UTM ট্যাগ দিয়ে কী বোঝা যায়?',
        qEn: 'What do UTM tags tell you?',
        aBn: 'কোন পোস্ট বা প্রচার থেকে ভিজিটর এসেছে তা আলাদা করে দেখা যায়, ফলে কোন প্রচার কাজ করছে বোঝা সহজ হয়।',
        aEn: 'They show which post or campaign a visitor came from, so you can see what is working.',
      },
      {
        qBn: 'লিংক পরিষ্কার করলে কি লিংক ভাঙবে?',
        qEn: 'Will cleaning a link break it?',
        aBn: 'সাধারণত না — শুধু ট্র্যাকিং অংশ সরানো হয়। তবু শেয়ারের আগে একবার খুলে দেখুন।',
        aEn: 'Usually not — only tracking parts are removed. Still, open it once before sharing.',
      },
      {
        qBn: 'হ্যাশট্যাগ কয়টি দেওয়া ভালো?',
        qEn: 'How many hashtags should a post carry?',
        aBn: 'বিষয়ের সঙ্গে সত্যিই মেলে এমন অল্প কয়েকটি হ্যাশট্যাগই যথেষ্ট। অপ্রাসঙ্গিক হ্যাশট্যাগ ভরে দিলে পোস্টটি স্প্যাম মনে হয় এবং আসল পাঠকের কাছে পৌঁছানো কঠিন হয়ে যায়।',
        aEn: 'A few hashtags that genuinely match the topic are enough. Stuffing in unrelated ones makes a post look like spam and harder for real readers to find.',
      },
    ],
  },
  {
    slug: 'daily-life-tools',
    categories: ['utility', 'calc'],
    titleBn: 'দৈনন্দিন জীবনের টুলস',
    titleEn: 'Daily Life Tools',
    seoTitleBn: 'দৈনন্দিন টুলস — নামাজ, বয়স, জমি, বিল | Eduvelto',
    seoTitleEn: 'Daily Life Tools — Prayer, Age & Bills | Eduvelto',
    descriptionBn: 'নামাজের সময়, বয়স, জমির মাপ, বিদ্যুৎ বিল, একক রূপান্তর ও তারিখের হিসাবের ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools for prayer times, age, land measurement, electricity bills, unit conversion and date calculations. Eduvelto.',
    introBn: 'নামাজের সময়, জমির মাপ, বিদ্যুৎ বিল, বয়স আর তারিখের হিসাব — বাংলাদেশের দৈনন্দিন জীবনের প্রশ্নগুলোর উত্তর এখানে। স্থানীয় নিয়ম ও হার বদলাতে পারে, তাই গুরুত্বপূর্ণ কাজে অফিসিয়াল সূত্র মিলিয়ে নিন।',
    introEn: 'Prayer times, land measurement, electricity bills, age and date calculations — answers to everyday questions in Bangladesh. Local rules and rates can change, so confirm important matters with official sources.',
    tasks: [
      { slug: 'prayer-times', noteBn: 'এলাকা অনুযায়ী নামাজের সময় জানতে।', noteEn: 'See prayer times for your area.' },
      { slug: 'age-calculator', noteBn: 'জন্মতারিখ থেকে সঠিক বয়স বের করতে।', noteEn: 'Calculate exact age from a birth date.' },
      { slug: 'land-measurement', noteBn: 'কাঠা, বিঘা, শতাংশের মধ্যে রূপান্তর করতে।', noteEn: 'Convert between katha, bigha and decimals.' },
      { slug: 'electricity-bill-calculator', noteBn: 'ব্যবহার অনুযায়ী বিদ্যুৎ বিল অনুমান করতে।', noteEn: 'Estimate an electricity bill from usage.' },
    ],
    tipsBn: [
      'নামাজের সময় এলাকা ও পদ্ধতি অনুযায়ী কিছুটা বদলায় — নিজের এলাকা বেছে নিন।',
      'জমির মাপে অঞ্চলভেদে কাঠা-বিঘার মান আলাদা হতে পারে; দলিলের মাপই চূড়ান্ত।',
      'বিলের হার ও স্ল্যাব বদলালে হিসাবও বদলাবে — সর্বশেষ হার মিলিয়ে নিন।',
    ],
    tipsEn: [
      'Prayer times vary slightly by area and calculation method — choose your own area.',
      'Katha and bigha values can differ by region; the deed measurement is final.',
      'When bill rates or slabs change, estimates change too — check the latest rates.',
    ],
    faq: [
      {
        qBn: 'বয়সের হিসাব আবেদনে কীভাবে ধরা হয়?',
        qEn: 'How is age counted in applications?',
        aBn: 'সাধারণত বিজ্ঞপ্তিতে উল্লেখিত তারিখে পূর্ণ বছর-মাস-দিন ধরা হয়। জন্মসনদ বা সার্টিফিকেটের তারিখই ব্যবহার করুন।',
        aEn: 'Usually as completed years, months and days on the date named in the circular. Use the date on your birth certificate or school certificate.',
      },
      {
        qBn: 'এক শতাংশ জমি মানে কতটুকু?',
        qEn: 'How much land is one decimal (shotangsho)?',
        aBn: 'এক একরের একশো ভাগের এক ভাগকে এক শতাংশ বলে। কাঠা-বিঘায় রূপান্তর অঞ্চলের মান অনুযায়ী বদলাতে পারে।',
        aEn: 'One decimal is one hundredth of an acre. Conversion to katha or bigha can vary with regional values.',
      },
    ],
  },
  {
    slug: 'video-audio-tools',
    categories: ['video'],
    titleBn: 'ভিডিও ও অডিওর টুলস',
    titleEn: 'Video & Audio Tools',
    seoTitleBn: 'ভিডিও টুলস — কমপ্রেস, কাটা, অডিও বের করা | Eduvelto',
    seoTitleEn: 'Video Tools — Compress, Trim & Audio | Eduvelto',
    descriptionBn: 'ভিডিও ছোট করা, কাটা, ফরম্যাট বদল, অডিও বের করা ও GIF বানানোর ফ্রি টুল। Eduvelto।',
    descriptionEn: 'Free tools to compress and trim video, convert formats, extract audio and make GIFs. Eduvelto.',
    introBn: 'ভিডিও পাঠাতে গিয়ে আকার বড়, দরকারি অংশটুকু কাটা, বা শুধু অডিও দরকার — এই কাজগুলোর টুল এখানে। বড় ফাইলে সময় লাগতে পারে, আর মান কমালে ছবি ঝাপসা হতে পারে, তাই ফলাফল দেখে নিন।',
    introEn: 'A video too large to send, one section worth keeping, or audio-only needed — the tools for those jobs are here. Large files can take time, and lowering quality can blur the picture, so check the result.',
    tasks: [
      { slug: 'video-compressor', noteBn: 'ভিডিওর ফাইলের আকার কমাতে।', noteEn: 'Reduce a video file’s size.' },
      { slug: 'video-trimmer', noteBn: 'দরকারি অংশটুকু কেটে রাখতে।', noteEn: 'Keep only the section you need.' },
      { slug: 'video-to-audio-converter', noteBn: 'ভিডিও থেকে অডিও আলাদা করতে।', noteEn: 'Extract audio from a video.' },
      { slug: 'video-to-gif', noteBn: 'ছোট অংশ GIF ছবিতে বদলাতে।', noteEn: 'Turn a short clip into a GIF.' },
    ],
    tipsBn: [
      'মূল ভিডিওর কপি রেখে তারপর কমপ্রেস বা কাটুন।',
      'অন্যের ভিডিও বা গান অনুমতি ছাড়া প্রকাশ করবেন না — কপিরাইটের ঝামেলা হতে পারে।',
      'GIF-এর আকার দ্রুত বাড়ে; ছোট ও কম ফ্রেমের ক্লিপ বেছে নিন।',
    ],
    tipsEn: [
      'Keep a copy of the original before compressing or trimming.',
      'Do not publish other people’s video or music without permission — copyright trouble follows.',
      'GIF size grows fast; choose a short clip with fewer frames.',
    ],
    faq: [
      {
        qBn: 'ভিডিও কমপ্রেস করলে মান কতটা কমবে?',
        qEn: 'How much quality does compression lose?',
        aBn: 'লক্ষ্য আকার যত ছোট, মান তত কমে। পাঠানোর জন্য মাঝারি মান সাধারণত যথেষ্ট; সংরক্ষণের জন্য মূল ফাইল রাখুন।',
        aEn: 'The smaller the target, the more quality drops. Medium quality is usually fine for sending; keep the original for archiving.',
      },
      {
        qBn: 'কোন ফরম্যাট সব জায়গায় চলে?',
        qEn: 'Which format plays everywhere?',
        aBn: 'MP4 প্রায় সব ফোন, কম্পিউটার ও ওয়েবসাইটে চলে। সন্দেহ হলে MP4-ই বেছে নিন।',
        aEn: 'MP4 plays on nearly every phone, computer and website. When in doubt, choose MP4.',
      },
    ],
  },
];

export function toolCategoryHubBySlug(slug: string): ToolCategoryHub | undefined {
  return TOOL_CATEGORY_HUBS.find((hub) => hub.slug === slug);
}

export function toolCategoryHubForCategory(
  category: ToolCategory,
): ToolCategoryHub | undefined {
  return TOOL_CATEGORY_HUBS.find((hub) => hub.categories.includes(category));
}
