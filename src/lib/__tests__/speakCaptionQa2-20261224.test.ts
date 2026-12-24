// Spoken/Caption QA lane 6, second pass (24 Dec 2026) — regressions.
// Defects: WordCatch used the undefined --border token (invisible
// board/chip borders), falling-word buttons were under 44px and a
// long word near the right edge was clipped by the board; its
// timer/lives had no spoken name. Exam options communicated the
// chosen answer by border colour only, were under 44px, and used
// named green/red. Caption cue rows all shared identical aria
// labels, so screen-reader users could not tell lines apart. Shop
// Equip/Take-off buttons were indistinguishable per item, the gems
// stat was a bare number, and the speak input focus outline was
// ~2:1 gold on the light card. Source-read style, as in
// speakCaptionQa20261224.test.ts.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p: string) => readFileSync(resolve(__dirname, p), 'utf8');
const CSS = read('../../index.css');
const CATCH = read('../../pages/speak/games/WordCatchGame.tsx');
const EXAM = read('../../pages/speak/SpeakExamPage.tsx');
const SHOP = read('../../pages/speak/SpeakShopPage.tsx');
const STATS = read('../../components/speak/SpeakStatsBar.tsx');
const CAPTION = read('../../pages/tools/CaptionMakerTool.tsx');

describe('word catch board', () => {
  it('uses defined theme tokens, not the undefined --border', () => {
    expect(CATCH).not.toContain('var(--border)');
    expect(CATCH).toContain("border: '2px solid var(--line-strong)'");
    expect(CATCH).toContain("border: '1px solid var(--amber-deep)'");
  });

  it('falling words are 44px and wrap inside the board at 390px', () => {
    expect(CATCH).toContain('minHeight: 44');
    expect(CATCH).toContain('maxWidth: `calc(${100 - w.x}% - 8px)`');
    expect(CATCH).toContain("overflowWrap: 'anywhere'");
  });

  it('timer and lives have a spoken name in the page language', () => {
    expect(CATCH).toContain('টি জীবন বাকি');
    expect(CATCH).toContain('lives left');
  });
});

describe('speak exam options', () => {
  it('chosen state is announced, target is 44px, colours are tokens', () => {
    expect(EXAM).toContain('aria-pressed={chosen === oi}');
    expect(EXAM).toContain('minHeight: 44');
    expect(EXAM).toContain("'2px solid var(--success)'");
    expect(EXAM).toContain("'2px solid var(--error)'");
    expect(EXAM).not.toContain('2px solid green');
    expect(EXAM).not.toContain('2px solid red');
  });
});

describe('caption cue rows', () => {
  it('every cue control names its line number, bn and en', () => {
    expect(CAPTION).toContain('Play from line ${ci + 1}');
    expect(CAPTION).toContain('Line ${ci + 1} start (seconds)');
    expect(CAPTION).toContain('Line ${ci + 1} end (seconds)');
    expect(CAPTION).toContain('Line ${ci + 1} caption text');
    expect(CAPTION).toContain('Delete line ${ci + 1}');
    expect(CAPTION).toContain('লাইন ${ci + 1} মুছুন');
    expect(CAPTION).not.toContain("en: 'Play from this line'");
  });
});

describe('shop and stats names', () => {
  it('equip/take-off buttons name the item', () => {
    expect(SHOP).toContain('`Equip ${item.nameEn}`');
    expect(SHOP).toContain('`Take off ${item.nameEn}`');
    expect(SHOP).toContain('${item.nameBn} পরান');
  });

  it('gems stat is not a bare number', () => {
    expect(STATS).toContain("{lang === 'bn' ? 'রত্ন' : 'gems'}");
  });
});

describe('speak input focus', () => {
  it('focus outline uses amber-deep (AA in both themes), not gold', () => {
    expect(CSS).toContain('.ev-speak-input:focus { outline: 2px solid var(--amber-deep);');
    expect(CSS).not.toContain('.ev-speak-input:focus { outline: 2px solid var(--amber);');
  });
});
