// Eduvelto — Book Reading Goal Calculator (generated tool, tools-generator batch 02, 3 Dec 2026).
//
// Pure arithmetic: total pages = books per year × average pages per book;
// pages per day = total pages ÷ 365; days per book = 365 ÷ books per year.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export const bookReadingGoalCalculatorSpec: GeneratedToolSpec = {
  slug: 'book-reading-goal-calculator',
  category: 'education',
  titleBn: 'বই পড়ার লক্ষ্য ক্যালকুলেটর',
  titleEn: 'Book Reading Goal Calculator',
  descriptionBn: 'বছরে কয়টি বই পড়তে চান, তা থেকে প্রতিদিন কত পৃষ্ঠা পড়তে হবে আর একটি বইয়ে কত দিন লাগবে, হিসাব করুন।',
  descriptionEn: 'Turn a yearly book goal into a daily habit: see how many pages to read each day and how long each book takes.',
  crumbBn: 'পড়ার লক্ষ্য',
  crumbEn: 'Reading Goal',
  relatedSlugs: ['reading-time-calculator', 'study-hours-planner', 'vocabulary-trainer'],
  icon: 'bookStar',
  keywords: [
    'book reading goal calculator', 'how many pages per day', 'books per year calculator',
    'reading challenge pages per day', 'বই পড়ার লক্ষ্য', 'বছরে কয়টি বই',
  ],
  sourceNote: {
    bn: 'শুধু গাণিতিক হিসাব — কোনো বাইরের তথ্য বা হার ব্যবহার করা হয় না।',
    en: 'Pure arithmetic — no external data or rates are used.',
  },
  fields: [
    {
      key: 'books',
      kind: 'number',
      label: { bn: 'বছরে কয়টি বই', en: 'Books per year' },
      min: 1,
      step: 1,
      defaultValue: 24,
    },
    {
      key: 'pages',
      kind: 'number',
      label: { bn: 'একটি বইয়ে গড় পৃষ্ঠা', en: 'Average pages per book' },
      min: 1,
      step: 1,
      defaultValue: 300,
    },
  ],
  example: { inputs: { books: 24, pages: 300 }, headline: '19.73' },
  compute: (inputs) => {
    const books = Number(inputs.books);
    const pages = Number(inputs.pages);
    if (!Number.isFinite(books) || !Number.isFinite(pages) || books <= 0 || books > 10000 || pages <= 0 || pages > 100000) {
      return {
        ok: false,
        error: {
          bn: 'বইয়ের সংখ্যা ও পৃষ্ঠা ঠিকভাবে বসান।',
          en: 'Enter the number of books and pages correctly.',
        },
      };
    }
    const totalPages = books * pages;
    const perDay = totalPages / 365;
    const daysPerBook = 365 / books;
    return {
      ok: true,
      headline: fmt(perDay),
      headlineLabel: { bn: 'প্রতিদিন পড়তে হবে (পৃষ্ঠা)', en: 'Pages to read per day' },
      tiles: [
        { label: { bn: 'বছরে মোট পৃষ্ঠা', en: 'Total pages per year' }, value: fmt(totalPages) },
        { label: { bn: 'প্রতিদিন', en: 'Per day' }, value: `${fmt(perDay)} পৃষ্ঠা` },
        { label: { bn: 'একটি বইয়ে সময়', en: 'Days per book' }, value: `${fmt(daysPerBook)} দিন` },
      ],
      note: {
        bn: `প্রতিদিন ${fmt(perDay)} পৃষ্ঠা করে পড়লে বছরে ${fmt(books)}টি বই শেষ হবে। একটি বইয়ে সময় লাগবে প্রায় ${fmt(daysPerBook)} দিন।`,
        en: `Reading ${fmt(perDay)} pages a day finishes ${fmt(books)} books in a year. Each book takes about ${fmt(daysPerBook)} days.`,
      },
      copyText: `${fmt(books)} books/year × ${fmt(pages)} pages = ${fmt(perDay)} pages per day`,
    };
  },
};
