// Eduvelto — Library review queue (staff-only, static snapshot).
//
// GENERATED FILE — do not hand-edit. Produced by
// scripts/build-library-review-queue-data.mjs from:
//   - held_questions_full.json (48 rows, full text)
//   - live_held_state.json (43 live-empty rows, snapshot 7 Dec 2026 01:42 UTC)
//   - scripts/fixtures/books.json (book title + classLevel)
// Derivation: 43 live-empty rows minus the 2 resolved in job 2a
// (ssc-bangla-2nd-paper Q14, mad-alim-economics Q11) = 41 items,
// deduped on the logical question (book, label). The 5 deleted-lesson
// set copies (set-3/set-5) are recorded only inside copies[] of Q15/Q2.
// NO Firestore collection backs this data (rules headroom ~198 B;
// a validated libraryReviewQueue block costs ~262 compiled B).
// Re-generate from a fresh live re-query before treating this as current.
// Live re-check 9 Dec 2026 ~01:55 +06 (mission shift 10): 41/43 still
// present+empty (the 2 changed are exactly the 2 job-2a-resolved
// questions, now answered); even-set copies 8/8 match the copies tables.

export type LibraryIssueType =
  | 'no-correct-option' // R1 — no correct option exists
  | 'no-unique-answer' // ssc-bangla-2nd Q15
  | 'answer-not-in-options' // ssc-general-science Q2
  | 'stem-rewording'; // R3/R5 — stem/distractor rewording needed

export type LibraryCopyState = 'held-empty' | 'answered-unverified' | 'deleted';

export interface LibraryReviewCopy {
  lessonId: string;
  state: LibraryCopyState;
  /** Text currently stored as the answer on an answered-unverified copy. */
  answeredText?: string;
}

export interface LibraryReviewItem {
  id: string; // `${bookId}--${label}`
  bookId: string;
  bookTitle: string;
  classLevel: string;
  lessonId: string;
  chapterTitle: string; // 'বহুনির্বাচনি প্রশ্ন (MCQ)' for all 41
  label: string;
  topic: string; // '' only for ssc-general-science Q2
  stem: string;
  options: [string, string, string, string]; // order = ক খ গ ঘ
  markedLetter: 'ক' | 'খ' | 'গ' | 'ঘ'; // UNVERIFIED R2-build mark, never an answer
  markedText: string;
  storedExplanation: string;
  verdict: 'WRONG' | 'UNCERTAIN'; // audit verdict from held_questions_full.json
  issueType: LibraryIssueType;
  reason: string;
  sourceHint: string | null; // verified source hint only; never a pre-filled answer
  copies: LibraryReviewCopy[];
}

/** Snapshot date of the live-held check this data was built from. */
export const LIBRARY_REVIEW_SNAPSHOT_LABEL = '৭ ডিসেম্বর ২০২৬';

export const LIBRARY_REVIEW_QUEUE: LibraryReviewItem[] = [
  {
    "id": "hsc-accounting-2nd-paper--Q10",
    "bookId": "hsc-accounting-2nd-paper",
    "bookTitle": "Accounting 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-accounting-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q10",
    "topic": "উৎপাদন ব্যয় হিসাব",
    "stem": "‘উৎপাদন ব্যয় হিসাব’ সম্পর্কে নিচের কোন বক্তব্যটি সত্য?",
    "options": [
      "দায়িত্ব হিসাববিজ্ঞানে প্রতিষ্ঠানকে ব্যয় কেন্দ্র, মুনাফা কেন্দ্র ও বিনিয়োগ কেন্দ্রে ভাগ করে প্রতিটি কেন্দ্রের দায়িত্বপ্রাপ্ত ব্যবস্থাপকের কার্যকারিতা মূল্যায়ন করা হয়।",
      "আর্থিক বিবরণী বিশ্লেষণে অনুপাত, প্রবণতা ও তুলনামূলক বিবরণী ব্যবহার করে প্রতিষ্ঠানের লাভজনকতা, তারল্য ও সচ্ছলতা বিচার করা হয়। বিশ্লেষণের ফল সিদ্ধান্ত নিতে সাহায্য করে।",
      "কোম্পানির আর্থিক বিবরণীতে আয় বিবরণী, উদ্বৃত্তপত্র ও নগদ প্রবাহ বিবরণী থাকে; কোম্পানি আইন অনুযায়ী এগুলো নির্দিষ্ট ছকে তৈরি করতে হয়।",
      "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।"
    ],
    "markedLetter": "ঘ",
    "markedText": "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।",
    "storedExplanation": "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।",
    "verdict": "WRONG",
    "issueType": "no-correct-option",
    "reason": "Same marked statement as Q9: false gross-profit formula (see Q9).",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-accounting-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-accounting-2nd-paper--Q9",
    "bookId": "hsc-accounting-2nd-paper",
    "bookTitle": "Accounting 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-accounting-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q9",
    "topic": "উৎপাদন ব্যয় হিসাব",
    "stem": "‘উৎপাদন ব্যয় হিসাব’ সম্পর্কে নিচের কোন বক্তব্যটি সঠিক?",
    "options": [
      "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।",
      "বাজেট হলো ভবিষ্যৎ আয়-ব্যয়ের পূর্ব পরিকল্পনা; বাজেটীয় নিয়ন্ত্রণে প্রকৃত ফলের সঙ্গে বাজেটের তুলনা করে পার্থক্য (ভ্যারিয়েন্স) বিশ্লেষণ করা হয়।",
      "মজুদ পণ্যের হিসাবরক্ষণে FIFO ও LIFO পদ্ধতিতে মজুদের মূল্য নির্ধারণ করা হয়; FIFO-তে প্রথমে কেনা পণ্য প্রথমে বিক্রি ধরা হয়। মজুদ মূল্যায়ন লাভকে প্রভাবিত করে।",
      "যৌথ মূলধনী কোম্পানির মূলধন শেয়ার বিক্রি করে সংগ্রহ করা হয়; অনুমোদিত, ইস্যুকৃত ও পরিশোধিত মূলধন আলাদা ধারণা। শেয়ার ইস্যুতে অধিহার বা অবহার হতে পারে।"
    ],
    "markedLetter": "ক",
    "markedText": "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।",
    "storedExplanation": "উৎপাদন ব্যয় হিসাবে কাঁচামাল, প্রত্যক্ষ শ্রম ও কারখানা উপরিব্যয় যোগ করে উৎপাদন ব্যয় নির্ণয় করা হয়। মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়।",
    "verdict": "WRONG",
    "issueType": "no-correct-option",
    "reason": "Marked statement contains a false formula: \"মোট ব্যয় থেকে বিক্রয় ব্যয় বাদ দিলে মোট লাভ পাওয়া যায়\" — gross profit is sales minus cost of goods sold, not total cost minus selling expense. First sentence (production-cost components) is correct, but the statement as a whole is false.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-accounting-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-chemistry-2nd-paper--Q13",
    "bookId": "hsc-chemistry-2nd-paper",
    "bookTitle": "Chemistry 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-chemistry-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q13",
    "topic": "পরিমাণগত রসায়ন",
    "stem": "‘পরিমাণগত রসায়ন’ সম্পর্কে নিচের কোন বক্তব্যটি সঠিক?",
    "options": [
      "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।",
      "অর্থনৈতিক রসায়নে শিল্পে রাসায়নিক উৎপাদন — ইউরিয়া সার, সিমেন্ট, কাচ ও কাগজ — নিয়ে আলোচনা করা হয়। বাংলাদেশের অর্থনীতিতে সার শিল্পের গুরুত্ব অনেক।",
      "পরিবেশ রসায়নে বায়ু, পানি ও মাটির দূষণ এবং তার প্রতিকার নিয়ে আলোচনা করা হয়। গ্রিনহাউস গ্যাস বাড়লে বৈশ্বিক উষ্ণায়ন হয়, আর ওজোন স্তর ক্ষয় হলে অতিবেগুনি রশ্মি বাড়ে।",
      "হাইড্রোকার্বন হলো কার্বন ও হাইড্রোজেনের যৌগ; অ্যালকেন, অ্যালকিন ও অ্যালকাইন — এই তিন শ্রেণি। অ্যালকিনের দ্বিবন্ধন থাকায় এরা বেশি সক্রিয়।"
    ],
    "markedLetter": "ক",
    "markedText": "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।",
    "storedExplanation": "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "\"প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়\" holds only for 1:1 stoichiometry; as an absolute claim it is false (e.g. H2SO4 + 2NaOH needs 2 mol base per mol acid). n = MV/1000 part is correct. Teacher to confirm intended scope.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-chemistry-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-chemistry-2nd-paper--Q14",
    "bookId": "hsc-chemistry-2nd-paper",
    "bookTitle": "Chemistry 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-chemistry-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "পরিমাণগত রসায়ন",
    "stem": "‘পরিমাণগত রসায়ন’ সম্পর্কে নিচের কোন বক্তব্যটি সত্য?",
    "options": [
      "জৈব যৌগ প্লাস্টিক, ঔষধ ও রঙ তৈরিতে ব্যবহৃত হয়, তবে প্লাস্টিক বর্জ্য পরিবেশ দূষণ করে। পরিবেশবান্ধব বিকল্প ও পুনর্ব্যবহারে দূষণ কমানো যায়।",
      "জৈব রসায়ন কার্বন যৌগের রসায়ন; কার্বনের চারটি বন্ধন গঠনের ক্ষমতার কারণে অসংখ্য জৈব যৌগ তৈরি হয়। জীবদেহের প্রায় সব অণু জৈব যৌগ।",
      "অ্যালকোহলে −OH কার্যকরী মূলক থাকে, যেমন ইথানল; ইথারে C−O−C বন্ধন থাকে। অ্যালকোহল জ্বালানি ও দ্রাবক হিসেবে ব্যবহৃত হয়।",
      "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।"
    ],
    "markedLetter": "ঘ",
    "markedText": "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।",
    "storedExplanation": "পরিমাণগত রসায়নে টাইট্রেশন দিয়ে অজানা দ্রবণের ঘনমাত্রা নির্ণয় করা হয়; মোল সংখ্যা n = MV/1000 সূত্র ব্যবহার করা হয়। প্রশমন বিন্দুতে অ্যাসিড ও ক্ষারের মোল সমান হয়।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "Same marked statement as Q13: equivalence-point mole equality stated without the 1:1 condition. Teacher review needed.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-chemistry-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-civics-good-governance-1st-paper--Q11",
    "bookId": "hsc-civics-good-governance-1st-paper",
    "bookTitle": "Civics and Good Governance 1st Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-civics-good-governance-1st-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q11",
    "topic": "অধিকার ও কর্তব্য",
    "stem": "‘অধিকার ও কর্তব্য’ প্রসঙ্গে নিচের কোন ধারণাটি সঠিক?",
    "options": [
      "জনমত হলো জনগণের সম্মিলিত মতামত; সংবাদমাধ্যম, সামাজিক যোগাযোগমাধ্যম ও সভা-সমাবেশে জনমত গড়ে ওঠে। সরকার জনমতের প্রতি শ্রদ্ধাশীল থাকলে গণতন্ত্র শক্তিশালী হয়।",
      "রাষ্ট্রের চারটি উপাদান — জনসমষ্টি, নির্দিষ্ট ভূখণ্ড, সরকার ও সার্বভৌমত্ব। রাষ্ট্র ছাড়া সুশৃঙ্খল সমাজজীবন সম্ভব নয়।",
      "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
      "রাজনৈতিক দল হলো একই আদর্শের মানুষের সংগঠন, যারা নির্বাচনে অংশ নিয়ে ক্ষমতায় যেতে চায়; দল জনমত গঠনে ও সরকারের সমালোচনায় ভূমিকা রাখে।"
    ],
    "markedLetter": "গ",
    "markedText": "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
    "storedExplanation": "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "Tail clause reads \"অধিকার ছাড়া কর্তব্য অর্থহীন নয়\" — the opposite of the standard rights-duties interdependence line (\"অধিকার ছাড়া কর্তব্য অর্থহীন\"); likely a stray \"নয়\" flipping the meaning. Definitions in the first part are correct. Teacher review needed.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-civics-good-governance-1st-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-civics-good-governance-1st-paper--Q12",
    "bookId": "hsc-civics-good-governance-1st-paper",
    "bookTitle": "Civics and Good Governance 1st Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-civics-good-governance-1st-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q12",
    "topic": "অধিকার ও কর্তব্য",
    "stem": "‘অধিকার ও কর্তব্য’ বুঝতে নিচের কোন ধারণাটি জানা জরুরি?",
    "options": [
      "সরকার হলো রাষ্ট্রের পরিচালনাকারী সংস্থা; গণতান্ত্রিক, রাজতান্ত্রিক ও একনায়কতান্ত্রিক সরকার — এই ধরনগুলো আছে। সরকারের তিনটি বিভাগ — আইন, শাসন ও বিচার বিভাগ।",
      "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
      "নির্বাচনে ভোটাররা ভোট দিয়ে প্রতিনিধি নির্বাচন করে; সুষ্ঠু নির্বাচন গণতন্ত্রের প্রাণ। নির্বাচন কমিশন নির্বাচন পরিচালনা করে।",
      "পৌরনীতি হলো নাগরিকের অধিকার, কর্তব্য ও রাষ্ট্রের সঙ্গে সম্পর্কের অধ্যয়ন; সুশাসন মানে স্বচ্ছ, জবাবদিহিমূলক ও আইনের শাসনভিত্তিক শাসন।"
    ],
    "markedLetter": "খ",
    "markedText": "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
    "storedExplanation": "অধিকার হলো নাগরিকের প্রাপ্য স্বাধীনতা, যেমন মতপ্রকাশের স্বাধীনতা; কর্তব্য হলো রাষ্ট্রের প্রতি দায়িত্ব, যেমন আইন মানা ও কর দেওয়া। অধিকার ছাড়া কর্তব্য অর্থহীন নয়, দুটোই জরুরি।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "Same marked statement as Q11: garbled/possibly flipped tail clause about rights and duties. Teacher review needed.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-civics-good-governance-1st-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-higher-mathematics-2nd-paper--Q13",
    "bookId": "hsc-higher-mathematics-2nd-paper",
    "bookTitle": "Higher Mathematics 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-higher-mathematics-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q13",
    "topic": "সম্ভাবনা",
    "stem": "‘সম্ভাবনা’ সম্পর্কে নিচের কোন বক্তব্যটি সঠিক?",
    "options": [
      "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।",
      "আংশিক ভগ্নাংশে জটিল ভগ্নাংশকে সরল ভগ্নাংশের যোগফলে ভেঙে লেখা হয়, যা যোগজীকরণে কাজে লাগে। হরের উৎপাদক অনুযায়ী ভগ্নাংশের রূপ ঠিক করা হয়।",
      "জটিল সংখ্যা z = a + ib, যেখানে i² = −1; মডুলাস |z| = √(a² + b²) ও আর্গুমেন্ট দিয়ে জটিল সংখ্যাকে আর্গান চিত্রে প্রকাশ করা যায়।",
      "কণিক হলো শঙ্কু ছেদ করে পাওয়া বক্ররেখা — উপবৃত্ত, পরাবৃত্ত ও অধিবৃত্ত। পরাবৃত্তের সমীকরণ y² = 4ax ও উপবৃত্তের সমীকরণ x²/a² + y²/b² = 1।"
    ],
    "markedLetter": "ক",
    "markedText": "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।",
    "storedExplanation": "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "Multiplication and addition rules stated unconditionally: P(A and B)=P(A)P(B) needs independent events; P(A or B)=P(A)+P(B) needs mutually exclusive events. As absolute claims both are false. Teacher to confirm intended conditions.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-higher-mathematics-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "hsc-higher-mathematics-2nd-paper--Q14",
    "bookId": "hsc-higher-mathematics-2nd-paper",
    "bookTitle": "Higher Mathematics 2nd Paper",
    "classLevel": "HSC",
    "lessonId": "hsc-higher-mathematics-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "সম্ভাবনা",
    "stem": "‘সম্ভাবনা’ সম্পর্কে নিচের কোন বক্তব্যটি সত্য?",
    "options": [
      "যোগজীকরণ দিয়ে বক্ররেখার নিচের ক্ষেত্রফল, ঘূর্ণায়মান বস্তুর আয়তন ও দূরত্ব-সময় সমস্যার সমাধান করা যায়। ক্ষেত্রফল = ∫y dx (সীমার মধ্যে)।",
      "বহুপদী সমীকরণের মূল ও সহগের সম্পর্ক ভিয়েতার সূত্রে দেওয়া হয়; দ্বিঘাত সমীকরণের মূলের প্রকৃতি নির্ণায়ক b² − 4ac-এর চিহ্নে নির্ভর করে।",
      "বিপরীত ত্রিকোণমিতিক ফাংশন, যেমন sin⁻¹x, ত্রিকোণমিতিক মান থেকে কোণ বের করে। এদের মুখ্য মানের পরিসর জানতে হয়।",
      "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।"
    ],
    "markedLetter": "ঘ",
    "markedText": "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।",
    "storedExplanation": "সম্ভাবনা P(E) = অনুকূল ফলাফল / মোট ফলাফল; দুটি ঘটনার একত্রে ঘটার সম্ভাবনা গুণনের নিয়মে, আর যেকোনো একটি ঘটার সম্ভাবনা যোগের নিয়মে বের করা হয়।",
    "verdict": "UNCERTAIN",
    "issueType": "no-correct-option",
    "reason": "Same marked statement as Q13: probability rules without independence / mutual-exclusivity conditions. Teacher review needed.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "hsc-higher-mathematics-2nd-paper--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "ssc-bangla-2nd-paper--Q15",
    "bookId": "ssc-bangla-2nd-paper",
    "bookTitle": "বাংলা ২য় পত্র (Bangla 2nd Paper)",
    "classLevel": "SSC",
    "lessonId": "ssc-bangla-2nd-paper--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q15",
    "topic": "অ",
    "stem": "‘অ’ দিয়ে শুরু হওয়া সন্ধির উদাহরণ কোনটি?",
    "options": [
      "বিদ্যালয়",
      "পরীক্ষা",
      "স্বাগতম",
      "দিগন্ত"
    ],
    "markedLetter": "ক",
    "markedText": "বিদ্যালয়",
    "storedExplanation": "‘বিদ্যালয়’ = বিদ্যা + আলয়; ‘আ’ স্বরধ্বনির মিলনে সন্ধি হয়েছে।",
    "verdict": "UNCERTAIN",
    "issueType": "no-unique-answer",
    "reason": "Stem \"‘অ’ দিয়ে শুরু হওয়া সন্ধির উদাহরণ কোনটি?\" has no unique answer: বিদ্যালয় (বিদ্যা+আলয়), স্বাগতম (সু+আগতম) and দিগন্ত (দিক্‌+অন্ত) are all সন্ধি words whose second part starts with অ/আ — three of the four options fit the stem as worded. Teacher to reword the stem (e.g. ask for the বিদ্যা+আলয় example) or replace the question.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a",
        "state": "held-empty"
      },
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a-set2",
        "state": "answered-unverified",
        "answeredText": "বিদ্যালয়"
      },
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a-set4",
        "state": "answered-unverified",
        "answeredText": "বিদ্যালয়"
      },
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a-set6",
        "state": "answered-unverified",
        "answeredText": "বিদ্যালয়"
      },
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a-set3",
        "state": "deleted"
      },
      {
        "lessonId": "ssc-bangla-2nd-paper--part-a-set5",
        "state": "deleted"
      }
    ]
  },
  {
    "id": "ssc-general-science--Q2",
    "bookId": "ssc-general-science",
    "bookTitle": "সাধারণ বিজ্ঞান (General Science)",
    "classLevel": "SSC",
    "lessonId": "ssc-general-science--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "",
    "stem": "সালোকসংশ্লেষণ কোথায় ঘটে?",
    "options": [
      "পাতার ক্লোরোফিলে",
      "মূলে",
      "ফুলে",
      "কাণ্ডের ছালে"
    ],
    "markedLetter": "ক",
    "markedText": "পাতার ক্লোরোফিলে",
    "storedExplanation": "পাতায় থাকা ক্লোরোফিল সূর্যের আলো ব্যবহার করে সালোকসংশ্লেষণ ঘটায়।",
    "verdict": "UNCERTAIN",
    "issueType": "answer-not-in-options",
    "reason": "Marked answer \"পাতার ক্লোরোফিলে\" is imprecise: photosynthesis takes place in the chloroplast (ক্লোরোপ্লাস্ট); chlorophyll is the pigment inside it, not the site. The same stem in ssc-biology is answered \"পাতার ক্লোরোপ্লাস্টে\", so the two books contradict each other. Teacher to confirm whether to correct this to ক্লোরোপ্লাস্টে.",
    "sourceHint": "এনসিটিবি নবম শ্রেণির বিজ্ঞান, অধ্যায় ১০.৩; teachers.gov.bd",
    "copies": [
      {
        "lessonId": "ssc-general-science--part-a",
        "state": "held-empty"
      },
      {
        "lessonId": "ssc-general-science--part-a-set2",
        "state": "answered-unverified",
        "answeredText": "পাতার ক্লোরোফিলে"
      },
      {
        "lessonId": "ssc-general-science--part-a-set4",
        "state": "answered-unverified",
        "answeredText": "পাতার ক্লোরোফিলে"
      },
      {
        "lessonId": "ssc-general-science--part-a-set3",
        "state": "deleted"
      }
    ]
  },
  {
    "id": "technical-bmt-computer-applications--Q14",
    "bookId": "technical-bmt-computer-applications",
    "bookTitle": "কম্পিউটার অ্যাপ্লিকেশন (HSC BMT)",
    "classLevel": "Bmt",
    "lessonId": "technical-bmt-computer-applications--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "হিসাব সফটওয়্যার পরিচিতি",
    "stem": "নিচের কোনটি ‘হিসাব সফটওয়্যার পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "সফটওয়্যারে দৈনিক বিক্রি লেখা।",
      "সরবরাহকারীকে ই-মেইলে অর্ডার পাঠানো।",
      "হিসাবের ফাইলের ব্যাকআপ রাখা।",
      "Excel-এ একটি দোকানের পূর্ণ মাসের হিসাব বানানো।"
    ],
    "markedLetter": "ক",
    "markedText": "সফটওয়্যারে দৈনিক বিক্রি লেখা।",
    "storedExplanation": "হিসাব সফটওয়্যার হলো কম্পিউটারে জাবেদা, খতিয়ান ও আর্থিক বিবরণী তৈরির প্রোগ্রাম।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘হিসাব সফটওয়্যার পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"Excel-এ একটি দোকানের পূর্ণ মাসের হিসাব বানানো\" is also a defensible example of making accounts on a computer program — the book own definition is \"কম্পিউটারে জাবেদা, খতিয়ান ও আর্থিক বিবরণী তৈরির প্রোগ্রাম\", and building a month of accounts in Excel is the same kind of act (computerised bookkeeping) as the marked (ক) \"সফটওয়্যারে দৈনিক বিক্রি লেখা\", differing only in tool (Excel vs unspecified software) and scope (monthly vs daily). Same pattern as the R3 secretarial Q6 hold (typing a letter is also writing a letter). Teacher to reword the stem or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-bmt-computer-applications--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-bmt-entrepreneurship-and-self-employment--Q2",
    "bookId": "technical-bmt-entrepreneurship-and-self-employment",
    "bookTitle": "উদ্যোক্তা ও আত্মকর্মসংস্থান (HSC BMT)",
    "classLevel": "Bmt",
    "lessonId": "technical-bmt-entrepreneurship-and-self-employment--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "উদ্যোক্তা ধারণা",
    "stem": "নিচের কোনটি ‘উদ্যোক্তা ধারণা’-এর সঠিক উদাহরণ?",
    "options": [
      "এলাকায় ভালো ফাস্টফুডের দোকান না থাকায় সেটি শুরু করা।",
      "দোকান শুরুর আগে পরিকল্পনায় খরচের তালিকা লেখা।",
      "নিজের ছোট কারখানা শুরু করা একজন উদ্যোক্তা।",
      "ব্যর্থ হয়েও হাল না ছাড়া একজন উদ্যোক্তার গুণ।"
    ],
    "markedLetter": "গ",
    "markedText": "নিজের ছোট কারখানা শুরু করা একজন উদ্যোক্তা।",
    "storedExplanation": "উদ্যোক্তা হলো ঝুঁকি নিয়ে নতুন ব্যবসা শুরু করে তা পরিচালনা করা ব্যক্তি।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘উদ্যোক্তা ধারণা’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"এলাকায় ভালো ফাস্টফুডের দোকান না থাকায় সেটি শুরু করা\" is also a person starting a new business — the same kind of act as the marked (গ) \"নিজের ছোট কারখানা শুরু করা একজন উদ্যোক্তা\" under the definition \"ঝুঁকি নিয়ে নতুন ব্যবসা শুরু করে তা পরিচালনা করা ব্যক্তি\", differing only in the type of business (fast-food shop vs factory). Note (ক) is itself the marked answer of Q6 (ব্যবসায় ধারণা খোঁজা). Teacher to reword the stem or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-bmt-entrepreneurship-and-self-employment--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-bmt-production-management-and-marketing--Q12",
    "bookId": "technical-bmt-production-management-and-marketing",
    "bookTitle": "উৎপাদন ব্যবস্থাপনা ও বিপণন (HSC BMT)",
    "classLevel": "Bmt",
    "lessonId": "technical-bmt-production-management-and-marketing--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q12",
    "topic": "প্রচার",
    "stem": "নিচের কোনটি ‘প্রচার’-এর সঠিক উদাহরণ?",
    "options": [
      "ক্রেতা দাম ও মান দেখে পণ্য বেছে নেয়।",
      "একটি পরিচিত ব্র্যান্ডের সাবান ক্রেতা বারবার কেনে।",
      "ফেসবুক পেজে পণ্যের ছবি দিয়ে বিজ্ঞাপন দেওয়া।",
      "পোস্টার দিয়ে নতুন পণ্যের বিজ্ঞাপন দেওয়া।"
    ],
    "markedLetter": "ঘ",
    "markedText": "পোস্টার দিয়ে নতুন পণ্যের বিজ্ঞাপন দেওয়া।",
    "storedExplanation": "প্রচার হলো বিজ্ঞাপন, ছাড় ও প্রচারণায় পণ্য সম্পর্কে ক্রেতাকে জানানো।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘প্রচার’-এর সঠিক উদাহরণ\" has no unique answer: distractor (গ) \"ফেসবুক পেজে পণ্যের ছবি দিয়ে বিজ্ঞাপন দেওয়া\" is also an advertisement informing customers about a product — the same kind of act as the marked (ঘ) \"পোস্টার দিয়ে নতুন পণ্যের বিজ্ঞাপন দেওয়া\" under the definition \"বিজ্ঞাপন, ছাড় ও প্রচারণায় পণ্য সম্পর্কে ক্রেতাকে জানানো\", differing only in medium (Facebook vs poster). The book uses the same statement as the marked answer of Q18 (ডিজিটাল বিপণন). Teacher to reword the stem or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-bmt-production-management-and-marketing--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-hsc-vocational-computer-and-information-technology--Q14",
    "bookId": "technical-hsc-vocational-computer-and-information-technology",
    "bookTitle": "কম্পিউটার ও তথ্যপ্রযুক্তি (HSC Vocational — ট্রেড)",
    "classLevel": "Hsc Vocational",
    "lessonId": "technical-hsc-vocational-computer-and-information-technology--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "ডেটা নিরাপত্তা",
    "stem": "নিচের কোনটি ‘ডেটা নিরাপত্তা’-এর সঠিক উদাহরণ?",
    "options": [
      "গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখা।",
      "ক্লাউডে ছবি রেখে ফোন থেকে দেখা।",
      "একটি ওয়েবসাইট বানানোর প্রকল্পের ধাপ সাজানো।",
      "গ্রাহকের পাসওয়ার্ড কাউকে না জানানো।"
    ],
    "markedLetter": "ক",
    "markedText": "গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখা।",
    "storedExplanation": "ডেটা নিরাপত্তা হলো তথ্য ব্যাকআপ রাখা ও অনুমতি ছাড়া কেউ যাতে না পায়, তা নিশ্চিত করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘ডেটা নিরাপত্তা’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"গ্রাহকের পাসওয়ার্ড কাউকে না জানানো\" (not disclosing a customer password) directly satisfies the second clause of the book own definition \"তথ্য ব্যাকআপ রাখা ও অনুমতি ছাড়া কেউ যাতে না পায়, তা নিশ্চিত করা\" — keeping data from unauthorised access — alongside the marked (ক) \"গুরুত্বপূর্ণ ফাইলের ব্যাকআপ রাখা\". The book uses the same statement as the marked answer of Q20 (কর্মক্ষেত্র নৈতিকতা). Teacher to reword the stem or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-hsc-vocational-computer-and-information-technology--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-agro-based-food--Q2",
    "bookId": "technical-ssc-vocational-agro-based-food",
    "bookTitle": "এগ্রোবেইজড ফুড (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-agro-based-food--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "কৃষিভিত্তিক খাদ্য পরিচিতি",
    "stem": "নিচের কোনটি ‘কৃষিভিত্তিক খাদ্য পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "গম ভাঙিয়ে আটা তৈরি করা।",
      "দুধ জ্বাল দিয়ে ঘি তৈরি করা।",
      "খাদ্য ধরার আগে হাত ধোয়া।",
      "ধান থেকে চাল ও মুড়ি তৈরি করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "ধান থেকে চাল ও মুড়ি তৈরি করা।",
    "storedExplanation": "কৃষিভিত্তিক খাদ্য হলো ধান, গম, ফল, সবজি, দুধ ও মাছের মতো কৃষিজ পণ্য প্রক্রিয়া করে খাওয়ার উপযোগী খাদ্য তৈরি করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘কৃষিভিত্তিক খাদ্য পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: the book's own definition explicitly lists গম and দুধ as inputs processed into food, so distractor (ক) \"গম ভাঙিয়ে আটা তৈরি করা\" and (খ) \"দুধ জ্বাল দিয়ে ঘি তৈরি করা\" also satisfy it, alongside the marked (ঘ). Teacher to reword the stem or replace two of the three options.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-agro-based-food--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-architectural-drafting-with-cad--Q2",
    "bookId": "technical-ssc-vocational-architectural-drafting-with-cad",
    "bookTitle": "আর্কিটেকচারাল ড্রাফটিং উইথ ক্যাড (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-architectural-drafting-with-cad--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "স্থাপত্য ড্রাফটিং পরিচিতি",
    "stem": "নিচের কোনটি ‘স্থাপত্য ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "তিন কক্ষের বাড়ির প্ল্যান আঁকা।",
      "দোতলা বাড়ির সেকশন আঁকা।",
      "জমিতে বাড়ির অবস্থান দেখানো।",
      "একটি বাড়ির নকশা আঁকা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "একটি বাড়ির নকশা আঁকা।",
    "storedExplanation": "স্থাপত্য ড্রাফটিং হলো ভবনের সঠিক মাপের নকশা আঁকা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘স্থাপত্য ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"তিন কক্ষের বাড়ির প্ল্যান আঁকা\" is literally also \"ভবনের নকশা আঁকা\" (the definition), the same kind as the marked (ঘ) \"একটি বাড়ির নকশা আঁকা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-architectural-drafting-with-cad--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-bee-keeping--Q2",
    "bookId": "technical-ssc-vocational-bee-keeping",
    "bookTitle": "বি কিপিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-bee-keeping--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "মৌমাছি পালন পরিচিতি",
    "stem": "নিচের কোনটি ‘মৌমাছি পালন পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কাঠের বাক্সে মৌচাক বসানো।",
      "শীতে মৌমাছিকে চিনির শরবত দেওয়া।",
      "মধু নেওয়ার সময় মুখোশ পরা।",
      "বাড়ির পাশে মৌচাক বসানো।"
    ],
    "markedLetter": "ঘ",
    "markedText": "বাড়ির পাশে মৌচাক বসানো।",
    "storedExplanation": "মৌমাছি পালন হলো মৌচাকে মৌমাছি রেখে মধু ও মোম পাওয়া।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘মৌমাছি পালন পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"কাঠের বাক্সে মৌচাক বসানো\" is the same kind of hive-setting as the marked (ঘ) \"বাড়ির পাশে মৌচাক বসানো\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-bee-keeping--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-building-maintenance--Q2",
    "bookId": "technical-ssc-vocational-building-maintenance",
    "bookTitle": "বিল্ডিং মেইনটেন্যান্স (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-building-maintenance--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "ভবন রক্ষণাবেক্ষণ পরিচিতি",
    "stem": "নিচের কোনটি ‘ভবন রক্ষণাবেক্ষণ পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "ছাদের ফাটা জায়গায় জলছাদ দেওয়া।",
      "লিক হওয়া পাইপে নতুন জয়েন্ট লাগানো।",
      "বন্ধ ড্রেন পরিষ্কার করা।",
      "ভবনের ফাটা দেয়াল পরীক্ষা করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "ভবনের ফাটা দেয়াল পরীক্ষা করা।",
    "storedExplanation": "ভবন রক্ষণাবেক্ষণ হলো ভবনের দেয়াল, ছাদ, দরজা, পানি ও বিদ্যুৎ ব্যবস্থা নিয়মিত পরীক্ষা করে ঠিক রাখা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘ভবন রক্ষণাবেক্ষণ পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: the marked option is itself a narrow task (inspecting a cracked wall), and the distractors — waterproofing a cracked roof, fixing a leaking pipe joint, cleaning a blocked drain — are all maintenance work of the same kind under the definition \"ভবন ঠিক রাখার কাজ\". Teacher to reword the stem (e.g. ask for the whole-trade example) or replace the distractors.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-building-maintenance--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-civil-construction-and-safety--Q2",
    "bookId": "technical-ssc-vocational-civil-construction-and-safety",
    "bookTitle": "সিভিল কন্সট্রাকশন অ্যান্ড সেফটি (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-civil-construction-and-safety--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "নির্মাণ পরিচিতি",
    "stem": "নিচের কোনটি ‘নির্মাণ পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "বাড়ির ভিত্তি ঢালাই করা।",
      "ছাদের স্ল্যাব কংক্রিট ঢালাই করা।",
      "নির্মাণস্থলে সতর্ক চিহ্ন লাগানো।",
      "একটি বাড়ির ভিত্তি খোঁড়া।"
    ],
    "markedLetter": "ঘ",
    "markedText": "একটি বাড়ির ভিত্তি খোঁড়া।",
    "storedExplanation": "নির্মাণ হলো ভিত্তি, দেয়াল, ছাদ ও ফিনিশিং করে ভবন তৈরি করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘নির্মাণ পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"বাড়ির ভিত্তি ঢালাই করা\" and (খ) \"ছাদের স্ল্যাব কংক্রিট ঢালাই করা\" are construction work of the same kind as the marked (ঘ) \"একটি বাড়ির ভিত্তি খোঁড়া\". Teacher to reword or replace the distractors.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-civil-construction-and-safety--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-civil-drafting-with-cad--Q2",
    "bookId": "technical-ssc-vocational-civil-drafting-with-cad",
    "bookTitle": "সিভিল ড্রাফটিং উইথ ক্যাড (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-civil-drafting-with-cad--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "ড্রাফটিং পরিচিতি",
    "stem": "নিচের কোনটি ‘ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কম্পিউটারে বাড়ির প্ল্যান আঁকা।",
      "দুই কক্ষের বাড়ির প্ল্যান আঁকা।",
      "প্ল্যান প্রিন্ট করে ফাইলে রাখা।",
      "বাড়ির প্ল্যান কাগজে আঁকা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "বাড়ির প্ল্যান কাগজে আঁকা।",
    "storedExplanation": "ড্রাফটিং হলো ভবন ও কাঠামোর সঠিক মাপের নকশা আঁকা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"দুই কক্ষের বাড়ির প্ল্যান আঁকা\" is literally drawing a house plan, the same kind as the marked (ঘ) \"বাড়ির প্ল্যান কাগজে আঁকা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-civil-drafting-with-cad--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-dyeing-printing-and-finishing--Q2",
    "bookId": "technical-ssc-vocational-dyeing-printing-and-finishing",
    "bookTitle": "ডাইং, প্রিন্টিং অ্যান্ড ফিনিশিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-dyeing-printing-and-finishing--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "রং ও ডাইং পরিচিতি",
    "stem": "নিচের কোনটি ‘রং ও ডাইং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কাপড় রংয়ের ড্রামে ডুবিয়ে রং করা।",
      "কাঠের ব্লকে ফুলের ছাপ দেওয়া।",
      "নমুনা কাপড়ের সাথে রং মেলানো।",
      "সাদা কাপড় নীল রং করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "সাদা কাপড় নীল রং করা।",
    "storedExplanation": "রং ও ডাইং হলো কাপড় বা সুতায় রং লাগিয়ে তার রং বদলানো।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘রং ও ডাইং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"কাপড় রংয়ের ড্রামে ডুবিয়ে রং করা\" literally is dyeing cloth (the definition \"কাপড়ে রং করা\"), the same kind as the marked answer. Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-dyeing-printing-and-finishing--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-dyeing-printing-and-finishing--Q8",
    "bookId": "technical-ssc-vocational-dyeing-printing-and-finishing",
    "bookTitle": "ডাইং, প্রিন্টিং অ্যান্ড ফিনিশিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-dyeing-printing-and-finishing--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q8",
    "topic": "প্রিন্টিং পদ্ধতি",
    "stem": "নিচের কোনটি ‘প্রিন্টিং পদ্ধতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কাপড়ে ফুলের নকশা ছাপা।",
      "টি-শার্টে স্ক্রিন প্রিন্ট করা।",
      "নমুনা কাপড়ের সাথে রং মেলানো।",
      "সাদা কাপড় নীল রং করা।"
    ],
    "markedLetter": "ক",
    "markedText": "কাপড়ে ফুলের নকশা ছাপা।",
    "storedExplanation": "প্রিন্টিং পদ্ধতি হলো কাপড়ের উপর নকশা বা ছবি ছাপানো।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘প্রিন্টিং পদ্ধতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"টি-শার্টে স্ক্রিন প্রিন্ট করা\" literally is printing a design on cloth (the definition \"কাপড়ে নকশা ছাপা\"), the same kind as the marked answer. Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-dyeing-printing-and-finishing--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-food-processing-and-preservation--Q2",
    "bookId": "technical-ssc-vocational-food-processing-and-preservation",
    "bookTitle": "ফুড প্রসেসিং অ্যান্ড প্রিজারভেশন (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-food-processing-and-preservation--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "খাদ্য সংরক্ষণ",
    "stem": "নিচের কোনটি ‘খাদ্য সংরক্ষণ’-এর সঠিক উদাহরণ?",
    "options": [
      "রোদে মরিচ শুকানো।",
      "আমের আচার বানানো।",
      "আচার বানিয়ে আম সংরক্ষণ করা।",
      "গরমে দুধ তাড়াতাড়ি নষ্ট হয়।"
    ],
    "markedLetter": "গ",
    "markedText": "আচার বানিয়ে আম সংরক্ষণ করা।",
    "storedExplanation": "খাদ্য সংরক্ষণ হলো খাবার পচন থেকে বাঁচিয়ে বেশিদিন ভালো রাখার পদ্ধতি।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘খাদ্য সংরক্ষণ’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"রোদে মরিচ শুকানো\" (drying, a taught preservation method) and (খ) \"আমের আচার বানানো\" (pickling, taught as preservation) both also fit the definition alongside the marked answer. Teacher to reword the stem or replace the distractors.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-food-processing-and-preservation--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-garment-finishing--Q2",
    "bookId": "technical-ssc-vocational-garment-finishing",
    "bookTitle": "গার্মেন্ট ফিনিশিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-garment-finishing--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "পোশাক ফিনিশিং পরিচিতি",
    "stem": "নিচের কোনটি ‘পোশাক ফিনিশিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "শার্ট ইস্ত্রি করে ভাঁজ করা।",
      "শার্টে বোতাম লাগানো।",
      "শার্টে দাগ আছে কি না দেখা।",
      "শার্ট সেলাইয়ের পর ইস্ত্রি করে প্যাকিং করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "শার্ট সেলাইয়ের পর ইস্ত্রি করে প্যাকিং করা।",
    "storedExplanation": "পোশাক ফিনিশিং হলো সেলাইয়ের পর ধোয়া, ইস্ত্রি, পরীক্ষা ও প্যাকিং করে পোশাক বিক্রির উপযোগী করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘পোশাক ফিনিশিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"শার্ট ইস্ত্রি করে ভাঁজ করা\" (ironing + folding) is one of the final finishing tasks, i.e. an instance of \"পোশাকের শেষ কাজ করা\", the same kind as the marked (ironing + packing after sewing). Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-garment-finishing--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-general-electrical-works--Q2",
    "bookId": "technical-ssc-vocational-general-electrical-works",
    "bookTitle": "জেনারেল ইলেকট্রিক্যাল ওয়ার্কস (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-general-electrical-works--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "বৈদ্যুতিক কাজ পরিচিতি",
    "stem": "নিচের কোনটি ‘বৈদ্যুতিক কাজ পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "দেয়ালে সুইচ লাগানো।",
      "নতুন ঘরে ওয়্যারিং করা।",
      "ঘরে সিলিং ফ্যান লাগানো।",
      "ঘরে নতুন সুইচ লাগানো।"
    ],
    "markedLetter": "ঘ",
    "markedText": "ঘরে নতুন সুইচ লাগানো।",
    "storedExplanation": "বৈদ্যুতিক কাজ হলো তার, সুইচ ও যন্ত্র লাগিয়ে বিদ্যুৎ সরবরাহের কাজ করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘বৈদ্যুতিক কাজ পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"দেয়ালে সুইচ লাগানো\" is the same activity (fitting a switch) as the marked (ঘ) \"ঘরে নতুন সুইচ লাগানো\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-general-electrical-works--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-it-support-and-iot-basics--Q2",
    "bookId": "technical-ssc-vocational-it-support-and-iot-basics",
    "bookTitle": "আইটি সাপোর্ট অ্যান্ড আইওটি বেসিকস (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-it-support-and-iot-basics--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "আইটি সাপোর্ট পরিচিতি",
    "stem": "নিচের কোনটি ‘আইটি সাপোর্ট পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কম্পিউটারে উইন্ডোজ চালানো।",
      "ইন্টারনেটে তথ্য খোঁজা।",
      "ইন্টারনেট না চললে রাউটার পরীক্ষা করা।",
      "কম্পিউটার চালু না হলে সাহায্য করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "কম্পিউটার চালু না হলে সাহায্য করা।",
    "storedExplanation": "আইটি সাপোর্ট হলো কম্পিউটার ও নেটওয়ার্কের সমস্যা ঠিক করে ব্যবহারকারীকে সাহায্য করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘আইটি সাপোর্ট পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (গ) \"ইন্টারনেট না চললে রাউটার পরীক্ষা করা\" (checking the router when the internet fails) literally satisfies the definition \"কম্পিউটার সমস্যায় সাহায্য করা\"; troubleshooting is inside the IT-support genus, the same kind as the marked (helping when the computer will not start). Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-it-support-and-iot-basics--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-knitting--Q2",
    "bookId": "technical-ssc-vocational-knitting",
    "bookTitle": "নিটিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-knitting--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "নিটিং পরিচিতি",
    "stem": "নিচের কোনটি ‘নিটিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "নিটিং মেশিনে কাপড় বোনা।",
      "সোয়েটারে ডোরাকাটা নকশা বোনা।",
      "গেঞ্জির মাপ ঠিক আছে কি না দেখা।",
      "নিটিং মেশিনে গেঞ্জি বোনা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "নিটিং মেশিনে গেঞ্জি বোনা।",
    "storedExplanation": "নিটিং হলো সুতা দিয়ে ফাঁস বুনে গেঞ্জি, সোয়েটার ও মোজা তৈরির কাজ।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘নিটিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"নিটিং মেশিনে কাপড় বোনা\" literally satisfies the definition \"সুতা বুনে কাপড় তৈরি করা\", the same kind as the marked (ঘ) \"নিটিং মেশিনে গেঞ্জি বোনা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-knitting--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-livestock-rearing-and-farming--Q4",
    "bookId": "technical-ssc-vocational-livestock-rearing-and-farming",
    "bookTitle": "লাইভস্টক রিয়ারিং অ্যান্ড ফার্মিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-livestock-rearing-and-farming--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q4",
    "topic": "গরু পালন",
    "stem": "নিচের কোনটি ‘গরু পালন’-এর সঠিক উদাহরণ?",
    "options": [
      "গাভিকে সময়মতো প্রজনন করানো।",
      "গোবর দিয়ে কম্পোস্ট সার বানানো।",
      "গাভিকে প্রতিদিন খড় ও ঘাস দেওয়া।",
      "গরুকে খড়ের সাথে দানা দেওয়া।"
    ],
    "markedLetter": "গ",
    "markedText": "গাভিকে প্রতিদিন খড় ও ঘাস দেওয়া।",
    "storedExplanation": "গরু পালন হলো গরুকে খাবার, পানি ও থাকার জায়গা দিয়ে যত্নে পালন করা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘গরু পালন’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"গরুকে খড়ের সাথে দানা দেওয়া\" (feeding grain with hay) is the same kind (feeding the cow) as the marked (গ) \"গাভিকে প্রতিদিন খড় ও ঘাস দেওয়া\". Note the same feeding statement is the marked answer of Q8 (খাদ্য ও পুষ্টি); the book distinguishes the two questions only by topic label. Teacher to reword one of the two questions or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-livestock-rearing-and-farming--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-masonry--Q8",
    "bookId": "technical-ssc-vocational-masonry",
    "bookTitle": "মেসনরি (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-masonry--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q8",
    "topic": "দেয়াল গাঁথুনি",
    "stem": "নিচের কোনটি ‘দেয়াল গাঁথুনি’-এর সঠিক উদাহরণ?",
    "options": [
      "সোজা করে ইটের দেয়াল গাঁথা।",
      "বাড়ির ভিত্তি গাঁথা।",
      "কর্নিক দিয়ে মসলা লাগানো।",
      "ইট দিয়ে বাড়ির দেয়াল গাঁথা।"
    ],
    "markedLetter": "ক",
    "markedText": "সোজা করে ইটের দেয়াল গাঁথা।",
    "storedExplanation": "দেয়াল গাঁথুনি হলো মসলা দিয়ে ইট সারি সারি সাজিয়ে দেয়াল তোলা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘দেয়াল গাঁথুনি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"ইট দিয়ে বাড়ির দেয়াল গাঁথা\" is the same kind (building a brick wall) as the marked (ক) \"সোজা করে ইটের দেয়াল গাঁথা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-masonry--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-mechanical-drafting-with-cad--Q14",
    "bookId": "technical-ssc-vocational-mechanical-drafting-with-cad",
    "bookTitle": "মেকানিক্যাল ড্রাফটিং উইথ ক্যাড (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-mechanical-drafting-with-cad--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "যন্ত্রাংশের অঙ্কন",
    "stem": "নিচের কোনটি ‘যন্ত্রাংশের অঙ্কন’-এর সঠিক উদাহরণ?",
    "options": [
      "একটি বাক্সের তিনটি দৃশ্য আঁকা।",
      "একটি গিয়ারের নকশা আঁকা।",
      "নকশা প্রিন্ট করে ফাইলে রাখা।",
      "একটি বোল্টের নকশা আঁকা।"
    ],
    "markedLetter": "খ",
    "markedText": "একটি গিয়ারের নকশা আঁকা।",
    "storedExplanation": "যন্ত্রাংশের অঙ্কন হলো একটি অংশের সব মাপসহ পূর্ণ নকশা আঁকা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘যন্ত্রাংশের অঙ্কন’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"একটি বোল্টের নকশা আঁকা\" is also a machine-part design, the same kind as the marked (খ) \"একটি গিয়ারের নকশা আঁকা\" (bolt and gear are both machine parts). Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-mechanical-drafting-with-cad--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-mechanical-drafting-with-cad--Q2",
    "bookId": "technical-ssc-vocational-mechanical-drafting-with-cad",
    "bookTitle": "মেকানিক্যাল ড্রাফটিং উইথ ক্যাড (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-mechanical-drafting-with-cad--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "যান্ত্রিক ড্রাফটিং পরিচিতি",
    "stem": "নিচের কোনটি ‘যান্ত্রিক ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "কম্পাস দিয়ে বৃত্ত আঁকা।",
      "একটি যন্ত্রাংশের আইসোমেট্রিক ছবি আঁকা।",
      "একটি পাম্পের অ্যাসেম্বলি নকশা আঁকা।",
      "একটি বোল্টের নকশা আঁকা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "একটি বোল্টের নকশা আঁকা।",
    "storedExplanation": "যান্ত্রিক ড্রাফটিং হলো যন্ত্রাংশের সঠিক মাপের নকশা আঁকা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘যান্ত্রিক ড্রাফটিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"একটি যন্ত্রাংশের আইসোমেট্রিক ছবি আঁকা\" and (গ) \"একটি পাম্পের অ্যাসেম্বলি নকশা আঁকা\" both literally are drawing machine designs (the definition \"যন্ত্রের নকশা আঁকা\"), the same kind as the marked (ঘ) \"একটি বোল্টের নকশা আঁকা\". Teacher to reword the stem or replace the distractors.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-mechanical-drafting-with-cad--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-patient-care-technique--Q10",
    "bookId": "technical-ssc-vocational-patient-care-technique",
    "bookTitle": "পেশেন্ট কেয়ার টেকনিক (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-patient-care-technique--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q10",
    "topic": "পরিষ্কার-পরিচ্ছন্নতা",
    "stem": "নিচের কোনটি ‘পরিষ্কার-পরিচ্ছন্নতা’-এর সঠিক উদাহরণ?",
    "options": [
      "সকালের ওষুধ সময়মতো দেওয়া।",
      "রোগীর সেবার আগে হাত ধোয়া।",
      "রোগীর অনুমতি নিয়ে পরীক্ষা করা।",
      "রোগীর হাত-মুখ ধুয়ে দেওয়া।"
    ],
    "markedLetter": "ঘ",
    "markedText": "রোগীর হাত-মুখ ধুয়ে দেওয়া।",
    "storedExplanation": "পরিষ্কার-পরিচ্ছন্নতা হলো রোগীর শরীর, কাপড় ও ঘর পরিষ্কার রাখা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘পরিষ্কার-পরিচ্ছন্নতা’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"রোগীর সেবার আগে হাত ধোয়া\" (washing hands before caring for the patient) also satisfies the definition \"রোগী ও ঘর পরিষ্কার রাখা\" — hand hygiene is cleanliness — even though the book uses the same act as the marked answer of Q18 (সংক্রমণ প্রতিরোধ). Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-patient-care-technique--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-patient-care-technique--Q2",
    "bookId": "technical-ssc-vocational-patient-care-technique",
    "bookTitle": "পেশেন্ট কেয়ার টেকনিক (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-patient-care-technique--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "রোগীর সেবা পরিচিতি",
    "stem": "নিচের কোনটি ‘রোগীর সেবা পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "থার্মোমিটার দিয়ে জ্বর মাপা।",
      "রোগীর হাত-মুখ ধুয়ে দেওয়া।",
      "অজ্ঞান রোগীকে পাশে শুইয়ে ডাক্তার ডাকা।",
      "শয্যাশায়ী রোগীকে পানি খাওয়ানো।"
    ],
    "markedLetter": "ঘ",
    "markedText": "শয্যাশায়ী রোগীকে পানি খাওয়ানো।",
    "storedExplanation": "রোগীর সেবা হলো অসুস্থ মানুষের খাবার, পরিষ্কার ও আরামের যত্ন নেওয়া।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘রোগীর সেবা পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: the marked option is itself a single care act (giving water to a bedridden patient), and the distractors — measuring fever with a thermometer, washing the patient's hands and face, laying an unconscious patient on their side and calling a doctor — are all care acts of the same kind under the definition \"অসুস্থ মানুষের যত্ন নেওয়া\". Teacher to reword the stem (e.g. ask for the whole-trade example) or replace the distractors.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-patient-care-technique--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-plumbing-and-pipe-fitting--Q8",
    "bookId": "technical-ssc-vocational-plumbing-and-pipe-fitting",
    "bookTitle": "প্লাম্বিং অ্যান্ড পাইপ ফিটিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-plumbing-and-pipe-fitting--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q8",
    "topic": "পানির লাইন",
    "stem": "নিচের কোনটি ‘পানির লাইন’-এর সঠিক উদাহরণ?",
    "options": [
      "ছাদের ট্যাংক থেকে রান্নাঘরে পানির লাইন দেওয়া।",
      "ট্যাপ ঘুরিয়ে পানি বন্ধ করা।",
      "ফিতা দিয়ে পাইপ মেপে কাটা।",
      "বাড়িতে পানির লাইন বসানো।"
    ],
    "markedLetter": "ক",
    "markedText": "ছাদের ট্যাংক থেকে রান্নাঘরে পানির লাইন দেওয়া।",
    "storedExplanation": "পানির লাইন হলো ট্যাংক থেকে ট্যাপ পর্যন্ত পানি আনার পাইপের পথ।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘পানির লাইন’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"বাড়িতে পানির লাইন বসানো\" (installing a water line in a house) is literally a water line, satisfying \"পানি আনার পথ\" the same way as the marked (ক) \"ছাদের ট্যাংক থেকে রান্নাঘরে পানির লাইন দেওয়া\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-plumbing-and-pipe-fitting--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-secretarial-science--Q16",
    "bookId": "technical-ssc-vocational-secretarial-science",
    "bookTitle": "সেক্রেটারিয়াল সায়েন্স (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q16",
    "topic": "রেকর্ড",
    "stem": "নিচের কোনটি ‘রেকর্ড’-এর সঠিক উদাহরণ?",
    "options": [
      "সভার সিদ্ধান্ত খাতায় লেখা।",
      "কম্পিউটারে হিসাবের খাতা রাখা।",
      "অফিসের কাজের তালিকা তৈরি করা।",
      "কম্পিউটারে চিঠি টাইপ করা।"
    ],
    "markedLetter": "ক",
    "markedText": "সভার সিদ্ধান্ত খাতায় লেখা।",
    "storedExplanation": "রেকর্ড হলো অফিসের চিঠি, খরচ ও সিদ্ধান্ত লিখে রাখা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘রেকর্ড’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"কম্পিউটারে হিসাবের খাতা রাখা\" (keeping an accounts book on a computer) literally is \"অফিসের হিসাব রাখা\" (the রেকর্ড definition) alongside the marked (ক) \"সভার সিদ্ধান্ত খাতায় লেখা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-secretarial-science--Q2",
    "bookId": "technical-ssc-vocational-secretarial-science",
    "bookTitle": "সেক্রেটারিয়াল সায়েন্স (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "সচিবালয় পরিচিতি",
    "stem": "নিচের কোনটি ‘সচিবালয় পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "একটি আবেদনপত্র লেখা।",
      "কম্পিউটারে চিঠি টাইপ করা।",
      "সভার সিদ্ধান্ত খাতায় লেখা।",
      "অফিসে চিঠি লিখে ফাইল করা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "অফিসে চিঠি লিখে ফাইল করা।",
    "storedExplanation": "সচিবালয় হলো অফিসের চিঠি, ফাইল ও সভার কাজ পরিচালনার বিদ্যা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘সচিবালয় পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"একটি আবেদনপত্র লেখা\" (writing an application) is also the secretary's work under the definition \"অফিসের সচিবের কাজ\", the same kind as the marked (ঘ) \"অফিসে চিঠি লিখে ফাইল করা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-secretarial-science--Q6",
    "bookId": "technical-ssc-vocational-secretarial-science",
    "bookTitle": "সেক্রেটারিয়াল সায়েন্স (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q6",
    "topic": "চিঠি লেখা",
    "stem": "নিচের কোনটি ‘চিঠি লেখা’-এর সঠিক উদাহরণ?",
    "options": [
      "কম্পিউটারে হিসাবের খাতা রাখা।",
      "একটি আবেদনপত্র লেখা।",
      "কম্পিউটারে চিঠি টাইপ করা।",
      "সভার আগে এজেন্ডা তৈরি করা।"
    ],
    "markedLetter": "খ",
    "markedText": "একটি আবেদনপত্র লেখা।",
    "storedExplanation": "চিঠি লেখা হলো সঠিক ভাষা ও নিয়মে অফিসের চিঠি লেখা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘চিঠি লেখা’-এর সঠিক উদাহরণ\" has no unique answer: distractor (গ) \"কম্পিউটারে চিঠি টাইপ করা\" (typing a letter on a computer) is also writing a letter under the definition \"সরকারি ও ব্যবসায়িক চিঠি লেখা\" — typing is one way of writing a letter. Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-secretarial-science--Q8",
    "bookId": "technical-ssc-vocational-secretarial-science",
    "bookTitle": "সেক্রেটারিয়াল সায়েন্স (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q8",
    "topic": "ফাইল",
    "stem": "নিচের কোনটি ‘ফাইল’-এর সঠিক উদাহরণ?",
    "options": [
      "চিঠি ফাইলে নম্বর দিয়ে রাখা।",
      "ফোনে অতিথির নাম ও বার্তা লেখা।",
      "সভার সিদ্ধান্ত খাতায় লেখা।",
      "অফিসে চিঠি লিখে ফাইল করা।"
    ],
    "markedLetter": "ক",
    "markedText": "চিঠি ফাইলে নম্বর দিয়ে রাখা।",
    "storedExplanation": "ফাইল হলো চিঠি ও কাগজপত্র নাম ও তারিখ অনুযায়ী গুছিয়ে রাখা।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘ফাইল’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"অফিসে চিঠি লিখে ফাইল করা\" explicitly includes filing (\"ফাইল করা\"), so it also satisfies the definition \"কাগজপত্র গুছিয়ে রাখা\" alongside the marked (ক) \"চিঠি ফাইলে নম্বর দিয়ে রাখা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-secretarial-science--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-tourism-and-hospitality--Q14",
    "bookId": "technical-ssc-vocational-tourism-and-hospitality",
    "bookTitle": "ট্যুরিজম অ্যান্ড হসপিটালিটি (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-tourism-and-hospitality--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q14",
    "topic": "গাইড",
    "stem": "নিচের কোনটি ‘গাইড’-এর সঠিক উদাহরণ?",
    "options": [
      "অতিথিকে পরিষ্কার তোয়ালে দেওয়া।",
      "পর্যটককে সমুদ্রসৈকত ঘুরিয়ে দেখানো।",
      "হোটেলে অতিথির জিনিস নিরাপদে রাখা।",
      "কক্সবাজারে পর্যটকদের ঘুরতে সাহায্য করা।"
    ],
    "markedLetter": "খ",
    "markedText": "পর্যটককে সমুদ্রসৈকত ঘুরিয়ে দেখানো।",
    "storedExplanation": "গাইড হলো পর্যটককে দর্শনীয় জায়গা ঘুরিয়ে দেখানো ও বুঝিয়ে দেওয়া।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘গাইড’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ঘ) \"কক্সবাজারে পর্যটকদের ঘুরতে সাহায্য করা\" (helping tourists go around in Cox's Bazar) is also guiding — showing tourists around — the same kind as the marked (খ) \"পর্যটককে সমুদ্রসৈকত ঘুরিয়ে দেখানো\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-tourism-and-hospitality--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-weaving--Q2",
    "bookId": "technical-ssc-vocational-weaving",
    "bookTitle": "উইভিং (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-weaving--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "তাঁত পরিচিতি",
    "stem": "নিচের কোনটি ‘তাঁত পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "তাঁতে শাটল বসানো।",
      "শাড়িতে ফুলের নকশা বোনা।",
      "শাড়ির নকশা সমান কি না দেখা।",
      "হস্তচালিত তাঁতে শাড়ি বোনা।"
    ],
    "markedLetter": "ঘ",
    "markedText": "হস্তচালিত তাঁতে শাড়ি বোনা।",
    "storedExplanation": "তাঁত হলো সুতা বুনে কাপড় তৈরির যন্ত্র ও কাজ।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘তাঁত পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (খ) \"শাড়িতে ফুলের নকশা বোনা\" (weaving a floral design into a sari) is also weaving on a loom, the same kind as the marked (ঘ) \"হস্তচালিত তাঁতে শাড়ি বোনা\". Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-weaving--part-a",
        "state": "held-empty"
      }
    ]
  },
  {
    "id": "technical-ssc-vocational-welding-and-fabrication--Q2",
    "bookId": "technical-ssc-vocational-welding-and-fabrication",
    "bookTitle": "ওয়েল্ডিং অ্যান্ড ফেব্রিকেশন (SSC Vocational — ট্রেড)",
    "classLevel": "Ssc Vocational",
    "lessonId": "technical-ssc-vocational-welding-and-fabrication--part-a",
    "chapterTitle": "বহুনির্বাচনি প্রশ্ন (MCQ)",
    "label": "Q2",
    "topic": "ওয়েল্ডিং পরিচিতি",
    "stem": "নিচের কোনটি ‘ওয়েল্ডিং পরিচিতি’-এর সঠিক উদাহরণ?",
    "options": [
      "গ্যাস ওয়েল্ডিংয়ে পাতলা পাত জোড়া দেওয়া।",
      "গ্যাস কাটারে লোহার পাত কাটা।",
      "ওয়েল্ডিংয়ের সময় হেলমেট পরা।",
      "আর্ক ওয়েল্ডিংয়ে দুটি লোহার পাত জোড়া লাগানো।"
    ],
    "markedLetter": "ঘ",
    "markedText": "আর্ক ওয়েল্ডিংয়ে দুটি লোহার পাত জোড়া লাগানো।",
    "storedExplanation": "ওয়েল্ডিং হলো তাপ দিয়ে দুটি ধাতব অংশ গলিয়ে জোড়া লাগানোর পদ্ধতি।",
    "verdict": "UNCERTAIN",
    "issueType": "stem-rewording",
    "reason": "Stem \"‘ওয়েল্ডিং পরিচিতি’-এর সঠিক উদাহরণ\" has no unique answer: distractor (ক) \"গ্যাস ওয়েল্ডিংয়ে পাতলা পাত জোড়া দেওয়া\" also satisfies the definition \"তাপ দিয়ে ধাতু জোড়া লাগানো\" (joining metal with heat) exactly like the marked (ঘ) arc-welding example; (ক) is itself the marked answer of Q6 (গ্যাস ওয়েল্ডিং). Teacher to reword or replace the distractor.",
    "sourceHint": null,
    "copies": [
      {
        "lessonId": "technical-ssc-vocational-welding-and-fabrication--part-a",
        "state": "held-empty"
      }
    ]
  }
];
