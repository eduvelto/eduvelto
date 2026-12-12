# ID Namespaces — Eduvelto Question Bank (registry)

**Rule: a new worker MUST claim a free prefix in this file BEFORE writing a single
question. The checker (`scripts/check_bank.py`) warns when a file's ID prefix does
not match its filename/worker. An ID collision (same ID, two different questions)
blocks any ID-based import.**

Last updated: 26 Nov 2026 ~06:30 (checker snapshot scanned 11043 / unique 10622 /
ID collisions **0**; importer dry-run 10621 valid / 422 rejected, 0 prefix rejections).

## Job bank — `JOBQ-`

| Prefix | Worker | Files | IDs | Status |
|---|---|---|---|---|
| `JOBQ-####` (numeric, no letter) | Core (content coordinator) | `job-questions-drafts/bcs/*.json`, `bank/*.json`, `primary/*.json`, `ntrca/*.json`, `ministries/*.json`, `grade11-20/*.json` (base files) + `shared-bank-index.json` | JOBQ-0001–JOBQ-0457 (core 457) | done |
| `JOBQ-D###` | A — BCS + Bank depth | `job-questions-drafts/bcs/*depth*.json`, `bank/*depth*.json` | D001–D800 | done (800) |
| `JOBQ-P###` | B — Primary depth | `job-questions-drafts/primary/*depth*.json` | P001–P250 | done |
| `JOBQ-N###` | B — NTRCA depth | `job-questions-drafts/ntrca/*depth*.json` | N001–N250 | done |
| `JOBQ-M###` | B — Ministries depth | `job-questions-drafts/ministries/*depth*.json` | M001–M150 | done |
| `JOBQ-L###` | B — Grade 11–20 depth | `job-questions-drafts/grade11-20/*depth*.json` | L291–L441 (150) | done |
| `JOBQ-R###` | E — recurring / high-frequency topics | `job-questions-drafts/recurring-*.json` | R001–R400 | done |
| `JOBQ-S###` | S — Primary ICT gaps (mission 8 Dec 2026) | `job-questions-drafts/primary-gaps-ict-*.json` | S303–S484 (182) | done |
| `JOBQ-T###` | T — Medical Science paper Set 4, 2026 (owner order 11 Dec 2026) | `job-questions-drafts/bcs/bcs-medical-science-2026-set4.json` | T001–T200 = paper Q numbers (185 landed; 14 debatable keys + Q28 duplicate held back) | done |
| `JOBQ-G###` | G — BCS Bangla/English/Math/Mental | `job-questions-drafts/bcs-g-*.json` | G001–G1000 | done |
| `JOBQ-H###` | H — BCS GK/Science/ICT/Geography/Constitution/Ethics | `job-questions-drafts/bcs-h-*.json` | H001–H1078 | done (1078) |
| `JOBQ-I###` | I — Bank + Primary expansion | `job-questions-drafts/bank-i-*.json`, `primary-i-*.json` | I001–I1000 | done |
| `JOBQ-J###` | J — NTRCA + ministries + 11–20 expansion | `job-questions-drafts/ntrca/ntrca-j-*.json`, `ministries/ministries-j-*.json` | J001–J1000 (1000 on disk; parent confirmation of "finished" pending) | drafting/finishing |

| `JOBQ-V###` | V — VAT Audit/Intelligence Directorate Ucchoman Shohokari 2026 written paper (owner order 12 Dec 2026) | `job-questions-drafts/grade11-20/vat-ucchoman-sohokari-2026.json` | V001–V052 (52 practice MCQs from written Q1–3,5–7,9–12; Q4+Q8 held) | done |

Free Job letters (as of 12 Dec 2026): A, B, C, E, F, K, O, Q, U, W, X, Y, Z. (V claimed 12 Dec 2026 for VAT Ucchoman Shohokari 2026, V001–V052.) (S claimed 8 Dec 2026 for Primary ICT gaps, S303–S484; T claimed 11 Dec 2026 for Medical Science Set 4, T001–T200.)
**Do NOT use K for a Job prefix without asking the keeper** — "Worker K" is the
Admission DU/GST/RU worker (ADMQ family), so the letter K is confusing in Job
context even though `JOBQ-K###` strings would not collide with `ADMQ-*`.

## PYQ mirror drafts — `PYQ-` (Phase 4, 29 Nov 2026)

Previous-year questions extracted from third-party transcriptions of the
real exam papers — NO official PYQ source exists for any of these exams
(BPSC, BSCS/Bangladesh Bank, DPE and NTRCA publish no official papers or
keys; universities publish none either). Every `PYQ-` question carries
`source_status: mirror-not-official` + a `source_note`, and
`review_verdict: NEEDS-REVIEW` — the owner verifies every key before any
of them can be published. IDs encode the paper question number where the
mirror gives one (45th BCS: 1–200 minus the 3 image questions).

| Prefix | Worker | Files | IDs | Status |
|---|---|---|---|---|
| `PYQ-BCS47-###` | Phase 4 — BCS | `job-questions-drafts/bcs/bcs-47th-preliminary-draft.json` | 001–200 (198) | draft |
| `PYQ-BCS45-###` | Phase 4 — BCS | `job-questions-drafts/bcs/bcs-45th-preliminary-draft.json` | 001–200 (197) | draft |
| `PYQ-BCS44-###` | Phase 4 — BCS | `job-questions-drafts/bcs/bcs-44th-preliminary-draft.json` | 001–200 (199) | draft |
| `PYQ-BCS43-*` | Phase 4 — BCS | `job-questions-drafts/bcs/bcs-43rd-preliminary-draft.json` | 001–200 (197; incl. `PYQ-BCS43-X01`, no verified paper number) | draft |
| `PYQ-BANK-2024-###` | Phase 4 — Bank | `job-questions-drafts/bank/bank-combined-officer-cash-2024-draft.json` | 001–096 (96) | draft |
| `PYQ-BANK-2025-###` | Phase 4 — Bank | `job-questions-drafts/bank/bank-combined-officer-cash-2025-draft.json` | 001–100 (100) | draft |
| `PYQ-BANK-2025G-###` | Phase 4 — Bank | `job-questions-drafts/bank/bank-combined-officer-general-2025-draft.json` | 001–100 (100) | draft |
| `PYQ-BANK-2026-###` | Phase 4 — Bank | `job-questions-drafts/bank/bank-combined-senior-officer-2026-draft.json` | 001–100 (100) | draft |
| `PYQ-NTRCA18-SCH-###` | Phase 4 — NTRCA | `job-questions-drafts/ntrca/ntrca-18th-school-draft.json` | 001–100 (100) | draft |
| `PYQ-NTRCA18-SCH2-###` | Phase 4 — NTRCA | `job-questions-drafts/ntrca/ntrca-18th-school-2-draft.json` | 001–099 (99) | draft |
| `PYQ-NTRCA18-COL-###` | Phase 4 — NTRCA | `job-questions-drafts/ntrca/ntrca-18th-college-draft.json` | 001–099 (99) | draft |
| `PYQ-PRIMARY-2023-###` | Phase 4 — Primary | `job-questions-drafts/primary/primary-1st-phase-2023-draft.json` | 001–075 (75) | draft |
| `PYQ-SCRIBD-ENG-###` | Scribd — Recent Job Solution 2026, English only | `job-questions-drafts/scribd/scribd-*-english-draft.json` | 001–458 (landed 3 Dec 2026; 458 live, 0 draft) | draft — English questions only; Bangla pending Surya 2.5 OCR test (see render-check-2026-12-03-scribd-recent-job-solution) |

## PYQ mirror drafts — round 2/3 (4 Dec 2026, PYQ-collection parse)

Claimed 4 Dec 2026 for the parse of `~/workspace/eduorbit/render-check-2026-12-04-pyq-collection/`
(832 files / 379 MB / 103 PDFs). Same rules as Phase 4: every question carries
`source_status: mirror-not-official` + a `source_note`, `review_verdict: NEEDS-REVIEW`,
keys ONLY from the source's own answer key, 1–2 line simple Bangla AI-drafted explanation
(`explanation_source: ai-drafted-2026-12-04-unverified`). Sources with no key in the
saved text (SattAcademy — keys are JS-revealed) go to a separate key-unverified file and
are NEVER deployed. LiveMCQ legacy-font PDFs and scanned-image PDFs are NOT machine-parsed.

| Prefix | Worker | Files | Status |
|---|---|---|---|
| `PYQ-BCS38-###` | PYQ-parse — BCS | 38th preli 2017 (200 Q) | claimed |
| `PYQ-BCS39-###` | PYQ-parse — BCS | 39th Special general-100 only (medical 100 Q missing) | claimed |
| `PYQ-BCS40-###` | PYQ-parse — BCS | 40th preli 2019 (200 Q) | claimed |
| `PYQ-BCS41-###` | PYQ-parse — BCS | 41st preli 2021 (200 Q) | claimed |
| `PYQ-BCS42-###` | PYQ-parse — BCS | 42nd Special general-100 only (medical 100 Q missing) | claimed |
| `PYQ-BANK22-###` | PYQ-parse — Bank | Combined 9 Bank Officer (Gen) 7 Jan 2022 | claimed |
| `PYQ-BANK22BB-###` | PYQ-parse — Bank | Bangladesh Bank Officer (Gen) 2 Dec 2022 | claimed |
| `PYQ-BANK23SO-###` | PYQ-parse — Bank | Combined 9 Bank Senior Officer 20 Jan 2023 | claimed |
| `PYQ-BANK23SO10-###` | PYQ-parse — Bank | Combined 10 Bank Senior Officer 10 Nov 2023 | claimed |
| `PYQ-BANK24OG-###` | PYQ-parse — Bank | Combined 10 Bank Officer (Gen) 8 Mar 2024 | claimed |
| `PYQ-BANK24RC-###` | PYQ-parse — Bank | Janata Bank Officer (RC) 28 Jun 2024 | claimed |
| `PYQ-NTRCA15-SCH-###` | PYQ-parse — NTRCA | 15th school 2019 (100 Q) | claimed |
| `PYQ-NTRCA15-COL-###` | PYQ-parse — NTRCA | 15th college 2019 (100 Q) | claimed |
| `PYQ-NTRCA17-SCH-###` | PYQ-parse — NTRCA | 17th school 2022 (100 Q) | claimed |
| `PYQ-NTRCA17-COL-###` | PYQ-parse — NTRCA | 17th college 2022 (100 Q) | claimed |
| `PYQ-NTRCA16-L2-###` | PYQ-parse — NTRCA | 16th school level-2 (jobstestbd full text) | claimed |
| `PYQ-NTRCA16-SCH-###` | PYQ-parse — NTRCA | 16th school English partial (batch 2, Surya OCR) | claimed |
| `PYQ-PRIMARY-2018-###` | PYQ-parse — Primary | 2018 papers (3 × 80 Q) | claimed |
| `PYQ-PRIMARY-2019-###` | PYQ-parse — Primary | 2019 papers (4 × 80 Q) | claimed |
| `PYQ-PRIMARY-2022-###` | PYQ-parse — Primary | 2022 papers (3 × 80 Q) | claimed |
| `PYQ-PRIMARY-2023P2-###` | PYQ-parse — Primary | 2023 Phase 2, 2 Feb 2024 (75 Q) | claimed |
| `PYQ-PRIMARY-2023P3-###` | PYQ-parse — Primary | 2023 Phase 3, 29 Mar 2024 (75 Q) | claimed |
| `PYQ-BPSC25-###` | PYQ-parse — Ministries | BPSC Secretariat AD 2025, lyannabooks 98 Q | claimed |
| `PYQ-PGCL21-###` | PYQ-parse — Grade 11–20 | PGCL AM (Admin) 2021, lyannabooks 80 Q | claimed |
| `PYQ-PGCL23CO-###` | PYQ-parse — Grade 11–20 | PGCL Computer Operator 2023, jobexam ~80 Q | claimed |
| `PYQ-PGCL23TECH-###` | PYQ-parse — Grade 11–20 | PGCL Technician 2023 (SattAcademy 65 blocks — NO keys in text; myexaminer first 30) | claimed |
| `PYQ-RAIL-###` | PYQ-parse — Grade 11–20 | Railway 4 papers (Wayman 2023, ASM 2022, Khalasi 2022, Train Examiner 2026), 70 Q each | claimed |
| `PYQ-BEZA-###` | PYQ-parse — Grade 11–20 | BEZA blog text | claimed |
| `PYQ-PWD-###` | PYQ-parse — Grade 11–20 | Public Works Dept blog text | claimed |
| `PYQ-TITAS-###` | PYQ-parse — Grade 11–20 | Titas Gas blog text | claimed |
| `PYQ-DGNM20-###` | PYQ-parse — Grade 11–20 | DGNM Midwife recruitment 2020, 58 Q (itmona + lyannabooks, same paper) | claimed |
| `PYQ-NU-###` | PYQ-parse — NU | NU Honours admission (all groups, 2024-25 + 2025-26) | claimed |
| `PYQ-GSTB-###` | PYQ-parse — GST | GST B unit (Smartpora banks + Drive PPTX B bank) | claimed |
| `PYQ-GSTA-###` | PYQ-parse — GST | GST A unit (Smartpora + Drive PPTX A bank) | claimed |
| `PYQ-GSTC-###` | PYQ-parse — GST | GST C unit (Smartpora + Drive PPTX C bank) | claimed |
| `PYQ-DU-###` | PYQ-parse — DU | DU A/B/C (Smartpora + jobstestbd + SattAcademy) | claimed |
| `PYQ-DU-936..950` | Owner-supplied paper 12 Dec 2026 | DU Science unit 2026-27 English MCQ 1–15 (`admission-questions-drafts/pyq-du-a-2026-27-english.json`) | done |
| `PYQ-RU-###` | PYQ-parse — RU | RU A/B/C (Smartpora + SattAcademy + TeachJourney) | claimed |
| `PYQ-CU-###` | PYQ-parse — CU | CU A/B/C/D (Smartpora + SattAcademy + justifybd + minibd PDFs) | claimed |
| `PYQ-JU-###` | PYQ-parse — JU | JU B/C (Smartpora + SattAcademy + drabsiddiq) | claimed |
| `PYQ-MED-###` | PYQ-parse — Medical | MBBS/BDS 2022-23–2024-25 (admissiontestbd + admissionwar) | claimed |
| `PYQ-NUR-###` | PYQ-parse — Nursing | Nursing BSc/Diploma/BMU (Smartpora 2,037-Q bank + round-1/2 papers) | claimed |

## Admission bank — `ADMQ-`

| Prefix | Worker | Files | IDs | Status |
|---|---|---|---|---|
| `ADMQ-DU###` | K — DU | `admission-questions-drafts/du-*.json` | DU001–DU200 | done |
| `ADMQ-GST###` | K — GST | `admission-questions-drafts/gst-*.json` | GST001–GST150 | done |
| `ADMQ-RU###` | K — RU | `admission-questions-drafts/ru-*.json` | RU001–RU150 | done |
| `ADMQ-CU###` | L — CU | `admission-questions-drafts/cu-*.json` | CU001–CU125 | done |
| `ADMQ-JU###` | L — JU | `admission-questions-drafts/ju-*.json` | JU001–JU125 | done |
| `ADMQ-MED###` | L — Medical | `admission-questions-drafts/med-*.json` | MED001–MED125 | done |
| `ADMQ-ENG###` | L — Engineering | `admission-questions-drafts/eng-*.json` | ENG001–ENG125 | done |
| `ADMQ-NUR###` | Muse — Nursing (BNMC) | `admission-questions-drafts/nur-*.json` | NUR001–NUR120 | done 29 Nov 2026 |

Note: "Worker K" and "Worker L" are the **admission** workers. They do NOT use
`JOBQ-K` / `JOBQ-L` — `JOBQ-L###` is Worker B's grade 11–20 depth (see above).
Admission IDs are namespaced by university in the ID itself, so a new admission
worker for a new university claims a new `ADMQ-<UNI>` prefix here first.

## Academic bank — `ACAD-` / class prefixes

| Prefix | Worker | Files | Status |
|---|---|---|---|
| `ACAD-####` (numeric) + `ACAD-#####` (5-digit, 10000-block) | D — Class 9–12 + Honours | `academic-questions-drafts/class-9-10-*.json`, `class-11-12-*.json`, `hons-*.json` | done (1110); 5-digit block = hons set 3 (`hons-english-*-03.json`, ACAD-10001–10104, 104 qs, 26 Nov 2026) |
| `CQ-1112-###` | CQ worker — Class 11–12 Creative Questions | `academic-questions-drafts/cq-11-12-*.json` | done 26 Nov 2026 (170 CQs, CQ-1112-001–170, 17 files × 10) |
| `CQ-910-###` | CQ worker — Class 9–10 Creative Questions (separate worker) | `academic-questions-drafts/cq-9-10-*.json` | reserved — do NOT use for 11–12 |
| `ACAD-C3-*` … `ACAD-C8-*` | C — Class 3–8 | `academic-questions-drafts/class-3-*.json` … `class-8-*.json` | in progress |
| `MAD-D9-###` | Madrasah worker — Dakhil 9–10 | `academic-questions-drafts/mad-dakhil-9-10-*.json` | drafting (26 Nov 2026) |
| `MAD-E-###` | Madrasah worker — Ebtedayi 1–5 | `academic-questions-drafts/mad-ebtedayi-*.json` | drafting 26 Nov 2026 (E-001–E-280, 280 qs) |
| `MAD-D-###` | Madrasah worker — Dakhil 6–8 | `academic-questions-drafts/mad-dakhil-6-*.json`, `mad-dakhil-7-*.json`, `mad-dakhil-8-*.json` | drafting 26 Nov 2026 (D-001–D-120, 120 qs) |
| `MAD-A-###` | Madrasah worker — Alim (XI–XII) | `academic-questions-drafts/mad-alim-*.json` | drafting (26 Nov 2026) |
| `CQ-910-###` | CQ worker — Class 9–10 Creative Questions (সৃজনশীল প্রশ্ন) | `academic-questions-drafts/cq-9-10-*.json` | in progress (claimed 26 Nov 2026) |
| `C6M-###`, `C6S-###`, `C7M-###`, `C7S-###`, `C8M-###`, `C8S-###`, `C910M-###`, `C910C-###`, `C910B-###`, `C910P-###`, `C910HM-###` | F — Science/Math depth (Class 6–10) | `academic-questions-drafts/class-*-depth-01.json` | done (383 on disk, 26 Nov 2026) |

## Schema variants (must be normalised before import)

The bank has **three answer-key spellings**. The canonical field is
`correct_index`. `scripts/import-questions.mjs` (Day 3) must accept all three
and write `correct_index`:

| Variant | Files | Answer key | Header | Source field |
|---|---|---|---|---|
| Canonical | most files (A–H, J, L, core, academic) | `correct_index` | `header.status: NEEDS-REVIEW` | `syllabus_source` + `fact_reference` |
| K (DU/GST/RU) | `admission-questions-drafts/du-*.json`, `gst-*.json`, `ru-*.json` (24 files, 500 qs) | `correctOptionIndex` (+ `correctAnswer` text) | **none** — add before import | `source` + `sourceType`; has `isPreviousYear: false`, `isVerified: false`, `subjectSlug`, `unit` |
| I (Bank/Primary) | `job-questions-drafts/bank-i-*.json`, `primary-i-*.json` (9 files, 1000 qs) | `correct_answer_index` (+ `correct_answer` text) | **none** — add before import | `source` |

The checker accepts the two aliases so duplicate/answer checks can run, and
flags each affected file once (33 files at the 26 Nov 00:00 snapshot).

## History (why this file exists)

- **25 Nov — A/B collision:** Workers A and B both used `JOBQ-D001–D800`
  (799 overlapping IDs, two different questions per ID). Fixed 25 Nov: B's
  depth re-IDed to `JOBQ-P/N/M/G` by exam (backup
  `backup-reid-2026-11-26/b-depth-before-reid.tar.gz`).
- **25 Nov — G/H collision (keeper error, corrected):** `bcs-g-*` was wrongly
  re-IDed G→H by the keeper; the parent clarified `JOBQ-G` belongs to Worker G
  and Worker H is separate (`bcs-h-*`). G regenerated with G IDs; H writes
  only `bcs-h-*` (its generator asserts the basename). Verified 26 Nov 00:00:
  G 1000 all `JOBQ-G`, H 1078 all `JOBQ-H`, overlap 0. Closed — no further action.
- **26 Nov — grade 11–20 G→L:** B's grade 11–20 depth (`JOBQ-G291–G441`)
  collided with Worker G's `JOBQ-G`. Re-IDed to `JOBQ-L` (backup
  `backup-reid-2026-11-26/b-grade11-20-before-G-to-L.tar.gz`; 150 IDs;
  `NEAR-DUP-DECISIONS.md` refs updated). L = "eLeven–20". Verified 0 collisions.
- **26 Nov — Bank Keeper registration (Day 3 follow-up):** 244 prefixes
  REGISTERED, 0 re-ID'd — Worker F depth `C7S-###` (38), `C8M-###` (38),
  `C910B-###` (32), `C910P-###` (32) and Worker D 5-digit `ACAD-#####`
  (10000-block, hons set 3, ACAD-10001–10104, 104 qs). All follow the
  established schemes (F: `C<class><subject>`; D: numeric block continuation),
  IDs unique and non-colliding, so registration beat re-ID churn. Verified
  end-to-end by importer dry-run (branch `feature/day3-import-questions`,
  26 Nov ~06:30): 11043 seen, 10621 valid, 422 rejected (360 CQ "bad options"
  — importer is MCQ-only — + 62 real exact duplicates), **0 prefix
  rejections**. Backup `backup-bankkeeper-2026-11-26/`.
