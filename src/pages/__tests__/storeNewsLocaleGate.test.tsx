// Worker5 (23 Dec 2026 audit): rendered store/news locale gate.
// English store cards/hub must not render bKash/Nagad/৳/TrxID;
// Bangla store must not render Gumroad/USD links. News hub opens
// on the audience edition (bn Bangladesh, en World).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import StorePage, { PaymentModal, ProductCard } from '../StorePage';
import NewsHubPage from '../NewsHubPage';
import StoreProductPage from '../StoreProductPage';
import MedicalNotePage from '../MedicalNotePage';
import { storeProductById } from '../../lib/store';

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

function renderCard(lang: 'bn' | 'en', id: 'p3' | 'p46'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/store`}>
      <ProductCard product={storeProductById(id)} onBuy={() => {}} onComplaint={() => {}} />
    </StaticRouter>,
  );
}

function renderNews(lang: 'bn' | 'en', search = ''): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/news${search}`}>
      <Routes>
        <Route path="/:lang/news" element={<NewsHubPage />} />
      </Routes>
    </StaticRouter>,
  );
}

describe('store locale gate (rendered)', () => {
  it('English store hub renders no bKash/Nagad/BDT/TrxID copy', () => {
    const en = renderStore('en');
    expect(en).not.toMatch(/bkash|nagad|trxid|৳/i);
    expect(en).toContain('Buy in USD');
    expect(en).toContain('International checkout coming soon');
    expect(en).toContain('Buying from Bangladesh? Open the Bangla store');
    expect(en).toContain('href="/bn/store/');
  });

  it('Bangla store hub renders bKash/Nagad and no Gumroad/USD checkout', () => {
    const bn = renderStore('bn');
    expect(bn).toContain('বিকাশ/নগদে কিনুন');
    expect(bn).not.toMatch(/gumroad/i);
    expect(bn).not.toContain('USD-তে কিনুন');
    expect(bn).toContain('href="/en/store/');
  });

  it('USD product card: en buys in USD, bn buys locally with bridge only', () => {
    const en = renderCard('en', 'p3');
    expect(en).toContain('data-buy-usd="p3"');
    expect(en).toContain('$15');
    expect(en).not.toMatch(/bkash|nagad|৳/i);
    const bn = renderCard('bn', 'p3');
    expect(bn).toContain('data-buy="p3"');
    expect(bn).not.toMatch(/gumroad/i);
    expect(bn).not.toContain('$15');
  });

  it('non-USD product card on en shows no invented price', () => {
    const en = renderCard('en', 'p46');
    expect(en).toContain('International checkout coming soon');
    expect(en).toContain('data-buy-contact="p46"');
    expect(en).not.toMatch(/\$\d|৳|bkash|nagad/i);
  });

  it('payment modal never renders on the English store', () => {
    mockLangState.lang = 'en';
    const html = renderToString(
      <StaticRouter location="/en/store">
        <PaymentModal product={storeProductById('p46')} onClose={() => {}} onSuccess={() => {}} />
      </StaticRouter>,
    );
    expect(html).toBe('');
  });
});

describe('store product/medical pages (rendered)', () => {
  it('English product + medical pages render no BD payment copy', () => {
    mockLangState.lang = 'en';
    const product = renderToString(
      <StaticRouter location="/en/store/medical-admission-question-bank">
        <Routes>
          <Route path="/:lang/store/:slug" element={<StoreProductPage />} />
        </Routes>
      </StaticRouter>,
    );
    expect(product).not.toMatch(/bkash|nagad|trxid|৳/i);
    const medical = renderToString(
      <StaticRouter location="/en/store/medical-last-minute-note">
        <Routes>
          <Route path="/:lang/store/medical-last-minute-note" element={<MedicalNotePage />} />
        </Routes>
      </StaticRouter>,
    );
    expect(medical).not.toMatch(/bkash|nagad|trxid|৳/i);
    expect(medical).toContain('International checkout coming soon');
  });

  it('Bangla product + medical pages render no Gumroad checkout', () => {
    mockLangState.lang = 'bn';
    const medical = renderToString(
      <StaticRouter location="/bn/store/medical-last-minute-note">
        <Routes>
          <Route path="/:lang/store/medical-last-minute-note" element={<MedicalNotePage />} />
        </Routes>
      </StaticRouter>,
    );
    expect(medical).toContain('বিকাশ/নগদে কিনুন');
    expect(medical).not.toMatch(/gumroad/i);
  });
});

describe('news edition separation (rendered)', () => {
  it('bn hub opens on Bangladesh Edition, en hub on World News', () => {
    const bn = renderNews('bn');
    expect(bn).toContain('data-news-edition="bangladesh" aria-pressed="true"');
    expect(bn).toContain('বাংলাদেশ সংস্করণ');
    expect(bn).toContain('বিশ্ব সংবাদ');
    const en = renderNews('en');
    expect(en).toContain('data-news-edition="world" aria-pressed="true"');
    expect(en).toContain('Bangladesh Edition');
    expect(en).toContain('World News');
  });

  it('?edition= deep-links the other edition', () => {
    const en = renderNews('en', '?edition=bangladesh');
    expect(en).toContain('data-news-edition="bangladesh" aria-pressed="true"');
  });
});
