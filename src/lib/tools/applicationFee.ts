/**
 * Application Fee Calculator — pure logic.
 * Total = fee x copies + VAT (default 15%, the standard Bangladesh
 * VAT rate — editable) + service charge. Pure functions only.
 */

export const DEFAULT_VAT_RATE = 15;

export interface ApplicationFeeInput {
  feePerApplication: number;
  copies: number;
  vatRate: number;
  serviceCharge: number;
}

export interface ApplicationFeeResult {
  baseTotal: number;
  vat: number;
  serviceCharge: number;
  grandTotal: number;
}

/**
 * Hand-check: fee 500, 2 copies, VAT 15%, charge 50 ->
 * base 1000, VAT 150, total 1200.
 */
export function calculateApplicationFee(input: ApplicationFeeInput): ApplicationFeeResult {
  const { feePerApplication, copies, vatRate, serviceCharge } = input;
  if (!Number.isFinite(feePerApplication) || feePerApplication < 0) throw new Error('Fee cannot be negative');
  if (!Number.isInteger(copies) || copies < 1) throw new Error('Copies must be at least 1');
  if (!Number.isFinite(vatRate) || vatRate < 0 || vatRate > 100) throw new Error('VAT rate must be 0–100');
  if (!Number.isFinite(serviceCharge) || serviceCharge < 0) throw new Error('Service charge cannot be negative');
  // A zero fee with no charge showed a fake ৳0 total.
  if (feePerApplication === 0 && serviceCharge === 0) {
    throw new Error('Enter a fee or a service charge above 0');
  }
  const roundPaisa = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
  const baseTotal = roundPaisa(feePerApplication * copies);
  const vat = roundPaisa(baseTotal * (vatRate / 100));
  // The charge tile showed the raw float while the total used it
  // unrounded, so the tiles could disagree by a paisa.
  const roundedCharge = roundPaisa(serviceCharge);
  const grandTotal = roundPaisa(baseTotal + vat + roundedCharge);
  if (![baseTotal, vat, roundedCharge, grandTotal].every(Number.isFinite)) {
    throw new Error('Those figures are too large — check the numbers');
  }
  return { baseTotal, vat, serviceCharge: roundedCharge, grandTotal };
}
