// Eduvelto — Question Paper Generator: Word (.docx) export (Pro).
//
// A-Z parity (Proshnobanai read, 25 Nov 2026 10:14): Word download
// alongside PDF — a PRO feature. Unlike the free rasterized PDF, the
// Pro DOCX is EDITABLE TEXT by design (that is what Pro pays for:
// editable layout + clean export). The free tier never gets a DOCX.
//
// LOCKED in the MVP like the clean PDF: the builder exists here and
// is unit-tested, but the UI never calls it with proUnlocked=true
// until payment verification is live (see QuestionPaperDownloadDialog).
// `downloadCleanPaperDocx` throws unless `proUnlocked` is true.
//
// ZERO-BUNDLE BLOAT (owner 25 Nov 08:48, BINDING): `docx` loads ONLY
// via dynamic import() inside functions invoked from click handlers
// — never statically imported — so it lands in a separate lazy chunk
// and public pages stay fast on 4G mobile.
//
// ZERO SERVER STORAGE: generation is 100% client-side; the .docx is
// built in memory and downloaded via a blob URL. No server cost.
import { QPG_BORDER_CREDIT, QPG_VERIFIED_CHAPTER_ID, qpgAnswerCountNote, qpgLayoutOf, qpgOptionLabel, qpgPaperLabels, qpgPaperLanguageOf, qpgPaperSections, type QpgPaper } from './questionPaper';
import { parseQpgRichText, qpgRichEnabled } from './qpgRichText';

export interface QpgDocxOptions {
  /** Pro gate — must be true or the export throws. */
  proUnlocked: boolean;
  /** One-click Answer Key sheet (Pro). */
  includeAnswerKey?: boolean;
}

function safeDocxFileName(paper: QpgPaper): string {
  const base =
    paper.setup.title.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) || 'question-paper';
  return `${base}-pro-clean.docx`;
}

/** Rich-text runs (Editing Mode): prefix plain, text markup honoured
 *  only for teacher-edited/custom questions; bank text literal. */
function richRuns(
  TextRun: typeof import('docx').TextRun,
  prefix: string,
  text: string,
  rich: boolean,
  baseBold = false,
): import('docx').TextRun[] {
  const runs: import('docx').TextRun[] = [];
  if (prefix) runs.push(new TextRun({ text: prefix, bold: baseBold }));
  // Line breaks become real Word breaks (matching columns and other
  // teacher multi-line text must not collapse into one line).
  const pushText = (value: string, extra: object) => {
    value.split('\n').forEach((line, i) => {
      if (i > 0) runs.push(new TextRun({ break: 1 }));
      if (line) runs.push(new TextRun({ text: line, ...extra }));
    });
  };
  if (!rich) {
    pushText(text, { bold: baseBold });
    return runs;
  }
  for (const seg of parseQpgRichText(text)) {
    pushText(seg.text, {
      bold: baseBold || seg.bold,
      italics: seg.italic,
      underline: seg.underline ? {} : undefined,
      highlight: seg.highlight ? 'yellow' : undefined,
    });
  }
  return runs;
}

function headerLines(paper: QpgPaper): string[] {
  const s = paper.setup;
  const labels = qpgPaperLabels(s);
  const set = `${labels.set}: ${s.setCode || '—'}`;
  const code = s.subjectCode ? s.subjectCode : '—';
  return [
    `${labels.subject}: ${s.subject} • ${labels.classLabel}: ${s.classLabel} • ${labels.chapter}: ${paper.chapterNameBn}`,
    `${labels.date}: ${s.examDate} • ${labels.fullMarks}: ${s.totalMarks} • ${labels.time}: ${s.timeMinutes} ${labels.minutes} • ${labels.subjectCode}: ${code} • ${set}`,
  ];
}

/**
 * Build the editable Word document for a paper. Dynamic-imports `docx`
 * internally (see the bundle rule above). Exported for unit tests:
 * the test packs it with Packer.toBuffer and reads document.xml.
 */
export async function buildPaperDocxDocument(
  paper: QpgPaper,
  opts: QpgDocxOptions,
): Promise<import('docx').Document> {
  if (!opts.proUnlocked) {
    throw new Error('Word (.docx) export is Pro-only — payment verification activates after review.');
  }
  const { AlignmentType, Document, HeadingLevel, Paragraph, TextRun } = await import('docx');
  const s = paper.setup;
  const labels = qpgPaperLabels(s);
  // Empty-section wording splits per paper (29 Nov 2026) — same rule
  // as buildPaperDom in ./questionPaperPdf: verified only when every
  // question in the paper comes from the BCS English batch.
  const paperVerified =
    paper.questions.length > 0 &&
    paper.questions.every((q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID);
  const children: import('docx').Paragraph[] = [];

  children.push(
    new Paragraph({
      text: s.title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    }),
  );
  if (s.institutionName.trim()) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: s.institutionName, bold: true })],
        alignment: AlignmentType.CENTER,
      }),
    );
  }
  if (s.institutionAddress.trim() || s.institutionMotto.trim()) {
    children.push(
      new Paragraph({
        text: [s.institutionAddress, s.institutionMotto].filter(Boolean).join(' • '),
        alignment: AlignmentType.CENTER,
      }),
    );
  }
  for (const line of headerLines(paper)) {
    children.push(new Paragraph({ text: line, alignment: AlignmentType.CENTER }));
  }
  if (s.instructions.trim()) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${labels.instructions}: `, bold: true }),
          new TextRun({ text: s.instructions }),
        ],
      }),
    );
  }
  const sections = qpgPaperSections(paper);
  const byId = new Map(paper.questions.map((q) => [q.id, q]));
  // Question numbering is global across the paper (1..N), matching
  // the answer key and the OMR sheet — sections only group them.
  let globalIndex = 0;
  for (const section of sections) {
    children.push(
      new Paragraph({ text: section.headingBn, heading: HeadingLevel.HEADING_2 }),
    );
    if (
      section.answerCount &&
      section.answerCount > 0 &&
      section.answerCount < section.questionIds.length
    ) {
      children.push(
        new Paragraph({
          text: qpgAnswerCountNote(qpgPaperLanguageOf(s), section.answerCount, section.questionIds.length),
        }),
      );
    }
    for (const qid of section.questionIds) {
      const q = byId.get(qid);
      if (!q) continue;
      globalIndex += 1;
      if (q.type === 'cq' && q.parts && q.parts.length > 0) {
        // CQ: stimulus + the 4 parts with their marks (ক 1, খ 2,
        // গ 3, ঘ 4 = 10). No options, no correct letter.
        children.push(
          new Paragraph({
            children: richRuns(TextRun, `${globalIndex}. `, q.stimulus ?? q.questionText, qpgRichEnabled(q), true),
          }),
        );
        children.push(
          new Paragraph({
            children: [new TextRun({ text: labels.cqInstruction, italics: true })],
          }),
        );
        for (const p of q.parts) {
          children.push(
            new Paragraph({ children: richRuns(TextRun, `${p.label}. `, `${p.question} (${p.marks} ${labels.marksWord})`, qpgRichEnabled(q)) }),
          );
        }
        continue;
      }
      children.push(
        new Paragraph({
          children: richRuns(TextRun, `${globalIndex}. `, q.questionText, qpgRichEnabled(q), true),
        }),
      );
      (q.options ?? []).forEach((o) => {
        children.push(new Paragraph({ children: richRuns(TextRun, `${qpgOptionLabel(qpgLayoutOf(paper.setup), o.letter)} `, o.text, qpgRichEnabled(q)) }));
      });
    }
    if (section.questionIds.length === 0) {
      children.push(
        new Paragraph({ text: paperVerified ? labels.emptySection : labels.emptySectionPractice }),
      );
    }
  }
  if (
    opts.includeAnswerKey &&
    paper.questions.some((q) => (q.type === 'mcq' && q.correctLetter) || q.explanation?.trim())
  ) {
    children.push(
      new Paragraph({ text: labels.answerKey, heading: HeadingLevel.HEADING_2 }),
    );
    // MCQ letters + short/written/fill explanations (batch 2) —
    // the numbers stay the paper numbers so the key lines up.
    paper.questions.forEach((q, i) => {
      if (q.type === 'mcq' && q.correctLetter) {
        children.push(new Paragraph({ text: `${i + 1}. ${qpgLayoutOf(paper.setup).optionStyle === 'latin' ? q.correctLetter : qpgOptionLabel(qpgLayoutOf(paper.setup), q.correctLetter)}` }));
      }
      if (q.explanation?.trim()) {
        children.push(
          new Paragraph({ children: richRuns(TextRun, `${i + 1}. `, q.explanation.trim(), false) }),
        );
      }
    });
  }
  children.push(
    new Paragraph({
      children: [new TextRun({ text: QPG_BORDER_CREDIT, italics: true })],
      alignment: AlignmentType.CENTER,
    }),
  );

  return new Document({
    sections: [{ children }],
  });
}

/** Download the Pro .docx (click handler only). Throws unless Pro. */
export async function downloadCleanPaperDocx(
  paper: QpgPaper,
  opts: QpgDocxOptions,
): Promise<void> {
  const doc = await buildPaperDocxDocument(paper, opts);
  const { Packer } = await import('docx');
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = safeDocxFileName(paper);
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
