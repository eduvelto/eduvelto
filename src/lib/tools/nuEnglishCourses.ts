// Eduvelto — NU B.A. (Honours) English course presets for the CGPA tool.
//
// Syllabus effective from session 2013–2014 (the syllabus still followed by
// sessions before the 2024–2025 revision). Course codes, titles and credits
// cross-checked 15 Dec 2026 against the NU Honours book lists and a college
// course catalogue: Year 1 = 24 credits, Year 2 = 24, Year 3 = 32,
// Year 4 = 40; the four years total 120 credits. Rows with slashes are
// alternatives — a student takes ONE of them, so each such row counts once
// (4 credits). Students on the 2024–2025 syllabus must check their own
// session's course list; every row stays editable in the tool.

export interface NuEnglishCourse {
  code: string;
  title: string;
  credit: number;
}

export const NU_ENGLISH_YEARS: Record<1 | 2 | 3 | 4, NuEnglishCourse[]> = {
  1: [
    { code: '211101', title: 'English Reading Skills', credit: 4 },
    { code: '211103', title: 'English Writing Skills', credit: 4 },
    { code: '211105', title: 'Introduction to Poetry', credit: 4 },
    { code: '211107', title: 'Introduction to Prose: Fiction and Non-Fiction', credit: 4 },
    {
      code: '212009 / 212111 / 211909',
      title: 'Introducing Sociology / Introduction to Social Work / Introduction to Political Theory',
      credit: 4,
    },
    { code: '211501', title: 'History of the Emergence of Independent Bangladesh', credit: 4 },
  ],
  2: [
    { code: '221101', title: 'Introduction to Drama', credit: 4 },
    { code: '221103', title: 'Romantic Poetry', credit: 4 },
    { code: '221105', title: 'Advanced Reading and Writing', credit: 4 },
    { code: '221107', title: 'History of English Literature', credit: 4 },
    {
      code: '222009 / 222115',
      title: 'Sociology of Bangladesh / Bangladesh Society and Culture',
      credit: 4,
    },
    {
      code: '221909',
      title: 'Political Organization and the Political System of UK and USA',
      credit: 4,
    },
  ],
  3: [
    { code: '231101', title: 'Elizabethan and Jacobean Drama', credit: 4 },
    { code: '231103', title: '16th and 17th Century Poetry', credit: 4 },
    { code: '231105', title: '17th and 18th Century Non-Fictional Prose', credit: 4 },
    { code: '231107', title: 'Restoration and Eighteenth Century Fiction', credit: 4 },
    {
      code: '231109',
      title: 'Restoration and Eighteenth Century Poetry and Drama',
      credit: 4,
    },
    { code: '231111', title: 'Victorian Poetry', credit: 4 },
    { code: '231113', title: 'Introduction to Literary Criticism', credit: 4 },
    { code: '231115', title: 'Introduction to Linguistics', credit: 4 },
  ],
  4: [
    { code: '241101', title: 'Nineteenth Century Novel', credit: 4 },
    { code: '241103', title: 'Twentieth Century Poetry', credit: 4 },
    { code: '241105', title: 'Modern Drama', credit: 4 },
    { code: '241107', title: 'Twentieth Century Novel', credit: 4 },
    { code: '241109', title: 'American Poetry', credit: 4 },
    { code: '241111', title: 'American Literature: Fiction and Drama', credit: 4 },
    { code: '241113', title: 'Classics in Translation', credit: 4 },
    {
      code: '241115',
      title: 'Literary Criticism (From Victorian to Modern Age)',
      credit: 4,
    },
    {
      code: '241117 / 241119',
      title: 'Continental Literature / Approaches and Methods of Language Teaching',
      credit: 4,
    },
    { code: '241120', title: 'Viva-voce', credit: 4 },
  ],
};

export const NU_ENGLISH_ALL_YEARS: NuEnglishCourse[] = [
  ...NU_ENGLISH_YEARS[1],
  ...NU_ENGLISH_YEARS[2],
  ...NU_ENGLISH_YEARS[3],
  ...NU_ENGLISH_YEARS[4],
];
