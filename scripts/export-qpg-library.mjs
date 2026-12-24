// Eduvelto — export library question packs into Question Maker chunks.
//
// Source of truth: the Markdown exam packs under
// ~/workspace/eduorbit/content/ (the same packs load-library-content.mjs
// loads into Firestore `lessons`). This script parses them READ-ONLY
// and writes static JSON chunks under public/qpg-library/ plus a
// generated metadata manifest src/lib/qpgLibraryManifest.ts, so the
// Question Maker picker can offer Madrasah / Technical / SSC / HSC
// library pools without bundling ~10k questions into JS and without
// per-paper Firestore reads.
//
// Honesty rules: questions are original practice questions from the
// packs (pack headers say so) — labelled library practice, never
// board, never verified. Outside Class 8 the packs are type-parts
// (MCQ / short / broad sets per book), NOT book chapters — the unit
// is named as a type set, chapters are never invented. Invalid
// records (MCQ without 4 options + correct letter, short/written
// without an answer) are skipped and counted, never repaired by
// guessing. Duplicates (same normalised text + type, within the
// library or against the existing academic pool) are dropped.
//
// Usage: node scripts/export-qpg-library.mjs [--stats]

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = join(__dirname, '..');
const CONTENT_ROOT = '/home/hatch/workspace/eduorbit/content';
const OUT_DIR = join(REPO, 'public', 'qpg-library');
const MANIFEST_PATH = join(REPO, 'src', 'lib', 'qpgLibraryManifest.ts');
const STATS_ONLY = process.argv.includes('--stats');

const BN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
const normDigits = (s) => s.replace(/[০-৯]/g, (d) => BN_DIGITS[d]);
const clean = (s) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
// NFKC: য়/ড়/ঢ় composition variants of one question must collide.
const normText = (s) => clean(s).normalize('NFKC').toLowerCase().replace(/[।.,;:!?'"‘’“”()\-–—]/g, '').replace(/\s+/g, ' ');

// Folder -> picker placement. SSC packs serve Class 9 (Class 10 shares
// the pool, same as the academic set); HSC packs serve Class 11
// (Class 12 shares). Madrasah/Technical levels are their own classIds.
const FOLDER_MAP = {
  'ssc-science': { stream: 'general', classId: 'class-9' },
  'ssc-commerce': { stream: 'general', classId: 'class-9' },
  'ssc-humanities': { stream: 'general', classId: 'class-9' },
  'hsc-science': { stream: 'general', classId: 'class-11' },
  'hsc-commerce': { stream: 'general', classId: 'class-11' },
  'hsc-humanities': { stream: 'general', classId: 'class-11' },
  'madrasa-dakhil': { stream: 'madrasah', classId: 'dakhil' },
  'madrasa-alim': { stream: 'madrasah', classId: 'alim' },
  'madrasa-fazil': { stream: 'madrasah', classId: 'fazil' },
  'madrasa-kamil': { stream: 'madrasah', classId: 'kamil' },
  'technical-ssc-vocational': { stream: 'technical', classId: 'ssc-vocational' },
  'technical-hsc-vocational': { stream: 'technical', classId: 'hsc-vocational' },
  'technical-bmt': { stream: 'technical', classId: 'bmt' },
};

// Pack subject slug -> existing taxonomy subject id (general stream).
// Unmapped general slugs become their own subject id (added to the
// taxonomy bands by hand when they appear — the script reports them).
const SUBJECT_MAP = {
  'bangla-1st-paper': 'bangla-1st',
  'bangla-2nd-paper': 'bangla-2nd',
  'english-1st-paper': 'english-1st',
  'english-2nd-paper': 'english-2nd',
  'bangladesh-global-studies': 'bgs',
  'bangladesh-and-global-studies': 'bgs',
  'general-science': 'science',
  'computer-studies': 'ict',
  'higher-mathematics': 'higher-math',
  'higher-mathematics-1st-paper': 'higher-math',
  'higher-mathematics-2nd-paper': 'higher-math',
  'mathematics': 'math',
  'finance-banking': 'finance',
  'business-entrepreneurship': 'business',
  'agriculture-studies': 'agriculture',
  'religion-islam': 'islam',
  'islam-religion': 'islam',
  'civics-citizenship': 'civics',
  'geography-environment': 'geography',
  'history-bangladesh-world-civilization': 'history',
  // HSC 1st/2nd papers merge into the single taxonomy subject; the
  // book stays visible as its own chapter unit (see chapterId).
  'bangla-1st-paper': 'bangla',
  'bangla-2nd-paper': 'bangla',
  'english-1st-paper': 'english',
  'english-2nd-paper': 'english',
  'civics-good-governance-1st-paper': 'civics',
  'civics-good-governance-2nd-paper': 'civics',
  'finance-banking-insurance-1st-paper': 'finance',
  'finance-banking-insurance-2nd-paper': 'finance',
  'islamic-history-culture-1st-paper': 'islamic-history',
  'islamic-history-culture-2nd-paper': 'islamic-history',
  'business-organization-management-1st-paper': 'business-org',
  'business-organization-management-2nd-paper': 'business-org',
  'production-management-marketing-1st-paper': 'production-mgmt',
  'production-management-marketing-2nd-paper': 'production-mgmt',
};
for (const base of ['accounting','biology','chemistry','economics','geography','history','logic','physics','psychology','sociology']) {
  SUBJECT_MAP[`${base}-1st-paper`] = base;
  SUBJECT_MAP[`${base}-2nd-paper`] = base;
}
// Bangla book names for HSC packs whose header title is English-only.
const BN_BOOK_NAME = {
  accounting: 'হিসাববিজ্ঞান', biology: 'জীববিজ্ঞান', chemistry: 'রসায়ন',
  economics: 'অর্থনীতি', geography: 'ভূগোল', history: 'ইতিহাস',
  logic: 'যুক্তিবিদ্যা', physics: 'পদার্থবিজ্ঞান', psychology: 'মনোবিজ্ঞান',
  sociology: 'সমাজবিজ্ঞান', bangla: 'বাংলা', english: 'English',
  'higher-math': 'উচ্চতর গণিত', ict: 'তথ্য ও যোগাযোগ প্রযুক্তি',
  civics: 'পৌরনীতি ও সুশাসন', finance: 'ফিন্যান্স, ব্যাংকিং ও বীমা',
  'islamic-history': 'ইসলামের ইতিহাস ও সংস্কৃতি',
  'business-org': 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা',
  'production-mgmt': 'উৎপাদন ব্যবস্থাপনা ও বিপণন',
};
function bookTitleBn(slug, subjectId, packTitle) {
  if (/[\u0980-\u09FF]/.test(packTitle)) return packTitle;
  const base = BN_BOOK_NAME[subjectId];
  if (!base) return packTitle;
  if (slug.endsWith('-1st-paper')) return `${base} ১ম পত্র`;
  if (slug.endsWith('-2nd-paper')) return `${base} ২য় পত্র`;
  return base;
}

function subjectSlugOf(file) {
  return basename(file, '.md')
    .replace(/-(?:exam|mcq|broad-extra)-pack-01$/, '')
    .replace(/-pack-01$/, '');
}

function parseHeader(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|$/);
    if (m && m[1].trim() && !/^-+$/.test(m[1].trim()) && m[1].trim() !== 'Field') {
      out[m[1].trim()] = m[2].trim();
    }
  }
  return out;
}

const Q_START = /^\*\*\s*(Q|SA|B|E|প্রশ্ন)\s*([0-9০-৯]+)\s*[.)]\s*(.*)$/;
const OPTION_RES = [
  /^\(?([কখগঘ])\)\s*(.+)$/,
  /^-?\s*\(?([A-Da-d])\)\s*(.+)$/,
];
const BN_LETTER = { 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D' };
const CORRECT_RE = /^(?:-\s*)?\*\*\s*(?:Correct answer|সঠিক উত্তর|Answer)\s*:\s*\*?\*?\s*\(?([কখগঘA-Da-d])\)\s*(.*)$/;
const EXPLAIN_RE = /^\*\*\s*(?:ব্যাখ্যা(?:\s*\(বাংলায়\))?|Explanation|সহজ ব্যাখ্যা)\s*:\s*\*\*\s*(.*)$/;
const ANSWER_RE = /^\*\*\s*(?:উত্তর(?:\s*\(বাংলায়\))?|Answer(?:\s*\(English\))?|সহজ বাংলা উত্তর|সহজ উত্তর|Model answer|নমুনা উত্তর)\s*:\s*\*\*\s*(.*)$/;

function parsePart(partText, type) {
  const lines = partText.split('\n');
  const cutAt = lines.findIndex((l) => /^##\s+(Answer key|Notes)/.test(l) || /^\*End of Pack/.test(l));
  const kept = cutAt >= 0 ? lines.slice(0, cutAt) : lines;
  const questions = [];
  let current = null;
  let field = null; // 'answer' | 'explanation' continuation
  const push = () => { if (current) questions.push(current); current = null; field = null; };
  for (const raw of kept) {
    const line = raw.trim();
    if (!line || line === '---') continue;
    const qm = line.match(Q_START);
    if (qm) {
      push();
      current = {
        n: parseInt(normDigits(qm[2]), 10),
        kind: qm[1],
        question: clean(qm[3]),
        options: [],
        correctLetter: '',
        answer: '',
        explanation: '',
      };
      continue;
    }
    if (!current) continue;
    const cm = line.match(CORRECT_RE);
    if (cm && type === 'mcq') {
      current.correctLetter = BN_LETTER[cm[1]] || cm[1].toUpperCase();
      // "। ব্যাখ্যা: ..." tail on the same line (technical/madrasa packs).
      const tail = clean(cm[2]);
      const ex = tail.match(/ব্যাখ্যা\s*:\s*(.+)$/);
      if (ex) current.explanation = ex[1].trim();
      else if (tail && !current.answer) current.answer = tail;
      field = null;
      continue;
    }
    const em = line.match(EXPLAIN_RE);
    if (em) { current.explanation = clean(em[1]); field = 'explanation'; continue; }
    const am = line.match(ANSWER_RE);
    if (am) {
      const tail = clean(am[1]);
      if (type === 'mcq') {
        // English packs: **Answer:** (b) text. Explanation follows.
        const lm = tail.match(/^\(([কখগঘA-Da-d])\)\s*(.*)$/);
        if (lm) {
          current.correctLetter = BN_LETTER[lm[1]] || lm[1].toUpperCase();
          current.answer = lm[2].trim();
          field = null;
          continue;
        }
      }
      current.answer = tail;
      field = 'answer';
      continue;
    }
    if (type === 'mcq' && !field) {
      let matched = false;
      for (const re of OPTION_RES) {
        const om = line.match(re);
        if (om) {
          const letter = BN_LETTER[om[1]] || om[1].toUpperCase();
          if (!current.options.some((o) => o.letter === letter)) {
            current.options.push({ letter, text: clean(om[2]) });
          }
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }
    if (field) {
      const cont = clean(line.replace(/^-\s+/, ''));
      if (cont && !/^\*মূল লিখিত প্রশ্ন/.test(line)) {
        current[field] = current[field] ? `${current[field]} ${cont}` : cont;
      }
    }
  }
  push();
  return questions;
}

function partType(heading) {
  if (/MCQ|বহুনির্বাচনি/i.test(heading)) return 'mcq';
  if (/Short|সংক্ষিপ্ত/i.test(heading)) return 'short';
  return 'written'; // Broad / Creative / Composition / রচনা — written work
}

function parsePack(filePath, folder) {
  const text = readFileSync(filePath, 'utf8');
  const header = parseHeader(text);
  const title = clean(header.Paper || header.Subject || subjectSlugOf(filePath)).replace(/\s*\([^()]*\)\s*$/, '');
  const partRe = /^#\s+(?:Part\s+([A-C])\s*[—–-]\s*|([কখগ])-বিভাগ\s*[—–-]\s*)(.+)$/gm;
  const headings = [...text.matchAll(partRe)];
  const parts = [];
  for (let i = 0; i < headings.length; i++) {
    const heading = headings[i][3].trim();
    const start = headings[i].index + headings[i][0].length;
    const end = i + 1 < headings.length ? headings[i + 1].index : text.length;
    const type = partType(heading);
    parts.push({ heading, type, questions: parsePart(text.slice(start, end), type) });
  }
  return { title, parts };
}

// Existing academic pool texts (dedupe against the picker pool).
function existingPoolTexts() {
  const texts = new Set();
  const libDir = join(REPO, 'src', 'lib');
  for (const f of readdirSync(libDir)) {
    if (!/^public(Academic|Bcs)/.test(f) || !f.endsWith('.ts')) continue;
    const src = readFileSync(join(libDir, f), 'utf8');
    for (const m of src.matchAll(/questionText:\s*'((?:[^'\\]|\\.)*)'/g)) {
      texts.add(normText(m[1].replace(/\\'/g, "'")));
    }
    for (const m of src.matchAll(/stimulus:\s*'((?:[^'\\]|\\.)*)'/g)) {
      texts.add(normText(m[1].replace(/\\'/g, "'")));
    }
  }
  return texts;
}

const TYPE_LABEL = {
  mcq: { bn: 'বহুনির্বাচনি (MCQ)', en: 'MCQ' },
  short: { bn: 'সংক্ষিপ্ত প্রশ্ন', en: 'Short Questions' },
  written: { bn: 'রচনামূলক প্রশ্ন', en: 'Written Questions' },
};
const TYPE_MARKS = { mcq: 1, short: 2, written: 5 };


// Class 8: real book chapters (parts A=MCQ, B=সংক্ষিপ্ত, C=সৃজনশীল)
// from the filled lesson export that was loaded into Firestore
// (render-check-2026-12-04-library-books). Chapter = real chapter,
// topics = question types inside it.
const CLASS8_DIR = '/home/hatch/workspace/eduorbit/render-check-2026-12-04-library-books/class8/filled';
const CLASS8_SUBJECT = {
  agriculture: 'agriculture', bangla: 'bangla', bgs: 'bgs',
  buddhist: 'religion-buddhist', christian: 'religion-christian',
  english: 'english', hindu: 'religion-hindu',
  'home-science': 'home-science', ict: 'ict', islam: 'islam',
  math: 'math', science: 'science',
};

function parseCq(text, answer) {
  const m = text.match(/^([\s\S]*?)\nক\)\s*([\s\S]*?)\nখ\)\s*([\s\S]*?)\nগ\)\s*([\s\S]*?)\nঘ\)\s*([\s\S]*)$/);
  if (!m) return null;
  const stimulus = clean(m[1].replace(/^উদ্দীপক\s*:\s*/, ''));
  const labels = ['ক', 'খ', 'গ', 'ঘ'];
  const marks = [1, 2, 3, 4];
  // Answer outline split "ক. ... খ. ... গ. ... ঘ. ..." when present.
  const outlines = ['', '', '', ''];
  if (answer) {
    const am = answer.match(/ক\.\s*([\s\S]*?)\s*খ\.\s*([\s\S]*?)\s*গ\.\s*([\s\S]*?)\s*ঘ\.\s*([\s\S]*)$/);
    if (am) for (let i = 0; i < 4; i++) outlines[i] = clean(am[i + 1]);
    else outlines[0] = clean(answer);
  }
  return {
    stimulus,
    parts: labels.map((label, i) => ({
      label, marks: marks[i], question: clean(m[i + 2]), answerOutline: outlines[i],
    })),
  };
}

function addClass8(chunks, seen, stats) {
  if (!existsSync(CLASS8_DIR)) return;
  for (const file of readdirSync(CLASS8_DIR).filter((f) => /^c8-.*-filled\.json$/.test(f)).sort()) {
    const data = JSON.parse(readFileSync(join(CLASS8_DIR, file), 'utf8'));
    const bookSlug = data.book_id.replace(/^c8-/, '');
    const subjectId = CLASS8_SUBJECT[bookSlug] || bookSlug;
    const chunkKey = `general-class-8-${subjectId}`;
    if (!chunks.has(chunkKey)) {
      chunks.set(chunkKey, {
        stream: 'general', classId: 'class-8', subjectId,
        subjectTitleBn: data.title, chapters: new Map(),
      });
    }
    const chunk = chunks.get(chunkKey);
    for (const lesson of data.lessons) {
      const chapterId = `lib-${lesson.chapter_id}`;
      if (!chunk.chapters.has(chapterId)) {
        const nameBn = lesson.title.replace(/\s*—\s*(বহুনির্বাচনি প্রশ্ন|সংক্ষিপ্ত প্রশ্নোত্তর|সৃজনশীল প্রশ্ন|রচনামূলক প্রশ্ন)\s*$/, '');
        chunk.chapters.set(chapterId, { id: chapterId, type: 'chapter', nameBn, questions: [] });
      }
      const chapter = chunk.chapters.get(chapterId);
      const type = lesson.part === 'A' ? 'mcq' : lesson.part === 'B' ? 'short' : 'cq';
      for (const q of lesson.questions) {
        stats.parsed++;
        const questionText = clean(q.question || '');
        let extra = {};
        if (type === 'mcq') {
          const options = (q.options || []).map((o) => ({ letter: o.letter, text: clean(o.text) }));
          if (options.length !== 4 || !q.correctLetter) { stats.invalid++; continue; }
          extra = { options, correctLetter: q.correctLetter };
        } else if (type === 'cq') {
          const cq = parseCq(q.question || '', q.answer || '');
          if (!cq) { stats.invalid++; continue; }
          extra = { stimulus: cq.stimulus, parts: cq.parts };
        } else if (!questionText || !(q.answer || q.explanation)) {
          stats.invalid++; continue;
        }
        const key = `${type}:${normText(questionText)}`;
        if (seen.has(normText(questionText)) || seen.has(key)) { stats.duplicate++; continue; }
        seen.add(key);
        chapter.questions.push({
          id: `${chapterId}-${type}-${chapter.questions.length + 1}`,
          chapterId,
          chapterNameBn: chapter.nameBn,
          topicId: type,
          topicNameBn: type === 'cq' ? 'সৃজনশীল (CQ)' : TYPE_LABEL[type].bn,
          topicNameEn: type === 'cq' ? 'Creative (CQ)' : TYPE_LABEL[type].en,
          type,
          difficulty: 'unspecified',
          verified: true,
          source: 'library-practice',
          cognitiveLevel: 'unspecified',
          nature: 'unspecified',
          questionText: type === 'cq' ? extra.stimulus : questionText,
          ...extra,
          explanation: clean(q.explanation || q.answer || ''),
          sourceNote: 'Eduvelto লাইব্রেরি অনুশীলন প্রশ্ন (মূল অনুশীলন প্যাক)',
          marks: type === 'cq' ? 10 : TYPE_MARKS[type],
        });
        stats.kept++;
        stats.byType[type] = (stats.byType[type] || 0) + 1;
        stats.byStream.general = (stats.byStream.general || 0) + 1;
      }
    }
  }
}

function main() {
  const seen = existingPoolTexts();
  const stats = { parsed: 0, kept: 0, invalid: 0, duplicate: 0, byType: {}, byStream: {} };
  // chunkKey -> { stream, classId, subjectId, subjectTitleBn, chapters: Map }
  const chunks = new Map();
  const unmappedSubjects = new Set();

  for (const [folder, place] of Object.entries(FOLDER_MAP)) {
    const dir = join(CONTENT_ROOT, folder);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const slug = subjectSlugOf(file);
      let subjectId = slug;
      if (place.stream === 'general') {
        subjectId = SUBJECT_MAP[slug] || slug;
        // SSC keeps 1st/2nd-paper subjects; HSC merges into one.
        if (place.classId === 'class-9') {
          const sscPaper = { 'bangla-1st-paper': 'bangla-1st', 'bangla-2nd-paper': 'bangla-2nd', 'english-1st-paper': 'english-1st', 'english-2nd-paper': 'english-2nd' };
          if (sscPaper[slug]) subjectId = sscPaper[slug];
        }
        if (!SUBJECT_MAP[slug]) unmappedSubjects.add(`${place.classId}:${slug}`);
      }
      const parsed = parsePack(join(dir, file), folder);
      const title = bookTitleBn(slug, subjectId, parsed.title);
      const parts = parsed.parts;
      const chunkKey = `${place.stream}-${place.classId}-${subjectId}`;
      if (!chunks.has(chunkKey)) {
        chunks.set(chunkKey, {
          stream: place.stream, classId: place.classId, subjectId,
          subjectTitleBn: title, chapters: new Map(),
        });
      }
      const chunk = chunks.get(chunkKey);
      for (const part of parts) {
        const chapterId = `lib-${chunkKey}-${slug}-${part.type}`;
        if (!chunk.chapters.has(chapterId)) {
          chunk.chapters.set(chapterId, {
            id: chapterId, type: part.type, questions: [],
          });
        }
        const chapter = chunk.chapters.get(chapterId);
        for (const q of part.questions) {
          stats.parsed++;
          const validMcq = part.type === 'mcq'
            && q.options.length === 4 && q.correctLetter
            && q.options.some((o) => o.letter === q.correctLetter);
          const validWritten = part.type !== 'mcq' && q.question && (q.answer || q.explanation);
          if (!q.question || !(validMcq || validWritten)) { stats.invalid++; continue; }
          const key = `${part.type}:${normText(q.question)}`;
          if (seen.has(normText(q.question)) || seen.has(key)) { stats.duplicate++; continue; }
          seen.add(key);
          const id = `${chapterId}-${chapter.questions.length + 1}`;
          chapter.questions.push({
            id,
            chapterId,
            chapterNameBn: `${title} — ${TYPE_LABEL[part.type].bn}`,
            topicId: part.type,
            topicNameBn: TYPE_LABEL[part.type].bn,
            topicNameEn: TYPE_LABEL[part.type].en,
            type: part.type,
            difficulty: 'unspecified',
            verified: true,
            source: 'library-practice',
            cognitiveLevel: 'unspecified',
            nature: 'unspecified',
            questionText: q.question,
            ...(part.type === 'mcq'
              ? { options: q.options.sort((a, b) => a.letter.localeCompare(b.letter)), correctLetter: q.correctLetter }
              : {}),
            explanation: q.explanation || q.answer || '',
            sourceNote: 'Eduvelto লাইব্রেরি অনুশীলন প্রশ্ন (মূল অনুশীলন প্যাক)',
            marks: TYPE_MARKS[part.type],
          });
          stats.kept++;
          stats.byType[part.type] = (stats.byType[part.type] || 0) + 1;
          stats.byStream[place.stream] = (stats.byStream[place.stream] || 0) + 1;
        }
      }
    }
  }

  addClass8(chunks, seen, stats);
  // Cross-type duplicate stems are KEPT by design (the dedupe key
  // above is type+text: an MCQ and a short question may share a
  // stem, and each type-only selection needs its variant), but
  // they must stay visible in the stats — the 21 Dec 2026 audit
  // found 302 such MCQ+short pairs inside single subject files
  // (exact-stem count; this normalised global count also catches
  // punctuation variants and cross-file pairs, so it reads higher),
  // masked by a test that only checked same-type duplicates.
  // selectQpgQuestions dedupes them within one selection; pool
  // deletion still needs the owner's keep-one rule.
  const stemTypes = new Map();
  stats.crossTypeDuplicateStem = 0;
  for (const chunk of chunks.values()) {
    for (const chapter of chunk.chapters.values()) {
      for (const q of chapter.questions) {
        const key = normText(q.questionText);
        const firstType = stemTypes.get(key);
        if (firstType === undefined) stemTypes.set(key, q.type);
        else if (firstType !== q.type) stats.crossTypeDuplicateStem++;
      }
    }
  }
  console.log('STATS', JSON.stringify(stats, null, 1));
  console.log('UNMAPPED general subjects:', [...unmappedSubjects].sort().join(', '));
  const chunkList = [...chunks.entries()]
    .map(([key, c]) => ({ key, ...c, chapters: [...c.chapters.values()].filter((ch) => ch.questions.length > 0) }))
    .filter((c) => c.chapters.length > 0)
    .sort((a, b) => a.key.localeCompare(b.key));
  for (const c of chunkList) {
    const counts = c.chapters.map((ch) => `${ch.type}:${ch.questions.length}`).join(' ');
    console.log(`CHUNK ${c.key} | ${c.subjectTitleBn} | ${counts}`);
  }
  if (STATS_ONLY) return;

  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const manifest = [];
  for (const c of chunkList) {
    const questions = c.chapters.flatMap((ch) => ch.questions);
    writeFileSync(join(OUT_DIR, `${c.key}.json`), JSON.stringify({ questions }));
    manifest.push({
      chunk: c.key,
      stream: c.stream,
      classId: c.classId,
      subjectId: c.subjectId,
      subjectTitleBn: c.subjectTitleBn,
      chapters: c.chapters.map((ch) => ({
        id: ch.id,
        type: ch.type,
        nameBn: ch.nameBn || ch.questions[0].chapterNameBn,
        count: ch.questions.length,
        counts: Object.fromEntries(
          ['mcq', 'cq', 'short', 'written'].map((t) => [
            t, ch.questions.filter((q) => q.type === t).length,
          ]),
        ),
      })),
    });
  }
  const ts = `// GENERATED by scripts/export-qpg-library.mjs — do not edit by hand.
// Library practice pools for the Question Maker (11 Dec 2026 batch 1):
// metadata only; question bodies live in public/qpg-library/*.json
// and are fetched lazily per subject. Units are type sets
// (MCQ / সংক্ষিপ্ত / রচনামূলক) from the library exam packs — the packs
// carry no book-chapter granularity outside Class 8, so no chapter
// names are invented here.

export interface QpgLibraryChapterMeta {
  id: string;
  type: 'mcq' | 'short' | 'written' | 'chapter';
  counts: { mcq: number; cq: number; short: number; written: number };
  nameBn: string;
  count: number;
}

export interface QpgLibraryChunkMeta {
  chunk: string;
  stream: string;
  classId: string;
  subjectId: string;
  subjectTitleBn: string;
  chapters: QpgLibraryChapterMeta[];
}

export const QPG_LIBRARY_MANIFEST: QpgLibraryChunkMeta[] = ${JSON.stringify(manifest, null, 1)};
`;
  writeFileSync(MANIFEST_PATH, ts);
  console.log(`WROTE ${chunkList.length} chunks + manifest (${stats.kept} questions)`);
}

main();
