// Worker4 (23 Dec 2026): /en/question-maker must render the full
// landing UI + body in English (no Bangla-script leak, incl. the
// paper mockup, prices and footer links); /bn keeps the original
// Bangla copy unchanged.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import QuestionMakerLandingPage from '../QuestionMakerLandingPage';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderLanding(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/question-maker`}>
      <Routes>
        <Route path="/:lang/question-maker" element={<QuestionMakerLandingPage />} />
      </Routes>
    </StaticRouter>,
  );
}

const BANGLA_SCRIPT = /[\u0980-\u09FF]/;

describe('Question Maker landing i18n (rendered)', () => {
  it('English renders full UI + body with zero Bangla-script leak', () => {
    const en = renderLanding('en');
    expect(en).not.toMatch(BANGLA_SCRIPT);
    expect(en).toContain('Make Question Papers — Free Question Paper Generator');
    expect(en).toContain('For teachers and coaching centres');
    expect(en).toContain('Start making a question paper — free');
    expect(en).toContain('3 free papers a month');
    expect(en).toContain('Question Paper — English (BCS)');
    expect(en).toContain('Set: B');
    expect(en).toContain('How it works');
    expect(en).toContain('Set shuffler (A/B/C/D):');
    expect(en).toContain('Free vs Pro');
    expect(en).toContain('BDT 0');
    expect(en).toContain('Job &amp; admission model tests');
    expect(en).toContain('Frequently asked questions');
    expect(en).toContain('See also:');
    expect(en).toContain('href="/en/question-paper-generator"');
    expect(en).toContain('href="/en/omr-evaluator"');
  });

  it('Bangla renders the original copy unchanged', () => {
    const bn = renderLanding('bn');
    expect(bn).toContain('প্রশ্নপত্র তৈরি করুন — ফ্রি প্রশ্নপত্র জেনারেটর');
    expect(bn).toContain('শিক্ষক ও কোচিং সেন্টারের জন্য');
    expect(bn).toContain('প্রশ্নপত্র তৈরি শুরু করুন — ফ্রি');
    expect(bn).toContain('মাসে ৩টা ফ্রি পেপার');
    expect(bn).toContain('সেট: খ');
    expect(bn).toContain('কীভাবে কাজ করে');
    expect(bn).toContain('আমাদের বিশেষত্ব — যা অন্যদের নেই');
    expect(bn).toContain('সেট শাফলার (ক/খ/গ/ঘ):');
    expect(bn).toContain('ফ্রি বনাম Pro');
    expect(bn).toContain('পুরো প্রশ্ন ব্যাংক ডাউনলোড করা যায় না');
    expect(bn).toContain('পেপার বানানোর মতো প্রশ্ন এখনো কম');
    expect(bn).toContain('সচরাচর প্রশ্ন');
    expect(bn).toContain('আরও দেখুন:');
    expect(bn).toContain('href="/bn/question-paper-generator"');
    expect(bn).not.toContain('How it works');
    expect(bn).not.toContain('Frequently asked questions');
  });
});
