// Eduvelto — National University Honours departments for the CGPA tool.
//
// The owner asked for the CGPA calculator to be for everyone, not only
// English. This is the full NU Honours department list (31 departments
// across BA, BSS, BSc, BBA and B.Music, as in NU's 2024–25 Honours
// course-code notice). Book-name presets currently exist for English
// (see nuEnglishCourses.ts); every other department gets editable
// course rows so its students can enter their own book names, grades
// and credits. No course list is invented for a department here.

export interface NuDepartment {
  id: string;
  bn: string;
  en: string;
}

export interface NuDepartmentGroup {
  id: string;
  bn: string;
  en: string;
  departments: NuDepartment[];
}

export const NU_DEPARTMENT_GROUPS: NuDepartmentGroup[] = [
  {
    id: 'ba',
    bn: 'বি.এ. (কলা)',
    en: 'B.A. (Arts)',
    departments: [
      { id: 'bangla', bn: 'বাংলা', en: 'Bangla' },
      { id: 'english', bn: 'ইংরেজি', en: 'English' },
      { id: 'arabic', bn: 'আরবি', en: 'Arabic' },
      { id: 'sanskrit', bn: 'সংস্কৃত', en: 'Sanskrit' },
      { id: 'history', bn: 'ইতিহাস', en: 'History' },
      { id: 'islamic-history', bn: 'ইসলামের ইতিহাস ও সংস্কৃতি', en: 'Islamic History and Culture' },
      { id: 'philosophy', bn: 'দর্শন', en: 'Philosophy' },
      { id: 'islamic-studies', bn: 'ইসলামিক স্টাডিজ', en: 'Islamic Studies' },
      { id: 'library-science', bn: 'গ্রন্থাগার ও তথ্যবিজ্ঞান', en: 'Library and Information Science' },
    ],
  },
  {
    id: 'bss',
    bn: 'বি.এস.এস. (সামাজিক বিজ্ঞান)',
    en: 'B.S.S. (Social Science)',
    departments: [
      { id: 'political-science', bn: 'রাষ্ট্রবিজ্ঞান', en: 'Political Science' },
      { id: 'sociology', bn: 'সমাজবিজ্ঞান', en: 'Sociology' },
      { id: 'social-work', bn: 'সমাজকর্ম', en: 'Social Work' },
      { id: 'economics', bn: 'অর্থনীতি', en: 'Economics' },
      { id: 'anthropology', bn: 'নৃবিজ্ঞান', en: 'Anthropology' },
    ],
  },
  {
    id: 'bsc',
    bn: 'বি.এসসি. (বিজ্ঞান)',
    en: 'B.Sc. (Science)',
    departments: [
      { id: 'physics', bn: 'পদার্থবিজ্ঞান', en: 'Physics' },
      { id: 'chemistry', bn: 'রসায়ন', en: 'Chemistry' },
      { id: 'biochemistry', bn: 'প্রাণরসায়ন ও অণুপ্রাণবিজ্ঞান', en: 'Biochemistry and Molecular Biology' },
      { id: 'botany', bn: 'উদ্ভিদবিজ্ঞান', en: 'Botany' },
      { id: 'zoology', bn: 'প্রাণিবিজ্ঞান', en: 'Zoology' },
      { id: 'geography', bn: 'ভূগোল ও পরিবেশ', en: 'Geography and Environment' },
      { id: 'soil-science', bn: 'মৃত্তিকা বিজ্ঞান', en: 'Soil Science' },
      { id: 'psychology', bn: 'মনোবিজ্ঞান', en: 'Psychology' },
      { id: 'home-economics', bn: 'গার্হস্থ্য অর্থনীতি', en: 'Home Economics' },
      { id: 'statistics', bn: 'পরিসংখ্যান', en: 'Statistics' },
      { id: 'mathematics', bn: 'গণিত', en: 'Mathematics' },
      { id: 'environment-science', bn: 'পরিবেশ বিজ্ঞান', en: 'Environment Science' },
    ],
  },
  {
    id: 'bba',
    bn: 'বি.বি.এ. (ব্যবসায় প্রশাসন)',
    en: 'B.B.A. (Business Administration)',
    departments: [
      { id: 'accounting', bn: 'হিসাববিজ্ঞান', en: 'Accounting' },
      { id: 'management', bn: 'ব্যবস্থাপনা', en: 'Management' },
      { id: 'marketing', bn: 'মার্কেটিং', en: 'Marketing' },
      { id: 'finance-banking', bn: 'ফিন্যান্স অ্যান্ড ব্যাংকিং', en: 'Finance and Banking' },
    ],
  },
  {
    id: 'music',
    bn: 'বি. মিউজিক',
    en: 'B. Music',
    departments: [{ id: 'music', bn: 'সংগীত', en: 'Music' }],
  },
];

export const NU_DEPARTMENTS: NuDepartment[] = NU_DEPARTMENT_GROUPS.flatMap(
  (group) => group.departments,
);

export function findNuDepartment(id: string): NuDepartment | undefined {
  return NU_DEPARTMENTS.find((department) => department.id === id);
}
