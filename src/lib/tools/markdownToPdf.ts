// Eduvelto — Markdown to PDF engine (PDF batch 4, 6 Dec 2026).
//
// `marked` (already in package.json) turns pasted Markdown into HTML;
// the HTML is rendered into a styled preview and then to PDF with
// htmlElementToPdf() (html2canvas + jsPDF — see htmlCanvasToPdf.ts).
// Output pages are pictures, so text is NOT selectable and links are
// NOT clickable — but Bangla and emoji render correctly, which is this
// tool's advantage over the text-based text-to-pdf. 100% in-browser;
// nothing is uploaded.

import { marked } from 'marked';
import { sanitizeHtml } from './htmlCanvasToPdf';

/** Turn Markdown into (sanitised) HTML for the preview / PDF render. */
export async function markdownToHtml(markdown: string): Promise<string> {
  if (typeof markdown !== 'string' || markdown.trim() === '') return '';
  const out = await marked.parse(markdown, { breaks: true });
  return sanitizeHtml(String(out));
}

/** "notes.md" -> "notes.pdf"; "my file" -> "my file.pdf". */
export function markdownPdfFileName(name: string): string {
  const stem = (name ?? '')
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/\.md$/i, '')
    .replace(/[\\/:*?"<>|]/g, '_');
  return `${stem || 'document'}.pdf`;
}

/** Sample Markdown for the "try a sample" button: headings, bold, lists, table, code, link, quote. */
export const SAMPLE_MARKDOWN = `# আমার নোট

এটি একটি নমুনা Markdown লেখা — শিরোনাম, তালিকা, টেবিল ও কোডসহ।

## যা শিখলাম

- প্রথম পয়েন্টটি মনে রাখা
- দ্বিতীয় পয়েন্টটি মনে রাখা
- তৃতীয় পয়েন্টটি মনে রাখা

## ধাপগুলো

1. প্রথমে লেখাটি তৈরি করুন
2. তারপর PDF বানান
3. সবশেষে ডাউনলোড করুন

## একটি টেবিল

| বিষয় | নম্বর |
| --- | --- |
| বাংলা | ৯০ |
| ইংরেজি | ৮৫ |

> ভালো নোট মানে অর্ধেক পড়া শেষ।

\`\`\`
const hello = "Eduvelto";
console.log(hello);
\`\`\`

আরও জানতে দেখুন [Eduvelto](https://eduvelto.com)।
`;

/**
 * Styles for the Markdown preview (and therefore for the PDF pages,
 * since the preview element is what html2canvas captures). Eduvelto
 * brand only: cream, dark green, gold. Injected as a <style> block by
 * the tool page.
 */
export const MARKDOWN_PREVIEW_CSS = `
.ev-md-preview{color:#0a3d2c;font-size:15px;line-height:1.8;word-wrap:break-word}
.ev-md-preview h1{font-size:26px;line-height:1.3;margin:0 0 12px;padding-bottom:8px;border-bottom:2px solid #d9a441}
.ev-md-preview h2{font-size:21px;line-height:1.4;margin:20px 0 8px}
.ev-md-preview h3{font-size:18px;line-height:1.4;margin:16px 0 6px}
.ev-md-preview h4,.ev-md-preview h5,.ev-md-preview h6{font-size:16px;line-height:1.4;margin:14px 0 6px}
.ev-md-preview p{margin:0 0 12px}
.ev-md-preview ul,.ev-md-preview ol{margin:0 0 12px;padding-left:24px}
.ev-md-preview li{margin:2px 0}
.ev-md-preview blockquote{margin:0 0 12px;padding:6px 14px;border-left:4px solid #d9a441;background:#f4f1e9}
.ev-md-preview blockquote p{margin:0}
.ev-md-preview code{font-family:ui-monospace,monospace;font-size:13px;background:#f4f1e9;padding:2px 5px;border-radius:4px}
.ev-md-preview pre{margin:0 0 12px;padding:12px;border-radius:8px;background:#f4f1e9;overflow-x:auto}
.ev-md-preview pre code{background:transparent;padding:0}
.ev-md-preview table{margin:0 0 12px;border-collapse:collapse;width:100%}
.ev-md-preview th,.ev-md-preview td{border:1px solid #d9c9a3;padding:6px 10px;text-align:left}
.ev-md-preview th{background:#f4f1e9}
.ev-md-preview a{color:#0a3d2c}
.ev-md-preview hr{border:none;border-top:1px solid #d9c9a3;margin:16px 0}
.ev-md-preview img{max-width:100%}
`;
