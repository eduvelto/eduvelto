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

// Second sweep (same lane, later 24 Dec 2026): colour-only answer
// states in the games/placement/review/hub, indistinguishable
// repeated controls (shop buy, games Play, unit Start, per-unit
// certificate buttons, caption silence/download buttons), amber
// control borders at 2.04:1 and white-on-white option borders at
// 1.23:1, dark wrong-border 2.22:1 / locked-node text 2.24:1,
// flex overflow without minWidth:0, and caption style backgrounds
// that washed out over a bright frame (gold-pop text 3.14:1).
import { CAPTION_STYLES } from '../tools/captionMaker';

const ADVENTURE = read('../../pages/speak/games/AdventurePathGame.tsx');
const QUEST = read('../../pages/speak/games/KnowledgeQuestGame.tsx');
const LISTEN_CHOOSE = read('../../pages/speak/games/ListenChooseGame.tsx');
const SPEED = read('../../pages/speak/games/SpeedQuizGame.tsx');
const PLACEMENT = read('../../pages/speak/SpeakPlacementPage.tsx');
const REVIEW = read('../../pages/speak/SpeakReviewPage.tsx');
const HUB = read('../../pages/speak/SpeakHubPage.tsx');
const MATCHING = read('../../pages/speak/games/WordMatchingGame.tsx');
const GAMES = read('../../pages/speak/SpeakGamesPage.tsx');
const UNIT = read('../../pages/speak/SpeakUnitPage.tsx');
const CERT = read('../../pages/speak/SpeakCertificatePage.tsx');
const EXERCISE = read('../../components/speak/SpeakExercise.tsx');
const BUILDER = read('../../components/english/SentenceBuilder.tsx');
const UI = read('../../components/ui.tsx');

describe('answer states are not colour-only', () => {
  it.each([
    ['adventure', ADVENTURE],
    ['quest', QUEST],
    ['listen-choose', LISTEN_CHOOSE],
    ['speed', SPEED],
    ['placement', PLACEMENT],
    ['review', REVIEW],
    ['hub first-win', HUB],
  ])('%s options carry a visible mark and a spoken suffix', (_name, src) => {
    expect(src).toContain("' ✓'");
    expect(src).toContain("' ✗'");
    expect(src).toContain('সঠিক উত্তর');
    expect(src).toContain('আপনার উত্তর, ভুল');
  });

  it('matching announces pressed/matched and marks done pairs', () => {
    expect(MATCHING).toContain('aria-pressed={pickedLeft === en}');
    expect(MATCHING).toContain("{doneFor ? ' ✓' : ''}");
    expect(MATCHING).toContain('minWidth: 0');
  });
});

describe('repeated controls name their item', () => {
  it('shop buy, games play and unit start are distinguishable', () => {
    expect(SHOP).toContain('`Buy ${item.nameEn} (${item.cost} gems)`');
    expect(GAMES).toContain('ariaLabel={lang === \'bn\' ? `${g.titleBn} খেলো` : `Play ${g.titleEn}`}');
    expect(UNIT).toContain('`Start ${lesson.titleEn}`');
    expect(UI).toContain('aria-label={ariaLabel}');
  });

  it('certificate controls name their unit and errors announce', () => {
    expect(CERT).toContain('`Download ${title} certificate PDF`');
    expect(CERT).toContain('`Get my ${title} certificate`');
    expect(CERT).toContain('role="alert"');
    expect(CERT).toContain("boxSizing: 'border-box'");
  });

  it('caption silence and download buttons name their target', () => {
    expect(CAPTION).toContain('Play from silence ${i + 1}');
    expect(CAPTION).toContain('Keep silence ${i + 1} (do not cut)');
    expect(CAPTION).toContain('Download SRT caption file');
    expect(CAPTION).toContain('fileInputStyle');
  });

  it('listen icons and tiles name what they play/add', () => {
    expect(EXERCISE).toContain('labelEn={`Hear: ${opt}`}');
    expect(BUILDER).toContain('Take back ${words[i]}');
    expect(BUILDER).toContain('role="status"');
  });
});

describe('speak control borders meet non-text contrast', () => {
  it('amber boundaries use amber-deep, option boundaries use muted', () => {
    expect(CSS).toContain('border: 1px solid var(--amber-deep);');
    expect(CSS).toContain('.ev-speak-badge--on { border-color: var(--amber-deep);');
    expect(CSS).toContain('.ev-speak-board__stop--current { border-color: var(--amber-deep);');
    expect(CSS).toContain('border: 2px solid var(--muted);');
  });

  it('dark wrong border and locked node use AA twins', () => {
    expect(CSS).toContain('html[data-theme="dark"] .ev-speak-match--shake');
    expect(CSS).toContain('html[data-theme="dark"] .ev-speak-node--locked .ev-speak-node__circle');
  });
});

describe('caption style contrast over any frame', () => {
  const lum = (r: number, g: number, b: number) => {
    const f = (c: number) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ratio = (a: number[], b: number[]) => {
    const [hi, lo] = [lum(...(a as [number, number, number])), lum(...(b as [number, number, number]))]
      .sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  it('every boxed style keeps text >= 4.5:1 and highlight >= 3:1 on white and black frames', () => {
    for (const style of CAPTION_STYLES) {
      if (style.id === 'minimal' || style.id === 'outline') continue;
      const m = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(style.bg);
      expect(m, style.id).not.toBeNull();
      const bg = [Number(m![1]), Number(m![2]), Number(m![3])];
      const alpha = Number(m![4]);
      for (const frame of [[255, 255, 255], [0, 0, 0]]) {
        const eff = bg.map((v, i) => Math.round(v * alpha + frame[i] * (1 - alpha)));
        expect(ratio(parse(style.color), eff), `${style.id} text`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(parse(style.highlight), eff), `${style.id} highlight`).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
