// Eduvelto — server-rendered HTML evidence for InvoiceGeneratorTool.
//
// renderToString runs in plain node (no jsdom): it proves the business
// / client / tax inputs and the first line-item row render in bn AND
// en, and that the empty initial state shows no result. Totals logic
// is covered by the pure-logic tests in
// src/lib/__tests__/tools/invoice.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(stored?: string | null): Promise<string> {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = stored ?? 'bn';
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', pathname: '/', search: '', href: 'https://eduvelto.web.app/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
  vi.resetModules();
  const [toolMod, ctxMod] = await Promise.all([
    import('../InvoiceGeneratorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { InvoiceGeneratorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(InvoiceGeneratorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('InvoiceGeneratorTool rendered HTML', () => {
  it('renders business, client, tax and line-item inputs in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('id="invoice-business"');
    expect(html).toContain('id="invoice-client"');
    expect(html).toContain('id="invoice-tax"');
    expect(html).toContain('id="invoice-item-desc-0"');
    expect(html).toContain('id="invoice-item-qty-0"');
    expect(html).toContain('id="invoice-item-price-0"');
    expect(html).toContain('প্রতিষ্ঠানের নাম');
    expect(html).toContain('গ্রাহকের নাম');
    expect(html).toContain('কর / ভ্যাট');
    expect(html).toContain('আরেকটি আইটেম যোগ করুন');
    expect(html).not.toContain('<h1');
  });

  it('renders the same form in English', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Business name');
    expect(html).toContain('Client name');
    expect(html).toContain('Tax / VAT');
    expect(html).toContain('Add another item');
    expect(html).not.toContain('প্রতিষ্ঠানের নাম');
  });

  it('empty initial state shows no result and no error', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  // Currency selector (22 Dec 2026, live batch 4): default follows
  // the page language, short list first, then every ISO currency.
  it('Bangla defaults the currency selector to BDT', async () => {
    const html = await renderTool();
    expect(html).toContain('id="invoice-currency"');
    expect(html).toContain('মুদ্রা');
    expect(html).toMatch(/<option[^>]*value="BDT"[^>]*selected/);
    expect(html).not.toMatch(/<option[^>]*value="USD"[^>]*selected/);
  });

  it('English defaults the currency selector to USD, all currencies listed', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Currency');
    expect(html).toMatch(/<option[^>]*value="USD"[^>]*selected/);
    expect(html).toContain('Common currencies');
    expect(html).toContain('All currencies');
    // Every ISO currency in the shared list, each exactly once
    // across the two groups.
    const { CURRENCIES } = await import('../../../lib/tools/currencies');
    expect(html.match(/<option/g)).toHaveLength(CURRENCIES.length);
    expect(html).toContain('value="EUR"');
    expect(html).toContain('Euro');
    expect(html).toContain('€');
    expect(html).toContain('Bangladeshi Taka');
    expect(html).toContain('৳');
  });
});

describe('invoice currency helpers', () => {
  it('default currency follows language', async () => {
    const { defaultInvoiceCurrency } = await import('../InvoiceGeneratorTool');
    expect(defaultInvoiceCurrency('bn')).toBe('BDT');
    expect(defaultInvoiceCurrency('en')).toBe('USD');
  });

  it('BDT amount in words keeps lakh/crore taka form', async () => {
    const { amountInWords } = await import('../InvoiceGeneratorTool');
    expect(amountInWords(1000, 'BDT')).toBe('One thousand taka only');
    expect(amountInWords(150000, 'BDT')).toBe('One lakh fifty thousand taka only');
  });

  it('non-BDT amount in words is generic and never says taka', async () => {
    const { amountInWords } = await import('../InvoiceGeneratorTool');
    expect(amountInWords(1000, 'USD')).toBe('One thousand US Dollar only');
    expect(amountInWords(1234567.5, 'USD')).toBe(
      'One million two hundred thirty four thousand five hundred sixty seven US Dollar and 50/100 only',
    );
    expect(amountInWords(500, 'EUR')).toBe('Five hundred Euro only');
    for (const code of ['USD', 'EUR', 'GBP', 'INR', 'AED']) {
      expect(amountInWords(999, code).toLowerCase()).not.toContain('taka');
    }
  });

  it('PDF symbol is Helvetica-safe (taka prints as Tk.)', async () => {
    const { invoicePdfSymbol } = await import('../InvoiceGeneratorTool');
    expect(invoicePdfSymbol('BDT')).toBe('Tk. ');
    expect(invoicePdfSymbol('USD')).toBe('$');
    expect(invoicePdfSymbol('EUR')).toBe('€');
    expect(invoicePdfSymbol('GBP')).toBe('£');
    // Arabic-script symbol cannot print — ISO code instead.
    expect(invoicePdfSymbol('AED')).toBe('AED ');
  });
});
