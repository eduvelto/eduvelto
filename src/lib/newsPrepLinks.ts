// Eduvelto — preparation links advertised inside admission news
// (owner order 22 Dec 2026: admission news comments carry the
// preparation links, and the links are advertised inside the news).
//
// Every admission-category story shows a preparation box linking the
// matching Eduvelto question bank / note in the store, plus the
// admissions hub. The same links go in the Facebook first comment
// under the article link (see Eduvelto-Broadcast-System README).
// No counts, no common-question guarantee — honest wording only.

export interface NewsPrepLink {
  to: string;
  labelBn: string;
  labelEn: string;
}

const store = (slug: string, labelBn: string, labelEn: string): NewsPrepLink => ({
  to: `/store/${slug}`,
  labelBn,
  labelEn,
});

const DU_UNITS: NewsPrepLink[] = [
  store('dhaka-university-admission-question-bank-science', 'ঢাবি বিজ্ঞান ইউনিট প্রশ্নব্যাংক', 'DU Science Unit question bank'),
  store('dhaka-university-admission-question-bank-arts-law-social-sciences', 'ঢাবি কলা, আইন ও সামাজিক বিজ্ঞান ইউনিট প্রশ্নব্যাংক', 'DU Arts, Law & Social Sciences question bank'),
  store('dhaka-university-admission-question-bank-business-studies', 'ঢাবি ব্যবসায় শিক্ষা ইউনিট প্রশ্নব্যাংক', 'DU Business Studies question bank'),
  store('dhaka-university-admission-question-bank-fine-arts', 'ঢাবি চারুকলা ইউনিট প্রশ্নব্যাংক', 'DU Fine Arts question bank'),
  store('dhaka-university-admission-question-bank-iba', 'ঢাবি আইবিএ প্রশ্নব্যাংক', 'DU IBA question bank'),
];

const MEDICAL: NewsPrepLink[] = [
  store('medical-admission-question-bank', 'মেডিকেল ভর্তি প্রশ্নব্যাংক (MBBS/BDS)', 'Medical admission question bank (MBBS/BDS)'),
  store('medical-last-minute-note', 'মেডিকেল শেষ মুহূর্তের নোট', 'Medical last-minute note'),
];

const GST: NewsPrepLink[] = [
  store('gst-unit-a-science-admission-question-bank', 'গুচ্ছ A ইউনিট (বিজ্ঞান) প্রশ্নব্যাংক', 'GST Unit A (Science) question bank'),
  store('gst-admission-question-bank-unit-b', 'গুচ্ছ B ইউনিট (মানবিক) প্রশ্নব্যাংক', 'GST Unit B (Humanities) question bank'),
  store('gst-unit-c-business-admission-question-bank', 'গুচ্ছ C ইউনিট (ব্যবসায়) প্রশ্নব্যাংক', 'GST Unit C (Business) question bank'),
];

const BY_SLUG: Record<string, NewsPrepLink[]> = {
  'cuet-admission-test-23-january-2027': [
    store('cuet-admission-question-bank', 'চুয়েট ভর্তি প্রশ্নব্যাংক', 'CUET admission question bank'),
    store('buet-admission-question-bank', 'বুয়েট ভর্তি প্রশ্নব্যাংক', 'BUET admission question bank'),
  ],
  'hstu-admission-applications-open-23-december-2026': ['a', 'b', 'c', 'd', 'e'].map((u) =>
    store(`hstu-${u}-unit-admission-question-bank`, `হাবিপ্রবি ${u.toUpperCase()} ইউনিট প্রশ্নব্যাংক`, `HSTU Unit ${u.toUpperCase()} question bank`),
  ),
  'buet-admission-circular-2026-27': [
    store('buet-admission-question-bank', 'বুয়েট ভর্তি প্রশ্নব্যাংক', 'BUET admission question bank'),
  ],
  'dhaka-university-admission-tests-december-2026': DU_UNITS,
  'du-science-unit-test-12-december-2026': [
    store('dhaka-university-admission-question-bank-science', 'ঢাবি বিজ্ঞান ইউনিট প্রশ্নব্যাংক', 'DU Science Unit question bank'),
    store('dhaka-university-written-question-bank-unit-ka', 'ঢাবি বিজ্ঞান ইউনিট লিখিত প্রশ্নব্যাংক', 'DU Science Unit written question bank'),
  ],
  'du-iba-bba-first-phase-result-communication-assessment-2026': [
    store('dhaka-university-admission-question-bank-iba', 'ঢাবি আইবিএ প্রশ্নব্যাংক', 'DU IBA question bank'),
  ],
  'medical-admission-test-18-december-2026': MEDICAL,
  'medical-admission-no-deadline-extension': MEDICAL,
  'medical-admit-card-download-14-december-2026': MEDICAL,
  'medical-du-admission-tests-17-19-december-2026': [...MEDICAL, ...DU_UNITS.slice(0, 3)],
  'mbbs-bds-result-within-two-days-2026': MEDICAL,
  'mbbs-bds-admission-schedule-rescrutiny-2026-27': MEDICAL,
  'gst-cluster-application-dates-changed-2026': GST,
  'jahangirnagar-admission-deadline-extended-18-december-2026': ['a', 'b', 'c', 'c1', 'd', 'e'].map((u) =>
    store(`jahangirnagar-university-admission-question-bank-unit-${u}`, `জাবি ${u.toUpperCase()} ইউনিট প্রশ্নব্যাংক`, `JU Unit ${u.toUpperCase()} question bank`),
  ),
  'comilla-university-admission-2026-27': [
    store('cou-unit-a-science-admission-question-bank', 'কুমিল্লা বিশ্ববিদ্যালয় A ইউনিট প্রশ্নব্যাংক', 'CoU Unit A question bank'),
    store('cou-unit-b-arts-law-admission-question-bank', 'কুমিল্লা বিশ্ববিদ্যালয় B ইউনিট প্রশ্নব্যাংক', 'CoU Unit B question bank'),
    store('cou-unit-c-business-admission-question-bank', 'কুমিল্লা বিশ্ববিদ্যালয় C ইউনিট প্রশ্নব্যাংক', 'CoU Unit C question bank'),
  ],
  'chittagong-university-ward-quota-permanently-cancelled-2026': ['a', 'b', 'b1', 'b2', 'c', 'd', 'd1'].map((u) =>
    store(`chittagong-university-admission-question-bank-unit-${u}`, `চবি ${u.toUpperCase()} ইউনিট প্রশ্নব্যাংক`, `CU Unit ${u.toUpperCase()} question bank`),
  ),
  'chittagong-university-admission-2026-27': ['a', 'b', 'b1', 'b2', 'c', 'd', 'd1'].map((u) =>
    store(`chittagong-university-admission-question-bank-unit-${u}`, `চবি ${u.toUpperCase()} ইউনিট প্রশ্নব্যাংক`, `CU Unit ${u.toUpperCase()} question bank`),
  ),
  'sust-admission-2026-27': [
    store('sust-a-unit-admission-question-bank', 'শাবিপ্রবি A ইউনিট প্রশ্নব্যাংক', 'SUST Unit A question bank'),
    store('sust-b-unit-admission-question-bank', 'শাবিপ্রবি B ইউনিট প্রশ্নব্যাংক', 'SUST Unit B question bank'),
  ],
  'nu-masters-professional-merit-list-22-december-2026': [
    store('national-university-admission-question-bank-honours-science', 'জাতীয় বিশ্ববিদ্যালয় বিজ্ঞান প্রশ্নব্যাংক', 'National University Science question bank'),
    store('nu-humanities-arts-admission-question-bank', 'জাতীয় বিশ্ববিদ্যালয় মানবিক প্রশ্নব্যাংক', 'National University Humanities question bank'),
    store('nu-business-studies-admission-question-bank', 'জাতীয় বিশ্ববিদ্যালয় ব্যবসায় শিক্ষা প্রশ্নব্যাংক', 'National University Business Studies question bank'),
  ],
};

/** Fallback for admission roundups / school admission: hub + store. */
const FALLBACK: NewsPrepLink[] = [
  { to: '/admissions', labelBn: 'সব বিশ্ববিদ্যালয়ের ভর্তি তথ্য ও প্রস্তুতি', labelEn: 'All university admission info & preparation' },
  { to: '/store', labelBn: 'ভর্তি প্রস্তুতির প্রশ্নব্যাংক ও নোট', labelEn: 'Admission preparation question banks & notes' },
];

/**
 * Job-news preparation links (23 Dec 2026, Worker 3 audit):
 * Jobs-category stories previously got NO preparation box at
 * all, so a circular story dead-ended at the source link.
 * The specific exam hub is linked only when the slug itself
 * names that exam (bpsc-non-cadre before bcs/bpsc, so a
 * non-cadre story never lands on the BCS hub); every other
 * job story gets the jobs hub, the circulars list and the
 * common-subjects preparation — never a guessed exam/grade.
 */
const JOB_FALLBACK: NewsPrepLink[] = [
  { to: '/jobs', labelBn: 'চাকরি পরীক্ষার প্রস্তুতি', labelEn: 'Job exam preparation' },
  { to: '/jobs/circulars', labelBn: 'চাকরির বিজ্ঞপ্তি ও শেষ তারিখ', labelEn: 'Job circulars & deadlines' },
  { to: '/jobs/common', labelBn: 'কমন বিষয়ের প্রস্তুতি', labelEn: 'Common-subject preparation' },
];

function jobPrepLinks(slug: string): NewsPrepLink[] {
  const specific: NewsPrepLink | null = slug.includes('bpsc-non-cadre')
    ? { to: '/jobs/bpsc-non-cadre', labelBn: 'BPSC নন-ক্যাডার প্রস্তুতি', labelEn: 'BPSC non-cadre preparation' }
    : slug.includes('ntrca')
      ? { to: '/jobs/ntrca', labelBn: 'NTRCA শিক্ষক নিবন্ধন প্রস্তুতি', labelEn: 'NTRCA teacher registration preparation' }
      : slug.includes('primary-teacher')
        ? { to: '/jobs/primary-teacher', labelBn: 'প্রাথমিক শিক্ষক নিয়োগ প্রস্তুতি', labelEn: 'Primary teacher recruitment preparation' }
        : slug.includes('bangladesh-bank')
          ? { to: '/jobs/bank', labelBn: 'ব্যাংক চাকরির প্রস্তুতি', labelEn: 'Bank job preparation' }
          : slug.includes('bcs')
            ? { to: '/jobs/bcs', labelBn: 'বিসিএস প্রস্তুতি', labelEn: 'BCS preparation' }
            : null;
  return specific ? [specific, ...JOB_FALLBACK.slice(1)] : JOB_FALLBACK;
}

/**
 * Preparation links for a news story. Admission-category stories
 * always get links (specific bank when known, hub fallback
 * otherwise); Jobs-category stories get job-preparation links;
 * other categories get none.
 */
export function newsPrepLinks(slug: string, categoryEn: string): NewsPrepLink[] {
  if (categoryEn === 'Jobs') return jobPrepLinks(slug);
  if (categoryEn !== 'Admissions') return [];
  return BY_SLUG[slug] ?? FALLBACK;
}
