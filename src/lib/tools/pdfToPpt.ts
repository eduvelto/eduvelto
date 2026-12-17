/**
 * PDF to PPT — pure logic (S12, 12 Dec 2026).
 *
 * Converts a PDF's text layer into a real, editable .pptx
 * presentation. One slide per PDF page: the
 * page's first line becomes the slide title, the remaining lines
 * become bullet text (table rows keep their cells separated by " | ").
 * Every word is a real PowerPoint text box the user can edit — this
 * is never a picture of a page pretending to be a slide.
 *
 * The .pptx is written directly as OOXML (the zip-of-XML format
 * PowerPoint uses) with JSZip, already a dependency — no new library,
 * no server, no API, nothing to maintain (forever-auto rule).
 * Eduvelto colours: cream slide, dark-green title, gold accent bar.
 *
 * HONEST LIMITS (surfaced in the UI, never hidden):
 * - Text only: images, charts, colours and the original layout are
 *   not carried over. A scanned/image PDF has no text layer and is
 *   refused with a clear message instead of empty slides.
 * - One slide per page, so a dense page becomes a dense slide; the
 *   body font shrinks as the line count grows (floor 10pt).
 */

import { baseNameOf } from './pdfToJpg';
import {
  extractPdfRows,
  type ExtractedPdfRows,
} from './pdfToExcel';

export const PDF_TO_PPT_MAX_MB = 10;
export const PDF_TO_PPT_MAX_PAGES = 50;
export const PDF_TO_PPT_MIN_TEXT_CHARS = 20;

export interface SlideContent {
  title: string;
  bullets: string[];
}

export interface ConvertedPpt {
  blob: Blob;
  fileName: string;
  slideCount: number;
  totalChars: number;
}

/** "report.pdf" -> "report.pptx". */
export function pptxFileName(baseName: string): string {
  const safe =
    baseName
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim()
      .replace(/[. ]+$/, '')
      .slice(0, 100)
      .replace(/[. ]+$/, '') || 'presentation';
  return `${safe}.pptx`;
}

/**
 * Page rows → slide content. First row is the title; the rest are
 * bullets with table cells joined by " | ". A page with no text
 * still gets a slide (titled "Page N", no bullets) so slide numbers
 * always match PDF page numbers.
 */
export function pagesToSlides(extracted: ExtractedPdfRows): SlideContent[] {
  return extracted.pages.map((page) => {
    const lines = page.rows
      .map((row) => row.join(' | ').trim())
      .filter((line) => line !== '');
    if (lines.length === 0) return { title: `Page ${page.pageNumber}`, bullets: [] };
    return { title: lines[0], bullets: lines.slice(1) };
  });
}

/** Body font size (pt) by bullet count — dense pages shrink, floor 10. */
export function bodyFontSize(bulletCount: number): number {
  if (bulletCount <= 8) return 20;
  if (bulletCount <= 14) return 16;
  if (bulletCount <= 22) return 13;
  return 10;
}

const xmlEscape = (s: string): string =>
  s
    // Strip XML-1.0-illegal control characters (keep tab/newline).
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const NS =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';

const REL_NS = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

function textRun(text: string, sizePt: number, bold: boolean, colour: string): string {
  return (
    `<a:r><a:rPr lang="bn-BD" sz="${sizePt * 100}"${bold ? ' b="1"' : ''} dirty="0">` +
    `<a:solidFill><a:srgbClr val="${colour}"/></a:solidFill>` +
    `<a:latin typeface="Calibri"/><a:ea typeface="Calibri"/>` +
    `<a:cs typeface="Noto Sans Bengali"/></a:rPr>` +
    `<a:t>${xmlEscape(text)}</a:t></a:r>`
  );
}

function textBox(
  id: number,
  name: string,
  x: number,
  y: number,
  cx: number,
  cy: number,
  paragraphs: string[],
): string {
  return (
    `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>` +
    `<p:txBody><a:bodyPr wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>` +
    paragraphs.join('') +
    `</p:txBody></p:sp>`
  );
}

function slideXml(slide: SlideContent): string {
  const bodyPt = bodyFontSize(slide.bullets.length);
  const titlePara =
    `<a:p><a:pPr><a:buNone/></a:pPr>${textRun(slide.title, 32, true, '0A3D2C')}` +
    `<a:endParaRPr lang="bn-BD" sz="3200"/></a:p>`;
  const bulletParas = slide.bullets.map(
    (line) =>
      `<a:p><a:pPr marL="228600" indent="-228600"><a:buFont typeface="Arial"/>` +
      `<a:buChar char="•"/></a:pPr>${textRun(line, bodyPt, false, '1F2937')}` +
      `<a:endParaRPr lang="bn-BD" sz="${bodyPt * 100}"/></a:p>`,
  );
  // Gold accent bar under the title (a real rectangle shape).
  const bar =
    `<p:sp><p:nvSpPr><p:cNvPr id="4" name="Accent bar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
    `<p:spPr><a:xfrm><a:off x="685800" y="1280160"/><a:ext cx="10972800" cy="45720"/></a:xfrm>` +
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>` +
    `<a:solidFill><a:srgbClr val="D9A441"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="F4F1E9"/></a:solidFill>` +
    `<a:effectLst/></p:bgPr></p:bg><p:spTree>` +
    `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
    `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>` +
    `<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +
    textBox(2, 'Title', 685800, 457200, 10972800, 822960, [titlePara]) +
    bar +
    (bulletParas.length > 0
      ? textBox(3, 'Body', 685800, 1554480, 10972800, 4937760, bulletParas)
      : '') +
    `</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`
  );
}

const THEME_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
  `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Eduvelto">` +
  `<a:themeElements>` +
  `<a:clrScheme name="Eduvelto">` +
  `<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>` +
  `<a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>` +
  `<a:dk2><a:srgbClr val="0A3D2C"/></a:dk2><a:lt2><a:srgbClr val="F4F1E9"/></a:lt2>` +
  `<a:accent1><a:srgbClr val="0A3D2C"/></a:accent1><a:accent2><a:srgbClr val="D9A441"/></a:accent2>` +
  `<a:accent3><a:srgbClr val="2E7D5B"/></a:accent3><a:accent4><a:srgbClr val="8A6D2F"/></a:accent4>` +
  `<a:accent5><a:srgbClr val="4B5563"/></a:accent5><a:accent6><a:srgbClr val="9CA3AF"/></a:accent6>` +
  `<a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink>` +
  `</a:clrScheme>` +
  `<a:fontScheme name="Eduvelto">` +
  `<a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface="Noto Sans Bengali"/></a:majorFont>` +
  `<a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface="Noto Sans Bengali"/></a:minorFont>` +
  `</a:fontScheme>` +
  `<a:fmtScheme name="Eduvelto">` +
  `<a:fillStyleLst>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `</a:fillStyleLst>` +
  `<a:lnStyleLst>` +
  `<a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>` +
  `<a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>` +
  `<a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>` +
  `</a:lnStyleLst>` +
  `<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle>` +
  `<a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>` +
  `<a:bgFillStyleLst>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>` +
  `</a:bgFillStyleLst></a:fmtScheme>` +
  `</a:themeElements></a:theme>`;

const MASTER_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
  `<p:sldMaster ${NS}><p:cSld><p:spTree>` +
  `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
  `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>` +
  `<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +
  `</p:spTree></p:cSld>` +
  `<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" ` +
  `accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>` +
  `<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>` +
  `<p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="3200" b="1"/></a:lvl1pPr></p:titleStyle>` +
  `<p:bodyStyle><a:lvl1pPr><a:defRPr sz="2000"/></a:lvl1pPr></p:bodyStyle>` +
  `<p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles>` +
  `</p:sldMaster>`;

const LAYOUT_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
  `<p:sldLayout ${NS} type="blank"><p:cSld name="Blank"><p:spTree>` +
  `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
  `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>` +
  `<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +
  `</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;

function presentationXml(slideCount: number): string {
  const ids = Array.from({ length: slideCount }, (_, i) =>
    `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`,
  ).join('');
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<p:presentation ${NS}>` +
    `<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>` +
    `<p:sldIdLst>${ids}</p:sldIdLst>` +
    `<p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/>` +
    `</p:presentation>`
  );
}

function contentTypesXml(slideCount: number): string {
  const slides = Array.from({ length: slideCount }, (_, i) =>
    `<Override PartName="/ppt/slides/slide${i + 1}.xml" ` +
    `ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`,
  ).join('');
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
    `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>` +
    `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>` +
    `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>` +
    `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
    `<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>` +
    slides +
    `</Types>`
  );
}

const rels = (entries: Array<[string, string, string]>): string =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships ${REL_NS}>` +
  entries
    .map(([id, type, target]) => `<Relationship Id="${id}" Type="${type}" Target="${target}"/>`)
    .join('') +
  `</Relationships>`;

/** Build the .pptx Blob from slide content (OOXML via JSZip). */
export async function buildPptx(slides: SlideContent[], title: string): Promise<Blob> {
  if (slides.length === 0) throw new Error('buildPptx needs at least one slide');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const now = new Date().toISOString();
  zip.file('[Content_Types].xml', contentTypesXml(slides.length));
  zip.file(
    '_rels/.rels',
    rels([
      ['rId1', `${REL}/officeDocument`, 'ppt/presentation.xml'],
      ['rId2', 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml'],
      ['rId3', `${REL}/extended-properties`, 'docProps/app.xml'],
    ]),
  );
  zip.file(
    'docProps/core.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ` +
      `xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ` +
      `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
      `<dc:title>${xmlEscape(title)}</dc:title><dc:creator>Eduvelto PDF to PPT</dc:creator>` +
      `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>` +
      `<dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`,
  );
  zip.file(
    'docProps/app.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
      `<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">` +
      `<Application>Eduvelto</Application><Slides>${slides.length}</Slides></Properties>`,
  );
  zip.file('ppt/presentation.xml', presentationXml(slides.length));
  zip.file(
    'ppt/_rels/presentation.xml.rels',
    rels([
      ['rId1', `${REL}/slideMaster`, 'slideMasters/slideMaster1.xml'],
      ...slides.map((_, i): [string, string, string] => [
        `rId${i + 2}`,
        `${REL}/slide`,
        `slides/slide${i + 1}.xml`,
      ]),
      [`rId${slides.length + 2}`, `${REL}/theme`, 'theme/theme1.xml'],
    ]),
  );
  zip.file('ppt/slideMasters/slideMaster1.xml', MASTER_XML);
  zip.file(
    'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    rels([
      ['rId1', `${REL}/slideLayout`, '../slideLayouts/slideLayout1.xml'],
      ['rId2', `${REL}/theme`, '../theme/theme1.xml'],
    ]),
  );
  zip.file('ppt/slideLayouts/slideLayout1.xml', LAYOUT_XML);
  zip.file(
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    rels([['rId1', `${REL}/slideMaster`, '../slideMasters/slideMaster1.xml']]),
  );
  zip.file('ppt/theme/theme1.xml', THEME_XML);
  slides.forEach((slide, i) => {
    zip.file(`ppt/slides/slide${i + 1}.xml`, slideXml(slide));
    zip.file(
      `ppt/slides/_rels/slide${i + 1}.xml.rels`,
      rels([['rId1', `${REL}/slideLayout`, '../slideLayouts/slideLayout1.xml']]),
    );
  });
  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    compression: 'DEFLATE',
  });
}

/**
 * Full pipeline: extract rows, refuse scanned/image PDFs instead of
 * delivering empty slides, then build the .pptx.
 */
export async function convertPdfToPpt(
  pdf: Blob,
  options?: {
    maxPages?: number;
    onProgress?: (done: number, total: number) => void;
    standardFontDataUrl?: string;
  },
): Promise<ConvertedPpt> {
  const extracted = await extractPdfRows(pdf, {
    maxPages: options?.maxPages ?? PDF_TO_PPT_MAX_PAGES,
    onProgress: options?.onProgress,
    standardFontDataUrl: options?.standardFontDataUrl,
  });
  if (extracted.totalChars < PDF_TO_PPT_MIN_TEXT_CHARS) {
    throw new Error(
      'This PDF has no readable text — it looks like a scanned or image PDF. Slides cannot be made from pictures of pages.',
    );
  }
  const slides = pagesToSlides(extracted);
  const base = baseNameOf((pdf as File).name ?? 'presentation');
  const blob = await buildPptx(slides, base);
  return {
    blob,
    fileName: pptxFileName(base),
    slideCount: slides.length,
    totalChars: extracted.totalChars,
  };
}
