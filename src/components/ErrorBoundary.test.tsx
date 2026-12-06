// Tests for the top-level ErrorBoundary (P0-3).
// Follows the repo's component-test pattern: renderToStaticMarkup, no
// DOM/jsdom needed (cf. src/components/AppVersionGate.test.tsx).
//
// Deliberately NOT tested here: "a throwing child renders the fallback
// under renderToStaticMarkup". Verified 27 Nov 2026 with the repo's own
// React version: renderToString/renderToStaticMarkup THROWS out of an
// error boundary instead of rendering the fallback (boundaries do not
// catch in SSR). That is a framework limitation, not a code bug — the
// client-side catch is verified manually in the browser (see the P0-3
// spec §5: temporary throw probe + blocked-chunk probe).
// Run: npx vitest run src/components/ErrorBoundary.test.tsx

import { describe, it, expect, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ErrorBoundary, ErrorFallback, stampErrorNoIndex, clearErrorNoIndex } from './ErrorBoundary';

describe('ErrorBoundary', () => {
  it('getDerivedStateFromError returns the error state', () => {
    const err = new Error('boom');
    expect(ErrorBoundary.getDerivedStateFromError(err)).toEqual({
      hasError: true,
      error: err,
    });
  });

  it('renders children normally when there is no error', () => {
    const html = renderToStaticMarkup(
      <ErrorBoundary>
        <p>fine</p>
      </ErrorBoundary>,
    );
    expect(html).toContain('fine');
    expect(html).not.toContain('কিছু একটা ভুল হয়েছে');
  });

  it('the fallback shows Bangla + English copy, a retry button and a home link', () => {
    const html = renderToStaticMarkup(<ErrorFallback onRetry={() => undefined} />);
    expect(html).toContain('কিছু একটা ভুল হয়েছে');
    expect(html).toContain('Something went wrong');
    expect(html).toContain('আবার চেষ্টা করুন');
    expect(html).toContain('href="/"');
    expect(html).toContain('হোমে যান');
  });
});

describe('ErrorBoundary noindex stamp (6 Dec 2026, item B)', () => {
  // No jsdom in this repo: the stamp runs against a hand-rolled fake
  // document (same pattern as the faked window in LanguageContext tests).
  // The stamp exists so a crawler never stores the fallback text as a
  // page snippet (Google indexed it as the /about snippet, Dec 2026).
  const realDocument = (globalThis as unknown as { document?: unknown }).document;
  afterEach(() => {
    (globalThis as unknown as { document?: unknown }).document = realDocument;
  });

  function fakeDocument(existingRobotsContent: string | null) {
    type FakeMeta = {
      name: string;
      content: string;
      removed: boolean;
      setAttribute: (k: string, v: string) => void;
      getAttribute: (k: string) => string | null;
      remove: () => void;
    };
    const makeMeta = (name: string, content: string): FakeMeta => {
      const attrs: Record<string, string> = { name, content };
      const el: FakeMeta = {
        get name() {
          return attrs.name;
        },
        get content() {
          return attrs.content;
        },
        removed: false,
        setAttribute: (k: string, v: string) => {
          attrs[k] = v;
        },
        getAttribute: (k: string) => attrs[k] ?? null,
        remove: () => {
          el.removed = true;
        },
      };
      return el;
    };
    const metas: FakeMeta[] = [];
    if (existingRobotsContent !== null) {
      metas.push(makeMeta('robots', existingRobotsContent));
    }
    const head = {
      children: metas,
      querySelector: (sel: string) => {
        if (sel !== 'meta[name="robots"]') return null;
        return metas.find((m) => m.name === 'robots' && !m.removed) ?? null;
      },
      appendChild: (el: FakeMeta) => {
        metas.push(el);
        return el;
      },
    };
    return {
      head,
      title: 'Some Page | Eduvelto',
      createElement: (_tag: string) => makeMeta('', ''),
      __metas: metas,
    };
  }

  it('stamps a fresh noindex meta and clears it on retry', () => {
    const doc = fakeDocument(null);
    (globalThis as unknown as { document?: unknown }).document = doc;
    stampErrorNoIndex();
    expect(doc.__metas).toHaveLength(1);
    expect(doc.__metas[0].content).toBe('noindex');
    expect(doc.title).toBe('Eduvelto');
    clearErrorNoIndex();
    expect(doc.__metas[0].removed).toBe(true);
  });

  it('overwrites an existing robots meta and restores it on retry', () => {
    const doc = fakeDocument('index, follow');
    (globalThis as unknown as { document?: unknown }).document = doc;
    stampErrorNoIndex();
    expect(doc.__metas).toHaveLength(1);
    expect(doc.__metas[0].content).toBe('noindex');
    clearErrorNoIndex();
    expect(doc.__metas[0].content).toBe('index, follow');
    expect(doc.__metas[0].removed).toBe(false);
  });

  it('is a no-op with no document (SSR)', () => {
    (globalThis as unknown as { document?: unknown }).document = undefined;
    expect(() => stampErrorNoIndex()).not.toThrow();
    expect(() => clearErrorNoIndex()).not.toThrow();
  });
});
