/**
 * Credit Card Validator — Luhn check ONLY. This checks whether a number
 * is structurally well-formed; it does NOT check whether a card is real,
 * active, or belongs to anyone. NEVER enter a real card number here —
 * use a test number (e.g. 4242 4242 4242 4242). Pure functions, no DOM.
 */
export type CardBrand = 'Visa' | 'Mastercard' | 'American Express' | 'Discover' | 'Unknown';

/** Brand from the issuer prefix ranges (not just the first digit). */
export function detectCardBrand(digits: string): CardBrand {
  if (/^4/.test(digits)) return 'Visa';
  const first2 = Number(digits.slice(0, 2));
  const first4 = Number(digits.slice(0, 4));
  const first6 = Number(digits.slice(0, 6));
  if ((first2 >= 51 && first2 <= 55) || (first4 >= 2221 && first4 <= 2720)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (first4 === 6011 || first2 === 65 || (Number(digits.slice(0, 3)) >= 644 && Number(digits.slice(0, 3)) <= 649)
    || (first6 >= 622126 && first6 <= 622925)) return 'Discover';
  return 'Unknown';
}

/** Lengths each brand actually issues; Unknown accepts the 13-19 range. */
const BRAND_LENGTHS: Record<CardBrand, number[]> = {
  Visa: [13, 16, 19],
  Mastercard: [16],
  'American Express': [15],
  Discover: [16, 19],
  Unknown: [13, 14, 15, 16, 17, 18, 19],
};

export function luhnCheck(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  let doubleNext = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (doubleNext) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleNext = !doubleNext;
  }
  return sum % 10 === 0;
}

export interface CardValidation {
  digits: string;
  brand: CardBrand;
  length: number;
  luhnValid: boolean;
  /** True when the length is one the detected brand actually issues. */
  brandLengthValid: boolean;
  /** Luhn passes AND the length fits the brand. Still not proof of a real card. */
  structurallyValid: boolean;
}

export function validateCardNumber(input: string, lang: 'bn' | 'en' = 'en'): CardValidation {
  const ascii = input.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const digits = ascii.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) {
    throw new Error(lang === 'bn'
      ? 'শুধু সংখ্যা লিখুন (স্পেস আর হাইফেন চলবে)।'
      : 'Enter digits only (spaces and dashes are allowed).');
  }
  if (digits.length < 13 || digits.length > 19) {
    throw new Error(lang === 'bn' ? 'কার্ড নম্বর ১৩–১৯ অঙ্কের হয়।' : 'A card number has 13–19 digits.');
  }
  const brand = detectCardBrand(digits);
  const luhnValid = luhnCheck(digits);
  const brandLengthValid = BRAND_LENGTHS[brand].includes(digits.length);
  return {
    digits,
    brand,
    length: digits.length,
    luhnValid,
    brandLengthValid,
    structurallyValid: luhnValid && brandLengthValid,
  };
}

/** Mask all but the last 4 digits, grouped in fours: •••• •••• •••• 4242. */
export function maskCardNumber(digits: string): string {
  const masked = `${'•'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
  return masked.replace(/(.{4})(?=.)/g, '$1 ');
}
