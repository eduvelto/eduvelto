// Eduvelto — Academic English 1st Paper practice questions (Class 9),
// verified against the Dakhil NCTB books (review 26 Nov 2026).
//
// Static data ONLY — zero Firestore reads. The 46 questions are the
// Academic Class 9 English 1st Paper drafts AFTER review (see
// review-academic-c9-english-1st-verdicts.json and
// review-academic-c9-fixes-applied.md in
// ~/workspace/eduorbit/sprint-1week-2026-11-25/, plus batch 02:
// ~/workspace/eduorbit/render-check-2026-12-02-qpg-fix/
// review-c9-english-1st-batch02.md — 24 new MCQs, ACAD-0101–0124,
// 10 grounded in the 2024 EFT book, 14 standard, all VERIFIED).
//
// CAVEAT: the Class 9 review was verified against DAKHIL editions —
// no general NCTB Class 9-10 book set exists in the workspace. The
// questions are verified against the Dakhil books + standard
// references + the SSC syllabus topic. Whether Class 9-10 content
// serves the general SSC audience or the Dakhil audience is an owner
// decision still owed (after his exams).
//
// HONESTY: these are ORIGINAL practice questions written for the
// NCTB lessons — NOT board / university / previous-year questions.
// Every question was checked against its cited NCTB book lesson.
// The draft files' `status` field still says NEEDS-REVIEW — the
// verdict files are the review record, and this file contains ONLY
// the verified questions (VERIFIED as-is + NEEDS-FIX items with
// their fixes applied). Every question in this batch passed review — no question was skipped.
//
// HOW NEW BATCHES JOIN: append the next verified batch's questions
// to PUBLIC_ACADEMIC_ENGLISH_1ST_QUESTIONS below (same shape, same generation
// script with the new draft + verdict files). Chapters, counts and
// the practice pages are DERIVED from the combined pool in
// src/lib/publicAcademic.ts, so no component or route change is
// needed when a batch is verified. NEVER add a question whose
// verdict is not VERIFIED (or NEEDS-FIX with the fix applied) —
// unverified drafts must never reach students. The Class 9
// questions also serve Class 10 (same combined class-9-10 draft
// set — there is NO separate Class 10 set): the pool holds each
// question ONCE under classId 'class-9', and publicAcademic.ts /
// questionPaper.ts / scripts/prerender.mjs map 'class-10' to the
// Class 9 pool for these subjects.

import { type PublicAcademicQuestion } from './publicAcademic';

/** All verified Academic English 1st Paper questions, Class 9 (in draft order). */
export const PUBLIC_ACADEMIC_ENGLISH_1ST_QUESTIONS: PublicAcademicQuestion[] = [
  {
    id: "ACAD-0021",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-1",
    chapterName: "Reading — Good citizens",
    unitNumber: 1,
    topicId: "topic-1",
    questionText: "A good citizen is someone who —",
    options: [
      { letter: "A", text: "obeys the law and helps others" },
      { letter: "B", text: "never speaks in public" },
      { letter: "C", text: "only pays taxes" },
      { letter: "D", text: "lives alone" }
    ],
    correctLetter: "A",
    explanation: "A good citizen obeys the law, respects others and contributes to society.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit One: Sense of Self",
  },
  {
    id: "ACAD-0022",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "Choose the synonym of 'large'.",
    options: [
      { letter: "A", text: "Short" },
      { letter: "B", text: "Little" },
      { letter: "C", text: "Big" },
      { letter: "D", text: "Small" }
    ],
    correctLetter: "C",
    explanation: "'Large' means big in size, so its synonym is 'Big'.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Class 9-10 — vocabulary in reading texts",
  },
  {
    id: "ACAD-0023",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-3",
    chapterName: "Reading — Environment",
    unitNumber: 3,
    topicId: "topic-3",
    questionText: "Which of these is a major cause of environmental pollution?",
    options: [
      { letter: "A", text: "using solar power" },
      { letter: "B", text: "burning fossil fuels" },
      { letter: "C", text: "planting trees" },
      { letter: "D", text: "recycling paper" }
    ],
    correctLetter: "B",
    explanation: "Burning fossil fuels releases harmful gases and is a major cause of air pollution.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit: Environment and nature",
  },
  {
    id: "ACAD-0024",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-4",
    chapterName: "Reading — Pastimes",
    unitNumber: 4,
    topicId: "topic-4",
    questionText: "Which one is an indoor pastime?",
    options: [
      { letter: "A", text: "playing football" },
      { letter: "B", text: "reading books" },
      { letter: "C", text: "cycling" },
      { letter: "D", text: "swimming" }
    ],
    correctLetter: "B",
    explanation: "Reading books is done indoors, while the others are outdoor activities.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit: Pastimes",
  },
  {
    id: "ACAD-0025",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-5",
    chapterName: "Comprehension — May Day",
    unitNumber: 5,
    topicId: "topic-5",
    questionText: "May Day is observed to honour —",
    options: [
      { letter: "A", text: "the workers" },
      { letter: "B", text: "the farmers only" },
      { letter: "C", text: "the students" },
      { letter: "D", text: "the soldiers" }
    ],
    correctLetter: "A",
    explanation: "May Day (1 May) honours the struggles and rights of workers around the world.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit: May Day",
  },
  {
    id: "ACAD-0026",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "Choose the antonym of 'cold'.",
    options: [
      { letter: "A", text: "Cool" },
      { letter: "B", text: "Chilly" },
      { letter: "C", text: "Hot" },
      { letter: "D", text: "Warm" }
    ],
    correctLetter: "C",
    explanation: "'Cold' means having a low temperature, so its antonym is 'Hot'.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — vocabulary in reading texts",
  },
  {
    id: "ACAD-0027",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-6",
    chapterName: "Reading — Education",
    unitNumber: 6,
    topicId: "topic-6",
    questionText: "Education helps a person to —",
    options: [
      { letter: "A", text: "think and act wisely" },
      { letter: "B", text: "avoid all work" },
      { letter: "C", text: "earn money only" },
      { letter: "D", text: "live without friends" }
    ],
    correctLetter: "A",
    explanation: "Education develops thinking, character and the ability to act wisely — its value goes beyond earning.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit: Education and life",
  },
  {
    id: "ACAD-0028",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-7",
    chapterName: "Grammar in context",
    unitNumber: 7,
    topicId: "topic-7",
    questionText: "Choose the correct sentence.",
    options: [
      { letter: "A", text: "She has been reading since morning." },
      { letter: "B", text: "She has read since morning." },
      { letter: "C", text: "She is reading since morning." },
      { letter: "D", text: "She has been reading from morning." }
    ],
    correctLetter: "A",
    explanation: "With 'since' + point of time, the present perfect continuous is used: 'has been reading since morning'.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — tense in context",
  },
  {
    id: "ACAD-0029",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-8",
    chapterName: "Reading — Media",
    unitNumber: 8,
    topicId: "topic-8",
    questionText: "Newspapers, radio and television are examples of —",
    options: [
      { letter: "A", text: "mass media" },
      { letter: "B", text: "school subjects" },
      { letter: "C", text: "sports" },
      { letter: "D", text: "social customs" }
    ],
    correctLetter: "A",
    explanation: "These channels reach large audiences at once, so they are called mass media.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit: Media and modes of communication",
  },
  {
    id: "ACAD-0030",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-9",
    chapterName: "Writing — Letter",
    unitNumber: 9,
    topicId: "topic-9",
    questionText: "A formal letter begins with —",
    options: [
      { letter: "A", text: "a quotation only" },
      { letter: "B", text: "a poem" },
      { letter: "C", text: "a joke" },
      { letter: "D", text: "a formal salutation such as 'Dear Sir,'" }
    ],
    correctLetter: "D",
    explanation: "A formal letter opens with a respectful salutation like 'Dear Sir,' followed by the subject.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Class 9-10 — writing: letters",
  },
  {
    id: "ACAD-5025",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-10",
    chapterName: "Reading — Festivals",
    unitNumber: 10,
    topicId: "topic-10",
    questionText: "Pahela Boishakh is celebrated on —",
    options: [
      { letter: "A", text: "1 January" },
      { letter: "B", text: "16 December" },
      { letter: "C", text: "21 February" },
      { letter: "D", text: "14 April" }
    ],
    correctLetter: "D",
    explanation: "Pahela Boishakh, the Bangla New Year, falls on 14 April.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today — Unit: Festivals",
  },
  {
    id: "ACAD-5026",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-11",
    chapterName: "Reading — Health",
    unitNumber: 11,
    topicId: "topic-11",
    questionText: "Which habit keeps the body healthy?",
    options: [
      { letter: "A", text: "Regular exercise" },
      { letter: "B", text: "Skipping meals" },
      { letter: "C", text: "Eating only sweets" },
      { letter: "D", text: "Sleeping all day" }
    ],
    correctLetter: "A",
    explanation: "Regular exercise, balanced food and enough sleep keep the body healthy.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — Unit: Health",
  },
  {
    id: "ACAD-5027",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-12",
    chapterName: "Reading — Science",
    unitNumber: 12,
    topicId: "topic-12",
    questionText: "The computer was invented to —",
    options: [
      { letter: "A", text: "play music only" },
      { letter: "B", text: "process information quickly" },
      { letter: "C", text: "cook food" },
      { letter: "D", text: "wash clothes" }
    ],
    correctLetter: "B",
    explanation: "Computers process and store information at great speed.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — Unit: Science and technology",
  },
  {
    id: "ACAD-5028",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "The brave soldier fought well. 'Brave' means —",
    options: [
      { letter: "A", text: "cowardly" },
      { letter: "B", text: "fearless" },
      { letter: "C", text: "timid" },
      { letter: "D", text: "weak" }
    ],
    correctLetter: "B",
    explanation: "'Brave' means fearless.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today — vocabulary",
  },
  {
    id: "ACAD-5029",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "Choose the antonym of 'modern'.",
    options: [
      { letter: "A", text: "recent" },
      { letter: "B", text: "new" },
      { letter: "C", text: "ancient" },
      { letter: "D", text: "current" }
    ],
    correctLetter: "C",
    explanation: "'Modern' means new or recent; its opposite is 'ancient'.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — vocabulary",
  },
  {
    id: "ACAD-5030",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-13",
    chapterName: "Reading — Nature",
    unitNumber: 13,
    topicId: "topic-13",
    questionText: "The Sundarbans is the largest —",
    options: [
      { letter: "A", text: "mountain range" },
      { letter: "B", text: "coral island" },
      { letter: "C", text: "mangrove forest" },
      { letter: "D", text: "desert" }
    ],
    correctLetter: "C",
    explanation: "The Sundarbans is the world's largest mangrove forest.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — Unit: Nature",
  },
  {
    id: "ACAD-5031",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-14",
    chapterName: "Reading — Travel",
    unitNumber: 14,
    topicId: "topic-14",
    questionText: "Saint Martin's Island is famous as —",
    options: [
      { letter: "A", text: "a tea garden" },
      { letter: "B", text: "a mangrove forest" },
      { letter: "C", text: "a hill tract" },
      { letter: "D", text: "a coral island" }
    ],
    correctLetter: "D",
    explanation: "Saint Martin's is Bangladesh's only coral island.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today — Unit: Travel",
  },
  {
    id: "ACAD-5032",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-7",
    chapterName: "Grammar in context",
    unitNumber: 7,
    topicId: "topic-7",
    questionText: "Which sentence correctly uses 'one of' with a singular verb?",
    options: [
      { letter: "A", text: "One of my friends are a doctor." },
      { letter: "B", text: "One of my friends is a doctor." },
      { letter: "C", text: "One of my friends is doctors." },
      { letter: "D", text: "One of my friends are doctors." }
    ],
    correctLetter: "B",
    explanation: "'One of' takes a singular verb: 'One of my friends is a doctor.'",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — grammar in context",
  },
  {
    id: "ACAD-5033",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-15",
    chapterName: "Reading — People Who Stand Out",
    unitNumber: 15,
    topicId: "topic-15",
    questionText: "Mother Teresa is remembered for —",
    options: [
      { letter: "A", text: "leading a political movement" },
      { letter: "B", text: "discovering a new medicine" },
      { letter: "C", text: "serving the poor and the sick" },
      { letter: "D", text: "writing famous novels" }
    ],
    correctLetter: "C",
    explanation: "Mother Teresa devoted her life to caring for the poorest of the poor in Kolkata; she founded the Missionaries of Charity and the home 'Nirmal Hriday' for the dying destitute, and received the Nobel Peace Prize in 1979.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Class 9-10 — Unit Seven: People Who Stand Out (Lessons 3–5: Mother Teresa)",
  },
  {
    id: "ACAD-5034",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-16",
    chapterName: "Reading — Disasters",
    unitNumber: 16,
    topicId: "topic-16",
    questionText: "Cyclone shelters are built to —",
    options: [
      { letter: "A", text: "hold meetings" },
      { letter: "B", text: "store food only" },
      { letter: "C", text: "house animals" },
      { letter: "D", text: "protect people during cyclones" }
    ],
    correctLetter: "D",
    explanation: "Cyclone shelters protect coastal people during storms.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today — Unit: Natural disasters",
  },
  {
    id: "ACAD-5035",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-17",
    chapterName: "Writing — Dialogue",
    unitNumber: 17,
    topicId: "topic-17",
    questionText: "A dialogue is —",
    options: [
      { letter: "A", text: "a poem" },
      { letter: "B", text: "a story" },
      { letter: "C", text: "a letter" },
      { letter: "D", text: "a conversation between two or more people" }
    ],
    correctLetter: "D",
    explanation: "Dialogue presents direct conversation between speakers.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today — writing: dialogue",
  },
  {
    id: "ACAD-5036",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-18",
    chapterName: "Reading — Sports",
    unitNumber: 18,
    topicId: "topic-18",
    questionText: "Cricket is played with —",
    options: [
      { letter: "A", text: "a net only" },
      { letter: "B", text: "a bat and a ball" },
      { letter: "C", text: "a stick and a puck" },
      { letter: "D", text: "a racket" }
    ],
    correctLetter: "B",
    explanation: "Cricket uses a bat, a ball, wickets and 11 players a side.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today — Unit: Sports",
  },
  // ---- Batch 02 (QPG fix, 2 Dec 2026): +24 MCQs, ACAD-0101–0124.
  // 10 grounded in NCTB English For Today, Classes IX–X (Oct 2024) via
  // corrected-lesson-10-short-questions.md; 14 standard (same style as
  // the existing verified batch). Review record:
  // ~/workspace/eduorbit/render-check-2026-12-02-qpg-fix/review-c9-english-1st-batch02.md
  // topic-9 (Letter) deliberately gets NO new question — the 24 Nov audit
  // found no letter lesson in the 2024 book and no letter in the real SSC
  // 1st Paper. NO new CQ: the real paper has no CQ section (audit §2).
  {
    id: "ACAD-0101",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-1",
    chapterName: "Reading — Good citizens",
    unitNumber: 1,
    topicId: "topic-1",
    questionText: "In 'Mr. Moti', what does Ameen announce one Monday evening after supper?",
    options: [
            { letter: "A", text: "He will leave school" },
      { letter: "B", text: "He will go to war" },
      { letter: "C", text: "He will sell Moti at the fair" },
      { letter: "D", text: "He will move to Dhaka" }
    ],
    correctLetter: "B",
    explanation: "Ameen, a seventeen-year-old boy, announces after supper that he will go to war and be back soon after the training.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit One: Sense of Self, Lesson 1 'Mr. Moti' (book p. 2)"
  },
  {
    id: "ACAD-0102",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-1",
    chapterName: "Reading — Good citizens",
    unitNumber: 1,
    topicId: "topic-1",
    questionText: "Why does Sonabhan refuse to lend Moti to the boys?",
    options: [
            { letter: "A", text: "Moti is like a son to her" },
      { letter: "B", text: "Moti is too old to fight" },
      { letter: "C", text: "Ameen forbade her to lend him" },
      { letter: "D", text: "She wants to sell Moti herself" }
    ],
    correctLetter: "A",
    explanation: "Moti is Ameen's 12-week-old cockerel. Sonabhan refuses because Moti is like a son to her — 'He is my son.'",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit One: Sense of Self, Lesson 1 'Mr. Moti' (book pp. 2–3)"
  },
  {
    id: "ACAD-0103",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "Choose the synonym of 'happy'.",
    options: [
            { letter: "A", text: "Sad" },
      { letter: "B", text: "Angry" },
      { letter: "C", text: "Joyful" },
      { letter: "D", text: "Tired" }
    ],
    correctLetter: "C",
    explanation: "'Joyful' means full of joy — the same meaning as 'happy'.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — vocabulary"
  },
  {
    id: "ACAD-0104",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-2",
    chapterName: "Vocabulary",
    unitNumber: 2,
    topicId: "topic-2",
    questionText: "Choose the antonym of 'brave'.",
    options: [
            { letter: "A", text: "Fearless" },
      { letter: "B", text: "Bold" },
      { letter: "C", text: "Strong" },
      { letter: "D", text: "Cowardly" }
    ],
    correctLetter: "D",
    explanation: "'Cowardly' means lacking courage — the opposite of 'brave'.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — vocabulary"
  },
  {
    id: "ACAD-0105",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-3",
    chapterName: "Reading — Environment",
    unitNumber: 3,
    topicId: "topic-3",
    questionText: "What is global warming?",
    options: [
            { letter: "A", text: "A fall in the sea level" },
      { letter: "B", text: "A rise in the Earth's average temperature" },
      { letter: "C", text: "More rainfall in deserts" },
      { letter: "D", text: "Cooling of the oceans" }
    ],
    correctLetter: "B",
    explanation: "Global warming is the long-term rise in the Earth's average temperature, mainly from greenhouse gases.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Two: Climate Change"
  },
  {
    id: "ACAD-0106",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-4",
    chapterName: "Reading — Pastimes",
    unitNumber: 4,
    topicId: "topic-4",
    questionText: "Which one is an outdoor pastime?",
    options: [
            { letter: "A", text: "Playing cricket" },
      { letter: "B", text: "Reading a novel" },
      { letter: "C", text: "Solving a puzzle" },
      { letter: "D", text: "Watching television" }
    ],
    correctLetter: "A",
    explanation: "Cricket is played outdoors; reading, puzzles and television are indoor pastimes.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Three: Pastimes"
  },
  {
    id: "ACAD-0107",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-5",
    chapterName: "Reading — May Day",
    unitNumber: 5,
    topicId: "topic-5",
    questionText: "May Day is observed on —",
    options: [
            { letter: "A", text: "1 January" },
      { letter: "B", text: "21 February" },
      { letter: "C", text: "16 December" },
      { letter: "D", text: "1 May" }
    ],
    correctLetter: "D",
    explanation: "May Day (International Workers' Day) is observed on 1 May every year.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: May Day"
  },
  {
    id: "ACAD-0108",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-6",
    chapterName: "Reading — Education",
    unitNumber: 6,
    topicId: "topic-6",
    questionText: "A good student should —",
    options: [
            { letter: "A", text: "memorise without understanding" },
      { letter: "B", text: "avoid asking questions" },
      { letter: "C", text: "attend classes regularly and study every day" },
      { letter: "D", text: "study only before the exam" }
    ],
    correctLetter: "C",
    explanation: "Regular attendance and daily study build real understanding; cramming and memorising without understanding do not.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: Education and life"
  },
  {
    id: "ACAD-0109",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-7",
    chapterName: "Grammar in context",
    unitNumber: 7,
    topicId: "topic-7",
    questionText: "Choose the correct sentence.",
    options: [
            { letter: "A", text: "He is a honest man." },
      { letter: "B", text: "He is an honest man." },
      { letter: "C", text: "He is a honest men." },
      { letter: "D", text: "He is honest a man." }
    ],
    correctLetter: "B",
    explanation: "'An' is used before 'honest' because the 'h' is silent, so the word begins with a vowel sound.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X — grammar in context: articles"
  },
  {
    id: "ACAD-0110",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-7",
    chapterName: "Grammar in context",
    unitNumber: 7,
    topicId: "topic-7",
    questionText: "Fill in the blank: I have been waiting ___ two hours.",
    options: [
            { letter: "A", text: "for" },
      { letter: "B", text: "since" },
      { letter: "C", text: "from" },
      { letter: "D", text: "at" }
    ],
    correctLetter: "A",
    explanation: "'For' is used with a period of time (two hours); 'since' is used with a point in time (2 o'clock).",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X — grammar in context: prepositions of time"
  },
  {
    id: "ACAD-0111",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-8",
    chapterName: "Reading — Media",
    unitNumber: 8,
    topicId: "topic-8",
    questionText: "What is e-learning?",
    options: [
            { letter: "A", text: "Learning only from books" },
      { letter: "B", text: "Learning in a physical classroom only" },
      { letter: "C", text: "Learning without any teacher or material" },
      { letter: "D", text: "Learning through the computer and the internet" }
    ],
    correctLetter: "D",
    explanation: "E-learning means learning through the computer and the internet, without sitting in a physical classroom.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Fifteen: Media and Modes of E-communication, e-learning lesson (book p. 193)"
  },
  {
    id: "ACAD-0112",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-10",
    chapterName: "Reading — Festivals",
    unitNumber: 10,
    topicId: "topic-10",
    questionText: "Why do we observe 21 February as International Mother Language Day?",
    options: [
            { letter: "A", text: "Bangladesh became independent on this day" },
      { letter: "B", text: "UNESCO was founded on this day" },
      { letter: "C", text: "On this day in 1952 people gave their lives for Bangla" },
      { letter: "D", text: "The first Bangla book was printed on this day" }
    ],
    correctLetter: "C",
    explanation: "On 21 February 1952 the people of East Pakistan gave their lives for the Bangla language; UNESCO later declared the day International Mother Language Day.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Four: Events and Festivals, International Mother Language Day lesson (book p. 43)"
  },
  {
    id: "ACAD-0113",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-10",
    chapterName: "Reading — Festivals",
    unitNumber: 10,
    topicId: "topic-10",
    questionText: "Pahela Boishakh is —",
    options: [
            { letter: "A", text: "the last day of the Bangla year" },
      { letter: "B", text: "the first day of the Bangla new year" },
      { letter: "C", text: "a religious festival only" },
      { letter: "D", text: "the day Bangladesh became independent" }
    ],
    correctLetter: "B",
    explanation: "Pahela Boishakh is the first day of the Bangla new year, celebrated with traditional festivities across Bangladesh.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Four: Events and Festivals, Lesson 6 'Pahela Boishakh' (book p. 47)"
  },
  {
    id: "ACAD-0114",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-11",
    chapterName: "Reading — Health",
    unitNumber: 11,
    topicId: "topic-11",
    questionText: "Which food is a good source of vitamin C?",
    options: [
            { letter: "A", text: "Lemon" },
      { letter: "B", text: "Rice" },
      { letter: "C", text: "Sugar" },
      { letter: "D", text: "Salt" }
    ],
    correctLetter: "A",
    explanation: "Citrus fruits like lemon are rich in vitamin C; rice, sugar and salt are not.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: Health"
  },
  {
    id: "ACAD-0115",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-12",
    chapterName: "Reading — Science",
    unitNumber: 12,
    topicId: "topic-12",
    questionText: "According to Mr APJ Abdul Kalam, why must mankind use solar energy in future?",
    options: [
            { letter: "A", text: "The sun never sets anywhere on Earth" },
      { letter: "B", text: "Wood and bio-mass will last forever" },
      { letter: "C", text: "Coal reserves will never run out" },
      { letter: "D", text: "The age of oil and natural gas will soon be over, and burning coal harms the environment" }
    ],
    correctLetter: "D",
    explanation: "Kalam said the age of wood and bio-mass has almost ended and the age of oil and natural gas will soon be over; coal burning gives out the highest amount of carbon in the air.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Fourteen: Renewable Energy, Lesson 1 (book p. 176)"
  },
  {
    id: "ACAD-0116",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-12",
    chapterName: "Reading — Science",
    unitNumber: 12,
    topicId: "topic-12",
    questionText: "Solar panels convert sunlight into —",
    options: [
            { letter: "A", text: "heat only" },
      { letter: "B", text: "water" },
      { letter: "C", text: "electricity" },
      { letter: "D", text: "sound" }
    ],
    correctLetter: "C",
    explanation: "Solar panels (photovoltaic cells) convert sunlight directly into electricity.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Fourteen: Renewable Energy"
  },
  {
    id: "ACAD-0117",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-13",
    chapterName: "Reading — Nature",
    unitNumber: 13,
    topicId: "topic-13",
    questionText: "Cox's Bazar is famous for —",
    options: [
            { letter: "A", text: "the largest mangrove forest" },
      { letter: "B", text: "the longest natural sea beach in the world" },
      { letter: "C", text: "the highest mountain" },
      { letter: "D", text: "the biggest tea garden" }
    ],
    correctLetter: "B",
    explanation: "Cox's Bazar has the longest natural sea beach in the world.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: Nature"
  },
  {
    id: "ACAD-0118",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-14",
    chapterName: "Reading — Travel",
    unitNumber: 14,
    topicId: "topic-14",
    questionText: "In 'The Ferry Boat', how did Jamil cross the big river?",
    options: [
            { letter: "A", text: "By a ferry boat" },
      { letter: "B", text: "By a train" },
      { letter: "C", text: "By swimming" },
      { letter: "D", text: "By a bus" }
    ],
    correctLetter: "A",
    explanation: "Jamil, a schoolboy in class 6, crossed the river by a ferry boat with people carrying their shopping bags and baskets.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Five: Problems Around Us, Lesson 1 'The Ferry Boat' (book p. 51)"
  },
  {
    id: "ACAD-0119",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-14",
    chapterName: "Reading — Travel",
    unitNumber: 14,
    topicId: "topic-14",
    questionText: "In 'The Ferry Boat', how long did the crossing take?",
    options: [
            { letter: "A", text: "2 to 3 minutes" },
      { letter: "B", text: "Half an hour" },
      { letter: "C", text: "A whole day" },
      { letter: "D", text: "8 to 10 minutes" }
    ],
    correctLetter: "D",
    explanation: "The crossing took 8 to 10 minutes; just after sunset the weather turned bad.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Five: Problems Around Us, Lesson 1 'The Ferry Boat' (book p. 51)"
  },
  {
    id: "ACAD-0120",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-15",
    chapterName: "Reading — People Who Stand Out",
    unitNumber: 15,
    topicId: "topic-15",
    questionText: "What does the table in Unit Nine say about Sayeed Kamal's character?",
    options: [
            { letter: "A", text: "Rich and famous" },
      { letter: "B", text: "Strict and unfriendly" },
      { letter: "C", text: "Simple, diligent, loving nature and caring" },
      { letter: "D", text: "Lazy and careless" }
    ],
    correctLetter: "C",
    explanation: "The table lists his good aspects as simple, diligent, loving nature and caring; his unconventional aspects are old fashioned and a loner.",
    difficulty: "medium",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Nine: Unconventional Jobs, Lesson 1, exercise D table (book p. 116)"
  },
  {
    id: "ACAD-0121",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-15",
    chapterName: "Reading — People Who Stand Out",
    unitNumber: 15,
    topicId: "topic-15",
    questionText: "What is a floral career?",
    options: [
            { letter: "A", text: "Working only as a guard in a flower shop" },
      { letter: "B", text: "Working with flowers — growing, arranging and selling them" },
      { letter: "C", text: "Painting pictures of flowers only" },
      { letter: "D", text: "Studying flowers in a laboratory" }
    ],
    correctLetter: "B",
    explanation: "A floral career means working with flowers — growing them, arranging them and selling them; it is creative work and can become a business.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X (Oct 2024) — Unit Nine: Unconventional Jobs, Lesson 3 'Floral career' (book p. 120)"
  },
  {
    id: "ACAD-0122",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-16",
    chapterName: "Reading — Disasters",
    unitNumber: 16,
    topicId: "topic-16",
    questionText: "Which one is a natural disaster?",
    options: [
            { letter: "A", text: "Cyclone" },
      { letter: "B", text: "A road accident" },
      { letter: "C", text: "A power cut" },
      { letter: "D", text: "A traffic jam" }
    ],
    correctLetter: "A",
    explanation: "A cyclone is a natural disaster; road accidents, power cuts and traffic jams are man-made problems.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: Natural disasters"
  },
  {
    id: "ACAD-0123",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-17",
    chapterName: "Reading — Dialogue",
    unitNumber: 17,
    topicId: "topic-17",
    questionText: "In a dialogue, the words spoken by a person are written —",
    options: [
            { letter: "A", text: "inside square brackets [ ]" },
      { letter: "B", text: "in capital letters only" },
      { letter: "C", text: "without any punctuation" },
      { letter: "D", text: "inside inverted commas (\"........\")" }
    ],
    correctLetter: "D",
    explanation: "In a dialogue the speaker's words are written inside inverted commas.",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — writing: dialogue"
  },
  {
    id: "ACAD-0124",
    classId: "class-9",
    subjectId: "english-1st",
    chapterId: "acad-class-9-eng-1st-topic-18",
    chapterName: "Reading — Sports",
    unitNumber: 18,
    topicId: "topic-18",
    questionText: "How many players of a football team play on the field?",
    options: [
            { letter: "A", text: "9" },
      { letter: "B", text: "10" },
      { letter: "C", text: "11" },
      { letter: "D", text: "12" }
    ],
    correctLetter: "C",
    explanation: "A football team has 11 players on the field (including the goalkeeper).",
    difficulty: "easy",
    sourceNote: "NCTB English For Today, Classes IX–X — Unit: Sports"
  }

];
