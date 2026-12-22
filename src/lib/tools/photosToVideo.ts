/**
 * Photos to Video — pure logic (pi7 image-tools build, 5 Dec 2026).
 *
 * Turns 2–100 still images into a short video via
 * canvas.captureStream(30) + MediaRecorder. The recording itself lives
 * in the UI (it takes real time: images x seconds per photo); this
 * module holds the validation, duration math and the honest MIME-type
 * choice — MediaRecorder is WebM everywhere, MP4 only where the
 * browser reports it supports 'video/mp4'. The result label and file
 * extension must always match the MIME type actually used.
 */

export const MIN_PHOTO_COUNT = 2;
export const MAX_PHOTO_COUNT = 100;
export const MIN_SECONDS_PER_PHOTO = 1;
export const MAX_SECONDS_PER_PHOTO = 10;

export const PHOTOS_TO_VIDEO_RESOLUTIONS = {
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
} as const;

export type PhotosToVideoResolution = keyof typeof PHOTOS_TO_VIDEO_RESOLUTIONS;

export type PhotosVideoMime = 'video/mp4' | 'video/webm';

/** Validate the photo count / seconds-per-photo and return the total video length. Pure. */
export function computeTotalDuration(photoCount: number, secondsPerPhoto: number): number {
  if (!Number.isInteger(photoCount) || photoCount < MIN_PHOTO_COUNT || photoCount > MAX_PHOTO_COUNT) {
    throw new Error(`Choose ${MIN_PHOTO_COUNT} to ${MAX_PHOTO_COUNT} photos, got ${photoCount}`);
  }
  if (!Number.isFinite(secondsPerPhoto) || secondsPerPhoto < MIN_SECONDS_PER_PHOTO || secondsPerPhoto > MAX_SECONDS_PER_PHOTO) {
    throw new Error(`Seconds per photo must be ${MIN_SECONDS_PER_PHOTO} to ${MAX_SECONDS_PER_PHOTO}, got ${secondsPerPhoto}`);
  }
  return photoCount * secondsPerPhoto;
}

/** Resolution name -> canvas size. Throws on an unknown name. Pure. */
export function photosVideoDimensions(resolution: string): { width: number; height: number } {
  const dims = (PHOTOS_TO_VIDEO_RESOLUTIONS as Record<string, { width: number; height: number } | undefined>)[resolution];
  if (!dims) throw new Error(`Unknown resolution "${resolution}" — choose 720p or 1080p`);
  return dims;
}

/**
 * Pick the recording MIME type honestly: MP4 only when the browser
 * says it supports it, WebM otherwise. `isTypeSupported` is injected
 * so this is testable in Node (pass MediaRecorder.isTypeSupported in
 * the browser). Pure.
 */
export function pickVideoMimeType(
  isTypeSupported: (mime: string) => boolean,
): PhotosVideoMime | null {
  try {
    if (isTypeSupported('video/mp4')) return 'video/mp4';
  } catch {
    // A throwing probe means "not supported" — try WebM next.
  }
  try {
    if (isTypeSupported('video/webm')) return 'video/webm';
  } catch {
    // Neither container is recordable.
  }
  return null;
}

/** File extension that matches the MIME type actually recorded. Pure. */
export function videoExtension(mime: PhotosVideoMime): '.mp4' | '.webm' {
  return mime === 'video/mp4' ? '.mp4' : '.webm';
}

/** Short honest format label for the result panel. Pure. */
export function videoFormatLabel(mime: PhotosVideoMime): 'MP4' | 'WebM' {
  return mime === 'video/mp4' ? 'MP4' : 'WebM';
}

/**
 * Cover-fit rectangle: the largest rect of the source aspect that fills
 * the destination, centred (the image is cropped by the canvas edges,
 * never stretched). Pure.
 *
 * Hand-check: 800x600 into 1280x720 -> x=-106.67? No: scale =
 * max(1280/800, 720/600) = 1.6 -> drawn 1280x960, y = (720-960)/2 = -120.
 */
export function coverFitRect(
  srcWidth: number,
  srcHeight: number,
  dstWidth: number,
  dstHeight: number,
): { x: number; y: number; w: number; h: number } {
  if (!Number.isFinite(srcWidth) || srcWidth <= 0 || !Number.isFinite(srcHeight) || srcHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${srcWidth}x${srcHeight}`);
  }
  if (!Number.isFinite(dstWidth) || dstWidth <= 0 || !Number.isFinite(dstHeight) || dstHeight <= 0) {
    throw new Error(`Video dimensions must be positive numbers, got ${dstWidth}x${dstHeight}`);
  }
  const scale = Math.max(dstWidth / srcWidth, dstHeight / srcHeight);
  const w = srcWidth * scale;
  const h = srcHeight * scale;
  return { x: (dstWidth - w) / 2, y: (dstHeight - h) / 2, w, h };
}
