/**
 * Meta Tag Generator — pure functions. Builds <title> / meta / Open Graph
 * tags from the user's own input. Nothing is fetched or verified.
 */
export interface MetaTagInput {
  title: string;
  description: string;
  url?: string;
  image?: string;
  type?: string;
  siteName?: string;
  author?: string;
  keywords?: string;
  twitterCard?: 'summary' | 'summary_large_image';
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const oneLine = (value: string): string => value.replace(/\s+/g, ' ').trim();

export function buildMetaTags(input: MetaTagInput): string {
  const title = oneLine(input.title);
  const description = oneLine(input.description);
  if (!title || !description) throw new Error('Title and description are both needed.');
  const cleanUrl = (label: string, value?: string): string => {
    if (!value?.trim()) return '';
    let parsed: URL;
    try {
      parsed = new URL(value.trim());
    } catch {
      throw new Error(`${label} must be a full URL starting with https://`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`${label} must be a full URL starting with https://`);
    }
    // Never publish embedded credentials in a shareable meta tag, and
    // emit the normalised URL (spaces/Bangla in the path encoded).
    parsed.username = '';
    parsed.password = '';
    return parsed.href;
  };
  const url = cleanUrl('Page URL', input.url);
  const image = cleanUrl('Image URL', input.image);
  const lines: string[] = [];
  lines.push(`<title>${escapeHtml(title)}</title>`);
  lines.push(`<meta name="description" content="${escapeHtml(description)}">`);
  if (input.author?.trim()) lines.push(`<meta name="author" content="${escapeHtml(oneLine(input.author))}">`);
  if (input.keywords?.trim()) lines.push(`<meta name="keywords" content="${escapeHtml(oneLine(input.keywords))}">`);
  lines.push(`<meta property="og:title" content="${escapeHtml(title)}">`);
  lines.push(`<meta property="og:description" content="${escapeHtml(description)}">`);
  lines.push(`<meta property="og:type" content="${escapeHtml(oneLine(input.type ?? '') || 'website')}">`);
  if (url) lines.push(`<meta property="og:url" content="${escapeHtml(url)}">`);
  if (input.siteName?.trim()) lines.push(`<meta property="og:site_name" content="${escapeHtml(oneLine(input.siteName))}">`);
  if (image) lines.push(`<meta property="og:image" content="${escapeHtml(image)}">`);
  lines.push(`<meta name="twitter:card" content="${input.twitterCard === 'summary' ? 'summary' : 'summary_large_image'}">`);
  lines.push(`<meta name="twitter:title" content="${escapeHtml(title)}">`);
  lines.push(`<meta name="twitter:description" content="${escapeHtml(description)}">`);
  if (image) lines.push(`<meta name="twitter:image" content="${escapeHtml(image)}">`);
  return lines.join('\n');
}
