// Eduvelto — Answers depth additions (22 Dec 2026, thin-remaining lane 2).
//
// Audit basis (main-content words: question + answer paragraphs +
// details + warning + uncertainty, per language): 168 indexable
// answers, 94 under 300 Bangla words, 39 under 250, 1 under 215
// (register-mygov-bangladesh, 214). This file adds one original,
// page-specific practical paragraph (bn + en) to each of those 39,
// lifting every one to at least 300 Bangla and 300 English words.
//
// Five entries instead REPLACE a paragraph that merely restated the
// earlier answer in other words (measured near-duplicate):
// use-chatgpt-write-cv-cover-letter, how-many-weeks-in-year,
// recharge-prepaid-electricity-meter-online and
// use-google-gemini-google-docs-sheets (last paragraph), and
// govt-job-age-limit (fourth paragraph). Those carry two new
// paragraphs (govt-job-age-limit one longer paragraph) so the page
// still clears 300 words after the duplicated text is removed.
//
// No new fees, dates, limits or eligibility claims are introduced:
// additions are worked examples, checklists and mistake-avoidance
// guidance that follow from the answer already on the page. Rules
// that can change are pointed back to the official source already
// cited by each answer.

export interface AnswerDepthAddition {
  /** New paragraphs appended, or substituted when replaceIndex is set. */
  bn: string[];
  en: string[];
  /** Zero-based paragraph index to replace instead of appending. */
  replaceIndex?: number;
}

export const ANSWER_DEPTH_LANE2: Record<string, AnswerDepthAddition> = {
  'register-mygov-bangladesh': {
    bn: [
      'OTP না এলে বারবার নতুন OTP চাইবেন না; প্রথমে দেখুন মোবাইলের নেটওয়ার্ক ঠিক আছে কি না এবং নম্বরটি ঠিক লিখেছেন কি না, তারপর কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন। পরিবারের প্রত্যেক প্রাপ্তবয়স্ক সদস্যের নিজের নামে আলাদা অ্যাকাউন্ট খোলা ভালো, কারণ আবেদন ও সনদ আবেদনকারীর নিজের পরিচয়ের সঙ্গে যুক্ত থাকে — অন্যের অ্যাকাউন্ট দিয়ে নিজের সেবার আবেদন করলে পরে তথ্য মেলাতে সমস্যা হতে পারে। দোকান বা এজেন্টের কম্পিউটারে নিবন্ধন করলে কাজ শেষে অবশ্যই লগআউট করুন এবং নিজের পাসওয়ার্ড বা OTP কারও কাছে রেখে আসবেন না। কোনো সেবার আবেদনের আগে সেই সেবার পাতায় যোগ্যতা, প্রয়োজনীয় কাগজ ও ফি-এর তথ্য পড়ে নিন; তথ্য অস্পষ্ট লাগলে আবেদন জমা দেওয়ার আগে সংশ্লিষ্ট দপ্তরের অফিসিয়াল যোগাযোগের মাধ্যমেই জেনে নিন।',
    ],
    en: [
      'If the OTP does not arrive, do not keep requesting new ones; first check that the phone has network coverage and that you typed the number correctly, then wait a while and try again. Each adult in a family should open an account in their own name, because applications and certificates are tied to the identity of the applicant — applying for your own service through an account belonging to someone else can cause mismatches later. If you register on a shop or agent computer, always log out when finished and never leave your password or OTP with anyone. Before applying for a service, read the eligibility, required documents and fee information on that service page; if anything is unclear, ask through the official contact channel of the department concerned before submitting.',
    ],
  },
  'write-leave-application-school-office': {
    bn: [
      'মূল অংশ লেখার সময় তিনটি প্রশ্নের উত্তর পরিষ্কার রাখুন: আপনি কে, কেন ছুটি লাগবে, আর ঠিক কোন তারিখ থেকে কোন তারিখ পর্যন্ত। অসুস্থতার ছুটিতে চিকিৎসকের পরামর্শপত্র থাকলে আবেদনের সঙ্গে তার অনুলিপি জুড়ে দেওয়ার কথা উল্লেখ করুন; অফিসের ক্ষেত্রে আপনার অনুপস্থিতিতে জরুরি কাজ কে দেখবেন, তা এক লাইনে জানিয়ে দিলে অনুমোদন সহজ হয়। ছুটি শুরুর আগেই আবেদন জমা দিন, যাতে শ্রেণিশিক্ষক বা ঊর্ধ্বতন কর্মকর্তা ব্যবস্থা নেওয়ার সময় পান। পরীক্ষার খাতায় লিখলে কাঠামোর ক্রমটাই সবচেয়ে গুরুত্বপূর্ণ — তারিখ, বরাবর, বিষয়, সম্বোধন, মূল অংশ, সমাপনী ও স্বাক্ষর এই ধারাবাহিকতা ভাঙবেন না, আর অপ্রয়োজনীয় ব্যক্তিগত গল্প দিয়ে আবেদন লম্বা করবেন না। জমা দেওয়ার আগে তারিখ ও দিনের সংখ্যা আরেকবার মিলিয়ে দেখুন।',
    ],
    en: [
      'In the main body, answer three questions clearly: who you are, why you need leave, and exactly from which date to which date. For sick leave, mention that a copy of the medical advice is attached if you have one; in an office, one line naming who will handle urgent work during your absence makes approval easier. Submit the application before the leave begins, so the class teacher or senior officer has time to make arrangements. In an exam answer, the order of the structure matters most — date, recipient, subject, salutation, body, closing and signature must stay in that sequence, and the application should not be padded with unnecessary personal stories. Before submitting, check the dates and the number of days once more.',
    ],
  },
  'improve-handwriting': {
    bn: [
      'বাংলা লেখায় আলাদা করে মাত্রার দিকে নজর দিন: প্রতিটি শব্দের মাত্রা যেন একই সরলরেখায় থাকে এবং যুক্তাক্ষর ভেঙে না যায়। প্রথমে ধীরে লিখে অক্ষরের আকার ঠিক করুন, গতি পরে নিজে থেকেই আসবে; পরীক্ষার হলে দ্রুত লিখতে গিয়ে লেখা অস্পষ্ট হলে নম্বর কমে, তাই অনুশীলনের একাংশ সময় মেপে লিখুন এবং দেখুন গতিতে স্পষ্টতা কতটা থাকে। কলম বাছাইও গুরুত্বপূর্ণ — খুব মোটা নিবে ছোট লেখা জড়িয়ে যায়, আবার খুব চিকন নিবে কাগজে আঁচড় পড়ে; নিজের হাতে স্বস্তিদায়ক কলমটাই বেছে নিন। প্রতি সপ্তাহের নমুনা পাশাপাশি রেখে একটি মাত্র দুর্বলতা বেছে ঠিক করুন, যেমন শব্দের মাঝের ফাঁক বা লাইনের বাঁক — একসঙ্গে সব বদলাতে গেলে অগ্রগতি বোঝা যায় না।',
    ],
    en: [
      'For Bangla writing, watch the matra line in particular: the headline of every word should sit on one straight line and conjunct letters should not break apart. First write slowly to fix letter shapes; speed comes later on its own. In an exam hall, fast but unclear writing loses marks, so spend part of your practice writing against the clock and check how much clarity survives at speed. Pen choice matters too — a very thick nib tangles small writing, while a very fine nib scratches the paper; pick the pen that feels comfortable in your hand. Place weekly samples side by side and fix one weakness at a time, such as word spacing or a sloping line — trying to change everything at once hides your progress.',
    ],
  },
  'use-chatgpt-write-cv-cover-letter': {
    replaceIndex: 1,
    bn: [
      'ভালো ফল পেতে প্রম্পটে তিনটি জিনিস আলাদা করে দিন: পদের বিজ্ঞপ্তি, আপনার সত্য তথ্যের তালিকা, আর কেমন লেখা চান তার নির্দেশ। উদাহরণস্বরূপ লিখুন — এই পদের জন্য আমার অভিজ্ঞতা থেকে সবচেয়ে প্রাসঙ্গিক তিনটি কাজ বেছে নিয়ে কভার লেটারের খসড়া বানাও, প্রতিটি দাবির পাশে আমার দেওয়া তথ্য থেকে প্রমাণ রাখো, আর যা আমি দিইনি তা যোগ কোরো না। প্রতিটি পদের জন্য আলাদা করে খসড়া বানান; একই চিঠি সব জায়গায় পাঠালে নিয়োগকর্তা বুঝতে পারেন এটি তৈরি লেখা। বিজ্ঞপ্তির গুরুত্বপূর্ণ শব্দগুলো স্বাভাবিকভাবে লেখায় থাকলে আবেদন বাছাইয়ের সফটওয়্যারেও তা ধরা পড়ে, তবে শব্দ ঠেসে ঢোকাতে গিয়ে বাক্য অস্বাভাবিক করবেন না।',
      'পাঠানোর আগে শেষ যাচাই করুন: নাম, ফোন, ইমেইল ও তারিখ ঠিক আছে কি না, সিভি ও কভার লেটারে একই তথ্য দুই রকম বলা হয়েছে কি না, আর প্রতিটি দাবি সাক্ষাৎকারে নিজে ব্যাখ্যা করতে পারবেন কি না। কভার লেটারে সিভির পুরো তালিকা আবার লিখবেন না; বরং একটি বা দুটি কাজের গল্প বলুন — সমস্যা কী ছিল, আপনি কী করেছেন, ফল কী হয়েছে। লেখাটি জোরে পড়ে শুনুন, যেখানে নিজের মুখের ভাষা মনে না হয় সেখানে সহজ করে আবার লিখুন। ফাইলের নামে নিজের নাম ও পদের নাম রাখুন, যাতে নিয়োগকর্তার কাছে ফাইলটি খুঁজে পাওয়া সহজ হয়।',
    ],
    en: [
      'For a good result, give the prompt three separate things: the job posting, a list of your true facts, and instructions for the kind of writing you want. For example, write: choose the three most relevant pieces of my experience for this post and draft a cover letter, keep evidence from my facts beside every claim, and do not add anything I have not given you. Draft separately for each post; sending the same letter everywhere tells the employer it is a ready-made text. When the important words from the posting appear naturally in the letter, application-screening software can also find them, but do not stuff keywords in until the sentences sound unnatural.',
      'Before sending, do a final check: are the name, phone, email and dates correct, do the CV and cover letter state the same fact in two different ways, and can you explain every claim yourself in an interview? Do not repeat the whole CV list in the cover letter; instead tell the story of one or two pieces of work — what the problem was, what you did, and what resulted. Read the letter aloud, and rewrite any part that does not sound like your own voice. Put your name and the post name in the file name so the employer can find the file easily.',
    ],
  },
  'write-excel-formulas-ai': {
    bn: [
      'AI-কে শুধু হিসাবের নাম না বলে ডেটার গঠনটাও বুঝিয়ে দিন: কোন কলামে কী আছে, শিরোনাম কোন সারিতে, আর ফাঁকা ঘর বা লেখা থাকলে কী হবে। যেমন বলুন — A কলামে জেলার নাম, B কলামে বিক্রির পরিমাণ; শুধু ঢাকার সারিগুলোর যোগফল চাই, ফাঁকা ঘর বাদ যাবে। সূত্রের সঙ্গে ব্যাখ্যাও চান, যাতে প্রতিটি অংশ কেন আছে বুঝতে পারেন এবং পরে নিজে বদলাতে পারেন। সূত্র বসানোর পর জানা উত্তর আছে এমন দুই-তিনটি সারি হাতে হিসাব করে মিলিয়ে দেখুন; মোট যোগফল আগের হিসাবের সঙ্গে মেলে কি না তাও যাচাই করুন। সূত্র অন্য ঘরে টেনে নিলে কোন ঠিকানা স্থির থাকবে আর কোনটা বদলাবে, সেটা না বুঝে কপি করবেন না — এখানেই সবচেয়ে বেশি নীরব ভুল হয়।',
    ],
    en: [
      'Tell the AI not only the name of the calculation but also the shape of your data: what each column holds, which row has the headings, and what should happen with blank cells or text. For example, say: column A holds district names and column B holds sales amounts; I want the total for Dhaka rows only, and blank cells should be skipped. Ask for an explanation with the formula, so you understand why each part is there and can change it later yourself. After placing the formula, check two or three rows by hand where you know the answer, and confirm the grand total matches your earlier figure. Do not copy a formula to other cells without understanding which references stay fixed and which move — that is where the most silent errors happen.',
    ],
  },
  chatgpt: {
    bn: [
      'ChatGPT সার্চ ইঞ্জিন নয়: এটি প্রশ্নের উত্তরে লেখা তৈরি করে, কিন্তু প্রতিটি উত্তরের পেছনে যাচাই করা সূত্র থাকে না, তাই গুরুত্বপূর্ণ তথ্যের জন্য মূল ওয়েবসাইটে গিয়ে মিলিয়ে দেখা জরুরি। একই কথোপকথনে আগের প্রশ্নের প্রসঙ্গ মনে থাকে বলে ধাপে ধাপে কাজ করা যায় — প্রথমে খসড়া, তারপর সংক্ষেপ, তারপর উদাহরণ — তবে প্রসঙ্গ বদলে গেলে নতুন কথোপকথন শুরু করলে উত্তর পরিষ্কার থাকে। ভালো ব্যবহারের ধরন হলো: নিজে প্রথমে চেষ্টা করা, তারপর আটকে যাওয়া জায়গায় সাহায্য নেওয়া, শেষে উত্তরটি নিজের ভাষায় আবার লেখা। এভাবে ব্যবহার করলে এটি শেখার সহায়ক হয়; পুরো কাজটি দিয়ে দিলে শেখা হয় না এবং ভুল উত্তরও ধরা পড়ে না।',
    ],
    en: [
      'ChatGPT is not a search engine: it generates text in answer to a question, but there is no verified source behind every answer, so important information must be checked on the original website. Within one conversation it remembers the context of earlier questions, which allows step-by-step work — first a draft, then a summary, then an example — but when the topic changes, starting a new conversation keeps answers clear. A good pattern of use is: try yourself first, take help where you are stuck, then rewrite the answer in your own words. Used this way it supports learning; handing over the whole task teaches nothing and lets wrong answers pass unnoticed.',
    ],
  },
  'how-is-honey-made': {
    bn: [
      'মৌচাকের খোপগুলো মোম দিয়ে ঢাকা হয়ে গেলে বোঝা যায় মধু তৈরি; তখন মৌয়াল বা খামারি সেই অংশ কেটে বা যন্ত্রে ঘুরিয়ে মধু বের করেন। ফুলের ধরন অনুযায়ী মধুর রঙ ও স্বাদ বদলায় — সরিষা ফুলের মধু হালকা রঙের হয়, আবার অন্য ফুলের মধু গাঢ় হতে পারে; রঙ দেখেই খাঁটি-ভেজাল বিচার করা যায় না। মধু গরম করলে তার সুগন্ধ কমে যেতে পারে, তাই জমে গেলে হালকা গরম পানিতে বোতল বসানোই যথেষ্ট, সরাসরি চুলায় ফোটানো ঠিক নয়। কেনার সময় লেবেলে উৎস ও প্যাকেজিংয়ের তথ্য দেখুন এবং অজানা বিক্রেতার অস্বাভাবিক কম দামের মধু সম্পর্কে সতর্ক থাকুন।',
    ],
    en: [
      'When the cells of the comb are sealed with wax, the honey is ready; the beekeeper then cuts that part out or spins it in an extractor to draw the honey out. Colour and taste change with the flower source — mustard-flower honey is pale, while honey from other flowers can be darker; colour alone cannot judge purity. Heating honey can reduce its aroma, so if it crystallises, standing the bottle in warm water is enough — boiling it directly on a stove is not right. When buying, check the source and packaging information on the label, and be careful about unusually cheap honey from an unknown seller.',
    ],
  },
  'use-ai-studying-exam-preparation': {
    bn: [
      'সপ্তাহের পড়ায় AI-কে একটি নির্দিষ্ট জায়গা দিন: প্রথমে বই থেকে অধ্যায়টি নিজে পড়ুন, তারপর না-বোঝা অংশগুলো AI-কে সহজ করে বোঝাতে বলুন, শেষে বই বন্ধ করে নিজে উত্তর লিখে AI-র কাছে যাচাই করান। ভুলের একটি খাতা রাখুন — কোন প্রশ্নে কেন ভুল হলো লিখে রাখলে পরের সপ্তাহে একই ভুল কমে। মডেল টেস্টের ক্ষেত্রে AI-কে বলুন একবারে একটি প্রশ্ন দিতে এবং উত্তর না বলা পর্যন্ত সঠিক উত্তর না জানাতে; এতে নিজে ভাবার অভ্যাস তৈরি হয়। পরীক্ষার আগের দিন নতুন বিষয় না ধরে ভুলের খাতা ও সংক্ষিপ্ত নোট ঝালাই করুন। মনে রাখবেন, AI-র দেওয়া প্রশ্ন বোর্ড বা ভর্তি পরীক্ষার প্রশ্নের হুবহু রূপ নয় — মূল বই ও বিগত প্রশ্নই প্রস্তুতির ভিত্তি।',
    ],
    en: [
      'Give AI a fixed place in the week of study: first read the chapter yourself from the book, then ask AI to explain the parts you did not understand simply, and finally close the book, write answers yourself, and have AI check them. Keep an error notebook — writing down which question went wrong and why reduces the same mistake next week. For model tests, tell AI to give one question at a time and not reveal the correct answer until you have answered; this builds the habit of thinking for yourself. On the day before the exam, revise the error notebook and short notes instead of starting new topics. Remember, AI-generated questions are not the exact form of board or admission questions — the main book and past questions remain the base of preparation.',
    ],
  },
  'when-gst-admission-circular-out': {
    bn: [
      'সার্কুলার প্রকাশের পর প্রথম কাজ হলো নিজের ইউনিটের যোগ্যতা মিলিয়ে দেখা: কোন বিভাগের শিক্ষার্থী কোন ইউনিটে আবেদন করতে পারবেন এবং বিষয়ভিত্তিক ন্যূনতম ফলাফলের শর্ত আছে কি না, তা সার্কুলারের লেখা থেকেই নিশ্চিত হোন। আবেদনের সময় ছবি ও স্বাক্ষরের মাপ, ফি দেওয়ার মাধ্যম এবং শেষ তারিখ নোট করে রাখুন; শেষ দিনের জন্য অপেক্ষা করলে ওয়েবসাইটে ভিড় বা পেমেন্টের সমস্যায় আবেদন আটকে যেতে পারে। আবেদন শেষে আবেদনপত্রের অনুলিপি ও পেমেন্টের প্রমাণ সংরক্ষণ করুন এবং প্রবেশপত্র প্রকাশের তারিখ অফিসিয়াল সাইটে নিয়মিত দেখুন। ফল প্রকাশের পর বিশ্ববিদ্যালয় ও বিষয় পছন্দের ক্রম ভাবুন নিজের পছন্দ ও মেধাক্রম দুটো মিলিয়ে — অন্যের কথায় পছন্দ বদলাবেন না।',
    ],
    en: [
      'After the circular is published, the first task is to check eligibility for your unit: which group of students can apply to which unit, and whether there are subject-wise minimum result conditions, must be confirmed from the circular text itself. Note the photo and signature sizes, the fee payment method and the last date; waiting for the final day risks the application stalling because of website traffic or payment problems. After applying, keep a copy of the application and the payment proof, and check the official site regularly for the admit card date. After results, decide the order of university and subject choices by combining your own preference with your merit position — do not change choices on advice from someone else.',
    ],
  },
  'how-is-glass-made': {
    bn: [
      'কাচ স্বচ্ছ হওয়ার কারণ এর ভেতরের গঠন: ঠান্ডা হওয়ার পরও এর অণুগুলো স্ফটিকের মতো সারিবদ্ধ হয় না, এলোমেলো অবস্থায় জমে যায় — এজন্য একে অনেক সময় অতিশীতল তরলও বলা হয়। জানালার সমতল কাচ তৈরি হয় গলিত টিনের ওপর ভাসিয়ে, যাতে দুই পৃষ্ঠ সমান মসৃণ হয়; বোতল ও জার তৈরি হয় ছাঁচে ফুঁ দিয়ে। পুনর্ব্যবহারের ক্ষেত্রে রঙ অনুযায়ী কাচ আলাদা করা হয়, কারণ সবুজ বা বাদামি কাচ মিশে গেলে স্বচ্ছ কাচ বানানো যায় না। বাড়িতে ভাঙা কাচ ফেলার সময় মোটা কাগজে মুড়ে আলাদা করে রাখুন এবং বাচ্চাদের নাগালের বাইরে রাখুন; বড় আয়না বা জানালার কাচ ভাঙলে খালি হাতে তুলবেন না।',
    ],
    en: [
      'Glass is transparent because of its inner structure: even after cooling, its molecules do not line up like a crystal but freeze in a disordered state — which is why it is sometimes called a supercooled liquid. Flat window glass is made by floating molten glass on molten tin so both surfaces become equally smooth; bottles and jars are made by blowing into moulds. For recycling, glass is separated by colour, because green or brown glass mixed in makes clear glass impossible. When throwing away broken glass at home, wrap it in thick paper, keep it separate and out of children reach; if a large mirror or window pane breaks, do not pick it up with bare hands.',
    ],
  },
  'use-ai-learn-english': {
    bn: [
      'অগ্রগতি ধরে রাখতে ভুলের একটি ছোট তালিকা রাখুন: প্রতিদিনের অনুশীলনে AI যে ভুলগুলো ধরিয়ে দিল, সেগুলো লিখে পরের দিন সেই বাক্যগুলো নিজে আবার বানান। শোনার অনুশীলনের জন্য ছোট অডিও বা ভিডিওর একটি বাক্য শুনে থামিয়ে হুবহু বলার চেষ্টা করুন, তারপর AI-কে সেই বিষয়ে প্রশ্ন করতে বলুন। লেখার ক্ষেত্রে প্রথমে নিজে অনুচ্ছেদ লিখুন, তারপর সংশোধন চান এবং কেন বদলানো হলো তা জিজ্ঞেস করুন — শুধু ঠিক করা লেখা কপি করলে শেখা হয় না। সপ্তাহে একদিন পুরোনো বিষয়ে আবার কথা বলুন; একই বিষয়ে আগের চেয়ে সাবলীল বলতে পারলেই বুঝবেন উন্নতি হচ্ছে। বাস্তব মানুষের সঙ্গে কথা বলার সুযোগ পেলে তা ছাড়বেন না, কারণ আসল কথোপকথনের গতি ও প্রতিক্রিয়া অনুশীলনের চেয়ে আলাদা।',
    ],
    en: [
      'To hold on to progress, keep a small list of mistakes: write down the errors AI pointed out in daily practice, and the next day build those sentences again yourself. For listening practice, hear one sentence of a short audio or video, pause, and try to repeat it exactly, then ask AI to question you on that topic. For writing, first write the paragraph yourself, then ask for correction and ask why each change was made — copying only the corrected text teaches nothing. Once a week, talk again on an old topic; speaking more fluently on the same topic than before is the sign of improvement. If you get a chance to speak with a real person, do not miss it, because the speed and reactions of a real conversation differ from practice.',
    ],
  },
  'make-videos-ai': {
    bn: [
      'ভালো ফলের জন্য আগে ছোট একটি চিত্রনাট্য বা শটের তালিকা বানান: কোন দৃশ্যে কে থাকবে, ক্যামেরা কীভাবে নড়বে, আর শেষে দর্শক কী বুঝবে। প্রম্পটে বিষয়, পরিবেশ, আলো, ক্যামেরার কোণ ও ধরন আলাদা করে লিখলে ফল অনুমানযোগ্য হয়; একই চরিত্র একাধিক ক্লিপে রাখতে চাইলে প্রতিবার চরিত্রের বর্ণনা হুবহু একই রাখুন এবং সম্ভব হলে একই ছবি থেকে শুরু করুন। তৈরি ক্লিপগুলো সম্পাদনার সফটওয়্যারে জোড়া দিয়ে নিজের কণ্ঠ বা অনুমোদিত সঙ্গীত ও ক্যাপশন যোগ করুন — ক্যাপশন থাকলে শব্দ ছাড়া দেখলেও ভিডিও বোঝা যায়। প্রকাশের আগে দেখুন ভিডিওতে অন্যের মুখ, লোগো বা লেখা বিকৃতভাবে এসেছে কি না এবং প্ল্যাটফর্মের নিয়ম অনুযায়ী AI-নির্মিত বিষয়বস্তু জানানো প্রয়োজন কি না।',
    ],
    en: [
      'For a good result, first make a short script or shot list: who appears in each scene, how the camera moves, and what the viewer should understand at the end. Writing the subject, setting, light, camera angle and style separately in the prompt makes the result predictable; to keep the same character across clips, repeat the character description exactly each time and, where possible, start from the same image. Join the clips in editing software and add your own voice or licensed music and captions — with captions, the video is understandable even watched without sound. Before publishing, check whether the face of another person, a logo or text has appeared in distorted form, and whether the platform rules require disclosing AI-made content.',
    ],
  },
  'take-screenshot-windows': {
    bn: [
      'Snipping Tool-এ আয়তক্ষেত্র, মুক্ত আকার, জানালা ও পুরো পর্দা — এই ধরনগুলো থেকে কাজ অনুযায়ী বেছে নিন; শুধু একটি বার্তা বা ত্রুটি দেখাতে হলে ছোট অংশ কেটে নেওয়াই পরিষ্কার। সাহায্য চাওয়ার জন্য স্ক্রিনশট পাঠালে তীর বা বৃত্ত দিয়ে সমস্যার জায়গাটি চিহ্নিত করুন, তবে ব্যক্তিগত তথ্য ঢাকার কাজটি চিহ্নিত করার আগেই সেরে নিন। মেনু বা পপআপের ছবি তুলতে বিলম্ব (delay) সুবিধা ব্যবহার করুন, কারণ মেনু খোলা অবস্থায় শর্টকাট চাপলে মেনু বন্ধ হয়ে যেতে পারে। পড়াশোনার নোটের জন্য স্ক্রিনশটের সঙ্গে তারিখ ও বিষয়ের নাম যোগ করে একটি ফোল্ডারে রাখুন; পরে খুঁজতে গেলে শুধু ছবির স্তূপ থেকে দরকারি ছবি পাওয়া কঠিন হয়।',
    ],
    en: [
      'In the Snipping Tool, choose between rectangle, free-form, window and full-screen modes according to the task; to show just one message or error, cropping a small area is clearest. When sending a screenshot to ask for help, mark the problem area with an arrow or circle, but cover personal information before doing the marking. To capture a menu or popup, use the delay feature, because pressing the shortcut while a menu is open can close the menu. For study notes, keep screenshots in one folder with the date and topic in the name; searching later through a pile of unnamed images makes the needed one hard to find.',
    ],
  },
  'update-phone-s-software': {
    bn: [
      'আপডেটের আগে ব্যাকআপ সত্যিই হয়েছে কি না যাচাই করুন — ছবি ও যোগাযোগের তথ্য ক্লাউডে উঠেছে কি না দেখে নিন, শুধু ব্যাকআপ চালু আছে ভাবলেই হবে না। ফোনে জায়গা কম থাকলে পুরোনো ভিডিও বা অপ্রয়োজনীয় অ্যাপ সরিয়ে জায়গা করুন; আপডেট মাঝপথে আটকে গেলে চার্জার লাগিয়ে অপেক্ষা করুন, জোর করে বন্ধ করবেন না। আপডেটের পর কোনো অ্যাপ ঠিকমতো না চললে প্রথমে অ্যাপটির নিজের আপডেট আছে কি না দেখুন, তারপর ফোনটি একবার পুনরায় চালু করুন। নিরাপত্তা প্যাচের তারিখ সেটিংসে দেখা যায়; অনেক পুরোনো তারিখ দেখালে বুঝবেন ফোনটি আর নিয়মিত সুরক্ষা পাচ্ছে না, তখন ব্যাংকিংয়ের মতো সংবেদনশীল কাজে বাড়তি সতর্কতা দরকার।',
    ],
    en: [
      'Before updating, verify that the backup really happened — check that photos and contacts have reached the cloud; assuming backup is switched on is not enough. If storage is low, remove old videos or unused apps to make room; if an update seems stuck midway, plug in the charger and wait, and do not force the phone off. If an app misbehaves after the update, first check whether the app itself has an update, then restart the phone once. The security patch date is visible in Settings; a very old date means the phone no longer receives regular protection, so sensitive tasks such as banking need extra care.',
    ],
  },
  'how-many-weeks-in-year': {
    replaceIndex: 2,
    bn: [
      'ব্যবহারিক হিসাবে এই বাড়তি দিনগুলোই গোলমাল তৈরি করে। সাপ্তাহিক বেতন বা সাপ্তাহিক খরচকে মাসিক হিসাবে বদলাতে চার দিয়ে গুণ করলে কম ধরা হয়, কারণ বছরে ৫২ সপ্তাহ থাকলেও মাস ১২টি — অর্থাৎ মাসে গড়ে চার সপ্তাহের চেয়ে কিছুটা বেশি। সঠিক পদ্ধতি হলো সাপ্তাহিক অঙ্ককে ৫২ দিয়ে গুণ করে বার্ষিক অঙ্ক বের করা, তারপর ১২ দিয়ে ভাগ করে মাসিক গড় পাওয়া। একইভাবে সপ্তাহে দুই দিনের ক্লাস বা কাজ বছরে কতবার হবে, তা ছুটি বাদ দিয়ে ক্যালেন্ডার ধরে গুনলেই নির্ভুল হয়; শুধু ৫২ দিয়ে গুণ করলে ছুটির দিনগুলোও ধরা পড়ে যায়।',
      'সাপ্তাহিক পরিকল্পনায় ছুটির সপ্তাহ আলাদা করে চিহ্নিত রাখুন, নইলে বছরের কাজের হিসাব বেশি ধরা হয়।',
      'অফিস ও প্রকল্পের কাজে বছরের সপ্তাহ নম্বর ব্যবহার হয়, যেমন কোনো কাজ শেষ করার সময়সীমা সপ্তাহ নম্বর দিয়ে বলা। এই নম্বর গোনার নিয়মে বছরের প্রথম সপ্তাহ নির্ধারিত হয় নির্দিষ্ট নিয়মে, তাই জানুয়ারির প্রথম দিনগুলো কখনো আগের বছরের শেষ সপ্তাহে পড়তে পারে। সময়সীমা লিখতে গেলে শুধু সপ্তাহ নম্বর না লিখে তারিখটাও পাশে লিখে রাখুন, যাতে দুই পক্ষের হিসাবে ভুল না হয়। জন্মদিন বা বার্ষিক অনুষ্ঠানের বার প্রতি বছর এক দিন করে এগিয়ে যাওয়ার কারণও এই বাড়তি দিন; অধিবর্ষে ফেব্রুয়ারির পরের তারিখগুলো দুই দিন এগিয়ে যায়।',
    ],
    en: [
      'In practical calculations these extra days are exactly what cause confusion. Converting a weekly wage or weekly expense to a monthly figure by multiplying by four understates it, because a year has 52 weeks but 12 months — a month holds a little more than four weeks on average. The correct method is to multiply the weekly amount by 52 to get the yearly amount, then divide by 12 for the monthly average. Likewise, how many times a twice-a-week class or job occurs in a year is counted accurately from the calendar after removing holidays; multiplying by 52 alone also counts the holiday days.',
      'In weekly planning, mark holiday weeks separately, or the year workload is overstated.',
      'Office and project work uses week numbers of the year, for example when a deadline is stated as a week number. Under that numbering rule the first week of a year is fixed by a specific rule, so the first days of January can sometimes fall in the last week of the previous year. When writing a deadline, write the date beside the week number so neither side miscounts. The reason a birthday or annual event moves one weekday later each year is also this extra day; in a leap year, dates after February move two weekdays later.',
    ],
  },
  'send-money-abroad-bangladesh': {
    bn: [
      'ব্যাংকে যাওয়ার আগে উদ্দেশ্য অনুযায়ী কাগজপত্র গুছিয়ে নিন এবং প্রাপকের নাম, অ্যাকাউন্ট নম্বর ও ব্যাংকের তথ্য হুবহু সঠিকভাবে লিখে নিন — একটি অক্ষর ভুল হলেও টাকা ফেরত আসতে সময় লাগতে পারে। মোট খরচ জানতে শুধু বিনিময় হার নয়, ব্যাংকের চার্জ ও মাঝের ব্যাংকের কাটতি মিলিয়ে প্রাপক শেষ পর্যন্ত কত পাবেন তা জিজ্ঞেস করুন। পাঠানোর পর রসিদ ও লেনদেনের রেফারেন্স নম্বর সংরক্ষণ করুন; প্রাপক টাকা না পেলে এই নম্বর দিয়েই ব্যাংক খোঁজ নিতে পারে। সীমা ও নিয়ম সময়ে সময়ে বদলায়, তাই বড় অঙ্ক পাঠানোর আগে নিজের ব্যাংকের শাখা থেকে চলতি নিয়ম জেনে নিন এবং অন্যের অ্যাকাউন্ট বা অজানা মাধ্যম ব্যবহার করবেন না।',
    ],
    en: [
      'Before going to the bank, organise the documents for your purpose and write down the recipient name, account number and bank details exactly — even one wrong letter can delay a refund. To know the total cost, ask not only the exchange rate but also the bank charges and any intermediary deduction, so you know how much the recipient will finally receive. After sending, keep the receipt and the transaction reference number; if the recipient does not receive the money, the bank can trace it with that number. Limits and rules change from time to time, so before sending a large amount, confirm the current rules at your bank branch, and do not use another person account or an unknown channel.',
    ],
  },
  'recharge-prepaid-electricity-meter-online': {
    replaceIndex: 2,
    bn: [
      'টোকেন বসানোর সময় প্রতিটি সংখ্যা ধীরে ধীরে চাপুন এবং মিটারের পর্দায় সফল বার্তা এসেছে কি না দেখুন; ভুল সংখ্যা বসালে টোকেন গৃহীত হবে না, তবে টাকা নষ্ট হয় না — সঠিক টোকেন আবার বসালেই ব্যালেন্স যোগ হয়। পেমেন্টের আগে মিটার নম্বরের পাশাপাশি গ্রাহকের নাম মিলিয়ে নিন, কারণ ভুল মিটারে রিচার্জ হয়ে গেলে টাকা ফেরত পাওয়া কঠিন। টোকেনের SMS মুছে ফেলবেন না, অন্তত ব্যালেন্স যোগ হওয়া নিশ্চিত না হওয়া পর্যন্ত; স্ক্রিনশট রেখে দিলে পরে প্রমাণ হিসেবে কাজ করে। একই টোকেন দুইবার বসানো যায় না, তাই অন্যের টোকেন নিজের মিটারে বসানোর চেষ্টা অর্থহীন।',
      'মিটার বদলি বা নতুন সংযোগের সময় নতুন মিটার নম্বরটি ফোনে সংরক্ষণ করে পুরোনো নম্বর মুছে দিন, যাতে ভুল মিটারে রিচার্জ না হয়।',
      'ব্যালেন্স হঠাৎ শেষ হয়ে যাওয়া এড়াতে মাসের মাঝামাঝি একবার মিটারের অবশিষ্ট ব্যালেন্স দেখে নিন এবং বাসায় অতিথি এলে বা গরমে ফ্যান-এসি বেশি চললে আগেভাগে রিচার্জ করে রাখুন। ভাড়া বাসায় মিটার অন্যের নামে থাকলে রিচার্জের রসিদগুলো সংরক্ষণ করুন, যাতে হিসাব নিয়ে বিরোধ না হয়। সমস্যা হলে হেল্পলাইনে ফোন করার আগে মিটার নম্বর, গ্রাহক নম্বর ও শেষ রিচার্জের তারিখ-পরিমাণ হাতের কাছে রাখুন — এতে অভিযোগ দ্রুত নথিভুক্ত হয়। ন্যূনতম রিচার্জের অঙ্ক ও নিয়ম কোম্পানিভেদে বদলাতে পারে, তাই নিজের বিতরণ কোম্পানির অ্যাপ বা হেল্পলাইন থেকে চলতি তথ্য জেনে নিন।',
    ],
    en: [
      'When entering the token, press each digit slowly and watch for a success message on the meter display; a wrong digit means the token is not accepted, but the money is not lost — entering the correct token again adds the balance. Before paying, match the customer name as well as the meter number, because a recharge sent to the wrong meter is hard to recover. Do not delete the token SMS until the balance is confirmed added; keeping a screenshot works as proof later. The same token cannot be entered twice, so trying someone else token on your meter is pointless.',
      'When a meter is replaced or a new connection taken, save the new meter number in the phone and delete the old one, so no recharge goes to the wrong meter.',
      'To avoid the balance running out suddenly, check the remaining meter balance once in the middle of the month, and recharge early when guests are staying or fans and air conditioning run more in the heat. In a rented home where the meter is in another name, keep the recharge receipts so there is no dispute over accounts. Before calling the helpline about a problem, keep the meter number, customer number and the date and amount of the last recharge at hand — the complaint is then recorded quickly. Minimum recharge amounts and rules can differ by company, so confirm current information from your distribution company app or helpline.',
    ],
  },
  'what-causes-seasons': {
    bn: [
      'পৃথিবীর অক্ষ সারা বছর মহাশূন্যে প্রায় একই দিকে মুখ করে থাকে; পৃথিবী সূর্যের চারদিকে ঘোরার ফলে কখনো উত্তর গোলার্ধ সূর্যের দিকে ঝুঁকে পড়ে, কখনো দক্ষিণ গোলার্ধ। ঝুঁকে থাকা গোলার্ধে সূর্যের রশ্মি বেশি খাড়াভাবে পড়ে এবং দিন বড় হয়, তাই তাপ বেশি পাওয়া যায় — এটাই গ্রীষ্ম। বাংলাদেশে ঋতুর সবচেয়ে বড় বৈশিষ্ট্য বর্ষা: গ্রীষ্মে স্থলভাগ গরম হয়ে বাতাসের দিক বদলে যায় এবং সমুদ্র থেকে আর্দ্র বাতাস এসে প্রচুর বৃষ্টি হয়। তাই এখানে তাপমাত্রার চেয়ে বৃষ্টির ধরন দিয়েই ঋতু বেশি চেনা যায়। কৃষিকাজ, ফসলের বপন ও কাটার সময় এই ঋতুচক্রের সঙ্গেই মিলিয়ে ঠিক করা হয়।',
    ],
    en: [
      'The Earth axis points in nearly the same direction in space all year; as the Earth orbits the Sun, sometimes the northern hemisphere leans toward the Sun and sometimes the southern hemisphere does. In the leaning hemisphere, sunlight falls more directly and days are longer, so more heat is received — that is summer. In Bangladesh the biggest feature of the seasons is the monsoon: in summer the land heats up, wind direction reverses, and moist air from the sea brings heavy rain. So here seasons are recognised more by the pattern of rain than by temperature. Farming, sowing and harvesting times are set in step with this seasonal cycle.',
    ],
  },
  'clicked-phishing-link': {
    bn: [
      'প্রমাণ সংরক্ষণ করুন: সন্দেহজনক বার্তা বা ওয়েবসাইটের স্ক্রিনশট ও ঠিকানা লিখে রাখুন, যাতে ব্যাংক বা পুলিশকে জানাতে গেলে বিস্তারিত বলতে পারেন; তবে সেই লিংকে আবার ঢুকবেন না। অফিসের কম্পিউটার বা ইমেইলে ঘটনাটি ঘটলে নিজে লুকিয়ে না রেখে সঙ্গে সঙ্গে অফিসের তথ্যপ্রযুক্তি বিভাগকে জানান, কারণ একই বার্তা সহকর্মীদের কাছেও যেতে পারে। পাসওয়ার্ড বদলানোর সময় প্রতিটি অ্যাকাউন্টে আলাদা পাসওয়ার্ড দিন এবং পাসওয়ার্ড ম্যানেজার ব্যবহারের অভ্যাস করুন, যাতে একটি ফাঁস হলেও বাকিগুলো নিরাপদ থাকে। পরের কয়েক সপ্তাহ অ্যাকাউন্টের লেনদেন ও লগইন সতর্কতা নিয়মিত দেখুন; অপরিচিত লেনদেন দেখলেই ব্যাংকের অফিসিয়াল নম্বরে ফোন করুন।',
    ],
    en: [
      'Preserve evidence: keep a screenshot and the address of the suspicious message or website so you can give details to the bank or police; but do not open that link again. If it happened on an office computer or email, do not hide it — inform the office IT department at once, because the same message may reach colleagues too. When changing passwords, give each account a different password and build the habit of using a password manager, so one leak does not endanger the rest. Over the following weeks, regularly check account transactions and login alerts; at any unfamiliar transaction, phone the bank on its official number.',
    ],
  },
  'change-car-tyre': {
    bn: [
      'চাকা বদলানোর পর প্রথম সুযোগেই টায়ারের হাওয়ার চাপ মেপে নিন এবং কিছুদূর চালানোর পর নাটগুলো আবার শক্ত আছে কি না যাচাই করুন। খোঁচা লেগে হাওয়া বের হলে মেরামতের দোকানে টায়ারের ভেতর দিক পরীক্ষা করিয়ে নিন; পাশের দেয়ালে ক্ষতি হলে মেরামত নিরাপদ নয়, টায়ার বদলাতে হয়। গাড়িতে সবসময় অতিরিক্ত চাকা, জ্যাক ও রেঞ্চ আছে কি না মাঝে মাঝে দেখুন এবং অতিরিক্ত চাকার হাওয়াও পরীক্ষা করুন — প্রয়োজনের সময় হাওয়া না থাকলে তা কাজে আসে না। টায়ার একদিকে বেশি ক্ষয় হতে থাকলে চাকার সারিবদ্ধতা (অ্যালাইনমেন্ট) পরীক্ষা করান। রাস্তায় নিরাপদ জায়গা না পেলে নিজে চেষ্টা না করে সাহায্যের জন্য ফোন করাই ঠিক সিদ্ধান্ত।',
    ],
    en: [
      'After changing the wheel, check the tyre pressure at the first opportunity and, after driving some distance, verify that the nuts are still tight. If a puncture let the air out, have a repair shop inspect the inside of the tyre; damage to the sidewall cannot be repaired safely and the tyre must be replaced. Check from time to time that the spare wheel, jack and wrench are in the car, and check the spare wheel pressure too — a flat spare is useless when needed. If a tyre wears more on one side, have the wheel alignment checked. If no safe place is available on the road, phoning for help instead of trying yourself is the right decision.',
    ],
  },
  'book-bangladesh-railway-ticket-online': {
    bn: [
      'অ্যাকাউন্ট খোলার সময় নাম ও জন্মতারিখ জাতীয় পরিচয়পত্র অনুযায়ী লিখুন; ভ্রমণের সময় টিকিটের তথ্যের সঙ্গে পরিচয়পত্র না মিললে ঝামেলা হতে পারে। আসন বাছার সময় যাত্রার দিক, জানালার পাশের আসন ও বয়স্ক সহযাত্রীর জন্য নিচের দিকের সুবিধা ভেবে নিন, তবে পছন্দের আসন খুঁজতে গিয়ে বেশি সময় নিলে আসন হাতছাড়া হতে পারে। পেমেন্ট ব্যর্থ হলে আবার টাকা দেওয়ার আগে অ্যাকাউন্টে টিকিটটি তৈরি হয়েছে কি না দেখুন, যাতে একই যাত্রার জন্য দুইবার টাকা না কাটে। যাত্রার দিন স্টেশনে কিছুটা আগে পৌঁছান এবং টিকিটের অনুলিপি ও পরিচয়পত্র হাতের কাছে রাখুন; ট্রেনের সময় বদলালে অফিসিয়াল মাধ্যমেই জেনে নিন, সামাজিক মাধ্যমের গুজবে ভরসা করবেন না।',
    ],
    en: [
      'When opening the account, write your name and date of birth exactly as on the national ID card; a mismatch between ticket details and ID at travel time can cause trouble. When choosing seats, think about the direction of travel, a window seat, and easier access for an elderly companion, but spending too long hunting for a preferred seat can lose the seat altogether. If payment fails, check whether the ticket was created in your account before paying again, so you are not charged twice for the same journey. On the travel day, reach the station a little early and keep the ticket copy and ID at hand; if the train time changes, learn it from official channels, not social media rumours.',
    ],
  },
  'use-google-gemini-google-docs-sheets': {
    replaceIndex: 2,
    bn: [
      'Docs-এ কাজের ধরনটি এমন রাখুন: প্রথমে নিজের খসড়া লিখুন, তারপর Gemini-কে বলুন কোন অংশ সংক্ষিপ্ত, কোন অংশ সহজ বা কোন অংশের যুক্তি দুর্বল তা দেখাতে। পুরো লেখা একবারে বদলে না দিয়ে অনুচ্ছেদ ধরে পরামর্শ নিলে নিজের ভাষা ও তথ্য নিয়ন্ত্রণে থাকে। তৈরি লেখায় নাম, তারিখ, সংখ্যা ও উদ্ধৃতি নিজে যাচাই করুন, কারণ AI আত্মবিশ্বাসের সঙ্গে ভুল তথ্য বসিয়ে দিতে পারে। গুরুত্বপূর্ণ নথিতে মূল সংস্করণের একটি অনুলিপি রেখে তারপর সম্পাদনা করুন, যাতে পছন্দ না হলে আগের লেখায় ফিরে যাওয়া যায়।',
      'সভার নোট বা প্রতিবেদনের খসড়ায় Gemini ব্যবহার করলে সিদ্ধান্ত ও দায়িত্বের নাম নিজে মিলিয়ে নিন; AI কে দায়িত্ব দিয়েছে তা ভুল লিখতে পারে।',
      'Sheets-এ প্রশ্ন করার সময় কলামের নাম ও হিসাবের শর্ত পরিষ্কার করে বলুন, যেমন কোন কলামের যোগফল, কোন শর্তে সারি বাদ যাবে। তৈরি সূত্র বা তালিকা সরাসরি মূল ডেটায় না বসিয়ে প্রথমে আলাদা জায়গায় পরীক্ষা করুন এবং জানা মোটের সঙ্গে মিলিয়ে দেখুন। সংবেদনশীল তথ্য — যেমন গ্রাহকের ফোন নম্বর, বেতনের তালিকা বা পাসওয়ার্ড — AI প্যানেলে দেওয়ার আগে প্রতিষ্ঠানের নিয়ম জেনে নিন। কোন পরিকল্পনায় এই সুবিধা পাওয়া যাবে তা সময়ে সময়ে বদলায়, তাই ব্যবহারের দিন অফিসিয়াল পরিকল্পনার পাতা দেখে নিশ্চিত হোন।',
    ],
    en: [
      'In Docs, keep this pattern of work: first write your own draft, then ask Gemini to show which part should be shortened, which simplified, and where the argument is weak. Taking advice paragraph by paragraph instead of replacing the whole text at once keeps your language and facts under your control. Check names, dates, numbers and quotations in the generated text yourself, because AI can insert wrong information with confidence. For an important document, keep a copy of the original version before editing, so you can return to the earlier text if you do not like the result.',
      'When using Gemini on meeting notes or a report draft, check decisions and the names responsible yourself; AI can write who was given a responsibility incorrectly.',
      'In Sheets, state the column names and the conditions of the calculation clearly when asking, such as which column to total and under what condition rows are excluded. Test a generated formula or table in a separate place before placing it on the main data, and compare it with a known total. Before giving sensitive information — such as customer phone numbers, salary lists or passwords — to the AI panel, learn the rules of your organisation. Which plans include this feature changes from time to time, so confirm on the official plan page on the day you use it.',
    ],
  },
  'use-ai-generated-content-commercially': {
    bn: [
      'বাণিজ্যিক কাজে ব্যবহারের আগে তিনটি জিনিস আলাদা করে ভাবুন: টুলের শর্তে অনুমতি আছে কি না, লেখা বা ছবিতে অন্যের ব্র্যান্ড, চরিত্র বা কাজের ছাপ আছে কি না, এবং গ্রাহকের সঙ্গে চুক্তিতে AI ব্যবহারের কথা জানানো প্রয়োজন কি না। লোগো বা ব্র্যান্ডের নামের মতো দীর্ঘমেয়াদি সম্পদে AI-তৈরি নকশা ব্যবহারের আগে ট্রেডমার্ক খোঁজ করা জরুরি, কারণ একই রকম নকশা অন্য কেউ আগেই ব্যবহার করে থাকতে পারে। নিজের সম্পাদনা, বাছাই ও সাজানোর খসড়া ফাইলগুলো রেখে দিন; পরে অধিকার নিয়ে প্রশ্ন উঠলে এগুলোই আপনার মানবিক অবদানের প্রমাণ। বড় প্রকল্প বা বই প্রকাশের মতো ক্ষেত্রে চুক্তির আগে আইনজীবীর পরামর্শ নেওয়া নিরাপদ।',
    ],
    en: [
      'Before commercial use, consider three things separately: whether the tool terms permit it, whether the text or image carries another brand, character or work, and whether the contract with your client requires disclosing AI use. Before using an AI-made design for a long-term asset such as a logo or brand name, a trademark search is essential, because someone else may already be using a similar design. Keep the draft files of your own editing, selection and arrangement; if rights are questioned later, these prove your human contribution. For a large project or book publication, taking legal advice before signing a contract is the safe course.',
    ],
  },
  'apply-bangladeshi-e-passport-online': {
    bn: [
      'ফর্ম পূরণের সময় স্থায়ী ও বর্তমান ঠিকানা সাবধানে লিখুন, কারণ পুলিশ যাচাই এই ঠিকানাতেই হয়; ঠিকানা অস্পষ্ট হলে যাচাইয়ে দেরি হতে পারে। পেশা, বৈবাহিক অবস্থা ও জরুরি যোগাযোগের তথ্য হালনাগাদ রাখুন এবং আবেদনের সারসংক্ষেপ ছাপানোর আগে প্রতিটি তথ্য জাতীয় পরিচয়পত্রের সঙ্গে মিলিয়ে দেখুন — ভুল ধরা পড়লে জমা দেওয়ার আগেই সংশোধন সহজ। অপ্রাপ্তবয়স্কের আবেদনে অভিভাবকের তথ্য ও প্রয়োজনীয় কাগজ আলাদা হতে পারে, তাই পোর্টালের নির্দেশনা পড়ে নিন। অ্যাপয়েন্টমেন্টের দিন ছবি তোলা হবে বলে সাদা পোশাক এড়িয়ে চলুন এবং সব কাগজের অনুলিপি সঙ্গে রাখুন। ডেলিভারি স্লিপের তথ্য দিয়ে অবস্থা দেখা যায়, তাই স্লিপটি হারিয়ে ফেলবেন না।',
    ],
    en: [
      'When filling the form, write the permanent and present addresses carefully, because police verification happens at these addresses; an unclear address can delay verification. Keep profession, marital status and emergency contact information up to date, and before printing the application summary, match every detail against the national ID card — correcting a mistake is easy before submission. For a minor application, guardian information and required documents can differ, so read the portal instructions. A photo is taken on the appointment day, so avoid white clothing, and carry copies of all documents. The delivery slip information is used to check status, so do not lose the slip.',
    ],
  },
  'check-time-another-country': {
    bn: [
      'বিদেশে থাকা আত্মীয় বা ক্লায়েন্টের সঙ্গে নিয়মিত কথা বললে দুই শহরের সময়ের পার্থক্য একবার লিখে রাখুন, তবে দিবালোক সাশ্রয়ী সময় বদলালে পার্থক্যও বদলে যায় বলে বছরে দুইবার মিলিয়ে নিন। সভার আমন্ত্রণ পাঠালে ক্যালেন্ডারে সময় অঞ্চলসহ ঘটনা তৈরি করুন; তাহলে প্রত্যেকে নিজের স্থানীয় সময়ে সভা দেখতে পাবেন এবং ভুল বোঝাবুঝি কমবে। বিমানের টিকিটে ছাড়া ও পৌঁছানোর সময় স্থানীয় সময়ে লেখা থাকে, তাই যাত্রার দৈর্ঘ্য বুঝতে দুই শহরের সময়ের পার্থক্য হিসাব করুন। অনলাইন পরীক্ষা বা আবেদনের শেষ সময় বিদেশি সময়ে দেওয়া থাকলে আগের দিনই নিজের সময়ে বদলে নোট করে রাখুন।',
    ],
    en: [
      'If you regularly talk with relatives or clients abroad, write down the time difference between the two cities once, but check it twice a year because the difference changes when daylight saving time changes. When sending a meeting invitation, create the calendar event with its time zone; everyone then sees the meeting in their own local time and misunderstanding falls. Flight tickets show departure and arrival in local times, so calculate the difference between the two cities to understand the journey length. If an online exam or application deadline is given in a foreign time, convert it to your own time the day before and note it down.',
    ],
  },
  'turn-login-alerts-facebook-google': {
    bn: [
      'সতর্কতা চালু করার পাশাপাশি পুনরুদ্ধারের ইমেইল ও ফোন নম্বর হালনাগাদ আছে কি না দেখুন; পুরোনো নম্বর থাকলে অ্যাকাউন্ট ফিরে পাওয়া কঠিন হয়। দুই ধাপের যাচাইয়ের ব্যাকআপ কোড কাগজে লিখে নিরাপদ জায়গায় রাখুন, ফোন হারালে এগুলোই কাজে আসবে। পরিবারের সদস্যদের ডিভাইসে লগইন করে থাকলে কাজ শেষে লগআউট করুন, নইলে সতর্কতা এলেও বোঝা যাবে না সেটি নিজের লগইন কি না। সতর্কতা বার্তা পেলে প্রথমে নিজের সাম্প্রতিক লগইনের কথা মনে করুন — নতুন ফোন, ব্রাউজার বা ভ্রমণের কারণে এমন বার্তা আসতে পারে; মিল না পেলে দেরি না করে পাসওয়ার্ড বদলে সব ডিভাইস থেকে লগআউট করুন।',
    ],
    en: [
      'Along with turning on alerts, check that the recovery email and phone number are up to date; an old number makes recovering the account hard. Write the two-step verification backup codes on paper and keep them in a safe place; they are what helps if the phone is lost. If you log in on a device belonging to a family member, log out when finished, otherwise an alert cannot be told apart from your own login. When an alert arrives, first recall your own recent logins — a new phone, browser or travel can cause such a message; if it does not match, change the password without delay and log out from all devices.',
    ],
  },
  'calculate-number-days-between-two-dates': {
    bn: [
      'একটি উদাহরণে বিষয়টি পরিষ্কার হয়: ছুটি যদি ১০ জানুয়ারি থেকে ১৫ জানুয়ারি পর্যন্ত হয় এবং দুই প্রান্তের দিনই ছুটির মধ্যে পড়ে, তাহলে ছুটি ছয় দিন; কিন্তু শুধু তারিখের পার্থক্য ধরলে পাঁচ দিন পাওয়া যায়। কোন হিসাবটি লাগবে তা কাজের ধরন অনুযায়ী ঠিক করুন — বয়স, চাকরির মেয়াদ বা সুদের হিসাবে সাধারণত পার্থক্য, আর অনুষ্ঠান বা কোর্সের দিন গুনতে দুই প্রান্তসহ হিসাব। Excel-এ কর্মদিবস গুনতে ছুটির তালিকা আলাদা করে দিলে সরকারি ছুটিও বাদ দেওয়া যায়। সরকারি নোটিশ বা আইনি সময়সীমার ক্ষেত্রে গণনার নিয়ম নোটিশের ভাষাতেই থাকে; সন্দেহ হলে সংশ্লিষ্ট অফিসে জেনে নেওয়াই নিরাপদ, কারণ এক দিনের ভুলেই আবেদন বাতিল হতে পারে।',
    ],
    en: [
      'An example makes this clear: if leave runs from 10 January to 15 January and both end days fall inside the leave, the leave is six days; but taking only the date difference gives five days. Decide which count you need by the kind of task — age, length of service or interest usually uses the difference, while counting event or course days includes both ends. In Excel, giving a separate holiday list when counting working days also excludes public holidays. For government notices or legal deadlines, the counting rule is in the wording of the notice itself; if in doubt, asking the office concerned is safest, because a one-day error can cancel an application.',
    ],
  },
  'how-is-pearl-formed': {
    bn: [
      'কেনার সময় বিক্রেতাকে জিজ্ঞেস করুন মুক্তাটি প্রাকৃতিক, চাষ করা, নাকি কৃত্রিম — চাষ করা মুক্তাই বাজারে স্বাভাবিক, কিন্তু কৃত্রিম মুক্তাকে আসল বলে বিক্রি করা প্রতারণা। আসল মুক্তার পৃষ্ঠে হালকা অনিয়ম থাকতে পারে এবং আলোয় এর উজ্জ্বলতা গভীর মনে হয়; কাচ বা প্লাস্টিকের তৈরি মুক্তা সাধারণত অতিরিক্ত নিখুঁত ও হালকা হয়। মালা হিসেবে পরলে সুতো দুর্বল হয়ে গেলে মুক্তা ছড়িয়ে পড়তে পারে, তাই মাঝে মাঝে গিঁট ও সুতোর অবস্থা পরীক্ষা করুন। সুগন্ধি, চুলের স্প্রে ও ঘাম মুক্তার ক্ষতি করে বলে সাজের শেষে মুক্তা পরুন এবং খুলে নরম কাপড়ে মুছে আলাদা বাক্সে রাখুন। দামি মুক্তা কিনলে রসিদে ধরন লিখিয়ে নিন।',
    ],
    en: [
      'When buying, ask the seller whether the pearl is natural, cultured, or imitation — cultured pearls are normal in the market, but selling an imitation pearl as real is fraud. A real pearl surface can have slight irregularities and its lustre looks deep in light; glass or plastic pearls are usually too perfect and light. Worn as a necklace, a weakened string can scatter the pearls, so check the knots and string from time to time. Perfume, hair spray and sweat damage pearls, so put pearls on last when dressing and, after removing them, wipe with a soft cloth and keep them in a separate box. For an expensive pearl, have the type written on the receipt.',
    ],
  },
  'remove-mould-bathroom': {
    bn: [
      'ছত্রাক বারবার ফিরে এলে শুধু পরিষ্কার করে লাভ নেই, আর্দ্রতার উৎস বন্ধ করতে হবে: পাইপের লিক, দেয়ালে পানি চুইয়ে পড়া, বা বাতাস চলাচলের অভাব — কোনটি কারণ তা খুঁজুন। গোসলের পর এক্সহস্ট ফ্যান কিছুক্ষণ চালিয়ে রাখুন বা জানালা খুলে দিন, আর ভেজা তোয়ালে বাথরুমে ঝুলিয়ে রাখবেন না। সিলিকনের জোড়ে কালো দাগ গভীরে বসে গেলে পুরোনো সিলিকন তুলে নতুন করে লাগানোই স্থায়ী সমাধান। পরিষ্কারের সময় জানালা খুলে বাতাস চলাচল রাখুন এবং ব্লিচ অন্য পরিষ্কারকের সঙ্গে মেশাবেন না। ভাড়া বাসায় দেয়াল বা পাইপের সমস্যা থাকলে বাড়িওয়ালাকে লিখিতভাবে জানান, যাতে মেরামতের দায়িত্ব পরিষ্কার থাকে।',
    ],
    en: [
      'If mould keeps returning, cleaning alone does not help; the moisture source must be stopped: a leaking pipe, water seeping through the wall, or lack of ventilation — find which one is the cause. Run the exhaust fan for a while after bathing or open a window, and do not leave wet towels hanging in the bathroom. If black spots have settled deep into the silicone joint, removing the old silicone and applying new is the lasting solution. Keep ventilation open while cleaning and never mix bleach with other cleaners. In a rented home with wall or pipe problems, inform the landlord in writing so responsibility for repair stays clear.',
    ],
  },
  'uncle-aunt-sponsor-study-abroad-instead-parents': {
    bn: [
      'টাকা উপহার হিসেবে এলে তার যাত্রাপথ পরিষ্কার রাখুন: কোন অ্যাকাউন্ট থেকে কোন অ্যাকাউন্টে, কবে এবং কী উদ্দেশ্যে এসেছে — ব্যাংক বিবরণীতে যেন তা বোঝা যায়। হঠাৎ বড় অঙ্ক জমা হলে ভিসা কর্মকর্তা উৎস জানতে চাইতে পারেন, তাই উপহারের ঘোষণা ও সম্পর্কের প্রমাণ আগেই গুছিয়ে রাখুন। আবেদনের সময়সীমা থেকে পিছিয়ে হিসাব করে টাকা জমা দিন, যাতে প্রয়োজনীয় সময় ধরে টাকা অ্যাকাউন্টে থাকে; শেষ মুহূর্তে জমা দিলে আবেদন পিছিয়ে যেতে পারে। অন্য দেশের ক্ষেত্রে নিয়ম আলাদা হতে পারে — কোথাও আত্মীয় স্পনসর গ্রহণযোগ্য, কোথাও নয় — তাই গন্তব্য দেশের অফিসিয়াল ভিসা নির্দেশনা ও বিশ্ববিদ্যালয়ের আন্তর্জাতিক অফিস থেকে লিখিতভাবে নিশ্চিত হোন।',
    ],
    en: [
      'If money arrives as a gift, keep its path clear: from which account to which account, when, and for what purpose — the bank statement should show this. A sudden large deposit can make a visa officer ask about the source, so organise the gift declaration and proof of relationship in advance. Count backwards from the application deadline when depositing, so the money stays in the account for the required period; a last-moment deposit can push the application back. Rules for other countries can differ — a relative sponsor is accepted in some places and not in others — so confirm in writing from the official visa guidance of the destination country and the university international office.',
    ],
  },
  'remove-stains-clothes': {
    bn: [
      'কাপড়ের ধরন অনুযায়ী সতর্কতা বদলায়: রেশম ও পশমে শক্ত রাসায়নিক বা গরম পানি ক্ষতি করতে পারে, তাই এসব কাপড়ে প্রথমে লুকানো অংশে পরীক্ষা করুন এবং সন্দেহ হলে ড্রাই ক্লিনারের পরামর্শ নিন। হলুদ বা তরকারির দাগে রোদে শুকালে দাগ হালকা হয়; কাদার দাগ ভেজা অবস্থায় ঘষবেন না, শুকিয়ে ঝেড়ে তারপর ধুয়ে নিন। ঘামের দাগ জমে গেলে ধোয়ার আগে কিছুক্ষণ ভিজিয়ে রাখলে ভালো ফল পাওয়া যায়। দাগ পুরোপুরি না উঠলে ড্রায়ার বা ইস্ত্রির তাপ দেবেন না, কারণ তাপে দাগ স্থায়ী হয়ে যায়। কোন দাগ কীসের, তা ড্রাই ক্লিনারকে জানালে তিনি সঠিক পদ্ধতি বেছে নিতে পারেন।',
    ],
    en: [
      'Caution changes with fabric type: strong chemicals or hot water can damage silk and wool, so test on a hidden part first with such fabrics and, if in doubt, ask a dry cleaner. Turmeric or curry stains lighten when dried in sunlight; do not rub a mud stain while wet — let it dry, brush it off, then wash. Sweat stains that have built up respond better if the garment is soaked for a while before washing. If a stain has not fully come out, do not apply dryer or iron heat, because heat makes the stain permanent. Telling the dry cleaner what caused the stain lets them choose the right method.',
    ],
  },
  'ransomware-protect-myself': {
    bn: [
      'বাড়ির ব্যবহারকারীর জন্য সবচেয়ে কার্যকর অভ্যাস হলো গুরুত্বপূর্ণ ছবি ও নথির একটি অনুলিপি এমন জায়গায় রাখা যা সবসময় কম্পিউটারের সঙ্গে যুক্ত থাকে না — যেমন আলাদা ড্রাইভ বা ক্লাউডের সংস্করণ ইতিহাস। অপরিচিত ইমেইলের সংযুক্তি খোলার আগে প্রেরকের ঠিকানা মিলিয়ে দেখুন; চালান বা চাকরির প্রস্তাবের ছদ্মবেশে ক্ষতিকর ফাইল আসতে পারে। কেউ ফোন করে দূর থেকে কম্পিউটারের নিয়ন্ত্রণ চাইলে তা দেবেন না, পরিচিত প্রতিষ্ঠানের নাম বললেও নয়। আক্রমণ হলে সময় ও লক্ষণ লিখে রাখুন, আক্রান্ত ডিভাইস নেটওয়ার্ক থেকে আলাদা করুন এবং ব্যাংক বা গুরুত্বপূর্ণ অ্যাকাউন্টের পাসওয়ার্ড অন্য নিরাপদ ডিভাইস থেকে বদলে নিন। মুক্তিপণ দিলেও ফাইল ফেরতের নিশ্চয়তা থাকে না।',
    ],
    en: [
      'For a home user, the most effective habit is keeping a copy of important photos and documents somewhere not permanently connected to the computer — such as a separate drive or cloud version history. Before opening an unfamiliar email attachment, check the sender address; harmful files can arrive disguised as invoices or job offers. If someone phones asking for remote control of your computer, do not give it, even if they name a familiar organisation. If attacked, note the time and symptoms, disconnect the affected device from the network, and change bank and important account passwords from another safe device. Even paying the ransom does not guarantee the files return.',
    ],
  },
  'bcs-preliminary-pattern': {
    bn: [
      'প্রস্তুতির পরিকল্পনায় দুর্বল বিষয় আলাদা করে চিহ্নিত করুন: মডেল টেস্টের ফল দেখে কোন বিষয়ে নম্বর কম আসছে তা বের করে সেই বিষয়ে বাড়তি সময় দিন, তবে শক্তিশালী বিষয়ের অনুশীলন একেবারে বন্ধ করবেন না। বিগত বছরের প্রশ্ন সমাধান করলে প্রশ্নের ধরন ও গভীরতা বোঝা যায়, কিন্তু হুবহু একই প্রশ্ন আসবে এমন আশা করবেন না। সপ্তাহে অন্তত একটি পূর্ণ মডেল টেস্ট আসল পরীক্ষার মতো সময় মেপে দিন এবং ভুলগুলো বিষয় অনুযায়ী সাজিয়ে পরের সপ্তাহের পড়া ঠিক করুন। পরীক্ষার হলে সহজ প্রশ্ন আগে শেষ করে কঠিন প্রশ্নে ফিরে আসার কৌশল আগে থেকেই অনুশীলন করুন। প্রিলিমিনারির পড়া লিখিত পরীক্ষার ভিত্তিও তৈরি করে, তাই মুখস্থের পাশাপাশি ধারণা পরিষ্কার রাখুন।',
    ],
    en: [
      'In the preparation plan, mark weak subjects separately: use model test results to find where marks are being lost and give that subject extra time, without stopping practice in strong subjects altogether. Solving past years questions shows the type and depth of questions, but do not expect the exact same questions to return. Take at least one full model test a week timed like the real exam, and arrange the mistakes by subject to plan the next week of study. Practise in advance the exam-hall strategy of finishing easy questions first and returning to hard ones. Preliminary study also builds the base for the written exam, so keep concepts clear alongside memorisation.',
    ],
  },
  'how-to-know-website-safe': {
    bn: [
      'অনলাইনে কেনাকাটার ক্ষেত্রে বিক্রেতার নাম, ঠিকানা ও ফেরতের নীতি আছে কি না দেখুন; শুধু সামাজিক মাধ্যমের পাতা থাকলে অগ্রিম টাকা পাঠানোর আগে সতর্ক হোন। অ্যাপের ক্ষেত্রে অফিসিয়াল অ্যাপ স্টোর থেকে নামিয়ে নিন এবং ডেভেলপারের নাম মিলিয়ে দেখুন, কারণ একই রকম নামে নকল অ্যাপ থাকতে পারে। কোনো ওয়েবসাইট অস্বাভাবিক বড় ছাড় বা তাড়াহুড়ো করে সিদ্ধান্ত নিতে চাপ দিলে সেটি সতর্ক সংকেত। কার্ডের তথ্য দেওয়ার আগে ঠিকানাটি নিজে লিখে ঢুকেছেন কি না নিশ্চিত হোন এবং পেমেন্টের পর ব্যাংকের বার্তা মিলিয়ে দেখুন। সন্দেহ হলে কেনাকাটা থামিয়ে প্রতিষ্ঠানের অফিসিয়াল নম্বরে ফোন করে যাচাই করুন।',
    ],
    en: [
      'For online shopping, check whether the seller name, address and return policy are present; if only a social media page exists, be careful before sending advance money. For apps, download from the official app store and match the developer name, because look-alike fake apps can exist. A website offering an unusually large discount or pressuring a hurried decision is a warning sign. Before entering card details, make sure you typed the address yourself, and match the bank message after payment. If in doubt, stop the purchase and verify by phoning the organisation on its official number.',
    ],
  },
  'convert-pdf-word': {
    bn: [
      'রূপান্তরের পর নথিটির গঠন ঠিক করুন: শিরোনামগুলোতে হেডিং স্টাইল, তালিকায় সঠিক নম্বর এবং টেবিলের সারি-কলাম মিলিয়ে নিলে পরে সম্পাদনা সহজ হয়। বাংলা লেখায় যুক্তাক্ষর ও মাত্রা ভেঙে গেছে কি না বিশেষভাবে দেখুন, কারণ স্ক্যান করা বাংলা নথিতে OCR ভুল বেশি হয়। ফাইল বড় হলে ছবির আকার কমিয়ে নিন, তবে পড়ার স্পষ্টতা যেন না কমে। শুধু কয়েকটি শব্দ বদলাতে হলে পুরো নথি রূপান্তর না করে PDF সম্পাদকের ছোট সংশোধনই যথেষ্ট হতে পারে। সম্পাদনা শেষে আবার PDF বানিয়ে পাঠালে অন্য ডিভাইসেও লেখার সাজ একই থাকে। গোপন নথি অজানা ওয়েবসাইটে তুলবেন না।',
    ],
    en: [
      'After conversion, fix the document structure: apply heading styles to titles, correct list numbering, and align table rows and columns, which makes later editing easier. In Bangla text, check especially whether conjunct letters and the matra line have broken, because OCR errors are common in scanned Bangla documents. If the file is large, reduce image sizes without losing reading clarity. If only a few words need changing, a small correction in a PDF editor may be enough instead of converting the whole document. After editing, exporting back to PDF keeps the layout the same on other devices. Do not upload confidential documents to unknown websites.',
    ],
  },
  'phone-lost-stolen-bangladesh': {
    bn: [
      'SIM বদলি নেওয়ার সময় পরিচয়পত্র সঙ্গে রাখুন এবং নতুন SIM চালু হলে মোবাইল ব্যাংকিং ও গুরুত্বপূর্ণ অ্যাকাউন্টে আবার লগইন করে দেখুন সব ঠিক আছে কি না। পুরোনো ফোনে লগইন থাকা ইমেইল ও সামাজিক মাধ্যমের অ্যাকাউন্ট অন্য ডিভাইস থেকে সব সেশন বন্ধ করে নতুন পাসওয়ার্ড দিন। ফোনের বাক্স বা কেনার রসিদে IMEI লেখা থাকে; এগুলো বাড়িতে সংরক্ষণ করলে GD করতে সুবিধা হয়। অপরিচিত কেউ টাকার বিনিময়ে ফোন ফেরত দেওয়ার কথা বললে একা দেখা করতে যাবেন না, পুলিশকে জানান। ভবিষ্যতের জন্য স্ক্রিন লক, ফাইন্ড মাই সুবিধা ও নিয়মিত ব্যাকআপ চালু রাখুন, যাতে ফোন হারালেও তথ্য হারিয়ে না যায়।',
    ],
    en: [
      'Carry your ID card when taking a replacement SIM, and once the new SIM is active, log in again to mobile banking and important accounts to confirm everything is in order. For email and social media accounts that were logged in on the old phone, close all sessions from another device and set new passwords. The IMEI is written on the phone box or purchase receipt; keeping these at home makes filing a GD easier. If a stranger offers to return the phone for money, do not go to meet them alone — inform the police. For the future, keep screen lock, Find My features and regular backups switched on, so losing the phone does not mean losing your information.',
    ],
  },
  'govt-job-age-limit': {
    replaceIndex: 3,
    bn: [
      'বয়স গণনার একটি উদাহরণ দেখুন: ধরুন কোনো সার্কুলারে বলা আছে নির্দিষ্ট তারিখে প্রার্থীর বয়স সর্বোচ্চ সীমার মধ্যে থাকতে হবে। তাহলে আবেদনের দিন আপনি সীমার মধ্যে থাকলেও ওই নির্দিষ্ট তারিখে সীমা পেরিয়ে গেলে আবেদন গ্রহণযোগ্য হবে না; আবার নির্দিষ্ট তারিখে সীমার মধ্যে থাকলে আবেদনের দিন বয়স কিছুটা বেশি হলেও সমস্যা নাও হতে পারে। তাই সার্কুলার পড়ার সময় প্রথমেই গণনার তারিখটি খুঁজে বের করে নিজের জন্মতারিখের সঙ্গে মিলিয়ে দেখুন। কোনো পদের ক্ষেত্রে ব্যতিক্রম বা আলাদা সীমা থাকলে তা সেই পদের সার্কুলারেই লেখা থাকে — অন্যের মুখে শোনা তথ্যের ওপর ভরসা না করে বিজ্ঞপ্তিটি নিজে পড়ুন। জন্মতারিখে গরমিল থাকলে সংশোধনে সময় লাগে বলে আগেভাগে মিলিয়ে রাখুন।',
    ],
    en: [
      'Consider an example of age counting: suppose a circular states that on a specified date the candidate age must be within the maximum limit. Then even if you are within the limit on the application day, crossing it by that specified date makes the application unacceptable; conversely, being within the limit on the specified date can be fine even if you are slightly older on the application day. So when reading a circular, first find the counting date and match it against your date of birth. If a post has an exception or a different limit, it is written in that post circular — read the notice yourself instead of relying on hearsay. A date-of-birth mismatch takes time to correct, so reconcile it early.',
    ],
  },
  'combine-two-scholarships': {
    bn: [
      'দুটি বৃত্তির হিসাব একটি তালিকায় সাজান: কোনটি টিউশন ফি, কোনটি থাকা-খাওয়া, কোনটি বিমান ভাড়া বা বইয়ের খরচ দিচ্ছে — একই খরচ দুই জায়গা থেকে এলে সেটি জানানো বাধ্যতামূলক হতে পারে। বিশ্ববিদ্যালয়ের নিজস্ব ফি ছাড়ের সঙ্গে বাইরের বৃত্তি একসঙ্গে চলবে কি না, তা আর্থিক সহায়তা দপ্তরে লিখিতভাবে জেনে নিন। বৃত্তি নবায়নের শর্তও পড়ুন; ফলাফল বা উপস্থিতির শর্ত না মানলে পরের বছর বৃত্তি বন্ধ হয়ে যেতে পারে। দুই প্রদানকারীকেই লিখিতভাবে জানিয়ে উত্তর সংরক্ষণ করুন, যাতে পরে প্রশ্ন উঠলে প্রমাণ দেখাতে পারেন। সন্দেহ থাকলে টাকা গ্রহণের আগেই জিজ্ঞেস করা নিরাপদ।',
    ],
    en: [
      'Arrange the two scholarships in one list: which pays tuition, which living costs, which airfare or books — if the same cost comes from two places, declaring it may be compulsory. Ask the financial aid office in writing whether the fee waiver of the university itself can run together with an outside scholarship. Also read the renewal conditions; failing a result or attendance condition can stop the scholarship the next year. Inform both providers in writing and keep the replies, so you can show proof if questioned later. If in doubt, asking before accepting the money is safest.',
    ],
  },
  'get-bin-vat-registration-online': {
    bn: [
      'নিবন্ধনের পর নিয়মিত দায়িত্বগুলোর একটি ক্যালেন্ডার বানিয়ে রাখুন: রিটার্ন জমার তারিখ, বিক্রির চালান সংরক্ষণ এবং ক্রয়-বিক্রয়ের হিসাব মিলিয়ে রাখা। ব্যবসার বার্ষিক লেনদেন বাড়তে থাকলে কোন সীমা অতিক্রম করলে নিবন্ধনের ধরন বদলাবে, তা আগেই জেনে রাখুন, যাতে হঠাৎ জরিমানার মুখে পড়তে না হয়। ব্যাংক হিসাব, ট্রেড লাইসেন্স নবায়ন বা বড় ক্রেতার সঙ্গে কাজের সময় BIN চাওয়া হতে পারে, তাই সনদের অনুলিপি হাতের কাছে রাখুন। হিসাবরক্ষণে ভুল হলে নিজে লুকিয়ে না রেখে VAT অফিস বা অভিজ্ঞ পরামর্শকের সাহায্য নিন। নিয়ম ও ফরম সময়ে সময়ে বদলায়, তাই আবেদন ও রিটার্নের আগে অফিসিয়াল পোর্টালের চলতি নির্দেশনা দেখে নিন।',
    ],
    en: [
      'After registration, make a calendar of the regular duties: return filing dates, keeping sales invoices, and reconciling purchase and sales accounts. As annual turnover grows, learn in advance which threshold changes the type of registration, so you do not suddenly face a fine. A BIN may be asked for a bank account, trade licence renewal or work with a large buyer, so keep a copy of the certificate at hand. If accounting goes wrong, take help from the VAT office or an experienced adviser instead of hiding it. Rules and forms change from time to time, so check the current instructions on the official portal before applying and filing returns.',
    ],
  },
};
