// Eduvelto — Thread Splitter engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Splits a long post into a numbered thread for X, Threads, Bluesky
// or Mastodon. Posts are filled sentence by sentence; a new post
// starts at a paragraph break once the current one is half full, so
// ideas stay together. Only a sentence longer than a whole post is
// split between words, and only a word longer than a post is cut.
// The "1/5" number label is counted too, and the split is redone if
// the number of posts changes the label's width. With the X setting,
// links count as 23 and emoji as 2, exactly as X counts them.
// Pure functions only: no network, no storage, no DOM.

/** Which platform the thread is for. */
export type ThreadPlatform = 'x' | 'threads' | 'bluesky' | 'mastodon' | 'custom';

/** Post limit per platform (custom is set by the caller). */
export const PLATFORM_LIMITS: Record<Exclude<ThreadPlatform, 'custom'>, number> = {
  x: 280,
  threads: 500,
  bluesky: 300,
  mastodon: 500,
};

/** Where the "1/5" number goes. */
export type NumberingStyle = 'start' | 'start-brackets' | 'end' | 'end-brackets' | 'none';

export interface ThreadPost {
  /** The post text, with its number label applied. */
  text: string;
  /** Length in the platform's counting, label included. */
  length: number;
  /** The platform limit this post must fit. */
  limit: number;
}

export interface SplitThreadOptions {
  platform: ThreadPlatform;
  /** Used only when platform is 'custom'. */
  customLimit?: number;
  numbering: NumberingStyle;
}

/** X counts every link as 23 characters, no matter its real length. */
const URL_RE = /https?:\/\/[^\s]+/g;
/** X counts each emoji as 2 characters. */
const EMOJI_RE = /\p{Extended_Pictographic}/gu;

/**
 * Length the way X counts it: links count as 23, emoji as 2, every
 * other code point as 1.
 */
export function xWeightedLength(text: string): number {
  let length = 0;
  let last = 0;
  for (const match of text.matchAll(URL_RE)) {
    length += xLengthNoUrls(text.slice(last, match.index ?? 0));
    length += 23;
    last = (match.index ?? 0) + match[0].length;
  }
  length += xLengthNoUrls(text.slice(last));
  return length;
}

interface SegmenterLike {
  segment(text: string): Iterable<{ segment: string }>;
}
const SegmenterCtor = (
  Intl as unknown as { Segmenter?: new (locale: undefined, opts: { granularity: string }) => SegmenterLike }
).Segmenter;
const graphemes = (text: string): string[] =>
  SegmenterCtor
    ? [...new SegmenterCtor(undefined, { granularity: 'grapheme' }).segment(text)].map((g) => g.segment)
    : [...text];

/** X weights CJK/fullwidth ranges as 2, most other code points as 1. */
function xCodePointWeight(code: number): number {
  return (code >= 0x1100 && code <= 0x11ff) ||
    (code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
    (code >= 0xac00 && code <= 0xd7a3) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe10 && code <= 0xfe19) ||
    (code >= 0xfe30 && code <= 0xfe6f) ||
    (code >= 0xff00 && code <= 0xff60) ||
    (code >= 0xffe0 && code <= 0xffe6) ||
    (code >= 0x20000 && code <= 0x2fffd) ||
    (code >= 0x30000 && code <= 0x3fffd)
    ? 2
    : 1;
}

function xLengthNoUrls(text: string): number {
  let length = 0;
  for (const cluster of graphemes(text)) {
    // A whole emoji sequence (ZWJ family, flag, skin tone) counts 2.
    if (EMOJI_RE.test(cluster)) {
      length += 2;
      EMOJI_RE.lastIndex = 0;
      continue;
    }
    for (const ch of cluster) length += xCodePointWeight(ch.codePointAt(0) ?? 0);
  }
  return length;
}

/** Length of a post the way the chosen platform counts it. */
export function platformLength(text: string, platform: ThreadPlatform): number {
  if (platform === 'x') return xWeightedLength(text);
  // Bluesky's limit is in grapheme clusters: a Bangla conjunct or a
  // ZWJ emoji family is one character there, not many code points.
  if (platform === 'bluesky') return graphemes(text).length;
  return [...text].length;
}

function labelFor(index: number, total: number, style: NumberingStyle): string {
  switch (style) {
    case 'start':
      return `${index}/${total} `;
    case 'start-brackets':
      return `[${index}/${total}] `;
    case 'end':
      return ` ${index}/${total}`;
    case 'end-brackets':
      return ` [${index}/${total}]`;
    case 'none':
      return '';
  }
}

/** The widest label for a thread of `total` posts (the "N/N" one). */
function maxLabelLength(total: number, style: NumberingStyle): number {
  return labelFor(total, total, style).length;
}

interface Chunk {
  text: string;
  /** True when this chunk starts a new paragraph. */
  paragraphStart: boolean;
}

/** Split one paragraph into sentence chunks, keeping trailing space. */
function sentenceChunks(paragraph: string, paragraphStart: boolean): Chunk[] {
  // Protect decimal points (3.5 / ৩.৫) so a number is never split
  // into two "sentences" that can land in different posts.
  const guarded = paragraph.replace(/([0-9০-৯])\.(?=[0-9০-৯])/g, '$1\uE000');
  const matches = guarded.match(/[^.!?।…]+[.!?।…]+["'”’)\]]*\s*|[^.!?।…]+/g);
  if (!matches) return [];
  return matches.map((raw, i) => ({
    text: raw.replace(/\uE000/g, '.'),
    paragraphStart: paragraphStart && i === 0,
  }));
}

/** Cut a too-long word into pieces that fit `limit` (X counting). */
function cutWord(word: string, limit: number, platform: ThreadPlatform): string[] {
  const pieces: string[] = [];
  let piece = '';
  for (const ch of graphemes(word)) {
    const next = piece + ch;
    if (platformLength(next, platform) > limit && piece.length > 0) {
      pieces.push(piece);
      piece = ch;
    } else {
      piece = next;
    }
  }
  if (piece.length > 0) pieces.push(piece);
  return pieces;
}

/**
 * Split text into bare posts (no number labels) that each fit
 * `limit`, reserving `labelLen` characters per post for the label.
 */
function splitBare(
  text: string,
  limit: number,
  labelLen: number,
  platform: ThreadPlatform,
): string[] {
  const effective = limit - labelLen;
  if (effective <= 0) return [text];
  const paragraphs = text.split(/\n\s*\n/);
  const chunks: Chunk[] = [];
  paragraphs.forEach((para, i) => {
    chunks.push(...sentenceChunks(para, i > 0));
  });
  if (chunks.length === 0) return [];

  const posts: string[] = [];
  let current = '';
  const pushCurrent = () => {
    const trimmed = current.trimEnd();
    if (trimmed.length > 0) posts.push(trimmed);
    current = '';
  };

  for (const chunk of chunks) {
    const chunkText = chunk.text;
    const joined = (current + chunkText).trimEnd();
    if (platformLength(joined, platform) <= effective) {
      current += chunkText;
      continue;
    }
    // A paragraph break once the post is half full starts a new post.
    if (chunk.paragraphStart && current.trimEnd().length > 0 && platformLength(current.trimEnd(), platform) >= effective / 2) {
      pushCurrent();
      current = chunkText;
      // The chunk itself may still be too long for one post.
      if (platformLength(current.trimEnd(), platform) > effective) {
        current = '';
        for (const piece of splitChunkBetweenWords(chunkText, effective, platform)) {
          posts.push(piece);
        }
      }
      continue;
    }
    // The chunk fits in a fresh post on its own.
    if (platformLength(chunkText.trimEnd(), platform) <= effective) {
      pushCurrent();
      current = chunkText;
      continue;
    }
    // Too long for one post: split it between words (or cut a word).
    pushCurrent();
    for (const piece of splitChunkBetweenWords(chunkText, effective, platform)) {
      posts.push(piece);
    }
  }
  pushCurrent();
  return posts;
}

/** Split one over-long chunk between words, cutting long words. */
function splitChunkBetweenWords(chunk: string, limit: number, platform: ThreadPlatform): string[] {
  const words = chunk.match(/\S+\s*|\s+/g) ?? [];
  const posts: string[] = [];
  let current = '';
  for (const word of words) {
    const joined = (current + word).trimEnd();
    if (platformLength(joined, platform) <= limit) {
      current += word;
      continue;
    }
    if (current.trimEnd().length > 0) {
      posts.push(current.trimEnd());
      current = '';
    }
    if (platformLength(word.trimEnd(), platform) <= limit) {
      current = word;
    } else {
      // A single word longer than a post: cut it.
      for (const piece of cutWord(word.trimEnd(), limit, platform)) {
        posts.push(piece);
      }
    }
  }
  if (current.trimEnd().length > 0) posts.push(current.trimEnd());
  return posts;
}

/**
 * Split a long text into numbered posts. The number label is counted
 * in every post's length; if the label grows (more posts than first
 * guessed) the split is redone until the count is stable.
 */
export function splitThread(text: string, options: SplitThreadOptions): ThreadPost[] {
  const limit =
    options.platform === 'custom'
      ? Math.max(1, Math.floor(options.customLimit ?? 280))
      : PLATFORM_LIMITS[options.platform];
  const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (clean.trim().length === 0) return [];

  let labelLen = maxLabelLength(1, options.numbering);
  let bare: string[] = [];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    bare = splitBare(clean, limit, labelLen, options.platform);
    const nextLabelLen = maxLabelLength(Math.max(1, bare.length), options.numbering);
    if (nextLabelLen === labelLen) break;
    labelLen = nextLabelLen;
  }
  const total = bare.length;
  return bare.map((body, i) => {
    const label = labelFor(i + 1, total, options.numbering);
    const post =
      options.numbering === 'end' || options.numbering === 'end-brackets'
        ? `${body}${label}`
        : `${label}${body}`;
    return { text: post, length: platformLength(post, options.platform), limit };
  });
}
