// E-Passport Fee Calculator — unit tests.
// Every expected value below is hand-computed from the DIP fee table.
import { describe, it, expect } from 'vitest';
import {
  PASSPORT_DELIVERY_TIMES,
  PASSPORT_FEES,
  TEN_YEAR_MIN_AGE,
  isTenYearAllowed,
  lookupPassportFee,
  totalPassportFee,
} from '../../tools/passportFee';

describe('lookupPassportFee', () => {
  it('48 pages / 10 years / Express is ৳8,050', () => {
    expect(lookupPassportFee({ pages: 48, validityYears: 10, delivery: 'express' })).toBe(8050);
  });

  it('covers the whole DIP table', () => {
    expect(PASSPORT_FEES[48][5]).toEqual({ regular: 4025, express: 6325, superExpress: 8625 });
    expect(PASSPORT_FEES[48][10]).toEqual({ regular: 5750, express: 8050, superExpress: 10350 });
    expect(PASSPORT_FEES[64][5]).toEqual({ regular: 6325, express: 8625, superExpress: 12075 });
    expect(PASSPORT_FEES[64][10]).toEqual({ regular: 8050, express: 10350, superExpress: 13800 });
  });

  it('cheapest is 48 pages / 5 years / Regular at ৳4,025', () => {
    expect(lookupPassportFee({ pages: 48, validityYears: 5, delivery: 'regular' })).toBe(4025);
  });

  it('dearest is 64 pages / 10 years / Super Express at ৳13,800', () => {
    expect(lookupPassportFee({ pages: 64, validityYears: 10, delivery: 'superExpress' })).toBe(13800);
  });

  it('delivery times are the DIP ones', () => {
    expect(PASSPORT_DELIVERY_TIMES.regular.en).toBe('Within 15 working days / 21 days');
    expect(PASSPORT_DELIVERY_TIMES.express.en).toBe('7 / 10 days');
    expect(PASSPORT_DELIVERY_TIMES.superExpress.en).toBe('2 working days');
  });

  it('rejects 10-year validity for an applicant under 18', () => {
    expect(() => lookupPassportFee({ pages: 48, validityYears: 10, delivery: 'regular', ageYears: 17 })).toThrow(
      /18/,
    );
    // 18 is allowed, and 5 years has no age limit.
    expect(lookupPassportFee({ pages: 48, validityYears: 10, delivery: 'regular', ageYears: 18 })).toBe(5750);
    expect(lookupPassportFee({ pages: 48, validityYears: 5, delivery: 'regular', ageYears: 10 })).toBe(4025);
  });
});

describe('isTenYearAllowed', () => {
  it('18 and above may take 10 years; below 18 may not', () => {
    expect(TEN_YEAR_MIN_AGE).toBe(18);
    expect(isTenYearAllowed(18)).toBe(true);
    expect(isTenYearAllowed(25)).toBe(true);
    expect(isTenYearAllowed(17)).toBe(false);
  });
});

describe('totalPassportFee', () => {
  it('৳8,050 × 3 applicants is ৳24,150', () => {
    expect(totalPassportFee(8050, 3)).toBe(24150);
  });

  it('rejects fewer than 1 applicant', () => {
    expect(() => totalPassportFee(8050, 0)).toThrow(/applicants/);
    expect(() => totalPassportFee(8050, 1.5)).toThrow(/applicants/);
  });
});
