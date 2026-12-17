/**
 * Bangla/English text for the PDF page-operation engine errors
 * (depth batch 4, 17 Dec 2026).
 *
 * The engines in pdfPageOps.ts / pdfSplitter.ts throw English
 * messages (they are shared, tested logic). The tool UIs used to show
 * `error.message` raw, so a Bangla user picking page 99 of a 5-page
 * PDF got an English sentence. This pure mapper turns the known
 * engine messages into honest bn/en text, keeping the numbers that
 * matter (which page, how many pages the file has). Unknown messages
 * fall back to a plain bn/en sentence instead of leaking raw English
 * into the Bangla UI. No browser/no-upload claim is made anywhere.
 */

export type PdfErrorLang = 'bn' | 'en';

function pick(lang: PdfErrorLang, bn: string, en: string): string {
  return lang === 'bn' ? bn : en;
}

export function localizePdfError(error: unknown, lang: PdfErrorLang): string {
  const message = error instanceof Error ? error.message : String(error ?? '');

  const outOfRange = message.match(
    /Page (.+?)(?: \(entry \d+\))? is out of range: this PDF has (\d+) page/,
  );
  if (outOfRange) {
    return pick(
      lang,
      `${outOfRange[1]} নম্বর পাতা নেই — এই PDF-এ মোট ${outOfRange[2]}টি পাতা আছে। ১ থেকে ${outOfRange[2]}-এর মধ্যে পাতা বাছুন।`,
      `Page ${outOfRange[1]} does not exist — this PDF has ${outOfRange[2]} page(s). Choose pages between 1 and ${outOfRange[2]}.`,
    );
  }
  if (/Page selection must not be empty/.test(message)) {
    return pick(
      lang,
      'পাতা বাছাই খালি — যেমন 1,3-5 লিখুন (বাংলা সংখ্যাও চলবে)।',
      'The page selection is empty — write something like 1,3-5 (Bangla digits work too).',
    );
  }
  const invalidNumber = message.match(/Invalid page number "([^"]*)"/);
  if (invalidNumber) {
    return pick(
      lang,
      `"${invalidNumber[1]}" সঠিক পাতার নম্বর নয় — যেমন 1,3-5 লিখুন।`,
      `"${invalidNumber[1]}" is not a valid page number — write something like 1,3-5.`,
    );
  }
  const invalidRange = message.match(/Invalid page range "([^"]*)": start must not exceed end/);
  if (invalidRange) {
    return pick(
      lang,
      `"${invalidRange[1]}" পরিসরটি উল্টো — ছোট নম্বর আগে লিখুন, যেমন 3-5।`,
      `The range "${invalidRange[1]}" is backwards — put the smaller number first, like 3-5.`,
    );
  }
  if (/Invalid page (selection|range)/.test(message)) {
    return pick(
      lang,
      'পাতা বাছাই ঠিকমতো লেখা হয়নি — যেমন 1,3-5 লিখুন (কমা ও ড্যাশ দিয়ে)।',
      'The page selection is not written correctly — write something like 1,3-5 (with commas and dashes).',
    );
  }
  if (/would leave an empty PDF/.test(message)) {
    return pick(
      lang,
      'সব পাতা সরালে ফাঁকা PDF হয়ে যাবে — অন্তত একটি পাতা রাখুন।',
      'Removing those pages would leave an empty PDF — keep at least one page.',
    );
  }
  if (/At least one page/.test(message)) {
    return pick(lang, 'অন্তত একটি পাতা বাছুন।', 'Choose at least one page.');
  }
  if (/Watermark text must not be empty/.test(message)) {
    return pick(lang, 'ওয়াটারমার্কের লেখা খালি রাখা যাবে না।', 'The watermark text must not be empty.');
  }
  if (/Watermark text must be 60/.test(message)) {
    return pick(
      lang,
      'ওয়াটারমার্কের লেখা সর্বোচ্চ ৬০ অক্ষরের হতে পারবে।',
      'The watermark text must be 60 characters or fewer.',
    );
  }
  if (/Watermark opacity/.test(message)) {
    return pick(lang, 'অস্বচ্ছতা ০-এর বেশি ও ১-এর মধ্যে রাখুন।', 'Keep the opacity above 0 and at most 1.');
  }
  if (/Watermark font size/.test(message)) {
    return pick(
      lang,
      'অক্ষরের আকার ৮ থেকে ২০০ পয়েন্টের মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write a font size between 8 and 200 points (Bangla digits work too).',
    );
  }
  if (/Watermark rotation/.test(message)) {
    return pick(
      lang,
      'ঘোরানো −৯০ থেকে ৯০ ডিগ্রির মধ্যে রাখুন।',
      'Keep the rotation between -90 and 90 degrees.',
    );
  }
  if (/Custom format must contain \{n\}/.test(message)) {
    return pick(
      lang,
      'নিজের ধরনে {n} থাকতেই হবে — যেমন — {n} —।',
      'The custom format must contain {n} — for example — {n} —.',
    );
  }
  if (/Starting number must be/.test(message)) {
    return pick(
      lang,
      'শুরুর নম্বর ১ বা তার বেশি পূর্ণ সংখ্যা লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write a starting number that is a whole number of 1 or more (Bangla digits work too).',
    );
  }
  if (/Font size must be between 8 and 24/.test(message)) {
    return pick(
      lang,
      'অক্ষরের আকার ৮ থেকে ২৪-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write a font size between 8 and 24 (Bangla digits work too).',
    );
  }
  if (/must be 90, 180 or 270/.test(message)) {
    return pick(
      lang,
      'ঘূর্ণন শুধু ৯০°, ১৮০° বা ২৭০° হতে পারবে।',
      'Rotation can only be 90°, 180° or 270°.',
    );
  }
  if (/Could not read this file as a PDF|not a PDF|corrupt/.test(message)) {
    return pick(
      lang,
      'ফাইলটি PDF হিসেবে পড়া যায়নি — ফাইলটি নষ্ট, পাসওয়ার্ড দেওয়া, বা PDF নয়।',
      'This file could not be read as a PDF — it may be corrupt, password-protected, or not a PDF.',
    );
  }
  if (/non-empty PDF file is required|needs a non-empty/.test(message)) {
    return pick(lang, 'আগে একটি PDF ফাইল বাছুন।', 'Choose a PDF file first.');
  }
  return pick(
    lang,
    'কাজটি করা যায়নি — ফাইল ও সেটিংস দেখে আবার চেষ্টা করুন।',
    'That did not work — check the file and the settings, then try again.',
  );
}

/** True when a picked file looks like a PDF by type or name.
 *  An empty MIME type (some Android pickers) still passes when the
 *  name ends in .pdf; the engine then proves it really parses. */
export function looksLikePdf(file: { type: string; name: string }): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}
