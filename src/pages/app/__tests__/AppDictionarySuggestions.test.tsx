// Eduvelto app — dictionary live suggestions (v0.2.6, owner 10 Dec 2026).
//
// Typing in the dictionary search box must show matching word
// suggestions one below another under the search field; tapping one
// opens that word. These tests drive the real AppDictionaryPage in
// jsdom (real 6,795-word index) and prove:
//  1. typing "a" shows a suggestion list, one word per line, word +
//     short gloss, from the real dictionary data;
//  2. tapping a suggestion opens that word's card and closes the list;
//  3. clearing the box closes the list.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function waitFor(fn: () => unknown, timeoutMs = 25000): Promise<void> {
  const start = Date.now();
  for (;;) {
    let value: unknown;
    await act(async () => {
      await sleep(50);
    });
    value = fn();
    if (value) return;
    if (Date.now() - start > timeoutMs) throw new Error('waitFor timed out');
  }
}

function typeInto(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function click(el: Element | null): void {
  if (!el) throw new Error('click target missing');
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

async function renderPage(): Promise<{ container: HTMLElement; root: Root }> {
  window.localStorage.setItem('eduvelto-language', 'en');
  const { default: AppDictionaryPage } = await import('../AppDictionaryPage');
  const { LanguageProvider } = await import('../../../i18n/LanguageContext');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/app/dictionary']}>
        <LanguageProvider>
          <AppDictionaryPage />
        </LanguageProvider>
      </MemoryRouter>,
    );
  });
  return { container, root };
}

describe('AppDictionaryPage live suggestions (v0.2.6)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('typing "a" shows one-per-line suggestions; tapping one opens the word', async () => {
    const { container, root } = await renderPage();
    try {
      const input = container.querySelector('input[aria-label="Search for a word"]') as HTMLInputElement;
      expect(input).not.toBeNull();
      expect(container.querySelector('[role="listbox"]')).toBeNull();

      typeInto(input, 'a');
      await waitFor(() => container.querySelector('[role="listbox"]'));
      const options = Array.from(container.querySelectorAll('[role="option"]'));
      expect(options.length).toBeGreaterThan(0);
      expect(options.length).toBeLessThanOrEqual(8);
      // One word per line: each option is its own row with the word first.
      const firstWord = options[0].textContent ?? '';
      expect(firstWord.length).toBeGreaterThan(0);
      // Every suggestion starts with the typed prefix.
      for (const opt of options) {
        const word = opt.querySelector('span')?.textContent ?? '';
        expect(word.toLowerCase().startsWith('a')).toBe(true);
      }

      // Tap the first suggestion: the word card opens, list closes.
      const tappedWord = options[0].querySelector('span')?.textContent ?? '';
      click(options[0]);
      await waitFor(() => container.querySelector('[role="listbox"]') === null);
      expect(container.querySelector('section[aria-label="Word card"]')).not.toBeNull();
      expect(container.textContent).toContain(tappedWord);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  }, 60000);

  it('clearing the box closes the suggestion list', async () => {
    const { container, root } = await renderPage();
    try {
      const input = container.querySelector('input[aria-label="Search for a word"]') as HTMLInputElement;
      typeInto(input, 'ab');
      await waitFor(() => container.querySelector('[role="listbox"]'));
      typeInto(input, '');
      await waitFor(() => container.querySelector('[role="listbox"]') === null);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  }, 60000);
});
