// Eduvelto — homepage SLIM data (GENERATED — DO NOT EDIT).
// Derived by scripts/generate-home-slim.mjs from lib/news.ts +
// lib/publicGuideMeta.ts — re-run after news/guide updates.
// HomePage (eager/prerendered) shows only these rows; the full
// 168 KB + 137 KB data files load with the lazy news/guide routes,
// keeping them out of the entry bundle. homeSlim.test.ts guards drift.
import type { PublicGuideCategory } from './publicGuideMeta';

export interface HomeNewsItem {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  date: string;
  headlineBn: string;
  headlineEn: string;
  summaryBn: string;
  summaryEn: string;
}

/** Latest 4 news stories, newest first (homepage News section). */
export const HOME_NEWS: HomeNewsItem[] = [
  { slug: 'du-science-unit-test-12-december-2026', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-11', headlineBn: 'ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের পরীক্ষা শনিবার, আসনপ্রতি লড়বে ৫৩ জন', headlineEn: 'Dhaka University Science Unit Test on Saturday; 53 Candidates per Seat', summaryBn: 'ঢাকা বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের বিজ্ঞান ইউনিটের ভর্তি পরীক্ষা শনিবার, ১২ ডিসেম্বর ২০২৬ অনুষ্ঠিত হবে। ১,৮৯১টি আসনের বিপরীতে আবেদন করেছে ৯৯,৮৮৯ জন — অর্থাৎ প্রতি আসনের জন্য লড়বে গড়ে ৫৩ জন পরীক্ষার্থী।', summaryEn: 'The University of Dhaka will hold its Science Unit admission test for the 2026-27 session on Saturday, 12 December 2026. A total of 99,889 candidates have applied for 1,891 seats — an average of about 53 candidates competing for every seat.' },
  { slug: 'government-school-admission-applications-close-lottery-2027', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-10', headlineBn: 'সরকারি স্কুলে ভর্তির আবেদন শেষ ১১ ডিসেম্বর, প্রথম শ্রেণির লটারি ১৫ ডিসেম্বর', headlineEn: 'Government School Admission Applications Close on 11 December; Class 1 Lottery on 15 December', summaryBn: '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন শেষ হচ্ছে ১১ ডিসেম্বর ২০২৬। প্রথম শ্রেণির আসন পূরণ হবে ১৫ ডিসেম্বরের ডিজিটাল লটারিতে, আর ঢাকার বাইরের সরকারি স্কুলগুলোতে ২য় থেকে ৯ম শ্রেণির ভর্তি পরীক্ষা হবে ১৭ থেকে ২৬ ডিসেম্বরের মধ্যে একই দিনে।', summaryEn: 'Online applications for admission to government schools for the 2027 academic year close on 11 December 2026. Class 1 seats will be filled through the digital lottery on 15 December, while government schools outside Dhaka will hold their Class 2 to 9 admission tests on one common day between 17 and 26 December.' },
  { slug: 'ntrca-teacher-circular-target-31-december-2026', categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-10', headlineBn: 'শিক্ষক নিয়োগের বিজ্ঞপ্তি ৩১ ডিসেম্বরের মধ্যে আসতে পারে, শূন্য পদ ৭৭,৭৯৯টি', headlineEn: 'Teacher Recruitment Circular May Come by 31 December; 77,799 Posts Vacant', summaryBn: 'বেসরকারি স্কুল, কলেজ ও মাদ্রাসায় শিক্ষক নিয়োগের নতুন বিজ্ঞপ্তি ৩১ ডিসেম্বর ২০২৬-এর মধ্যে প্রকাশিত হতে পারে বলে প্রতিবেদনে বলা হয়েছে। এমপিওভুক্ত প্রতিষ্ঠানে শূন্য পদের সংখ্যা দাঁড়িয়েছে ৭৭,৭৯৯টিতে, তবে চূড়ান্ত সিদ্ধান্ত শিক্ষা মন্ত্রণালয়ের অনুমোদনের ওপর নির্ভর করছে।', summaryEn: 'The new teacher recruitment circular for non-government schools, colleges and madrasas could be released by 31 December 2026, according to reports. Vacant posts in MPO-listed institutions stand at 77,799, but the final decision still depends on approval from the Ministry of Education.' },
  { slug: 'primary-teacher-vacancies-promotions-2026', categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-10', headlineBn: 'সরকারি প্রাথমিক বিদ্যালয়ে প্রায় ৪৮ হাজার শিক্ষক পদ শূন্য, পদোন্নতি শুরু', headlineEn: 'About 48,000 Teacher Posts Vacant in Government Primary Schools; Promotions Restarting', summaryBn: 'সরকারি প্রাথমিক বিদ্যালয়গুলোতে প্রায় ৪৮ হাজার শিক্ষক পদ শূন্য রয়েছে — এর মধ্যে ৩৬ হাজারের বেশি প্রধান শিক্ষকের এবং প্রায় ১২ হাজার সহকারী শিক্ষকের পদ। মন্ত্রী বলেছেন, আদালতের বাধা কেটে যাওয়ায় ২০১৭ সাল থেকে আটকে থাকা প্রধান শিক্ষক পদোন্নতির কাজ এখন চলছে।', summaryEn: 'About 48,000 teacher posts are vacant in Bangladesh’s government primary schools — more than 36,000 head teacher posts and about 12,000 assistant teacher posts. The minister says head teacher promotions, stalled since 2017, are now moving after court hurdles were cleared.' },
];

export interface HomeGuideItem {
  slug: string;
  path: string;
  titleBn: string;
  titleEn: string;
  category?: PublicGuideCategory;
  updatedAt: string;
}

/** Latest 6 guides by updatedAt (homepage Latest Updates merge). */
export const HOME_GUIDES: HomeGuideItem[] = [
  { slug: 'pdf-merge-guide', path: '/guides/pdf-merge-guide', titleBn: 'PDF ফাইল একত্র করার নিয়ম', titleEn: 'How to Merge PDF Files', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-split-guide', path: '/guides/pdf-split-guide', titleBn: 'PDF ভাগ করার নিয়ম', titleEn: 'How to Split a PDF File', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-to-word-guide', path: '/guides/pdf-to-word-guide', titleBn: 'PDF থেকে Word করার নিয়ম', titleEn: 'How to Convert PDF to Word', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'image-to-pdf-guide', path: '/guides/image-to-pdf-guide', titleBn: 'ছবি থেকে PDF বানানোর নিয়ম', titleEn: 'How to Turn Images into a PDF', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-to-jpg-guide', path: '/guides/pdf-to-jpg-guide', titleBn: 'PDF-এর পাতা JPG করার নিয়ম', titleEn: 'How to Convert PDF Pages to JPG', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-rotate-guide', path: '/guides/pdf-rotate-guide', titleBn: 'PDF-এর পাতা ঘোরানোর নিয়ম', titleEn: 'How to Rotate PDF Pages', category: 'pdf', updatedAt: '2026-12-06' },
];
