// Store landing slugs + short titles, split from lib/storeLanding.ts
// so the homepage can link to product pages without downloading the
// full store catalogue in the entry bundle (PageSpeed, 16 Dec 2026).
// lib/storeLanding.ts re-exports these names; slugs stay single-source.

import type { StoreProductId } from './storePrices';

export interface StoreLandingMeta {
  slug: string;
  /** Short Bangla title (page H1 + SEO title base). */
  titleBn: string;
  /** Short English title (page H1 + SEO title base). */
  titleEn: string;
}

export const STORE_LANDING: Record<StoreProductId, StoreLandingMeta> = {
  p3: { slug: 'bcs-english-premium-question-bank', titleBn: 'বিসিএস ইংরেজি প্রশ্নব্যাংক', titleEn: 'BCS English Question Bank' },
  p5: { slug: 'essential-english-words', titleBn: 'IELTS ও বিসিএসের ইংরেজি শব্দ', titleEn: 'Essential English Words for IELTS & BCS' },
  p7: { slug: '90-day-study-planner', titleBn: '৯০ দিনের পড়ার পরিকল্পনা', titleEn: '90-Day Study Planner' },
  p8: { slug: 'chatgpt-prompts-for-exam-preparation', titleBn: 'পরীক্ষা প্রস্তুতির ChatGPT প্রম্পট', titleEn: 'ChatGPT Prompts for Exam Preparation' },
  p9: { slug: 'bangla-excel-hisab-template-pack', titleBn: 'বাংলা Excel হিসাব টেমপ্লেট প্যাক', titleEn: 'Bangla Excel Hisab Template Pack' },
  p10: { slug: 'primary-teacher-recruitment-question-bank', titleBn: 'প্রাইমারি শিক্ষক নিয়োগ প্রশ্নব্যাংক', titleEn: 'Primary Teacher Recruitment Question Bank' },
  p11: { slug: 'cv-template-pack', titleBn: 'সিভি টেমপ্লেট প্যাক', titleEn: 'CV Template Pack' },
  p12: { slug: 'grade-11-20-recruitment-question-bank', titleBn: '১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক', titleEn: 'Grade 11–20 Recruitment Question Bank' },
  p13: { slug: 'bcs-preliminary-question-bank', titleBn: 'বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক', titleEn: 'BCS Preliminary Question Bank' },
  p14: { slug: 'bank-recruitment-question-bank', titleBn: 'ব্যাংক নিয়োগ প্রশ্নব্যাংক', titleEn: 'Bank Recruitment Question Bank' },
  p15: { slug: 'ntrca-teacher-registration-question-bank', titleBn: 'এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক', titleEn: 'NTRCA Teacher Registration Question Bank' },
  p16: { slug: 'ministries-recruitment-question-bank', titleBn: 'মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক', titleEn: 'Ministries Recruitment Question Bank' },
  p17: { slug: 'dhaka-university-admission-question-bank-science', titleBn: 'ঢাবি ভর্তি প্রশ্নব্যাংক (বিজ্ঞান ইউনিট)', titleEn: 'Dhaka University Admission Bank (Science)' },
  p18: { slug: 'rajshahi-university-admission-question-bank-unit-a', titleBn: 'রাবি ভর্তি প্রশ্নব্যাংক (A ইউনিট)', titleEn: 'RU Admission Question Bank (Unit A)' },
  p19: { slug: 'chittagong-university-admission-question-bank-unit-b', titleBn: 'চবি ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'CU Admission Question Bank (Unit B)' },
  p20: { slug: 'jahangirnagar-university-admission-question-bank-unit-b', titleBn: 'জাবি ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'JU Admission Question Bank (Unit B)' },
  p21: { slug: 'gst-admission-question-bank-unit-b', titleBn: 'গুচ্ছ ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'GST Admission Question Bank (Unit B)' },
  p22: { slug: 'kuet-admission-question-bank', titleBn: 'কুয়েট ভর্তি প্রশ্নব্যাংক', titleEn: 'KUET Admission Question Bank' },
  p23: { slug: 'medical-admission-question-bank', titleBn: 'মেডিকেল ভর্তি প্রশ্নব্যাংক MBBS/BDS', titleEn: 'Medical Admission Question Bank MBBS/BDS' },
  p24: { slug: 'nursing-admission-question-bank-bsc', titleBn: 'নার্সিং ভর্তি প্রশ্নব্যাংক (BSc)', titleEn: 'Nursing Admission Question Bank (BSc)' },
  p25: { slug: 'national-university-admission-question-bank-honours-science', titleBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', titleEn: 'NU Admission Question Bank (Science)' },
  p26: { slug: 'bcs-written-question-bank', titleBn: 'বিসিএস লিখিত প্রশ্নব্যাংক', titleEn: 'BCS Written Question Bank' },
  p27: { slug: 'bank-written-question-bank-senior-officer', titleBn: 'ব্যাংক লিখিত প্রশ্নব্যাংক', titleEn: 'Bank Written Question Bank' },
  p28: { slug: 'ntrca-written-question-bank', titleBn: 'এনটিআরসিএ লিখিত প্রশ্নব্যাংক', titleEn: 'NTRCA Written Question Bank' },
  p29: { slug: 'dhaka-university-written-question-bank-unit-ka', titleBn: 'ঢাবি ক ইউনিট লিখিত প্রশ্নব্যাংক', titleEn: 'DU Written Question Bank (Unit Ka)' },
  p30: { slug: 'rajshahi-university-written-question-bank-unit-a-english', titleBn: 'রাবি লিখিত প্রশ্নব্যাংক (A ইউনিট)', titleEn: 'RU Written Question Bank (Unit A)' },
  p31: { slug: 'biam-foundation-teacher-recruitment-note', titleBn: 'বিয়াম শিক্ষক নিয়োগ নোট', titleEn: 'BIAM Teacher Recruitment Note' },
  p32: { slug: 'police-cadet-sub-inspector-note', titleBn: 'পুলিশ ক্যাডেট SI নিয়োগ নোট', titleEn: 'Police Cadet SI Recruitment Note' },
  p33: { slug: 'bangladesh-bank-assistant-director-note', titleBn: 'বাংলাদেশ ব্যাংক AD নিয়োগ নোট', titleEn: 'Bangladesh Bank AD Recruitment Note' },
  p34: { slug: 'current-recruitment-notes-bundle', titleBn: 'চলমান নিয়োগ নোট বান্ডল', titleEn: 'Current Recruitment Notes Bundle' },
  p35: { slug: 'acc-constable-office-support-note', titleBn: 'দুদক কনস্টেবল ও অফিস সহায়ক নোট', titleEn: 'ACC Constable & Office Support Note' },
  p36: { slug: 'sadharan-bima-office-assistant-note', titleBn: 'সাধারণ বীমা অফিস সহকারী নোট', titleEn: 'Sadharan Bima Office Assistant Note' },
  p37: { slug: 'brri-scientific-officer-audit-officer-note', titleBn: 'BRRI সাইন্টিফিক অফিসার নোট', titleEn: 'BRRI Scientific Officer Note' },
  p38: { slug: 'lged-surveyor-accountant-uda-note', titleBn: 'LGED সার্ভেয়ার ও হিসাবরক্ষক নোট', titleEn: 'LGED Surveyor & Accountant Note' },
  p39: { slug: 'ministry-of-land-surveyor-note', titleBn: 'ভূমি মন্ত্রণালয় সার্ভেয়ার নোট', titleEn: 'Ministry of Land Surveyor Note' },
  p40: { slug: 'brri-circular-02-recruitment-note', titleBn: 'BRRI বিজ্ঞপ্তি নং-০২ নোট', titleEn: 'BRRI Circular No. 02 Note' },
  p41: { slug: 'prime-ministers-office-directorate-recruitment-note', titleBn: 'প্রধানমন্ত্রীর কার্যালয় অধিদপ্তর নোট', titleEn: 'PMO Directorate Recruitment Note' },
  p42: { slug: 'bepza-recruitment-note', titleBn: 'বেপজা নিয়োগ নোট', titleEn: 'BEPZA Recruitment Note' },
  p43: { slug: 'postal-department-central-circle-recruitment-note', titleBn: 'ডাক বিভাগ কেন্দ্রীয় সার্কেল নোট', titleEn: 'Postal Central Circle Recruitment Note' },
  p44: { slug: 'acc-recruitment-note-december-2026', titleBn: 'দুদক নিয়োগ নোট (ডিসেম্বর ২০২৬)', titleEn: 'ACC Recruitment Note (December 2026)' },
  p45: { slug: 'bwdb-recruitment-note', titleBn: 'পানি উন্নয়ন বোর্ড নিয়োগ নোট', titleEn: 'BWDB Recruitment Note' },
  p46: { slug: 'medical-last-minute-note', titleBn: 'মেডিকেল শেষ মুহূর্তের নোট MBBS/BDS', titleEn: 'Medical Last-Minute Note MBBS/BDS' },
  p47: { slug: 'bbs-recruitment-note', titleBn: 'পরিসংখ্যান ব্যুরো (BBS) নিয়োগ নোট', titleEn: 'BBS Recruitment Note' },
  p48: { slug: 'bwdb-work-assistant-note', titleBn: 'BWDB ওয়ার্ক অ্যাসিস্ট্যান্ট নোট', titleEn: 'BWDB Work Assistant Note' },
  p49: { slug: 'dhaka-university-admission-question-bank-arts-law-social-sciences', titleBn: 'ঢাবি খ ইউনিট প্রশ্নব্যাংক', titleEn: 'DU Arts Unit Bank' },
  p50: { slug: 'dhaka-university-admission-question-bank-business-studies', titleBn: 'ঢাবি গ ইউনিট প্রশ্নব্যাংক', titleEn: 'DU Business Unit Bank' },
  p51: { slug: 'dhaka-university-admission-question-bank-fine-arts', titleBn: 'ঢাবি চারুকলা প্রশ্নব্যাংক', titleEn: 'DU Fine Arts Bank' },
  p52: { slug: 'dhaka-university-admission-question-bank-iba', titleBn: 'ঢাবি IBA প্রশ্নব্যাংক', titleEn: 'DU IBA Bank' },
  p53: { slug: 'chittagong-university-admission-question-bank-unit-a', titleBn: 'চবি A ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit A Bank' },
  p54: { slug: 'chittagong-university-admission-question-bank-unit-b1', titleBn: 'চবি B1 ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit B1 Bank' },
  p55: { slug: 'chittagong-university-admission-question-bank-unit-b2', titleBn: 'চবি B2 ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit B2 Bank' },
  p56: { slug: 'chittagong-university-admission-question-bank-unit-c', titleBn: 'চবি C ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit C Bank' },
  p57: { slug: 'chittagong-university-admission-question-bank-unit-d', titleBn: 'চবি D ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit D Bank' },
  p58: { slug: 'chittagong-university-admission-question-bank-unit-d1', titleBn: 'চবি D1 ইউনিট প্রশ্নব্যাংক', titleEn: 'CU Unit D1 Bank' },
};

/** Bare landing path by product id (no language prefix). */
export function storeLandingPathById(id: StoreProductId): string {
  return `/store/${STORE_LANDING[id].slug}`;
}
