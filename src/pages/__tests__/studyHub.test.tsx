// Eduvelto — Study hub pilot (Phase 3.5, 18 Dec 2026): the hub
// reuses library/learn/guides surfaces (class pages removed
// 22 Dec 2026), /app/study is online-only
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
  it('renders library, learn, guides, English, admission and job links (bn + en)', () => {
    const bn = renderStudy('bn');
    expect(bn).toContain('পড়ার জায়গা');
    expect(bn).toContain('ডিজিটাল লাইব্রেরি');
    for (const href of [
      '/bn/library',
      '/bn/learn',
      '/bn/guides',
      '/bn/english-course',
      '/bn/admissions',
      '/bn/jobs',
      '/bn/exam',
      '/bn/question-maker',
      '/bn/dictionary',
    ]) {
      expect(bn).toContain(`href="${href}"`);
    }
    // Class pages were removed 22 Dec 2026 — no class links remain.
    expect(bn).not.toContain('/bn/class');
    expect(bn).not.toContain('শ্রেণি অনুযায়ী পড়ুন');
    expect(bn).not.toContain('শেখো, এগিয়ে যাও, স্বপ্ন গড়ো');
    const en = renderStudy('en');
    expect(en).toContain('Study places');
    expect(en).toContain('Digital Library');
    for (const href of ['/en/library', '/en/learn', '/en/guides', '/en/english-course', '/en/admissions', '/en/jobs']) {
      expect(en).toContain(`href="${href}"`);
    }
    expect(en).not.toContain('/en/class');
    expect(en).toContain('Learn Without Limits, Grow Beyond Horizons.');
  });

  it('app study is simple online reuse links', () => {
    const html = renderToString(<AppStudyPage />);
    for (const href of [
      '/en/study',
      '/en/library',
      '/en/guides',
      '/en/learn',
      '/en/english-course',
      '/en/dictionary',
      '/en/exam',
      '/en/question-maker',
    ]) {
      expect(html).toContain(`href="${href}"`);
    }
    // Class pages were removed 22 Dec 2026 — no class link remains.
    expect(html).not.toContain('href="/en/class"');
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
  it('study hub links learn, exam and question maker (bn + en)', () => {
    // /learn/practice was removed with the class pages on 22 Dec
    // 2026; lessons/guides (/learn) is the practice entry now.
    const bn = renderStudy('bn');
    expect(bn).toContain('/bn/learn');
    expect(bn).toContain('/bn/exam');
    expect(bn).toContain('/bn/question-maker');
    expect(bn).not.toContain('/bn/learn/practice');
    const en = renderStudy('en');
    expect(en).toContain('/en/learn');
    expect(en).toContain('/en/exam');
    expect(en).toContain('/en/question-maker');
    expect(en).not.toContain('/en/learn/practice');
  });

  it('app study links follow the saved website language', () => {
    expect(appStudyLang({ getItem: () => 'bn' })).toBe('bn');
    expect(appStudyLang({ getItem: () => 'en' })).toBe('en');
    expect(appStudyLang({ getItem: () => null })).toBe('en');
    expect(appStudyLang(null)).toBe('en');
  });

  it('app study links dictionary, learn, exam and question maker', () => {
    const html = renderToString(<AppStudyPage />);
    expect(html).toContain('href="/en/dictionary"');
    expect(html).toContain('href="/en/learn"');
    expect(html).not.toContain('href="/en/learn/practice"');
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
    for (const href of [
      '/en/study',
      '/en/library',
      '/en/exam',
      '/en/question-maker',
      '/en/guides',
      '/en/dictionary',
      '/en/english-course',
    ]) {
      expect(html).toContain(`href="${href}"`);
    }
    // Excluded current page, and no class link (removed 22 Dec 2026).
    expect(html).not.toContain('href="/en/learn"');
    expect(html).not.toContain('/en/class');
  });

});
