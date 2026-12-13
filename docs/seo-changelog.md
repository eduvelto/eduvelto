# SEO changelog

Dated record of search-facing title/meta/content changes, so Search
Console CTR can be compared before/after (check ~2 weeks after each
entry). Baseline (GSC, 3 months to 11 Dec 2026): 827 clicks, 346K
impressions, CTR 0.2%, average position 12.3.

## 2026-12-13 — Phase 6 (AdSense audit, review-safe), branch seo/phase1-technical

No ad code enabled; AdSense still in review, Auto ads OFF. Audit
only + one exclusion fix:

- /store (payment modal + PDF download = checkout surface) now
  classifies as its own ad page type with NO bottom banner and no
  deferred AdSense library load — it previously fell through to
  'unknown', which would have received the banner once ad-unit IDs
  are set after approval.
- Privacy Policy "Where ads appear" (bn/en/es) corrected: tool
  results listed, store payment/download exclusion stated.

## 2026-12-13 — Phase 4 (homepage & store), branch seo/phase1-technical

Compare CTR/indexing around 2026-12-27 (2 weeks after this lands
live; count from the live date).

- Homepage section order: Digital Store + Popular Tools trio moved
  above Education News / Dictionary & News / Games (owner brief:
  tools and store above news). No design/content change — same
  sections, new order: hubs → store → trio → news → dictionary &
  news → games → courses.
- Homepage meta description (bn+en): now names dictionary + free
  online tools (top-traffic sections were missing); owner headline
  kept, within 160 chars.
- Site search: /store added to the static search catalogue (it was
  missing — "store"/"স্টোর"/"প্রশ্নব্যাংক" never surfaced the store
  in hero search suggestions).
- Store page: support copy qualified — free samples exist for the
  current-recruitment notes (p31–p40), not every product, so the
  copy now says "where a product has a free sample". Product-list
  paragraph updated with the six newest notes (ACC, Sadharan Bima,
  BRRI, LGED, Land Surveyor, BRRI Circular No. 02) it was missing.

## 2026-12-13 — Phase 3 (content engine), branch seo/phase1-technical

Compare CTR/indexing around 2026-12-27 (2 weeks after this lands
live; count from the live date).

- Dictionary word pages (en): title "<word> Meaning in Bengali |
  Eduvelto" → "<word> Meaning in Bengali (<বাংলা অর্থ>) | Eduvelto"
  when the first Bangla sense fits the 60-char limit (4,016 of
  4,237 complete words, 94.8%); meta descriptions (bn+en) now carry
  the meaning too. The meaning comes from a lookup the dictionary
  chunk registers in seoCore — word data stays out of the seo
  chunk; slug-only formula remains the fallback.
- Dictionary word card: all five tab panels (Dictionary, Examples,
  Synonyms, Antonyms, Related Words) now stay in the DOM, inactive
  ones hidden — synonyms/antonyms/word-family/related links are in
  the prerendered HTML instead of existing only after a tab click.
- Bangla text cluster: Bijoy↔Unicode converters, number-to-words
  and unicode-inspector now interlink in Related tools (curated
  same-category slugs; unicode-inspector moved developer → text so
  its curated converter links surface). Bangla date converter now
  curates calendar-3-in-1. Both converters gained a Nirmala
  UI/SutonnyMJ FAQ (bn+en, FAQPage schema) — Nirmala UI is
  Microsoft's Unicode Bangla font and SutonnyMJ is the Bijoy
  encoding, so the existing converters already cover those
  queries; no separate converter was built.
- Tool content: details sections (about/what-it-does/steps/why/
  FAQ, bn+en) added for scientific-calculator (179→535 EN words),
  number-to-words-converter (161→510), heic-to-jpg (198→486) and
  image-resizer (210→504). Two wrong guide claims fixed against
  the tool code: number-to-words DOES support decimals (and shows
  both languages together); scientific calculator has no equals
  button (result as you type) and supports asin/acos/atan/abs/e.
- Guides: government-application guides can now carry an official
  application link + deadline at the TOP of the page (template
  fields officialUrl/deadlineBn/deadlineEn). VWB guide is the
  first: dwavwb.gov.bd + 1–31 Dec 2026 window from its cited DWA
  notice; its internal links went 1 → 4 (age calculator, Bangla
  date converter, news, guides hub).
- Exam hubs (BCS/bank/NTRCA/primary/grade-11-20/ministries): home
  tab now links the circulars list, the matching store question
  banks (/store#pXX) and preparation guides. Admissions hub links
  GST/DU/GPA guides + news (store banner and free practice were
  already linked).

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
