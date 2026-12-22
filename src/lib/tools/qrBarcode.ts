// + option types + validation. DO NOT hand-roll QR/barcode codecs.
// Libraries (decide before landing; see specs/spec-04):
//   QR generate: `qrcode` (npm, MIT) — toDataURL / toString (SVG).
//   QR read:     `jsQR` (npm, MIT) on image data; BarcodeDetector API where supported.
//   Barcode:    `JsBarcode` (npm, MIT) — CODE128 / EAN-13 / CODE39 / UPC-A.
// All three load via dynamic import() inside the function that needs them.

export type QrContentKind = 'text' | 'url' | 'wifi' | 'tel' | 'sms' | 'email' | 'vcard';
export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QrGenerateOptions {
  kind: QrContentKind;
  text: string;
  sizePx?: number; // 256 | 512 | 1024, default 512
  errorCorrection?: QrErrorCorrection; // default 'M'
  darkColor?: string; // default '#000000'
  lightColor?: string; // default '#ffffff'
}

/** Build the payload string for structured kinds (Wi-Fi / tel / mailto / vCard). */
export function buildQrPayload(kind: QrContentKind, fields: Record<string, string>): string {
  switch (kind) {
    case 'wifi': {
      const ssid = fields.ssid ?? '';
      const password = fields.password ?? '';
      const encryption = fields.encryption ?? 'WPA';
      if (ssid === '') throw new Error('Wi-Fi network name (SSID) cannot be empty');
      const hidden = fields.hidden === 'true' ? 'H:true;' : '';
      // ZXing Wi-Fi format: escape \ ; , : " inside SSID/password, or a
      // semicolon in either breaks the payload into bogus fields.
      const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
      const passField = encryption === 'nopass' ? '' : `P:${esc(password)};`;
      return `WIFI:T:${encryption};S:${esc(ssid)};${passField}${hidden};`;
    }
    case 'tel': {
      if ((fields.phone ?? '').trim() === '') throw new Error('Phone number cannot be empty');
      return `tel:${fields.phone.trim()}`;
    }
    case 'sms': {
      if ((fields.phone ?? '').trim() === '') throw new Error('Phone number cannot be empty');
      return `SMSTO:${fields.phone.trim()}:${fields.message ?? ''}`;
    }
    case 'email': {
      if ((fields.email ?? '').trim() === '') throw new Error('Email address cannot be empty');
      return `mailto:${fields.email.trim()}?subject=${encodeURIComponent(fields.subject ?? '')}&body=${encodeURIComponent(fields.body ?? '')}`;
    }
    case 'vcard': {
      const name = fields.name ?? '';
      if (name.trim() === '') throw new Error('Name cannot be empty for a contact QR');
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${name}`,
        `FN:${name}`,
        fields.phone ? `TEL:${fields.phone}` : '',
        fields.email ? `EMAIL:${fields.email}` : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\n');
    }
    case 'url': {
      const url = (fields.text ?? '').trim();
      if (!/^https?:\/\//i.test(url)) throw new Error('URL must start with http:// or https://');
      return url;
    }
    case 'text':
    default:
      return fields.text ?? '';
  }
}

/* ------------------------------------------------- Byte-aware QR capacity */
// Version-40 QR capacities per encoding mode. The old guard compared
// payload.length against the ALPHANUMERIC limit for every payload, so
// Bangla text (3 UTF-8 bytes per character, byte mode) passed the
// guard and then failed inside the encoder with a cryptic error.
// Mode is chosen the way encoders do: digits-only -> numeric,
// QR alphanumeric charset only -> alphanumeric, otherwise byte mode
// measured in UTF-8 bytes. (Mixed-mode segmentation can squeeze a
// little more in; this bound is honest and never over-promises.)
const QR_CAPACITY: Record<'numeric' | 'alphanumeric' | 'byte', Record<QrErrorCorrection, number>> = {
  numeric: { L: 7089, M: 5596, Q: 3993, H: 3057 },
  alphanumeric: { L: 4296, M: 3391, Q: 2420, H: 1852 },
  byte: { L: 2953, M: 2331, Q: 1663, H: 1273 },
};

export interface QrCapacityInfo {
  mode: 'numeric' | 'alphanumeric' | 'byte';
  /** Units used: digits / alphanumeric chars / UTF-8 bytes. */
  used: number;
  limit: number;
  remaining: number;
  /** 0-100+, uncapped so an over-long payload reads honestly. */
  percent: number;
  fits: boolean;
}

export function qrCapacityInfo(payload: string, level: QrErrorCorrection): QrCapacityInfo {
  let mode: QrCapacityInfo['mode'];
  let used: number;
  if (/^\d+$/.test(payload)) {
    mode = 'numeric';
    used = payload.length;
  } else if (/^[0-9A-Z $%*+\-./:]+$/.test(payload)) {
    mode = 'alphanumeric';
    used = payload.length;
  } else {
    mode = 'byte';
    used = new TextEncoder().encode(payload).length;
  }
  const limit = QR_CAPACITY[mode][level];
  return {
    mode,
    used,
    limit,
    remaining: limit - used,
    percent: limit === 0 ? 0 : Math.round((used / limit) * 100),
    fits: used <= limit,
  };
}

/** QR capacity guard, byte-aware; fail honestly above the real limit. */
export function checkQrLength(payload: string, level: QrErrorCorrection): void {
  if (payload === '') throw new Error('Type something first — an empty QR code means nothing');
  const info = qrCapacityInfo(payload, level);
  if (!info.fits) {
    const unit = info.mode === 'byte' ? 'bytes (Bangla letters take 3 bytes each)' : 'characters';
    throw new Error(
      `This text is too long for a QR code at level ${level}: ${info.used} ${unit}, max ${info.limit} — shorten it or use level L`,
    );
  }
}

/** Identity of one QR render: payload + every option that changes the image. */
export function qrRenderKey(
  payload: string,
  sizePx: number,
  level: QrErrorCorrection,
  darkColor: string,
  lightColor: string,
  extra = '',
): string {
  return JSON.stringify([payload, sizePx, level, darkColor, lightColor, extra]);
}

/**
 * The stored QR image is only current when it was rendered for the
 * exact current key. Any payload/option change (or a render error,
 * which stores nothing new) therefore invalidates the old QR and its
 * download immediately — a stale QR can never be downloaded under
 * new text.
 */
export function currentQrDataUrl(
  stored: { key: string; url: string } | null,
  currentKey: string,
): string | null {
  return stored !== null && stored.key === currentKey ? stored.url : null;
}

/** Contrast guard: warn when dark/light colours are too close to scan reliably. */
export function qrContrastOk(dark: string, light: string): boolean {
  const lum = (hex: string): number => {
    const c = hex.replace('#', '');
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  return Math.abs(lum(dark) - lum(light)) >= 100;
}

export type BarcodeFormat = 'CODE128' | 'EAN13' | 'CODE39' | 'UPC';

/** Compute the EAN-13 check digit for 12 digits. Throws on non-digits. */
export function ean13CheckDigit(first12: string): string {
  if (!/^\d{12}$/.test(first12)) {
    throw new Error(`EAN-13 needs exactly 12 digits first, got "${first12}"`);
  }
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    const d = Number(first12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return String((10 - (sum % 10)) % 10);
}

/** Compute the UPC-A check digit for 11 digits. Throws on non-digits. */
export function upcCheckDigit(first11: string): string {
  if (!/^\d{11}$/.test(first11)) {
    throw new Error(`UPC-A needs exactly 11 digits first, got "${first11}"`);
  }
  let sum = 0;
  for (let i = 0; i < 11; i += 1) {
    const d = Number(first11[i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return String((10 - (sum % 10)) % 10);
}

/**
 * Normalise a barcode value for its format: Bangla digits become ASCII
 * for EAN-13/UPC-A, CODE39 is upper-cased (the symbology has no
 * lowercase). Other formats pass through unchanged.
 */
export function normalizeBarcodeValue(format: BarcodeFormat, value: string): string {
  if (format === 'EAN13' || format === 'UPC') {
    return value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  }
  if (format === 'CODE39') return value.toUpperCase();
  return value;
}

export function validateBarcodeValue(format: BarcodeFormat, value: string): void {
  const v = normalizeBarcodeValue(format, value);
  if (v === '') throw new Error('Type the barcode value first');
  if (format === 'EAN13' && !/^\d{12,13}$/.test(v)) {
    throw new Error('EAN-13 needs 12 digits (check digit is computed) or 13 digits');
  }
  if (format === 'EAN13' && v.length === 13) {
    const expected = ean13CheckDigit(v.slice(0, 12));
    if (v[12] !== expected) {
      throw new Error(`EAN-13 check digit is wrong — the last digit should be ${expected}`);
    }
  }
  if (format === 'UPC' && !/^\d{11,12}$/.test(v)) {
    throw new Error('UPC-A needs 11 digits (check digit is computed) or 12 digits');
  }
  if (format === 'UPC' && v.length === 12) {
    const expected = upcCheckDigit(v.slice(0, 11));
    if (v[11] !== expected) {
      throw new Error(`UPC-A check digit is wrong — the last digit should be ${expected}`);
    }
  }
  if (format === 'CODE39') {
    // Check the ORIGINAL characters: upper-casing first would silently
    // turn ß into SS and change the encoded value.
    if (/[^A-Za-z0-9 \-. $/+%]/.test(value)) {
      throw new Error('CODE39 only supports A-Z, 0-9 and - . space $ / + %');
    }
    if (v.length > 80) throw new Error('CODE39 value is too long — keep it to 80 characters or fewer');
  }
  if (format === 'CODE128') {
    if (/[^\x20-\x7E]/.test(v)) {
      throw new Error('CODE128 only supports plain ASCII letters, digits and symbols — Bangla or emoji cannot be encoded');
    }
    if (v.length > 80) throw new Error('CODE128 value is too long — keep it to 80 characters or fewer');
  }
}

/** Classify decoded QR text for the Reader's action buttons. */
export function classifyQrText(text: string): { kind: QrContentKind; label: string } {
  if (/^https?:\/\//i.test(text)) return { kind: 'url', label: 'Web link' };
  if (/^WIFI:/i.test(text)) return { kind: 'wifi', label: 'Wi-Fi network' };
  if (/^tel:/i.test(text)) return { kind: 'tel', label: 'Phone number' };
  if (/^SMSTO:/i.test(text)) return { kind: 'sms', label: 'SMS' };
  if (/^mailto:/i.test(text)) return { kind: 'email', label: 'Email' };
  if (/^BEGIN:VCARD/i.test(text)) return { kind: 'vcard', label: 'Contact card' };
  return { kind: 'text', label: 'Plain text' };
}

/* --------------------------------------- Lazy library wrappers (A-tools landing) */
/* qrcode / jsQR / JsBarcode load ONLY via dynamic import() inside these functions —
   never a static import, never in the main bundle. */

export interface QrRenderOptions {
  sizePx?: number; // default 512
  errorCorrection?: QrErrorCorrection; // default 'M'
  darkColor?: string; // default '#000000'
  lightColor?: string; // default '#ffffff'
}

/** Render a QR payload to a PNG data URL (for <img> + download). */
export async function generateQrDataUrl(payload: string, opts: QrRenderOptions = {}): Promise<string> {
  checkQrLength(payload, opts.errorCorrection ?? 'M');
  const QRCode = (await import('qrcode')).default;
  return QRCode.toDataURL(payload, {
    width: opts.sizePx ?? 512,
    errorCorrectionLevel: opts.errorCorrection ?? 'M',
    margin: 1,
    color: { dark: opts.darkColor ?? '#000000', light: opts.lightColor ?? '#ffffff' },
  });
}

/** Render a QR payload to an SVG string (for download). */
export async function generateQrSvg(payload: string, opts: QrRenderOptions = {}): Promise<string> {
  checkQrLength(payload, opts.errorCorrection ?? 'M');
  const QRCode = (await import('qrcode')).default;
  return QRCode.toString(payload, {
    type: 'svg',
    width: opts.sizePx ?? 512,
    errorCorrectionLevel: opts.errorCorrection ?? 'M',
    margin: 1,
    color: { dark: opts.darkColor ?? '#000000', light: opts.lightColor ?? '#ffffff' },
  });
}

/** Decode a QR code from canvas ImageData. Returns the text, or null when none is found. */
export async function decodeQrFromImageData(imageData: ImageData): Promise<string | null> {
  const jsQR = (await import('jsqr')).default;
  const result = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return result ? result.data : null;
}

export interface BarcodeRenderOptions {
  width?: number; // bar width, default 2
  height?: number; // default 100
  displayValue?: boolean; // default true
  fontSize?: number; // default 20
  lineColor?: string; // default '#000000'
  background?: string; // default '#ffffff'
}

/**
 * Render a barcode into an <svg> element (JsBarcode draws into it).
 * CODE39 values are upper-cased first (the symbology has no lowercase).
 */
export async function renderBarcode(
  element: SVGElement,
  value: string,
  format: BarcodeFormat,
  opts: BarcodeRenderOptions = {},
): Promise<void> {
  validateBarcodeValue(format, value);
  const JsBarcode = (await import('jsbarcode')).default;
  const finalValue = normalizeBarcodeValue(format, value);
  JsBarcode(element, finalValue, {
    format: format === 'EAN13' ? 'EAN13' : format === 'UPC' ? 'UPC' : format,
    width: opts.width ?? 2,
    height: opts.height ?? 100,
    displayValue: opts.displayValue ?? true,
    fontSize: opts.fontSize ?? 20,
    lineColor: opts.lineColor ?? '#000000',
    background: opts.background ?? '#ffffff',
    margin: 10,
  });
}

/* ------------------------------------------- Logo overlay + frame/label */

export interface QrFrameOptions {
  /** Text printed under the QR code (e.g. "Scan me"). Empty = none. */
  label?: string;
  /** Draw a border frame around the whole image. */
  frame?: boolean;
  darkColor?: string;
  lightColor?: string;
  /** Logo data URL drawn in the centre (PNG/SVG/JPEG data URL). */
  logoDataUrl?: string;
}

export interface QrFrameLayout {
  width: number;
  height: number;
  qrX: number;
  qrY: number;
  padding: number;
  borderWidth: number;
  labelY: number;
  fontSize: number;
  logoSize: number;
  logoX: number;
  logoY: number;
}

/**
 * Geometry for the composed image. The logo is capped at 20% of the
 * QR width — larger centre logos eat modules faster than even level H
 * error correction can repair, so the cap is a scannability guard,
 * not a style choice.
 */
export function qrFrameLayout(sizePx: number, opts: QrFrameOptions = {}): QrFrameLayout {
  const hasLabel = (opts.label ?? '').trim() !== '';
  const padding = opts.frame ? Math.round(sizePx * 0.06) : 0;
  const labelBand = hasLabel ? Math.round(sizePx * 0.16) : 0;
  const width = sizePx + padding * 2;
  const height = sizePx + padding * 2 + labelBand;
  const logoSize = opts.logoDataUrl ? Math.round(sizePx * 0.2) : 0;
  return {
    width,
    height,
    qrX: padding,
    qrY: padding,
    padding,
    borderWidth: opts.frame ? Math.max(2, Math.round(sizePx * 0.012)) : 0,
    labelY: padding + sizePx + Math.round(labelBand * 0.68),
    fontSize: Math.round(sizePx * 0.075),
    logoSize,
    logoX: padding + Math.round((sizePx - logoSize) / 2),
    logoY: padding + Math.round((sizePx - logoSize) / 2),
  };
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Wrap a plain QR SVG (from generateQrSvg) with frame, label and/or a
 * centre logo. Pure string transform — the inner QR paths are nested
 * untouched inside an inner <svg>, so modules never shift.
 */
export function composeQrSvg(svg: string, sizePx: number, opts: QrFrameOptions = {}): string {
  const label = (opts.label ?? '').trim();
  if (!label && !opts.frame && !opts.logoDataUrl) return svg;
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? `0 0 ${sizePx} ${sizePx}`;
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const dark = opts.darkColor ?? '#000000';
  const light = opts.lightColor ?? '#ffffff';
  const l = qrFrameLayout(sizePx, opts);
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}">`,
    `<rect width="${l.width}" height="${l.height}" fill="${light}"/>`,
    `<svg x="${l.qrX}" y="${l.qrY}" width="${sizePx}" height="${sizePx}" viewBox="${viewBox}" shape-rendering="crispEdges">${inner}</svg>`,
  ];
  if (opts.logoDataUrl && l.logoSize > 0) {
    const pad = Math.round(l.logoSize * 0.08);
    parts.push(
      `<rect x="${l.logoX - pad}" y="${l.logoY - pad}" width="${l.logoSize + pad * 2}" height="${l.logoSize + pad * 2}" rx="${Math.round(l.logoSize * 0.12)}" fill="${light}"/>`,
      `<image href="${opts.logoDataUrl}" x="${l.logoX}" y="${l.logoY}" width="${l.logoSize}" height="${l.logoSize}" preserveAspectRatio="xMidYMid meet"/>`,
    );
  }
  if (label) {
    parts.push(
      `<text x="${l.width / 2}" y="${l.labelY}" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="${l.fontSize}" fill="${dark}">${escapeXml(label)}</text>`,
    );
  }
  if (opts.frame) {
    const inset = l.borderWidth / 2;
    parts.push(
      `<rect x="${inset}" y="${inset}" width="${l.width - l.borderWidth}" height="${l.height - l.borderWidth}" rx="${Math.round(sizePx * 0.04)}" fill="none" stroke="${dark}" stroke-width="${l.borderWidth}"/>`,
    );
  }
  parts.push('</svg>');
  return parts.join('');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the logo image'));
    img.src = src;
  });
}

/**
 * Compose the PNG: QR image + optional centre logo + label band +
 * frame border, on a canvas. Returns a PNG data URL. DOM-only.
 */
export async function composeQrPngDataUrl(
  qrDataUrl: string,
  sizePx: number,
  opts: QrFrameOptions = {},
): Promise<string> {
  const label = (opts.label ?? '').trim();
  if (!label && !opts.frame && !opts.logoDataUrl) return qrDataUrl;
  const dark = opts.darkColor ?? '#000000';
  const light = opts.lightColor ?? '#ffffff';
  const l = qrFrameLayout(sizePx, opts);
  const canvas = document.createElement('canvas');
  canvas.width = l.width;
  canvas.height = l.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, l.width, l.height);
  const qrImg = await loadImage(qrDataUrl);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrImg, l.qrX, l.qrY, sizePx, sizePx);
  if (opts.logoDataUrl && l.logoSize > 0) {
    const logo = await loadImage(opts.logoDataUrl);
    const pad = Math.round(l.logoSize * 0.08);
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.roundRect(l.logoX - pad, l.logoY - pad, l.logoSize + pad * 2, l.logoSize + pad * 2, Math.round(l.logoSize * 0.12));
    ctx.fill();
    // contain-fit the logo inside the square box
    const scale = Math.min(l.logoSize / logo.naturalWidth, l.logoSize / logo.naturalHeight);
    const w = logo.naturalWidth * scale;
    const h = logo.naturalHeight * scale;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(logo, l.logoX + (l.logoSize - w) / 2, l.logoY + (l.logoSize - h) / 2, w, h);
  }
  if (label) {
    ctx.fillStyle = dark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fontSize = l.fontSize;
    ctx.font = `600 ${fontSize}px sans-serif`;
    const maxWidth = l.width - l.padding * 2 - 16;
    while (ctx.measureText(label).width > maxWidth && fontSize > 10) {
      fontSize -= 2;
      ctx.font = `600 ${fontSize}px sans-serif`;
    }
    ctx.fillText(label, l.width / 2, l.labelY - Math.round(l.fontSize * 0.25));
  }
  if (opts.frame) {
    ctx.strokeStyle = dark;
    ctx.lineWidth = l.borderWidth;
    ctx.beginPath();
    ctx.roundRect(l.borderWidth / 2, l.borderWidth / 2, l.width - l.borderWidth, l.height - l.borderWidth, Math.round(sizePx * 0.04));
    ctx.stroke();
  }
  return canvas.toDataURL('image/png');
}

/* ------------------------------------------------------ Batch QR -> ZIP */

export interface BatchQrRow {
  /** Safe file base name (no extension), already de-duplicated. */
  name: string;
  payload: string;
  line: number;
}

export interface BatchQrParse {
  rows: BatchQrRow[];
  errors: { line: number; message: string }[];
}

// Raised 100 -> 500 (22 Dec 2026); kept only to bound how many QR
// images one click renders/zips in the tab.
export const BATCH_QR_MAX = 500;

/** Split one CSV line honouring double-quoted fields and "" escapes. */
function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { fields.push(cur); cur = ''; }
    else cur += ch;
  }
  fields.push(cur);
  return fields.map((f) => f.trim());
}

export function sanitizeQrFileName(raw: string, fallback: string): string {
  const cleaned = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return cleaned === '' ? fallback : cleaned;
}

/**
 * Parse batch input: one QR per line, either `payload` alone or CSV
 * `name,payload` (quote the payload if it contains commas). A header
 * row (name,payload / name,text / name,url) is skipped. Blank lines
 * are skipped; bad rows are reported by line, never silently dropped.
 */
export function parseBatchQrInput(input: string, max: number = BATCH_QR_MAX): BatchQrParse {
  const rows: BatchQrRow[] = [];
  const errors: BatchQrParse['errors'] = [];
  const usedNames = new Set<string>();
  const lines = input.split(/\r?\n/);
  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    if (rawLine.trim() === '') return;
    const fields = splitCsvLine(rawLine);
    if (
      rows.length === 0 && errors.length === 0 && fields.length >= 2 &&
      /^name$/i.test(fields[0]) && /^(payload|text|url|link)$/i.test(fields[1])
    ) return; // header row
    let name = '';
    let payload = '';
    if (fields.length >= 2) {
      name = fields[0];
      payload = fields.slice(1).join(',');
    } else {
      payload = fields[0];
    }
    if (payload.trim() === '') {
      errors.push({ line: lineNo, message: 'Empty payload' });
      return;
    }
    if (rows.length >= max) {
      errors.push({ line: lineNo, message: `Over the ${max}-code batch limit` });
      return;
    }
    const base = sanitizeQrFileName(name, `qr-${String(rows.length + 1).padStart(3, '0')}`);
    let finalName = base;
    let suffix = 2;
    while (usedNames.has(finalName.toLowerCase())) {
      finalName = `${base}-${suffix}`;
      suffix += 1;
    }
    usedNames.add(finalName.toLowerCase());
    rows.push({ name: finalName, payload: payload.trim(), line: lineNo });
  });
  return { rows, errors };
}

export interface BatchQrZipResult {
  blob: Blob;
  made: number;
  failures: { line: number; name: string; message: string }[];
}

/**
 * Build a ZIP of PNG QR codes (one per row) plus a manifest.csv.
 * Rows that cannot fit a QR code are reported in `failures` and left
 * out of the ZIP — the rest still download. JSZip loads lazily.
 */
export async function generateBatchQrZip(
  rows: BatchQrRow[],
  opts: QrRenderOptions & QrFrameOptions = {},
): Promise<BatchQrZipResult> {
  if (rows.length === 0) throw new Error('Add at least one line first');
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  const failures: BatchQrZipResult['failures'] = [];
  const manifest: string[] = ['name,payload'];
  let made = 0;
  for (const row of rows) {
    try {
      checkQrLength(row.payload, opts.errorCorrection ?? 'M');
      let dataUrl = await generateQrDataUrl(row.payload, opts);
      if (typeof document !== 'undefined') {
        dataUrl = await composeQrPngDataUrl(dataUrl, opts.sizePx ?? 512, opts);
      }
      const base64 = dataUrl.split(',')[1] ?? '';
      zip.file(`${row.name}.png`, base64, { base64: true });
      manifest.push(`${row.name},"${row.payload.replace(/"/g, '""')}"`);
      made += 1;
    } catch (e) {
      failures.push({ line: row.line, name: row.name, message: e instanceof Error ? e.message : 'Could not draw this QR code' });
    }
  }
  if (made === 0) throw new Error('No QR code could be made from these lines — check the errors');
  zip.file('manifest.csv', manifest.join('\n'));
  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, made, failures };
}
