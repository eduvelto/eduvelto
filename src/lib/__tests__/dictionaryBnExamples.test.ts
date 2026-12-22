// Eduvelto — Bangla example translations tests (Dictionary Gaps Step 3,
// 1 Dec 2026; batch-02 added 7 Dec 2026; batch-03 added 7 Dec 2026,
// ranking push; batch-04 added 7 Dec 2026, ranking push batch 2;
// batch-05 added 7 Dec 2026, ranking push batch 3; batch-06 added
// 7 Dec 2026, ranking push batch 4; batch-07 added 7 Dec 2026,
// ranking push batch 5; batch-08 added 7 Dec 2026,
// ranking push batch 6; batch-09 added 7 Dec 2026,
// ranking push batch 7; batch-10 added 7 Dec 2026,
// ranking push batch 8; batch-11 added 7 Dec 2026,
// ranking push batch 9; batch-12 added 7 Dec 2026,
// ranking push batch 10; batch-13 added 7 Dec 2026,
// ranking push batch 11; batch-14 added 7 Dec 2026,
// ranking push batch 12; batch-15 added 7 Dec 2026,
// ranking push batch 13; batch-16 added 7 Dec 2026,
// ranking push batch 14; batch-17 added 7 Dec 2026,
// ranking push batch 15; batch-18 added 7 Dec 2026,
// ranking push batch 16; batch-19 added 7 Dec 2026,
// ranking push batch 17; batch-20 added 7 Dec 2026,
// ranking push batch 18; batch-23 added 7 Dec 2026,
// ranking push batch 21; batch-24 added 7 Dec 2026,
// ranking push batch 22; batch-25 added 7 Dec 2026,
// ranking push batch 23; batch-26 added 7 Dec 2026,
// ranking push batch 24; batch-27 added 7 Dec 2026,
// ranking push batch 25; batch-28 added 7 Dec 2026,
// ranking push batch 26; batch-29 added 7 Dec 2026,
// ranking push batch 27; batch-30 added 7 Dec 2026,
// ranking push batch 28; batch-31 added 8 Dec 2026,
// ranking push batch 29; batch-32 added 8 Dec 2026,
// ranking push batch 30).
//
// Pins the bn-examples overlay: exactly the 850 covered words (batch-01's
// 100 verified words + batch-02's first 25 words-batch-02 words +
// batch-03's 25 most frequent words-batch-01 words + batch-04's next 25
// most frequent words-batch-01 words + batch-05's next 25 most frequent
// words-batch-01 words + batch-06's next 25 most frequent
// words-batch-01 words + batch-07's next 25 most frequent
// words-batch-01 words + batch-08's next 25 most frequent
// words-batch-01 words + batch-09's next 25 most frequent
// words-batch-01 words + batch-10's next 25 most frequent
// words-batch-01 words + batch-11's next 25 most frequent
// words-batch-01 words + batch-12's next 25 most frequent
// words-batch-01 words + batch-13's next 25 most frequent
// words-batch-01 words + batch-14's next 25 most frequent
// words-batch-01 words + batch-15's next 25 most frequent
// words-batch-01 words + batch-16's next 25 most frequent
// words-batch-01 words + batch-17's next 25 most frequent
// words-batch-01 words + batch-18's next 25 most frequent
// words-batch-01 words + batch-19's next 25 most frequent
// words-batch-01 words + batch-20's next 25 most frequent
// words-batch-01 words + batch-21's next 25 most frequent
// words-batch-01 words + batch-22's next 25 most frequent
// words-batch-01 words + batch-23's next 25 most frequent
// words-batch-01 words + batch-24's next 25 most frequent
// words-batch-01 words + batch-25's next 25 most frequent
// words-batch-01 words + batch-26's next 25 most frequent
// words-batch-01 words + batch-27's next 25 most frequent
// words-batch-01 words + batch-28's next 25 most frequent
// words-batch-01 words + batch-29's next 25 most frequent
// words-batch-01 words + batch-30's next 25 most frequent
// words-batch-01 words + batch-31's next 25 most frequent
// words-batch-01 words + batch-32's next 25 most frequent
// words-batch-01 words + batch-33's next 25 most frequent
// words-batch-01 words + batch-34's next 25 most frequent
// words-batch-01 words + batch-35's next 25 most frequent
// words-batch-01 words), one
// record each, whose English example matches the seed exactly, with a
// non-empty Bangla translation carrying the honest 'ai-translated' status.
// The remaining 287 verified words have NO Bangla-example record yet —
// that is a known gap, not a silent omission: the page must show no
// translation, never an invented one.

import { describe, expect, it } from 'vitest';
import BN_EXAMPLES_BATCH_01 from '../dictionary/bn-examples-batch-01.json';
import BN_EXAMPLES_BATCH_02 from '../dictionary/bn-examples-batch-02.json';
import BN_EXAMPLES_BATCH_03 from '../dictionary/bn-examples-batch-03.json';
import BN_EXAMPLES_BATCH_04 from '../dictionary/bn-examples-batch-04.json';
import BN_EXAMPLES_BATCH_05 from '../dictionary/bn-examples-batch-05.json';
import BN_EXAMPLES_BATCH_06 from '../dictionary/bn-examples-batch-06.json';
import BN_EXAMPLES_BATCH_07 from '../dictionary/bn-examples-batch-07.json';
import BN_EXAMPLES_BATCH_08 from '../dictionary/bn-examples-batch-08.json';
import BN_EXAMPLES_BATCH_09 from '../dictionary/bn-examples-batch-09.json';
import BN_EXAMPLES_BATCH_10 from '../dictionary/bn-examples-batch-10.json';
import BN_EXAMPLES_BATCH_11 from '../dictionary/bn-examples-batch-11.json';
import BN_EXAMPLES_BATCH_12 from '../dictionary/bn-examples-batch-12.json';
import BN_EXAMPLES_BATCH_13 from '../dictionary/bn-examples-batch-13.json';
import BN_EXAMPLES_BATCH_14 from '../dictionary/bn-examples-batch-14.json';
import BN_EXAMPLES_BATCH_15 from '../dictionary/bn-examples-batch-15.json';
import BN_EXAMPLES_BATCH_16 from '../dictionary/bn-examples-batch-16.json';
import BN_EXAMPLES_BATCH_17 from '../dictionary/bn-examples-batch-17.json';
import BN_EXAMPLES_BATCH_18 from '../dictionary/bn-examples-batch-18.json';
import BN_EXAMPLES_BATCH_19 from '../dictionary/bn-examples-batch-19.json';
import BN_EXAMPLES_BATCH_20 from '../dictionary/bn-examples-batch-20.json';
import BN_EXAMPLES_BATCH_21 from '../dictionary/bn-examples-batch-21.json';
import BN_EXAMPLES_BATCH_22 from '../dictionary/bn-examples-batch-22.json';
import BN_EXAMPLES_BATCH_23 from '../dictionary/bn-examples-batch-23.json';
import BN_EXAMPLES_BATCH_24 from '../dictionary/bn-examples-batch-24.json';
import BN_EXAMPLES_BATCH_25 from '../dictionary/bn-examples-batch-25.json';
import BN_EXAMPLES_BATCH_26 from '../dictionary/bn-examples-batch-26.json';
import BN_EXAMPLES_BATCH_27 from '../dictionary/bn-examples-batch-27.json';
import BN_EXAMPLES_BATCH_28 from '../dictionary/bn-examples-batch-28.json';
import BN_EXAMPLES_BATCH_29 from '../dictionary/bn-examples-batch-29.json';
import BN_EXAMPLES_BATCH_30 from '../dictionary/bn-examples-batch-30.json';
import BN_EXAMPLES_BATCH_31 from '../dictionary/bn-examples-batch-31.json';
import BN_EXAMPLES_BATCH_32 from '../dictionary/bn-examples-batch-32.json';
import BN_EXAMPLES_BATCH_33 from '../dictionary/bn-examples-batch-33.json';
import BN_EXAMPLES_BATCH_34 from '../dictionary/bn-examples-batch-34.json';
import BN_EXAMPLES_BATCH_35 from '../dictionary/bn-examples-batch-35.json';
import BN_EXAMPLES_BATCH_36 from '../dictionary/bn-examples-batch-36.json';
import BN_EXAMPLES_BATCH_37 from '../dictionary/bn-examples-batch-37.json';
import BN_EXAMPLES_BATCH_38 from '../dictionary/bn-examples-batch-38.json';
import BN_EXAMPLES_BATCH_39 from '../dictionary/bn-examples-batch-39.json';
import BN_EXAMPLES_BATCH_40 from '../dictionary/bn-examples-batch-40.json';
import BN_EXAMPLES_BATCH_41 from '../dictionary/bn-examples-batch-41.json';
import BN_EXAMPLES_BATCH_42 from '../dictionary/bn-examples-batch-42.json';
import BN_EXAMPLES_BATCH_43 from '../dictionary/bn-examples-batch-43.json';
import BN_EXAMPLES_BATCH_44 from '../dictionary/bn-examples-batch-44.json';
import BN_EXAMPLES_BATCH_45 from '../dictionary/bn-examples-batch-45.json';
import BN_EXAMPLES_BATCH_46 from '../dictionary/bn-examples-batch-46.json';
import BN_EXAMPLES_BATCH_47 from '../dictionary/bn-examples-batch-47.json';
import BN_EXAMPLES_BATCH_48 from '../dictionary/bn-examples-batch-48.json';
import BN_EXAMPLES_BATCH_49 from '../dictionary/bn-examples-batch-49.json';
import BN_EXAMPLES_BATCH_50 from '../dictionary/bn-examples-batch-50.json';
import BN_EXAMPLES_BATCH_51 from '../dictionary/bn-examples-batch-51.json';
import BN_EXAMPLES_BATCH_52 from '../dictionary/bn-examples-batch-52.json';
import BN_EXAMPLES_BATCH_53 from '../dictionary/bn-examples-batch-53.json';
import BN_EXAMPLES_BATCH_54 from '../dictionary/bn-examples-batch-54.json';
import BN_EXAMPLES_BATCH_55 from '../dictionary/bn-examples-batch-55.json';
import BN_EXAMPLES_BATCH_56 from '../dictionary/bn-examples-batch-56.json';
import BN_EXAMPLES_BATCH_57 from '../dictionary/bn-examples-batch-57.json';
import BN_EXAMPLES_BATCH_58 from '../dictionary/bn-examples-batch-58.json';
import BN_EXAMPLES_BATCH_59 from '../dictionary/bn-examples-batch-59.json';
import BN_EXAMPLES_BATCH_60 from '../dictionary/bn-examples-batch-60.json';
import BN_EXAMPLES_BATCH_61 from '../dictionary/bn-examples-batch-61.json';
import BN_EXAMPLES_BATCH_62 from '../dictionary/bn-examples-batch-62.json';
import BN_EXAMPLES_BATCH_63 from '../dictionary/bn-examples-batch-63.json';
import BN_EXAMPLES_BATCH_64 from '../dictionary/bn-examples-batch-64.json';
import BN_EXAMPLES_BATCH_65 from '../dictionary/bn-examples-batch-65.json';
import BN_EXAMPLES_BATCH_66 from '../dictionary/bn-examples-batch-66.json';
import BN_EXAMPLES_BATCH_67 from '../dictionary/bn-examples-batch-67.json';
import BN_EXAMPLES_BATCH_68 from '../dictionary/bn-examples-batch-68.json';
import BN_EXAMPLES_BATCH_69 from '../dictionary/bn-examples-batch-69.json';
import BN_EXAMPLES_BATCH_70 from '../dictionary/bn-examples-batch-70.json';
import BN_EXAMPLES_BATCH_71 from '../dictionary/bn-examples-batch-71.json';
import BN_EXAMPLES_BATCH_72 from '../dictionary/bn-examples-batch-72.json';
import BN_EXAMPLES_BATCH_73 from '../dictionary/bn-examples-batch-73.json';
import BN_EXAMPLES_BATCH_74 from '../dictionary/bn-examples-batch-74.json';
import BN_EXAMPLES_BATCH_75 from '../dictionary/bn-examples-batch-75.json';
import BN_EXAMPLES_BATCH_76 from '../dictionary/bn-examples-batch-76.json';
import BN_EXAMPLES_BATCH_77 from '../dictionary/bn-examples-batch-77.json';
import BN_EXAMPLES_BATCH_78 from '../dictionary/bn-examples-batch-78.json';
import BN_EXAMPLES_BATCH_79 from '../dictionary/bn-examples-batch-79.json';
import BN_EXAMPLES_BATCH_80 from '../dictionary/bn-examples-batch-80.json';
import BN_EXAMPLES_BATCH_81 from '../dictionary/bn-examples-batch-81.json';
import BN_EXAMPLES_BATCH_82 from '../dictionary/bn-examples-batch-82.json';
import BN_EXAMPLES_BATCH_83 from '../dictionary/bn-examples-batch-83.json';
import BN_EXAMPLES_BATCH_84 from '../dictionary/bn-examples-batch-84.json';
import BN_EXAMPLES_BATCH_85 from '../dictionary/bn-examples-batch-85.json';
import BN_EXAMPLES_BATCH_86 from '../dictionary/bn-examples-batch-86.json';
import BN_EXAMPLES_BATCH_87 from '../dictionary/bn-examples-batch-87.json';
import BN_EXAMPLES_BATCH_88 from '../dictionary/bn-examples-batch-88.json';
import BN_EXAMPLES_BATCH_89 from '../dictionary/bn-examples-batch-89.json';
import BN_EXAMPLES_BATCH_90 from '../dictionary/bn-examples-batch-90.json';
import BN_EXAMPLES_BATCH_91 from '../dictionary/bn-examples-batch-91.json';
import BN_EXAMPLES_BATCH_92 from '../dictionary/bn-examples-batch-92.json';
import BN_EXAMPLES_BATCH_93 from '../dictionary/bn-examples-batch-93.json';
import BN_EXAMPLES_BATCH_94 from '../dictionary/bn-examples-batch-94.json';
import BN_EXAMPLES_BATCH_95 from '../dictionary/bn-examples-batch-95.json';
import BN_EXAMPLES_BATCH_96 from '../dictionary/bn-examples-batch-96.json';
import BN_EXAMPLES_BATCH_97 from '../dictionary/bn-examples-batch-97.json';
import BN_EXAMPLES_BATCH_98 from '../dictionary/bn-examples-batch-98.json';
import BN_EXAMPLES_BATCH_99 from '../dictionary/bn-examples-batch-99.json';
import BN_EXAMPLES_BATCH_100 from '../dictionary/bn-examples-batch-100.json';
import BN_EXAMPLES_BATCH_101 from '../dictionary/bn-examples-batch-101.json';
import BN_EXAMPLES_BATCH_102 from '../dictionary/bn-examples-batch-102.json';
import BN_EXAMPLES_BATCH_103 from '../dictionary/bn-examples-batch-103.json';
import BN_EXAMPLES_BATCH_104 from '../dictionary/bn-examples-batch-104.json';
import BN_EXAMPLES_BATCH_105 from '../dictionary/bn-examples-batch-105.json';
import BN_EXAMPLES_BATCH_106 from '../dictionary/bn-examples-batch-106.json';
import BN_EXAMPLES_BATCH_107 from '../dictionary/bn-examples-batch-107.json';
import BN_EXAMPLES_BATCH_108 from '../dictionary/bn-examples-batch-108.json';
import BN_EXAMPLES_BATCH_109 from '../dictionary/bn-examples-batch-109.json';
import BN_EXAMPLES_BATCH_110 from '../dictionary/bn-examples-batch-110.json';
import BN_EXAMPLES_BATCH_111 from '../dictionary/bn-examples-batch-111.json';
import BN_EXAMPLES_BATCH_112 from '../dictionary/bn-examples-batch-112.json';
import BN_EXAMPLES_BATCH_113 from '../dictionary/bn-examples-batch-113.json';
import BN_EXAMPLES_BATCH_114 from '../dictionary/bn-examples-batch-114.json';
import BN_EXAMPLES_BATCH_115 from '../dictionary/bn-examples-batch-115.json';
import BN_EXAMPLES_BATCH_116 from '../dictionary/bn-examples-batch-116.json';
import BN_EXAMPLES_BATCH_117 from '../dictionary/bn-examples-batch-117.json';
import BN_EXAMPLES_BATCH_118 from '../dictionary/bn-examples-batch-118.json';
import BN_EXAMPLES_BATCH_119 from '../dictionary/bn-examples-batch-119.json';
import BN_EXAMPLES_BATCH_120 from '../dictionary/bn-examples-batch-120.json';
import BN_EXAMPLES_BATCH_121 from '../dictionary/bn-examples-batch-121.json';
import BN_EXAMPLES_BATCH_122 from '../dictionary/bn-examples-batch-122.json';
import BN_EXAMPLES_BATCH_123 from '../dictionary/bn-examples-batch-123.json';
import BN_EXAMPLES_BATCH_124 from '../dictionary/bn-examples-batch-124.json';
import BN_EXAMPLES_BATCH_125 from '../dictionary/bn-examples-batch-125.json';
import BN_EXAMPLES_BATCH_126 from '../dictionary/bn-examples-batch-126.json';
import BN_EXAMPLES_BATCH_127 from '../dictionary/bn-examples-batch-127.json';
import BN_EXAMPLES_BATCH_128 from '../dictionary/bn-examples-batch-128.json';
import BN_EXAMPLES_BATCH_129 from '../dictionary/bn-examples-batch-129.json';
import BN_EXAMPLES_BATCH_130 from '../dictionary/bn-examples-batch-130.json';
import BN_EXAMPLES_BATCH_131 from '../dictionary/bn-examples-batch-131.json';
import BN_EXAMPLES_BATCH_132 from '../dictionary/bn-examples-batch-132.json';
import BN_EXAMPLES_BATCH_133 from '../dictionary/bn-examples-batch-133.json';
import BN_EXAMPLES_BATCH_134 from '../dictionary/bn-examples-batch-134.json';
import BN_EXAMPLES_BATCH_135 from '../dictionary/bn-examples-batch-135.json';
import BN_EXAMPLES_BATCH_136 from '../dictionary/bn-examples-batch-136.json';
import BN_EXAMPLES_BATCH_137 from '../dictionary/bn-examples-batch-137.json';
import BN_EXAMPLES_BATCH_138 from '../dictionary/bn-examples-batch-138.json';
import BN_EXAMPLES_BATCH_139 from '../dictionary/bn-examples-batch-139.json';
import BN_EXAMPLES_BATCH_140 from '../dictionary/bn-examples-batch-140.json';
import BN_EXAMPLES_BATCH_141 from '../dictionary/bn-examples-batch-141.json';
import BN_EXAMPLES_BATCH_142 from '../dictionary/bn-examples-batch-142.json';
import BN_EXAMPLES_BATCH_143 from '../dictionary/bn-examples-batch-143.json';
import BN_EXAMPLES_BATCH_144 from '../dictionary/bn-examples-batch-144.json';
import BN_EXAMPLES_BATCH_145 from '../dictionary/bn-examples-batch-145.json';
import BN_EXAMPLES_BATCH_146 from '../dictionary/bn-examples-batch-146.json';
import BN_EXAMPLES_BATCH_147 from '../dictionary/bn-examples-batch-147.json';
import BN_EXAMPLES_BATCH_148 from '../dictionary/bn-examples-batch-148.json';
import BN_EXAMPLES_BATCH_149 from '../dictionary/bn-examples-batch-149.json';
import BN_EXAMPLES_BATCH_150 from '../dictionary/bn-examples-batch-150.json';
import BN_EXAMPLES_BATCH_151 from '../dictionary/bn-examples-batch-151.json';
import BN_EXAMPLES_BATCH_152 from '../dictionary/bn-examples-batch-152.json';
import BN_EXAMPLES_BATCH_153 from '../dictionary/bn-examples-batch-153.json';
import BN_EXAMPLES_BATCH_154 from '../dictionary/bn-examples-batch-154.json';
import BN_EXAMPLES_BATCH_155 from '../dictionary/bn-examples-batch-155.json';
import BN_EXAMPLES_BATCH_156 from '../dictionary/bn-examples-batch-156.json';
import BN_EXAMPLES_BATCH_157 from '../dictionary/bn-examples-batch-157.json';
import BN_EXAMPLES_BATCH_158 from '../dictionary/bn-examples-batch-158.json';
import BN_EXAMPLES_BATCH_159 from '../dictionary/bn-examples-batch-159.json';
import BN_EXAMPLES_BATCH_160 from '../dictionary/bn-examples-batch-160.json';
import BN_EXAMPLES_BATCH_161 from '../dictionary/bn-examples-batch-161.json';
import BN_EXAMPLES_BATCH_162 from '../dictionary/bn-examples-batch-162.json';
import BN_EXAMPLES_BATCH_163 from '../dictionary/bn-examples-batch-163.json';
import BN_EXAMPLES_BATCH_164 from '../dictionary/bn-examples-batch-164.json';
import BN_EXAMPLES_BATCH_165 from '../dictionary/bn-examples-batch-165.json';
import BN_EXAMPLES_BATCH_166 from '../dictionary/bn-examples-batch-166.json';
import BN_EXAMPLES_BATCH_167 from '../dictionary/bn-examples-batch-167.json';
import BN_EXAMPLES_BATCH_168 from '../dictionary/bn-examples-batch-168.json';
import BN_EXAMPLES_BATCH_169 from '../dictionary/bn-examples-batch-169.json';
import BN_EXAMPLES_BATCH_170 from '../dictionary/bn-examples-batch-170.json';
import BN_EXAMPLES_BATCH_171 from '../dictionary/bn-examples-batch-171.json';
import BN_EXAMPLES_BATCH_172 from '../dictionary/bn-examples-batch-172.json';
import BN_EXAMPLES_BATCH_173 from '../dictionary/bn-examples-batch-173.json';
import BN_EXAMPLES_BATCH_174 from '../dictionary/bn-examples-batch-174.json';
import BN_EXAMPLES_BATCH_175 from '../dictionary/bn-examples-batch-175.json';
import BN_EXAMPLES_BATCH_176 from '../dictionary/bn-examples-batch-176.json';
import BN_EXAMPLES_BATCH_177 from '../dictionary/bn-examples-batch-177.json';
import BN_EXAMPLES_BATCH_178 from '../dictionary/bn-examples-batch-178.json';
import BN_EXAMPLES_BATCH_179 from '../dictionary/bn-examples-batch-179.json';
import BN_EXAMPLES_BATCH_180 from '../dictionary/bn-examples-batch-180.json';
import BN_EXAMPLES_BATCH_181 from '../dictionary/bn-examples-batch-181.json';
import BN_EXAMPLES_BATCH_182 from '../dictionary/bn-examples-batch-182.json';
import BN_EXAMPLES_BATCH_183 from '../dictionary/bn-examples-batch-183.json';
import BN_EXAMPLES_BATCH_184 from '../dictionary/bn-examples-batch-184.json';
import BN_EXAMPLES_BATCH_185 from '../dictionary/bn-examples-batch-185.json';
import BN_EXAMPLES_BATCH_186 from '../dictionary/bn-examples-batch-186.json';
import BN_EXAMPLES_BATCH_187 from '../dictionary/bn-examples-batch-187.json';
import BN_EXAMPLES_BATCH_188 from '../dictionary/bn-examples-batch-188.json';
import BN_EXAMPLES_BATCH_189 from '../dictionary/bn-examples-batch-189.json';
import BN_EXAMPLES_BATCH_190 from '../dictionary/bn-examples-batch-190.json';
import BN_EXAMPLES_BATCH_191 from '../dictionary/bn-examples-batch-191.json';
import BN_EXAMPLES_BATCH_192 from '../dictionary/bn-examples-batch-192.json';
import BN_EXAMPLES_BATCH_193 from '../dictionary/bn-examples-batch-193.json';
import BN_EXAMPLES_BATCH_194 from '../dictionary/bn-examples-batch-194.json';
import BN_EXAMPLES_BATCH_195 from '../dictionary/bn-examples-batch-195.json';
import BN_EXAMPLES_BATCH_196 from '../dictionary/bn-examples-batch-196.json';
import BN_EXAMPLES_BATCH_197 from '../dictionary/bn-examples-batch-197.json';
import BN_EXAMPLES_BATCH_198 from '../dictionary/bn-examples-batch-198.json';
import BN_EXAMPLES_BATCH_199 from '../dictionary/bn-examples-batch-199.json';
import BN_EXAMPLES_BATCH_200 from '../dictionary/bn-examples-batch-200.json';
import BN_EXAMPLES_BATCH_201 from '../dictionary/bn-examples-batch-201.json';
import BN_EXAMPLES_BATCH_202 from '../dictionary/bn-examples-batch-202.json';
import BN_EXAMPLES_BATCH_203 from '../dictionary/bn-examples-batch-203.json';
import BN_EXAMPLES_BATCH_204 from '../dictionary/bn-examples-batch-204.json';
import BN_EXAMPLES_BATCH_205 from '../dictionary/bn-examples-batch-205.json';
import BN_EXAMPLES_BATCH_206 from '../dictionary/bn-examples-batch-206.json';
import BN_EXAMPLES_BATCH_207 from '../dictionary/bn-examples-batch-207.json';
import BN_EXAMPLES_BATCH_208 from '../dictionary/bn-examples-batch-208.json';
import BN_EXAMPLES_BATCH_209 from '../dictionary/bn-examples-batch-209.json';
import BN_EXAMPLES_BATCH_210 from '../dictionary/bn-examples-batch-210.json';
import BN_EXAMPLES_BATCH_211 from '../dictionary/bn-examples-batch-211.json';
import BN_EXAMPLES_BATCH_212 from '../dictionary/bn-examples-batch-212.json';
import BN_EXAMPLES_BATCH_213 from '../dictionary/bn-examples-batch-213.json';
import BN_EXAMPLES_BATCH_214 from '../dictionary/bn-examples-batch-214.json';
import BN_EXAMPLES_BATCH_215 from '../dictionary/bn-examples-batch-215.json';
import BN_EXAMPLES_BATCH_216 from '../dictionary/bn-examples-batch-216.json';
import BN_EXAMPLES_BATCH_217 from '../dictionary/bn-examples-batch-217.json';
import BN_EXAMPLES_BATCH_218 from '../dictionary/bn-examples-batch-218.json';
import BN_EXAMPLES_BATCH_219 from '../dictionary/bn-examples-batch-219.json';
import BN_EXAMPLES_BATCH_220 from '../dictionary/bn-examples-batch-220.json';
import BN_EXAMPLES_BATCH_221 from '../dictionary/bn-examples-batch-221.json';
import BN_EXAMPLES_BATCH_222 from '../dictionary/bn-examples-batch-222.json';
import BN_EXAMPLES_BATCH_223 from '../dictionary/bn-examples-batch-223.json';
import BN_EXAMPLES_BATCH_224 from '../dictionary/bn-examples-batch-224.json';
import BN_EXAMPLES_BATCH_225 from '../dictionary/bn-examples-batch-225.json';
import BN_EXAMPLES_BATCH_226 from '../dictionary/bn-examples-batch-226.json';
import BN_EXAMPLES_BATCH_227 from '../dictionary/bn-examples-batch-227.json';
import BN_EXAMPLES_BATCH_228 from '../dictionary/bn-examples-batch-228.json';
import BN_EXAMPLES_BATCH_229 from '../dictionary/bn-examples-batch-229.json';
import BN_EXAMPLES_BATCH_230 from '../dictionary/bn-examples-batch-230.json';
import BN_EXAMPLES_BATCH_231 from '../dictionary/bn-examples-batch-231.json';
import BN_EXAMPLES_BATCH_232 from '../dictionary/bn-examples-batch-232.json';
import BN_EXAMPLES_BATCH_233 from '../dictionary/bn-examples-batch-233.json';
import BN_EXAMPLES_BATCH_234 from '../dictionary/bn-examples-batch-234.json';
import BN_EXAMPLES_BATCH_235 from '../dictionary/bn-examples-batch-235.json';
import BN_EXAMPLES_BATCH_236 from '../dictionary/bn-examples-batch-236.json';
import BN_EXAMPLES_BATCH_237 from '../dictionary/bn-examples-batch-237.json';
import BN_EXAMPLES_BATCH_238 from '../dictionary/bn-examples-batch-238.json';
import BN_EXAMPLES_BATCH_239 from '../dictionary/bn-examples-batch-239.json';
import BN_EXAMPLES_BATCH_240 from '../dictionary/bn-examples-batch-240.json';
import BN_EXAMPLES_BATCH_241 from '../dictionary/bn-examples-batch-241.json';
import BN_EXAMPLES_BATCH_242 from '../dictionary/bn-examples-batch-242.json';
import BN_EXAMPLES_BATCH_243 from '../dictionary/bn-examples-batch-243.json';
import BN_EXAMPLES_BATCH_244 from '../dictionary/bn-examples-batch-244.json';
import BN_EXAMPLES_BATCH_245 from '../dictionary/bn-examples-batch-245.json';
import BN_EXAMPLES_BATCH_246 from '../dictionary/bn-examples-batch-246.json';
import BN_EXAMPLES_BATCH_247 from '../dictionary/bn-examples-batch-247.json';
import BN_EXAMPLES_BATCH_248 from '../dictionary/bn-examples-batch-248.json';
import BN_EXAMPLES_BATCH_249 from '../dictionary/bn-examples-batch-249.json';
import BN_EXAMPLES_BATCH_250 from '../dictionary/bn-examples-batch-250.json';
import BN_EXAMPLES_BATCH_251 from '../dictionary/bn-examples-batch-251.json';
import BN_EXAMPLES_BATCH_252 from '../dictionary/bn-examples-batch-252.json';
import BN_EXAMPLES_BATCH_253 from '../dictionary/bn-examples-batch-253.json';
import BN_EXAMPLES_BATCH_254 from '../dictionary/bn-examples-batch-254.json';
import WORDS_BATCH_01 from '../dictionary/words-batch-01.json';
import WORDS_BATCH_02 from '../dictionary/words-batch-02.json';
import WORDS_BATCH_03 from '../dictionary/words-batch-03.json';
import WORDS_BATCH_04 from '../dictionary/words-batch-04.json';
import WORDS_BATCH_05 from '../dictionary/words-batch-05.json';
import WORDS_BATCH_06 from '../dictionary/words-batch-06.json';
import WORDS_BATCH_07 from '../dictionary/words-batch-07.json';
import VERIFICATION_BATCH_01 from '../dictionary/verification-batch-01.json';
import VERIFICATION_BATCH_02 from '../dictionary/verification-batch-02.json';
import {
  BN_EXAMPLE_RECORD_COUNT,
  bnExampleRecordFor,
  type BnExampleRecord,
} from '../dictionaryBnExamples';
import { VERIFIED_WORDS } from '../dictionaryWorld';

// Step 3 covers the verified words as of 30 Nov 2026 (batches 01–02:
// 16 + 84 = 100). Batch 03 (1 Dec 2026) added 304 more verified words
// with no Bangla-example record yet.
const STEP3_VERIFIED_WORDS = [
  ...(VERIFICATION_BATCH_01 as unknown as { w: string }[]).map((r) => r.w.toLowerCase()),
  ...(VERIFICATION_BATCH_02 as unknown as { w: string }[]).map((r) => r.w.toLowerCase()),
];

const RECORDS = [
  ...(BN_EXAMPLES_BATCH_01 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_02 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_03 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_04 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_05 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_06 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_07 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_08 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_09 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_10 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_11 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_12 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_13 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_14 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_15 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_16 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_17 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_18 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_19 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_20 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_21 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_22 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_23 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_24 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_25 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_26 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_27 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_28 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_29 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_30 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_31 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_32 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_33 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_34 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_35 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_36 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_37 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_38 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_39 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_40 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_41 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_42 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_43 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_44 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_45 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_46 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_47 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_48 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_49 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_50 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_51 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_52 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_53 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_54 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_55 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_56 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_57 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_58 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_59 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_60 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_61 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_62 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_63 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_64 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_65 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_66 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_67 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_68 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_69 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_70 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_71 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_72 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_73 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_74 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_75 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_76 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_77 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_78 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_79 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_80 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_81 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_82 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_83 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_84 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_85 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_86 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_87 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_88 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_89 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_90 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_91 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_92 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_93 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_94 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_95 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_96 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_97 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_98 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_99 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_100 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_101 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_102 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_103 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_104 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_105 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_106 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_107 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_108 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_109 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_110 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_111 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_112 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_113 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_114 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_115 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_116 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_117 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_118 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_119 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_120 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_121 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_122 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_123 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_124 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_125 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_126 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_127 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_128 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_129 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_130 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_131 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_132 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_133 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_134 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_135 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_136 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_137 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_138 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_139 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_140 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_141 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_142 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_143 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_144 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_145 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_146 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_147 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_148 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_149 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_150 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_151 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_152 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_153 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_154 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_155 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_156 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_157 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_158 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_159 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_160 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_161 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_162 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_163 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_164 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_165 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_166 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_167 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_168 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_169 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_170 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_171 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_172 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_173 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_174 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_175 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_176 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_177 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_178 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_179 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_180 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_181 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_182 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_183 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_184 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_185 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_186 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_187 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_188 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_189 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_190 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_191 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_192 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_193 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_194 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_195 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_196 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_197 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_198 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_199 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_200 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_201 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_202 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_203 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_204 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_205 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_206 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_207 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_208 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_209 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_210 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_211 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_212 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_213 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_214 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_215 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_216 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_217 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_218 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_219 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_220 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_221 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_222 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_223 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_224 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_225 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_226 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_227 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_228 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_229 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_230 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_231 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_232 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_233 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_234 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_235 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_236 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_237 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_238 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_239 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_240 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_241 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_242 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_243 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_244 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_245 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_246 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_247 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_248 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_249 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_250 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_251 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_252 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_253 as unknown as BnExampleRecord[]),
  ...(BN_EXAMPLES_BATCH_254 as unknown as BnExampleRecord[]),
];
const BATCH_01_RECORDS = BN_EXAMPLES_BATCH_01 as unknown as BnExampleRecord[];
const BATCH_02_RECORDS = BN_EXAMPLES_BATCH_02 as unknown as BnExampleRecord[];
const BATCH_03_RECORDS = BN_EXAMPLES_BATCH_03 as unknown as BnExampleRecord[];
const BATCH_04_RECORDS = BN_EXAMPLES_BATCH_04 as unknown as BnExampleRecord[];
const BATCH_05_RECORDS = BN_EXAMPLES_BATCH_05 as unknown as BnExampleRecord[];
const BATCH_06_RECORDS = BN_EXAMPLES_BATCH_06 as unknown as BnExampleRecord[];
const BATCH_07_RECORDS = BN_EXAMPLES_BATCH_07 as unknown as BnExampleRecord[];
const BATCH_08_RECORDS = BN_EXAMPLES_BATCH_08 as unknown as BnExampleRecord[];
const BATCH_09_RECORDS = BN_EXAMPLES_BATCH_09 as unknown as BnExampleRecord[];
const BATCH_10_RECORDS = BN_EXAMPLES_BATCH_10 as unknown as BnExampleRecord[];
const BATCH_11_RECORDS = BN_EXAMPLES_BATCH_11 as unknown as BnExampleRecord[];
const BATCH_12_RECORDS = BN_EXAMPLES_BATCH_12 as unknown as BnExampleRecord[];
const BATCH_13_RECORDS = BN_EXAMPLES_BATCH_13 as unknown as BnExampleRecord[];
const BATCH_14_RECORDS = BN_EXAMPLES_BATCH_14 as unknown as BnExampleRecord[];
const BATCH_15_RECORDS = BN_EXAMPLES_BATCH_15 as unknown as BnExampleRecord[];
const BATCH_16_RECORDS = BN_EXAMPLES_BATCH_16 as unknown as BnExampleRecord[];
const BATCH_17_RECORDS = BN_EXAMPLES_BATCH_17 as unknown as BnExampleRecord[];
const BATCH_18_RECORDS = BN_EXAMPLES_BATCH_18 as unknown as BnExampleRecord[];
const BATCH_19_RECORDS = BN_EXAMPLES_BATCH_19 as unknown as BnExampleRecord[];
const BATCH_20_RECORDS = BN_EXAMPLES_BATCH_20 as unknown as BnExampleRecord[];
const BATCH_21_RECORDS = BN_EXAMPLES_BATCH_21 as unknown as BnExampleRecord[];
const BATCH_22_RECORDS = BN_EXAMPLES_BATCH_22 as unknown as BnExampleRecord[];
const BATCH_23_RECORDS = BN_EXAMPLES_BATCH_23 as unknown as BnExampleRecord[];
const BATCH_24_RECORDS = BN_EXAMPLES_BATCH_24 as unknown as BnExampleRecord[];
const BATCH_25_RECORDS = BN_EXAMPLES_BATCH_25 as unknown as BnExampleRecord[];
const BATCH_26_RECORDS = BN_EXAMPLES_BATCH_26 as unknown as BnExampleRecord[];
const BATCH_27_RECORDS = BN_EXAMPLES_BATCH_27 as unknown as BnExampleRecord[];
const BATCH_28_RECORDS = BN_EXAMPLES_BATCH_28 as unknown as BnExampleRecord[];
const BATCH_29_RECORDS = BN_EXAMPLES_BATCH_29 as unknown as BnExampleRecord[];
const BATCH_30_RECORDS = BN_EXAMPLES_BATCH_30 as unknown as BnExampleRecord[];
const BATCH_31_RECORDS = BN_EXAMPLES_BATCH_31 as unknown as BnExampleRecord[];
const BATCH_32_RECORDS = BN_EXAMPLES_BATCH_32 as unknown as BnExampleRecord[];
const BATCH_33_RECORDS = BN_EXAMPLES_BATCH_33 as unknown as BnExampleRecord[];
const BATCH_34_RECORDS = BN_EXAMPLES_BATCH_34 as unknown as BnExampleRecord[];
const BATCH_35_RECORDS = BN_EXAMPLES_BATCH_35 as unknown as BnExampleRecord[];
const BATCH_36_RECORDS = BN_EXAMPLES_BATCH_36 as unknown as BnExampleRecord[];
const BATCH_37_RECORDS = BN_EXAMPLES_BATCH_37 as unknown as BnExampleRecord[];
const BATCH_38_RECORDS = BN_EXAMPLES_BATCH_38 as unknown as BnExampleRecord[];
const BATCH_39_RECORDS = BN_EXAMPLES_BATCH_39 as unknown as BnExampleRecord[];
const BATCH_40_RECORDS = BN_EXAMPLES_BATCH_40 as unknown as BnExampleRecord[];
const BATCH_41_RECORDS = BN_EXAMPLES_BATCH_41 as unknown as BnExampleRecord[];
const BATCH_42_RECORDS = BN_EXAMPLES_BATCH_42 as unknown as BnExampleRecord[];
const BATCH_43_RECORDS = BN_EXAMPLES_BATCH_43 as unknown as BnExampleRecord[];
const BATCH_44_RECORDS = BN_EXAMPLES_BATCH_44 as unknown as BnExampleRecord[];
const BATCH_45_RECORDS = BN_EXAMPLES_BATCH_45 as unknown as BnExampleRecord[];
const BATCH_46_RECORDS = BN_EXAMPLES_BATCH_46 as unknown as BnExampleRecord[];
const BATCH_47_RECORDS = BN_EXAMPLES_BATCH_47 as unknown as BnExampleRecord[];
const BATCH_48_RECORDS = BN_EXAMPLES_BATCH_48 as unknown as BnExampleRecord[];
const BATCH_49_RECORDS = BN_EXAMPLES_BATCH_49 as unknown as BnExampleRecord[];
const BATCH_50_RECORDS = BN_EXAMPLES_BATCH_50 as unknown as BnExampleRecord[];
const BATCH_51_RECORDS = BN_EXAMPLES_BATCH_51 as unknown as BnExampleRecord[];
const BATCH_52_RECORDS = BN_EXAMPLES_BATCH_52 as unknown as BnExampleRecord[];
const BATCH_53_RECORDS = BN_EXAMPLES_BATCH_53 as unknown as BnExampleRecord[];
const BATCH_54_RECORDS = BN_EXAMPLES_BATCH_54 as unknown as BnExampleRecord[];
const BATCH_55_RECORDS = BN_EXAMPLES_BATCH_55 as unknown as BnExampleRecord[];
const BATCH_56_RECORDS = BN_EXAMPLES_BATCH_56 as unknown as BnExampleRecord[];
const BATCH_57_RECORDS = BN_EXAMPLES_BATCH_57 as unknown as BnExampleRecord[];
const BATCH_58_RECORDS = BN_EXAMPLES_BATCH_58 as unknown as BnExampleRecord[];
const BATCH_59_RECORDS = BN_EXAMPLES_BATCH_59 as unknown as BnExampleRecord[];
const BATCH_60_RECORDS = BN_EXAMPLES_BATCH_60 as unknown as BnExampleRecord[];
const BATCH_61_RECORDS = BN_EXAMPLES_BATCH_61 as unknown as BnExampleRecord[];
const BATCH_62_RECORDS = BN_EXAMPLES_BATCH_62 as unknown as BnExampleRecord[];
const BATCH_63_RECORDS = BN_EXAMPLES_BATCH_63 as unknown as BnExampleRecord[];
const BATCH_64_RECORDS = BN_EXAMPLES_BATCH_64 as unknown as BnExampleRecord[];
const BATCH_65_RECORDS = BN_EXAMPLES_BATCH_65 as unknown as BnExampleRecord[];
const BATCH_66_RECORDS = BN_EXAMPLES_BATCH_66 as unknown as BnExampleRecord[];
const BATCH_67_RECORDS = BN_EXAMPLES_BATCH_67 as unknown as BnExampleRecord[];
const BATCH_68_RECORDS = BN_EXAMPLES_BATCH_68 as unknown as BnExampleRecord[];
const BATCH_69_RECORDS = BN_EXAMPLES_BATCH_69 as unknown as BnExampleRecord[];
const BATCH_70_RECORDS = BN_EXAMPLES_BATCH_70 as unknown as BnExampleRecord[];
const BATCH_71_RECORDS = BN_EXAMPLES_BATCH_71 as unknown as BnExampleRecord[];
const BATCH_72_RECORDS = BN_EXAMPLES_BATCH_72 as unknown as BnExampleRecord[];
const BATCH_73_RECORDS = BN_EXAMPLES_BATCH_73 as unknown as BnExampleRecord[];
const BATCH_74_RECORDS = BN_EXAMPLES_BATCH_74 as unknown as BnExampleRecord[];
const BATCH_75_RECORDS = BN_EXAMPLES_BATCH_75 as unknown as BnExampleRecord[];
const BATCH_76_RECORDS = BN_EXAMPLES_BATCH_76 as unknown as BnExampleRecord[];
const BATCH_77_RECORDS = BN_EXAMPLES_BATCH_77 as unknown as BnExampleRecord[];
const BATCH_78_RECORDS = BN_EXAMPLES_BATCH_78 as unknown as BnExampleRecord[];
const BATCH_79_RECORDS = BN_EXAMPLES_BATCH_79 as unknown as BnExampleRecord[];
const BATCH_80_RECORDS = BN_EXAMPLES_BATCH_80 as unknown as BnExampleRecord[];
const BATCH_81_RECORDS = BN_EXAMPLES_BATCH_81 as unknown as BnExampleRecord[];
const BATCH_82_RECORDS = BN_EXAMPLES_BATCH_82 as unknown as BnExampleRecord[];
const BATCH_83_RECORDS = BN_EXAMPLES_BATCH_83 as unknown as BnExampleRecord[];
const BATCH_84_RECORDS = BN_EXAMPLES_BATCH_84 as unknown as BnExampleRecord[];
const BATCH_85_RECORDS = BN_EXAMPLES_BATCH_85 as unknown as BnExampleRecord[];
const BATCH_86_RECORDS = BN_EXAMPLES_BATCH_86 as unknown as BnExampleRecord[];
const BATCH_87_RECORDS = BN_EXAMPLES_BATCH_87 as unknown as BnExampleRecord[];
const BATCH_88_RECORDS = BN_EXAMPLES_BATCH_88 as unknown as BnExampleRecord[];
const BATCH_89_RECORDS = BN_EXAMPLES_BATCH_89 as unknown as BnExampleRecord[];
const BATCH_90_RECORDS = BN_EXAMPLES_BATCH_90 as unknown as BnExampleRecord[];
const BATCH_91_RECORDS = BN_EXAMPLES_BATCH_91 as unknown as BnExampleRecord[];
const BATCH_92_RECORDS = BN_EXAMPLES_BATCH_92 as unknown as BnExampleRecord[];
const BATCH_93_RECORDS = BN_EXAMPLES_BATCH_93 as unknown as BnExampleRecord[];
const BATCH_94_RECORDS = BN_EXAMPLES_BATCH_94 as unknown as BnExampleRecord[];
const BATCH_95_RECORDS = BN_EXAMPLES_BATCH_95 as unknown as BnExampleRecord[];
const BATCH_96_RECORDS = BN_EXAMPLES_BATCH_96 as unknown as BnExampleRecord[];
const BATCH_97_RECORDS = BN_EXAMPLES_BATCH_97 as unknown as BnExampleRecord[];
const BATCH_98_RECORDS = BN_EXAMPLES_BATCH_98 as unknown as BnExampleRecord[];
const BATCH_99_RECORDS = BN_EXAMPLES_BATCH_99 as unknown as BnExampleRecord[];
const BATCH_100_RECORDS = BN_EXAMPLES_BATCH_100 as unknown as BnExampleRecord[];
const BATCH_101_RECORDS = BN_EXAMPLES_BATCH_101 as unknown as BnExampleRecord[];
const BATCH_102_RECORDS = BN_EXAMPLES_BATCH_102 as unknown as BnExampleRecord[];
const BATCH_103_RECORDS = BN_EXAMPLES_BATCH_103 as unknown as BnExampleRecord[];
const BATCH_104_RECORDS = BN_EXAMPLES_BATCH_104 as unknown as BnExampleRecord[];
const BATCH_105_RECORDS = BN_EXAMPLES_BATCH_105 as unknown as BnExampleRecord[];
const BATCH_106_RECORDS = BN_EXAMPLES_BATCH_106 as unknown as BnExampleRecord[];
const BATCH_107_RECORDS = BN_EXAMPLES_BATCH_107 as unknown as BnExampleRecord[];
const BATCH_108_RECORDS = BN_EXAMPLES_BATCH_108 as unknown as BnExampleRecord[];
const BATCH_109_RECORDS = BN_EXAMPLES_BATCH_109 as unknown as BnExampleRecord[];
const BATCH_110_RECORDS = BN_EXAMPLES_BATCH_110 as unknown as BnExampleRecord[];
const BATCH_111_RECORDS = BN_EXAMPLES_BATCH_111 as unknown as BnExampleRecord[];
const BATCH_112_RECORDS = BN_EXAMPLES_BATCH_112 as unknown as BnExampleRecord[];
const BATCH_113_RECORDS = BN_EXAMPLES_BATCH_113 as unknown as BnExampleRecord[];
const BATCH_114_RECORDS = BN_EXAMPLES_BATCH_114 as unknown as BnExampleRecord[];
const BATCH_115_RECORDS = BN_EXAMPLES_BATCH_115 as unknown as BnExampleRecord[];
const BATCH_116_RECORDS = BN_EXAMPLES_BATCH_116 as unknown as BnExampleRecord[];
const BATCH_117_RECORDS = BN_EXAMPLES_BATCH_117 as unknown as BnExampleRecord[];
const BATCH_118_RECORDS = BN_EXAMPLES_BATCH_118 as unknown as BnExampleRecord[];
const BATCH_119_RECORDS = BN_EXAMPLES_BATCH_119 as unknown as BnExampleRecord[];
const BATCH_120_RECORDS = BN_EXAMPLES_BATCH_120 as unknown as BnExampleRecord[];
const BATCH_121_RECORDS = BN_EXAMPLES_BATCH_121 as unknown as BnExampleRecord[];
const BATCH_122_RECORDS = BN_EXAMPLES_BATCH_122 as unknown as BnExampleRecord[];
const BATCH_123_RECORDS = BN_EXAMPLES_BATCH_123 as unknown as BnExampleRecord[];
const BATCH_124_RECORDS = BN_EXAMPLES_BATCH_124 as unknown as BnExampleRecord[];
const BATCH_125_RECORDS = BN_EXAMPLES_BATCH_125 as unknown as BnExampleRecord[];
const BATCH_126_RECORDS = BN_EXAMPLES_BATCH_126 as unknown as BnExampleRecord[];
const BATCH_127_RECORDS = BN_EXAMPLES_BATCH_127 as unknown as BnExampleRecord[];
const BATCH_128_RECORDS = BN_EXAMPLES_BATCH_128 as unknown as BnExampleRecord[];
const BATCH_129_RECORDS = BN_EXAMPLES_BATCH_129 as unknown as BnExampleRecord[];
const BATCH_130_RECORDS = BN_EXAMPLES_BATCH_130 as unknown as BnExampleRecord[];
const BATCH_131_RECORDS = BN_EXAMPLES_BATCH_131 as unknown as BnExampleRecord[];
const BATCH_132_RECORDS = BN_EXAMPLES_BATCH_132 as unknown as BnExampleRecord[];
const BATCH_133_RECORDS = BN_EXAMPLES_BATCH_133 as unknown as BnExampleRecord[];
const BATCH_134_RECORDS = BN_EXAMPLES_BATCH_134 as unknown as BnExampleRecord[];
const BATCH_135_RECORDS = BN_EXAMPLES_BATCH_135 as unknown as BnExampleRecord[];
const BATCH_136_RECORDS = BN_EXAMPLES_BATCH_136 as unknown as BnExampleRecord[];
const BATCH_137_RECORDS = BN_EXAMPLES_BATCH_137 as unknown as BnExampleRecord[];
const BATCH_138_RECORDS = BN_EXAMPLES_BATCH_138 as unknown as BnExampleRecord[];
const BATCH_139_RECORDS = BN_EXAMPLES_BATCH_139 as unknown as BnExampleRecord[];
const BATCH_140_RECORDS = BN_EXAMPLES_BATCH_140 as unknown as BnExampleRecord[];
const BATCH_141_RECORDS = BN_EXAMPLES_BATCH_141 as unknown as BnExampleRecord[];
const BATCH_142_RECORDS = BN_EXAMPLES_BATCH_142 as unknown as BnExampleRecord[];
const BATCH_143_RECORDS = BN_EXAMPLES_BATCH_143 as unknown as BnExampleRecord[];
const BATCH_144_RECORDS = BN_EXAMPLES_BATCH_144 as unknown as BnExampleRecord[];
const BATCH_145_RECORDS = BN_EXAMPLES_BATCH_145 as unknown as BnExampleRecord[];
const BATCH_146_RECORDS = BN_EXAMPLES_BATCH_146 as unknown as BnExampleRecord[];
const BATCH_147_RECORDS = BN_EXAMPLES_BATCH_147 as unknown as BnExampleRecord[];
const BATCH_148_RECORDS = BN_EXAMPLES_BATCH_148 as unknown as BnExampleRecord[];
const BATCH_149_RECORDS = BN_EXAMPLES_BATCH_149 as unknown as BnExampleRecord[];
const BATCH_150_RECORDS = BN_EXAMPLES_BATCH_150 as unknown as BnExampleRecord[];
const BATCH_151_RECORDS = BN_EXAMPLES_BATCH_151 as unknown as BnExampleRecord[];
const BATCH_152_RECORDS = BN_EXAMPLES_BATCH_152 as unknown as BnExampleRecord[];
const BATCH_153_RECORDS = BN_EXAMPLES_BATCH_153 as unknown as BnExampleRecord[];
const BATCH_154_RECORDS = BN_EXAMPLES_BATCH_154 as unknown as BnExampleRecord[];
const BATCH_155_RECORDS = BN_EXAMPLES_BATCH_155 as unknown as BnExampleRecord[];
const BATCH_156_RECORDS = BN_EXAMPLES_BATCH_156 as unknown as BnExampleRecord[];
const BATCH_157_RECORDS = BN_EXAMPLES_BATCH_157 as unknown as BnExampleRecord[];
const BATCH_158_RECORDS = BN_EXAMPLES_BATCH_158 as unknown as BnExampleRecord[];
const BATCH_159_RECORDS = BN_EXAMPLES_BATCH_159 as unknown as BnExampleRecord[];
const BATCH_160_RECORDS = BN_EXAMPLES_BATCH_160 as unknown as BnExampleRecord[];
const BATCH_161_RECORDS = BN_EXAMPLES_BATCH_161 as unknown as BnExampleRecord[];
const BATCH_162_RECORDS = BN_EXAMPLES_BATCH_162 as unknown as BnExampleRecord[];
const BATCH_163_RECORDS = BN_EXAMPLES_BATCH_163 as unknown as BnExampleRecord[];
const BATCH_164_RECORDS = BN_EXAMPLES_BATCH_164 as unknown as BnExampleRecord[];
const BATCH_165_RECORDS = BN_EXAMPLES_BATCH_165 as unknown as BnExampleRecord[];
const BATCH_166_RECORDS = BN_EXAMPLES_BATCH_166 as unknown as BnExampleRecord[];
const BATCH_167_RECORDS = BN_EXAMPLES_BATCH_167 as unknown as BnExampleRecord[];
const BATCH_168_RECORDS = BN_EXAMPLES_BATCH_168 as unknown as BnExampleRecord[];
const BATCH_169_RECORDS = BN_EXAMPLES_BATCH_169 as unknown as BnExampleRecord[];
const BATCH_170_RECORDS = BN_EXAMPLES_BATCH_170 as unknown as BnExampleRecord[];
const BATCH_171_RECORDS = BN_EXAMPLES_BATCH_171 as unknown as BnExampleRecord[];
const BATCH_172_RECORDS = BN_EXAMPLES_BATCH_172 as unknown as BnExampleRecord[];
const BATCH_173_RECORDS = BN_EXAMPLES_BATCH_173 as unknown as BnExampleRecord[];
const BATCH_174_RECORDS = BN_EXAMPLES_BATCH_174 as unknown as BnExampleRecord[];
const BATCH_175_RECORDS = BN_EXAMPLES_BATCH_175 as unknown as BnExampleRecord[];
const BATCH_176_RECORDS = BN_EXAMPLES_BATCH_176 as unknown as BnExampleRecord[];
const BATCH_177_RECORDS = BN_EXAMPLES_BATCH_177 as unknown as BnExampleRecord[];
const BATCH_178_RECORDS = BN_EXAMPLES_BATCH_178 as unknown as BnExampleRecord[];
const BATCH_179_RECORDS = BN_EXAMPLES_BATCH_179 as unknown as BnExampleRecord[];
const BATCH_180_RECORDS = BN_EXAMPLES_BATCH_180 as unknown as BnExampleRecord[];
const BATCH_181_RECORDS = BN_EXAMPLES_BATCH_181 as unknown as BnExampleRecord[];
const BATCH_182_RECORDS = BN_EXAMPLES_BATCH_182 as unknown as BnExampleRecord[];
const BATCH_183_RECORDS = BN_EXAMPLES_BATCH_183 as unknown as BnExampleRecord[];
const BATCH_184_RECORDS = BN_EXAMPLES_BATCH_184 as unknown as BnExampleRecord[];
const BATCH_185_RECORDS = BN_EXAMPLES_BATCH_185 as unknown as BnExampleRecord[];
const BATCH02_WORDS = BATCH_02_RECORDS.map((r) => r.w.toLowerCase());
const BATCH03_WORDS = BATCH_03_RECORDS.map((r) => r.w.toLowerCase());
const BATCH04_WORDS = BATCH_04_RECORDS.map((r) => r.w.toLowerCase());
const BATCH05_WORDS = BATCH_05_RECORDS.map((r) => r.w.toLowerCase());
const BATCH06_WORDS = BATCH_06_RECORDS.map((r) => r.w.toLowerCase());
const BATCH07_WORDS = BATCH_07_RECORDS.map((r) => r.w.toLowerCase());
const BATCH08_WORDS = BATCH_08_RECORDS.map((r) => r.w.toLowerCase());
const BATCH09_WORDS = BATCH_09_RECORDS.map((r) => r.w.toLowerCase());
const BATCH10_WORDS = BATCH_10_RECORDS.map((r) => r.w.toLowerCase());
const BATCH11_WORDS = BATCH_11_RECORDS.map((r) => r.w.toLowerCase());
const BATCH12_WORDS = BATCH_12_RECORDS.map((r) => r.w.toLowerCase());
const BATCH13_WORDS = BATCH_13_RECORDS.map((r) => r.w.toLowerCase());
const BATCH14_WORDS = BATCH_14_RECORDS.map((r) => r.w.toLowerCase());
const BATCH15_WORDS = BATCH_15_RECORDS.map((r) => r.w.toLowerCase());
const BATCH16_WORDS = BATCH_16_RECORDS.map((r) => r.w.toLowerCase());
const BATCH17_WORDS = BATCH_17_RECORDS.map((r) => r.w.toLowerCase());
const BATCH18_WORDS = BATCH_18_RECORDS.map((r) => r.w.toLowerCase());
const BATCH19_WORDS = BATCH_19_RECORDS.map((r) => r.w.toLowerCase());
const BATCH20_WORDS = BATCH_20_RECORDS.map((r) => r.w.toLowerCase());
const BATCH21_WORDS = BATCH_21_RECORDS.map((r) => r.w.toLowerCase());
const BATCH22_WORDS = BATCH_22_RECORDS.map((r) => r.w.toLowerCase());
const BATCH23_WORDS = BATCH_23_RECORDS.map((r) => r.w.toLowerCase());
const BATCH24_WORDS = BATCH_24_RECORDS.map((r) => r.w.toLowerCase());
const BATCH25_WORDS = BATCH_25_RECORDS.map((r) => r.w.toLowerCase());
const BATCH26_WORDS = BATCH_26_RECORDS.map((r) => r.w.toLowerCase());
const BATCH27_WORDS = BATCH_27_RECORDS.map((r) => r.w.toLowerCase());
const BATCH28_WORDS = BATCH_28_RECORDS.map((r) => r.w.toLowerCase());
const BATCH29_WORDS = BATCH_29_RECORDS.map((r) => r.w.toLowerCase());
const BATCH30_WORDS = BATCH_30_RECORDS.map((r) => r.w.toLowerCase());
const BATCH31_WORDS = BATCH_31_RECORDS.map((r) => r.w.toLowerCase());
const BATCH32_WORDS = BATCH_32_RECORDS.map((r) => r.w.toLowerCase());
const BATCH33_WORDS = BATCH_33_RECORDS.map((r) => r.w.toLowerCase());
const BATCH34_WORDS = BATCH_34_RECORDS.map((r) => r.w.toLowerCase());
const BATCH35_WORDS = BATCH_35_RECORDS.map((r) => r.w.toLowerCase());
const BATCH36_WORDS = BATCH_36_RECORDS.map((r) => r.w.toLowerCase());
const BATCH37_WORDS = BATCH_37_RECORDS.map((r) => r.w.toLowerCase());
const BATCH38_WORDS = BATCH_38_RECORDS.map((r) => r.w.toLowerCase());
const BATCH39_WORDS = BATCH_39_RECORDS.map((r) => r.w.toLowerCase());
const BATCH40_WORDS = BATCH_40_RECORDS.map((r) => r.w.toLowerCase());
const BATCH41_WORDS = BATCH_41_RECORDS.map((r) => r.w.toLowerCase());
const BATCH42_WORDS = BATCH_42_RECORDS.map((r) => r.w.toLowerCase());
const BATCH43_WORDS = BATCH_43_RECORDS.map((r) => r.w.toLowerCase());
const BATCH44_WORDS = BATCH_44_RECORDS.map((r) => r.w.toLowerCase());
const BATCH45_WORDS = BATCH_45_RECORDS.map((r) => r.w.toLowerCase());
const BATCH46_WORDS = BATCH_46_RECORDS.map((r) => r.w.toLowerCase());
const BATCH47_WORDS = BATCH_47_RECORDS.map((r) => r.w.toLowerCase());
const BATCH48_WORDS = BATCH_48_RECORDS.map((r) => r.w.toLowerCase());
const BATCH49_WORDS = BATCH_49_RECORDS.map((r) => r.w.toLowerCase());
const BATCH50_WORDS = BATCH_50_RECORDS.map((r) => r.w.toLowerCase());
const BATCH51_WORDS = BATCH_51_RECORDS.map((r) => r.w.toLowerCase());
const BATCH52_WORDS = BATCH_52_RECORDS.map((r) => r.w.toLowerCase());
const BATCH53_WORDS = BATCH_53_RECORDS.map((r) => r.w.toLowerCase());
const BATCH54_WORDS = BATCH_54_RECORDS.map((r) => r.w.toLowerCase());
const BATCH55_WORDS = BATCH_55_RECORDS.map((r) => r.w.toLowerCase());
const BATCH56_WORDS = BATCH_56_RECORDS.map((r) => r.w.toLowerCase());
const BATCH57_WORDS = BATCH_57_RECORDS.map((r) => r.w.toLowerCase());
const BATCH58_WORDS = BATCH_58_RECORDS.map((r) => r.w.toLowerCase());
const BATCH59_WORDS = BATCH_59_RECORDS.map((r) => r.w.toLowerCase());
const BATCH60_WORDS = BATCH_60_RECORDS.map((r) => r.w.toLowerCase());
const BATCH61_WORDS = BATCH_61_RECORDS.map((r) => r.w.toLowerCase());
const BATCH62_WORDS = BATCH_62_RECORDS.map((r) => r.w.toLowerCase());
const BATCH63_WORDS = BATCH_63_RECORDS.map((r) => r.w.toLowerCase());
const BATCH64_WORDS = BATCH_64_RECORDS.map((r) => r.w.toLowerCase());
const BATCH65_WORDS = BATCH_65_RECORDS.map((r) => r.w.toLowerCase());
const BATCH66_WORDS = BATCH_66_RECORDS.map((r) => r.w.toLowerCase());
const BATCH67_WORDS = BATCH_67_RECORDS.map((r) => r.w.toLowerCase());
const BATCH68_WORDS = BATCH_68_RECORDS.map((r) => r.w.toLowerCase());
const BATCH69_WORDS = BATCH_69_RECORDS.map((r) => r.w.toLowerCase());
const BATCH70_WORDS = BATCH_70_RECORDS.map((r) => r.w.toLowerCase());
const BATCH71_WORDS = BATCH_71_RECORDS.map((r) => r.w.toLowerCase());
const BATCH72_WORDS = BATCH_72_RECORDS.map((r) => r.w.toLowerCase());
const BATCH73_WORDS = BATCH_73_RECORDS.map((r) => r.w.toLowerCase());
const BATCH74_WORDS = BATCH_74_RECORDS.map((r) => r.w.toLowerCase());
const BATCH75_WORDS = BATCH_75_RECORDS.map((r) => r.w.toLowerCase());
const BATCH76_WORDS = BATCH_76_RECORDS.map((r) => r.w.toLowerCase());
const BATCH77_WORDS = BATCH_77_RECORDS.map((r) => r.w.toLowerCase());
const BATCH78_WORDS = BATCH_78_RECORDS.map((r) => r.w.toLowerCase());
const BATCH79_WORDS = BATCH_79_RECORDS.map((r) => r.w.toLowerCase());
const BATCH80_WORDS = BATCH_80_RECORDS.map((r) => r.w.toLowerCase());
const BATCH81_WORDS = BATCH_81_RECORDS.map((r) => r.w.toLowerCase());
const BATCH82_WORDS = BATCH_82_RECORDS.map((r) => r.w.toLowerCase());
const BATCH83_WORDS = BATCH_83_RECORDS.map((r) => r.w.toLowerCase());
const BATCH84_WORDS = BATCH_84_RECORDS.map((r) => r.w.toLowerCase());
const BATCH85_WORDS = BATCH_85_RECORDS.map((r) => r.w.toLowerCase());
const BATCH86_WORDS = BATCH_86_RECORDS.map((r) => r.w.toLowerCase());
const BATCH87_WORDS = BATCH_87_RECORDS.map((r) => r.w.toLowerCase());
const BATCH88_WORDS = BATCH_88_RECORDS.map((r) => r.w.toLowerCase());
const BATCH89_WORDS = BATCH_89_RECORDS.map((r) => r.w.toLowerCase());
const BATCH90_WORDS = BATCH_90_RECORDS.map((r) => r.w.toLowerCase());
const BATCH91_WORDS = BATCH_91_RECORDS.map((r) => r.w.toLowerCase());
const BATCH92_WORDS = BATCH_92_RECORDS.map((r) => r.w.toLowerCase());
const BATCH93_WORDS = BATCH_93_RECORDS.map((r) => r.w.toLowerCase());
const BATCH94_WORDS = BATCH_94_RECORDS.map((r) => r.w.toLowerCase());
const BATCH95_WORDS = BATCH_95_RECORDS.map((r) => r.w.toLowerCase());
const BATCH96_WORDS = BATCH_96_RECORDS.map((r) => r.w.toLowerCase());
const BATCH97_WORDS = BATCH_97_RECORDS.map((r) => r.w.toLowerCase());
const BATCH98_WORDS = BATCH_98_RECORDS.map((r) => r.w.toLowerCase());
const BATCH99_WORDS = BATCH_99_RECORDS.map((r) => r.w.toLowerCase());
const BATCH100_WORDS = BATCH_100_RECORDS.map((r) => r.w.toLowerCase());
const BATCH101_WORDS = BATCH_101_RECORDS.map((r) => r.w.toLowerCase());
const BATCH102_WORDS = BATCH_102_RECORDS.map((r) => r.w.toLowerCase());
const BATCH103_WORDS = BATCH_103_RECORDS.map((r) => r.w.toLowerCase());
const BATCH104_WORDS = BATCH_104_RECORDS.map((r) => r.w.toLowerCase());
const BATCH105_WORDS = BATCH_105_RECORDS.map((r) => r.w.toLowerCase());
const BATCH106_WORDS = BATCH_106_RECORDS.map((r) => r.w.toLowerCase());
const BATCH107_WORDS = BATCH_107_RECORDS.map((r) => r.w.toLowerCase());
const BATCH108_WORDS = BATCH_108_RECORDS.map((r) => r.w.toLowerCase());
const BATCH109_WORDS = BATCH_109_RECORDS.map((r) => r.w.toLowerCase());
const BATCH110_WORDS = BATCH_110_RECORDS.map((r) => r.w.toLowerCase());
const BATCH111_WORDS = BATCH_111_RECORDS.map((r) => r.w.toLowerCase());
const BATCH112_WORDS = BATCH_112_RECORDS.map((r) => r.w.toLowerCase());
const BATCH113_WORDS = BATCH_113_RECORDS.map((r) => r.w.toLowerCase());
const BATCH114_WORDS = BATCH_114_RECORDS.map((r) => r.w.toLowerCase());
const BATCH115_WORDS = BATCH_115_RECORDS.map((r) => r.w.toLowerCase());
const BATCH116_WORDS = BATCH_116_RECORDS.map((r) => r.w.toLowerCase());
const BATCH117_WORDS = BATCH_117_RECORDS.map((r) => r.w.toLowerCase());
const BATCH118_WORDS = BATCH_118_RECORDS.map((r) => r.w.toLowerCase());
const BATCH119_WORDS = BATCH_119_RECORDS.map((r) => r.w.toLowerCase());
const BATCH120_WORDS = BATCH_120_RECORDS.map((r) => r.w.toLowerCase());
const BATCH121_WORDS = BATCH_121_RECORDS.map((r) => r.w.toLowerCase());
const BATCH122_WORDS = BATCH_122_RECORDS.map((r) => r.w.toLowerCase());
const BATCH123_WORDS = BATCH_123_RECORDS.map((r) => r.w.toLowerCase());
const BATCH124_WORDS = BATCH_124_RECORDS.map((r) => r.w.toLowerCase());
const BATCH125_WORDS = BATCH_125_RECORDS.map((r) => r.w.toLowerCase());
const BATCH126_WORDS = BATCH_126_RECORDS.map((r) => r.w.toLowerCase());
const BATCH127_WORDS = BATCH_127_RECORDS.map((r) => r.w.toLowerCase());
const BATCH128_WORDS = BATCH_128_RECORDS.map((r) => r.w.toLowerCase());
const BATCH129_WORDS = BATCH_129_RECORDS.map((r) => r.w.toLowerCase());
const BATCH130_WORDS = BATCH_130_RECORDS.map((r) => r.w.toLowerCase());
const BATCH131_WORDS = BATCH_131_RECORDS.map((r) => r.w.toLowerCase());
const BATCH132_WORDS = BATCH_132_RECORDS.map((r) => r.w.toLowerCase());
const BATCH133_WORDS = BATCH_133_RECORDS.map((r) => r.w.toLowerCase());
const BATCH134_WORDS = BATCH_134_RECORDS.map((r) => r.w.toLowerCase());
const BATCH135_WORDS = BATCH_135_RECORDS.map((r) => r.w.toLowerCase());
const BATCH136_WORDS = BATCH_136_RECORDS.map((r) => r.w.toLowerCase());
const BATCH137_WORDS = BATCH_137_RECORDS.map((r) => r.w.toLowerCase());
const BATCH138_WORDS = BATCH_138_RECORDS.map((r) => r.w.toLowerCase());
const BATCH139_WORDS = BATCH_139_RECORDS.map((r) => r.w.toLowerCase());
const BATCH140_WORDS = BATCH_140_RECORDS.map((r) => r.w.toLowerCase());
const BATCH141_WORDS = BATCH_141_RECORDS.map((r) => r.w.toLowerCase());
const BATCH142_WORDS = BATCH_142_RECORDS.map((r) => r.w.toLowerCase());
const BATCH143_WORDS = BATCH_143_RECORDS.map((r) => r.w.toLowerCase());
const BATCH144_WORDS = BATCH_144_RECORDS.map((r) => r.w.toLowerCase());
const BATCH145_WORDS = BATCH_145_RECORDS.map((r) => r.w.toLowerCase());
const BATCH146_WORDS = BATCH_146_RECORDS.map((r) => r.w.toLowerCase());
const BATCH147_WORDS = BATCH_147_RECORDS.map((r) => r.w.toLowerCase());
const BATCH148_WORDS = BATCH_148_RECORDS.map((r) => r.w.toLowerCase());
const BATCH149_WORDS = BATCH_149_RECORDS.map((r) => r.w.toLowerCase());
const BATCH150_WORDS = BATCH_150_RECORDS.map((r) => r.w.toLowerCase());
const BATCH151_WORDS = BATCH_151_RECORDS.map((r) => r.w.toLowerCase());
const BATCH152_WORDS = BATCH_152_RECORDS.map((r) => r.w.toLowerCase());
const BATCH153_WORDS = BATCH_153_RECORDS.map((r) => r.w.toLowerCase());
const BATCH154_WORDS = BATCH_154_RECORDS.map((r) => r.w.toLowerCase());
const BATCH155_WORDS = BATCH_155_RECORDS.map((r) => r.w.toLowerCase());
const BATCH156_WORDS = BATCH_156_RECORDS.map((r) => r.w.toLowerCase());
const BATCH157_WORDS = BATCH_157_RECORDS.map((r) => r.w.toLowerCase());
const BATCH158_WORDS = BATCH_158_RECORDS.map((r) => r.w.toLowerCase());
const BATCH159_WORDS = BATCH_159_RECORDS.map((r) => r.w.toLowerCase());
const BATCH160_WORDS = BATCH_160_RECORDS.map((r) => r.w.toLowerCase());
const BATCH161_WORDS = BATCH_161_RECORDS.map((r) => r.w.toLowerCase());
const BATCH162_WORDS = BATCH_162_RECORDS.map((r) => r.w.toLowerCase());
const BATCH163_WORDS = BATCH_163_RECORDS.map((r) => r.w.toLowerCase());
const BATCH164_WORDS = BATCH_164_RECORDS.map((r) => r.w.toLowerCase());
const BATCH165_WORDS = BATCH_165_RECORDS.map((r) => r.w.toLowerCase());
const BATCH166_WORDS = BATCH_166_RECORDS.map((r) => r.w.toLowerCase());
const BATCH167_WORDS = BATCH_167_RECORDS.map((r) => r.w.toLowerCase());
const BATCH168_WORDS = BATCH_168_RECORDS.map((r) => r.w.toLowerCase());
const BATCH169_WORDS = BATCH_169_RECORDS.map((r) => r.w.toLowerCase());
const BATCH170_WORDS = BATCH_170_RECORDS.map((r) => r.w.toLowerCase());
const BATCH171_WORDS = BATCH_171_RECORDS.map((r) => r.w.toLowerCase());
const BATCH172_WORDS = BATCH_172_RECORDS.map((r) => r.w.toLowerCase());
const BATCH173_WORDS = BATCH_173_RECORDS.map((r) => r.w.toLowerCase());
const BATCH174_WORDS = BATCH_174_RECORDS.map((r) => r.w.toLowerCase());
const BATCH175_WORDS = BATCH_175_RECORDS.map((r) => r.w.toLowerCase());
const BATCH176_WORDS = BATCH_176_RECORDS.map((r) => r.w.toLowerCase());
const BATCH177_WORDS = BATCH_177_RECORDS.map((r) => r.w.toLowerCase());
const BATCH178_WORDS = BATCH_178_RECORDS.map((r) => r.w.toLowerCase());
const BATCH179_WORDS = BATCH_179_RECORDS.map((r) => r.w.toLowerCase());
const BATCH180_WORDS = BATCH_180_RECORDS.map((r) => r.w.toLowerCase());
const BATCH181_WORDS = BATCH_181_RECORDS.map((r) => r.w.toLowerCase());
const BATCH182_WORDS = BATCH_182_RECORDS.map((r) => r.w.toLowerCase());
const BATCH183_WORDS = BATCH_183_RECORDS.map((r) => r.w.toLowerCase());
const BATCH184_WORDS = BATCH_184_RECORDS.map((r) => r.w.toLowerCase());
const BATCH185_WORDS = BATCH_185_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_186_RECORDS = BN_EXAMPLES_BATCH_186 as unknown as BnExampleRecord[];
const BATCH186_WORDS = BATCH_186_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_187_RECORDS = BN_EXAMPLES_BATCH_187 as unknown as BnExampleRecord[];
const BATCH_188_RECORDS = BN_EXAMPLES_BATCH_188 as unknown as BnExampleRecord[];
const BATCH187_WORDS = BATCH_187_RECORDS.map((r) => r.w.toLowerCase());
const BATCH188_WORDS = BATCH_188_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_189_RECORDS = BN_EXAMPLES_BATCH_189 as unknown as BnExampleRecord[];
const BATCH189_WORDS = BATCH_189_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_190_RECORDS = BN_EXAMPLES_BATCH_190 as unknown as BnExampleRecord[];
const BATCH190_WORDS = BATCH_190_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_191_RECORDS = BN_EXAMPLES_BATCH_191 as unknown as BnExampleRecord[];
const BATCH191_WORDS = BATCH_191_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_192_RECORDS = BN_EXAMPLES_BATCH_192 as unknown as BnExampleRecord[];
const BATCH192_WORDS = BATCH_192_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_193_RECORDS = BN_EXAMPLES_BATCH_193 as unknown as BnExampleRecord[];
const BATCH193_WORDS = BATCH_193_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_194_RECORDS = BN_EXAMPLES_BATCH_194 as unknown as BnExampleRecord[];
const BATCH194_WORDS = BATCH_194_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_195_RECORDS = BN_EXAMPLES_BATCH_195 as unknown as BnExampleRecord[];
const BATCH195_WORDS = BATCH_195_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_196_RECORDS = BN_EXAMPLES_BATCH_196 as unknown as BnExampleRecord[];
const BATCH196_WORDS = BATCH_196_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_197_RECORDS = BN_EXAMPLES_BATCH_197 as unknown as BnExampleRecord[];
const BATCH197_WORDS = BATCH_197_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_198_RECORDS = BN_EXAMPLES_BATCH_198 as unknown as BnExampleRecord[];
const BATCH198_WORDS = BATCH_198_RECORDS.map((r) => r.w.toLowerCase());
const BATCH_199_RECORDS = BN_EXAMPLES_BATCH_199 as unknown as BnExampleRecord[];
const BATCH_200_RECORDS = BN_EXAMPLES_BATCH_200 as unknown as BnExampleRecord[];
const BATCH_201_RECORDS = BN_EXAMPLES_BATCH_201 as unknown as BnExampleRecord[];
const BATCH_202_RECORDS = BN_EXAMPLES_BATCH_202 as unknown as BnExampleRecord[];
const BATCH_203_RECORDS = BN_EXAMPLES_BATCH_203 as unknown as BnExampleRecord[];
const BATCH_204_RECORDS = BN_EXAMPLES_BATCH_204 as unknown as BnExampleRecord[];
const BATCH_205_RECORDS = BN_EXAMPLES_BATCH_205 as unknown as BnExampleRecord[];
const BATCH_206_RECORDS = BN_EXAMPLES_BATCH_206 as unknown as BnExampleRecord[];
const BATCH_207_RECORDS = BN_EXAMPLES_BATCH_207 as unknown as BnExampleRecord[];
const BATCH_208_RECORDS = BN_EXAMPLES_BATCH_208 as unknown as BnExampleRecord[];
const BATCH_209_RECORDS = BN_EXAMPLES_BATCH_209 as unknown as BnExampleRecord[];
const BATCH_210_RECORDS = BN_EXAMPLES_BATCH_210 as unknown as BnExampleRecord[];
const BATCH_211_RECORDS = BN_EXAMPLES_BATCH_211 as unknown as BnExampleRecord[];
const BATCH_212_RECORDS = BN_EXAMPLES_BATCH_212 as unknown as BnExampleRecord[];
const BATCH_213_RECORDS = BN_EXAMPLES_BATCH_213 as unknown as BnExampleRecord[];
const BATCH_214_RECORDS = BN_EXAMPLES_BATCH_214 as unknown as BnExampleRecord[];
const BATCH_215_RECORDS = BN_EXAMPLES_BATCH_215 as unknown as BnExampleRecord[];
const BATCH_216_RECORDS = BN_EXAMPLES_BATCH_216 as unknown as BnExampleRecord[];
const BATCH_217_RECORDS = BN_EXAMPLES_BATCH_217 as unknown as BnExampleRecord[];
const BATCH_218_RECORDS = BN_EXAMPLES_BATCH_218 as unknown as BnExampleRecord[];
const BATCH_219_RECORDS = BN_EXAMPLES_BATCH_219 as unknown as BnExampleRecord[];
const BATCH_220_RECORDS = BN_EXAMPLES_BATCH_220 as unknown as BnExampleRecord[];
const BATCH_221_RECORDS = BN_EXAMPLES_BATCH_221 as unknown as BnExampleRecord[];
const BATCH_222_RECORDS = BN_EXAMPLES_BATCH_222 as unknown as BnExampleRecord[];
const BATCH_223_RECORDS = BN_EXAMPLES_BATCH_223 as unknown as BnExampleRecord[];
const BATCH_224_RECORDS = BN_EXAMPLES_BATCH_224 as unknown as BnExampleRecord[];
const BATCH_225_RECORDS = BN_EXAMPLES_BATCH_225 as unknown as BnExampleRecord[];
const BATCH_226_RECORDS = BN_EXAMPLES_BATCH_226 as unknown as BnExampleRecord[];
const BATCH_227_RECORDS = BN_EXAMPLES_BATCH_227 as unknown as BnExampleRecord[];
const BATCH_228_RECORDS = BN_EXAMPLES_BATCH_228 as unknown as BnExampleRecord[];
const BATCH_229_RECORDS = BN_EXAMPLES_BATCH_229 as unknown as BnExampleRecord[];
const BATCH_230_RECORDS = BN_EXAMPLES_BATCH_230 as unknown as BnExampleRecord[];
const BATCH_231_RECORDS = BN_EXAMPLES_BATCH_231 as unknown as BnExampleRecord[];
const BATCH_232_RECORDS = BN_EXAMPLES_BATCH_232 as unknown as BnExampleRecord[];
const BATCH_233_RECORDS = BN_EXAMPLES_BATCH_233 as unknown as BnExampleRecord[];
const BATCH_234_RECORDS = BN_EXAMPLES_BATCH_234 as unknown as BnExampleRecord[];
const BATCH_235_RECORDS = BN_EXAMPLES_BATCH_235 as unknown as BnExampleRecord[];
const BATCH_236_RECORDS = BN_EXAMPLES_BATCH_236 as unknown as BnExampleRecord[];
const BATCH_237_RECORDS = BN_EXAMPLES_BATCH_237 as unknown as BnExampleRecord[];
const BATCH_238_RECORDS = BN_EXAMPLES_BATCH_238 as unknown as BnExampleRecord[];
const BATCH_239_RECORDS = BN_EXAMPLES_BATCH_239 as unknown as BnExampleRecord[];
const BATCH_240_RECORDS = BN_EXAMPLES_BATCH_240 as unknown as BnExampleRecord[];
const BATCH_241_RECORDS = BN_EXAMPLES_BATCH_241 as unknown as BnExampleRecord[];
const BATCH_242_RECORDS = BN_EXAMPLES_BATCH_242 as unknown as BnExampleRecord[];
const BATCH_243_RECORDS = BN_EXAMPLES_BATCH_243 as unknown as BnExampleRecord[];
const BATCH_244_RECORDS = BN_EXAMPLES_BATCH_244 as unknown as BnExampleRecord[];
const BATCH_245_RECORDS = BN_EXAMPLES_BATCH_245 as unknown as BnExampleRecord[];
const BATCH_246_RECORDS = BN_EXAMPLES_BATCH_246 as unknown as BnExampleRecord[];
const BATCH_247_RECORDS = BN_EXAMPLES_BATCH_247 as unknown as BnExampleRecord[];
const BATCH_248_RECORDS = BN_EXAMPLES_BATCH_248 as unknown as BnExampleRecord[];
const BATCH_249_RECORDS = BN_EXAMPLES_BATCH_249 as unknown as BnExampleRecord[];
const BATCH_250_RECORDS = BN_EXAMPLES_BATCH_250 as unknown as BnExampleRecord[];
const BATCH199_WORDS = BATCH_199_RECORDS.map((r) => r.w.toLowerCase());
const BATCH200_WORDS = BATCH_200_RECORDS.map((r) => r.w.toLowerCase());
const BATCH201_WORDS = BATCH_201_RECORDS.map((r) => r.w.toLowerCase());
const BATCH202_WORDS = BATCH_202_RECORDS.map((r) => r.w.toLowerCase());
const BATCH203_WORDS = BATCH_203_RECORDS.map((r) => r.w.toLowerCase());
const BATCH204_WORDS = BATCH_204_RECORDS.map((r) => r.w.toLowerCase());
const BATCH205_WORDS = BATCH_205_RECORDS.map((r) => r.w.toLowerCase());
const BATCH206_WORDS = BATCH_206_RECORDS.map((r) => r.w.toLowerCase());
const BATCH207_WORDS = BATCH_207_RECORDS.map((r) => r.w.toLowerCase());
const BATCH208_WORDS = BATCH_208_RECORDS.map((r) => r.w.toLowerCase());
const BATCH209_WORDS = BATCH_209_RECORDS.map((r) => r.w.toLowerCase());
const BATCH210_WORDS = BATCH_210_RECORDS.map((r) => r.w.toLowerCase());
const BATCH211_WORDS = BATCH_211_RECORDS.map((r) => r.w.toLowerCase());
const BATCH212_WORDS = BATCH_212_RECORDS.map((r) => r.w.toLowerCase());
const BATCH213_WORDS = BATCH_213_RECORDS.map((r) => r.w.toLowerCase());
const BATCH214_WORDS = BATCH_214_RECORDS.map((r) => r.w.toLowerCase());
const BATCH215_WORDS = BATCH_215_RECORDS.map((r) => r.w.toLowerCase());
const BATCH216_WORDS = BATCH_216_RECORDS.map((r) => r.w.toLowerCase());
const BATCH217_WORDS = BATCH_217_RECORDS.map((r) => r.w.toLowerCase());
const BATCH218_WORDS = BATCH_218_RECORDS.map((r) => r.w.toLowerCase());
const BATCH219_WORDS = BATCH_219_RECORDS.map((r) => r.w.toLowerCase());
const BATCH220_WORDS = BATCH_220_RECORDS.map((r) => r.w.toLowerCase());
const BATCH221_WORDS = BATCH_221_RECORDS.map((r) => r.w.toLowerCase());
const BATCH222_WORDS = BATCH_222_RECORDS.map((r) => r.w.toLowerCase());
const BATCH223_WORDS = BATCH_223_RECORDS.map((r) => r.w.toLowerCase());
const BATCH224_WORDS = BATCH_224_RECORDS.map((r) => r.w.toLowerCase());
const BATCH225_WORDS = BATCH_225_RECORDS.map((r) => r.w.toLowerCase());
const BATCH226_WORDS = BATCH_226_RECORDS.map((r) => r.w.toLowerCase());
const BATCH227_WORDS = BATCH_227_RECORDS.map((r) => r.w.toLowerCase());
const BATCH228_WORDS = BATCH_228_RECORDS.map((r) => r.w.toLowerCase());
const BATCH229_WORDS = BATCH_229_RECORDS.map((r) => r.w.toLowerCase());
const BATCH230_WORDS = BATCH_230_RECORDS.map((r) => r.w.toLowerCase());
const BATCH231_WORDS = BATCH_231_RECORDS.map((r) => r.w.toLowerCase());
const BATCH232_WORDS = BATCH_232_RECORDS.map((r) => r.w.toLowerCase());
const BATCH233_WORDS = BATCH_233_RECORDS.map((r) => r.w.toLowerCase());
const BATCH234_WORDS = BATCH_234_RECORDS.map((r) => r.w.toLowerCase());
const BATCH235_WORDS = BATCH_235_RECORDS.map((r) => r.w.toLowerCase());
const BATCH236_WORDS = BATCH_236_RECORDS.map((r) => r.w.toLowerCase());
const BATCH237_WORDS = BATCH_237_RECORDS.map((r) => r.w.toLowerCase());
const BATCH238_WORDS = BATCH_238_RECORDS.map((r) => r.w.toLowerCase());
const BATCH239_WORDS = BATCH_239_RECORDS.map((r) => r.w.toLowerCase());
const BATCH240_WORDS = BATCH_240_RECORDS.map((r) => r.w.toLowerCase());
const BATCH241_WORDS = BATCH_241_RECORDS.map((r) => r.w.toLowerCase());
const BATCH242_WORDS = BATCH_242_RECORDS.map((r) => r.w.toLowerCase());
const BATCH243_WORDS = BATCH_243_RECORDS.map((r) => r.w.toLowerCase());
const BATCH244_WORDS = BATCH_244_RECORDS.map((r) => r.w.toLowerCase());
const BATCH245_WORDS = BATCH_245_RECORDS.map((r) => r.w.toLowerCase());
const BATCH246_WORDS = BATCH_246_RECORDS.map((r) => r.w.toLowerCase());
const BATCH247_WORDS = BATCH_247_RECORDS.map((r) => r.w.toLowerCase());
const BATCH248_WORDS = BATCH_248_RECORDS.map((r) => r.w.toLowerCase());
const BATCH249_WORDS = BATCH_249_RECORDS.map((r) => r.w.toLowerCase());
const BATCH250_WORDS = BATCH_250_RECORDS.map((r) => r.w.toLowerCase());
const BATCH251_WORDS = (BN_EXAMPLES_BATCH_251 as unknown as BnExampleRecord[]).map((r) => r.w);
const BATCH252_WORDS = (BN_EXAMPLES_BATCH_252 as unknown as BnExampleRecord[]).map((r) => r.w);
const BATCH253_WORDS = (BN_EXAMPLES_BATCH_253 as unknown as BnExampleRecord[]).map((r) => r.w);
const BATCH254_WORDS = (BN_EXAMPLES_BATCH_254 as unknown as BnExampleRecord[]).map((r) => r.w);
const SEED_EXAMPLES = new Map<string, string>([
  ...(WORDS_BATCH_01 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  ...(WORDS_BATCH_02 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  // batch-79 (12 Dec 2026) reached words-batch-03 seed words (accord..).
  ...(WORDS_BATCH_03 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  ...(WORDS_BATCH_04 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  ...(WORDS_BATCH_05 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  ...(WORDS_BATCH_06 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
  ...(WORDS_BATCH_07 as unknown as { w: string; ex?: string }[]).map(
    (w): [string, string] => [w.w.toLowerCase(), w.ex ?? ''],
  ),
]);

describe('dictionaryBnExamples (Step 3, 1 Dec 2026; batch-02, 7 Dec 2026; batch-03, 7 Dec 2026; batch-04, 7 Dec 2026; batch-05, 7 Dec 2026; batch-06, 7 Dec 2026; batch-07, 7 Dec 2026; batch-08, 7 Dec 2026; batch-09, 7 Dec 2026; batch-10, 7 Dec 2026; batch-11, 7 Dec 2026; batch-12, 7 Dec 2026; batch-13, 7 Dec 2026; batch-14, 7 Dec 2026; batch-15, 7 Dec 2026; batch-16, 7 Dec 2026; batch-17, 7 Dec 2026; batch-18, 7 Dec 2026; batch-19, 7 Dec 2026; batch-20, 7 Dec 2026; batch-21, 7 Dec 2026; batch-22, 7 Dec 2026; batch-23, 7 Dec 2026; batch-24, 7 Dec 2026; batch-25, 7 Dec 2026; batch-26, 7 Dec 2026; batch-27, 7 Dec 2026; batch-28, 7 Dec 2026; batch-29, 7 Dec 2026; batch-30, 7 Dec 2026; batch-31, 8 Dec 2026; batch-32, 8 Dec 2026; batch-33, 8 Dec 2026; batch-34, 8 Dec 2026; batch-35, 8 Dec 2026; batch-36, 8 Dec 2026; batch-37, 8 Dec 2026; batch-38, 8 Dec 2026; batch-39, 8 Dec 2026; batch-40, 8 Dec 2026; batch-41, 8 Dec 2026; batch-42, 8 Dec 2026; batch-43, 8 Dec 2026; batch-44, 8 Dec 2026; batch-45, 8 Dec 2026; batch-46, 8 Dec 2026; batch-47, 8 Dec 2026; batch-48, 8 Dec 2026; batch-49, 8 Dec 2026; batch-50, 8 Dec 2026; batch-51, 8 Dec 2026; batch-52, 8 Dec 2026; batch-53, 8 Dec 2026; batch-54, 8 Dec 2026; batch-55, 10 Dec 2026; batch-56, 10 Dec 2026; batch-57, 10 Dec 2026; batch-58, 10 Dec 2026; batch-59, 11 Dec 2026; batch-60, 11 Dec 2026; batch-61, 11 Dec 2026; batch-62, 11 Dec 2026; batch-63, 11 Dec 2026; batch-64, 11 Dec 2026; batch-64, 11 Dec 2026; batch-66, 11 Dec 2026; batch-67, 11 Dec 2026; batch-68, 11 Dec 2026; batch-69, 12 Dec 2026; batch-70, 12 Dec 2026; batch-71, 12 Dec 2026; batch-72, 12 Dec 2026; batch-73, 12 Dec 2026; batch-74, 12 Dec 2026; batch-75, 12 Dec 2026; batch-76, 12 Dec 2026; batch-77, 12 Dec 2026; batch-78, 12 Dec 2026; batch-79, 12 Dec 2026; batch-80, 12 Dec 2026; batch-81, 12 Dec 2026; batch-82, 12 Dec 2026; batch-83, 12 Dec 2026)', () => {
  it('covers exactly the 6323 covered words, one record each', () => {
    expect(BN_EXAMPLE_RECORD_COUNT).toBe(6323);
    expect(RECORDS).toHaveLength(6323);
    const words = RECORDS.map((r) => r.w.toLowerCase());
    expect(new Set(words).size).toBe(6323);
    expect(new Set(words)).toEqual(
      new Set([...STEP3_VERIFIED_WORDS, ...BATCH02_WORDS, ...BATCH03_WORDS, ...BATCH04_WORDS, ...BATCH05_WORDS, ...BATCH06_WORDS, ...BATCH07_WORDS, ...BATCH08_WORDS, ...BATCH09_WORDS, ...BATCH10_WORDS, ...BATCH11_WORDS, ...BATCH12_WORDS, ...BATCH13_WORDS, ...BATCH14_WORDS, ...BATCH15_WORDS, ...BATCH16_WORDS, ...BATCH17_WORDS, ...BATCH18_WORDS, ...BATCH19_WORDS, ...BATCH20_WORDS, ...BATCH21_WORDS, ...BATCH22_WORDS, ...BATCH23_WORDS, ...BATCH24_WORDS, ...BATCH25_WORDS, ...BATCH26_WORDS, ...BATCH27_WORDS, ...BATCH28_WORDS, ...BATCH29_WORDS, ...BATCH30_WORDS, ...BATCH31_WORDS, ...BATCH32_WORDS, ...BATCH33_WORDS, ...BATCH34_WORDS, ...BATCH35_WORDS, ...BATCH36_WORDS, ...BATCH37_WORDS, ...BATCH38_WORDS, ...BATCH39_WORDS, ...BATCH40_WORDS, ...BATCH41_WORDS, ...BATCH42_WORDS, ...BATCH43_WORDS, ...BATCH44_WORDS, ...BATCH45_WORDS, ...BATCH46_WORDS, ...BATCH47_WORDS, ...BATCH48_WORDS, ...BATCH49_WORDS, ...BATCH50_WORDS, ...BATCH51_WORDS, ...BATCH52_WORDS, ...BATCH53_WORDS, ...BATCH54_WORDS, ...BATCH55_WORDS, ...BATCH56_WORDS, ...BATCH57_WORDS, ...BATCH58_WORDS, ...BATCH59_WORDS, ...BATCH60_WORDS, ...BATCH61_WORDS, ...BATCH62_WORDS, ...BATCH63_WORDS, ...BATCH64_WORDS, ...BATCH65_WORDS, ...BATCH66_WORDS, ...BATCH67_WORDS, ...BATCH68_WORDS, ...BATCH69_WORDS, ...BATCH70_WORDS, ...BATCH71_WORDS, ...BATCH72_WORDS, ...BATCH73_WORDS, ...BATCH74_WORDS, ...BATCH75_WORDS, ...BATCH76_WORDS, ...BATCH77_WORDS, ...BATCH78_WORDS, ...BATCH79_WORDS, ...BATCH80_WORDS, ...BATCH81_WORDS, ...BATCH82_WORDS, ...BATCH83_WORDS, ...BATCH84_WORDS, ...BATCH85_WORDS, ...BATCH86_WORDS, ...BATCH87_WORDS, ...BATCH88_WORDS, ...BATCH89_WORDS, ...BATCH90_WORDS, ...BATCH91_WORDS, ...BATCH92_WORDS, ...BATCH93_WORDS, ...BATCH94_WORDS, ...BATCH95_WORDS, ...BATCH96_WORDS, ...BATCH97_WORDS, ...BATCH98_WORDS, ...BATCH99_WORDS, ...BATCH100_WORDS, ...BATCH101_WORDS, ...BATCH102_WORDS, ...BATCH103_WORDS, ...BATCH104_WORDS, ...BATCH105_WORDS, ...BATCH106_WORDS, ...BATCH107_WORDS, ...BATCH108_WORDS, ...BATCH109_WORDS, ...BATCH110_WORDS, ...BATCH111_WORDS, ...BATCH112_WORDS, ...BATCH113_WORDS, ...BATCH114_WORDS, ...BATCH115_WORDS, ...BATCH116_WORDS, ...BATCH117_WORDS, ...BATCH118_WORDS, ...BATCH119_WORDS, ...BATCH120_WORDS, ...BATCH121_WORDS, ...BATCH122_WORDS, ...BATCH123_WORDS, ...BATCH124_WORDS, ...BATCH125_WORDS, ...BATCH126_WORDS, ...BATCH127_WORDS, ...BATCH128_WORDS, ...BATCH129_WORDS, ...BATCH130_WORDS, ...BATCH131_WORDS, ...BATCH132_WORDS, ...BATCH133_WORDS, ...BATCH134_WORDS, ...BATCH135_WORDS, ...BATCH136_WORDS, ...BATCH137_WORDS, ...BATCH138_WORDS, ...BATCH139_WORDS, ...BATCH140_WORDS, ...BATCH141_WORDS, ...BATCH142_WORDS, ...BATCH143_WORDS, ...BATCH144_WORDS, ...BATCH145_WORDS, ...BATCH146_WORDS, ...BATCH147_WORDS, ...BATCH148_WORDS, ...BATCH149_WORDS, ...BATCH150_WORDS, ...BATCH151_WORDS, ...BATCH152_WORDS, ...BATCH153_WORDS, ...BATCH154_WORDS, ...BATCH155_WORDS, ...BATCH156_WORDS, ...BATCH157_WORDS, ...BATCH158_WORDS, ...BATCH159_WORDS, ...BATCH160_WORDS, ...BATCH161_WORDS, ...BATCH162_WORDS, ...BATCH163_WORDS, ...BATCH164_WORDS, ...BATCH165_WORDS, ...BATCH166_WORDS, ...BATCH167_WORDS, ...BATCH168_WORDS, ...BATCH169_WORDS, ...BATCH170_WORDS, ...BATCH171_WORDS, ...BATCH172_WORDS, ...BATCH173_WORDS, ...BATCH174_WORDS, ...BATCH175_WORDS, ...BATCH176_WORDS, ...BATCH177_WORDS, ...BATCH178_WORDS, ...BATCH179_WORDS, ...BATCH180_WORDS, ...BATCH181_WORDS, ...BATCH182_WORDS, ...BATCH183_WORDS, ...BATCH184_WORDS, ...BATCH185_WORDS, ...BATCH186_WORDS, ...BATCH187_WORDS, ...BATCH188_WORDS, ...BATCH189_WORDS, ...BATCH190_WORDS, ...BATCH191_WORDS, ...BATCH192_WORDS, ...BATCH193_WORDS, ...BATCH194_WORDS, ...BATCH195_WORDS, ...BATCH196_WORDS, ...BATCH197_WORDS, ...BATCH198_WORDS, ...BATCH199_WORDS, ...BATCH200_WORDS, ...BATCH201_WORDS, ...BATCH202_WORDS, ...BATCH203_WORDS, ...BATCH204_WORDS, ...BATCH205_WORDS, ...BATCH206_WORDS, ...BATCH207_WORDS, ...BATCH208_WORDS, ...BATCH209_WORDS, ...BATCH210_WORDS, ...BATCH211_WORDS, ...BATCH212_WORDS, ...BATCH213_WORDS, ...BATCH214_WORDS, ...BATCH215_WORDS, ...BATCH216_WORDS, ...BATCH217_WORDS, ...BATCH218_WORDS, ...BATCH219_WORDS, ...BATCH220_WORDS, ...BATCH221_WORDS, ...BATCH222_WORDS, ...BATCH223_WORDS, ...BATCH224_WORDS, ...BATCH225_WORDS, ...BATCH226_WORDS, ...BATCH227_WORDS, ...BATCH228_WORDS, ...BATCH229_WORDS, ...BATCH230_WORDS, ...BATCH231_WORDS, ...BATCH232_WORDS, ...BATCH233_WORDS, ...BATCH234_WORDS, ...BATCH235_WORDS, ...BATCH236_WORDS, ...BATCH237_WORDS, ...BATCH238_WORDS, ...BATCH239_WORDS, ...BATCH240_WORDS, ...BATCH241_WORDS, ...BATCH242_WORDS, ...BATCH243_WORDS, ...BATCH244_WORDS, ...BATCH245_WORDS, ...BATCH246_WORDS, ...BATCH247_WORDS, ...BATCH248_WORDS, ...BATCH249_WORDS, ...BATCH250_WORDS, ...BATCH251_WORDS, ...BATCH252_WORDS, ...BATCH253_WORDS, ...BATCH254_WORDS].map((w) => w.toLowerCase())),
    );
    for (const w of [...STEP3_VERIFIED_WORDS, ...BATCH02_WORDS, ...BATCH03_WORDS, ...BATCH04_WORDS, ...BATCH05_WORDS, ...BATCH06_WORDS, ...BATCH07_WORDS, ...BATCH08_WORDS, ...BATCH09_WORDS, ...BATCH10_WORDS, ...BATCH11_WORDS, ...BATCH12_WORDS, ...BATCH13_WORDS, ...BATCH14_WORDS, ...BATCH15_WORDS, ...BATCH16_WORDS, ...BATCH17_WORDS, ...BATCH18_WORDS, ...BATCH19_WORDS, ...BATCH20_WORDS, ...BATCH21_WORDS, ...BATCH22_WORDS, ...BATCH23_WORDS, ...BATCH24_WORDS, ...BATCH25_WORDS, ...BATCH26_WORDS, ...BATCH27_WORDS, ...BATCH28_WORDS, ...BATCH29_WORDS, ...BATCH30_WORDS, ...BATCH31_WORDS, ...BATCH32_WORDS, ...BATCH33_WORDS, ...BATCH34_WORDS, ...BATCH35_WORDS, ...BATCH36_WORDS, ...BATCH37_WORDS, ...BATCH38_WORDS, ...BATCH39_WORDS, ...BATCH40_WORDS, ...BATCH41_WORDS, ...BATCH42_WORDS, ...BATCH43_WORDS, ...BATCH44_WORDS, ...BATCH45_WORDS, ...BATCH46_WORDS, ...BATCH47_WORDS, ...BATCH48_WORDS, ...BATCH49_WORDS, ...BATCH50_WORDS, ...BATCH51_WORDS, ...BATCH52_WORDS, ...BATCH53_WORDS, ...BATCH54_WORDS, ...BATCH55_WORDS, ...BATCH56_WORDS, ...BATCH57_WORDS, ...BATCH58_WORDS, ...BATCH59_WORDS, ...BATCH60_WORDS, ...BATCH61_WORDS, ...BATCH62_WORDS, ...BATCH63_WORDS, ...BATCH64_WORDS, ...BATCH65_WORDS, ...BATCH66_WORDS, ...BATCH67_WORDS, ...BATCH68_WORDS, ...BATCH69_WORDS, ...BATCH70_WORDS, ...BATCH71_WORDS, ...BATCH72_WORDS, ...BATCH73_WORDS, ...BATCH74_WORDS, ...BATCH75_WORDS, ...BATCH76_WORDS, ...BATCH77_WORDS, ...BATCH78_WORDS, ...BATCH79_WORDS, ...BATCH80_WORDS, ...BATCH81_WORDS, ...BATCH82_WORDS, ...BATCH83_WORDS, ...BATCH84_WORDS, ...BATCH85_WORDS, ...BATCH86_WORDS, ...BATCH87_WORDS, ...BATCH88_WORDS, ...BATCH89_WORDS, ...BATCH90_WORDS, ...BATCH91_WORDS, ...BATCH92_WORDS, ...BATCH93_WORDS, ...BATCH94_WORDS, ...BATCH95_WORDS, ...BATCH96_WORDS, ...BATCH97_WORDS, ...BATCH98_WORDS, ...BATCH99_WORDS, ...BATCH100_WORDS, ...BATCH101_WORDS, ...BATCH102_WORDS, ...BATCH103_WORDS, ...BATCH104_WORDS, ...BATCH105_WORDS, ...BATCH106_WORDS, ...BATCH107_WORDS, ...BATCH108_WORDS, ...BATCH109_WORDS, ...BATCH110_WORDS, ...BATCH111_WORDS, ...BATCH112_WORDS, ...BATCH113_WORDS, ...BATCH114_WORDS, ...BATCH115_WORDS, ...BATCH116_WORDS, ...BATCH117_WORDS, ...BATCH118_WORDS, ...BATCH119_WORDS, ...BATCH120_WORDS, ...BATCH121_WORDS, ...BATCH122_WORDS, ...BATCH123_WORDS, ...BATCH124_WORDS, ...BATCH125_WORDS, ...BATCH126_WORDS, ...BATCH127_WORDS, ...BATCH128_WORDS, ...BATCH129_WORDS, ...BATCH130_WORDS, ...BATCH131_WORDS, ...BATCH132_WORDS, ...BATCH133_WORDS, ...BATCH134_WORDS, ...BATCH135_WORDS, ...BATCH136_WORDS, ...BATCH137_WORDS, ...BATCH138_WORDS, ...BATCH139_WORDS, ...BATCH140_WORDS, ...BATCH141_WORDS, ...BATCH142_WORDS, ...BATCH143_WORDS, ...BATCH144_WORDS, ...BATCH145_WORDS, ...BATCH146_WORDS, ...BATCH147_WORDS, ...BATCH148_WORDS, ...BATCH149_WORDS, ...BATCH150_WORDS, ...BATCH151_WORDS, ...BATCH152_WORDS, ...BATCH153_WORDS, ...BATCH154_WORDS, ...BATCH155_WORDS, ...BATCH156_WORDS, ...BATCH157_WORDS, ...BATCH158_WORDS, ...BATCH159_WORDS, ...BATCH160_WORDS, ...BATCH161_WORDS, ...BATCH162_WORDS, ...BATCH163_WORDS, ...BATCH164_WORDS, ...BATCH165_WORDS, ...BATCH166_WORDS, ...BATCH167_WORDS, ...BATCH168_WORDS, ...BATCH169_WORDS, ...BATCH170_WORDS, ...BATCH171_WORDS, ...BATCH172_WORDS, ...BATCH173_WORDS, ...BATCH174_WORDS, ...BATCH175_WORDS, ...BATCH176_WORDS, ...BATCH177_WORDS, ...BATCH178_WORDS, ...BATCH179_WORDS, ...BATCH180_WORDS, ...BATCH181_WORDS, ...BATCH182_WORDS, ...BATCH183_WORDS, ...BATCH184_WORDS, ...BATCH185_WORDS, ...BATCH186_WORDS, ...BATCH187_WORDS, ...BATCH188_WORDS, ...BATCH189_WORDS, ...BATCH190_WORDS, ...BATCH191_WORDS, ...BATCH192_WORDS, ...BATCH193_WORDS, ...BATCH194_WORDS, ...BATCH195_WORDS, ...BATCH196_WORDS, ...BATCH197_WORDS, ...BATCH198_WORDS, ...BATCH199_WORDS, ...BATCH200_WORDS, ...BATCH201_WORDS, ...BATCH202_WORDS, ...BATCH203_WORDS, ...BATCH204_WORDS, ...BATCH205_WORDS, ...BATCH206_WORDS, ...BATCH207_WORDS, ...BATCH208_WORDS, ...BATCH209_WORDS, ...BATCH210_WORDS, ...BATCH211_WORDS, ...BATCH212_WORDS, ...BATCH213_WORDS, ...BATCH214_WORDS, ...BATCH215_WORDS, ...BATCH216_WORDS, ...BATCH217_WORDS, ...BATCH218_WORDS, ...BATCH219_WORDS, ...BATCH220_WORDS, ...BATCH221_WORDS, ...BATCH222_WORDS, ...BATCH223_WORDS, ...BATCH224_WORDS, ...BATCH225_WORDS, ...BATCH226_WORDS, ...BATCH227_WORDS, ...BATCH228_WORDS, ...BATCH229_WORDS, ...BATCH230_WORDS, ...BATCH231_WORDS, ...BATCH232_WORDS, ...BATCH233_WORDS, ...BATCH234_WORDS, ...BATCH235_WORDS, ...BATCH236_WORDS, ...BATCH237_WORDS, ...BATCH238_WORDS, ...BATCH239_WORDS, ...BATCH240_WORDS, ...BATCH241_WORDS, ...BATCH242_WORDS, ...BATCH243_WORDS, ...BATCH244_WORDS, ...BATCH245_WORDS, ...BATCH246_WORDS, ...BATCH247_WORDS, ...BATCH248_WORDS, ...BATCH249_WORDS, ...BATCH250_WORDS, ...BATCH251_WORDS, ...BATCH252_WORDS, ...BATCH253_WORDS, ...BATCH254_WORDS]) {
      expect(bnExampleRecordFor(w)).toBeDefined();
    }
  });

  it('the 292 remaining verified words have no record yet (known gap)', () => {
    // Batch 03 verified 304 batch-02 words, batch 04 verified 9
    // batch-03 words, batch 05 verified 28 batch-04 words, batch 06
    // verified 34 batch-05 COCA words and batch 07 verified 23
    // batch-06 BNC words on 1 Dec 2026; their Bangla
    // example translations are not recorded yet — except 'abandon',
    // the only one of the 25 batch-02 words that was in the verified
    // set (bn-examples-batch-02, 7 Dec 2026), and 'accountant',
    // the only one of the 25 batch-17 words that was in the verified
    // set (bn-examples-batch-17, 7 Dec 2026, ranking push batch 15),
    // and 'activate' and 'advertisement', the only two of the 25
    // batch-18 words that were in the verified set
    // (bn-examples-batch-18, 7 Dec 2026, ranking push batch 16),
    // and 'ambassador' and 'angle', the only two of the 25
    // batch-19 words that were in the verified set
    // (bn-examples-batch-19, 7 Dec 2026, ranking push batch 17),
    // and 'assault' and 'avoid', the only two of the 25
    // batch-21 words that were in the verified set
    // (bn-examples-batch-21, 7 Dec 2026, ranking push batch 19),
    // and 'ballet', 'battlefield' and 'beer', the only three of the 25
    // batch-22 words that were in the verified set
    // (bn-examples-batch-22, 7 Dec 2026, ranking push batch 20),
    // and 'betray' and 'brave', the only two of the 25
    // batch-23 words that were in the verified set
    // (bn-examples-batch-23, 7 Dec 2026, ranking push batch 21),
    // and 'bride', 'broadcast', 'bureaucracy', 'canal',
    // 'capitalism', 'carbon' and 'carpet', the only seven of the 25
    // batch-24 words that were in the verified set
    // (bn-examples-batch-24, 7 Dec 2026, ranking push batch 22),
    // and 'cash', 'castle' and 'cell', the only three of the 25
    // batch-25 words that were in the verified set
    // (bn-examples-batch-25, 7 Dec 2026, ranking push batch 23),
    // and 'circle' and 'citizen', the only two of the 25
    // batch-26 words that were in the verified set
    // (bn-examples-batch-26, 7 Dec 2026, ranking push batch 24),
    // and 'colleague', 'command' and 'companion', the only three of the 25
    // batch-27 words that were in the verified set
    // (bn-examples-batch-27, 7 Dec 2026, ranking push batch 25),
    // and 'comparison', 'composition' and 'concept', the only three of the 25
    // batch-28 words that were in the verified set
    // (bn-examples-batch-28, 7 Dec 2026, ranking push batch 26),
    // and 'condition' and 'conscience', the only two of the 25
    // batch-29 words that were in the verified set
    // (bn-examples-batch-29, 7 Dec 2026, ranking push batch 27),
    // and 'construction', the only one of the 25
    // batch-30 words that was in the verified set
    // (bn-examples-batch-30, 7 Dec 2026, ranking push batch 28),
    // and 'cross' and 'culture', the only two of the 25
    // batch-31 words that were in the verified set
    // (bn-examples-batch-31, 8 Dec 2026, ranking push batch 29),
    // and 'dead', the only one of the 25
    // batch-32 words that was in the verified set
    // (bn-examples-batch-32, 8 Dec 2026, ranking push batch 30),
    // and 'democracy', the only one of the 25
    // batch-33 words that was in the verified set
    // (bn-examples-batch-33, 8 Dec 2026, ranking push batch 31),
    // and 'diagram' and 'dimension', the only two of the 25
    // batch-34 words that were in the verified set
    // (bn-examples-batch-34, 8 Dec 2026, ranking push batch 32),
    // and 'dish' and 'district', the only two of the 25
    // batch-35 words that were in the verified set
    // (bn-examples-batch-35, 8 Dec 2026, ranking push batch 33),
    // and 'draft' and 'editor', the only two of the 25
    // batch-36 words that were in the verified set
    // (bn-examples-batch-36, 8 Dec 2026, ranking push batch 34).
    // None of batch-37's 25 words is in the verified set
    // (bn-examples-batch-37, 8 Dec 2026, ranking push batch 35) —
    // checked before running vitest; the remaining count stays 354.
    // And 'enterprise', the only one of the 25
    // batch-38 words that was in the verified set
    // (bn-examples-batch-38, 8 Dec 2026, ranking push batch 36) —
    // checked before running vitest; the remaining count drops 354 -> 353.
    // And 'excitement', 'exile', 'experiment' and 'explanation', four
    // of the 25 batch-39 words that were in the verified set
    // (bn-examples-batch-39, 8 Dec 2026, ranking push batch 37) —
    // checked before running vitest; the remaining count drops 353 -> 349.
    // And 'explosion', 'faith' and 'feather', three
    // of the 25 batch-40 words that were in the verified set
    // (bn-examples-batch-40, 8 Dec 2026, ranking push batch 38) —
    // checked before running vitest; the remaining count drops 349 -> 346.
    // And 'fever', 'flow' and 'force', three
    // of the 25 batch-41 words that were in the verified set
    // (bn-examples-batch-41, 8 Dec 2026, ranking push batch 39) —
    // checked before running vitest; the remaining count drops 346 -> 343.
    // None of batch-42's 25 words is in the verified set
    // (bn-examples-batch-42, 8 Dec 2026, ranking push batch 40) —
    // checked before running vitest; the remaining count stays 343.
    // And 'gene' and 'grain', the only two of the 25
    // batch-43 words that were in the verified set
    // (bn-examples-batch-43, 8 Dec 2026, ranking push batch 41) —
    // checked before running vitest; the remaining count drops 343 -> 341.
    // And 'guilt' and 'guitar', the only two of the 25
    // batch-44 words that were in the verified set
    // (bn-examples-batch-44, 8 Dec 2026, ranking push batch 42) —
    // checked before running vitest; the remaining count drops 341 -> 339.
    // And 'hunger', the only one of the 25
    // batch-45 words that was in the verified set
    // (bn-examples-batch-45, 8 Dec 2026, ranking push batch 43) —
    // checked before running vitest; the remaining count drops 339 -> 338.
    // And 'imagination', the only one of the 25
    // batch-46 words that was in the verified set
    // (bn-examples-batch-46, 8 Dec 2026, ranking push batch 44) —
    // checked before running vitest; the remaining count drops 338 -> 337.
    // And 'inflation' and 'influence', the only two of the 25
    // batch-47 words that were in the verified set
    // (bn-examples-batch-47, 8 Dec 2026, ranking push batch 45) —
    // checked before running vitest; the remaining count drops 337 -> 335.
    // And 'insect', 'instead', 'intelligence' and 'intelligent', the
    // only four of the 25 batch-48 words that were in the verified set
    // (bn-examples-batch-48, 8 Dec 2026, ranking push batch 46) —
    // checked before running vitest; the remaining count drops 335 -> 331.
    // And 'interview', 'invade' and 'invasion', the only three of the 25
    // batch-49 words that were in the verified set
    // (bn-examples-batch-49, 8 Dec 2026, ranking push batch 47) —
    // checked before running vitest; the remaining count drops 331 -> 328.
    // And 'joy', 'juice', 'kingdom', 'laboratory', 'ladder' and
    // 'landscape', the only six of the 25 batch-50 words that were in
    // the verified set (bn-examples-batch-50, 8 Dec 2026, ranking push
    // batch 48) — checked before running vitest; the remaining count
    // drops 328 -> 322.
    // And 'liberation', 'literature' and 'location', the only three
    // of the 25 batch-51 words that were in the verified set
    // (bn-examples-batch-51, 8 Dec 2026, ranking push batch 49) —
    // checked before running vitest; the remaining count drops
    // 322 -> 319.
    // And 'magic' and 'mask', the only two
    // of the 25 batch-52 words that were in the verified set
    // (bn-examples-batch-52, 8 Dec 2026, ranking push batch 50) —
    // checked before running vitest; the remaining count drops
    // 319 -> 317.
    // And 'method' and 'morality', the only two
    // of the 25 batch-53 words that were in the verified set
    // (bn-examples-batch-53, 8 Dec 2026, ranking push batch 51) —
    // checked before running vitest; the remaining count drops
    // 317 -> 315.
    // And 'movie' and 'muscle', the only two
    // of the 25 batch-54 words that were in the verified set
    // (bn-examples-batch-54, 8 Dec 2026, ranking push batch 52) —
    // checked before running vitest; the remaining count drops
    // 315 -> 313.
    // And 'network' and 'nut', the only two
    // of the 25 batch-55 words that were in the verified set
    // (bn-examples-batch-55, 10 Dec 2026, ranking push batch 53) —
    // checked before running vitest; the remaining count drops
    // 313 -> 311.
    // And 'offspring' and 'opposition', the only two
    // of the 25 batch-56 words that were in the verified set
    // (bn-examples-batch-56, 10 Dec 2026, ranking push batch 54) —
    // checked before running vitest; the remaining count drops
    // 311 -> 309.
    // And 'painter', 'paragraph', 'partial' and 'particular',
    // the only four of the 25 batch-57 words that were in the
    // verified set (bn-examples-batch-57, 10 Dec 2026, ranking
    // push batch 55) — checked before running vitest; the
    // remaining count drops 309 -> 305.
    // And 'philosophy', the only one of the 25 batch-58 words
    // that was in the verified set (bn-examples-batch-58,
    // 10 Dec 2026, ranking push batch 56) — checked before
    // running vitest; the remaining count drops 305 -> 304.
    // And 'piece', 'plate' and 'population', the only three
    // of the 25 batch-59 words that were in the verified set
    // (bn-examples-batch-59, 11 Dec 2026, ranking push
    // batch 57) — checked before running vitest; the
    // remaining count drops 304 -> 301.
    // And 'pound', 'pray' and 'prediction', the only three
    // of the 25 batch-60 words that were in the verified set
    // (bn-examples-batch-60, 11 Dec 2026, ranking push
    // batch 58) — checked before running vitest; the
    // remaining count drops 301 -> 298.
    // And 'priest', the only one of the 25 batch-61 words
    // that was in the verified set (bn-examples-batch-61,
    // 11 Dec 2026, ranking push batch 59) — checked before
    // running vitest; the remaining count drops 298 -> 297.
    // And 'proposal' and 'prove', the only two of the 25
    // batch-62 words that were in the verified set
    // (bn-examples-batch-62, 11 Dec 2026, ranking push
    // batch 60) — checked before running vitest; the
    // remaining count drops 297 -> 295.
    // And 'railway' and 'rebellion', the only two of the 25
    // batch-63 words that were in the verified set
    // (bn-examples-batch-63, 11 Dec 2026, ranking push
    // batch 61) — checked before running vitest; the
    // remaining count drops 295 -> 293.
    // And 'reply', the only one of the 25
    // batch-64 words that were in the verified set
    // (bn-examples-batch-64, 11 Dec 2026, ranking push
    // batch 62) — checked before running vitest; the
    // remaining count drops 293 -> 292.
    // None of the 25 batch-65 words is in the verified set
    // (bn-examples-batch-65, 11 Dec 2026, ranking push
    // batch 63) — checked before running vitest; the
    // remaining count stays 292.
    // And 'risk', the only one of the 25
    // batch-66 words that were in the verified set
    // (bn-examples-batch-66, 11 Dec 2026, ranking push
    // batch 64) — checked before running vitest; the
    // remaining count drops 292 -> 291.
    // And 'sculpture' and 'senator', two of the 25
    // batch-67 words that were in the verified set
    // (bn-examples-batch-67, 11 Dec 2026, ranking push
    // batch 65) — checked before running vitest; the
    // remaining count drops 291 -> 289.
    // And 'shell' and 'shore', two of the 25
    // batch-68 words that were in the verified set
    // (bn-examples-batch-68, 11 Dec 2026, ranking push
    // batch 66) — checked before running vitest; the
    // remaining count drops 289 -> 287.
    // None of batch-69's 25 is in the verified set
    // (bn-examples-batch-69, 12 Dec 2026, ranking push
    // batch 67) — checked before running vitest; the
    // remaining count stays 287.
    // And 'spy', one of the 25 batch-70 words that was in
    // the verified set (bn-examples-batch-70, 12 Dec 2026,
    // ranking push batch 68) — checked before running
    // vitest; the remaining count drops 287 -> 286.
    // And 'substance' of batch-71 (12 Dec 2026, ranking push
    // batch 69) — remaining count drops 286 -> 285.
    // And 'summit', 'supply', 'symptom' of batch-72 (12 Dec 2026,
    // ranking push batch 70) — remaining drops 285 -> 282.
    // And 'territory', 'terrorism', 'terrorist' of batch-73 (12 Dec 2026,
    // ranking push batch 71) — remaining drops 282 -> 279.
    // And 'throat', 'thumb', 'tourist' of batch-74 (12 Dec 2026,
    // ranking push batch 72) — remaining drops 279 -> 276.
    // And 'trap', 'trauma', 'treaty', 'uncle' of batch-75 (12 Dec 2026,
    // ranking push batch 73) — remaining drops 276 -> 272.
    // And 'unemployment' of batch-76 (12 Dec 2026, ranking push
    // batch 74) — remaining drops 272 -> 271.
    // And 'vehicle' of batch-77 (12 Dec 2026, ranking push
    // batch 75) — remaining drops 271 -> 270.
    // And 'waiter', 'weapon' of batch-78 (12 Dec 2026, ranking push
    // batch 76) — remaining drops 270 -> 268.
    // And 'workshop', 'wound', 'disk' of batch-79 (12 Dec 2026,
    // ranking push batch 77) — remaining drops 268 -> 265.
    // None of batch-80 (12 Dec 2026, ranking push batch 78) is in
    // the verified set — remaining stays 265.
    // And 'sperm', 'triangle' of batch-81 (12 Dec 2026, ranking
    // push batch 79) — remaining drops 265 -> 263.
    // None of batch-82 (12 Dec 2026, ranking push batch 80) is in
    // the verified set — remaining stays 263.
    // And 'foolish', 'maid' of batch-83 (12 Dec 2026, ranking
    // push batch 81) — remaining drops 263 -> 261.
    // None of batch-84..99 (12 Dec 2026, ranking push batches
    // 82-97) is in the verified set — remaining stays 261.
    // And 'administrative', 'alcohol', 'analyst' of batch-100
    // (12 Dec 2026, ranking push batch 98) — remaining drops 261 -> 258.
    // Three of batch-101 (12 Dec 2026, ranking push batch 99)
    // are in the verified set — remaining drops 258 -> 255.
    // Two of batch-102 (12 Dec 2026, ranking push batch 100)
    // are in the verified set — remaining drops 255 -> 253.
    // Two of batch-103 (12 Dec 2026, ranking push batch 101)
    // are in the verified set — remaining drops 253 -> 251.
    // Five of batch-104 (12 Dec 2026, ranking push batch 102)
    // are in the verified set — remaining drops 251 -> 246.
    // Four of batch-105 (12 Dec 2026, ranking push batch 103)
    // are in the verified set — remaining drops 246 -> 242.
    // None of batch-20's 25 words is in the verified set
    // (bn-examples-batch-20, 7 Dec 2026, ranking push batch 18) —
    // the remaining count drops 385 -> 378.
    // The page must show no translation for them, never an invented one.
    // 'epidemic' and 'founder' of batch-165 (14 Dec 2026,
    // dictionary batch 163) are in the verified set —
    // remaining drops 117 -> 115.
    // 'infrastructure' and 'kidney' of batch-167 (14 Dec 2026,
    // dictionary batch 165) are in the verified set —
    // remaining drops 115 -> 113.
    // 'married' of batch-168 (14 Dec 2026, dictionary batch 166)
    // is in the verified set — remaining drops 113 -> 112.
    // 'vowel' and 'alley' of batch-184 (14 Dec 2026, dictionary
    // batch 182) are in the verified set — remaining drops 97 -> 95.
    // 'candy' and 'colonel' of batch-185 (14 Dec 2026, dictionary
    // batch 183) are in the verified set — remaining drops 95 -> 93.
    expect(VERIFIED_WORDS).toHaveLength(498);
    const remainingWords = VERIFIED_WORDS.filter(
      (w) =>
        !STEP3_VERIFIED_WORDS.includes(w) &&
        !BATCH02_WORDS.includes(w) &&
        !BATCH17_WORDS.includes(w) &&
        !BATCH18_WORDS.includes(w) &&
        !BATCH19_WORDS.includes(w) &&
        !BATCH21_WORDS.includes(w) &&
        !BATCH22_WORDS.includes(w) &&
        !BATCH23_WORDS.includes(w) &&
        !BATCH24_WORDS.includes(w) &&
        !BATCH25_WORDS.includes(w) &&
        !BATCH26_WORDS.includes(w) &&
        !BATCH27_WORDS.includes(w) &&
        !BATCH28_WORDS.includes(w) &&
        !BATCH29_WORDS.includes(w) &&
        !BATCH30_WORDS.includes(w) &&
        !BATCH31_WORDS.includes(w) &&
        !BATCH32_WORDS.includes(w) &&
        !BATCH33_WORDS.includes(w) &&
        !BATCH34_WORDS.includes(w) &&
        !BATCH35_WORDS.includes(w) &&
        !BATCH36_WORDS.includes(w) &&
        !BATCH38_WORDS.includes(w) &&
        !BATCH39_WORDS.includes(w) &&
        !BATCH40_WORDS.includes(w) &&
        !BATCH41_WORDS.includes(w) &&
        !BATCH43_WORDS.includes(w) &&
        !BATCH44_WORDS.includes(w) &&
        !BATCH45_WORDS.includes(w) &&
        !BATCH46_WORDS.includes(w) &&
        !BATCH47_WORDS.includes(w) &&
        !BATCH48_WORDS.includes(w) &&
        !BATCH49_WORDS.includes(w) &&
        !BATCH50_WORDS.includes(w) &&
        !BATCH51_WORDS.includes(w) &&
        !BATCH52_WORDS.includes(w) &&
        !BATCH53_WORDS.includes(w) &&
        !BATCH54_WORDS.includes(w) &&
        !BATCH55_WORDS.includes(w) &&
        !BATCH56_WORDS.includes(w) &&
        !BATCH57_WORDS.includes(w) &&
        !BATCH58_WORDS.includes(w) &&
        !BATCH59_WORDS.includes(w) &&
        !BATCH60_WORDS.includes(w) &&
        !BATCH61_WORDS.includes(w) &&
        !BATCH62_WORDS.includes(w) &&
        !BATCH63_WORDS.includes(w) &&
        !BATCH64_WORDS.includes(w) &&
        !BATCH65_WORDS.includes(w) &&
        !BATCH66_WORDS.includes(w) &&
        !BATCH67_WORDS.includes(w) &&
        !BATCH68_WORDS.includes(w) &&
        !BATCH69_WORDS.includes(w) &&
        !BATCH70_WORDS.includes(w) &&
        !BATCH71_WORDS.includes(w) &&
        !BATCH72_WORDS.includes(w) &&
        !BATCH73_WORDS.includes(w) &&
        !BATCH74_WORDS.includes(w) &&
        !BATCH75_WORDS.includes(w) &&
        !BATCH76_WORDS.includes(w) &&
        !BATCH77_WORDS.includes(w) &&
        !BATCH78_WORDS.includes(w) &&
        !BATCH79_WORDS.includes(w) &&
        !BATCH80_WORDS.includes(w) &&
        !BATCH81_WORDS.includes(w) &&
        !BATCH82_WORDS.includes(w) &&
        !BATCH83_WORDS.includes(w) &&
        !BATCH84_WORDS.includes(w) &&
        !BATCH85_WORDS.includes(w) &&
        !BATCH86_WORDS.includes(w) &&
        !BATCH87_WORDS.includes(w) &&
        !BATCH88_WORDS.includes(w) &&
        !BATCH89_WORDS.includes(w) &&
        !BATCH90_WORDS.includes(w) &&
        !BATCH91_WORDS.includes(w) &&
        !BATCH92_WORDS.includes(w) &&
        !BATCH93_WORDS.includes(w) &&
        !BATCH94_WORDS.includes(w) &&
        !BATCH95_WORDS.includes(w) &&
        !BATCH96_WORDS.includes(w) &&
        !BATCH97_WORDS.includes(w) &&
        !BATCH98_WORDS.includes(w) &&
        !BATCH99_WORDS.includes(w) &&
        !BATCH100_WORDS.includes(w) &&
        !BATCH101_WORDS.includes(w) &&
        !BATCH102_WORDS.includes(w) &&
        !BATCH103_WORDS.includes(w) &&
        !BATCH104_WORDS.includes(w) &&
        !BATCH105_WORDS.includes(w) &&
        !BATCH106_WORDS.includes(w) &&
        !BATCH107_WORDS.includes(w) &&
        !BATCH108_WORDS.includes(w) &&
        !BATCH109_WORDS.includes(w) &&
        !BATCH110_WORDS.includes(w) &&
        !BATCH111_WORDS.includes(w) &&
        !BATCH112_WORDS.includes(w) &&
        !BATCH113_WORDS.includes(w) &&
        !BATCH114_WORDS.includes(w) &&
        !BATCH115_WORDS.includes(w) &&
        !BATCH116_WORDS.includes(w) &&
        !BATCH117_WORDS.includes(w) &&
        !BATCH118_WORDS.includes(w) &&
        !BATCH119_WORDS.includes(w) &&
        !BATCH120_WORDS.includes(w) &&
        !BATCH121_WORDS.includes(w) &&
        !BATCH122_WORDS.includes(w) &&
        !BATCH123_WORDS.includes(w) &&
        !BATCH124_WORDS.includes(w) &&
        !BATCH125_WORDS.includes(w) &&
        !BATCH126_WORDS.includes(w) &&
        !BATCH127_WORDS.includes(w) &&
        !BATCH128_WORDS.includes(w) &&
        !BATCH129_WORDS.includes(w) &&
        !BATCH130_WORDS.includes(w) &&
        !BATCH131_WORDS.includes(w) &&
        !BATCH132_WORDS.includes(w) &&
        !BATCH133_WORDS.includes(w) &&
        !BATCH134_WORDS.includes(w) &&
        !BATCH135_WORDS.includes(w) &&
        !BATCH136_WORDS.includes(w) &&
        !BATCH137_WORDS.includes(w) &&
        !BATCH138_WORDS.includes(w) &&
        !BATCH139_WORDS.includes(w) &&
        !BATCH140_WORDS.includes(w) &&
        !BATCH141_WORDS.includes(w) &&
        !BATCH142_WORDS.includes(w) &&
        !BATCH143_WORDS.includes(w) &&
        !BATCH144_WORDS.includes(w) &&
        !BATCH145_WORDS.includes(w) &&
        !BATCH146_WORDS.includes(w) &&
        !BATCH147_WORDS.includes(w) &&
        !BATCH148_WORDS.includes(w) &&
        !BATCH149_WORDS.includes(w) &&
        !BATCH150_WORDS.includes(w) &&
        !BATCH151_WORDS.includes(w) &&
        !BATCH152_WORDS.includes(w) &&
        !BATCH153_WORDS.includes(w) &&
        !BATCH154_WORDS.includes(w) &&
        !BATCH155_WORDS.includes(w) &&
        !BATCH156_WORDS.includes(w) &&
        !BATCH157_WORDS.includes(w) &&
        !BATCH158_WORDS.includes(w) &&
        !BATCH159_WORDS.includes(w) &&
        !BATCH160_WORDS.includes(w) &&
        !BATCH161_WORDS.includes(w) &&
        !BATCH162_WORDS.includes(w) &&
        !BATCH163_WORDS.includes(w) &&
        !BATCH164_WORDS.includes(w) &&
        !BATCH165_WORDS.includes(w) &&
        !BATCH166_WORDS.includes(w) &&
        !BATCH167_WORDS.includes(w) &&
        !BATCH168_WORDS.includes(w) &&
        !BATCH169_WORDS.includes(w) &&
        !BATCH170_WORDS.includes(w) &&
        !BATCH171_WORDS.includes(w) &&
        !BATCH172_WORDS.includes(w) &&
        !BATCH173_WORDS.includes(w) &&
        !BATCH174_WORDS.includes(w) &&
        !BATCH175_WORDS.includes(w) &&
        !BATCH176_WORDS.includes(w) &&
        !BATCH177_WORDS.includes(w) &&
        !BATCH178_WORDS.includes(w) &&
        !BATCH179_WORDS.includes(w) &&
        !BATCH180_WORDS.includes(w) &&
        !BATCH181_WORDS.includes(w) &&
        !BATCH182_WORDS.includes(w) &&
        !BATCH183_WORDS.includes(w) &&
        !BATCH184_WORDS.includes(w) &&
        !BATCH185_WORDS.includes(w) &&
        !BATCH186_WORDS.includes(w) &&
        !BATCH187_WORDS.includes(w) &&
        !BATCH188_WORDS.includes(w) &&
        !BATCH189_WORDS.includes(w) &&
        !BATCH190_WORDS.includes(w) &&
        !BATCH191_WORDS.includes(w) &&
        !BATCH192_WORDS.includes(w) &&
        !BATCH193_WORDS.includes(w) &&
        !BATCH194_WORDS.includes(w) &&
        !BATCH195_WORDS.includes(w) &&
        !BATCH196_WORDS.includes(w) &&
        !BATCH197_WORDS.includes(w) &&
        !BATCH198_WORDS.includes(w) &&
        !BATCH199_WORDS.includes(w) &&
        !BATCH200_WORDS.includes(w) &&
        !BATCH201_WORDS.includes(w) &&
        !BATCH202_WORDS.includes(w) &&
        !BATCH203_WORDS.includes(w) &&
        !BATCH204_WORDS.includes(w) &&
        !BATCH205_WORDS.includes(w) &&
        !BATCH206_WORDS.includes(w) &&
        !BATCH207_WORDS.includes(w) &&
        !BATCH208_WORDS.includes(w) &&
        !BATCH209_WORDS.includes(w) &&
        !BATCH210_WORDS.includes(w) &&
        !BATCH211_WORDS.includes(w) &&
        !BATCH212_WORDS.includes(w) &&
        !BATCH213_WORDS.includes(w) &&
        !BATCH214_WORDS.includes(w) &&
        !BATCH215_WORDS.includes(w) &&
        !BATCH216_WORDS.includes(w) &&
        !BATCH217_WORDS.includes(w) &&
        !BATCH218_WORDS.includes(w) &&
        !BATCH219_WORDS.includes(w) &&
        !BATCH220_WORDS.includes(w) &&
        !BATCH221_WORDS.includes(w) &&
        !BATCH222_WORDS.includes(w) &&
        !BATCH223_WORDS.includes(w) &&
        !BATCH224_WORDS.includes(w) &&
        !BATCH225_WORDS.includes(w) &&
        !BATCH226_WORDS.includes(w) &&
        !BATCH227_WORDS.includes(w) &&
        !BATCH228_WORDS.includes(w) &&
        !BATCH229_WORDS.includes(w) &&
        !BATCH230_WORDS.includes(w) &&
        !BATCH231_WORDS.includes(w) &&
        !BATCH232_WORDS.includes(w) &&
        !BATCH233_WORDS.includes(w) &&
        !BATCH234_WORDS.includes(w) &&
        !BATCH235_WORDS.includes(w) &&
        !BATCH236_WORDS.includes(w) &&
        !BATCH237_WORDS.includes(w) &&
        !BATCH238_WORDS.includes(w) &&
        !BATCH239_WORDS.includes(w) &&
        !BATCH240_WORDS.includes(w),
    );
    // 6 words of batch-186 (14 Dec 2026, dictionary batch 184) are in
    // the verified set — remaining drops 93 -> 87; 2 words of batch-187
    // (dictionary batch 185) — remaining drops 87 -> 85; 'jaw' and
    // 'marijuana' of batch-188 (dictionary batch 186) — drops 85 -> 83;
    // 'olive', 'pillow', 'porch' of batch-189 (dictionary batch 187)
    // — drops 83 -> 80; 'salmon', 'sensor', 'seventh', 'sidewalk' of
    // batch-190 (dictionary batch 188) — drops 80 -> 76; 'sixth',
    // 'sleeve', 'soviet', 'steak', 'thigh' of batch-191 (dictionary
    // batch 189) — drops 76 -> 71; 'amnesty' of batch-192 (dictionary
    // batch 190) — drops 71 -> 70; none of batch-193 (dictionary
    // batch 191) is in the verified set — remaining stays 70; none of
    // batch-194 (dictionary batch 192) either — remaining stays 70;
    // 'brake' and 'brass' of batch-195 (dictionary batch 193) are in
    // the verified set — remaining drops 70 -> 68; 'cathedral',
    // 'cheque', 'chord' of batch-196 (dictionary batch 194) are in
    // the verified set — remaining drops 68 -> 65; none of batch-197
    // (dictionary batch 195) is in the verified set — remaining stays 65; none of batch-198
    // (dictionary batch 196) either — remaining stays 65; none of batch-199
    // (dictionary batch 197) either — remaining stays 65; none of
    // batch-200/201/202 (dictionary batches 198/199/200) either —
    // remaining stays 65; 'herd' of batch-203 (dictionary batch 201)
    // is in the verified set — remaining drops 65 -> 64; batches
    // 204-213 (dictionary batches 202-211) drop it 64 -> 61;
    // 'supper' and 'tenth' of batch-214 (dictionary batch 212) are
    // in the verified set — remaining drops 61 -> 59; none of
    // batch-215 (dictionary batch 213) is in the verified set —
    // remaining stays 59; 'vaccine' of batch-216 (dictionary
    // batch 214) is in the verified set — remaining drops 59 -> 58;
    // 'suddenly' of batch-225 (dictionary batch 223) is in the
    // verified set — remaining drops 58 -> 57; 'acceleration' and
    // 'airplane' of batch-227 (dictionary batch 225) are in the
    // verified set — remaining drops 57 -> 55; 'color' of
    // batch-228 (dictionary batch 226) is in the verified
    // set — remaining drops 55 -> 54; 'eyebrow' of
    // batch-230 (dictionary batch 228) is in the verified
    // set — remaining drops 54 -> 53; 'forehead' and
    // 'fourth' of batch-231 (dictionary batch 229) are in
    // the verified set — remaining drops 53 -> 51; 'gospel' of
    // batch-232 (dictionary batch 230) is in the verified
    // set — remaining drops 51 -> 50; none of batch-233
    // (dictionary batch 231) is in the verified set —
    // remaining stays 50; 'makeup' of batch-234 (dictionary
    // batch 232) is in the verified set — remaining
    // drops 50 -> 49; none of batch-235 (dictionary batch 233)
    // or batch-236 (dictionary batch 234) is in the verified
    // set — remaining stays 49; 'rumor', 'socialism' and
    // 'sofa' of batch-237 (dictionary batch 235) are in the
    // verified set — remaining drops 49 -> 46; 'somewhere',
    // 'sunset' and 'sunshine' of batch-238 (dictionary
    // batch 236) are in the verified set — remaining
    // drops 46 -> 43; 'torch' of batch-239 (dictionary
    // batch 237) is in the verified set — remaining
    // drops 43 -> 42; none of batch-240 (dictionary
    // batch 238) is in the verified set — remaining stays 42.
    expect(remainingWords).toHaveLength(42);
    for (const w of remainingWords) {
      expect(bnExampleRecordFor(w)).toBeUndefined();
    }
  });

  it('every record translates the seed English example exactly', () => {
    for (const r of RECORDS) {
      expect(SEED_EXAMPLES.get(r.w.toLowerCase())).toBe(r.ex);
      expect(r.ex.length).toBeGreaterThan(0);
    }
  });

  it('every translation is non-empty Bangla, honestly labelled ai-translated', () => {
    for (const r of RECORDS) {
      expect(r.bn.trim().length).toBeGreaterThan(0);
      expect(r.bn).toMatch(/[\u0980-\u09FF]/);
      expect(r.status).toBe('ai-translated');
    }
    // Records rechecked in the 19 Dec 2026 sense pass carry
    // checkedAt 2026-12-19 instead of their batch date; records whose
    // example was corrected in the 20 Dec 2026 core-draft apply were
    // re-translated and carry checkedAt 2026-12-20.
    for (const r of BATCH_01_RECORDS) expect(['2026-12-01', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_02_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_03_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_04_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_05_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_06_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_07_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_08_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_23_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_26_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_27_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_28_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_29_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_30_RECORDS) expect(['2026-12-07', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_31_RECORDS) expect(['2026-12-08', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_32_RECORDS) expect(['2026-12-08', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_33_RECORDS) expect(['2026-12-08', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_34_RECORDS) expect(['2026-12-08', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
    for (const r of BATCH_35_RECORDS) expect(['2026-12-08', '2026-12-19', '2026-12-20']).toContain(r.checkedAt);
  });

  it('returns undefined for words outside the covered 200', () => {
    expect(bnExampleRecordFor('accomplish')).toBeUndefined();
        expect(bnExampleRecordFor('accumulate')).toBeUndefined();
    expect(bnExampleRecordFor('')).toBeUndefined();
  });

  it('looks up case-insensitively', () => {
    expect(bnExampleRecordFor('TIME')?.bn).toBe('এখন কয়টা বাজে?');
    expect(bnExampleRecordFor(' Time ')?.w).toBe('time');
  });
});
