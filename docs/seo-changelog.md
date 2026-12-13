# SEO changelog

Dated record of search-facing title/meta/content changes, so Search
Console CTR can be compared before/after (check ~2 weeks after each
entry). Baseline (GSC, 3 months to 11 Dec 2026): 827 clicks, 346K
impressions, CTR 0.2%, average position 12.3.

## 2026-12-13 — Phase 2 (titles & CTR), branch seo/phase1-technical

Compare CTR around 2026-12-27 (2 weeks after this lands live; the
branch was not production on 13 Dec — count from the live date).

- `/tools/pdf-merger` (bn+en): title "PDF Merger | Eduvelto" →
  "PDF Merger Online — Merge PDF Files Free | Eduvelto" (bn likewise);
  meta description rewritten to 151–153 chars (25-file limit, order,
  no upload, no sign-up — verified in PdfMergerTool).
- `/tools/pdf-splitter`: title → "PDF Splitter Online — Split PDF
  Pages Free | Eduvelto"; description 126→157 (en) / 144→158 (bn).
- `/tools/pdf-compressor`: title → "PDF Compressor Online — Reduce
  PDF Size Free | Eduvelto"; description already 151/155, unchanged.
- `/tools/text-to-pdf`: title → "Text to PDF Converter Online — Free
  | Eduvelto"; description now mentions Markdown (tool supports it),
  153/158 chars.
- `/tools/image-compressor`: title → "Image Compressor Online —
  Exact KB Size Free | Eduvelto"; description 100→150/160 chars
  (exact target size, e.g. 200 KB application form).
- `/tools/scientific-calculator`: title → "Scientific Calculator
  Online — Trig & Log Free | Eduvelto"; description 97→152 (en) /
  74→154 (bn), degrees-or-radians; guide FAQ corrected (tool has a
  degree/radian toggle, FAQ said degrees only).
- `/tools/unicode-to-bijoy-converter` + `/tools/bijoy-to-unicode-converter`:
  bn/en titles unchanged (set earlier 13 Dec, best CTR on site);
  descriptions lengthened to 145–158 chars ("right on your device");
  added hi/ar/es/pt/fr/id title/description/crumb overlay — these
  locales previously fell back to the bare English name. Overlay
  only: not prerendered and still noindex in those locales (body
  copy is bn/en), so no indexability change.
- `/guides/vwb-application-guide`: meta description trimmed
  231→160 (bn) / 249→159 (en) so it is not truncated in results;
  same facts (1–31 Dec 2026, 30 kg/month, 21 months, age 20–50, NID,
  dwavwb.gov.bd). Title unchanged.
- `/dictionary` hub: title unchanged; description lengthened to
  142 (bn) / 152 (en) chars, now naming synonyms/antonyms/idioms.

Already done earlier on 2026-12-13 (in this branch's base, not Phase
2): prime-number-checker and proportion-calculator SEO titles/meta/
FAQ/examples, converter "...Converter Online — Free" titles,
dictionary word "<word> Meaning in Bengali | Eduvelto" titles, BCS
Examination titles, VWB guide refresh. Prime/proportion titles were
deliberately not re-changed in Phase 2 — GSC data predates them.
