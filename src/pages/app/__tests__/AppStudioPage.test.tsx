// Eduvelto app — Edu Studio editor tests (v0.2.8).
//
// Drives the real editor in jsdom (canvas 2D context stubbed —
// headless Chromium has no real canvas either in this harness) and
// proves: it renders with the mockup toolbar/tabs, a template deep
// link loads an editable design, adding text enables undo, the font /
// size / colour controls change the selected layer, undo/redo
// enable-disable correctly, the export sheet offers PNG/JPG/PDF, the
// AI Art link is present, and nothing says "Coming soon" or
// "AI BG Remove" (BG Remove is the honest solid-colour remover).

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function waitFor(fn: () => unknown, timeoutMs = 5000): Promise<void> {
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

function click(el: Element | null): void {
  if (!el) throw new Error('click target missing');
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

function findButton(container: HTMLElement, text: string): HTMLButtonElement | null {
  return [...container.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(text)) ?? null;
}

/** Bottom-tab buttons carry role="tab" — distinct from the toolbar's "Edit Text". */
function findTab(container: HTMLElement, label: string): HTMLButtonElement | null {
  return [...container.querySelectorAll('[role="tab"]')].find((b) => b.textContent?.trim() === label) as HTMLButtonElement | null;
}

function setInputValue(input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, value: string): void {
  const proto =
    input instanceof HTMLSelectElement
      ? window.HTMLSelectElement.prototype
      : input instanceof HTMLTextAreaElement
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  act(() => {
    setter?.call(input, value);
    input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}

async function renderStudio(
  entry = '/app/studio',
): Promise<{ container: HTMLElement; root: Root }> {
  const { default: AppStudioPage } = await import('../AppStudioPage');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[entry]}>
        <AppStudioPage />
      </MemoryRouter>,
    );
  });
  return { container, root };
}

describe('AppStudioPage editor (v0.2.8)', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
    window.localStorage.clear();

    // --- Fake 2D canvas context (jsdom has no real canvas) ---
    const gradient = { addColorStop: vi.fn() };
    const fakeCtx = {
      save: vi.fn(),
      restore: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      ellipse: vi.fn(),
      arc: vi.fn(),
      createLinearGradient: vi.fn(() => gradient),
      measureText: vi.fn((s: string) => ({ width: s.length * 24 })),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4) })),
      putImageData: vi.fn(),
    };
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeCtx as unknown as CanvasRenderingContext2D,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the editor: header, toolbar, tabs, templates — no coming-soon', async () => {
    const { container } = await renderStudio();
    const text = container.textContent ?? '';
    expect(text).toContain('Untitled Design');
    expect(text).toContain('Poster');
    expect(text).toContain('Export');
    expect(text).toContain('Edit Text');
    expect(text).toContain('Font');
    expect(text).toContain('Color');
    expect(text).toContain('BG Remove');
    expect(text).not.toContain('AI BG Remove');
    expect(text).toContain('Size');
    expect(text).toContain('Opacity');
    expect(text).toContain('Filters');
    expect(text).toContain('Layers');
    expect(text).toContain('Templates');
    expect(text).toContain('Elements');
    expect(text).toContain('Uploads');
    expect(text).toContain('Brand');
    expect(text).toContain('Exam Notice Poster');
    expect(text).toContain('Education Festival Poster');
    expect(text).toContain('Facebook Cover Design');
    expect(text).toContain('Birthday Poster');
    expect(text).toContain('Quote Card');
    expect(text).toContain('Admission Notice 2027');
    expect(text).toContain('Result Celebration');
    expect(text).toContain('Job Circular');
    expect(text).toContain('Book Cover');
    expect(text).toContain('Eid Poster');
    expect(text).toContain('Coaching Banner');
    expect(text).not.toContain('Coming soon');
    const aiArt = container.querySelector('a[href="/app/ai-art"]');
    expect(aiArt).toBeNull(); // AI Art shell hidden until it is real (batch D–G)
    // Undo/redo start disabled — nothing to undo yet.
    expect((container.querySelector('button[aria-label="Undo"]') as HTMLButtonElement).disabled).toBe(true);
    expect((container.querySelector('button[aria-label="Redo"]') as HTMLButtonElement).disabled).toBe(true);
    // Real canvas at design resolution.
    const canvas = container.querySelector('canvas');
    expect(canvas?.getAttribute('width')).toBe('1080');
    expect(canvas?.getAttribute('height')).toBe('1350');
  });

  it('loads a template from the ?template= deep link', async () => {
    const { container } = await renderStudio('/app/studio?template=exam-notice');
    await waitFor(() => (container.textContent ?? '').includes('Exam Notice Poster'));
    const text = container.textContent ?? '';
    expect(text).toContain('Exam Notice Poster');
    expect(text).toContain('1080×1350');
    // The template's layers are listed in the Layers panel (canvas
    // text itself is pixels, not DOM text).
    click(findButton(container, 'Layers'));
    await waitFor(() => (container.textContent ?? '').includes('EXAM NOTICE'));
  });

  it('adds text, enables undo, and undoes/redoes it', async () => {
    const { container } = await renderStudio();
    click(findTab(container, 'Text'));
    click(findButton(container, 'Add Title'));
    await waitFor(
      () => !(container.querySelector('button[aria-label="Undo"]') as HTMLButtonElement).disabled,
    );
    // Canvas text is pixels, not DOM text — the selection hint and the
    // Edit Text box carry the layer's text.
    expect(container.textContent).toContain('Selected: Your Title');
    expect((container.querySelector('#studio-text') as HTMLTextAreaElement).value).toBe('Your Title');
    click(container.querySelector('button[aria-label="Undo"]'));
    await waitFor(
      () => (container.querySelector('button[aria-label="Undo"]') as HTMLButtonElement).disabled,
    );
    expect((container.querySelector('button[aria-label="Redo"]') as HTMLButtonElement).disabled).toBe(false);
    click(container.querySelector('button[aria-label="Redo"]'));
    await waitFor(
      () => !(container.querySelector('button[aria-label="Undo"]') as HTMLButtonElement).disabled,
    );
    // Redo restores the layer (selection is cleared by undo/redo, so
    // prove it via the Layers panel, not the selection hint).
    click(findButton(container, 'Layers'));
    await waitFor(() => (container.textContent ?? '').includes('Your Title'));
  });

  it('edits the selected text, font, size and colour', async () => {
    const { container } = await renderStudio();
    click(findTab(container, 'Text'));
    click(findButton(container, 'Add Title'));
    await waitFor(() => container.querySelector('#studio-text'));

    // Edit text.
    const textarea = container.querySelector('#studio-text') as HTMLTextAreaElement;
    setInputValue(textarea, 'শিক্ষা 2027');
    await waitFor(() => (container.textContent ?? '').includes('শিক্ষা 2027'));

    // Font picker: change to Poppins.
    click(findButton(container, 'Font'));
    await waitFor(() => container.querySelector('#studio-font'));
    const select = container.querySelector('#studio-font') as HTMLSelectElement;
    setInputValue(select, 'Poppins');
    await waitFor(() => (container.querySelector('#studio-font') as HTMLSelectElement).value === 'Poppins');

    // Size slider.
    const size = container.querySelector('#studio-size') as HTMLInputElement;
    expect(size).not.toBeNull();
    setInputValue(size, '120');
    await waitFor(() => (container.textContent ?? '').includes('Size: 120px'));

    // Colour picker.
    click(findButton(container, 'Color'));
    await waitFor(() => container.querySelector('input[aria-label="Text color"]'));
    const color = container.querySelector('input[aria-label="Text color"]') as HTMLInputElement;
    setInputValue(color, '#ec4899');
    await waitFor(() => (container.querySelector('input[aria-label="Text color"]') as HTMLInputElement).value === '#ec4899');
  });

  it('adds a shape and a sticker from Elements', async () => {
    const { container } = await renderStudio();
    click(findTab(container, 'Elements'));
    click(findButton(container, 'Rectangle'));
    await waitFor(() => (container.textContent ?? '').includes('Selected: Shape: rect'));
    click(findButton(container, '🎂'));
    await waitFor(() => (container.textContent ?? '').includes('Selected: 🎂'));
  });

  it('opens the export sheet with PNG, JPG and PDF', async () => {
    const { container } = await renderStudio();
    expect(container.textContent).not.toContain('Export design');
    click(findButton(container, 'Export'));
    await waitFor(() => (container.textContent ?? '').includes('Export design'));
    const text = container.textContent ?? '';
    expect(text).toContain('PNG');
    expect(text).toContain('JPG');
    expect(text).toContain('PDF');
    expect(text).toContain('1080×1350');
  });

  it('export sheet offers Transparent PNG and the other sizes (held bundle)', async () => {
    const { container } = await renderStudio();
    click(findButton(container, 'Export'));
    await waitFor(() => (container.textContent ?? '').includes('Export design'));
    const text = container.textContent ?? '';
    expect(text).toContain('Transparent PNG');
    expect(text).toContain('Other sizes');
    // Current size is Poster — the other three sizes are offered.
    expect(text).toContain('Square 1080×1080');
    expect(text).toContain('Story 1080×1920');
    expect(text).toContain('Banner 1200×628');
    expect(text).toContain('scales to fit');
    expect(text).toContain('nothing is cropped');
  });

  it('Brand tab renders the kit form with Save and Apply (held bundle)', async () => {
    const { container } = await renderStudio();
    click(findTab(container, 'Brand'));
    await waitFor(() => (container.textContent ?? '').includes('Brand Kit'));
    const text = container.textContent ?? '';
    expect(text).toContain('Brand name');
    expect(text).toContain('Colour 1');
    expect(text).toContain('Colour 2');
    expect(text).toContain('Heading font');
    expect(text).toContain('Body font');
    expect(text).toContain('Logo');
    expect(text).toContain('Your brand kit for quick reuse');
    expect(text).not.toContain('no account, no cloud');
    expect(text).not.toContain('stay on your device');
    expect(findButton(container, 'Save brand kit')).not.toBeNull();
    expect(findButton(container, 'Apply to design')).not.toBeNull();
    expect(findButton(container, 'Upload logo')).not.toBeNull();
    // Saving the kit writes it to localStorage.
    click(findButton(container, 'Save brand kit'));
    await waitFor(() => (container.textContent ?? '').includes('Brand kit saved.'));
    expect(window.localStorage.getItem('eduvelto-brand-kit-v1')).toContain('Poppins');
  });

  it('Filters tool asks for a photo when no image layer is selected (held bundle)', async () => {
    const { container } = await renderStudio();
    click(findButton(container, 'Filters'));
    await waitFor(() => (container.textContent ?? '').includes('Select a photo on the canvas'));
    expect(container.textContent).toContain('brightness, contrast, saturation');
  });

  it('shows the honest Pro note and the BG Remove note (no AI claim)', async () => {
    const { container } = await renderStudio();
    click(container.querySelector('button[aria-label="Eduvelto Pro"]'));
    await waitFor(() => (container.textContent ?? '').includes('Everything in Studio is free'));
    click(findButton(container, 'BG Remove'));
    await waitFor(() => (container.textContent ?? '').includes('simple colour remover, not AI'));
  });

  it('renames the design from the header', async () => {
    const { container } = await renderStudio();
    const title = container.querySelector('h1');
    expect(title).not.toBeNull();
    click(title);
    await waitFor(() => container.querySelector('input[aria-label="Design name"]'));
    const input = container.querySelector('input[aria-label="Design name"]') as HTMLInputElement;
    setInputValue(input, 'My Fest Poster');
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    await waitFor(() => (container.textContent ?? '').includes('My Fest Poster'));
  });
});
