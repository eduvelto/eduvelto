// Question Paper Generator — module split guard (audit fix, 5 Dec 2026).
//
// The ~986 KB CQ/academic catalogue lives in questionPaper.ts. The
// pricing constants live in qpgPricing.ts and the stream/class/subject
// taxonomy in qpgTaxonomy.ts. The eager path (HomePage →
// HomeQuestionMakerPanel → questionMakerInitialData, and RouteSeo →
// seo.ts) must import ONLY the two small modules — never
// questionPaper.ts — or the catalogue lands in the main bundle again
// (it did: the first split missed questionMakerInitialData and seo.ts,
// and the index chunk stayed 4.93 MB).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  QPG_GENERAL_CLASSES,
  qpgClassesFor,
  qpgSubjectsFor,
} from '../qpgTaxonomy';
import {
  QPG_FREE_MONTHLY_LIMIT,
  QPG_PRO_PER_PAPER_BDT,
  QPG_PRO_PLAN_AMOUNTS,
} from '../qpgPricing';
import {
  QPG_GENERAL_CLASSES as QPG_GENERAL_CLASSES_VIA_QP,
  QPG_PRO_PER_PAPER_BDT as QPG_PRO_PER_PAPER_BDT_VIA_QP,
  qpgSubjectsFor as qpgSubjectsForViaQp,
} from '../questionPaper';

describe('qpg split: taxonomy + pricing stay small and re-exported', () => {
  it('taxonomy values are intact', () => {
    expect(QPG_GENERAL_CLASSES).toHaveLength(13); // Classes 1–12 + BCS English (batch 3)
    expect(qpgClassesFor('general')).toHaveLength(13);
    const subjects = qpgSubjectsFor('general', 'class-9');
    expect(subjects.length).toBeGreaterThan(0);
    expect(subjects.map((s) => s.id)).toContain('math');
  });

  it('pricing values are intact', () => {
    expect(QPG_PRO_PER_PAPER_BDT).toBe(49);
    expect(QPG_FREE_MONTHLY_LIMIT).toBe(3);
    expect(QPG_PRO_PLAN_AMOUNTS['per-paper']).toBe(49);
  });

  it('questionPaper re-exports both modules (compat)', () => {
    expect(QPG_GENERAL_CLASSES_VIA_QP).toEqual(QPG_GENERAL_CLASSES);
    expect(QPG_PRO_PER_PAPER_BDT_VIA_QP).toBe(49);
    expect(qpgSubjectsForViaQp('general', 'class-9')).toEqual(
      qpgSubjectsFor('general', 'class-9'),
    );
  });
});

describe('qpg split: eager modules never import questionPaper', () => {
  // Any import of questionPaper.ts here pulls the ~986 KB catalogue
  // into the main bundle. The check matches the import specifier, not
  // the bare word (comments may mention the filename).
  const EAGER_FILES = [
    'src/lib/seo.ts',
    'src/lib/questionMakerInitialData.ts',
    'src/lib/qpgTaxonomy.ts',
    'src/lib/qpgPricing.ts',
    'src/pages/HomePage.tsx',
    'src/components/HomeQuestionMakerPanel.tsx',
  ];
  for (const rel of EAGER_FILES) {
    it(`${rel} does not import questionPaper`, () => {
      const text = readFileSync(resolve(__dirname, '../../..', rel), 'utf8');
      expect(text).not.toContain("from './questionPaper'");
      expect(text).not.toContain("from '../lib/questionPaper'");
      expect(text).not.toContain('from "./questionPaper"');
      expect(text).not.toContain('from "../lib/questionPaper"');
    });
  }
});
