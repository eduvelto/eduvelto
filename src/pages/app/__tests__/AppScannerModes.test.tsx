// Eduvelto app — scanner modes (v0.2.7, A3; v0.2.8 Phase 2).
//
// All six presets are live modes (Document, ID Card, Passport,
// Business Card, Receipt, Book — aspect + filter defaults, by size);
// OCR Text / QR-Barcode navigate to their real tools. These tests
// drive the real AppScannerPage in jsdom and prove:
//  1. all eight mode chips render; none says "Coming soon";
//  2. tapping ID Card selects it and shows the ID note;
//  3. tapping OCR Text navigates to /app/tools/image-to-text-ocr;
//  4. tapping QR/Barcode navigates to /app/tools/qr-code-reader;
//  5. tapping Book selects it (live now) and shows the Book note.
// Plus pure tests for cropRectForAspect (the ID preset math).

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function LocationSpy() {
  const loc = useLocation();
  return <div data-testid="location">{loc.pathname}</div>;
}

function click(el: Element | null): void {
  if (!el) throw new Error('click target missing');
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

function chip(container: HTMLElement, label: string): HTMLButtonElement | null {
  return Array.from(container.querySelectorAll('button[role="tab"]')).find((b) =>
    (b.textContent ?? '').startsWith(label),
  ) as HTMLButtonElement | null;
}

async function renderPage(initialEntry = '/app/scanner?view=files'): Promise<{ container: HTMLElement; root: Root }> {
  window.localStorage.setItem('eduvelto-language', 'en');
  const { default: AppScannerPage } = await import('../AppScannerPage');
  const { LanguageProvider } = await import('../../../i18n/LanguageContext');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <LanguageProvider>
          <AppScannerPage />
          <LocationSpy />
        </LanguageProvider>
      </MemoryRouter>,
    );
  });
  return { container, root };
}

describe('AppScannerPage modes (v0.2.8)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.localStorage.clear();
  });

  it('renders all eight modes; none says Coming soon', async () => {
    const { container, root } = await renderPage();
    try {
      for (const label of ['ID Card', 'Document', 'Passport', 'Business Card', 'Receipt', 'Book', 'OCR Text', 'QR/Barcode']) {
        expect(chip(container, label)).not.toBeNull();
      }
      expect(container.textContent).not.toContain('Coming soon');
      // Document is the default selected mode.
      expect(chip(container, 'Document')?.getAttribute('aria-selected')).toBe('true');
    } finally {
      act(() => root.unmount());
    }
  });

  it('tapping ID Card selects it and shows the ID note', async () => {
    const { container, root } = await renderPage();
    try {
      click(chip(container, 'ID Card'));
      expect(chip(container, 'ID Card')?.getAttribute('aria-selected')).toBe('true');
      expect(chip(container, 'Document')?.getAttribute('aria-selected')).toBe('false');
      expect(container.textContent).toContain('ID Card mode');
    } finally {
      act(() => root.unmount());
    }
  });

  it('tapping OCR Text navigates to the real OCR tool', async () => {
    const { container, root } = await renderPage();
    try {
      click(chip(container, 'OCR Text'));
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe(
        '/app/tools/image-to-text-ocr',
      );
    } finally {
      act(() => root.unmount());
    }
  });

  it('tapping QR/Barcode navigates to the real QR reader', async () => {
    const { container, root } = await renderPage();
    try {
      click(chip(container, 'QR/Barcode'));
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe(
        '/app/tools/qr-code-reader',
      );
    } finally {
      act(() => root.unmount());
    }
  });

  it('tapping Book selects it (live now) and shows the Book note', async () => {
    const { container, root } = await renderPage();
    try {
      click(chip(container, 'Book'));
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe('/app/scanner');
      expect(chip(container, 'Book')?.getAttribute('aria-selected')).toBe('true');
      expect(container.textContent).toContain('Book mode');
    } finally {
      act(() => root.unmount());
    }
  });

  it('tapping Passport selects it and shows the size note', async () => {
    const { container, root } = await renderPage();
    try {
      click(chip(container, 'Passport'));
      expect(chip(container, 'Passport')?.getAttribute('aria-selected')).toBe('true');
      expect(container.textContent).toContain('Passport mode');
      expect(container.textContent).toContain('125');
    } finally {
      act(() => root.unmount());
    }
  });
});

describe('AppScannerPage direct camera entry (held bundle, 11 Dec 2026)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.localStorage.clear();
  });

  it('plain /app/scanner replace-navigates to the camera page', async () => {
    const { container, root } = await renderPage('/app/scanner');
    try {
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe(
        '/app/scan/camera',
      );
      expect(container.textContent).toContain('Opening camera');
      expect(chip(container, 'Document')).toBeUndefined();
    } finally {
      act(() => root.unmount());
    }
  });

  it('?view=files stays on the scanner page with the mode strip', async () => {
    const { container, root } = await renderPage('/app/scanner?view=files');
    try {
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe('/app/scanner');
      expect(chip(container, 'Document')).not.toBeNull();
    } finally {
      act(() => root.unmount());
    }
  });
});

describe('shouldRedirectToCamera (predicate)', () => {
  it('redirects unless ?view=files', async () => {
    const { shouldRedirectToCamera } = await import('../AppScannerPage');
    expect(shouldRedirectToCamera('')).toBe(true);
    expect(shouldRedirectToCamera('view=files')).toBe(false);
    expect(shouldRedirectToCamera('?view=files')).toBe(false);
    expect(shouldRedirectToCamera('view=camera')).toBe(true);
    expect(shouldRedirectToCamera('view=files&x=1')).toBe(false);
  });
});

describe('cropRectForAspect (ID Card preset math)', () => {
  it('ID Card 1.586 on a portrait photo gives a 1.586 rect inside 0..1', async () => {
    const { cropRectForAspect, ID_CARD_ASPECT } = await import('../../tools/ScanToPdfTool');
    expect(ID_CARD_ASPECT).toBeCloseTo(1.586, 3);
    const width = 1000;
    const height = 1333;
    const r = cropRectForAspect(width, height, ID_CARD_ASPECT);
    // The rect is normalised, so the pixel aspect is (w*width)/(h*height).
    expect((r.w * width) / (r.h * height)).toBeCloseTo(ID_CARD_ASPECT, 2);
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.x + r.w).toBeLessThanOrEqual(1);
    expect(r.y + r.h).toBeLessThanOrEqual(1);
  });

  it('Square on a landscape photo gives a 1:1 rect', async () => {
    const { cropRectForAspect } = await import('../../tools/ScanToPdfTool');
    const width = 1600;
    const height = 900;
    const r = cropRectForAspect(width, height, 1);
    expect((r.w * width) / (r.h * height)).toBeCloseTo(1, 6);
    expect(r.x + r.w).toBeLessThanOrEqual(1);
    expect(r.y + r.h).toBeLessThanOrEqual(1);
  });
});
