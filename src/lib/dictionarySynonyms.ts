// Eduvelto — Synonyms & Antonyms lookup (Master Spec).
//
// Batch 156 (21 Dec 2026, AdSense dictionary-depth lane): depth
// overlay for the 337 indexable-core words whose synonyms array
// was empty. 56 gain genuine sense-matched synonyms; 281 (months,
// weekdays, concrete nouns…) have no true synonym, so they carry
// curated `related` words instead — never an invented synonym.
// Antonyms are carried over unchanged. Status 'ai-generated'
// (human verification pending), NOT counted as verified. The map
// is last-wins, so batch 156 (spread last) overrides the empty
// records; scripts/prerender.mjs mirrors this for synonyms so the
// static HTML matches the client.
//
// Reads the verified overlays (synonyms-batch-01.json +
// synonyms-batch-02.json). A word with no record returns undefined —
// the page then shows the honest "not yet recorded" state. Synonyms
// are NEVER invented or guessed. Batch 03 (12 Dec 2026, ranking
// push batch 82, pool transition): 19 AI-generated records,
// status 'ai-generated', labelled in UI as human-verification-
// pending and NOT counted in VERIFIED_SYNONYM_COUNT. Batch 18
// (12 Dec 2026, ranking push batch 97): 25 more AI-generated
// records, same labelling. Batch 17
// (12 Dec 2026, ranking push batch 96): 25 more AI-generated
// records, same labelling. Batch 16
// (12 Dec 2026, ranking push batch 95): 25 more AI-generated
// records, same labelling. Batch 15
// (12 Dec 2026, ranking push batch 94): 25 more AI-generated
// records, same labelling. Batch 14
// (12 Dec 2026, ranking push batch 93): 25 more AI-generated
// records, same labelling. Batch 13
// (12 Dec 2026, ranking push batch 92): 25 more AI-generated
// records, same labelling. Batch 12
// (12 Dec 2026, ranking push batch 91): 25 more AI-generated
// records, same labelling. Batch 11
// (12 Dec 2026, ranking push batch 90): 25 more AI-generated
// records, same labelling. Batch 10
// (12 Dec 2026, ranking push batch 89): 25 more AI-generated
// records, same labelling. Batch 09
// (12 Dec 2026, ranking push batch 88): 25 more AI-generated
// records, same labelling. Batch 08
// (12 Dec 2026, ranking push batch 87): 25 more AI-generated
// records, same labelling. Batch 07
// (12 Dec 2026, ranking push batch 86): 25 more AI-generated
// records, same labelling. Batch 06
// (12 Dec 2026, ranking push batch 85): 25 more AI-generated
// records, same labelling. Batch 05
// (12 Dec 2026, ranking push batch 84): 25 more AI-generated
// records, same labelling. Batch 04
// (12 Dec 2026, ranking push batch 83): 25 more AI-generated
// records, same labelling. Batch 02
// (7 Dec 2026, item H):
// 1,751 records for batches 02–06 words, same 2-source rule
// (WordNet + Wiktionary, forward + reverse check); 4,044 words
// honestly empty.

import SYNONYMS_BATCH_01 from './dictionary/synonyms-batch-01.json';
import SYNONYMS_BATCH_02 from './dictionary/synonyms-batch-02.json';
import SYNONYMS_BATCH_03 from './dictionary/synonyms-batch-03.json';
import SYNONYMS_BATCH_04 from './dictionary/synonyms-batch-04.json';
import SYNONYMS_BATCH_05 from './dictionary/synonyms-batch-05.json';
import SYNONYMS_BATCH_06 from './dictionary/synonyms-batch-06.json';
import SYNONYMS_BATCH_07 from './dictionary/synonyms-batch-07.json';
import SYNONYMS_BATCH_08 from './dictionary/synonyms-batch-08.json';
import SYNONYMS_BATCH_09 from './dictionary/synonyms-batch-09.json';
import SYNONYMS_BATCH_10 from './dictionary/synonyms-batch-10.json';
import SYNONYMS_BATCH_11 from './dictionary/synonyms-batch-11.json';
import SYNONYMS_BATCH_12 from './dictionary/synonyms-batch-12.json';
import SYNONYMS_BATCH_13 from './dictionary/synonyms-batch-13.json';
import SYNONYMS_BATCH_14 from './dictionary/synonyms-batch-14.json';
import SYNONYMS_BATCH_15 from './dictionary/synonyms-batch-15.json';
import SYNONYMS_BATCH_16 from './dictionary/synonyms-batch-16.json';
import SYNONYMS_BATCH_17 from './dictionary/synonyms-batch-17.json';
import SYNONYMS_BATCH_18 from './dictionary/synonyms-batch-18.json';
import SYNONYMS_BATCH_19 from './dictionary/synonyms-batch-19.json';
import SYNONYMS_BATCH_20 from './dictionary/synonyms-batch-20.json';
import SYNONYMS_BATCH_21 from './dictionary/synonyms-batch-21.json';
import SYNONYMS_BATCH_22 from './dictionary/synonyms-batch-22.json';
import SYNONYMS_BATCH_23 from './dictionary/synonyms-batch-23.json';
import SYNONYMS_BATCH_24 from './dictionary/synonyms-batch-24.json';
import SYNONYMS_BATCH_25 from './dictionary/synonyms-batch-25.json';
import SYNONYMS_BATCH_26 from './dictionary/synonyms-batch-26.json';
import SYNONYMS_BATCH_27 from './dictionary/synonyms-batch-27.json';
import SYNONYMS_BATCH_28 from './dictionary/synonyms-batch-28.json';
import SYNONYMS_BATCH_29 from './dictionary/synonyms-batch-29.json';
import SYNONYMS_BATCH_30 from './dictionary/synonyms-batch-30.json';
import SYNONYMS_BATCH_31 from './dictionary/synonyms-batch-31.json';
import SYNONYMS_BATCH_32 from './dictionary/synonyms-batch-32.json';
import SYNONYMS_BATCH_33 from './dictionary/synonyms-batch-33.json';
import SYNONYMS_BATCH_34 from './dictionary/synonyms-batch-34.json';
import SYNONYMS_BATCH_35 from './dictionary/synonyms-batch-35.json';
import SYNONYMS_BATCH_36 from './dictionary/synonyms-batch-36.json';
import SYNONYMS_BATCH_37 from './dictionary/synonyms-batch-37.json';
import SYNONYMS_BATCH_38 from './dictionary/synonyms-batch-38.json';
import SYNONYMS_BATCH_39 from './dictionary/synonyms-batch-39.json';
import SYNONYMS_BATCH_40 from './dictionary/synonyms-batch-40.json';
import SYNONYMS_BATCH_41 from './dictionary/synonyms-batch-41.json';
import SYNONYMS_BATCH_42 from './dictionary/synonyms-batch-42.json';
import SYNONYMS_BATCH_43 from './dictionary/synonyms-batch-43.json';
import SYNONYMS_BATCH_44 from './dictionary/synonyms-batch-44.json';
import SYNONYMS_BATCH_45 from './dictionary/synonyms-batch-45.json';
import SYNONYMS_BATCH_46 from './dictionary/synonyms-batch-46.json';
import SYNONYMS_BATCH_47 from './dictionary/synonyms-batch-47.json';
import SYNONYMS_BATCH_48 from './dictionary/synonyms-batch-48.json';
import SYNONYMS_BATCH_49 from './dictionary/synonyms-batch-49.json';
import SYNONYMS_BATCH_50 from './dictionary/synonyms-batch-50.json';
import SYNONYMS_BATCH_51 from './dictionary/synonyms-batch-51.json';
import SYNONYMS_BATCH_52 from './dictionary/synonyms-batch-52.json';
import SYNONYMS_BATCH_53 from './dictionary/synonyms-batch-53.json';
import SYNONYMS_BATCH_54 from './dictionary/synonyms-batch-54.json';
import SYNONYMS_BATCH_55 from './dictionary/synonyms-batch-55.json';
import SYNONYMS_BATCH_56 from './dictionary/synonyms-batch-56.json';
import SYNONYMS_BATCH_57 from './dictionary/synonyms-batch-57.json';
import SYNONYMS_BATCH_58 from './dictionary/synonyms-batch-58.json';
import SYNONYMS_BATCH_59 from './dictionary/synonyms-batch-59.json';
import SYNONYMS_BATCH_60 from './dictionary/synonyms-batch-60.json';
import SYNONYMS_BATCH_61 from './dictionary/synonyms-batch-61.json';
import SYNONYMS_BATCH_62 from './dictionary/synonyms-batch-62.json';
import SYNONYMS_BATCH_63 from './dictionary/synonyms-batch-63.json';
import SYNONYMS_BATCH_64 from './dictionary/synonyms-batch-64.json';
import SYNONYMS_BATCH_65 from './dictionary/synonyms-batch-65.json';
import SYNONYMS_BATCH_66 from './dictionary/synonyms-batch-66.json';
import SYNONYMS_BATCH_67 from './dictionary/synonyms-batch-67.json';
import SYNONYMS_BATCH_68 from './dictionary/synonyms-batch-68.json';
import SYNONYMS_BATCH_69 from './dictionary/synonyms-batch-69.json';
import SYNONYMS_BATCH_70 from './dictionary/synonyms-batch-70.json';
import SYNONYMS_BATCH_71 from './dictionary/synonyms-batch-71.json';
import SYNONYMS_BATCH_72 from './dictionary/synonyms-batch-72.json';
import SYNONYMS_BATCH_73 from './dictionary/synonyms-batch-73.json';
import SYNONYMS_BATCH_74 from './dictionary/synonyms-batch-74.json';
import SYNONYMS_BATCH_75 from './dictionary/synonyms-batch-75.json';
import SYNONYMS_BATCH_76 from './dictionary/synonyms-batch-76.json';
import SYNONYMS_BATCH_77 from './dictionary/synonyms-batch-77.json';
import SYNONYMS_BATCH_78 from './dictionary/synonyms-batch-78.json';
import SYNONYMS_BATCH_79 from './dictionary/synonyms-batch-79.json';
import SYNONYMS_BATCH_80 from './dictionary/synonyms-batch-80.json';
import SYNONYMS_BATCH_81 from './dictionary/synonyms-batch-81.json';
import SYNONYMS_BATCH_82 from './dictionary/synonyms-batch-82.json';
import SYNONYMS_BATCH_83 from './dictionary/synonyms-batch-83.json';
import SYNONYMS_BATCH_84 from './dictionary/synonyms-batch-84.json';
import SYNONYMS_BATCH_85 from './dictionary/synonyms-batch-85.json';
import SYNONYMS_BATCH_86 from './dictionary/synonyms-batch-86.json';
import SYNONYMS_BATCH_87 from './dictionary/synonyms-batch-87.json';
import SYNONYMS_BATCH_88 from './dictionary/synonyms-batch-88.json';
import SYNONYMS_BATCH_89 from './dictionary/synonyms-batch-89.json';
import SYNONYMS_BATCH_90 from './dictionary/synonyms-batch-90.json';
import SYNONYMS_BATCH_91 from './dictionary/synonyms-batch-91.json';
import SYNONYMS_BATCH_92 from './dictionary/synonyms-batch-92.json';
import SYNONYMS_BATCH_93 from './dictionary/synonyms-batch-93.json';
import SYNONYMS_BATCH_94 from './dictionary/synonyms-batch-94.json';
import SYNONYMS_BATCH_95 from './dictionary/synonyms-batch-95.json';
import SYNONYMS_BATCH_96 from './dictionary/synonyms-batch-96.json';
import SYNONYMS_BATCH_97 from './dictionary/synonyms-batch-97.json';
import SYNONYMS_BATCH_98 from './dictionary/synonyms-batch-98.json';
import SYNONYMS_BATCH_99 from './dictionary/synonyms-batch-99.json';
import SYNONYMS_BATCH_100 from './dictionary/synonyms-batch-100.json';
import SYNONYMS_BATCH_101 from './dictionary/synonyms-batch-101.json';
import SYNONYMS_BATCH_102 from './dictionary/synonyms-batch-102.json';
import SYNONYMS_BATCH_103 from './dictionary/synonyms-batch-103.json';
import SYNONYMS_BATCH_104 from './dictionary/synonyms-batch-104.json';
import SYNONYMS_BATCH_105 from './dictionary/synonyms-batch-105.json';
import SYNONYMS_BATCH_106 from './dictionary/synonyms-batch-106.json';
import SYNONYMS_BATCH_107 from './dictionary/synonyms-batch-107.json';
import SYNONYMS_BATCH_108 from './dictionary/synonyms-batch-108.json';
import SYNONYMS_BATCH_109 from './dictionary/synonyms-batch-109.json';
import SYNONYMS_BATCH_110 from './dictionary/synonyms-batch-110.json';
import SYNONYMS_BATCH_111 from './dictionary/synonyms-batch-111.json';
import SYNONYMS_BATCH_112 from './dictionary/synonyms-batch-112.json';
import SYNONYMS_BATCH_113 from './dictionary/synonyms-batch-113.json';
import SYNONYMS_BATCH_114 from './dictionary/synonyms-batch-114.json';
import SYNONYMS_BATCH_115 from './dictionary/synonyms-batch-115.json';
import SYNONYMS_BATCH_116 from './dictionary/synonyms-batch-116.json';
import SYNONYMS_BATCH_117 from './dictionary/synonyms-batch-117.json';
import SYNONYMS_BATCH_118 from './dictionary/synonyms-batch-118.json';
import SYNONYMS_BATCH_119 from './dictionary/synonyms-batch-119.json';
import SYNONYMS_BATCH_120 from './dictionary/synonyms-batch-120.json';
import SYNONYMS_BATCH_121 from './dictionary/synonyms-batch-121.json';
import SYNONYMS_BATCH_122 from './dictionary/synonyms-batch-122.json';
import SYNONYMS_BATCH_123 from './dictionary/synonyms-batch-123.json';
import SYNONYMS_BATCH_124 from './dictionary/synonyms-batch-124.json';
import SYNONYMS_BATCH_125 from './dictionary/synonyms-batch-125.json';
import SYNONYMS_BATCH_126 from './dictionary/synonyms-batch-126.json';
import SYNONYMS_BATCH_127 from './dictionary/synonyms-batch-127.json';
import SYNONYMS_BATCH_128 from './dictionary/synonyms-batch-128.json';
import SYNONYMS_BATCH_129 from './dictionary/synonyms-batch-129.json';
import SYNONYMS_BATCH_130 from './dictionary/synonyms-batch-130.json';
import SYNONYMS_BATCH_131 from './dictionary/synonyms-batch-131.json';
import SYNONYMS_BATCH_132 from './dictionary/synonyms-batch-132.json';
import SYNONYMS_BATCH_133 from './dictionary/synonyms-batch-133.json';
import SYNONYMS_BATCH_134 from './dictionary/synonyms-batch-134.json';
import SYNONYMS_BATCH_135 from './dictionary/synonyms-batch-135.json';
import SYNONYMS_BATCH_136 from './dictionary/synonyms-batch-136.json';
import SYNONYMS_BATCH_137 from './dictionary/synonyms-batch-137.json';
import SYNONYMS_BATCH_138 from './dictionary/synonyms-batch-138.json';
import SYNONYMS_BATCH_139 from './dictionary/synonyms-batch-139.json';
import SYNONYMS_BATCH_140 from './dictionary/synonyms-batch-140.json';
import SYNONYMS_BATCH_141 from './dictionary/synonyms-batch-141.json';
import SYNONYMS_BATCH_142 from './dictionary/synonyms-batch-142.json';
import SYNONYMS_BATCH_143 from './dictionary/synonyms-batch-143.json';
import SYNONYMS_BATCH_144 from './dictionary/synonyms-batch-144.json';
import SYNONYMS_BATCH_145 from './dictionary/synonyms-batch-145.json';
import SYNONYMS_BATCH_146 from './dictionary/synonyms-batch-146.json';
import SYNONYMS_BATCH_147 from './dictionary/synonyms-batch-147.json';
import SYNONYMS_BATCH_148 from './dictionary/synonyms-batch-148.json';
import SYNONYMS_BATCH_149 from './dictionary/synonyms-batch-149.json';
import SYNONYMS_BATCH_150 from './dictionary/synonyms-batch-150.json';
import SYNONYMS_BATCH_151 from './dictionary/synonyms-batch-151.json';
import SYNONYMS_BATCH_152 from './dictionary/synonyms-batch-152.json';
import SYNONYMS_BATCH_153 from './dictionary/synonyms-batch-153.json';
import SYNONYMS_BATCH_154 from './dictionary/synonyms-batch-154.json';
import SYNONYMS_BATCH_155 from './dictionary/synonyms-batch-155.json';
import SYNONYMS_BATCH_156 from './dictionary/synonyms-batch-156.json';
import SYNONYMS_BATCH_157 from './dictionary/synonyms-batch-157.json';
import SYNONYMS_BATCH_158 from './dictionary/synonyms-batch-158.json';
import SYNONYMS_BATCH_159 from './dictionary/synonyms-batch-159.json';
import SYNONYMS_BATCH_160 from './dictionary/synonyms-batch-160.json';

export interface SynonymRecord {
  w: string;
  synonyms: string[];
  antonyms: string[];
  /** Curated related words (batch 156) for words with no true
   *  synonym — shown as সম্পর্কিত শব্দ, never as synonyms. */
  related?: string[];
  /** Named standard reference the pair was checked against. */
  source: string;
  checkedAt: string;
  /** 'ai-generated' = AI synonyms, human verification pending.
   *  Absent = 2-source verified (batches 01-02). */
  status?: 'ai-generated' | 'verified';
}

const SYNONYM_MAP: ReadonlyMap<string, SynonymRecord> = new Map(
  (
    [
      ...SYNONYMS_BATCH_01,
      ...SYNONYMS_BATCH_02,
      ...SYNONYMS_BATCH_03,
      ...SYNONYMS_BATCH_04,
      ...SYNONYMS_BATCH_05,
      ...SYNONYMS_BATCH_06,
      ...SYNONYMS_BATCH_07,
      ...SYNONYMS_BATCH_08,
      ...SYNONYMS_BATCH_09,
      ...SYNONYMS_BATCH_10,
      ...SYNONYMS_BATCH_11,
      ...SYNONYMS_BATCH_12,
      ...SYNONYMS_BATCH_13,
      ...SYNONYMS_BATCH_14,
      ...SYNONYMS_BATCH_15,
      ...SYNONYMS_BATCH_16,
      ...SYNONYMS_BATCH_17,
      ...SYNONYMS_BATCH_18,
      ...SYNONYMS_BATCH_19,
      ...SYNONYMS_BATCH_20,
      ...SYNONYMS_BATCH_21,
      ...SYNONYMS_BATCH_22,
      ...SYNONYMS_BATCH_23,
      ...SYNONYMS_BATCH_24,
      ...SYNONYMS_BATCH_25,
      ...SYNONYMS_BATCH_26,
      ...SYNONYMS_BATCH_27,
      ...SYNONYMS_BATCH_28,
      ...SYNONYMS_BATCH_29,
      ...SYNONYMS_BATCH_30,
      ...SYNONYMS_BATCH_31,
      ...SYNONYMS_BATCH_32,
      ...SYNONYMS_BATCH_33,
      ...SYNONYMS_BATCH_34,
      ...SYNONYMS_BATCH_35,
      ...SYNONYMS_BATCH_36,
      ...SYNONYMS_BATCH_37,
      ...SYNONYMS_BATCH_38,
      ...SYNONYMS_BATCH_39,
      ...SYNONYMS_BATCH_40,
      ...SYNONYMS_BATCH_41,
      ...SYNONYMS_BATCH_42,
      ...SYNONYMS_BATCH_43,
      ...SYNONYMS_BATCH_44,
      ...SYNONYMS_BATCH_45,
      ...SYNONYMS_BATCH_46,
      ...SYNONYMS_BATCH_47,
      ...SYNONYMS_BATCH_48,
      ...SYNONYMS_BATCH_49,
      ...SYNONYMS_BATCH_50,
      ...SYNONYMS_BATCH_51,
      ...SYNONYMS_BATCH_52,
      ...SYNONYMS_BATCH_53,
      ...SYNONYMS_BATCH_54,
      ...SYNONYMS_BATCH_55,
      ...SYNONYMS_BATCH_56,
      ...SYNONYMS_BATCH_57,
      ...SYNONYMS_BATCH_58,
      ...SYNONYMS_BATCH_59,
      ...SYNONYMS_BATCH_60,
      ...SYNONYMS_BATCH_61,
      ...SYNONYMS_BATCH_62,
      ...SYNONYMS_BATCH_63,
      ...SYNONYMS_BATCH_64,
      ...SYNONYMS_BATCH_65,
      ...SYNONYMS_BATCH_66,
      ...SYNONYMS_BATCH_67,
      ...SYNONYMS_BATCH_68,
      ...SYNONYMS_BATCH_69,
      ...SYNONYMS_BATCH_70,
      ...SYNONYMS_BATCH_71,
      ...SYNONYMS_BATCH_72,
      ...SYNONYMS_BATCH_73,
      ...SYNONYMS_BATCH_74,
      ...SYNONYMS_BATCH_75,
      ...SYNONYMS_BATCH_76,
      ...SYNONYMS_BATCH_77,
      ...SYNONYMS_BATCH_78,
      ...SYNONYMS_BATCH_79,
      ...SYNONYMS_BATCH_80,
      ...SYNONYMS_BATCH_81,
      ...SYNONYMS_BATCH_82,
      ...SYNONYMS_BATCH_83,
      ...SYNONYMS_BATCH_84,
      ...SYNONYMS_BATCH_85,
      ...SYNONYMS_BATCH_86,
      ...SYNONYMS_BATCH_87,
      ...SYNONYMS_BATCH_88,
      ...SYNONYMS_BATCH_89,
      ...SYNONYMS_BATCH_90,
      ...SYNONYMS_BATCH_91,
      ...SYNONYMS_BATCH_92,
      ...SYNONYMS_BATCH_93,
      ...SYNONYMS_BATCH_94,
      ...SYNONYMS_BATCH_95,
      ...SYNONYMS_BATCH_96,
      ...SYNONYMS_BATCH_97,
      ...SYNONYMS_BATCH_98,
      ...SYNONYMS_BATCH_99,
      ...SYNONYMS_BATCH_100,
      ...SYNONYMS_BATCH_101,
      ...SYNONYMS_BATCH_102,
      ...SYNONYMS_BATCH_103,
      ...SYNONYMS_BATCH_104,
      ...SYNONYMS_BATCH_105,
      ...SYNONYMS_BATCH_106,
      ...SYNONYMS_BATCH_107,
      ...SYNONYMS_BATCH_108,
      ...SYNONYMS_BATCH_109,
      ...SYNONYMS_BATCH_110,
      ...SYNONYMS_BATCH_111,
      ...SYNONYMS_BATCH_112,
      ...SYNONYMS_BATCH_113,
      ...SYNONYMS_BATCH_114,
      ...SYNONYMS_BATCH_115,
      ...SYNONYMS_BATCH_116,
      ...SYNONYMS_BATCH_117,
      ...SYNONYMS_BATCH_118,
      ...SYNONYMS_BATCH_119,
      ...SYNONYMS_BATCH_120,
      ...SYNONYMS_BATCH_121,
      ...SYNONYMS_BATCH_122,
      ...SYNONYMS_BATCH_123,
      ...SYNONYMS_BATCH_124,
      ...SYNONYMS_BATCH_125,
      ...SYNONYMS_BATCH_126,
      ...SYNONYMS_BATCH_127,
      ...SYNONYMS_BATCH_128,
      ...SYNONYMS_BATCH_129,
      ...SYNONYMS_BATCH_130,
      ...SYNONYMS_BATCH_131,
      ...SYNONYMS_BATCH_132,
      ...SYNONYMS_BATCH_133,
      ...SYNONYMS_BATCH_134,
      ...SYNONYMS_BATCH_135,
      ...SYNONYMS_BATCH_136,
      ...SYNONYMS_BATCH_137,
      ...SYNONYMS_BATCH_138,
      ...SYNONYMS_BATCH_139,
      ...SYNONYMS_BATCH_140,
      ...SYNONYMS_BATCH_141,
      ...SYNONYMS_BATCH_142,
      ...SYNONYMS_BATCH_143,
      ...SYNONYMS_BATCH_144,
      ...SYNONYMS_BATCH_145,
      ...SYNONYMS_BATCH_146,
      ...SYNONYMS_BATCH_147,
      ...SYNONYMS_BATCH_148,
      ...SYNONYMS_BATCH_149,
      ...SYNONYMS_BATCH_150,
      ...SYNONYMS_BATCH_151,
      ...SYNONYMS_BATCH_152,
      ...SYNONYMS_BATCH_153,
      ...SYNONYMS_BATCH_154,
      ...SYNONYMS_BATCH_155,
      ...SYNONYMS_BATCH_156,
      ...SYNONYMS_BATCH_157,
      ...SYNONYMS_BATCH_158,
      ...SYNONYMS_BATCH_159,
      ...SYNONYMS_BATCH_160,
    ] as unknown as SynonymRecord[]
  ).map((r) => [r.w.toLowerCase(), r]),
);

/** Verified synonym/antonym record for a word, if one exists. */
export function synonymRecordFor(word: string): SynonymRecord | undefined {
  return SYNONYM_MAP.get(word.trim().toLowerCase());
}

/** How many words have a 2-source verified synonym/antonym record
 *  (batches 01-02 only; AI-generated batch 03+ excluded). */
export const VERIFIED_SYNONYM_COUNT =
  SYNONYMS_BATCH_01.length +
  SYNONYMS_BATCH_02.length +
  SYNONYMS_BATCH_155.filter((r) => r.status === 'verified').length;
/** Total synonym records incl. AI-generated. */
export const SYNONYM_RECORD_COUNT = SYNONYM_MAP.size;
