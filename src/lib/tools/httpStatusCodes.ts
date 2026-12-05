// Eduvelto — HTTP status codes reference data (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// The list is the standard IANA registry (RFC 9110), plus 418, which the
// registry reserves — exactly the scope of the PrintxPDF HTTP Status Codes
// page. 104 is NOT listed: it is a temporary registration that expired
// 13 Nov 2026. Names are the official English names; meanings are plain
// Bangla (and plain English for the CSV export). Pure data + filtering,
// unit-testable in Node — no browser APIs.

export type HttpStatusClass = '1xx' | '2xx' | '3xx' | '4xx' | '5xx';

export interface HttpStatusCode {
  code: number;
  name: string;
  class: HttpStatusClass;
  meaningBn: string;
  meaningEn: string;
}

export const HTTP_STATUS_CLASS_LABELS: Record<HttpStatusClass, { bn: string; en: string }> = {
  '1xx': { bn: 'তথ্যমূলক', en: 'Informational' },
  '2xx': { bn: 'সফল', en: 'Success' },
  '3xx': { bn: 'পুনর্নির্দেশ', en: 'Redirection' },
  '4xx': { bn: 'ক্লায়েন্টের ভুল', en: 'Client error' },
  '5xx': { bn: 'সার্ভারের ভুল', en: 'Server error' },
};

export const HTTP_STATUS_CODES: HttpStatusCode[] = [
  { code: 100, name: 'Continue', class: '1xx', meaningBn: 'অনুরোধ পাওয়া গেছে, বাকিটা পাঠিয়ে যান।', meaningEn: 'Request received, keep sending the rest.' },
  { code: 101, name: 'Switching Protocols', class: '1xx', meaningBn: 'প্রোটোকল বদলানো হচ্ছে।', meaningEn: 'Switching to a different protocol.' },
  { code: 102, name: 'Processing', class: '1xx', meaningBn: 'অনুরোধ প্রক্রিয়াধীন, আরও সময় লাগবে।', meaningEn: 'Request is being processed; it will take longer.' },
  { code: 103, name: 'Early Hints', class: '1xx', meaningBn: 'মূল উত্তরের আগে কিছু তথ্য পাঠানো হচ্ছে।', meaningEn: 'Some hints are sent before the main response.' },
  { code: 200, name: 'OK', class: '2xx', meaningBn: 'অনুরোধ সফল হয়েছে।', meaningEn: 'The request succeeded.' },
  { code: 201, name: 'Created', class: '2xx', meaningBn: 'নতুন কিছু তৈরি হয়েছে।', meaningEn: 'Something new was created.' },
  { code: 202, name: 'Accepted', class: '2xx', meaningBn: 'অনুরোধ গৃহীত হয়েছে, পরে প্রক্রিয়া করা হবে।', meaningEn: 'The request was accepted and will be processed later.' },
  { code: 203, name: 'Non-Authoritative Information', class: '2xx', meaningBn: 'তথ্য এসেছে, তবে মূল উৎস থেকে নয়।', meaningEn: 'Information came back, but not from the original source.' },
  { code: 204, name: 'No Content', class: '2xx', meaningBn: 'সফল, কিন্তু ফেরত দেওয়ার মতো কিছু নেই।', meaningEn: 'Success, but there is nothing to return.' },
  { code: 205, name: 'Reset Content', class: '2xx', meaningBn: 'সফল; ফরমটি আবার শুরু থেকে পূরণ করুন।', meaningEn: 'Success; fill the form again from the start.' },
  { code: 206, name: 'Partial Content', class: '2xx', meaningBn: 'চাওয়া অংশটুকুই পাঠানো হয়েছে।', meaningEn: 'Only the requested part was sent.' },
  { code: 207, name: 'Multi-Status', class: '2xx', meaningBn: 'একাধিক অবস্থা একসঙ্গে জানানো হচ্ছে।', meaningEn: 'Several statuses are reported together.' },
  { code: 208, name: 'Already Reported', class: '2xx', meaningBn: 'এই তথ্য আগেই জানানো হয়েছে।', meaningEn: 'This information was already reported.' },
  { code: 226, name: 'IM Used', class: '2xx', meaningBn: 'পরিবর্তনসহ (ডেল্টা) উত্তর দেওয়া হয়েছে।', meaningEn: 'The response contains only the changes (a delta).' },
  { code: 300, name: 'Multiple Choices', class: '3xx', meaningBn: 'একাধিক ঠিকানা আছে, একটা বেছে নিন।', meaningEn: 'There are several addresses to choose from.' },
  { code: 301, name: 'Moved Permanently', class: '3xx', meaningBn: 'ঠিকানা স্থায়ীভাবে বদলে গেছে।', meaningEn: 'The address has moved permanently.' },
  { code: 302, name: 'Found', class: '3xx', meaningBn: 'সাময়িকভাবে অন্য ঠিকানায় পাঠানো হচ্ছে।', meaningEn: 'Redirected to another address for now.' },
  { code: 303, name: 'See Other', class: '3xx', meaningBn: 'অন্য ঠিকানায় গিয়ে ফল দেখুন (GET দিয়ে)।', meaningEn: 'See the result at another address (with GET).' },
  { code: 304, name: 'Not Modified', class: '3xx', meaningBn: 'আগের কপিই এখনো ঠিক আছে, নতুন করে পাঠানো হলো না।', meaningEn: 'The earlier copy is still good, so nothing new was sent.' },
  { code: 305, name: 'Use Proxy', class: '3xx', meaningBn: 'প্রক্সি দিয়ে যেতে হবে (এখন আর প্রায় ব্যবহৃত হয় না)।', meaningEn: 'Go through a proxy (hardly used any more).' },
  { code: 306, name: '(Unused)', class: '3xx', meaningBn: 'ব্যবহার হয় না; সংরক্ষিত আছে।', meaningEn: 'Not used; reserved.' },
  { code: 307, name: 'Temporary Redirect', class: '3xx', meaningBn: 'সাময়িক ঠিকানা বদল; পদ্ধতি ও তথ্য একই থাকবে।', meaningEn: 'Temporary move; the method and body stay the same.' },
  { code: 308, name: 'Permanent Redirect', class: '3xx', meaningBn: 'স্থায়ী ঠিকানা বদল; পদ্ধতি ও তথ্য একই থাকবে।', meaningEn: 'Permanent move; the method and body stay the same.' },
  { code: 400, name: 'Bad Request', class: '4xx', meaningBn: 'অনুরোধটি ভুলভাবে লেখা হয়েছে।', meaningEn: 'The request was written wrongly.' },
  { code: 401, name: 'Unauthorized', class: '4xx', meaningBn: 'আগে লগইন করতে হবে।', meaningEn: 'Log in first.' },
  { code: 402, name: 'Payment Required', class: '4xx', meaningBn: 'টাকা দিতে হবে (এখনো সেভাবে ব্যবহৃত হয় না)।', meaningEn: 'Payment is required (not really used that way yet).' },
  { code: 403, name: 'Forbidden', class: '4xx', meaningBn: 'আপনি কে তা জানা আছে, তবু অনুমতি নেই।', meaningEn: 'The server knows who you are and still refuses.' },
  { code: 404, name: 'Not Found', class: '4xx', meaningBn: 'চাওয়া জিনিসটি পাওয়া যায়নি।', meaningEn: 'What was asked for could not be found.' },
  { code: 405, name: 'Method Not Allowed', class: '4xx', meaningBn: 'এই পদ্ধতিতে (যেমন POST) এই ঠিকানায় কাজ করা যায় না।', meaningEn: 'This method (such as POST) is not allowed at this address.' },
  { code: 406, name: 'Not Acceptable', class: '4xx', meaningBn: 'চাওয়া ধরনের উত্তর দেওয়া যাবে না।', meaningEn: 'The requested kind of response cannot be given.' },
  { code: 407, name: 'Proxy Authentication Required', class: '4xx', meaningBn: 'প্রক্সিতে লগইন করতে হবে।', meaningEn: 'Log in to the proxy first.' },
  { code: 408, name: 'Request Timeout', class: '4xx', meaningBn: 'অনুরোধ পাঠাতে দেরি হয়ে গেছে।', meaningEn: 'Sending the request took too long.' },
  { code: 409, name: 'Conflict', class: '4xx', meaningBn: 'অনুরোধটি বর্তমান অবস্থার সঙ্গে সাংঘর্ষিক।', meaningEn: 'The request conflicts with the current state.' },
  { code: 410, name: 'Gone', class: '4xx', meaningBn: 'জিনিসটি স্থায়ীভাবে সরিয়ে ফেলা হয়েছে।', meaningEn: 'The thing was removed permanently.' },
  { code: 411, name: 'Length Required', class: '4xx', meaningBn: 'Content-Length হেডার দিতে হবে।', meaningEn: 'A Content-Length header is required.' },
  { code: 412, name: 'Precondition Failed', class: '4xx', meaningBn: 'শর্ত মেলেনি।', meaningEn: 'The precondition did not match.' },
  { code: 413, name: 'Content Too Large', class: '4xx', meaningBn: 'পাঠানো তথ্য অনেক বড়।', meaningEn: 'What was sent is too large.' },
  { code: 414, name: 'URI Too Long', class: '4xx', meaningBn: 'ঠিকানাটি অনেক লম্বা।', meaningEn: 'The address is too long.' },
  { code: 415, name: 'Unsupported Media Type', class: '4xx', meaningBn: 'এই ধরনের ফাইল গ্রহণ করা হয় না।', meaningEn: 'This kind of file is not accepted.' },
  { code: 416, name: 'Range Not Satisfiable', class: '4xx', meaningBn: 'চাওয়া অংশটি নেই।', meaningEn: 'The requested part does not exist.' },
  { code: 417, name: 'Expectation Failed', class: '4xx', meaningBn: 'Expect হেডারের শর্ত পূরণ হয়নি।', meaningEn: 'The Expect header condition was not met.' },
  { code: 418, name: "I'm a Teapot", class: '4xx', meaningBn: 'রসিকতার কোড; সংরক্ষিত, আসল কাজে ব্যবহৃত হয় না।', meaningEn: 'A joke code; reserved, not used for real work.' },
  { code: 421, name: 'Misdirected Request', class: '4xx', meaningBn: 'অনুরোধটি ভুল সার্ভারে এসেছে।', meaningEn: 'The request reached the wrong server.' },
  { code: 422, name: 'Unprocessable Content', class: '4xx', meaningBn: 'অনুরোধ বোঝা গেছে, কিন্তু তথ্যে ভুল আছে।', meaningEn: 'The request was understood, but the data has errors.' },
  { code: 423, name: 'Locked', class: '4xx', meaningBn: 'জিনিসটি তালাবদ্ধ আছে।', meaningEn: 'The thing is locked.' },
  { code: 424, name: 'Failed Dependency', class: '4xx', meaningBn: 'নির্ভরশীল আগের কাজটি ব্যর্থ হয়েছে।', meaningEn: 'An earlier step it depends on has failed.' },
  { code: 425, name: 'Too Early', class: '4xx', meaningBn: 'অনুরোধটি খুব তাড়াতাড়ি এসেছে, পরে আবার চেষ্টা করুন।', meaningEn: 'The request came too early; try again later.' },
  { code: 426, name: 'Upgrade Required', class: '4xx', meaningBn: 'নতুন প্রোটোকলে যেতে হবে।', meaningEn: 'A newer protocol is required.' },
  { code: 428, name: 'Precondition Required', class: '4xx', meaningBn: 'শর্ত ছাড়া অনুরোধ গ্রহণ করা হয় না।', meaningEn: 'Requests are not accepted without a precondition.' },
  { code: 429, name: 'Too Many Requests', class: '4xx', meaningBn: 'অনেক বেশি অনুরোধ এসেছে, একটু থেমে আবার চেষ্টা করুন।', meaningEn: 'Too many requests; wait a little and try again.' },
  { code: 431, name: 'Request Header Fields Too Large', class: '4xx', meaningBn: 'হেডার অনেক বড়।', meaningEn: 'The headers are too large.' },
  { code: 451, name: 'Unavailable For Legal Reasons', class: '4xx', meaningBn: 'আইনি কারণে দেখানো যাচ্ছে না।', meaningEn: 'Not shown for legal reasons.' },
  { code: 500, name: 'Internal Server Error', class: '5xx', meaningBn: 'সার্ভারে ভেতরের সমস্যা হয়েছে।', meaningEn: 'Something went wrong inside the server.' },
  { code: 501, name: 'Not Implemented', class: '5xx', meaningBn: 'এই কাজটি সার্ভার পারে না।', meaningEn: 'The server cannot do this.' },
  { code: 502, name: 'Bad Gateway', class: '5xx', meaningBn: 'পেছনের সার্ভার থেকে ভুল উত্তর এসেছে।', meaningEn: 'A wrong answer came back from the server behind it.' },
  { code: 503, name: 'Service Unavailable', class: '5xx', meaningBn: 'সার্ভার এখন বন্ধ বা ব্যস্ত আছে।', meaningEn: 'The server is down or busy right now.' },
  { code: 504, name: 'Gateway Timeout', class: '5xx', meaningBn: 'পেছনের সার্ভার সময়মতো উত্তর দেয়নি।', meaningEn: 'The server behind it did not answer in time.' },
  { code: 505, name: 'HTTP Version Not Supported', class: '5xx', meaningBn: 'এই HTTP সংস্করণটি সার্ভার সমর্থন করে না।', meaningEn: 'The server does not support this HTTP version.' },
  { code: 506, name: 'Variant Also Negotiates', class: '5xx', meaningBn: 'ভেতরের সমস্যা: একাধিক রূপ বেছে নেওয়া যাচ্ছে না।', meaningEn: 'An internal problem: it cannot choose between variants.' },
  { code: 507, name: 'Insufficient Storage', class: '5xx', meaningBn: 'সার্ভারে জায়গা নেই।', meaningEn: 'The server has run out of storage.' },
  { code: 508, name: 'Loop Detected', class: '5xx', meaningBn: 'অনুরোধটি চক্রে ঘুরছে।', meaningEn: 'The request is going around in a loop.' },
  { code: 510, name: 'Not Extended', class: '5xx', meaningBn: 'আরও এক্সটেনশন লাগবে (এখন আর ব্যবহৃত হয় না)।', meaningEn: 'More extensions are needed (no longer used).' },
  { code: 511, name: 'Network Authentication Required', class: '5xx', meaningBn: 'নেটওয়ার্কে লগইন করতে হবে (যেমন ওয়াইফাই লগইন পাতা)।', meaningEn: 'Log in to the network first (such as a Wi-Fi login page).' },
];

/** Filter by number, by name, by a word from the meaning, or by class (e.g. "5xx", "4xx"). */
export function filterStatusCodes(query: string, codes: HttpStatusCode[] = HTTP_STATUS_CODES): HttpStatusCode[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return codes;
  return codes.filter((c) => {
    if (c.class.toLowerCase() === q) return true;
    if (String(c.code).includes(q)) return true;
    if (c.name.toLowerCase().includes(q)) return true;
    if (c.meaningBn.includes(query.trim())) return true;
    if (c.meaningEn.toLowerCase().includes(q)) return true;
    return false;
  });
}

export function filterStatusCodesByClass(cls: HttpStatusClass | 'all', codes: HttpStatusCode[] = HTTP_STATUS_CODES): HttpStatusCode[] {
  if (cls === 'all') return codes;
  return codes.filter((c) => c.class === cls);
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV export: code, name, class, meaning (English, for documentation). */
export function statusCodesToCsv(codes: HttpStatusCode[]): string {
  const lines = ['code,name,class,meaning'];
  for (const c of codes) {
    lines.push(`${c.code},${csvCell(c.name)},${c.class},${csvCell(c.meaningEn)}`);
  }
  return lines.join('\n');
}
