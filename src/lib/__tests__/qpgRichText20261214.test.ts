// Question Maker rich-text Editing Mode (14 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  hasQpgRichText,
  parseQpgRichText,
  qpgRichEnabled,
  stripQpgRichText,
  toggleQpgRichSelection,
} from '../qpgRichText';
import { qpgPaperExportText } from '../qpgWorkspace';
import type { QpgPaper } from '../questionPaper';

describe('parseQpgRichText', () => {
  it('plain text is one unstyled segment; empty is []', () => {
    expect(parseQpgRichText('সাধারণ প্রশ্ন')).toEqual([
      { text: 'সাধারণ প্রশ্ন', bold: false, italic: false, underline: false, highlight: false },
    ]);
    expect(parseQpgRichText('')).toEqual([]);
  });

  it('parses bold/italic/underline/highlight and nesting', () => {
    const segs = parseQpgRichText('আগে **মোটা** মাঝে *বাঁকা* __নিচে__ ==হলুদ== শেষ');
    expect(segs.map((s) => s.text).join('')).toBe('আগে মোটা মাঝে বাঁকা নিচে হলুদ শেষ');
    expect(segs.find((s) => s.text === 'মোটা')?.bold).toBe(true);
    expect(segs.find((s) => s.text === 'বাঁকা')?.italic).toBe(true);
    expect(segs.find((s) => s.text === 'নিচে')?.underline).toBe(true);
    expect(segs.find((s) => s.text === 'হলুদ')?.highlight).toBe(true);
    const nested = parseQpgRichText('**মোটা *বাঁকাও* আবার**');
    expect(nested.find((s) => s.text === 'বাঁকাও')).toMatchObject({ bold: true, italic: true });
  });

  it('unclosed / empty markers stay literal, escapes render literally', () => {
    expect(stripQpgRichText('দাম ** ৫০০ টাকা')).toBe('দাম ** ৫০০ টাকা');
    expect(stripQpgRichText('****')).toBe('****');
    expect(stripQpgRichText('\\**মোটা নয়\\**')).toBe('**মোটা নয়**');
    expect(hasQpgRichText('2 * 3')).toBe(false);
  });

  it('strip removes only real markup', () => {
    expect(stripQpgRichText('**ক** আর *খ*')).toBe('ক আর খ');
  });
});

describe('toggleQpgRichSelection', () => {
  it('wraps the selection, empty selection wraps all', () => {
    expect(toggleQpgRichSelection('ঢাকা রাজধানী', 0, 4, 'bold')).toBe('**ঢাকা** রাজধানী');
    expect(toggleQpgRichSelection('পুরো প্রশ্ন', 2, 2, 'highlight')).toBe('==পুরো প্রশ্ন==');
    expect(toggleQpgRichSelection('', 0, 0, 'bold')).toBe('');
  });

  it('unwraps when already wrapped (outside or inside selection)', () => {
    expect(toggleQpgRichSelection('**ঢাকা** রাজধানী', 2, 6, 'bold')).toBe('ঢাকা রাজধানী');
    expect(toggleQpgRichSelection('**ঢাকা** রাজধানী', 0, 8, 'bold')).toBe('ঢাকা রাজধানী');
  });
});

describe('qpgRichEnabled', () => {
  it('only teacher-edited / teacher-custom questions honour markup', () => {
    expect(qpgRichEnabled({ edited: true })).toBe(true);
    expect(qpgRichEnabled({ source: 'teacher-custom' })).toBe(true);
    expect(qpgRichEnabled({ source: 'practice-batch' })).toBe(false);
    expect(qpgRichEnabled({})).toBe(false);
  });
});

describe('text export', () => {
  it('strips markup for edited questions, keeps bank text literal', () => {
    const paper = {
      setup: { institutionName: '', title: 'টেস্ট', subject: 'বাংলা', classLabel: '৯', totalMarks: 2, timeMinutes: 10, setCode: '' },
      questions: [
        {
          id: 'a', type: 'mcq', edited: true, source: 'practice-batch',
          questionText: '**ঢাকা** কোন নদীর তীরে?',
          options: [{ letter: 'A', text: '==বুড়িগঙ্গা==' }],
        },
        {
          id: 'b', type: 'mcq', source: 'practice-batch',
          questionText: '2 * 3 = কত?',
          options: [{ letter: 'A', text: '6' }],
        },
      ],
    } as unknown as QpgPaper;
    const text = qpgPaperExportText(paper);
    expect(text).toContain('1. ঢাকা কোন নদীর তীরে?');
    expect(text).toContain('(A) বুড়িগঙ্গা');
    expect(text).toContain('2. 2 * 3 = কত?');
  });
});
