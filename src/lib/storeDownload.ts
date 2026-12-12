import type { StoreProduct, StoreReceipt } from './store';

export const REDOWNLOAD_WINDOW_DAYS = 30;
export function buyerIdForReceipt(receipt: Pick<StoreReceipt, 'orderId'>): string {
  return receipt.orderId.replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase() || 'EDUVELTO';
}
export function isRedownloadExpired(receipt: Pick<StoreReceipt, 'time'>, now = Date.now()): boolean {
  const t = Date.parse(receipt.time);
  return Number.isFinite(t) && now - t > REDOWNLOAD_WINDOW_DAYS * 86400000;
}

function trigger(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}

/** Stamp PDF bytes: three diagonal eduvelto.com watermarks plus a
 * buyer-ID footer on every page. Pure (no DOM) so it is unit-testable
 * and reusable for PDFs inside ZIP products. */
export async function stampPdfBytes(bytes: ArrayBuffer | Uint8Array, buyer: string, date: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    for (const [x, y] of [[width * 0.12, height * 0.68], [width * 0.38, height * 0.42], [width * 0.62, height * 0.16]] as const) {
      page.drawText('eduvelto.com', { x, y, size: 30, font, color: rgb(0.04, 0.24, 0.17), opacity: 0.07, rotate: degrees(35) });
    }
    page.drawText(`Eduvelto Buyer ID: ${buyer} • ${date} • eduvelto.com`, {
      x: 36, y: 18, size: 8, font, color: rgb(0.04, 0.24, 0.17), opacity: 0.75,
    });
  }
  return doc.save();
}

/** Stamp every PDF inside a ZIP product (13 Dec 2026, Claude gap
 * audit — ZIPs previously downloaded unstamped). Non-PDF entries are
 * kept as-is; a PDF that fails to stamp is kept original rather than
 * blocking the paid download. Throws only if the ZIP itself cannot
 * be read/rebuilt, so the caller can fall back to the original. */
export async function stampZipBytes(bytes: ArrayBuffer | Uint8Array, buyer: string, date: string): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(bytes);
  const pdfNames = Object.keys(zip.files).filter((name) => !zip.files[name].dir && name.toLowerCase().endsWith('.pdf'));
  for (const name of pdfNames) {
    try {
      const entryBytes = await zip.files[name].async('uint8array');
      zip.file(name, await stampPdfBytes(entryBytes, buyer, date));
    } catch {
      // Keep the original entry — never block a paid download.
    }
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

/** Stamp a purchased product in the buyer's browser. Any stamping
 * failure falls back to the original file so a paid download is
 * never blocked. */
export async function downloadStoreProduct(product: StoreProduct, receipt?: StoreReceipt): Promise<void> {
  const isZip = product.fileKind === 'zip' || product.pdfPath.toLowerCase().endsWith('.zip');
  if (!receipt || (!isZip && !product.pdfPath.endsWith('.pdf'))) {
    trigger(product.pdfPath, product.pdfFilename); return;
  }
  try {
    const bytes = await fetch(product.pdfPath).then((r) => { if (!r.ok) throw new Error('fetch'); return r.arrayBuffer(); });
    const buyer = buyerIdForReceipt(receipt);
    const date = receipt.time.slice(0, 10);
    const blob = isZip
      ? await stampZipBytes(bytes, buyer, date)
      : new Blob([(await stampPdfBytes(bytes, buyer, date)).buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    trigger(url, product.pdfFilename);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    trigger(product.pdfPath, product.pdfFilename);
  }
}
