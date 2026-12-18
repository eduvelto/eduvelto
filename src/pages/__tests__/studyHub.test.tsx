// Eduvelto — Study hub pilot (Phase 3.5, 18 Dec 2026): the hub
// reuses class/library/guides surfaces, /app/study is online-only
// reuse links, and the route is known to prerender + matcher + SEO.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import StudyHubPage from '../StudyHubPage';
import AppStudyPage, { appStudyLang } from '../app/AppStudyPage';
import { resolveRouteSeo } from '../../lib/seo';
import { PRERENDER_STATIC_PATHS } from '../../../scripts/prerender.mjs';
import { isKnownRoute } from '../../../functions/[[path]].js';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderStudy(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/study`}>
      <Routes>
        <Route path="/:lang/study" element={<StudyHubPage />} />
      </Routes>
    </StaticRouter>,
  );
}

describe('Study hub pilot (Phase 3.5)', () => {
  it('renders class, library, guides and English links (bn + en)', () => {
    const bn = renderStudy('bn');
    expect(bn).toContain('শ্রেণি অনুযায়ী পড়ুন');
    expect(bn).toContain('/bn/class/class-6-8');
    expect(bn).toContain('/bn/library');
    expect(bn).toContain('/bn/guides');
    expect(bn).toContain('/bn/english-course');
    expect(bn).not.toContain('শেখো, এগিয়ে যাও, স্বপ্ন গড়ো');
    const en = renderStudy('en');
    expect(en).toContain('Study by class');
    expect(en).toContain('/en/class/class-6-8');
    expect(en).toContain('Learn Without Limits, Grow Beyond Horizons.');
  });

  it('app study is simple online reuse links', () => {
    const html = renderToString(<AppStudyPage />);
    expect(html).toContain('href="/en/study"');
    expect(html).toContain('href="/en/class"');
    expect(html).toContain('internet connection is needed');
  });

  it('route is prerendered, matcher-known and has bn/en SEO', () => {
    expect(PRERENDER_STATIC_PATHS).toContain('/study');
    expect(isKnownRoute('/bn/study')).toBe(true);
    expect(isKnownRoute('/en/study')).toBe(true);
    expect(isKnownRoute('/study')).toBe(true);
    expect(isKnownRoute('/bn/study/nope')).toBe(false);
    expect(resolveRouteSeo('/bn/study')?.canonical).toBe('https://eduvelto.com/bn/study');
    expect(resolveRouteSeo('/en/study', 'en')?.canonical).toBe('https://eduvelto.com/en/study');
    expect(resolveRouteSeo('/bn/study')?.robots).toBeUndefined();
  });
});

// Phase 3.6 batch 1: ecosystem cross-links (study hub QM/exam/practice,
// app study dictionary/QM/exam/practice, shared strip excludes current).
import StudyEcosystemLinks from '../../components/StudyEcosystemLinks';

describe('Education Ecosystem batch 1 (Phase 3.6)', () => {
  it('study hub links practice, exam and question maker (bn + en)', () => {
    const bn = renderStudy('bn');
    expect(bn).toContain('/bn/learn/practice');
    expect(bn).toContain('/bn/exam');
    expect(bn).toContain('/bn/question-maker');
    const en = renderStudy('en');
    expect(en).toContain('/en/learn/practice');
    expect(en).toContain('/en/exam');
    expect(en).toContain('/en/question-maker');
  });

  it('app study links follow the saved website language', () => {
    expect(appStudyLang({ getItem: () => 'bn' })).toBe('bn');
    expect(appStudyLang({ getItem: () => 'en' })).toBe('en');
    expect(appStudyLang({ getItem: () => null })).toBe('en');
    expect(appStudyLang(null)).toBe('en');
  });

  it('app study links dictionary, practice, exam and question maker', () => {
    const html = renderToString(<AppStudyPage />);
    expect(html).toContain('href="/en/dictionary"');
    expect(html).toContain('href="/en/learn/practice"');
    expect(html).toContain('href="/en/exam"');
    expect(html).toContain('href="/en/question-maker"');
  });

  it('shared strip links the ecosystem and excludes the current page', () => {
    mockLangState.lang = 'en';
    const html = renderToString(
      <StaticRouter location="/en/learn">
        <Routes>
          <Route path="/:lang/learn" element={<StudyEcosystemLinks exclude={['/learn']} />} />
        </Routes>
      </StaticRouter>,
    );
    expect(html).toContain('/en/study');
    expect(html).toContain('/en/class');
    expect(html).toContain('/en/question-maker');
    expect(html).toContain('/en/dictionary');
    expect(html).not.toContain('href="/en/learn"');
  });
});
