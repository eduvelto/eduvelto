// Eduvelto — Job & Admission Prep (owner order 28 Nov 2026, 10:23).
//
// HONEST SCOPE: the owner asked for "100%", but the bank state makes
// full content completeness impossible today, so this module builds
// the maximum honest version and says plainly what is missing:
//
//  1. QUIZ COMPETITION — already built (free quiz engine: 10 unique
//     shuffled questions, timer, instant result + explanations —
//     src/lib/freeQuiz.ts + src/pages/FreeQuizPage.tsx). NOT rebuilt
//     here; it is linked from /jobs and /admissions instead.
//  2. STRUCTURE — Job categories already exist in full
//     (src/lib/jobExams.ts: BCS, Bank, Primary, NTRCA, grades 11–20,
//     ministries, defence incl. Police/Army). The gap was ADMISSION:
//     ADMISSION_STRUCTURE below adds DU (Ka/Kha/Ga), Medical &
//     Dental, Nursing & Midwifery (BNMC — the first VERIFIED pattern,
//     29 Nov 2026, circular 7 Jan 2026; see src/lib/nursingAdmission.ts),
//     Engineering (BUET, RUET, CUET, KUET — the combined CKRUET
//     test no longer runs: from 2025-26 each of RUET, CUET and
//     KUET holds its own test, owner decision 5 Dec 2026),
//     GST cluster and the
//     Agriculture cluster, unit- and subject-wise. DU Ka is the second
//     VERIFIED pattern (5 Dec 2026, DU Science Unit circular 2025-26;
//     see src/pages/AdmissionUnitPage.tsx DuKaPatternSection and the DU
//     bank SHOW-DOC). Units + subjects
//     are NAVIGATION LABELS ONLY — no marks, no timing, no questions
//     are invented for them; every unit's patternStatus is
//     'unverified' until checked against the official circular
//     (Nursing and DU Ka are the exceptions: verified, see above).
//     (NU keeps its own verified hub and is NOT in this structure.)
//  3. RECENT & MOST REPEATED — from the bank ONLY, and only what is
//     already published in the public bundle: the 35 owner-verified
//     BCS English questions (Batch 1, published 22 Nov 2026) PLUS
//     the 173 verified 46th BCS Preliminary PYQs (exam 26 Apr 2024,
//     Set-02), published to the bundle 28 Nov 2026 — 208 in total.
//     Nothing is scraped from the web; no unverified question is
//     added. Year is null for the Batch-1 questions (the published
//     batch records no exam year, so none is guessed); the PYQs
//     carry their recorded year, 2024.
//  4. SYLLABUS-BASED EXAM ENGINE — syllabusMockPlan() derives the
//     pattern ONLY from the verified JOB_RULES_CONFIGS
//     (src/lib/jobExams.ts): BCS 50th (200 marks, 120 min, −0.50),
//     Bank (100, 60 min, −0.25 verified), Primary (90, 90 min,
//     −0.25 verified), NTRCA 18th (100, 60 min, −0.25). The owner's
//     shorthand ("BCS Bangla 35, English 35…") is NEVER used — the
//     real BCS prelim is 200 marks with the verified split. The
//     19th NTRCA pattern is UNRESOLVED, so ntrca resolves to the
//     last-verified 18th config and says so. Unknown slugs return
//     null — never a guessed pattern. The engine serves questions
//     ONLY from the bundled verified pool: BCS now has verified
//     questions in all 10 subjects (English 66, Bangla 31, Bangladesh
//     Affairs 29, International Affairs 19, Computer & ICT 15,
//     General Science 14, Ethics 10, Geography 9, Mathematics 8,
//     Mental Ability 7); every other exam's subjects have 0, and the
//     UI must say so honestly ("এই বিষয়ে যাচাইকৃত প্রশ্ন এখনো নেই")
//     instead of serving drafts. NO full mock is publishable on
//     verified questions alone — fullMockPossible is false for every
//     exam. Runnable SECTION mocks (29 Nov 2026): every BCS subject
//     whose verified serving pool holds at least 10 questions gets
//     one — English 30, Bangla 30, Bangladesh Affairs 25,
//     International Affairs 15, Computer & ICT 15, General Science
//     10, Ethics 10 — each at the official pace (36 s/question) with
//     the verified negative marking (−0.50). Geography (9),
//     Mathematics (8) and Mental Ability (7) have too few verified
//     questions for a real section mock, so they get none; Bank,
//     Primary and NTRCA have 0 verified questions in every subject,
//     so they get none. Every mock is labelled practice only.
//
// BANK STATE — 29 Nov 2026 SNAPSHOT, not current totals (draft
// banks recounted 18 Dec 2026: Job 17,929 + Admission 11,963 in
// banks/; see banks/README.md). BANK_STATE below still describes
// the Nov verified/serving subset the public bundle is built from.
// (recounted 29 Nov 2026 from the cleaned bank
// banks/job-questions-drafts — 7,878 total after the 30-question
// audit cleanup; supersedes the 28 Nov owner-brief figures, which
// predate the landing shuffle fixes):
// Job VERIFIED 1,208 + 130 fixed, NEEDS-FIX 1 (JOBQ-J813),
// NEEDS-REVIEW 6,539 (incl. 1,534 mirror PYQ drafts); Admission
// 977 reviewed, 0 verified, 0 PYQ.
// (The landing README says 133 after-fix; the file recount finds
// 132 — one counted twice there. The recount is the authority.)

import { jobRulesConfig, type JobRulesConfig } from './jobExams';
import type { PublicBcsQuestion } from './publicBcsEnglish';
import type { PublicBcsPyqQuestion } from './publicBcsPyq';

/* ------------------------------------------------------------------ */
/* Admission structure (navigation only — no patterns, no questions)   */
/* ------------------------------------------------------------------ */

export type AdmissionPatternStatus = 'unverified' | 'verified';

export interface AdmissionUnit {
  /** URL slug: /admissions/<institution>/<unit>. */
  slug: string;
  bn: string;
  en: string;
  /** Subject labels for this unit's navigation — names only. */
  subjectsBn: string[];
  subjectsEn: string[];
  patternStatus: AdmissionPatternStatus;
  /** Official admission site for this unit (23 Dec 2026 audit fix:
   * the structure had no official-URL field at all, so the hub
   * could not link readers to the authority). Only hosts already
   * cited in repo data (admissionUnitData source lines / news
   * sourceUrls) are used — never a guessed URL. */
  officialUrl: string;
  officialNameBn: string;
  officialNameEn: string;
}

export interface AdmissionInstitution {
  slug: string;
  bn: string;
  en: string;
  units: AdmissionUnit[];
}

const UNVERIFIED: AdmissionPatternStatus = 'unverified';
const VERIFIED: AdmissionPatternStatus = 'verified';

export const ADMISSION_STRUCTURE: AdmissionInstitution[] = [
  {
    slug: 'du',
    bn: 'ঢাকা বিশ্ববিদ্যালয়',
    en: 'University of Dhaka',
    units: [
      {
        slug: 'ka',
        bn: 'ক ইউনিট (বিজ্ঞান)',
        en: 'Ka Unit (Science)',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'জীববিজ্ঞান', 'বাংলা', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Bangla', 'English'],
        patternStatus: VERIFIED,
        officialUrl: 'https://admission.eis.du.ac.bd',
        officialNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল',
        officialNameEn: 'Dhaka University admission portal',
      },
      {
        slug: 'kha',
        bn: 'খ ইউনিট (মানবিক)',
        en: 'Kha Unit (Arts & Social Sciences)',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Bangla', 'English', 'General Knowledge'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://admission.eis.du.ac.bd',
        officialNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল',
        officialNameEn: 'Dhaka University admission portal',
      },
      {
        slug: 'ga',
        bn: 'গ ইউনিট (ব্যবসায় শিক্ষা)',
        en: 'Ga Unit (Business Studies)',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'হিসাববিজ্ঞান', 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা', 'ফিন্যান্স, ব্যাংকিং ও বীমা', 'মার্কেটিং'],
        subjectsEn: ['Bangla', 'English', 'Accounting', 'Business Organisation & Management', 'Finance, Banking & Insurance', 'Marketing'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://admission.eis.du.ac.bd',
        officialNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল',
        officialNameEn: 'Dhaka University admission portal',
      },
    ],
  },
  // RU / CU / JU added 23 Dec 2026 (Worker 5): the three
  // universities had reader guides (thinGuideEnrichment ru/cu/ju)
  // and map markers but NO structure entry, so no unit page ever
  // rendered and the map cards linked back to the hub itself.
  // Unit names + subject labels only (navigation, patternStatus
  // UNVERIFIED — no marks/timing/seats are stated here):
  // - RU A/B/C: store.ts unit labels + 2025-26/2026-27 circular
  //   summaries (admission.ru.ac.bd); B and C subject lists are the
  //   union of the business/non-business and science/non-science
  //   papers, so a candidate sits only part of the list — the
  //   unit page's unverified notice says to check the circular.
  // - CU A/B/B1/B2/C/D/D1: store.ts unit/subject labels, unit set
  //   confirmed by the 2026-27 schedule in src/lib/news.ts
  //   (tests 29 Jan-8 Feb 2027, admission.cu.ac.bd).
  // - JU A/B/C/C1/D/E/IBA-JU: 2026-27 circular as reported by
  //   TBS News 17 Nov 2026 (seven units, subject lists per unit;
  //   E list is the union of business/non-business papers) and
  //   src/lib/news.ts (admission.juniv.edu).
  {
    slug: 'ru',
    bn: 'রাজশাহী বিশ্ববিদ্যালয়',
    en: 'University of Rajshahi',
    units: [
      { slug: 'a', bn: 'A ইউনিট (মানবিক)', en: 'A Unit (Humanities)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'], subjectsEn: ['Bangla', 'English', 'General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.ru.ac.bd', officialNameBn: 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'University of Rajshahi admission website' },
      { slug: 'b', bn: 'B ইউনিট (ব্যবসায় শিক্ষা ও IBA)', en: 'B Unit (Business Studies & IBA)', subjectsBn: ['বাংলা', 'ইংরেজি', 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা', 'হিসাববিজ্ঞান', 'ফিন্যান্স, ব্যাংকিং ও বীমা / উৎপাদন ও বিপণন', 'সাধারণ জ্ঞান', 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)'], subjectsEn: ['Bangla', 'English', 'Business Organisation & Management', 'Accounting', 'Finance, Banking & Insurance / Production & Marketing', 'General Knowledge', 'Information & Communication Technology (ICT)'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.ru.ac.bd', officialNameBn: 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'University of Rajshahi admission website' },
      { slug: 'c', bn: 'C ইউনিট (বিজ্ঞান)', en: 'C Unit (Science)', subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)', 'গণিত', 'জীববিজ্ঞান', 'বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'], subjectsEn: ['Physics', 'Chemistry', 'Information & Communication Technology (ICT)', 'Mathematics', 'Biology', 'Bangla', 'English', 'General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.ru.ac.bd', officialNameBn: 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'University of Rajshahi admission website' },
    ],
  },
  {
    slug: 'cu',
    bn: 'চট্টগ্রাম বিশ্ববিদ্যালয়',
    en: 'University of Chittagong',
    units: [
      { slug: 'a', bn: 'A ইউনিট (বিজ্ঞান)', en: 'A Unit (Science)', subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'উচ্চতর গণিত', 'জীববিজ্ঞান', 'ইংরেজি'], subjectsEn: ['Physics', 'Chemistry', 'Higher Mathematics', 'Biology', 'English'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'b', bn: 'B ইউনিট (কলা ও মানববিদ্যা)', en: 'B Unit (Arts & Humanities)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'], subjectsEn: ['Bangla', 'English', 'General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'b1', bn: 'B1 উপ-ইউনিট (নাট্যকলা, চারুকলা ও সংগীত)', en: 'B1 Sub-unit (Drama, Fine Arts & Music)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'], subjectsEn: ['Bangla', 'English', 'General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'b2', bn: 'B2 উপ-ইউনিট (আরবি, ইসলামিক স্টাডিজ ও পালি)', en: 'B2 Sub-unit (Arabic, Islamic Studies & Pali)', subjectsBn: ['বাংলা', 'ইংরেজি', 'আরবি', 'ইসলামিক স্টাডিজ', 'পালি', 'সাধারণ জ্ঞান'], subjectsEn: ['Bangla', 'English', 'Arabic', 'Islamic Studies', 'Pali', 'General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'c', bn: 'C ইউনিট (ব্যবসায় প্রশাসন)', en: 'C Unit (Business Administration)', subjectsBn: ['ইংরেজি', 'বিশ্লেষণী দক্ষতা', 'সমস্যা সমাধানের দক্ষতা'], subjectsEn: ['English', 'Analytical Skill', 'Problem Solving Skill'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'd', bn: 'D ইউনিট (সমাজবিজ্ঞান ও আইন)', en: 'D Unit (Social Sciences & Law)', subjectsBn: ['বাংলা', 'ইংরেজি', 'বিশ্লেষণী দক্ষতা', 'সাধারণ জ্ঞান', 'গণিত', 'অর্থনীতি'], subjectsEn: ['Bangla', 'English', 'Analytical Ability', 'General Knowledge', 'Mathematics', 'Economics'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
      { slug: 'd1', bn: 'D1 উপ-ইউনিট (শারীরিক শিক্ষা)', en: 'D1 Sub-unit (Physical Education)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান', 'খেলাধুলা ও শারীরিক শিক্ষা'], subjectsEn: ['Bangla', 'English', 'General Knowledge', 'Sports & Physical Education'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.cu.ac.bd', officialNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', officialNameEn: 'University of Chittagong admission portal' },
    ],
  },
  {
    slug: 'ju',
    bn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়',
    en: 'Jahangirnagar University',
    units: [
      { slug: 'a', bn: 'A ইউনিট (গাণিতিক ও পদার্থবিষয়ক অনুষদ ও IIT)', en: 'A Unit (Mathematical & Physical Sciences and IIT)', subjectsBn: ['বাংলা', 'ইংরেজি', 'গণিত', 'পদার্থবিজ্ঞান', 'রসায়ন', 'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)'], subjectsEn: ['Bangla', 'English', 'Mathematics', 'Physics', 'Chemistry', 'Information & Communication Technology (ICT)'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'b', bn: 'B ইউনিট (সমাজবিজ্ঞান ও আইন)', en: 'B Unit (Social Sciences & Law)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ গণিত', 'সাধারণ জ্ঞান', 'বিশ্লেষণী দক্ষতা'], subjectsEn: ['Bangla', 'English', 'General Mathematics', 'General Knowledge', 'Logical Analysis'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'c', bn: 'C ইউনিট (কলা ও মানবিকী, আইন)', en: 'C Unit (Arts & Humanities, Law)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান', 'বিভাগ-সংশ্লিষ্ট বিষয়'], subjectsEn: ['Bangla', 'English', 'General Knowledge', 'Department-related subjects'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'c1', bn: 'C1 ইউনিট (নাটক ও নাট্যতত্ত্ব, চারুকলা)', en: 'C1 Unit (Drama & Dramatics, Fine Arts)', subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান', 'বিভাগ-সংশ্লিষ্ট বিষয়'], subjectsEn: ['Bangla', 'English', 'General Knowledge', 'Department-related subjects'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'd', bn: 'D ইউনিট (জীববিজ্ঞান অনুষদ)', en: 'D Unit (Biological Sciences)', subjectsBn: ['বাংলা', 'ইংরেজি', 'বুদ্ধিমত্তা', 'রসায়ন', 'জীববিজ্ঞান'], subjectsEn: ['Bangla', 'English', 'Intelligence', 'Chemistry', 'Biology'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'e', bn: 'E ইউনিট (বিজনেস স্টাডিজ অনুষদ)', en: 'E Unit (Business Studies)', subjectsBn: ['বাংলা', 'ইংরেজি', 'হিসাববিজ্ঞান', 'ব্যবস্থাপনা', 'গণিত', 'বিশ্লেষণী দক্ষতা', 'ব্যবসায়-সংশ্লিষ্ট সাধারণ জ্ঞান'], subjectsEn: ['Bangla', 'English', 'Accounting', 'Management', 'Mathematics', 'Analytical Ability', 'Business-related General Knowledge'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
      { slug: 'iba-ju', bn: 'IBA-JU ইউনিট', en: 'IBA-JU Unit', subjectsBn: ['বাংলা', 'ইংরেজি', 'গাণিতিক দক্ষতা ও IQ', 'সাম্প্রতিক বিষয় ও বিশ্লেষণী দক্ষতা'], subjectsEn: ['Bangla', 'English', 'Mathematical Aptitude & IQ', 'Current Affairs & Analytical Skills'], patternStatus: UNVERIFIED, officialUrl: 'https://admission.juniv.edu', officialNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি ওয়েবসাইট', officialNameEn: 'Jahangirnagar University admission website' },
    ],
  },
  {
    slug: 'medical',
    bn: 'মেডিকেল ও ডেন্টাল',
    en: 'Medical & Dental',
    units: [
      {
        slug: 'mbbs',
        bn: 'MBBS ভর্তি পরীক্ষা',
        en: 'MBBS Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'ইংরেজি', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Physics', 'Chemistry', 'Biology', 'English', 'General Knowledge'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://dgme.teletalk.com.bd',
        officialNameBn: 'DGME টেলিটক পোর্টাল',
        officialNameEn: 'DGME Teletalk portal',
      },
      {
        slug: 'bds',
        bn: 'BDS (ডেন্টাল) ভর্তি পরীক্ষা',
        en: 'BDS (Dental) Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'জীববিজ্ঞান', 'ইংরেজি', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Physics', 'Chemistry', 'Biology', 'English', 'General Knowledge'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://dgme.teletalk.com.bd',
        officialNameBn: 'DGME টেলিটক পোর্টাল',
        officialNameEn: 'DGME Teletalk portal',
      },
    ],
  },
  {
    slug: 'nursing',
    bn: 'নার্সিং ও মিডওয়াইফারি',
    en: 'Nursing & Midwifery',
    units: [
      {
        slug: 'bsc',
        bn: 'বিএসসি ইন নার্সিং ভর্তি পরীক্ষা',
        en: 'BSc in Nursing Admission Test',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'গণিত', 'জীববিজ্ঞান', 'পদার্থবিজ্ঞান', 'রসায়ন', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Bangla', 'English', 'Mathematics', 'Biology', 'Physics', 'Chemistry', 'General Knowledge'],
        patternStatus: VERIFIED,
        officialUrl: 'https://www.bnmc.gov.bd/',
        officialNameBn: 'বাংলাদেশ নার্সিং ও মিডওয়াইফারি কাউন্সিল (BNMC)',
        officialNameEn: 'Bangladesh Nursing and Midwifery Council (BNMC)',
      },
      {
        slug: 'diploma',
        bn: 'ডিপ্লোমা ইন নার্সিং ও মিডওয়াইফারি ভর্তি পরীক্ষা',
        en: 'Diploma in Nursing & Midwifery Admission Test',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'গণিত', 'সাধারণ বিজ্ঞান', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Bangla', 'English', 'Mathematics', 'General Science', 'General Knowledge'],
        patternStatus: VERIFIED,
        officialUrl: 'https://www.bnmc.gov.bd/',
        officialNameBn: 'বাংলাদেশ নার্সিং ও মিডওয়াইফারি কাউন্সিল (BNMC)',
        officialNameEn: 'Bangladesh Nursing and Midwifery Council (BNMC)',
      },
    ],
  },
  {
    slug: 'engineering',
    bn: 'ইঞ্জিনিয়ারিং',
    en: 'Engineering',
    units: [
      {
        slug: 'buet',
        bn: 'BUET ভর্তি পরীক্ষা',
        en: 'BUET Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://buet.ac.bd',
        officialNameBn: 'বুয়েটের অফিসিয়াল ওয়েবসাইট',
        officialNameEn: 'BUET official website',
      },
      {
        slug: 'ruet',
        bn: 'RUET ভর্তি পরীক্ষা',
        en: 'RUET Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'English'],
        patternStatus: VERIFIED,
        officialUrl: 'https://admission.ruet.ac.bd',
        officialNameBn: 'RUET ভর্তি সাইট',
        officialNameEn: 'RUET admission site',
      },
      {
        slug: 'cuet',
        bn: 'CUET ভর্তি পরীক্ষা',
        en: 'CUET Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'English'],
        patternStatus: VERIFIED,
        officialUrl: 'https://admissioncuet.ac.bd',
        officialNameBn: 'চুয়েট ভর্তি সাইট',
        officialNameEn: 'CUET admission site',
      },
      {
        slug: 'kuet',
        bn: 'KUET ভর্তি পরীক্ষা',
        en: 'KUET Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'English'],
        patternStatus: VERIFIED,
        officialUrl: 'https://admission.kuet.ac.bd',
        officialNameBn: 'KUET ভর্তি সাইট',
        officialNameEn: 'KUET admission site',
      },
    ],
  },
  {
    slug: 'gst',
    bn: 'GST (গুচ্ছ)',
    en: 'GST (Cluster)',
    units: [
      {
        slug: 'a',
        bn: 'A ইউনিট (বিজ্ঞান)',
        en: 'A Unit (Science)',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'জীববিজ্ঞান', 'বাংলা', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Bangla', 'English'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://gstadmission.ac.bd/',
        officialNameBn: 'GST গুচ্ছ ভর্তি পোর্টাল',
        officialNameEn: 'GST cluster admission portal',
      },
      {
        slug: 'b',
        bn: 'B ইউনিট (মানবিক)',
        en: 'B Unit (Humanities)',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'সাধারণ জ্ঞান'],
        subjectsEn: ['Bangla', 'English', 'General Knowledge'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://gstadmission.ac.bd/',
        officialNameBn: 'GST গুচ্ছ ভর্তি পোর্টাল',
        officialNameEn: 'GST cluster admission portal',
      },
      {
        slug: 'c',
        bn: 'C ইউনিট (ব্যবসায় শিক্ষা)',
        en: 'C Unit (Business Studies)',
        subjectsBn: ['বাংলা', 'ইংরেজি', 'হিসাববিজ্ঞান', 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা'],
        subjectsEn: ['Bangla', 'English', 'Accounting', 'Business Organisation & Management'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://gstadmission.ac.bd/',
        officialNameBn: 'GST গুচ্ছ ভর্তি পোর্টাল',
        officialNameEn: 'GST cluster admission portal',
      },
    ],
  },
  {
    slug: 'agriculture',
    bn: 'কৃষি (গুচ্ছ)',
    en: 'Agriculture (Cluster)',
    units: [
      {
        slug: 'agriculture',
        bn: 'কৃষি গুচ্ছ ভর্তি পরীক্ষা',
        en: 'Agriculture Cluster Admission Test',
        subjectsBn: ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'জীববিজ্ঞান', 'ইংরেজি'],
        subjectsEn: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'],
        patternStatus: UNVERIFIED,
        officialUrl: 'https://acas.admissions.com.bd',
        officialNameBn: 'কৃষি গুচ্ছ (ACAS) ভর্তি সাইট',
        officialNameEn: 'Agriculture cluster (ACAS) admission site',
      },
    ],
  },
];

export function admissionUnitByRoute(
  institution: string,
  unit: string,
): { institution: AdmissionInstitution; unit: AdmissionUnit } | null {
  const inst = ADMISSION_STRUCTURE.find((i) => i.slug === institution);
  if (!inst) return null;
  const u = inst.units.find((x) => x.slug === unit);
  if (!u) return null;
  return { institution: inst, unit: u };
}

/** Render a number with Bengali digits in Bangla copy (site
 *  convention — see the bnDigits helpers in globalSearch/liveExam).
 *  The '.' decimal separator stays, matching the guides ("০.৫০"). */
export function bnDigits(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/* ------------------------------------------------------------------ */
/* Bundled verified-question availability (the ONLY servable pool)     */
/* ------------------------------------------------------------------ */

/** Verified questions the public bundle can serve, keyed by exam
 *  slug + the rulesConfig subject's English name. BCS has verified
 *  questions in all 10 subjects: the 35 Batch-1 English questions
 *  plus the 173 verified 46th BCS Preliminary PYQs (31 of them
 *  English, so English totals 66). Every other exam's subjects
 *  are 0. STATIC counts (Phase 3, 29 Nov 2026): the question
 *  arrays themselves moved to the lazy JSON chunks
 *  (public/verified-questions/, loaded by
 *  src/lib/verifiedQuestionChunks.ts), so this module no longer
 *  imports them — the counts are pinned by test against the
 *  canonical TS pool and the generated chunks. */
export const BUNDLED_VERIFIED_BY_SUBJECT: Record<string, Record<string, number>> = {
  bcs: {
    'Bangla Language & Literature': 31,
    'English Language & Literature': 66,
    'Bangladesh Affairs': 29,
    'International Affairs': 19,
    'Geography, Environment & Disaster Management': 9,
    'General Science': 14,
    'Computer & ICT': 15,
    'Mathematical Reasoning': 8,
    'Mental Ability': 7,
    'Ethics, Values & Good Governance': 10,
  },
};

export function bundledVerifiedCount(examSlug: string, subjectNameEn: string): number {
  return BUNDLED_VERIFIED_BY_SUBJECT[examSlug]?.[subjectNameEn] ?? 0;
}

/* ------------------------------------------------------------------ */
/* Syllabus-based exam engine                                          */
/* ------------------------------------------------------------------ */

export interface SyllabusSubjectPlan {
  nameBn: string;
  nameEn: string;
  /** Official marks for this subject (verified pattern). */
  marks: number;
  /** Verified questions the bundle can serve for this subject. */
  verifiedAvailable: number;
  /** True when the subject cannot run at all yet. */
  hasNoVerifiedQuestions: boolean;
  /** Verified questions still missing for a full mock
   *  (marks − verifiedAvailable, floored at 0). */
  shortfall: number;
}

export interface SectionMockPlan {
  subjectNameEn: string;
  subjectNameBn: string;
  /** Questions served: the largest multiple of 5 in the serving
   *  pool, capped at 30 (English 30 of 35, Bangla 30 of 31,
   *  Bangladesh Affairs 25 of 29, International 15 of 19, ICT 15
   *  of 15, General Science 10 of 14, Ethics 10 of 10). */
  questionCount: number;
  /** Minutes at the official pace (120 min / 200 Q = 36 s/Q);
   *  every served size is a multiple of 5, so this is whole. */
  timeMinutes: number;
  negativeMarking: number;
  /** Verified questions in the serving pool (see
   *  SECTION_MOCK_POOLS). */
  poolSize: number;
  /** Official marks of this section (verified pattern) — shown
   *  next to the mock so the coverage is honest. */
  sectionMarks: number;
}

/** A question a section mock can serve: a Batch-1 question or a
 *  46th BCS PYQ. Both shapes carry id, questionText, options
 *  (letter + text), correctLetter and explanation. */
export type MockQuestion = PublicBcsQuestion | PublicBcsPyqQuestion;

/** Serving-pool SIZES for the runnable BCS section mocks, keyed by
 *  the rulesConfig subject's English name. STATIC counts (Phase 3):
 *  the question arrays live in the lazy JSON chunks, so the plan
 *  derives mocks from these sizes — pinned by test against the
 *  canonical TS pool and the generated chunks. English serves the
 *  35 owner-verified Batch-1 questions ONLY (the existing mock's
 *  pool, unchanged); every other subject serves its verified 46th
 *  BCS Preliminary PYQ pool. */
export const SECTION_MOCK_POOL_SIZES: Record<string, number> = {
  'English Language & Literature': 35,
  'Bangla Language & Literature': 31,
  'Bangladesh Affairs': 29,
  'International Affairs': 19,
  'Computer & ICT': 15,
  'General Science': 14,
  'Ethics, Values & Good Governance': 10,
};

export interface SyllabusMockPlan {
  examSlug: string;
  rules: JobRulesConfig;
  subjects: SyllabusSubjectPlan[];
  totalMarks: number;
  questionCount: number;
  timeMinutes: number;
  negativeMarking: number | null;
  negativeMarkingVerified: boolean;
  /** False for every exam today — no exam has all subjects covered
   *  by verified questions, so no full mock is publishable. */
  fullMockPossible: boolean;
  /** Verified questions still missing across all subjects for a
   *  full mock (sum of per-subject shortfalls) — the honest gap. */
  fullMockShortfall: number;
  /** The first runnable mock, or null when no subject has enough
   *  verified questions. Kept for callers that need one mock. */
  sectionMock: SectionMockPlan | null;
  /** Every runnable section mock, in official subject order. */
  sectionMocks: SectionMockPlan[];
  /** e.g. '18th' for NTRCA — the 19th pattern is unresolved. */
  applicableCycle: string | null;
}

/** The verified-pattern mock plan for an exam, or null when the
 *  exam has no verified pattern (unknown slug — never guessed). */
export function syllabusMockPlan(examSlug: string): SyllabusMockPlan | null {
  const rules = jobRulesConfig(examSlug);
  if (!rules) return null;
  const subjects: SyllabusSubjectPlan[] = rules.subjects.map((s) => {
    const verifiedAvailable = bundledVerifiedCount(examSlug, s.nameEn);
    return {
      nameBn: s.nameBn,
      nameEn: s.nameEn,
      marks: s.marks,
      verifiedAvailable,
      hasNoVerifiedQuestions: verifiedAvailable === 0,
      shortfall: Math.max(0, s.marks - verifiedAvailable),
    };
  });
  const totalMarks = rules.subjects.reduce((sum, s) => sum + s.marks, 0);
  // Runnable section mocks (BCS only — every other exam's subjects
  // have 0 verified questions). RULE: a subject gets a mock when
  // its serving pool holds at least 10 verified questions; the mock
  // serves the largest multiple of 5 in the pool, capped at 30, at
  // the official pace (36 s/question). Geography (9), Mathematics
  // (8) and Mental Ability (7) are below the floor, so they get
  // none — the table still shows their real verified counts.
  const sectionMocks: SectionMockPlan[] = [];
  if (examSlug === 'bcs' && rules.negativeMarking !== null) {
    for (const subject of subjects) {
      const poolSize = SECTION_MOCK_POOL_SIZES[subject.nameEn];
      if (!poolSize || poolSize < 10) continue;
      const questionCount = Math.min(30, Math.floor(poolSize / 5) * 5);
      sectionMocks.push({
        subjectNameEn: subject.nameEn,
        subjectNameBn: subject.nameBn,
        questionCount,
        timeMinutes: Math.round((questionCount * 36) / 60),
        negativeMarking: rules.negativeMarking,
        poolSize,
        sectionMarks: subject.marks,
      });
    }
  }
  return {
    examSlug,
    rules,
    subjects,
    totalMarks,
    questionCount: rules.questionCount ?? 0,
    timeMinutes: rules.timeMinutes ?? 0,
    negativeMarking: rules.negativeMarking,
    negativeMarkingVerified: rules.negativeMarkingVerified,
    fullMockPossible: subjects.every((s) => s.verifiedAvailable >= s.marks),
    fullMockShortfall: subjects.reduce((sum, s) => sum + s.shortfall, 0),
    sectionMock: sectionMocks[0] ?? null,
    sectionMocks,
    applicableCycle: rules.applicableCycle,
  };
}

/** The four exams with a verified pattern (the engine's scope). */
export const SYLLABUS_MOCK_EXAMS = ['bcs', 'bank', 'primary-teacher', 'ntrca'] as const;

/* ------------------------------------------------------------------ */
/* Recent & Most Repeated — verified pool only (lazy chunks)           */
/* ------------------------------------------------------------------ */

// The 208-question collection (35 verified BCS English Batch-1 +
// 173 verified 46th BCS Preliminary PYQs) is NO LONGER built here:
// its questions live in the lazy per-subject JSON chunks
// (public/verified-questions/, loaded by
// src/lib/verifiedQuestionChunks.ts) and the bundle page
// (src/pages/RecentRepeatedPage.tsx) loads them on demand. This
// module keeps only the static total, pinned by test against the
// canonical TS pool and the generated chunks — pages that display
// the count (Jobs hub, mock page) must not pull the question
// arrays in.
/** Verified questions in the public bundle: 35 Batch-1 + 173 PYQs. */
export const RECENT_REPEATED_COUNT = 208;

/* ------------------------------------------------------------------ */
/* Honest coverage table (bank state from the owner brief)             */
/* ------------------------------------------------------------------ */

/** Bank state, recounted 29 Nov 2026 from the cleaned bank
 *  (banks/job-questions-drafts, 7,878; banks/admission-
 *  questions-drafts, 977 + 120 Nursing drafts = 1,097) — supersedes
 *  the 28 Nov owner-brief figures, which predate the landing shuffle
 *  fixes. The bundle serves far less (see
 *  BUNDLED_VERIFIED_BY_SUBJECT): that gap is the honest story. */
export const BANK_STATE = {
  jobVerified: 1208,
  jobFixed: 130,
  jobNeedsFix: 1,
  jobNeedsReview: 6539,
  /** Phase 4 mirror PYQ drafts (29 Nov 2026) inside jobNeedsReview:
   *  1,534 NEEDS-REVIEW questions extracted from third-party
   *  transcriptions of real papers (791 BCS 47th/45th/44th/43rd +
   *  769 Bank/NTRCA/Primary, minus 26 deleted in the 29 Nov audit
   *  cleanup) — NO official PYQ source exists for any of these
   *  exams, so every one is mirror-not-official and the owner
   *  verifies every key. 1,422 of them gained an AI-drafted
   *  explanation in the cleanup (marked ai-drafted-unverified);
   *  110 still carry none, so the practice-chunk generator keeps
   *  those 110 out until explanations are added during
   *  verification. */
  jobPyqMirrorDrafts: 1534,
  admissionReviewed: 1097,
  admissionVerified: 0,
  admissionPyq: 0,
  /** Verified 46th BCS Preliminary PYQs in the Firestore bank —
   *  published to the public bundle on 28 Nov 2026 as well (35
   *  Batch-1 + these 173 = 208). */
  bcs46thPyqInBank: 173,
} as const;
