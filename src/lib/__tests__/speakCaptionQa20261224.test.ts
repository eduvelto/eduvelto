// Spoken/Caption QA lane (24 Dec 2026) — regression tests.
// Code-level audit of Eduvelto Speak (/bn/english-course,
// /en/english-course) + Caption Maker: touch targets under 44px,
// dark-mode forest borders (1.17:1), fixed-hex error reds, picked
// state at 2.25:1, iOS focus zoom from 15px inputs, English-only
// aria labels, caption word-button hit area, white-on-white brand
// title. Source-read style, matching the repo's other QA tests.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p: string) => readFileSync(resolve(__dirname, p), 'utf8');
const CSS = read('../../index.css');
const HUB = read('../../pages/speak/SpeakHubPage.tsx');
const CERT = read('../../pages/speak/SpeakCertificatePage.tsx');
const EXAM = read('../../pages/speak/SpeakExamPage.tsx');
const LESSON = read('../../pages/speak/SpeakLessonPage.tsx');
const SPEED = read('../../pages/speak/games/SpeedQuizGame.tsx');
const ADV = read('../../pages/speak/games/AdventurePathGame.tsx');
const QUEST = read('../../pages/speak/games/KnowledgeQuestGame.tsx');
const MITHU = read('../../components/speak/MithuMascot.tsx');
const BUILDER = read('../../components/english/SentenceBuilder.tsx');
const LISTEN = read('../../components/english/ListenButton.tsx');
const CAPTION = read('../../pages/tools/CaptionMakerTool.tsx');

describe('speak touch targets reach 44px', () => {
  it('listen, mic, builder, freeze and sound controls are 44px', () => {
    expect(CSS).toMatch(/\.ev-listen-btn \{[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-listen-btn--icon \{[^}]*min-width: 44px;[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-speak-sound-toggle \{[^}]*width: 44px;[^}]*height: 44px/);
    expect(CSS).toMatch(/\.ev-speak-see__btn \{[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-sentence-builder__word \{[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-sentence-builder__check, \.ev-sentence-builder__next \{[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-speak-freeze \{[^}]*min-height: 44px/);
    expect(CSS).toMatch(/\.ev-speak-tile \{[^}]*min-width: 44px/);
    expect(CSS).not.toMatch(/\.ev-speak-sound-toggle \{[^}]*38px/);
  });

  it('hub goal/notification buttons shrink-wrap instead of full-width rows', () => {
    expect(HUB).toContain("width: 'auto', textAlign: 'center'");
    expect(HUB).not.toContain("padding: '4px 10px'");
  });
});

describe('speak contrast', () => {
  it('dark mode redraws forest borders/fills in brand-green', () => {
    expect(CSS).toContain('html[data-theme="dark"] .ev-speak-tile,');
    expect(CSS).toMatch(/html\[data-theme="dark"\] \.ev-speak-progress__bar \{\s*background: var\(--brand-green\);/);
  });

  it('picked/hover state uses amber-deep, not 2.25:1 amber', () => {
    expect(CSS).toContain('.ev-speak-option--picked { border-color: var(--amber-deep);');
    expect(CSS).toContain('.ev-speak-match--picked { border-color: var(--amber-deep);');
  });

  it('no fixed-hex error red remains in speak pages', () => {
    for (const src of [HUB, CERT, EXAM, LESSON, SPEED]) {
      expect(src).not.toContain('#b3261e');
      expect(src).not.toContain('#b91c1c');
      expect(src).not.toContain('#c0392b');
    }
    expect(CERT).toContain("color: 'var(--error)'");
  });

  it('long lesson labels and dialogue wrap instead of overflowing', () => {
    expect(CSS).toMatch(/\.ev-speak-node__label \{[^}]*overflow-wrap: anywhere/);
    expect(CSS).toMatch(/\.ev-dialogue-text \{[^}]*min-width: 0; overflow-wrap: anywhere/);
  });
});

describe('speak i18n / aria', () => {
  it('game hearts are announced in the page language', () => {
    for (const src of [ADV, QUEST]) {
      expect(src).toContain('role="img"');
      expect(src).toContain('টি হার্ট বাকি');
      expect(src).not.toContain('aria-label={`${hearts} hearts`}');
    }
  });

  it('mascot and builder labels follow the page language', () => {
    expect(MITHU).toContain("lang === 'bn'");
    expect(MITHU).toContain('parrot friend');
    expect(BUILDER).not.toContain('aria-label="words"');
    expect(LISTEN).toContain('role="img"');
  });

  it('form inputs are 16px so iOS does not zoom on focus', () => {
    expect(HUB).toContain('fontSize: 16');
    expect(CERT).toContain('fontSize: 16');
  });
});

describe('caption maker', () => {
  it('inputs are 16px and sliders/silence rows reach 44px', () => {
    expect(CAPTION).toContain("fontSize: 16, background: 'var(--surface)'");
    expect(CAPTION).not.toContain('minHeight: 36');
    expect(CAPTION).toContain("width: 'min(220px, 72vw)', minHeight: 44");
  });

  it('cue word buttons have a real hit area and a spoken name', () => {
    expect(CAPTION).toContain("padding: '10px 4px', margin: '-6px 0'");
    expect(CAPTION).toContain('fix this word');
    expect(CAPTION).toContain("pointerEvents: 'none', overflowWrap: 'anywhere'");
  });

  it('brand title ink adapts to light brand colours, preview and export', () => {
    expect(CAPTION).toContain("captionTextNeedsOutline(brandColor) ? '#142b3b' : '#fff'");
    expect(CAPTION).toContain("captionTextNeedsOutline(snapBrandColor) ? '#142b3b' : '#ffffff'");
  });

  it('status boxes use theme tokens, not fixed light fills', () => {
    expect(CAPTION).not.toContain('#fffbeb');
    expect(CAPTION).not.toContain('#ecfdf5');
    expect(CAPTION).not.toContain('#fef2f2');
    expect(CAPTION).toContain("background: 'var(--error-bg)', color: 'var(--error-text)'");
  });

  it('honest accuracy copy stays and no no-upload claim appears', () => {
    expect(CAPTION).toContain('never 100%');
    expect(CAPTION.toLowerCase()).not.toContain('no upload');
    expect(CAPTION.toLowerCase()).not.toContain('never leaves');
  });
});
