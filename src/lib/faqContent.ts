// Eduvelto — site-wide FAQ content (Phase 3.1, 18 Dec 2026).
//
// Single source for the /faq page body (FaqPage renders these
// items verbatim) AND its FAQPage JSON-LD (src/lib/seo.ts builds
// the schema from the same items), so the structured data always
// matches the visible questions and answers word for word.
// Answers only what the site itself does — no counts, no invented
// claims. Tool-specific and admission-unit questions live on those
// pages; this page links to them instead of copying them.

export interface FaqContentItem {
  qBn: string;
  qEn: string;
  aBn: string;
  aEn: string;
}

export const FAQ_CONTENT: readonly FaqContentItem[] = [
  {
    qBn: 'Eduvelto কি সম্পূর্ণ বিনামূল্যে?',
    qEn: 'Is Eduvelto completely free?',
    aBn: 'মূল প্ল্যাটফর্ম — পাঠ, পরীক্ষা, লাইব্রেরি, অভিধান, টুল — বিনামূল্যে। শুধু ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF আলাদা করে কিনতে হয়, আর প্রশ্নপত্র বানানোর Pro সুবিধা (পরিষ্কার PDF, DOCX) পেইড।',
    aEn: "The core platform — lessons, exams, library, dictionary, tools — is free. Only the digital store's question-bank PDFs are bought separately, and the question-paper Pro features (clean PDF, DOCX) are paid.",
  },
  {
    qBn: 'অ্যাকাউন্ট ছাড়া কি ব্যবহার করা যায়?',
    qEn: 'Can I use it without an account?',
    aBn: 'হ্যাঁ, অনেক কিছু অ্যাকাউন্ট ছাড়াই দেখা যায় — হোমপেজ, টুল, অভিধান, খবর। তবে পাঠ পড়া ও পরীক্ষা দেওয়ার জন্য লগইন করতে হয়, যাতে আপনার অগ্রগতি ও ফলাফল সংরক্ষিত থাকে।',
    aEn: 'Yes, much of it works without an account — the homepage, tools, dictionary and news. But reading lessons and taking exams needs a login, so your progress and results are saved.',
  },
  {
    qBn: 'প্রশ্নপত্র বানানো কীভাবে কাজ করে?',
    qEn: 'How does the question paper maker work?',
    aBn: 'প্রশ্নপত্র জেনারেটরে বোর্ড, শ্রেণি, বিষয় ও অধ্যায় বেছে প্রশ্নপত্র বানানো যায়। ফ্রি ব্যবহারে মাসে ৩টি ওয়াটারমার্কযুক্ত পেপার পাওয়া যায়। একটি পরিষ্কার পেপার ৳৪৯, শিক্ষক মাসিক Pro ৳১৯৯। হাতে বানানো কাস্টম পেপারও ৳৪৯/পেপার — সেটি আমাদের টিম বানিয়ে দেয়।',
    aEn: 'In the question paper generator you pick a board, class, subject and chapter to build a paper. Free use gives 3 watermarked papers a month. One clean paper is ৳49, Teacher Monthly Pro is ৳199. A hand-built custom paper is also ৳49/paper — our team builds it.',
  },
  {
    qBn: 'স্টোর থেকে কিনবো কীভাবে?',
    qEn: 'How do I buy from the store?',
    aBn: 'পছন্দের PDF বেছে বিকাশ বা নগদ Send Money-তে পেমেন্ট করুন, তারপর TrxID জমা দিন। যাচাই শেষে ডাউনলোড লিংক দেওয়া হয়। কোনো সমস্যা হলে WhatsApp-এ লিখুন।',
    aEn: 'Pick a PDF, pay by bKash or Nagad Send Money, then submit the TrxID. After verification you get the download link. If anything goes wrong, write to us on WhatsApp.',
  },
  {
    qBn: 'লাইব্রেরিতে কী আছে?',
    qEn: 'What is in the library?',
    aBn: 'লাইব্রেরিতে শ্রেণিভিত্তিক প্রশ্নব্যাংক বই আছে — প্রতিটি বইয়ের প্রশ্ন পড়া যায়, বইয়ের PDF সাইটেই পড়তে হয়, ডাউনলোড করা যায় না। লাইব্রেরির বইগুলো Eduvelto-র নিজের তৈরি অনুশীলনী প্রশ্ন, কোনো বোর্ডের প্রশ্নপত্র নয়।',
    aEn: "The library holds class-wise question-bank books — you can read each book's questions, and the book PDF is read on the site itself, not downloaded. Library books are Eduvelto's own practice questions, not any board's question papers.",
  },
  {
    qBn: 'সার্টিফিকেট কি সরকারি?',
    qEn: 'Are the certificates government certificates?',
    aBn: 'না। Eduvelto-র সার্টিফিকেট (যেমন Speak সার্টিফিকেট ও প্রত্যয়নপত্র মেকারের সার্টিফিকেট) Eduvelto-র নিজের দেওয়া — এগুলো কোনো সরকারি বা একাডেমিক সার্টিফিকেট নয়।',
    aEn: "No. Eduvelto certificates (such as the Speak certificate and the testimonial certificate maker's certificate) are Eduvelto's own — they are not government or academic certificates.",
  },
  {
    qBn: 'প্রশ্নে ভুল থাকলে কী করবো?',
    qEn: 'What if a question has a mistake?',
    aBn: 'প্রশ্নে ভুল দেখলে সংশোধনের পরামর্শ পাঠান — যাচাইয়ের পর সঠিক সংশোধন গৃহীত হলে ৭ দিনের ফ্রি Pro সুবিধা দেওয়া হয়। ভুল প্রশ্নের উত্তর মুখস্থ করবেন না — সংশোধন না হওয়া পর্যন্ত প্রশ্নটি যাচাইয়ের অপেক্ষায় থাকে।',
    aEn: 'If you spot a mistake in a question, send a correction suggestion — if the correction is verified and accepted, you get 7 days of free Pro. Do not memorise a wrong question\'s answer — until it is fixed, the question waits for verification.',
  },
  {
    qBn: 'মোবাইলে অ্যাপ হিসেবে ব্যবহার করা যায়?',
    qEn: 'Can I use it as an app on my phone?',
    aBn: 'হ্যাঁ — সাইটটি মোবাইলে অ্যাপের মতো ইনস্টল করা যায়। অ্যাপ ইনস্টল / আপডেট পাতা থেকে ইনস্টল করুন।',
    aEn: 'Yes — the site can be installed on your phone like an app. Install it from the Install / update app page.',
  },
  {
    qBn: 'খবরের তথ্য কোথা থেকে আসে?',
    qEn: 'Where does the news information come from?',
    aBn: 'প্রতিটি খবরে উৎস ও তারিখ দেওয়া থাকে, যাতে আপনি নিজে যাচাই করতে পারেন। বিজ্ঞপ্তি, ফলাফল বা ভর্তির মতো গুরুত্বপূর্ণ তথ্য সিদ্ধান্ত নেওয়ার আগে সংশ্লিষ্ট কর্তৃপক্ষের অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন।',
    aEn: 'Every news item states its source and date, so you can check it yourself. Before acting on important information such as a circular, a result or an admission notice, confirm it against the relevant authority\'s official circular.',
  },
  {
    qBn: 'কোনো লিংক কাজ না করলে বা তথ্য পুরনো মনে হলে কী করবো?',
    qEn: 'What if a link does not work or information looks outdated?',
    aBn: 'পাতার লিংকসহ আমাদের লিখুন (ahmmizan23@gmail.com) — কোন অংশটি কাজ করছে না বা পুরনো মনে হচ্ছে তা জানালে যাচাই করে ঠিক করা হবে। সরকারি সেবার লিংক বদলে গেলে অফিসিয়াল ওয়েবসাইটে সেবার নাম দিয়ে খুঁজুন।',
    aEn: 'Write to us with the page link (ahmmizan23@gmail.com) — tell us which part does not work or looks outdated and it will be checked and fixed. If a government service link has moved, search for the service name on the official website.',
  },
  {
    qBn: 'আরও প্রশ্ন থাকলে?',
    qEn: 'More questions?',
    aBn: 'লিখুন: ahmmizan23@gmail.com — অথবা যোগাযোগ পাতার ফরমটি ব্যবহার করুন।\nEduvelto — Founder & CEO: Ali Hasan Mohammed Mizan',
    aEn: 'Write to: ahmmizan23@gmail.com — or use the form on the Contact page.\nEduvelto — Founder & CEO: Ali Hasan Mohammed Mizan',
  },
  {
    qBn: 'অভিধানে কোনো শব্দ না পেলে কী করবো?',
    qEn: 'What if a word is missing from the dictionary?',
    aBn: 'প্রথমে শব্দটির মূল রূপে খুঁজুন — বহুবচন বা অতীত রূপে খুঁজলে অনেক সময় পাওয়া যায় না। তবু না পেলে অভিধানের “নতুন শব্দ জমা দিন” পাতা থেকে শব্দটি ও যে বাক্যে পেয়েছেন তা পাঠান; অর্থ যাচাইয়ের পর শব্দটি যোগ করা হয়।',
    aEn: 'First search the base form of the word — a plural or past-tense form often finds nothing. If it is still missing, send the word and the sentence where you found it from the dictionary’s “Submit a Missing Word” page; the word is added after its meaning is checked.',
  },
  {
    qBn: 'খবর বা বিজ্ঞপ্তির তারিখ কীভাবে যাচাই করবো?',
    qEn: 'How do I check a news or circular date?',
    aBn: 'প্রতিটি খবরে উৎস ও তারিখ দেওয়া থাকে। আবেদন, ফি বা পরীক্ষার তারিখের মতো গুরুত্বপূর্ণ সিদ্ধান্তের আগে সংশ্লিষ্ট কর্তৃপক্ষের অফিসিয়াল বিজ্ঞপ্তি থেকে তারিখটি মিলিয়ে নিন, কারণ তারিখ বদলাতে পারে।',
    aEn: 'Every news item carries its source and date. Before an important decision such as an application, fee or exam date, match the date against the relevant authority’s official circular, because dates can change.',
  },
];

/** FAQPage JSON-LD from the shared items, in the page language —
 *  the same questions/answers FaqPage renders, nothing added. */
export function faqPageJsonLdFor(
  items: readonly FaqContentItem[],
  lang: string,
  canonical: string,
): Record<string, unknown> {
  const bn = lang === 'bn';
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    inLanguage: bn ? 'bn' : 'en',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: bn ? item.qBn : item.qEn,
      acceptedAnswer: { '@type': 'Answer', text: bn ? item.aBn : item.aEn },
    })),
  };
}
