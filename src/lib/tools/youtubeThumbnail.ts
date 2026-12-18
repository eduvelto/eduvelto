/**
 * YouTube Thumbnail Downloader — THUMBNAIL IMAGE ONLY. It reads the
 * video ID from a YouTube link and returns the public thumbnail image
 * URLs (img.youtube.com pattern). It does NOT download videos, and the
 * UI says so plainly. Pure functions, no DOM.
 *
 * The link is parsed as a URL and the HOST is checked against
 * YouTube's own domains: a substring match used to accept
 * `notyoutube.com/watch?v=...` and `evil.com/youtube.com/watch?v=...`,
 * and a 12-character ID was silently truncated to its first 11
 * characters, showing a different video's thumbnail.
 */
export interface ThumbnailUrls {
  videoId: string;
  default: string;
  medium: string;
  high: string;
  standard: string;
  maxres: string;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function extractYouTubeId(input: string): string | null {
  const text = input.trim();
  if (VIDEO_ID.test(text)) return text;
  let url: URL;
  try {
    const withScheme = text.startsWith('//') ? `https:${text}` : text;
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(withScheme) ? withScheme : `https://${withScheme}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    return VIDEO_ID.test(id) ? id : null;
  }
  if (!YOUTUBE_HOSTS.has(host)) return null;
  if (url.pathname === '/watch') {
    const id = url.searchParams.get('v') ?? url.searchParams.get('vi') ?? '';
    return VIDEO_ID.test(id) ? id : null;
  }
  const pathMatch = /^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname);
  return pathMatch ? pathMatch[1] : null;
}

export function thumbnailUrls(videoId: string): ThumbnailUrls {
  if (!VIDEO_ID.test(videoId)) {
    throw new RangeError(`not a YouTube video ID: ${videoId}`);
  }
  const base = `https://img.youtube.com/vi/${videoId}`;
  return {
    videoId,
    default: `${base}/default.jpg`,
    medium: `${base}/mqdefault.jpg`,
    high: `${base}/hqdefault.jpg`,
    standard: `${base}/sddefault.jpg`,
    maxres: `${base}/maxresdefault.jpg`,
  };
}
