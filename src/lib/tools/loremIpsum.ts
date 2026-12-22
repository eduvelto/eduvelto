/**
 * Lorem Ipsum generator — pure functions. The sentences are the classic
 * public-domain Lorem Ipsum text, cycled in order so output is stable.
 */
export const LOREM_SENTENCES = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  'Curabitur pretium tincidunt lacus, nulla gravida orci a odio.',
  'Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.',
  'Integer in mauris eu nibh euismod gravida.',
  'Duis ac tellus et risus vulputate vehicula.',
  'Donec lobortis risus a elit, etiam tempor.',
];

export interface LoremOptions {
  paragraphs?: number;
  sentencesPerParagraph?: number;
  startWithLorem?: boolean;
  /** Rotate the sentence cycle by this many sentences (regenerate). */
  offset?: number;
}

export function generateLorem(options?: LoremOptions): string {
  const clampCount = (v: number | undefined, fallback: number, max: number): number =>
    Number.isFinite(v) ? Math.min(max, Math.max(1, Math.floor(v as number))) : fallback;
  const paragraphs = clampCount(options?.paragraphs, 3, 20);
  const perPara = clampCount(options?.sentencesPerParagraph, 4, 10);
  const out: string[] = [];
  // "Start with Lorem ipsum" is a promise: the opening sentence stays
  // first even when regenerate rotates the cycle (offset) — rotation
  // applies to the sentences after it. A non-standard start skips the
  // opening sentence entirely, so a one-sentence paragraph is the
  // second sentence, not empty.
  const offset = Number.isFinite(options?.offset) ? Math.abs(Math.floor(options?.offset as number)) : 0;
  const startWithLorem = options?.startWithLorem !== false;
  let idx = 1 + offset;
  for (let p = 0; p < paragraphs; p++) {
    const sentences: string[] = [];
    for (let s = 0; s < perPara; s++) {
      if (startWithLorem && p === 0 && s === 0) {
        sentences.push(LOREM_SENTENCES[0]);
      } else {
        sentences.push(LOREM_SENTENCES[idx % LOREM_SENTENCES.length]);
        idx += 1;
      }
    }
    out.push(sentences.join(' '));
  }
  return out.join('\n\n');
}
