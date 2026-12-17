// Shared helpers for the data tools (depth-9, 17 Dec 2026): loading a
// text file into a textarea, and showing engine errors in Bangla when
// the UI language is Bangla (line/column numbers are kept).
import type { CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

export const TEXT_FILE_LIMIT_BYTES = 10 * 1024 * 1024;

const buttonStyle: CSSProperties = {
  minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)',
  background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600,
  display: 'inline-flex', alignItems: 'center',
};

export function TextFileButton(props: {
  id: string;
  accept: string;
  onText: (text: string) => void;
  onError: (message: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <label htmlFor={props.id} style={buttonStyle}>
      {t({ bn: 'ফাইল থেকে নিন', en: 'Load from file' })}
      <input
        id={props.id}
        type="file"
        accept={props.accept}
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          if (file.size > TEXT_FILE_LIMIT_BYTES) {
            props.onError(t({ bn: 'ফাইলটি খুব বড় — সর্বোচ্চ ১০ MB।', en: 'The file is too large — 10 MB maximum.' }));
            return;
          }
          file.text().then(props.onText).catch(() =>
            props.onError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' })));
        }}
      />
    </label>
  );
}

const BN_PATTERNS: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
  [/^Original JSON: (.*)$/, (m) => `মূল JSON: ${localizeDataError(m[1], 'bn')}`],
  [/^Changed JSON: (.*)$/, (m) => `বদলানো JSON: ${localizeDataError(m[1], 'bn')}`],
  [/^Empty input/, () => 'ইনপুট খালি — আগে কিছু বসান।'],
  [/Duplicate key "([^"]*)".*\(line (\d+), column (\d+)\)/,
    (m) => `একই কি "${m[1]}" দুবার আছে (লাইন ${m[2]}, কলাম ${m[3]}) — একটি মান হারিয়ে যেত, তাই থামানো হয়েছে।`],
  [/Integer (\S+) is too large.*\(line (\d+), column (\d+)\)/,
    (m) => `${m[1]} সংখ্যাটি হুবহু রাখার জন্য খুব বড় (লাইন ${m[2]}, কলাম ${m[3]}) — উদ্ধৃতিতে লেখা হিসেবে দিন।`],
  [/Number (\S+) is too large.*\(line (\d+), column (\d+)\)/,
    (m) => `${m[1]} সংখ্যাটি খুব বড় (লাইন ${m[2]}, কলাম ${m[3]}) — উদ্ধৃতিতে লেখা হিসেবে দিন।`],
  [/\(line (\d+), column (\d+)\)\.?$/,
    (m) => `JSON ঠিক নয় (লাইন ${m[1]}, কলাম ${m[2]}) — ওই জায়গাটি দেখুন।`],
  [/^Line (\d+): Duplicate key "([^"]*)"/, (m) => `লাইন ${m[1]}: একই কি "${m[2]}" দুবার আছে।`],
  [/^Line (\d+): Tabs are not allowed/, (m) => `লাইন ${m[1]}: ইন্ডেন্টেশনে ট্যাব চলবে না — স্পেস ব্যবহার করুন।`],
  [/^Line (\d+): Anchors/, (m) => `লাইন ${m[1]}: অ্যাঙ্কর, এলিয়াস, মার্জ কি ও ট্যাগ সমর্থিত নয়।`],
  [/^Line (\d+): Only one document/, (m) => `লাইন ${m[1]}: একবারে একটি ডকুমেন্টই বদলানো যায় — অংশগুলো আলাদা করে দিন।`],
  [/^Line (\d+): Unclosed/, (m) => `লাইন ${m[1]}: উদ্ধৃতি বা [ { বন্ধ করা হয়নি।`],
  [/^Line (\d+): Unexpected content/, (m) => `লাইন ${m[1]}: অপ্রত্যাশিত লেখা — ইন্ডেন্টেশন দেখুন।`],
  [/^Line (\d+): (.*)$/, (m) => `লাইন ${m[1]}: YAML ঠিক নয় — ${m[2]}`],
  [/\.inf \/ \.nan/, () => 'YAML-এর .inf / .nan মানের JSON রূপ নেই — সংখ্যা বা উদ্ধৃত লেখা দিন।'],
  [/A quoted field starting on line (\d+) is never closed/,
    (m) => `লাইন ${m[1]} থেকে শুরু হওয়া উদ্ধৃত ঘরটি বন্ধ করা হয়নি — বন্ধ উদ্ধৃতি (") আছে কি না দেখুন।`],
  [/"@attr" must be an object/, () => '"@attr" অবজেক্ট হতে হবে — অ্যাট্রিবিউটের নাম ও মানের জোড়া দিন।'],
  [/"#text" must be a single value/, () => '"#text" একটি মান হতে হবে, অবজেক্ট বা অ্যারে নয়।'],
  [/Attribute "([^"]*)" must be a single value/, (m) => `"${m[1]}" অ্যাট্রিবিউটের মান একটি হতে হবে, অবজেক্ট বা অ্যারে নয়।`],
  [/DOCTYPE entity declarations are not supported \(line (\d+)\)/,
    (m) => `লাইন ${m[1]}: DOCTYPE এনটিটি ঘোষণা সমর্থিত নয় — প্রতিটি কাস্টম এনটিটির বদলে তার লেখা বসিয়ে দিন।`],
  [/Mismatched tag: <([^>]*)> closed by <\/([^>]*)> \(line (\d+)\)/,
    (m) => `লাইন ${m[3]}: <${m[1]}> বন্ধ হয়েছে </${m[2]}> দিয়ে — ট্যাগ মিলছে না।`],
  [/Unclosed (?:element|tag|comment|CDATA|attribute|closing tag|processing instruction|DOCTYPE).*\(line (\d+)\)/,
    (m) => `লাইন ${m[1]}: একটি অংশ বন্ধ করা হয়নি — XML গঠন দেখুন।`],
  [/Unknown entity (\S+) \(line (\d+)\)/, (m) => `লাইন ${m[2]}: অচেনা এনটিটি ${m[1]}।`],
  [/Bare & must be written as &amp; \(line (\d+)\)/, (m) => `লাইন ${m[1]}: শুধু & লেখা যাবে না — &amp; লিখুন।`],
  [/Duplicate attribute "([^"]*)" \(line (\d+)\)/, (m) => `লাইন ${m[2]}: "${m[1]}" অ্যাট্রিবিউট দুবার আছে।`],
  [/\(line (\d+)\)\.?$/, (m) => `XML ঠিক নয় (লাইন ${m[1]}) — ওই জায়গাটি দেখুন।`],
  [/^A JWT has three parts/, () => 'JWT-এর তিনটি অংশ থাকে, বিন্দু দিয়ে আলাদা: header.payload.signature'],
  [/The JWT signature is not valid Base64URL/, () => 'JWT স্বাক্ষরটি সঠিক Base64URL নয় — টোকেনটি দেখুন।'],
  [/The JWT (header|payload) is not valid Base64URL/,
    (m) => `JWT ${m[1] === 'header' ? 'হেডার' : 'পেলোড'} সঠিক Base64URL নয় — টোকেনটি দেখুন।`],
  [/The JWT (header|payload) is not valid JSON/,
    (m) => `JWT ${m[1] === 'header' ? 'হেডার' : 'পেলোড'} সঠিক JSON নয় — টোকেনটি দেখুন।`],
  [/The JWT (header|payload) is not a JSON object/,
    (m) => `JWT ${m[1] === 'header' ? 'হেডার' : 'পেলোড'} JSON অবজেক্ট নয়।`],
  [/^No sheets found/, () => 'এই ওয়ার্কবুকে কোনো শিট পাওয়া যায়নি।'],
  [/^The first row must be the column names/, () => 'প্রথম সারিতে কলামের নাম থাকতে হবে।'],
];

/** Engine errors are English; show a Bangla version in Bangla UI. */
export function localizeDataError(message: string, lang: string): string {
  if (lang !== 'bn') return message;
  for (const [pattern, make] of BN_PATTERNS) {
    const match = message.match(pattern);
    if (match) return make(match);
  }
  return message;
}
