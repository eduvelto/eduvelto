// Eduvelto — CGPA for every university, not only National University.
//
// Owner order (15 Dec 2026): "sudo nu kno? sob university ar jnno" —
// the calculator must serve all universities. Bangladeshi universities
// do not all grade alike, so each university below is mapped to the
// grading scale it actually publishes:
//
// - 'ugc': the UGC uniform 4.00 scale (A+ 4.00, A 3.75, A- 3.50,
//   B+ 3.25, B 3.00, B- 2.75, C+ 2.50, C 2.25, D 2.00, F 0.00),
//   recommended by the University Grants Commission for all public
//   and private universities from the 2006-07 session. Public
//   universities (Dhaka, Rajshahi, BUET, National University, ...)
//   and many private ones (East West, Daffodil, ...) use it.
// - 'north-american': A 4.00, A- 3.70, B+ 3.30, B 3.00, B- 2.70,
//   C+ 2.30, C 2.00, C- 1.70, D+ 1.30, D 1.00, F 0.00 — North South
//   University and Independent University, Bangladesh publish this.
// - 'brac': BRAC University (Fall 2020 onwards): A+ and A both 4.00,
//   then A- 3.70 ... D- 0.70, F 0.00.
// - 'aiub': American International University-Bangladesh, Grading
//   System V3 (from Spring 2016-2017): A+ 4.00, A 3.75, B+ 3.50,
//   B 3.25, C+ 3.00, C 2.75, D+ 2.50, D 2.25, F 0.00 (no minus
//   grades).
// - 'uiu': United International University: A 4.00, A- 3.67,
//   B+ 3.33, B 3.00, B- 2.67, C+ 2.33, C 2.00, C- 1.67, D+ 1.33,
//   D 1.00, F 0.00.
// - 'ulab': University of Liberal Arts Bangladesh: A+ and A both
//   4.00, A- 3.80, B+ 3.30, B 3.00, B- 2.80, C+ 2.50, C 2.20,
//   D 1.50, F 0.00.
//
// Universities not named individually are covered by the "other"
// entries, which let the student pick the scale their transcript
// uses. No university is silently assigned a scale that was not
// checked: named private universities above were verified against
// their published grading policies (15 Dec 2026); every other named
// university is a public university on the UGC uniform scale, and
// the UI tells students to check their transcript's grading key.

export type CgpaScaleId =
  | 'ugc'
  | 'north-american'
  | 'brac'
  | 'aiub'
  | 'uiu'
  | 'ulab';

export interface CgpaScale {
  id: CgpaScaleId;
  bn: string;
  en: string;
  /** Letter grade -> grade point, best first. */
  grades: ReadonlyArray<readonly [string, number]>;
}

export const CGPA_SCALES: Record<CgpaScaleId, CgpaScale> = {
  ugc: {
    id: 'ugc',
    bn: 'UGC স্কেল (A+ ৪.০০, A ৩.৭৫)',
    en: 'UGC scale (A+ 4.00, A 3.75)',
    grades: [
      ['A+', 4.0],
      ['A', 3.75],
      ['A-', 3.5],
      ['B+', 3.25],
      ['B', 3.0],
      ['B-', 2.75],
      ['C+', 2.5],
      ['C', 2.25],
      ['D', 2.0],
      ['F', 0.0],
    ],
  },
  'north-american': {
    id: 'north-american',
    bn: 'North American স্কেল (A ৪.০০, A− ৩.৭০)',
    en: 'North American scale (A 4.00, A- 3.70)',
    grades: [
      ['A', 4.0],
      ['A-', 3.7],
      ['B+', 3.3],
      ['B', 3.0],
      ['B-', 2.7],
      ['C+', 2.3],
      ['C', 2.0],
      ['C-', 1.7],
      ['D+', 1.3],
      ['D', 1.0],
      ['F', 0.0],
    ],
  },
  brac: {
    id: 'brac',
    bn: 'BRAC স্কেল (A+ ও A দুটোই ৪.০০)',
    en: 'BRAC scale (A+ and A both 4.00)',
    grades: [
      ['A+', 4.0],
      ['A', 4.0],
      ['A-', 3.7],
      ['B+', 3.3],
      ['B', 3.0],
      ['B-', 2.7],
      ['C+', 2.3],
      ['C', 2.0],
      ['C-', 1.7],
      ['D+', 1.3],
      ['D', 1.0],
      ['D-', 0.7],
      ['F', 0.0],
    ],
  },
  aiub: {
    id: 'aiub',
    bn: 'AIUB স্কেল (A+ ৪.০০, A ৩.৭৫, B+ ৩.৫০)',
    en: 'AIUB scale (A+ 4.00, A 3.75, B+ 3.50)',
    grades: [
      ['A+', 4.0],
      ['A', 3.75],
      ['B+', 3.5],
      ['B', 3.25],
      ['C+', 3.0],
      ['C', 2.75],
      ['D+', 2.5],
      ['D', 2.25],
      ['F', 0.0],
    ],
  },
  uiu: {
    id: 'uiu',
    bn: 'UIU স্কেল (A ৪.০০, A− ৩.৬৭)',
    en: 'UIU scale (A 4.00, A- 3.67)',
    grades: [
      ['A', 4.0],
      ['A-', 3.67],
      ['B+', 3.33],
      ['B', 3.0],
      ['B-', 2.67],
      ['C+', 2.33],
      ['C', 2.0],
      ['C-', 1.67],
      ['D+', 1.33],
      ['D', 1.0],
      ['F', 0.0],
    ],
  },
  ulab: {
    id: 'ulab',
    bn: 'ULAB স্কেল (A+ ও A দুটোই ৪.০০, A− ৩.৮০)',
    en: 'ULAB scale (A+ and A both 4.00, A- 3.80)',
    grades: [
      ['A+', 4.0],
      ['A', 4.0],
      ['A-', 3.8],
      ['B+', 3.3],
      ['B', 3.0],
      ['B-', 2.8],
      ['C+', 2.5],
      ['C', 2.2],
      ['D', 1.5],
      ['F', 0.0],
    ],
  },
};

export interface University {
  id: string;
  bn: string;
  en: string;
  scale: CgpaScaleId;
}

export interface UniversityGroup {
  id: string;
  bn: string;
  en: string;
  universities: University[];
}

const ugc = (id: string, bn: string, en: string): University => ({
  id,
  bn,
  en,
  scale: 'ugc',
});

export const UNIVERSITY_GROUPS: UniversityGroup[] = [
  {
    id: 'national',
    bn: 'জাতীয় বিশ্ববিদ্যালয়',
    en: 'National University',
    universities: [
      ugc('nu', 'জাতীয় বিশ্ববিদ্যালয় (NU)', 'National University (NU)'),
    ],
  },
  {
    id: 'public',
    bn: 'সরকারি বিশ্ববিদ্যালয়',
    en: 'Public universities',
    universities: [
      ugc('du', 'ঢাকা বিশ্ববিদ্যালয় (DU)', 'University of Dhaka (DU)'),
      ugc('ru', 'রাজশাহী বিশ্ববিদ্যালয় (RU)', 'University of Rajshahi (RU)'),
      ugc('cu', 'চট্টগ্রাম বিশ্ববিদ্যালয় (CU)', 'University of Chittagong (CU)'),
      ugc('ju', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় (JU)', 'Jahangirnagar University (JU)'),
      ugc('jnu', 'জগন্নাথ বিশ্ববিদ্যালয় (JnU)', 'Jagannath University (JnU)'),
      ugc('ku', 'খুলনা বিশ্ববিদ্যালয় (KU)', 'Khulna University (KU)'),
      ugc('sust', 'শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (SUST)', 'Shahjalal University of Science and Technology (SUST)'),
      ugc('buet', 'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (BUET)', 'Bangladesh University of Engineering and Technology (BUET)'),
      ugc('ruet', 'রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (RUET)', 'Rajshahi University of Engineering and Technology (RUET)'),
      ugc('cuet', 'চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (CUET)', 'Chittagong University of Engineering and Technology (CUET)'),
      ugc('kuet', 'খুলনা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (KUET)', 'Khulna University of Engineering and Technology (KUET)'),
      ugc('duet', 'ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (DUET)', 'Dhaka University of Engineering and Technology (DUET)'),
      ugc('bau', 'বাংলাদেশ কৃষি বিশ্ববিদ্যালয় (BAU)', 'Bangladesh Agricultural University (BAU)'),
      ugc('sau', 'শেরেবাংলা কৃষি বিশ্ববিদ্যালয় (SAU)', 'Sher-e-Bangla Agricultural University (SAU)'),
      ugc('bsmrau', 'বঙ্গবন্ধু শেখ মুজিবুর রহমান কৃষি বিশ্ববিদ্যালয় (BSMRAU)', 'Bangabandhu Sheikh Mujibur Rahman Agricultural University (BSMRAU)'),
      ugc('iu', 'ইসলামী বিশ্ববিদ্যালয় (IU)', 'Islamic University (IU)'),
      ugc('cou', 'কুমিল্লা বিশ্ববিদ্যালয় (CoU)', 'Comilla University (CoU)'),
      ugc('brur', 'বেগম রোকেয়া বিশ্ববিদ্যালয় (BRUR)', 'Begum Rokeya University (BRUR)'),
      ugc('hstu', 'হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU)', 'Hajee Mohammad Danesh Science and Technology University (HSTU)'),
      ugc('pstu', 'পটুয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (PSTU)', 'Patuakhali Science and Technology University (PSTU)'),
      ugc('mbstu', 'মাওলানা ভাসানী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (MBSTU)', 'Mawlana Bhashani Science and Technology University (MBSTU)'),
      ugc('just', 'যশোর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (JUST)', 'Jashore University of Science and Technology (JUST)'),
      ugc('nstu', 'নোয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (NSTU)', 'Noakhali Science and Technology University (NSTU)'),
      ugc('pust', 'পাবনা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (PUST)', 'Pabna University of Science and Technology (PUST)'),
      ugc('bsmrstu', 'গোপালগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (GSTU)', 'Gopalganj Science and Technology University (GSTU)'),
      ugc('bu', 'বরিশাল বিশ্ববিদ্যালয় (BU)', 'University of Barishal (BU)'),
      ugc('bup', 'বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP)', 'Bangladesh University of Professionals (BUP)'),
      ugc('bsmmu', 'বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয় (BMU)', 'Bangladesh Medical University (BMU)'),
      ugc('bou', 'বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয় (BOU)', 'Bangladesh Open University (BOU)'),
      ugc('other-public', 'অন্য সরকারি বিশ্ববিদ্যালয়', 'Another public university'),
    ],
  },
  {
    id: 'private',
    bn: 'বেসরকারি বিশ্ববিদ্যালয়',
    en: 'Private universities',
    universities: [
      { id: 'nsu', bn: 'নর্থ সাউথ বিশ্ববিদ্যালয় (NSU)', en: 'North South University (NSU)', scale: 'north-american' },
      { id: 'bracu', bn: 'ব্র্যাক বিশ্ববিদ্যালয় (BRACU)', en: 'BRAC University (BRACU)', scale: 'brac' },
      { id: 'iub', bn: 'ইন্ডিপেন্ডেন্ট বিশ্ববিদ্যালয় (IUB)', en: 'Independent University, Bangladesh (IUB)', scale: 'north-american' },
      { id: 'aiub', bn: 'আমেরিকান ইন্টারন্যাশনাল বিশ্ববিদ্যালয় (AIUB)', en: 'American International University-Bangladesh (AIUB)', scale: 'aiub' },
      { id: 'uiu', bn: 'ইউনাইটেড ইন্টারন্যাশনাল বিশ্ববিদ্যালয় (UIU)', en: 'United International University (UIU)', scale: 'uiu' },
      { id: 'ulab', bn: 'ইউনিভার্সিটি অব লিবারেল আর্টস (ULAB)', en: 'University of Liberal Arts Bangladesh (ULAB)', scale: 'ulab' },
      ugc('ewu', 'ইস্ট ওয়েস্ট বিশ্ববিদ্যালয় (EWU)', 'East West University (EWU)'),
      ugc('diu', 'ড্যাফোডিল ইন্টারন্যাশনাল বিশ্ববিদ্যালয় (DIU)', 'Daffodil International University (DIU)'),
      ugc('other-private-ugc', 'অন্য বেসরকারি বিশ্ববিদ্যালয় (UGC স্কেল)', 'Another private university (UGC scale)'),
      { id: 'other-private-na', bn: 'অন্য বেসরকারি বিশ্ববিদ্যালয় (North American স্কেল)', en: 'Another private university (North American scale)', scale: 'north-american' },
    ],
  },
  {
    id: 'other',
    bn: 'অন্যান্য / বিদেশি বিশ্ববিদ্যালয়',
    en: 'Other / foreign universities',
    universities: [
      ugc('other-ugc', 'অন্য বিশ্ববিদ্যালয় (UGC স্কেল)', 'Another university (UGC scale)'),
      { id: 'other-na', bn: 'অন্য বিশ্ববিদ্যালয় (North American স্কেল)', en: 'Another university (North American scale)', scale: 'north-american' },
    ],
  },
];

export const UNIVERSITIES: University[] = UNIVERSITY_GROUPS.flatMap(
  (group) => group.universities,
);

export function findUniversity(id: string): University | undefined {
  return UNIVERSITIES.find((university) => university.id === id);
}

/** Credit-weighted CGPA from grade points; throws on bad input. */
export function calculateCgpa(
  courses: ReadonlyArray<{ gradePoint: number; credit: number }>,
): { cgpa: number; totalCredits: number } {
  if (!Array.isArray(courses) || courses.length === 0) {
    throw new Error('At least one course result is required to calculate a CGPA');
  }
  let weightedSum = 0;
  let totalCredits = 0;
  courses.forEach((course, i) => {
    if (!Number.isFinite(course.gradePoint) || course.gradePoint < 0 || course.gradePoint > 4) {
      throw new Error(`Course ${i + 1} grade point must be between 0.00 and 4.00, got ${course.gradePoint}`);
    }
    if (!Number.isFinite(course.credit) || course.credit <= 0) {
      throw new Error(`Course ${i + 1} credit must be a positive number, got ${course.credit}`);
    }
    weightedSum += course.gradePoint * course.credit;
    totalCredits += course.credit;
  });
  const cgpa = Math.round((weightedSum / totalCredits) * 100) / 100;
  return { cgpa, totalCredits };
}
