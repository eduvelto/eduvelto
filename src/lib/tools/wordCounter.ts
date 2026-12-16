/** Word Counter — pure logic (see ./textUtils for the shared counter). */
import { countText, type TextCounts } from './textUtils';
export type { TextCounts };
export function wordCount(text: string): TextCounts { return countText(text); }

/* ------------------------------------------------------- Deeper analysis */
// Speaking time, sentence shape and keyword density. Tokenising is
// Unicode-aware: a token is letters + combining marks + digits, so a
// Bangla word with vowel signs / conjuncts stays ONE token instead of
// splitting at every mark.

export interface KeywordStat {
  word: string;
  count: number;
  /** Share of all tokens, percent, one decimal. */
  density: number;
}

export interface TextAnalysis {
  counts: TextCounts;
  /** Speaking time at ~130 words per minute (presentation pace). */
  speakingSeconds: number;
  uniqueWords: number;
  /** Unique / total words, percent, one decimal (0 when no words). */
  lexicalDiversity: number;
  avgWordsPerSentence: number;
  longestSentenceWords: number;
  /** Average visible letters (graphemes) per word. */
  avgLettersPerWord: number;
  topKeywords: KeywordStat[];
}

const EN_STOPWORDS = new Set(
  'the a an and or but if then else of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they me him her us them my your his its our their this that these those am as so than too very just not no yes'.split(' '),
);
const BN_STOPWORDS = new Set(
  'এবং ও বা কিন্তু যদি তাহলে এর এই সেই যে যা যার যারা আমি তুমি আপনি সে তারা আমরা আমার তোমার আপনার তার তাদের হয় হলো হবে আছে ছিল না নাই কি কেন কী কে কারা কোথায় কখন থেকে জন্য দিয়ে করে করা হয়েছি হয়েছে হয়নি প্রতি মধ্যে উপরে নিচে আগে পরে পর্যন্ত ছাড়া মতো যেমন তেমন আর আরও সব কোনো কোন এক দুই তিন'.split(' '),
);

export function tokenizeWords(text: string): string[] {
  const matches = text.match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
  return matches
    .map((w) => w.toLowerCase())
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
}

function graphemeLength(text: string): number {
  const Segmenter = (Intl as unknown as {
    Segmenter?: new (locale: string, opts: { granularity: string }) => {
      segment: (t: string) => Iterable<unknown>;
    };
  }).Segmenter;
  if (Segmenter) {
    let n = 0;
    for (const _seg of new Segmenter('bn', { granularity: 'grapheme' }).segment(text)) n += 1;
    return n;
  }
  return [...text].length;
}

export interface AnalyzeOptions {
  excludeStopwords?: boolean;
  topN?: number;
}

export function analyzeText(text: string, options: AnalyzeOptions = {}): TextAnalysis {
  const counts = countText(text);
  const tokens = tokenizeWords(text);
  const total = tokens.length;
  const freq = new Map<string, number>();
  for (const tok of tokens) freq.set(tok, (freq.get(tok) ?? 0) + 1);

  const exclude = options.excludeStopwords ?? true;
  const collator = new Intl.Collator('bn');
  const topKeywords = [...freq.entries()]
    .filter(([word]) => !exclude || (!EN_STOPWORDS.has(word) && !BN_STOPWORDS.has(word)))
    .sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0]))
    .slice(0, options.topN ?? 10)
    .map(([word, count]) => ({
      word,
      count,
      density: total === 0 ? 0 : Math.round((count / total) * 1000) / 10,
    }));

  // Sentence shape, same splitting rule as countText (danda included,
  // decimal points protected).
  const trimmed = text.trim();
  const sentenceWordCounts =
    trimmed === ''
      ? []
      : trimmed
          .replace(/(\d)\.(\d)/g, '$1\u0001$2')
          .split(/[.!?।]+/)
          .map((s) => tokenizeWords(s).length)
          .filter((n) => n > 0);

  const letters = tokens.reduce((sum, tok) => sum + graphemeLength(tok), 0);
  return {
    counts,
    speakingSeconds: Math.round((counts.words / 130) * 60),
    uniqueWords: freq.size,
    lexicalDiversity: total === 0 ? 0 : Math.round((freq.size / total) * 1000) / 10,
    avgWordsPerSentence:
      sentenceWordCounts.length === 0
        ? 0
        : Math.round((sentenceWordCounts.reduce((a, b) => a + b, 0) / sentenceWordCounts.length) * 10) / 10,
    longestSentenceWords: sentenceWordCounts.length === 0 ? 0 : Math.max(...sentenceWordCounts),
    avgLettersPerWord: total === 0 ? 0 : Math.round((letters / total) * 10) / 10,
    topKeywords,
  };
}

function formatDuration(totalSeconds: number, lang: 'bn' | 'en'): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (lang === 'bn') return m > 0 ? `${m} মিনিট ${s} সেকেন্ড` : `${s} সেকেন্ড`;
  return m > 0 ? `${m} min ${s} sec` : `${s} sec`;
}

/** Plain-text summary for copy / .txt download, in the UI language. */
export function buildWordSummary(analysis: TextAnalysis, lang: 'bn' | 'en'): string {
  const c = analysis.counts;
  const lines =
    lang === 'bn'
      ? [
          'শব্দ গণনার সারাংশ — Eduvelto',
          `শব্দ: ${c.words}`,
          `দৃশ্যমান অক্ষর: ${c.graphemes}`,
          `অক্ষর (কোড পয়েন্ট): ${c.characters}`,
          `ফাঁকা ছাড়া অক্ষর: ${c.charactersNoSpaces}`,
          `বাক্য: ${c.sentences}`,
          `অনুচ্ছেদ: ${c.paragraphs}`,
          `লাইন: ${c.lines}`,
          `পড়ার সময় (প্রায় ২০০ শব্দ/মিনিট): ${formatDuration(c.readingSeconds, lang)}`,
          `বলার সময় (প্রায় ১৩০ শব্দ/মিনিট): ${formatDuration(analysis.speakingSeconds, lang)}`,
          `অনন্য শব্দ: ${analysis.uniqueWords} (${analysis.lexicalDiversity}%)`,
          `বাক্যপ্রতি গড় শব্দ: ${analysis.avgWordsPerSentence}`,
          `সবচেয়ে লম্বা বাক্য: ${analysis.longestSentenceWords} শব্দ`,
        ]
      : [
          'Word count summary — Eduvelto',
          `Words: ${c.words}`,
          `Visible letters: ${c.graphemes}`,
          `Characters (code points): ${c.characters}`,
          `Characters (no spaces): ${c.charactersNoSpaces}`,
          `Sentences: ${c.sentences}`,
          `Paragraphs: ${c.paragraphs}`,
          `Lines: ${c.lines}`,
          `Reading time (about 200 words/min): ${formatDuration(c.readingSeconds, lang)}`,
          `Speaking time (about 130 words/min): ${formatDuration(analysis.speakingSeconds, lang)}`,
          `Unique words: ${analysis.uniqueWords} (${analysis.lexicalDiversity}%)`,
          `Average words per sentence: ${analysis.avgWordsPerSentence}`,
          `Longest sentence: ${analysis.longestSentenceWords} words`,
        ];
  if (analysis.topKeywords.length > 0) {
    lines.push(lang === 'bn' ? 'সবচেয়ে বেশি ব্যবহৃত শব্দ:' : 'Most used words:');
    for (const k of analysis.topKeywords) {
      lines.push(`- ${k.word}: ${k.count} (${k.density}%)`);
    }
  }
  return lines.join('\n');
}
