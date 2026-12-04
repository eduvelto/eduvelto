// Primary 720 landing page removed (4 Dec 2026, owner order
// "landing page ar dorkar nai"): no landing pages anymore —
// everything lives together in the store. The old landing URL must
// 301 to the p10 product card on the store (/bn/store#p10,
// /en/store#p10, bare -> /bn/store#p10), the matcher must no longer
// know the route, the route must have no SEO entry and no prerender
// entry, and p10 itself must be untouched (720-MCQ PDF at ৳150).

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isKnownRoute, onRequest } from '../../../functions/[[path]].js';
import { PRERENDER_STATIC_PATHS } from '../../../scripts/prerender.mjs';
import { resolveRouteSeo } from '../seo';
import { STORE_BDT, storeProductById } from '../store';

function mockContext(url: string) {
  return {
    request: {
      url,
      headers: { get: () => '' },
      cf: {},
    },
    env: {
      ASSETS: {
        fetch: async (u: URL) => {
          if (String(u).endsWith('/index.html')) {
            return new Response('<html>shell</html>', { status: 200 });
          }
          return new Response('not found', { status: 404 });
        },
      },
    },
  } as any;
}

const ROUTE = '/store/primary-question-bank';
const P10 = storeProductById('p10');

describe('removed Primary landing page 301s to the store p10 card', () => {
  it.each([
    ['/store/primary-question-bank', 'https://eduvelto.com/bn/store#p10'],
    ['/bn/store/primary-question-bank', 'https://eduvelto.com/bn/store#p10'],
    ['/en/store/primary-question-bank', 'https://eduvelto.com/en/store#p10'],
  ] as const)('%s 301s to %s', async (src, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${src}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(target);
  });

  it('a query string is preserved before the fragment', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/store/primary-question-bank?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/store?x=1#p10');
  });

  it('the matcher no longer knows the route, in either language', () => {
    expect(isKnownRoute('/bn/store/primary-question-bank')).toBe(false);
    expect(isKnownRoute('/en/store/primary-question-bank')).toBe(false);
    expect(isKnownRoute('/bn/store')).toBe(true);
  });

  it('has no SEO entry and no prerender entry', () => {
    expect(resolveRouteSeo(ROUTE, 'bn')).toBeNull();
    expect(resolveRouteSeo(ROUTE, 'en')).toBeNull();
    expect(PRERENDER_STATIC_PATHS).not.toContain(ROUTE);
  });

  it('the store page still anchors to the p10 card (redirect target)', () => {
    const storePage = readFileSync(resolve(__dirname, '../../pages/StorePage.tsx'), 'utf8');
    expect(storePage).toContain('id={product.id}');
    expect(storePage).toContain('location.hash');
  });
});

describe('p10 is untouched: still the 720-MCQ PDF at ৳150', () => {
  it('price 150, market 500 (70% rule), new non-guessable file', () => {
    expect(STORE_BDT.p10).toBe(150);
    expect(P10.marketPriceBdt).toBe(500);
    expect(P10.pdfPath).toBe('/products/p10-ae9bc382fb6dbec733edec6e.pdf');
    expect(P10.pdfFilename).toBe('Primary-Teacher-Question-Bank.pdf');
  });

  it('the 720 file exists in public/products and the 90-MCQ file is gone', () => {
    expect(existsSync(resolve(__dirname, `../../../public${P10.pdfPath}`))).toBe(true);
    expect(existsSync(resolve(__dirname, '../../../public/products/p10-96e8827bf8ffb4af168a.pdf'))).toBe(false);
  });
});
