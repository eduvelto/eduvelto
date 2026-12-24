// Store QA (24 Dec 2026): every category section must render its
// product cards. A live text fetch of /bn/store showed the RU, JnU,
// BUET, CKRUET and BUP headings with no cards under them; this
// rendered-output test pins the code side so a real regression
// (category present, cards missing) fails here first.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import StorePage from '../StorePage';
import { STORE_CATEGORIES } from '../../lib/storeCategories';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderStore(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/store`}>
      <Routes>
        <Route path="/:lang/store" element={<StorePage />} />
      </Routes>
    </StaticRouter>,
  );
}

describe('store category cards (rendered)', () => {
  it('renders a card for every product in every category (bn)', () => {
    const html = renderStore('bn');
    for (const cat of STORE_CATEGORIES) {
      expect(html, `category section ${cat.id}`).toContain(`id="cat-${cat.id}"`);
      for (const id of cat.productIds) {
        expect(html, `${cat.id} card ${id}`).toContain(`data-product="${id}"`);
      }
    }
    const rendered = new Set(
      [...html.matchAll(/data-product="(p\d+)"/g)].map((m) => m[1]),
    );
    const expected = new Set(STORE_CATEGORIES.flatMap((c) => c.productIds));
    expect(rendered).toEqual(expected);
  });

  it('RU, JnU, BUET, CKRUET and BUP sections carry their cards (bn + en)', () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = renderStore(lang);
      for (const catId of ['ru', 'jnu', 'buet', 'ckruet', 'bup']) {
        const cat = STORE_CATEGORIES.find((c) => c.id === catId)!;
        expect(cat.productIds.length).toBeGreaterThan(0);
        for (const id of cat.productIds) {
          expect(html, `${lang} ${catId} card ${id}`).toContain(
            `data-product="${id}"`,
          );
        }
      }
    }
  });
});
