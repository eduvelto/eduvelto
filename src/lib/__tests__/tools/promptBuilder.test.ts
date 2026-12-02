// AI Prompt Builder — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  PROMPT_TEMPLATES,
  TEMPLATE_CATEGORIES,
  buildPrompt,
  estimateTokens,
  getTemplate,
  templatesByCategory,
  toMarkdown,
} from '../../tools/promptBuilder';

describe('estimateTokens', () => {
  it('empty text is 0 tokens', () => {
    expect(estimateTokens('')).toBe(0);
  });

  it('4 characters is 1 token', () => {
    expect(estimateTokens('abcd')).toBe(1);
  });

  it('5 characters rounds up to 2 tokens', () => {
    // ceil(5 / 4) = 2.
    expect(estimateTokens('abcde')).toBe(2);
  });

  it('100 characters is 25 tokens', () => {
    expect(estimateTokens('a'.repeat(100))).toBe(25);
  });

  it('101 characters rounds up to 26 tokens', () => {
    // ceil(101 / 4) = 26 (101 / 4 = 25.25).
    expect(estimateTokens('a'.repeat(101))).toBe(26);
  });

  it('rejects a non-string', () => {
    expect(() => estimateTokens(42 as unknown as string)).toThrow(/string/);
  });
});

describe('buildPrompt', () => {
  it('task only produces a single Task line', () => {
    expect(buildPrompt({ task: 'Explain photosynthesis' })).toBe('Task: Explain photosynthesis');
  });

  it('all fields appear in fixed order', () => {
    expect(
      buildPrompt({
        role: 'an English teacher',
        task: 'Write an essay',
        context: 'For a university course',
        format: 'Five paragraphs',
        tone: 'academic',
        length: '800 words',
        constraints: 'No invented statistics',
        language: 'en',
      }),
    ).toBe(
      [
        'Role: an English teacher',
        'Task: Write an essay',
        'Context: For a university course',
        'Output format: Five paragraphs',
        'Tone: academic',
        'Length: 800 words',
        'Constraints: No invented statistics',
        'Please respond in English.',
      ].join('\n'),
    );
  });

  it('Bangla language adds a Bangla response line', () => {
    expect(buildPrompt({ task: 'Write an essay', language: 'bn' })).toBe(
      'Task: Write an essay\nPlease respond in Bangla.',
    );
  });

  it('blank optional fields are left out', () => {
    expect(
      buildPrompt({ role: '   ', task: 'Write an essay', context: '', format: '  ' }),
    ).toBe('Task: Write an essay');
  });

  it('trims whitespace from every field', () => {
    expect(buildPrompt({ role: '  teacher  ', task: '  Write an essay  ' })).toBe(
      'Role: teacher\nTask: Write an essay',
    );
  });

  it('throws on a blank task', () => {
    expect(() => buildPrompt({ task: '' })).toThrow(/task/);
    expect(() => buildPrompt({ task: '   ' })).toThrow(/task/);
  });
});

describe('toMarkdown', () => {
  it('wraps the prompt in a fenced code block under the heading', () => {
    expect(toMarkdown('Task: Write an essay', 'My prompt')).toBe(
      '# My prompt\n\n```\nTask: Write an essay\n```',
    );
  });

  it('falls back to "Prompt" for a blank title', () => {
    expect(toMarkdown('Task: X', '   ')).toBe('# Prompt\n\n```\nTask: X\n```');
  });
});

describe('template library', () => {
  it('has exactly 20 templates', () => {
    expect(PROMPT_TEMPLATES).toHaveLength(20);
  });

  it('has exactly the 10 categories', () => {
    expect(TEMPLATE_CATEGORIES).toEqual([
      'essay',
      'assignment',
      'cv',
      'job-application',
      'study-plan',
      'writing',
      'coding',
      'analysis',
      'marketing',
      'research',
    ]);
  });

  it('has exactly 2 templates per category', () => {
    for (const category of TEMPLATE_CATEGORIES) {
      expect(templatesByCategory(category)).toHaveLength(2);
    }
  });

  it('ids are unique', () => {
    const ids = PROMPT_TEMPLATES.map((tpl) => tpl.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every template has a non-empty task and titles in both languages', () => {
    for (const tpl of PROMPT_TEMPLATES) {
      expect(tpl.titleEn.trim()).not.toBe('');
      expect(tpl.titleBn.trim()).not.toBe('');
      expect(tpl.en.task.trim()).not.toBe('');
      expect(tpl.bn.task.trim()).not.toBe('');
    }
  });

  it('every template builds into a valid prompt in both languages', () => {
    for (const tpl of PROMPT_TEMPLATES) {
      expect(() => buildPrompt(tpl.en)).not.toThrow();
      expect(() => buildPrompt(tpl.bn)).not.toThrow();
      expect(buildPrompt(tpl.en)).toContain('Task: ');
      expect(buildPrompt(tpl.bn)).toContain('Task: ');
    }
  });

  it('getTemplate finds a template by id', () => {
    const tpl = getTemplate('cv-improve');
    expect(tpl.category).toBe('cv');
    expect(tpl.titleEn).toBe('Improve my CV bullet points');
  });

  it('getTemplate throws on an unknown id', () => {
    expect(() => getTemplate('nope')).toThrow(/unknown prompt template/);
  });

  it('templatesByCategory returns only that category', () => {
    const coding = templatesByCategory('coding');
    expect(coding.map((tpl) => tpl.id)).toEqual(['coding-explain', 'coding-debug']);
  });
});
