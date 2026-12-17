/** Text Case Converter — pure logic (shared modes in ./textUtils, depth modes here). */
import { convertCase, type CaseMode as SharedCaseMode } from './textUtils';

export type CaseMode = SharedCaseMode | 'pascal' | 'constant' | 'title-ap';

export const CASE_MODES: CaseMode[] = [
  'upper', 'lower', 'title', 'title-ap', 'sentence', 'capitalized',
  'toggle', 'camel', 'pascal', 'snake', 'constant', 'kebab',
];

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

function capitaliseWord(word: string): string {
  const first = [...word][0] ?? '';
  return first.toUpperCase() + word.slice(first.length).toLowerCase();
}

/** All-caps words of 2+ letters are treated as acronyms (NASA, BBC) and kept. */
function isAcronym(word: string): boolean {
  return word.length >= 2 && /\p{L}/u.test(word) && word === word.toUpperCase() && word !== word.toLowerCase();
}

function sentenceCase(text: string): string {
  // If most words are all-caps the text is shouting, not acronyms.
  const words = text.match(/[\p{L}\p{M}']+/gu) ?? [];
  const shouting = words.length > 0 && words.filter(isAcronym).length / words.length > 0.5;
  const lowered = text.replace(/[\p{L}\p{M}']+/gu, (word) => {
    if (!shouting && isAcronym(word)) return word;
    if (/^i$/i.test(word)) return 'I';
    return word.toLowerCase();
  });
  return lowered.replace(/(^\s*[\p{L}])|([.!?।]\s+[\p{L}])|(\n\s*[\p{L}])/gu, (c) => c.toUpperCase());
}

function capitalizedCase(text: string): string {
  return text.replace(/[\p{L}\p{M}']+/gu, (word) =>
    isAcronym(word) ? word : capitaliseWord(word.toLowerCase()),
  );
}

// AP style: lowercase articles, coordinating conjunctions and prepositions
// shorter than 4 letters, unless first or last word.
const AP_SMALL = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet',
  'at', 'by', 'in', 'into', 'of', 'off', 'on', 'onto', 'to', 'up', 'via', 'per', 'as',
]);

function titleApCase(text: string): string {
  const tokens = text.toLowerCase().split(/(\s+)/);
  const wordIndexes = tokens.map((t, i) => (/\p{L}/u.test(t) ? i : -1)).filter((i) => i >= 0);
  const first = wordIndexes[0];
  const last = wordIndexes[wordIndexes.length - 1];
  return tokens
    .map((token, i) => {
      if (!/\p{L}/u.test(token)) return token;
      const bare = token.replace(/[^\p{L}\p{M}]/gu, '');
      if (i !== first && i !== last && bare.length < 4 && AP_SMALL.has(bare)) return token;
      return token.replace(/(?<![\p{L}\p{N}'’])[\p{L}]/gu, (c) => c.toUpperCase());
    })
    .join('');
}

function convertOne(text: string, mode: CaseMode): string {
  switch (mode) {
    case 'pascal': {
      const words = splitWords(text);
      const canCapitalise = words.some((w) => /\p{Ll}/u.test([...w][0] ?? ''));
      if (words.length > 1 && !canCapitalise) return words.join(' ');
      return words.map((w) => capitaliseWord(w.toLowerCase())).join('');
    }
    case 'constant':
      return splitWords(text).map((w) => w.toUpperCase()).join('_');
    case 'title-ap':
      return titleApCase(text);
    case 'sentence':
      return sentenceCase(text);
    case 'capitalized':
      return capitalizedCase(text);
    default:
      return convertCase(text, mode);
  }
}

export function convertTextCase(
  text: string,
  mode: CaseMode,
  options?: { perLine?: boolean },
): string {
  if (options?.perLine) return text.split('\n').map((line) => convertOne(line, mode)).join('\n');
  return convertOne(text, mode);
}
