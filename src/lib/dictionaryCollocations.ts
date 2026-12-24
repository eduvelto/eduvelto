// Eduvelto — Collocations lookup (missing==4 pilot, 14 Dec 2026).
//
// Collocations are the sixth enrichment field. Complete definition
// v2 (14 Dec 2026): a word is complete when at least 4 of the 6
// fields {IPA, synonyms, CEFR, Bangla example, word family,
// collocations} are present; thin = present <= 3 of 6. No word that
// was complete under the old 5-field rule drops (present >= 4 of 5
// implies >= 4 of 6).
//
// Every record here is AI-generated (status 'ai-generated'),
// sense-checked against the seed definition, and labelled in the UI
// as human-verification-pending — exactly like AI synonyms. They are
// NEVER counted as verified. CEFR and word family stay verified-only;
// AI never writes them. A word with no record returns undefined —
// the page then shows no collocations, never invented ones.
//
// Batch 01 (14 Dec 2026): 25 pilot words (number..pumpkin), the
// first missing==4 words (only IPA present before enrichment).
// Batch 02 (14 Dec 2026): next 25 missing==4 words
// (cucumber..allocation), dictionary batch 158.
// Batch 03 (14 Dec 2026): next 25 missing==4 words
// (amendment..breathing), dictionary batch 159.
// Batch 04 (14 Dec 2026): next 25 missing==4 words
// (broadband..comprehensive), dictionary batch 160.
// Batch 05 (14 Dec 2026): next 25 missing==4 words
// (congregation..diagnose), dictionary batch 161.
// Batch 06 (14 Dec 2026): next 25 missing==4 words
// (dig..entity), dictionary batch 162.
// Batch 07 (14 Dec 2026): next 25 missing==4 words
// (epidemic..founder), dictionary batch 163.
// Batch 08 (14 Dec 2026): next 25 missing==4 words
// (fourteen..hurricane), dictionary batch 164.
// Batch 09 (14 Dec 2026): next 25 missing==4 words
// (hydrogen..lad), dictionary batch 165.
// Batch 10 (14 Dec 2026): next 25 missing==4 words
// (landmark..militia), dictionary batch 166.
// Batch 11 (14 Dec 2026): next 25 missing==4 words
// (minimal..orientation), dictionary batch 167.
// Batch 12 (14 Dec 2026): next 25 missing==4 words
// (otherwise..protocol), dictionary batch 168.
// Batch 13 (14 Dec 2026): next 25 missing==4 words
// (provincial..saving), dictionary batch 169.
// Batch 14 (14 Dec 2026): next 25 missing==4 words
// (screening..spam), dictionary batch 170.
// Batch 15 (14 Dec 2026): next 25 missing==4 words
// (span..terms), dictionary batch 171.
// Batch 16 (14 Dec 2026): next 25 missing==4 words
// (testing..unprecedented), dictionary batch 172.
// Batch 17 (14 Dec 2026): next 25 missing==4 words
// (unveil..damn), dictionary batch 173.
// Batch 18 (14 Dec 2026): next 25 missing==4 words
// (dialog..amino), dictionary batch 174.
// Batch 19 (14 Dec 2026): next 25 missing==4 words
// (amplitude..clone), dictionary batch 175.
// Batch 20 (14 Dec 2026): next 25 missing==4 words
// (coefficient..dimensional), dictionary batch 176.
// Batch 21 (14 Dec 2026): next 25 missing==4 words
// (dioxide..herbicide), dictionary batch 177.
// Batch 22 (14 Dec 2026): next 25 missing==4 words
// (impulse..mid), dictionary batch 178.
// Batch 23 (14 Dec 2026): next 25 missing==4 words
// (millimeter..plantation), dictionary batch 179.
// Batch 24 (14 Dec 2026): next 25 missing==4 words
// (polar..semantic), dictionary batch 180.
// Batch 25 (14 Dec 2026): next 25 missing==4 words
// (semester..vegetation), dictionary batch 181.

import COLLOCATIONS_BATCH_01 from './dictionary/collocations-batch-01.json';
import COLLOCATIONS_BATCH_02 from './dictionary/collocations-batch-02.json';
import COLLOCATIONS_BATCH_03 from './dictionary/collocations-batch-03.json';
import COLLOCATIONS_BATCH_04 from './dictionary/collocations-batch-04.json';
import COLLOCATIONS_BATCH_05 from './dictionary/collocations-batch-05.json';
import COLLOCATIONS_BATCH_06 from './dictionary/collocations-batch-06.json';
import COLLOCATIONS_BATCH_07 from './dictionary/collocations-batch-07.json';
import COLLOCATIONS_BATCH_08 from './dictionary/collocations-batch-08.json';
import COLLOCATIONS_BATCH_09 from './dictionary/collocations-batch-09.json';
import COLLOCATIONS_BATCH_10 from './dictionary/collocations-batch-10.json';
import COLLOCATIONS_BATCH_11 from './dictionary/collocations-batch-11.json';
import COLLOCATIONS_BATCH_12 from './dictionary/collocations-batch-12.json';
import COLLOCATIONS_BATCH_13 from './dictionary/collocations-batch-13.json';
import COLLOCATIONS_BATCH_14 from './dictionary/collocations-batch-14.json';
import COLLOCATIONS_BATCH_15 from './dictionary/collocations-batch-15.json';
import COLLOCATIONS_BATCH_16 from './dictionary/collocations-batch-16.json';
import COLLOCATIONS_BATCH_17 from './dictionary/collocations-batch-17.json';
import COLLOCATIONS_BATCH_18 from './dictionary/collocations-batch-18.json';
import COLLOCATIONS_BATCH_19 from './dictionary/collocations-batch-19.json';
import COLLOCATIONS_BATCH_20 from './dictionary/collocations-batch-20.json';
import COLLOCATIONS_BATCH_21 from './dictionary/collocations-batch-21.json';
import COLLOCATIONS_BATCH_22 from './dictionary/collocations-batch-22.json';
import COLLOCATIONS_BATCH_23 from './dictionary/collocations-batch-23.json';
import COLLOCATIONS_BATCH_24 from './dictionary/collocations-batch-24.json';
import COLLOCATIONS_BATCH_25 from './dictionary/collocations-batch-25.json';
import COLLOCATIONS_BATCH_26 from './dictionary/collocations-batch-26.json';
import COLLOCATIONS_BATCH_27 from './dictionary/collocations-batch-27.json';
import COLLOCATIONS_BATCH_28 from './dictionary/collocations-batch-28.json';
import COLLOCATIONS_BATCH_29 from './dictionary/collocations-batch-29.json';
import COLLOCATIONS_BATCH_30 from './dictionary/collocations-batch-30.json';
import COLLOCATIONS_BATCH_31 from './dictionary/collocations-batch-31.json';
import COLLOCATIONS_BATCH_32 from './dictionary/collocations-batch-32.json';
import COLLOCATIONS_BATCH_33 from './dictionary/collocations-batch-33.json';
import COLLOCATIONS_BATCH_34 from './dictionary/collocations-batch-34.json';
import COLLOCATIONS_BATCH_35 from './dictionary/collocations-batch-35.json';
import COLLOCATIONS_BATCH_36 from './dictionary/collocations-batch-36.json';
import COLLOCATIONS_BATCH_37 from './dictionary/collocations-batch-37.json';
import COLLOCATIONS_BATCH_38 from './dictionary/collocations-batch-38.json';
import COLLOCATIONS_BATCH_39 from './dictionary/collocations-batch-39.json';
import COLLOCATIONS_BATCH_40 from './dictionary/collocations-batch-40.json';
import COLLOCATIONS_BATCH_41 from './dictionary/collocations-batch-41.json';
import COLLOCATIONS_BATCH_42 from './dictionary/collocations-batch-42.json';
import COLLOCATIONS_BATCH_43 from './dictionary/collocations-batch-43.json';
import COLLOCATIONS_BATCH_44 from './dictionary/collocations-batch-44.json';
import COLLOCATIONS_BATCH_45 from './dictionary/collocations-batch-45.json';
import COLLOCATIONS_BATCH_46 from './dictionary/collocations-batch-46.json';
import COLLOCATIONS_BATCH_47 from './dictionary/collocations-batch-47.json';
import COLLOCATIONS_BATCH_48 from './dictionary/collocations-batch-48.json';
import COLLOCATIONS_BATCH_49 from './dictionary/collocations-batch-49.json';
import COLLOCATIONS_BATCH_50 from './dictionary/collocations-batch-50.json';
import COLLOCATIONS_BATCH_51 from './dictionary/collocations-batch-51.json';
import COLLOCATIONS_BATCH_52 from './dictionary/collocations-batch-52.json';
import COLLOCATIONS_BATCH_53 from './dictionary/collocations-batch-53.json';
import COLLOCATIONS_BATCH_54 from './dictionary/collocations-batch-54.json';
import COLLOCATIONS_BATCH_55 from './dictionary/collocations-batch-55.json';
import COLLOCATIONS_BATCH_56 from './dictionary/collocations-batch-56.json';
import COLLOCATIONS_BATCH_57 from './dictionary/collocations-batch-57.json';
import COLLOCATIONS_BATCH_58 from './dictionary/collocations-batch-58.json';
import COLLOCATIONS_BATCH_59 from './dictionary/collocations-batch-59.json';
import COLLOCATIONS_BATCH_60 from './dictionary/collocations-batch-60.json';
import COLLOCATIONS_BATCH_61 from './dictionary/collocations-batch-61.json';
import COLLOCATIONS_BATCH_62 from './dictionary/collocations-batch-62.json';
import COLLOCATIONS_BATCH_63 from './dictionary/collocations-batch-63.json';
import COLLOCATIONS_BATCH_64 from './dictionary/collocations-batch-64.json';
import COLLOCATIONS_BATCH_65 from './dictionary/collocations-batch-65.json';
import COLLOCATIONS_BATCH_66 from './dictionary/collocations-batch-66.json';
import COLLOCATIONS_BATCH_67 from './dictionary/collocations-batch-67.json';
import COLLOCATIONS_BATCH_68 from './dictionary/collocations-batch-68.json';
import COLLOCATIONS_BATCH_69 from './dictionary/collocations-batch-69.json';
import COLLOCATIONS_BATCH_70 from './dictionary/collocations-batch-70.json';
import COLLOCATIONS_BATCH_71 from './dictionary/collocations-batch-71.json';
import COLLOCATIONS_BATCH_72 from './dictionary/collocations-batch-72.json';
import COLLOCATIONS_BATCH_73 from './dictionary/collocations-batch-73.json';
import COLLOCATIONS_BATCH_74 from './dictionary/collocations-batch-74.json';
import COLLOCATIONS_BATCH_75 from './dictionary/collocations-batch-75.json';
import COLLOCATIONS_BATCH_76 from './dictionary/collocations-batch-76.json';
import COLLOCATIONS_BATCH_77 from './dictionary/collocations-batch-77.json';
import COLLOCATIONS_BATCH_78 from './dictionary/collocations-batch-78.json';
import COLLOCATIONS_BATCH_79 from './dictionary/collocations-batch-79.json';
import COLLOCATIONS_BATCH_80 from './dictionary/collocations-batch-80.json';
import COLLOCATIONS_BATCH_81 from './dictionary/collocations-batch-81.json';
import COLLOCATIONS_BATCH_82 from './dictionary/collocations-batch-82.json';
import COLLOCATIONS_BATCH_83 from './dictionary/collocations-batch-83.json';
import COLLOCATIONS_BATCH_84 from './dictionary/collocations-batch-84.json';
import COLLOCATIONS_BATCH_85 from './dictionary/collocations-batch-85.json';
import COLLOCATIONS_BATCH_86 from './dictionary/collocations-batch-86.json';
import COLLOCATIONS_BATCH_87 from './dictionary/collocations-batch-87.json';
import COLLOCATIONS_BATCH_88 from './dictionary/collocations-batch-88.json';
import COLLOCATIONS_BATCH_89 from './dictionary/collocations-batch-89.json';
import COLLOCATIONS_BATCH_90 from './dictionary/collocations-batch-90.json';
import COLLOCATIONS_BATCH_91 from './dictionary/collocations-batch-91.json';
import COLLOCATIONS_BATCH_92 from './dictionary/collocations-batch-92.json';
import COLLOCATIONS_BATCH_93 from './dictionary/collocations-batch-93.json';
import COLLOCATIONS_BATCH_94 from './dictionary/collocations-batch-94.json';
import COLLOCATIONS_BATCH_95 from './dictionary/collocations-batch-95.json';
import COLLOCATIONS_BATCH_96 from './dictionary/collocations-batch-96.json';
import COLLOCATIONS_BATCH_97 from './dictionary/collocations-batch-97.json';
import COLLOCATIONS_BATCH_98 from './dictionary/collocations-batch-98.json';
import COLLOCATIONS_BATCH_99 from './dictionary/collocations-batch-99.json';
import COLLOCATIONS_BATCH_100 from './dictionary/collocations-batch-100.json';
import COLLOCATIONS_BATCH_101 from './dictionary/collocations-batch-101.json';
import COLLOCATIONS_BATCH_102 from './dictionary/collocations-batch-102.json';
import COLLOCATIONS_BATCH_103 from './dictionary/collocations-batch-103.json';
import COLLOCATIONS_BATCH_104 from './dictionary/collocations-batch-104.json';

export interface CollocationRecord {
  w: string;
  /** 2–3 common collocations containing the headword. */
  collocations: string[];
  /** Named source the record was checked against. */
  source: string;
  checkedAt: string;
  /** 'ai-generated' = AI collocations, human verification pending. */
  status: 'ai-generated';
}

const COLLOCATION_MAP: ReadonlyMap<string, CollocationRecord> = new Map(
  ([...COLLOCATIONS_BATCH_01, ...COLLOCATIONS_BATCH_02, ...COLLOCATIONS_BATCH_03, ...COLLOCATIONS_BATCH_04, ...COLLOCATIONS_BATCH_05, ...COLLOCATIONS_BATCH_06, ...COLLOCATIONS_BATCH_07, ...COLLOCATIONS_BATCH_08, ...COLLOCATIONS_BATCH_09, ...COLLOCATIONS_BATCH_10, ...COLLOCATIONS_BATCH_11, ...COLLOCATIONS_BATCH_12, ...COLLOCATIONS_BATCH_13, ...COLLOCATIONS_BATCH_14, ...COLLOCATIONS_BATCH_15, ...COLLOCATIONS_BATCH_16, ...COLLOCATIONS_BATCH_17, ...COLLOCATIONS_BATCH_18, ...COLLOCATIONS_BATCH_19, ...COLLOCATIONS_BATCH_20, ...COLLOCATIONS_BATCH_21, ...COLLOCATIONS_BATCH_22, ...COLLOCATIONS_BATCH_23, ...COLLOCATIONS_BATCH_24, ...COLLOCATIONS_BATCH_25, ...COLLOCATIONS_BATCH_26, ...COLLOCATIONS_BATCH_27, ...COLLOCATIONS_BATCH_28, ...COLLOCATIONS_BATCH_29, ...COLLOCATIONS_BATCH_30, ...COLLOCATIONS_BATCH_31, ...COLLOCATIONS_BATCH_32, ...COLLOCATIONS_BATCH_33, ...COLLOCATIONS_BATCH_34, ...COLLOCATIONS_BATCH_35, ...COLLOCATIONS_BATCH_36, ...COLLOCATIONS_BATCH_37, ...COLLOCATIONS_BATCH_38, ...COLLOCATIONS_BATCH_39, ...COLLOCATIONS_BATCH_40, ...COLLOCATIONS_BATCH_41, ...COLLOCATIONS_BATCH_42, ...COLLOCATIONS_BATCH_43, ...COLLOCATIONS_BATCH_44, ...COLLOCATIONS_BATCH_45, ...COLLOCATIONS_BATCH_46, ...COLLOCATIONS_BATCH_47, ...COLLOCATIONS_BATCH_48, ...COLLOCATIONS_BATCH_49, ...COLLOCATIONS_BATCH_50, ...COLLOCATIONS_BATCH_51, ...COLLOCATIONS_BATCH_52, ...COLLOCATIONS_BATCH_53, ...COLLOCATIONS_BATCH_54, ...COLLOCATIONS_BATCH_55, ...COLLOCATIONS_BATCH_56, ...COLLOCATIONS_BATCH_57, ...COLLOCATIONS_BATCH_58, ...COLLOCATIONS_BATCH_59, ...COLLOCATIONS_BATCH_60, ...COLLOCATIONS_BATCH_61, ...COLLOCATIONS_BATCH_62, ...COLLOCATIONS_BATCH_63, ...COLLOCATIONS_BATCH_64, ...COLLOCATIONS_BATCH_65, ...COLLOCATIONS_BATCH_66, ...COLLOCATIONS_BATCH_67, ...COLLOCATIONS_BATCH_68, ...COLLOCATIONS_BATCH_69, ...COLLOCATIONS_BATCH_70, ...COLLOCATIONS_BATCH_71, ...COLLOCATIONS_BATCH_72, ...COLLOCATIONS_BATCH_73, ...COLLOCATIONS_BATCH_74, ...COLLOCATIONS_BATCH_75, ...COLLOCATIONS_BATCH_76, ...COLLOCATIONS_BATCH_77, ...COLLOCATIONS_BATCH_78, ...COLLOCATIONS_BATCH_79, ...COLLOCATIONS_BATCH_80, ...COLLOCATIONS_BATCH_81, ...COLLOCATIONS_BATCH_82, ...COLLOCATIONS_BATCH_83, ...COLLOCATIONS_BATCH_84, ...COLLOCATIONS_BATCH_85, ...COLLOCATIONS_BATCH_86, ...COLLOCATIONS_BATCH_87, ...COLLOCATIONS_BATCH_88, ...COLLOCATIONS_BATCH_89, ...COLLOCATIONS_BATCH_90, ...COLLOCATIONS_BATCH_91, ...COLLOCATIONS_BATCH_92, ...COLLOCATIONS_BATCH_93, ...COLLOCATIONS_BATCH_94, ...COLLOCATIONS_BATCH_95, ...COLLOCATIONS_BATCH_96, ...COLLOCATIONS_BATCH_97, ...COLLOCATIONS_BATCH_98, ...COLLOCATIONS_BATCH_99, ...COLLOCATIONS_BATCH_100, ...COLLOCATIONS_BATCH_101, ...COLLOCATIONS_BATCH_102, ...COLLOCATIONS_BATCH_103, ...COLLOCATIONS_BATCH_104] as unknown as CollocationRecord[]).map((r) => [
    r.w.toLowerCase(),
    r,
  ]),
);

/** AI-generated collocation record for a word, if one exists. */
export function collocationRecordFor(word: string): CollocationRecord | undefined {
  return COLLOCATION_MAP.get(word.trim().toLowerCase());
}

/** Total collocation records (all AI-generated, none verified). */
export const COLLOCATION_RECORD_COUNT = COLLOCATION_MAP.size;
