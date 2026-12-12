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

/** Stamp a purchased PDF in the buyer's browser: three diagonal
 * eduvelto.com watermarks plus a buyer-ID footer on every page.
 * ZIP products and any stamping failure fall back to the original
 * file so a paid download is never blocked. */
export async function downloadStoreProduct(product: StoreProduct, receipt?: StoreReceipt): Promise<void> {
  if (!receipt || product.fileKind === 'zip' || !product.pdfPath.endsWith('.pdf')) {
    trigger(product.pdfPath, product.pdfFilename); return;
  }
  try {
    const [{ PDFDocument, StandardFonts, degrees, rgb }, bytes] = await Promise.all([
      import('pdf-lib'),
      fetch(product.pdfPath).then((r) => { if (!r.ok) throw new Error('fetch'); return r.arrayBuffer(); }),
    ]);
    const doc = await PDFDocument.load(bytes);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const buyer = buyerIdForReceipt(receipt);
    const date = receipt.time.slice(0, 10);
    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      for (const [x, y] of [[width * 0.12, height * 0.68], [width * 0.38, height * 0.42], [width * 0.62, height * 0.16]] as const) {
        page.drawText('eduvelto.com', { x, y, size: 30, font, color: rgb(0.04, 0.24, 0.17), opacity: 0.07, rotate: degrees(35) });
      }
      page.drawText(`Eduvelto Buyer ID: ${buyer} • ${date} • eduvelto.com`, {
        x: 36, y: 18, size: 8, font, color: rgb(0.04, 0.24, 0.17), opacity: 0.75,
      });
    }
    const out = await doc.save();
    const url = URL.createObjectURL(new Blob([out.buffer as ArrayBuffer], { type: 'application/pdf' }));
    trigger(url, product.pdfFilename);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    trigger(product.pdfPath, product.pdfFilename);
  }
}
