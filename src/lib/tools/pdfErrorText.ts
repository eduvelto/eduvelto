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
  // Depth11 slice A: image-stamper / resizer / margin messages.
  if (/Could not read this image/.test(message)) {
    return pick(lang, 'ছবিটি পড়া যায়নি — ফাইলটি নষ্ট হতে পারে, বা আসলে PNG/JPG নয়।', 'That image could not be read — it may be corrupt, or not really a PNG/JPG.');
  }
  if (/image must be a PNG or JPG|Choose an image file/.test(message)) {
    return pick(lang, 'ছবিটি PNG বা JPG হতে হবে।', 'The image must be a PNG or JPG file.');
  }
  const mmRange = message.match(/must be between ([\d.]+) and ([\d.]+) mm/);
  if (mmRange) {
    return pick(lang, `মাপ ${mmRange[1]} থেকে ${mmRange[2]} মিমি-র মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।`, `Write a size between ${mmRange[1]} and ${mmRange[2]} mm (Bangla digits work too).`);
  }
  if (/Opacity must be between/.test(message)) {
    return pick(lang, 'স্বচ্ছতা ১০% থেকে ১০০%-এর মধ্যে রাখুন।', 'Keep the opacity between 10% and 100%.');
  }
  if (/Stamp position must be|Resize direction must be|Resize content mode must be|Page size must be/.test(message)) {
    return pick(lang, 'বেছে নেওয়া বিকল্পটি ঠিক নয় — তালিকা থেকে আবার বাছুন।', 'That option is not valid — choose again from the list.');
  }
  if (/Add at least one margin/.test(message)) {
    return pick(lang, 'অন্তত এক দিকে মার্জিন দিন — চার দিকেই ০ হলে কিছু বদলাবে না।', 'Add at least one margin — with 0 on all four sides nothing changes.');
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
  // Depth8 PDF slice: unlocker / cropper / grayscale / header-footer
  // engine messages, which those UIs used to show raw in English.
  if (/Wrong password/.test(message)) {
    return pick(
      lang,
      'পাসওয়ার্ড ভুল — ফাইলটি আনলক করা যায়নি। পাসওয়ার্ড দেখে আবার চেষ্টা করুন (ফাইলটি বেশি নষ্ট হলেও এমন হতে পারে)।',
      'Wrong password — the file could not be unlocked. Check the password and try again (or the file may be too damaged to open).',
    );
  }
  if (/needs a password to open/.test(message)) {
    return pick(
      lang,
      'এই PDF খুলতে পাসওয়ার্ড লাগবে — পাসওয়ার্ডের ঘরে তা লিখুন। অজানা পাসওয়ার্ড ফেরত পাওয়া যায় না।',
      'This PDF needs a password to open — type it in the password field. An unknown password cannot be recovered.',
    );
  }
  if (/memory ran out/i.test(message)) {
    return pick(
      lang,
      'এই ফাইলটি এই ডিভাইসে করা যায়নি — কাজের সময় মেমরি শেষ হয়ে গেছে। অন্য ট্যাব/অ্যাপ বন্ধ করে আবার চেষ্টা করুন, অথবা PDF-টি ভাগ করে ছোট অংশে করুন।',
      'This PDF could not be processed on this device — its memory ran out while compressing. Close other tabs/apps and try again, or split the PDF into smaller parts first.',
    );
  }
  const largerThan = message.match(/larger than (\d+) MB/);
  if (largerThan) {
    return pick(
      lang,
      `ফাইলটি ${largerThan[1]} MB-এর বেশি — ছোট PDF বাছুন।`,
      `This PDF is larger than ${largerThan[1]} MB — choose a smaller file.`,
    );
  }
  if (/password-protected — remove the password/.test(message)) {
    return pick(
      lang,
      'এই PDF-এ পাসওয়ার্ড দেওয়া আছে — আগে পাসওয়ার্ড সরিয়ে নিন।',
      'This PDF is password-protected — remove the password first.',
    );
  }
  const tooManyPages = message.match(/has (\d+) pages — this tool (?:converts|processes) up to (\d+)/);
  if (tooManyPages) {
    return pick(
      lang,
      `এই PDF-এ ${tooManyPages[1]}টি পাতা আছে — একবারে সর্বোচ্চ ${tooManyPages[2]} পাতা করা যায়।`,
      `This PDF has ${tooManyPages[1]} pages — this tool handles up to ${tooManyPages[2]} pages at a time.`,
    );
  }
  if (/no readable text/.test(message)) {
    return pick(
      lang,
      'এই PDF-এ পড়ার মতো লেখা পাওয়া যায়নি — এটি সম্ভবত স্ক্যান করা বা ছবির PDF।',
      'No readable text was found in this PDF — it is probably a scanned or image PDF.',
    );
  }
  if (/edge must be 0 or more/.test(message)) {
    return pick(
      lang,
      'কাটার পরিমাণ ০ বা তার বেশি লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write each crop amount as 0 or more (Bangla digits work too).',
    );
  }
  if (/margins must be less than the page/.test(message)) {
    return pick(
      lang,
      'দুই দিকের কাটা মিলে পাতার মাপের চেয়ে কম হতে হবে — পরিমাণ কমান।',
      'The margins from both sides together must be less than the page size — reduce the amounts.',
    );
  }
  if (/Region needs|Region must fit/.test(message)) {
    return pick(
      lang,
      'নির্দিষ্ট অংশ ঠিকমতো দেওয়া হয়নি — ডান দিক বাম দিকের চেয়ে বড় ও নিচের দিক ওপরের চেয়ে বড় হতে হবে, আর অংশটি পাতার ভেতরে থাকতে হবে।',
      'The region is not valid — Right must be greater than Left, Bottom greater than Top, and the region must fit inside the page.',
    );
  }
  if (/Auto-detect padding/.test(message)) {
    return pick(lang, 'স্বয়ংক্রিয় কাটার বাড়তি জায়গা ০ থেকে ৭২ পয়েন্টের মধ্যে রাখুন।', 'Keep the auto-detect padding between 0 and 72 pt.');
  }
  if (/Write a header or a footer/.test(message)) {
    return pick(lang, 'হেডার বা ফুটার (বা দুটোই) লিখুন — দুটোই খালি।', 'Write a header or a footer (or both) — both are empty.');
  }
  if (/Text size must be between 6 and 24/.test(message)) {
    return pick(
      lang,
      'অক্ষরের আকার ৬ থেকে ২৪ পয়েন্টের মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write a text size between 6 and 24 pt (Bangla digits work too).',
    );
  }
  if (/wider than the page/.test(message)) {
    return pick(
      lang,
      'হেডার/ফুটারের লেখা পাতার চেয়ে চওড়া — লেখা ছোট করুন বা অক্ষরের আকার কমান।',
      'The header/footer text is wider than the page — shorten the text or use a smaller text size.',
    );
  }
  if (/No page would be stamped/.test(message)) {
    return pick(
      lang,
      'কোনো পাতায় বসানো যাবে না — বাছা পাতা ও প্রথম পাতা বাদ দেওয়ার বিকল্প মিলে কিছুই বাকি থাকে না।',
      'No page would be stamped — the chosen pages and the skip-first-page option leave nothing to stamp.',
    );
  }
  if (/Quality must be/.test(message)) {
    return pick(lang, 'মান বাছুন — সাধারণ, ভালো বা ছাপার।', 'Choose a quality — Standard, High, or Print.');
  }
  if (/Could not unlock|Could not protect/.test(message)) {
    return pick(
      lang,
      'কাজটি করা যায়নি — ফাইলটি নষ্ট হতে পারে। ফাইল ও পাসওয়ার্ড দেখে আবার চেষ্টা করুন।',
      'That did not work — the file may be corrupt. Check the file and password, then try again.',
    );
  }
  // Depth9 PDF slice: reverser/odd-even/interleaver/inserter/remover/
  // flattener/n-up engine messages, shown raw in English before.
  if (/Blank pages each time must be/.test(message)) {
    return pick(
      lang,
      'প্রতিবার ১ থেকে ১০টি ফাঁকা পাতা যোগ করা যায় (বাংলা সংখ্যাও চলবে)।',
      'Blank pages each time must be between 1 and 10 (Bangla digits work too).',
    );
  }
  if (/too many pages; add at most/.test(message)) {
    return pick(
      lang,
      'এত ফাঁকা পাতা যোগ করলে ফাইলটি অনেক বড় হয়ে যাবে — প্রতিবারের সংখ্যা কমান।',
      'That would make the file far too large — reduce the number of blank pages each time.',
    );
  }
  if (/Margin and gap are too large/.test(message)) {
    return pick(
      lang,
      'চারপাশের ফাঁকা জায়গা ও পাতার মাঝের ফাঁক এই শিটের জন্য বেশি বড় — ফাঁক কমান বা বড় শিট বাছুন (বাংলা সংখ্যাও চলবে)।',
      'The margin and gap are too large for this sheet — reduce them or pick a bigger sheet (Bangla digits work too).',
    );
  }
  if (/must be between \d+ and \d+ mm/.test(message)) {
    return pick(
      lang,
      'ফাঁকের মাপ ০ থেকে ৫০ মিমি-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write the margin and gap between 0 and 50 mm (Bangla digits work too).',
    );
  }
  if (/Could not flatten this form/.test(message)) {
    return pick(
      lang,
      'ফর্মটি ফ্ল্যাট করা যায়নি — উত্তরগুলোতে এমন অক্ষর থাকতে পারে যা পাতায় বসানো যায় না। পূরণ করার মতো আসল ফাইলটি রেখে দিন।',
      'This form could not be flattened — the answers may use characters that cannot be baked into the page. Keep the fillable original.',
    );
  }
  const pageMissing = message.match(/Page (.+?) does not exist — this PDF has (\d+) page/);
  if (pageMissing) {
    return pick(
      lang,
      `${pageMissing[1]} নম্বর পাতা নেই — এই PDF-এ মোট ${pageMissing[2]}টি পাতা আছে।`,
      `Page ${pageMissing[1]} does not exist — this PDF has ${pageMissing[2]} page(s).`,
    );
  }
  if (/Stamp position must be/.test(message)) {
    return pick(lang, 'নম্বরের অবস্থান ঠিকমতো বাছুন।', 'Choose a valid stamp position.');
  }
  if (/Bates (number|prefix|digits)|First Bates/.test(message)) {
    return pick(
      lang,
      'বেটস নম্বরের সেটিংস ঠিক করুন — প্রথম নম্বর পুরো সংখ্যা, অঙ্ক ১–১২, উপসর্গ/প্রত্যয় সর্বোচ্চ ৬০ অক্ষর (বাংলা সংখ্যাও চলবে)।',
      'Check the Bates settings — whole first number, 1–12 digits, prefix/suffix at most 60 characters (Bangla digits work too).',
    );
  }
  if (/does not fit on the page/.test(message)) {
    return pick(
      lang,
      'নম্বরটি পাতায় ধরছে না — উপসর্গ/প্রত্যয় ছোট করুন, অক্ষরের আকার বা কিনারা থেকে দূরত্ব কমান।',
      'The stamp does not fit on the page — shorten the prefix/suffix, or reduce the text size or edge distance.',
    );
  }
  const comparePages = message.match(/longer PDF has (\d+) pages — this tool compares up to (\d+)/);
  if (comparePages) {
    return pick(
      lang,
      `বড় ফাইলটিতে ${comparePages[1]}টি পাতা আছে — এই টুল একবারে সর্বোচ্চ ${comparePages[2]}টি পাতা তুলনা করে। ফাইলটি ভাগ করে আবার চেষ্টা করুন।`,
      `The longer PDF has ${comparePages[1]} pages — this tool compares up to ${comparePages[2]} pages at a time. Split the file and try again.`,
    );
  }
  if (/Tolerance must be/.test(message)) {
    return pick(lang, 'সহনশীলতা ০ থেকে ৯০-এর মধ্যে রাখুন।', 'Keep the tolerance between 0 and 90.');
  }
  const readOnlyField = message.match(/Field "([^"]*)" is read-only/);
  if (readOnlyField) {
    return pick(
      lang,
      `"${readOnlyField[1]}" ঘরটি শুধু পড়ার জন্য — এটি বদলানো যায় না।`,
      `Field "${readOnlyField[1]}" is read-only — it cannot be changed.`,
    );
  }
  const fieldMax = message.match(/Field "([^"]*)" holds at most (\d+) characters/);
  if (fieldMax) {
    return pick(
      lang,
      `"${fieldMax[1]}" ঘরে সর্বোচ্চ ${fieldMax[2]}টি অক্ষর ধরে — উত্তরটি ছোট করুন।`,
      `Field "${fieldMax[1]}" holds at most ${fieldMax[2]} characters — shorten the answer.`,
    );
  }
  if (/Fill at least one field/.test(message)) {
    return pick(lang, 'অন্তত একটি ঘরে উত্তর লিখুন।', 'Fill at least one field before saving.');
  }
  if (/No field named|is not a choice of field|cannot be filled here|signature field/.test(message)) {
    return pick(
      lang,
      'ফর্মের কোনো ঘরে এই উত্তর বসানো যায়নি — ঘরগুলো আবার দেখে চেষ্টা করুন।',
      'That answer could not be written into the form — check the fields and try again.',
    );
  }
  if (/Could not draw the answers|Could not save this form/.test(message)) {
    return pick(
      lang,
      'ফর্মটি সংরক্ষণ করা যায়নি — কোনো ঘরে এমন অক্ষর থাকতে পারে যা ফর্মের অক্ষরে বসে না।',
      'Could not save this form — a field may hold characters the form font cannot write.',
    );
  }
  if (/Minimum image size must be/.test(message)) {
    return pick(
      lang,
      'ছোট ছবি বাদ দেওয়ার মাপ ০ থেকে ১০০০০-এর মধ্যে পুরো সংখ্যায় লিখুন (বাংলা সংখ্যাও চলবে)।',
      'Write the minimum image size as a whole number between 0 and 10000 (Bangla digits work too).',
    );
  }
  if (/text item is empty|freehand line needs|box item must|picture item must|opacity must|line width must|invalid position or size/.test(message)) {
    return pick(
      lang,
      'পাতায় বসানো কোনো জিনিস ঠিকমতো তৈরি হয়নি — খালি লেখা বা খুব ছোট আকৃতি সরিয়ে আবার চেষ্টা করুন।',
      'One of the items on the page is not valid — remove empty text or tiny shapes and try again.',
    );
  }
  if (/picture could not be read/.test(message)) {
    return pick(lang, 'ছবিটি পড়া যায়নি — PNG বা JPG ফাইল বাছুন।', 'That picture could not be read — choose a PNG or JPG file.');
  }
  if (/Outer margin .* too large for this sheet/.test(message)) {
    return pick(
      lang,
      'বাইরের ফাঁকা জায়গা এই শিটের জন্য বেশি বড় — ফাঁক কমান বা বড় শিট বাছুন।',
      'The outer margin is too large for this sheet — reduce it or pick a bigger sheet.',
    );
  }
  if (/larger than \d+ MB|is empty or not a file/.test(message)) {
    return pick(lang, 'একটি ফাইল খালি বা অনেক বড় — ছোট সঠিক PDF বাছুন।', 'One file is empty or too large — choose a smaller valid PDF.');
  }
  if (/Pages per sheet must be/.test(message)) {
    return pick(lang, 'প্রতি শিটে ২, ৪, ৬, ৮, ৯ বা ১৬ পাতা বাছুন।', 'Choose 2, 4, 6, 8, 9 or 16 pages per sheet.');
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
