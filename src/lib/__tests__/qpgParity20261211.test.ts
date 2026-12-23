// Question Maker parity completion, 11 Dec 2026: Pro layout wired,
// print editor hidden, quota after PDF success, CQ part editing,
// reorder, teacher custom question, online exam mode.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  QPG_DEFAULT_LAYOUT,
  defaultPaperSetup,
  qpgLayoutOf,
  qpgOptionLabel,
} from '../questionPaper';

const GEN = readFileSync(resolve(__dirname, '../../pages/QuestionPaperGeneratorPage.tsx'), 'utf8');
const LANDING = readFileSync(resolve(__dirname, '../../pages/QuestionMakerLandingPage.tsx'), 'utf8');
const DIALOG = readFileSync(resolve(__dirname, '../../components/QuestionPaperDownloadDialog.tsx'), 'utf8');
const PDF = readFileSync(resolve(__dirname, '../questionPaperPdf.ts'), 'utf8');
const PRINT = readFileSync(resolve(__dirname, '../../components/question-paper-print.css'), 'utf8');

describe('Pro layout (Step 7 was disabled/unwired)', () => {
  it('defaults preserve the historical paper: 2 columns, A/B/C/D', () => {
    expect(QPG_DEFAULT_LAYOUT.columns).toBe(2);
    expect(qpgOptionLabel(QPG_DEFAULT_LAYOUT, 'B')).toBe('(B)');
    expect(qpgOptionLabel({ ...QPG_DEFAULT_LAYOUT, optionStyle: 'bangla' }, 'B')).toBe('খ');
    expect(qpgOptionLabel({ ...QPG_DEFAULT_LAYOUT, optionStyle: 'bangla-paren' }, 'C')).toBe('(গ)');
  });

  it('partial stored layouts merge over defaults', () => {
    const setup = defaultPaperSetup({
      title: 't', subject: 's', classLabel: 'c', questionCount: 1,
      marksPerQuestion: 1, timeMinutes: 30, sectionHeading: 'h',
    });
    setup.layout = { ...QPG_DEFAULT_LAYOUT, columns: 1, fontSize: 'large' };
    expect(qpgLayoutOf(setup).columns).toBe(1);
    expect(qpgLayoutOf(setup).dividerStyle).toBe('line');
  });

  it('generator enables layout only for Pro; free PDF strips it', () => {
    expect(GEN).toContain('disabled={!proStatus.proUnlocked}');
    expect(GEN).not.toContain('<fieldset disabled');
    expect(PDF).toContain('applyLayout: false');
    expect(PDF).toContain('qpgOptionLabel(layout, o.letter)');
    expect(PDF).toContain('renderAnswerKeyCanvases');
  });
});

describe('print + quota breakage fixes', () => {
  it('editor/controls carry qpg-no-print and print CSS hides them', () => {
    expect(GEN).toContain('className="qpg-no-print"');
    expect(PRINT).toContain('.qpg-print-area .qpg-no-print');
    expect(PRINT).toContain('@media (max-width: 640px)');
  });

  it('free quota is recorded after the PDF is prepared', () => {
    const prepareAt = DIALOG.indexOf('prepareWatermarkedPaperPdf');
    const recordAt = DIALOG.indexOf('recordDemoFreeDownload', prepareAt);
    const saveAt = DIALOG.indexOf('savePreparedQpgPdf(prepared)');
    expect(prepareAt).toBeGreaterThan(-1);
    expect(recordAt).toBeGreaterThan(prepareAt);
    expect(saveAt).toBeGreaterThan(recordAt);
  });
});

describe('customisation + online exam (owner brief phases 2-3)', () => {
  it('CQ parts, reorder, custom question and exam mode exist', () => {
    expect(GEN).toContain("{tr({ bn: 'অংশ', en: 'Part' })} {part.label}");
    expect(GEN).toContain("↑ {tr({ bn: 'উপরে', en: 'Up' })}");
    expect(GEN).toContain('নিজের প্রশ্ন যোগ করুন (শুধু এই পেপারে)');
    expect(GEN).toContain('অনলাইন পরীক্ষা চালু করুন');
    expect(GEN).toContain('উত্তর জমা দিন');
  });

  it('landing copy is current and carries no banned disclaimer', () => {
    expect(LANDING).not.toContain('বোর্ড প্রশ্ন নয়');
    expect(LANDING).not.toContain('সুরক্ষিত আংশিক প্রিভিউ');
    expect(LANDING).not.toContain('কোনো\n            গেট নেই');
    expect(GEN).not.toContain('বোর্ড প্রশ্ন নয়');
  });
});
