import { describe, it, expect } from 'vitest';
import { formatCitation } from '../../tools/citation';

const input = { author: 'Rahman, A.', year: '2024', title: 'Learning Bangla', source: 'Dhaka Press' };

describe('formatCitation', () => {
  it('formats APA', () => {
    expect(formatCitation('apa', input)).toBe('Rahman, A. (2024). Learning Bangla. Dhaka Press.');
  });
  it('formats MLA', () => {
    expect(formatCitation('mla', input)).toBe('Rahman, A.. "Learning Bangla." Dhaka Press, 2024.');
  });
  it('formats Chicago', () => {
    expect(formatCitation('chicago', input)).toBe('Rahman, A.. 2024. "Learning Bangla." Dhaka Press.');
  });
  it('formats Harvard book', () => {
    expect(formatCitation('harvard', input)).toBe('Rahman, A. (2024) Learning Bangla. Dhaka Press.');
  });
  it('formats Harvard journal article with link', () => {
    expect(formatCitation('harvard', { ...input, source: 'Journal of Bangla Studies', sourceType: 'journal', url: 'https://example.com/a' }))
      .toBe("Rahman, A. (2024) 'Learning Bangla', Journal of Bangla Studies. Available at: https://example.com/a");
  });
  it('formats Harvard website with Available at', () => {
    expect(formatCitation('harvard', { ...input, source: 'Eduvelto', sourceType: 'website', url: 'https://eduvelto.com' }))
      .toBe('Rahman, A. (2024) Learning Bangla. Eduvelto. Available at: https://eduvelto.com');
  });
  it('requires all fields', () => {
    expect(() => formatCitation('apa', { ...input, title: '' })).toThrow('সবগুলোই লাগবে');
  });
});
