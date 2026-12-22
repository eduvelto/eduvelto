// Old Primary landing URL (removed 4 Dec 2026) 301s to p10's own
// landing page (every product got one again, owner order 15 Dec
// 2026): /bn/store/primary-teacher-recruitment-question-bank. The
// old slug itself stays unknown to the matcher, with no SEO entry
// and no prerender entry, and p10 itself is untouched (৳150).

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

describe('old Primary landing URL 301s to the p10 landing page', () => {
  it.each([
    ['/store/primary-question-bank', 'https://eduvelto.com/en/store/primary-teacher-recruitment-question-bank'], // bare = English default (17 Dec 2026)
    ['/bn/store/primary-question-bank', 'https://eduvelto.com/bn/store/primary-teacher-recruitment-question-bank'],
    ['/en/store/primary-question-bank', 'https://eduvelto.com/en/store/primary-teacher-recruitment-question-bank'],
  ] as const)('%s 301s to %s', async (src, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${src}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(target);
  });

  it('a query string is preserved', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/store/primary-question-bank?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/store/primary-teacher-recruitment-question-bank?x=1');
  });

  it('the matcher no longer knows the route, in either language', () => {
    expect(isKnownRoute('/bn/store/primary-question-bank')).toBe(false);
    expect(isKnownRoute('/en/store/primary-question-bank')).toBe(false);
    expect(isKnownRoute('/bn/store')).toBe(true);
    expect(isKnownRoute('/bn/store/primary-teacher-recruitment-question-bank')).toBe(true);
    expect(isKnownRoute('/bn/store/no-such-product')).toBe(false);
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
  it('price 150, no market price, new non-guessable file', () => {
    expect(STORE_BDT.p10).toBe(150);
    expect(P10).not.toHaveProperty('marketPriceBdt');
    expect(P10.pdfPath).toBe('/products/p10-660519be89b805556ad9.pdf');
    expect(P10.pdfFilename).toBe('Primary-Teacher-Question-Bank.pdf');
  });

  it('the 720 file exists in public/products and the 90-MCQ file is gone', () => {
    expect(existsSync(resolve(__dirname, `../../../public${P10.pdfPath}`))).toBe(true);
    expect(existsSync(resolve(__dirname, '../../../public/products/p10-96e8827bf8ffb4af168a.pdf'))).toBe(false);
  });
});
