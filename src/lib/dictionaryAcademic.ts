// Eduvelto — Academic Dictionary starter (Master Spec, Dec 2 starter).
//
// Academic words for study and exams, drawn ONLY from words that are
// actually in the 1,000-word seed pool — every word below was checked
// against words-batch-01.json (30 Nov 2026) and links to its real
// entry page. A word NOT in the pool is never listed here.
//
// This is a STARTER set (91 words in 6 groups). The full Academic
// dictionary — with academic definitions, collocations and CEFR levels
// — is a later batch; the page says so plainly. No CEFR level is
// shown here: none is reliably known for these words yet.

export interface AcademicWordGroup {
  id: string;
  labelEn: string;
  labelBn: string;
  words: string[];
}

export const ACADEMIC_WORD_GROUPS: readonly AcademicWordGroup[] = [
  {
    id: 'research-thinking',
    labelEn: 'Research & Thinking',
    labelBn: 'গবেষণা ও চিন্তা',
    words: [
      'study', 'science', 'knowledge', 'question', 'answer', 'idea',
      'result', 'information', 'describe', 'explain', 'discuss',
      'consider', 'suggest', 'believe', 'problem',
    ],
  },
  {
    id: 'academic-language',
    labelEn: 'Academic Language',
    labelBn: 'একাডেমিক ভাষা',
    words: [
      'language', 'education', 'history', 'general', 'certain',
      'major', 'different', 'possible', 'necessary', 'important',
      'however', 'although', 'because', 'probably', 'present',
    ],
  },
  {
    id: 'numbers-measure',
    labelEn: 'Numbers & Measure',
    labelBn: 'সংখ্যা ও পরিমাপ',
    words: [
      'number', 'amount', 'total', 'average', 'level', 'rate',
      'degree', 'quality', 'quantity', 'value', 'cost', 'price',
    ],
  },
  {
    id: 'change-growth',
    labelEn: 'Change & Growth',
    labelBn: 'পরিবর্তন ও অগ্রগতি',
    words: [
      'change', 'increase', 'develop', 'success', 'failure',
      'practice', 'include', 'support', 'system',
    ],
  },
  {
    id: 'society-work',
    labelEn: 'Society & Work',
    labelBn: 'সমাজ ও কাজ',
    words: [
      'government', 'law', 'rule', 'right', 'duty', 'freedom',
      'power', 'business', 'market', 'service', 'company', 'job',
      'work', 'money', 'bank', 'wealth', 'rich', 'poor',
    ],
  },
  {
    id: 'people-health',
    labelEn: 'People & Health',
    labelBn: 'মানুষ ও স্বাস্থ্য',
    words: [
      'school', 'student', 'teacher', 'class', 'lesson', 'course',
      'exam', 'test', 'health', 'disease', 'patient', 'doctor',
      'medicine', 'body', 'mind', 'brain', 'feeling',
    ],
  },
];

/** All starter academic words, flat, de-duplicated. */
export const ACADEMIC_STARTER_WORDS: readonly string[] = [
  ...new Set(ACADEMIC_WORD_GROUPS.flatMap((g) => g.words)),
];
