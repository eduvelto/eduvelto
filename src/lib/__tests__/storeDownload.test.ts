import { describe, expect, it } from 'vitest';
import { buyerIdForReceipt, isRedownloadExpired } from '../storeDownload';
describe('store download buyer stamp', () => {
  it('derives a short buyer ID', () => expect(buyerIdForReceipt({ orderId: 'ab-cd123456' })).toBe('ABCD1234'));
  it('expires re-download after the window', () => {
    expect(isRedownloadExpired({ time: '2026-12-12T00:00:00Z' }, Date.parse('2027-01-20T00:00:00Z'))).toBe(true);
    expect(isRedownloadExpired({ time: '2026-12-12T00:00:00Z' }, Date.parse('2026-12-20T00:00:00Z'))).toBe(false);
  });
});
