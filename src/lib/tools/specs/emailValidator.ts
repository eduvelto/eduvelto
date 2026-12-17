// Eduvelto — Email Validator (generated tool, tools-generator batch 06, 3 Dec 2026).
//
// Deterministic format check only — no network call, no mailbox lookup.
// An address is accepted when it has exactly one @, non-empty local and
// domain parts, a dot in the domain, a TLD of at least 2 letters, no
// spaces, no consecutive dots, a local part of letters, digits and
// . _ % + -, domain labels of letters, digits and hyphens, and a total
// length of 254 characters or fewer, a local part of at most 64
// characters and domain labels of at most 63 characters each.
import type { GeneratedToolSpec } from './types';

export const emailValidatorSpec: GeneratedToolSpec = {
  slug: 'email-validator',
  category: 'developer',
  titleBn: 'ইমেইল ভ্যালিডেটর',
  titleEn: 'Email Validator',
  descriptionBn: 'ইমেইল ঠিকানাটি সঠিক আকারে লেখা হয়েছে কি না, নিয়ম মিলিয়ে দেখুন।',
  descriptionEn: 'Check whether an email address is written in the correct format, using standard format rules.',
  crumbBn: 'ইমেইল চেকার',
  crumbEn: 'Email Checker',
  relatedSlugs: ['isbn-validator', 'iban-validator', 'url-encoder-decoder'],
  icon: 'envelope',
  keywords: [
    'email validator', 'check email format', 'is email address valid',
    'ইমেইল ভ্যালিডেটর', 'ইমেইল ঠিকানা যাচাই', 'ইমেইল সঠিক কি না',
  ],
  sourceNote: {
    bn: 'নিয়ম: একটিমাত্র @, ফাঁকা নয় এমন স্থানীয় অংশ ও ডোমেইন, ডোমেইনে ডট, টিএলডি কমপক্ষে ২ অক্ষর — আপনার দেওয়া ঠিকানা দিয়ে হিসাব (ডিসেম্বর ২০২৬)।',
    en: 'Rules: exactly one @, non-empty local and domain parts, a dot in the domain, TLD of at least 2 letters — checked against the address you enter (December 2026).',
  },
  fields: [
    {
      key: 'email',
      kind: 'text',
      label: { bn: 'ইমেইল ঠিকানা', en: 'Email address' },
      placeholder: { bn: 'যেমন: test@example.com', en: 'e.g. test@example.com' },
      defaultText: 'test@example.com',
    },
  ],
  example: { inputs: { email: 'test@example.com' }, headline: 'সঠিক আকারের ইমেইল ঠিকানা' },
  compute: (inputs) => {
    // Text field: a non-string (e.g. boolean) is missing input, not "true" (depth18C).
    const raw = typeof inputs.email === 'string' ? inputs.email.trim() : '';
    if (!raw) {
      return {
        ok: false,
        error: {
          bn: 'ইমেইল ঠিকানাটি বসান।',
          en: 'Enter the email address.',
        },
      };
    }
    const problem = (bn: string, en: string): { bn: string; en: string } => ({ bn, en });
    let reason: { bn: string; en: string } | null = null;
    let local = '';
    let domain = '';
    let tld = '';
    if (raw.length > 254) {
      reason = problem('ঠিকানাটি ২৫৪ অক্ষরের বেশি লম্বা।', 'The address is longer than 254 characters.');
    } else if (/\s/.test(raw)) {
      reason = problem('ঠিকানায় কোনো ফাঁকা জায়গা থাকতে পারবে না।', 'The address must not contain any spaces.');
    } else if (raw.includes('..')) {
      reason = problem('ঠিকানায় পরপর দুটি ডট থাকতে পারবে না।', 'The address must not contain two dots in a row.');
    } else if (raw.split('@').length - 1 !== 1) {
      reason = problem('ঠিকানায় ঠিক একটি @ চিহ্ন থাকতে হবে।', 'The address must contain exactly one @ sign.');
    } else {
      const at = raw.indexOf('@');
      local = raw.slice(0, at);
      domain = raw.slice(at + 1);
      if (!local || !domain) {
        reason = problem('@ চিহ্নের দুই পাশেই কিছু লেখা থাকতে হবে।', 'Something must be written on both sides of the @ sign.');
      } else if (!/^[A-Za-z0-9._%+-]+$/.test(local)) {
        reason = problem('স্থানীয় অংশে শুধু অক্ষর, সংখ্যা ও . _ % + - চলবে।', 'The local part may only use letters, digits and . _ % + -.');
      } else if (local.length > 64) {
        reason = problem('স্থানীয় অংশ ৬৪ অক্ষরের বেশি হতে পারবে না।', 'The local part must not be longer than 64 characters.');
      } else if (local.startsWith('.') || local.endsWith('.')) {
        reason = problem('স্থানীয় অংশ ডট দিয়ে শুরু বা শেষ হতে পারবে না।', 'The local part must not start or end with a dot.');
      } else if (!domain.includes('.')) {
        reason = problem('ডোমেইনে একটি ডট থাকতে হবে, যেমন example.com।', 'The domain needs a dot, as in example.com.');
      } else {
        const labels = domain.split('.');
        tld = labels[labels.length - 1];
        if (labels.some((l) => l.length > 63)) {
          reason = problem('ডোমেইনের প্রতিটি অংশ ৬৩ অক্ষরের বেশি হতে পারবে না।', 'Each part of the domain must not be longer than 63 characters.');
        } else if (labels.some((l) => !/^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?$/.test(l))) {
          reason = problem('ডোমেইনে শুধু অক্ষর, সংখ্যা ও হাইফেন চলবে।', 'The domain may only use letters, digits and hyphens.');
        } else if (!/^[A-Za-z]{2,}$/.test(tld)) {
          reason = problem('ডোমেইনের শেষ অংশে (টিএলডি) কমপক্ষে ২টি অক্ষর থাকতে হবে।', 'The last part of the domain (TLD) needs at least 2 letters.');
        }
      }
    }
    const valid = reason === null;
    const headline = valid ? 'সঠিক আকারের ইমেইল ঠিকানা' : 'ভুল আকারের ইমেইল ঠিকানা';
    const tiles = valid
      ? [
          { label: { bn: 'স্থানীয় অংশ', en: 'Local part' }, value: local },
          { label: { bn: 'ডোমেইন', en: 'Domain' }, value: domain },
          { label: { bn: 'টিএলডি', en: 'TLD' }, value: tld },
        ]
      : [
          { label: { bn: 'স্থানীয় অংশ', en: 'Local part' }, value: local || '—' },
          { label: { bn: 'ডোমেইন', en: 'Domain' }, value: domain || '—' },
          { label: { bn: 'সমস্যা', en: 'Problem' }, value: reason ? reason.bn : '—' },
        ];
    return {
      ok: true,
      headline,
      headlineLabel: { bn: 'ফলাফল', en: 'Result' },
      tiles,
      note: {
        bn: valid
          ? 'ঠিকানাটি সঠিক আকারে লেখা হয়েছে। তবে এটি শুধু আকারের যাচাই — এই ঠিকানায় সত্যিই মেইল যায় কি না, তা এতে বোঝা যায় না।'
          : reason
            ? reason.bn
            : 'ঠিকানাটি সঠিক আকারে লেখা হয়নি।',
        en: valid
          ? 'The address is written in the correct format. This only checks the format — it does not prove that mail really reaches this address.'
          : reason
            ? reason.en
            : 'The address is not written in the correct format.',
      },
      copyText: `${raw}: ${headline}.`,
    };
  },
};
