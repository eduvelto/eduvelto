/**
 * Citation generator — formats the USER's own input into APA / MLA /
 * Chicago / Harvard style. It does not fetch sources and does not verify
 * the details; it only arranges the fields the user typed.
 */

export type CitationStyle = 'apa' | 'mla' | 'chicago' | 'harvard';
export type CitationSourceType = 'book' | 'journal' | 'website';

export interface CitationInput {
  author: string;
  year: string;
  title: string;
  source: string;
  url?: string;
  /** Used by Harvard formatting; defaults to 'book'. */
  sourceType?: CitationSourceType;
}

export function formatCitation(style: CitationStyle, input: CitationInput): string {
  const author = input.author.trim();
  const year = input.year.trim();
  const title = input.title.trim();
  const source = input.source.trim();
  const url = (input.url ?? '').trim();
  if (!author || !year || !title || !source) {
    throw new Error('উদ্ধৃতি বানাতে লেখক, বছর, শিরোনাম আর উৎস — সবগুলোই লাগবে।');
  }
  const urlPart = url ? ` ${url}` : '';
  switch (style) {
    case 'apa':
      return `${author} (${year}). ${title}. ${source}.${urlPart}`;
    case 'mla':
      return `${author}. "${title}." ${source}, ${year}.${urlPart}`;
    case 'chicago':
      return `${author}. ${year}. "${title}." ${source}.${urlPart}`;
    case 'harvard': {
      // Harvard (author-date): Author, A. (Year) Title. Publisher.
      // Journal articles put the article title in single quotes and
      // the journal name after it; websites add "Available at:".
      // Volume/issue/page numbers are not collected by this tool, so
      // they are honestly omitted rather than invented — users add
      // them from the source if their institution requires them.
      const available = url ? ` Available at: ${url}` : '';
      const type = input.sourceType ?? 'book';
      if (type === 'journal') {
        return `${author} (${year}) '${title}', ${source}.${available}`;
      }
      return `${author} (${year}) ${title}. ${source}.${available}`;
    }
    default:
      throw new Error(`Unknown citation style: ${String(style)}`);
  }
}
