/** @vitest-environment jsdom */
// Unit tests for the v0.2.7 (A1) download fix: inside the Capacitor
// app a WebView cannot download blob: URLs, so every download path
// must route through the native save (Filesystem cache + share sheet)
// when the Capacitor bridge is present, and keep the plain anchor
// download in a normal browser. '@capacitor/filesystem' /
// '@capacitor/share' are mocked with vi.mock (same pattern as
// nativeFileDownload.test.ts); the real modules are only loaded by
// dynamic import inside downloadBlobInApp.
// Run: npx vitest run src/lib/__tests__/appDownload.test.ts --environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';

const writeFile = vi.fn();
const getUri = vi.fn();
const share = vi.fn();

vi.mock('@capacitor/filesystem', () => ({
  Filesystem: { writeFile, getUri },
  Directory: { Cache: 'CACHE' },
}));

vi.mock('@capacitor/share', () => ({
  Share: { share },
}));

function setNative(native: boolean): void {
  const w = window as unknown as { Capacitor?: { isNativePlatform: () => boolean } };
  if (native) w.Capacitor = { isNativePlatform: () => true };
  else delete w.Capacitor;
}

describe('A1 app-aware downloads', () => {
  let urlSeq = 0;

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();
    writeFile.mockResolvedValue(undefined);
    getUri.mockResolvedValue({ uri: 'file:///cache/shared/f.pdf' });
    share.mockResolvedValue(undefined);
    // jsdom has no URL.createObjectURL — stub it (tests verify the
    // download routing, not the browser's URL implementation).
    urlSeq = 0;
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: () => `blob:test-${++urlSeq}`,
      revokeObjectURL: () => undefined,
    });
    // The interceptor / triggerBlobDownload fetch the blob URL back.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ blob: async () => new Blob(['hello']) })),
    );
  });

  afterEach(() => {
    setNative(false);
    vi.unstubAllGlobals();
  });

  it('pdfSample.downloadBlob uses the native path in-app (share sheet, English title)', async () => {
    setNative(true);
    const { downloadBlob } = await import('../tools/pdfSample');
    downloadBlob('scan.pdf', new Blob(['hello'], { type: 'application/pdf' }));
    // The native call is fire-and-forget — let the microtasks run.
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    expect(writeFile).toHaveBeenCalledWith({
      path: 'shared/scan.pdf',
      data: 'aGVsbG8=',
      directory: 'CACHE',
    });
    expect(share).toHaveBeenCalledWith({
      url: 'file:///cache/shared/f.pdf',
      dialogTitle: 'Save file',
    });
  });

  it('pdfSample.downloadBlob keeps the anchor download in a browser', async () => {
    setNative(false);
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const { downloadBlob } = await import('../tools/pdfSample');
    downloadBlob('scan.pdf', new Blob(['hello'], { type: 'application/pdf' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(share).not.toHaveBeenCalled();
    expect(writeFile).not.toHaveBeenCalled();
    clickSpy.mockRestore();
  });

  it('imageCanvas.downloadBlob uses the native path in-app and still returns the object URL', async () => {
    setNative(true);
    const { downloadBlob } = await import('../tools/imageCanvas');
    const url = downloadBlob(new Blob(['hello'], { type: 'image/png' }), 'photo.png');
    expect(url.startsWith('blob:')).toBe(true);
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    expect(writeFile).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'shared/photo.png' }),
    );
  });

  it('triggerBlobDownload uses the native path in-app for an existing blob URL', async () => {
    setNative(true);
    const blob = new Blob(['hello'], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const { triggerBlobDownload } = await import('../tools/pdfToWord');
    triggerBlobDownload(url, 'doc.docx');
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    expect(writeFile).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'shared/doc.docx' }),
    );
  });

  it('interceptor: native click on a blob download anchor opens the share sheet', async () => {
    setNative(true);
    const { installAppDownloadInterceptor } = await import('../appDownloadInterceptor');
    const uninstall = installAppDownloadInterceptor();
    try {
      const blob = new Blob(['hello'], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tool-result.pdf';
      document.body.appendChild(a);
      a.click();
      await vi.waitFor(() => expect(share).toHaveBeenCalled());
      expect(writeFile).toHaveBeenCalledWith(
        expect.objectContaining({ path: 'shared/tool-result.pdf' }),
      );
      document.body.removeChild(a);
    } finally {
      uninstall();
    }
  });

  it('interceptor: ignored in a plain browser, and for non-blob links in-app', async () => {
    const { handleAppDownloadClick } = await import('../appDownloadInterceptor');
    const blobAnchor = {
      getAttribute: () => 'blob:fake-url',
      download: 'x.pdf',
    };
    const httpsAnchor = {
      getAttribute: () => 'https://eduvelto.com/file.pdf',
      download: 'file.pdf',
    };
    // Browser: nothing happens even for a blob anchor.
    setNative(false);
    handleAppDownloadClick({ target: { closest: () => blobAnchor } });
    await new Promise((r) => setTimeout(r, 10));
    expect(share).not.toHaveBeenCalled();
    // App: https: links are left alone (DownloadManager owns them).
    setNative(true);
    handleAppDownloadClick({ target: { closest: () => httpsAnchor } });
    await new Promise((r) => setTimeout(r, 10));
    expect(share).not.toHaveBeenCalled();
    // App: no anchor at all — ignored.
    handleAppDownloadClick({ target: { closest: () => null } });
    await new Promise((r) => setTimeout(r, 10));
    expect(share).not.toHaveBeenCalled();
  });

  it('interceptor: uninstall stops it', async () => {
    setNative(true);
    const { installAppDownloadInterceptor } = await import('../appDownloadInterceptor');
    const uninstall = installAppDownloadInterceptor();
    uninstall();
    const blob = new Blob(['hello'], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'after-uninstall.pdf';
    document.body.appendChild(a);
    a.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(share).not.toHaveBeenCalled();
    document.body.removeChild(a);
  });
});
