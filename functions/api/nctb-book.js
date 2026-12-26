// Cloudflare Pages Function — GET /api/nctb-book?book=<bookId>
//
// Owner order (26 Dec 2026): NCTB textbooks must be READABLE inside
// eduvelto.com — no external link, no download button. This endpoint
// is the server half of that reader:
//
//   1. Reads the book doc from Firestore REST (public read) and
//      verifies it is an NCTB book whose stored sourceUrl is on the
//      official nctb.gov.bd host. Nothing is constructed from user
//      input: the only URL fetched first is the stored official
//      class page.
//   2. Fetches that official class page, finds the table row whose
//      text contains the book title, and takes the FIRST PDF link in
//      that row (Bangla version link-1, same rule as the Books app).
//      Later links in the row are tried in order if one fails.
//   3. Streams the PDF bytes back inline so the in-site pdf.js
//      viewer (BookPdfViewer, mode="nctb") renders it page by page.
//      No download/print/open affordance is served; the response is
//      `Content-Disposition: inline` and the viewer has no save UI.
//
// NCTB does not host the PDFs on nctb.gov.bd itself — the class-page
// rows link to Google Drive files. Drive view links are converted to
// the direct-download form server-side only; the Drive URL is never
// sent to the browser. Redirects are followed manually and every hop
// must stay on an allow-listed host (nctb.gov.bd, drive.google.com,
// docs.google.com, *.googleusercontent.com) — SSRF guard.
//
// Honest limits: Eduvelto does not store/mirror the PDF (no-store,
// fetched per read from the official source, credit shown in the UI).
// This is read-in-site, not DRM: screenshots cannot be stopped, and
// the same file is public on NCTB's own site. If NCTB changes its
// class-page layout, the row match fails and the endpoint returns a
// clean 502 the viewer shows with a retry button — never a wrong book
// (no fallback to "any PDF on the page").

const FIRESTORE_BASE =
  'https://firestore.googleapis.com/v1/projects/eduvelto/databases/(default)/documents';
const BOOK_ID_RE = /^[a-z0-9][a-z0-9-]{2,80}$/;
const NCTB_HOST_RE = /^(www\.)?nctb\.gov\.bd$/;
const ALLOWED_HOST_RE =
  /^((www\.)?nctb\.gov\.bd|drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com|[a-z0-9-]+\.googleusercontent\.com)$/;

// Bundled official NCTB Drive file IDs (link-1 from each NCTB class
// page row, collected 26 Dec 2026). Server-side only; never sent to
// the browser except meta preview ids. No PDF is stored/mirrored.
const NCTB_DRIVE_IDS = {
  'nctb-class-1-english-for-today': '1UX9fbOBUKrf3mMh6E0I-Gw2emoQV-XWy',
  'nctb-class-1-amar-bangla-boi': '1hf-W5GVlAy3cHstFlozNBuE2oz7u9YXy',
  'nctb-class-1-prathomik-gonit': '1V5eBwsQYrG-6qajVZUwwetml5Oezl10r',
  'nctb-class-2-english-for-today': '1timM9_-X87oqE-C5yCsV5kYf2JKydzEK',
  'nctb-class-2-amar-bangla-boi': '1XKPmmrgK1vVSjybgbzu_RZMCOVXqFHH3',
  'nctb-class-2-prathomik-gonit': '1QY1URkKhpoAqVTuPRaLHgBJZ7_3lGpyq',
  'nctb-class-3-english-for-today': '1gy7q4njDpOKGULXzGQVvhq2ZGpZMOfif',
  'nctb-class-3-amar-bangla-boi': '1Je1KylPoJBiYt-lW5qqaH8BszIk0VJVz',
  'nctb-class-3-islam-shikkha': '1KSegBPjHNygGuJJE77byNjBAv-HNvz9y',
  'nctb-class-3-khrishtodhormo-shikkha': '1g5celNzNGe0pLzfT28PWxCIEg1pmOg_Y',
  'nctb-class-3-prathomik-gonit': '1sd7ebdMkuU6Wv0BUgccqYV4UxpwUmTyC',
  'nctb-class-3-prathomik-biggan': '1jn-X5lOgECnoypp29eYtYAw_DHZ9qhm6',
  'nctb-class-3-bangladesh-o-bishwoporichoy': '15XHREkEQf7PioxmaVo7fW-EWLRKYrDEw',
  'nctb-class-3-bouddhodhormo-shikkha': '1hStfhnRzkyVi-LIJ65Z2XNn-Ul-2wfC2',
  'nctb-class-3-hindudhormo-shikkha': '1MnUeQUpgNz83fslF3lCT-ttuWaPkrRs0',
  'nctb-class-4-english-for-today': '1uDrBEoEo2DNbVnTIrMTTqr4pTsaGml-4',
  'nctb-class-4-amar-bangla-boi': '1X5GZzzBUU7bPZU6k9cdY3FyPf7wkZgOI',
  'nctb-class-4-islam-shikkha': '1sZupwNI7-P5rWtUlA0CYy28TxmHJXpZ2',
  'nctb-class-4-khrishtodhormo-shikkha': '1TSukmeDPLFBuuQEf8GsEe77d4h7tVNrQ',
  'nctb-class-4-prathomik-gonit': '1xF9mIw5rJce8_5D-lC6kepBms-ZwLxp6',
  'nctb-class-4-prathomik-biggan': '1c4IxTVZLnNXnI1t2aCWSKWuHCxT988NL',
  'nctb-class-4-bangladesh-o-bishwoporichoy': '1WwAgcX-CxgYEZv9kmjDDW5M-qzSJFxa3',
  'nctb-class-4-bouddhodhormo-shikkha': '1JxBSAPEYJ2sS3KqSQLB6MJo7wR3mNjQw',
  'nctb-class-4-hindudhormo-shikkha': '1YWpeZDJccxTUQ2li1w-VgWOVIrH_xYVo',
  'nctb-class-5-english-for-today': '1zMTa3Xo26hByw7UJdAubIJlMg-jEZLMX',
  'nctb-class-5-amar-bangla-boi': '1tl5r94UF_9NeFC9poSv5Fdv3pTF_Qr_g',
  'nctb-class-5-islam-shikkha': '1SS08MLyximWuSMTPOph_NflIIMFR2OkV',
  'nctb-class-5-khrishtodhormo-shikkha': '1JZQ7ZkTHdfG9WdRKtT06E3BQrLOKg42a',
  'nctb-class-5-prathomik-gonit': '1H4X4rFWz2gnNHBdPfBUcBw-E0tuHpLLR',
  'nctb-class-5-prathomik-biggan': '14ejrQyTTMfy5JDPDcnPOcekBAn1b9Kdf',
  'nctb-class-5-bangladesh-o-bishwoporichoy': '1GHzZDKLvGcS6M-13XtcPZu2nOsnfkVwN',
  'nctb-class-5-bouddhodhormo-shikkha': '1RypAhZAcSGOz88-2zhAMHVzbueMPbaiC',
  'nctb-class-5-hindudhormo-shikkha': '1FjsZYJPhB4PeUyu_BXqubCBKSAdlp4Lp',
  'nctb-class-6-english-grammar': '1WhdraA55PFWAigg2UcN9_LpQcy1lEMfe',
  'nctb-class-6-english-for-today': '1MsLUFdmZoZ8qKSVH74rpXm-wQCHEESiB',
  'nctb-class-6-anandapath': '1tflfTwzd2s8maa45Vw7xjpShlQxQ3S0O',
  'nctb-class-6-islam-shikkha': '1ZKj_ig4py_GvUxRtsBhCLgJMhmShcrGX',
  'nctb-class-6-kormo-o-jibonmukhi': '1A8dGvGV4jvuNN932k_ITsFkFk_MPQyXa',
  'nctb-class-6-krishishikkha': '1ZuhRBfH9jkf88BtbOwn7PR14VIU2jttD',
  'nctb-class-6-khrishtodhormo-shikkha': '14C5MLUg2HMm1w8nH7dyTeJ4J2BseCWSN',
  'nctb-class-6-gonit': '1oqu8SmpC5WmAOy4kT4ETViYJCq02Oojm',
  'nctb-class-6-garhsthyobiggan': '10DVauOWIN6gPmKKjd-rxRPVLLyolBcJD',
  'nctb-class-6-charu-o-karukola': '18yK5lW2VdxGXsuBaeBQDChlkJXcLDPfo',
  'nctb-class-6-bangla': '1jbIqeDMYPZMNIi0X54CLZ5DvJE_UChY9',
  'nctb-class-6-ict': '1m95qutwK8KqlcvmJiAoiT2Bi1LYF3um-',
  'nctb-class-6-pali': '1cs-JEcmvNSslABAxvrnIrZEpujtYWkHE',
  'nctb-class-6-bangla-byakoron': '1rQ3XbgX7azu9CWBvyWNtI8uB9PDa-DYX',
  'nctb-class-6-bangladesh-o-bishwoporichoy': '1MwPARV0cDBIPEvIcyBLyI_ywLfrqOHNI',
  'nctb-class-6-biggan': '1LPo9Myph0-bOXDQOjmR7wdMGmFHTenu3',
  'nctb-class-6-bouddhodhormo-shikkha': '13nH3rG-AWqTmjPBv83ohdRW1l3nDotvd',
  'nctb-class-6-sharirik-shikkha': '1LtY-DN7dvz17bwnlablW8OMjDSAVzlON',
  'nctb-class-6-songit': '1OowiYOekdylcl3G5b26JNdbgq1izy9PU',
  'nctb-class-6-songskrito': '1b3hRQyckERKpHfyG1CptWro-NbJf85x0',
  'nctb-class-6-arabi': '12tfybndKT3EjyeYgofS8wHWQoSrUU0FE',
  'nctb-class-6-hindudhormo-shikkha': '1lyza8ziLMuotkD-jK18uhxVYbs7Bl3SW',
  'nctb-class-7-english-grammar': '1ZGVzHw8KHYDxWTU_2m5JEDrhhW_bkyNF',
  'nctb-class-7-english-for-today': '1Wtqc-MSvKsZoXX_oag7tTZpQ_VB8z8DG',
  'nctb-class-7-anandapath': '1Lny99FCqRPj0B1OkNE6TmuBVmlyIdht0',
  'nctb-class-7-islam-shikkha': '1wEvmaJ_PNQE7KMNJcFukoWSYYqjnFjRS',
  'nctb-class-7-kormo-o-jibonmukhi': '1n3GnqJbtWEO4BygD8hAXZP_OS4YGu-yo',
  'nctb-class-7-krishishikkha': '1Owrh1Whx-dLdhL89UAApvk0xj1JalkTw',
  'nctb-class-7-khrishtodhormo-shikkha': '1mQBZRkdIM-AduCQ_LOJS-iy9by3kj8B0',
  'nctb-class-7-gonit': '1kMlc6PdjKBo7zNw_8wFg7-zMpTe__JTQ',
  'nctb-class-7-garhsthyobiggan': '1qBff8MLDQdilreUecN2cElXRoJnlQMW_',
  'nctb-class-7-charu-o-karukola': '12R9o9C4PFG3xwJoiC8auzFVk5UnXa5Pa',
  'nctb-class-7-ict': '1vCUjD8YODj5iaMFu3j-Br1xbbukUhfzj',
  'nctb-class-7-pali': '10Kp4LU4Aa1G0MI9GAA6xjfj27jmDk4p9',
  'nctb-class-7-bangla-byakoron': '1sjIDgfX268s2YwuFzVN9xD1-59V8el_L',
  'nctb-class-7-bangladesh-o-bishwoporichoy': '1-Bh4zciohlzPkTm_TZ_AMUgOCipWCIZp',
  'nctb-class-7-biggan': '1WY2zUdc0i35ENeGj-FA5xJ9OrGW2TcoQ',
  'nctb-class-7-bouddhodhormo-shikkha': '1GQTSwACAiwUv0C7Bq81Px-TILdT7wL_I',
  'nctb-class-7-sharirik-shikkha': '1V6qpPzg5el7NpjDtMyeC_CweCHy3_o8g',
  'nctb-class-7-songit': '14XOao56uUWXLatKlsYC34KYzPeb823O9',
  'nctb-class-7-songskrito': '1O7OxbpwIFNPXcMMjUYfiTnqkRmzBWDSD',
  'nctb-class-7-bangla': '1ckEB1y0SGO10-pfmplYFbxEUlOAWZ6tx',
  'nctb-class-7-arabi': '12cpR3_PtyNjDP8HxpP3tVvLSZHeWOx1s',
  'nctb-class-7-hindudhormo-shikkha': '1vgNVMh8wqf9OU8LDZg57FPOF23O2qovO',
  'nctb-class-8-english-grammar': '1OfJd_F1uVMqE1KDaQHKhN3mQ-LcPm7rt',
  'nctb-class-8-english-for-today': '1m7TlILofUr64YC61XBW96rhW0fvCI_dv',
  'nctb-class-8-anandapath': '1g77qC2lEOdnFqMYxM8DpyYzhS3m0wgLK',
  'nctb-class-8-islam-shikkha': '1G9Rd8sUl_8yonygVz5-kBFTJVkiXR97T',
  'nctb-class-8-kormo-o-jibonmukhi': '1viLt9c64KAp3mC065pLOYCzcYFpF2536',
  'nctb-class-8-krishishikkha': '1v0X0Ue9aG0TQrS_8eljyyE7iux9jvfh1',
  'nctb-class-8-khrishtodhormo-shikkha': '1OtKhYb1VrFsGhk1qLpKyhfKOYUDPLFA4',
  'nctb-class-8-gonit': '12ygatNBK0ilJdccpnpuoT1N2G4pcaCya',
  'nctb-class-8-garhosthobiggan': '13Ms7Jse6GAssepHFewohlp_ioc-UuyjH',
  'nctb-class-8-charu-o-karukola': '1KxVp12VkGQwbF7yPHOrs9a-6N6n138DG',
  'nctb-class-8-ict': '1Iiil02LWRp7cZDjOyRF3Lsw3ECkuMWfn',
  'nctb-class-8-pali': '12bk5JXQjh_PR70tYmjn9ANlQVJSkcThK',
  'nctb-class-8-bangla-byakoron': '1O0aS5cJsRDqc47nIWY2uVLqldAEZGtk-',
  'nctb-class-8-bangladesh-o-bishwoporichoy': '1aY3sFRDEQsAGUlUg3SvKgh5TI3lKJ1RB',
  'nctb-class-8-biggan': '1r0OGrM-rtV8HLRDy-fYBLh5rU9QSPwZd',
  'nctb-class-8-bouddhodhormo-shikkha': '1_dHx8m40WRerQwE_jEFWVVdv0F6aCE48',
  'nctb-class-8-sharirik-shikkha': '1MdFW8NrS2VSJyP76cpPS2peedOjdVgxd',
  'nctb-class-8-songit': '1_ASqZJZq6TXOEVYd1qATbZcH25S2AtfT',
  'nctb-class-8-songskrito': '1W8w5VDRyBW-jjEAUvftRPQ3UrxoXmzUt',
  'nctb-class-8-sohoj-arobi-path': '1BlvWXeC5y3hP3HJKGgk1OToZyHsZ2Cjj',
  'nctb-class-8-sahitya-kanika': '1CRDDFTH32XZoy78SrFQ3m8wUujbLeuFY',
  'nctb-class-8-hindudhormo-shikkha': '1oBHy90td3J6cXppn9xEYXZMg8VMfVl0d',
  'nctb-ssc-english-for-today': '1Y7ygihk1dAkbWcBbPG9oFU3F_CCZ1gGa',
  'nctb-ssc-english-grammar': '1iVqQ5X3jw3UmnHKclSKkDyD4R2m9dY9J',
  'nctb-ssc-orthoniti': '1aJVfyY6oBBqmbgcdIqD4LLggt4ULZLWe',
  'nctb-ssc-arobi': '1S_HjYdu8ObJ3ZZtmv6sTY1_EgJ4NObrx',
  'nctb-ssc-islam-shikkha': '18UfJre9Qz5fy7w6dejqsXKHQxxKqoAmH',
  'nctb-ssc-ucchotor-gonit': '1IuuYwHXUpTGHOpumKq-x6Th4h2xf1b9s',
  'nctb-ssc-krishishikkha': '1kLJsU1fBMO59rVOcrXkJ-QLbP6V14OC6',
  'nctb-ssc-career-shikkha': '1TEbe89EgyGWJVYRDWXgl-07XqTuDPtGF',
  'nctb-ssc-khrishtodhormo-shikkha': '11ailuI9Twc709bWpN3c46NIszPscxd4B',
  'nctb-ssc-gonit': '1U_q1wBTUS1ngtfqRr21LB-nQGjxXrrsA',
  'nctb-ssc-garhosthobiggan': '12dYZXPKDogQyp5QJUslpUB8QMJmXxLts',
  'nctb-ssc-charu-o-karukola': '1-eX8__uesj7X8BSvR9uiwMEKA2dkXb_o',
  'nctb-ssc-jibbiggan': '1cbxXBB1uU4c7Q2rA54fpbmxVFSUKtZDA',
  'nctb-ssc-ict': '10DYq8yuMb3tgWgTZ7fXx_KThABOUJR6k',
  'nctb-ssc-podarthobiggan': '121GCSD2909n-ETowJfdtzqOoVcdAe9Fx',
  'nctb-ssc-pali': '1zsokXhV-7XxKS0nRP3VqNc-9_ZEqN4CI',
  'nctb-ssc-pouroniti': '12pHjW5lhDAuOjsfziQbFTX5wpPJwt7Tm',
  'nctb-ssc-finance-o-banking': '1hUOZbxt7PhoCl_GIOFpBAGtUNMHRgfg_',
  'nctb-ssc-bangla-byakoron': '14pcG6SDel6AUzrPZk2qzUjJb_9HYt-sg',
  'nctb-ssc-bangla-sohopath': '1uNspy7qUYc8I8WffkaEVt9caBGlS_LCG',
  'nctb-ssc-bangla-sahitya': '1EL_DZGQXh-w2qVVlHKo_BWOXkiPWGF3R',
  'nctb-ssc-bangladesh-o-bishwoporichoy': '1C7K6iGBpGEdr-p_vQfvEgMlDXh5ss8RI',
  'nctb-ssc-itihash-o-bishwosovvota': '14zEZ5cHXoJMAVeaGmlD0fpEYVnqYIkW0',
  'nctb-ssc-biggan': '1S_tT3gBp1Y2U7OTN7Iz_5uupBhMKJ6It',
  'nctb-ssc-bouddhodhormo-shikkha': '1DfSaCPJjdASf_7emgw_joqb3vYHYSKGE',
  'nctb-ssc-byabsay-uddyog': '1gBFoWrP_pZBTFBbjaOgAsIx31D2IYcgl',
  'nctb-ssc-bhugol-o-poribesh': '1Z0mkg4diaC-7Xaab3dEeCeHrqrx_flx_',
  'nctb-ssc-roshayon': '1m2QJVWBp1da99iU6GH-u0IldYflZuCFR',
  'nctb-ssc-sharirik-shikkha': '1Wc9V9pypVRaaZbehab-WzUIjCXo1woMx',
  'nctb-ssc-songit': '1u7Cg0yCwuZy9zxkzFfV_YZst2-B2Ah3_',
  'nctb-ssc-songskrito': '1IsfgrET1A91KAgyLUfYP-kKSSVQax4Wd',
  'nctb-ssc-hindudhormo-shikkha': '1m0a0ak7Ij776CRadXAelbINh3bnx79v9',
  'nctb-ssc-hisabbiggan': '1cY77zp-vqOB2pPuVfyrFc2c8UHpt11Qk',
  'nctb-hsc-english-for-today': '1H7XcLs60Lv-tZ22W1tq-7IeYzJvXqvnq',
  'nctb-hsc-ict': '1u8XBDqaTmWk64_Zw_Xye9mcu_V0u4csv',
  'nctb-hsc-ict-english-version': '1LbJrtKjddc9FE80RkNhYZbcSf1sGazlQ',
  'nctb-hsc-sohopath': '1-uzjMdBX2dDj9OJoBZMdUhG3kNyCxOWS',
  'nctb-hsc-sahityapath': '1Bfyt8NADDsRtpNt--mdDDzc29EV5Nnsu'
};

const MAX_PDF_BYTES = 120 * 1024 * 1024; // NCTB books are far below this
const FETCH_TIMEOUT_MS = 30000;

function jsonError(error, status) {
  // 502 bodies are replaced by intermediaries with a plain
  // 'error code: 502', hiding the stage — use 503 + a header so
  // failures stay diagnosable from outside.
  return new Response(JSON.stringify({ error }), {
    status: status === 502 ? 503 : status,
    headers: {
      'content-type': 'application/json',
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
      'x-eduvelto-error': error,
    },
  });
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function stripTags(html) {
  return decodeEntities(
    String(html ?? '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
}

function norm(s) {
  return stripTags(s)
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const A_TAG_RE = /<a\s+[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
const TR_RE = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;

function pdfLinksIn(html, baseUrl) {
  const out = [];
  for (const m of String(html).matchAll(A_TAG_RE)) {
    const href = decodeEntities(m[1]).trim();
    const low = href.toLowerCase();
    const isPdf =
      low.includes('.pdf') ||
      low.includes('drive.google.com') ||
      low.includes('docs.google.com');
    if (!isPdf) continue;
    try {
      const abs = new URL(href, baseUrl);
      if (abs.protocol === 'http:') abs.protocol = 'https:';
      if (abs.protocol !== 'https:') continue;
      if (!ALLOWED_HOST_RE.test(abs.hostname)) continue;
      const s = abs.toString();
      if (!out.includes(s)) out.push(s);
    } catch {
      // Unparseable href — skip, never guess.
    }
  }
  return out;
}

/**
 * PDF links for one NCTB book on its official class page: links from
 * the table row whose text contains the book title, in row order.
 * Returns [] when no row matches — the caller must error, not fall
 * back to some other book's PDF.
 */
export function findBookPdfLinks(pageHtml, pageUrl, bookTitle) {
  const want = norm(bookTitle);
  if (!want) return [];
  const html = String(pageHtml);
  // Fast path (Pages free-plan CPU is tight): find the title in the
  // raw HTML, then only inspect its enclosing table row(s).
  const lower = html.toLowerCase();
  const needle = String(bookTitle).toLowerCase().normalize('NFC');
  let at = lower.indexOf(needle);
  while (at !== -1) {
    const rowStart = lower.lastIndexOf('<tr', at);
    const rowEnd = lower.indexOf('</tr>', at);
    if (rowStart !== -1 && rowEnd !== -1) {
      const row = html.slice(rowStart, rowEnd);
      const links = pdfLinksIn(row, pageUrl);
      if (links.length > 0 && norm(row).includes(want)) return links;
    }
    at = lower.indexOf(needle, at + needle.length);
  }
  // Fallback: full row scan (title split by tags/entities).
  for (const m of html.matchAll(TR_RE)) {
    const row = m[1];
    if (!norm(row).includes(want)) continue;
    const links = pdfLinksIn(row, pageUrl);
    if (links.length > 0) return links;
  }
  return [];
}

/** Drive view/share link -> direct file form (server-side only). */
export function driveDirectUrl(url) {
  const u = new URL(url);
  if (u.hostname === 'drive.google.com' || u.hostname === 'docs.google.com') {
    const fileMatch = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    const id = fileMatch?.[1] ?? u.searchParams.get('id');
    if (id) {
      return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
    }
  }
  return url;
}

function driveId(url) {
  const u = new URL(url);
  if (u.hostname !== 'drive.google.com' && u.hostname !== 'docs.google.com') return null;
  return u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] ?? u.searchParams.get('id');
}

function driveCandidates(url) {
  const id = driveId(url);
  if (!id) return [url];
  const e = encodeURIComponent(id);
  return [
    `https://drive.usercontent.google.com/download?id=${e}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&confirm=t&id=${e}`,
    `https://docs.google.com/uc?export=download&confirm=t&id=${e}`,
  ];
}

/** Drive virus-scan interstitial is an HTML form; submit it server-side. */
async function submitDriveForm(html, cookie) {
  // Viewer/warning pages may carry a direct download href instead of a form.
  for (const m of String(html).matchAll(/href=["']([^"']*(?:export=download|drive\.usercontent)[^"']*)["']/gi)) {
    try {
      const u = new URL(decodeEntities(m[1]), 'https://drive.google.com');
      if (ALLOWED_HOST_RE.test(u.hostname)) {
        const r = await fetchAllowed(u.toString(), { accept: 'application/pdf', cookie });
        if (!(r.headers.get('content-type') ?? '').includes('text/html')) return r;
      }
    } catch { /* try form below */ }
  }
  const form = String(html).match(/<form[^>]+action=["']([^"']+)["'][^>]*>([\s\S]*?)<\/form>/i);
  if (!form) return null;
  const action = decodeEntities(form[1]);
  const params = new URLSearchParams();
  for (const m of form[2].matchAll(/<input[^>]+name=["']([^"']+)["'][^>]*value=["']([^"']*)["']/gi)) {
    params.set(m[1], decodeEntities(m[2]));
  }
  if (!params.has('confirm')) params.set('confirm', 't');
  const sep = action.includes('?') ? '&' : '?';
  return fetchAllowed(`${action}${sep}${params.toString()}`, { accept: 'application/pdf', cookie });
}

async function fetchAllowed(url, { accept, cookie } = {}) {
  let current = url;
  for (let hop = 0; hop < 6; hop += 1) {
    const u = new URL(current);
    if (u.protocol !== 'https:' || !ALLOWED_HOST_RE.test(u.hostname)) {
      throw new Error('host-not-allowed');
    }
    const res = await fetch(current, {
      redirect: 'manual',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
        'accept-language': 'bn,en;q=0.8',
        ...(cookie ? { cookie } : {}),
        ...(accept ? { accept } : {}),
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('redirect-without-location');
      current = new URL(loc, current).toString();
      continue;
    }
    return res;
  }
  throw new Error('too-many-redirects');
}

async function fetchBookDoc(bookId) {
  try {
    const res = await fetch(
      `${FIRESTORE_BASE}/books/${encodeURIComponent(bookId)}`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    if (res.status === 404) return { notFound: true };
    if (!res.ok) return { failed: true };
    return { doc: await res.json().catch(() => null) };
  } catch {
    return { failed: true };
  }
}


// Try streaming the PDF in Range chunks — Drive's quota interstitial
// targets full-file downloads from datacenter IPs; range reads of the
// same official file often pass. Returns a Response or null.
async function streamDriveByRanges(driveId, bookId, attempts) {
  const url = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=download&confirm=t`;
  const CHUNK = 4 * 1024 * 1024;
  const head = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
      accept: 'application/pdf',
      range: `bytes=0-${CHUNK - 1}`,
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  }).catch((e) => { attempts.push(`range:throw:${String(e?.message ?? e).slice(0, 40)}`); return null; });
  if (!head) return null;
  const ctype = (head.headers.get('content-type') ?? '').toLowerCase();
  attempts.push(`range:${head.status}:${ctype.split(';')[0]}`);
  if (head.status !== 206 || ctype.includes('text/html') || !head.body) {
    try { await head.body?.cancel(); } catch { /* noop */ }
    return null;
  }
  const range = head.headers.get('content-range') ?? '';
  const total = Number(range.split('/')[1] ?? 0);
  if (!total || total > MAX_PDF_BYTES) return null;
  const first = new Uint8Array(await head.arrayBuffer());
  if (first.length < 4 || first[0] !== 0x25 || first[1] !== 0x50 || first[2] !== 0x44 || first[3] !== 0x46) {
    attempts.push('range:magic-fail');
    return null;
  }
  let offset = first.length;
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(first); },
    async pull(controller) {
      if (offset >= total) { controller.close(); return; }
      const end = Math.min(total - 1, offset + CHUNK - 1);
      const res = await fetch(url, {
        headers: {
          'user-agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
          accept: 'application/pdf',
          range: `bytes=${offset}-${end}`,
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.status !== 206 || !res.body) { controller.error(new Error('range-failed')); return; }
      const buf = new Uint8Array(await res.arrayBuffer());
      offset += buf.length;
      controller.enqueue(buf);
      if (offset >= total) controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${bookId}.pdf"`,
      'content-length': String(total),
      'cache-control': 'private, max-age=3600',
      'x-content-type-options': 'nosniff',
      'x-eduvelto-source': 'National Curriculum and Textbook Board (NCTB)',
      'x-eduvelto-via': 'drive-range',
    },
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const bookId = url.searchParams.get('book') ?? '';
  if (!BOOK_ID_RE.test(bookId)) return jsonError('bad-book', 400);

  const { doc, notFound, failed } = await fetchBookDoc(bookId);
  if (notFound) return jsonError('book-not-found', 404);
  if (failed || !doc) return jsonError('book-fetch-failed', 502);

  const fields = doc.fields ?? {};
  const sourceType = fields.sourceType?.stringValue ?? '';
  const sourceUrl = fields.sourceUrl?.stringValue ?? '';
  const title = fields.title?.stringValue ?? '';
  if (sourceType !== 'nctb-official' || !title) {
    return jsonError('not-nctb-book', 404);
  }
  let classPage;
  try {
    classPage = new URL(sourceUrl);
  } catch {
    return jsonError('bad-source', 502);
  }
  if (classPage.protocol !== 'https:' || !NCTB_HOST_RE.test(classPage.hostname)) {
    return jsonError('bad-source', 502);
  }

  const bundledId = NCTB_DRIVE_IDS[bookId];
  if (url.searchParams.get('meta') === '1' && bundledId) {
    return new Response(JSON.stringify({ driveIds: [bundledId] }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' },
    });
  }
  const rangeAttempts = [];
  if (bundledId) {
    const ranged = await streamDriveByRanges(bundledId, bookId, rangeAttempts).catch(() => null);
    if (ranged) return ranged;
  }

  let pageHtml;
  try {
    const pageRes = await fetchAllowed(classPage.toString(), {
      accept: 'text/html',
    });
    if (!pageRes.ok) return jsonError('nctb-page-failed', 502);
    pageHtml = await pageRes.text();
  } catch {
    return jsonError('nctb-page-failed', 502);
  }

  const links = findBookPdfLinks(pageHtml, classPage.toString(), title);
  if (links.length === 0) return jsonError('book-row-not-found', 502);

  // meta=1: Drive file ids for the in-site preview reader. Direct
  // download from Cloudflare IPs hits Drive's quota page for these
  // popular files, so the site renders Google's own preview (minimal
  // toolbar, no download button) inside the book page instead.
  if (url.searchParams.get('meta') === '1') {
    const driveIds = links.map((l) => driveId(l)).filter(Boolean);
    return new Response(JSON.stringify({ driveIds }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' },
    });
  }

  // First link in the matched row first (Bangla version link-1);
  // the rest of the row's links are fallbacks, in order.
  const attempts = [];
  for (const link of links) {
   for (const candidate of driveCandidates(link)) {
    try {
      let pdfRes = await fetchAllowed(candidate, {
        accept: 'application/pdf',
      });
      if ((pdfRes.headers.get('content-type') ?? '').includes('text/html')) {
        const html = await pdfRes.text().catch(() => '');
        const cookie = (pdfRes.headers.get('set-cookie') ?? '').split(';')[0];
        const formRes = html ? await submitDriveForm(html, cookie).catch(() => null) : null;
        if (formRes) pdfRes = formRes;
        else { const t = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? html.slice(0,80)).replace(/[^\w .:-]/g,'').slice(0,60); attempts.push(`html-no-form:${t}`); continue; }
      }
      attempts.push(`${new URL(link).hostname}:${pdfRes.status}:${(pdfRes.headers.get('content-type') ?? '').split(';')[0]}`);
      if (!pdfRes.ok || !pdfRes.body) continue;
      const declared = Number(pdfRes.headers.get('content-length') ?? 0);
      if (declared > MAX_PDF_BYTES) continue;
      const ctype = (pdfRes.headers.get('content-type') ?? '').toLowerCase();
      if (ctype.includes('text/html')) continue; // Drive interstitial
      // Peek the first chunk for %PDF magic, then stream the rest —
      // buffering a whole book blows the free-plan CPU/memory budget.
      const reader = pdfRes.body.getReader();
      const first = await reader.read();
      if (first.done || !first.value || first.value.length < 4) continue;
      const head = first.value;
      if (head[0] !== 0x25 || head[1] !== 0x50 || head[2] !== 0x44 || head[3] !== 0x46) {
        attempts.push(`magic:${[...head.slice(0, 8)].map((b) => b.toString(16)).join('')}`);
        try { await reader.cancel(); } catch { /* already closed */ }
        continue;
      }
      const stream = new ReadableStream({
        start(controller) { controller.enqueue(head); },
        async pull(controller) {
          const { done, value } = await reader.read();
          if (done) controller.close();
          else controller.enqueue(value);
        },
        cancel() { return reader.cancel(); },
      });
      return new Response(stream, {
        status: 200,
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': `inline; filename="${bookId}.pdf"`,
          ...(declared ? { 'content-length': String(declared) } : {}),
          // Fetched fresh from the official source per read; the
          // browser may keep it briefly for re-open, CDNs must not
          // mirror it.
          'cache-control': 'private, max-age=3600',
          'x-content-type-options': 'nosniff',
          'x-eduvelto-source': 'National Curriculum and Textbook Board (NCTB)',
        },
      });
    } catch (e) {
      attempts.push(`${new URL(link).hostname}:throw:${String(e?.message ?? e).slice(0, 40)}`);
    }
   }
  }
  const res = jsonError('nctb-pdf-failed', 502);
  res.headers.set('x-eduvelto-detail', [...rangeAttempts, ...attempts].join(',').slice(0, 300));
  return res;
}
