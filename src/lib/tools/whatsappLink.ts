/**
 * WhatsApp Link Generator — pure functions. Builds a wa.me link from a
 * phone number and message. A leading 0 is treated as a Bangladesh
 * mobile number (0 -> 880, then 1[3-9] + 8 digits); 00 and + are
 * international prefixes; a trunk 0 after 880 is dropped. Letters or
 * other stray characters are refused rather than silently stripped,
 * so a mistyped number cannot quietly become a different person's link.
 */
export function normalizePhone(raw: string): string {
  // Bangla digits (০১৭…) are common when copying a local number.
  const ascii = raw.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const trimmed = ascii.trim();
  if (!/^\+?[\d\s\-().]+$/.test(trimmed)) return '';
  let digits = trimmed.replace(/[^\d]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `880${digits.slice(1)}`;
  // +880 017… — drop the trunk 0 after the country code.
  if (/^8800\d{10}$/.test(digits)) digits = `880${digits.slice(4)}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string, lang: 'bn' | 'en' = 'en'): string {
  const digits = normalizePhone(phone);
  const fail = () => {
    throw new Error(lang === 'bn'
      ? 'সঠিক ফোন নম্বর দিন — দেশের কোডসহ (যেমন 8801712345678) বা 0 দিয়ে শুরু বাংলাদেশি মোবাইল নম্বর (যেমন 01712345678)।'
      : 'Enter a valid phone number with country code (e.g. 8801712345678) or a Bangladesh mobile number starting with 0 (e.g. 01712345678).');
  };
  if (!/^\d{8,15}$/.test(digits) || digits.startsWith('0')) fail();
  // Bangladesh numbers must be a real mobile shape: 880 + 1[3-9] + 8 digits.
  if (digits.startsWith('880') && !/^8801[3-9]\d{8}$/.test(digits)) fail();
  const base = `https://wa.me/${digits}`;
  return message.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}
