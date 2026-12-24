// Eduvelto — deepen next 6 zero-content tools bn+en (24 Dec 2026, batch d).
//
// Batch c (random-word … ascii-art) is already merged into the base
// 993b68dd, so this batch takes the next 6 zero-content tools in
// registry order — no TOOL_DETAILS record and no structured guide:
// invisible-character-generator, palindrome-checker, anagram-solver,
// essay-thesis-generator, bio-username-generator and
// youtube-title-description-checker. Zero-content cohort (neither
// details nor guide) 44 -> 38 on this branch.
// Claims were checked against each tool UI and the textTools engine:
// invisible-char kinds/code points and the 1–100 clamp, palindrome
// cleaning/graphemes, anagram check-vs-solve and letter counts,
// thesis template frames and reason joining, username cleaning and
// the Bangla-keyword empty result, YouTube 100/5000 limits and
// code-point counting. No browser-processing or no-upload claim.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { TOOLS_META, toolBySlug } from '../toolsMeta';
import {
  INVISIBLE_CHARS,
  invisibleString,
  palindromeInfo,
  isAnagram,
  findAnagrams,
  generateThesis,
  generateThesisBangla,
  generateUsernameIdeas,
  generateBioIdeas,
  checkYoutubeTitleDescription,
} from '../tools/textTools';

const DEEP_SLUGS = [
  'invisible-character-generator',
  'palindrome-checker',
  'anagram-solver',
  'essay-thesis-generator',
  'bio-username-generator',
  'youtube-title-description-checker',
];

describe('deepen next 6 zero-content tools (24 Dec 2026, batch d)', () => {
  it('each of the 6 resolves in the registry and has a deep bilingual record', () => {
    for (const slug of DEEP_SLUGS) {
      expect(toolBySlug(slug), slug).toBeTruthy();
      const d = TOOL_DETAILS[slug];
      expect(d, slug).toBeTruthy();
      expect((d.aboutBn ?? '').length, slug).toBeGreaterThan(40);
      expect((d.aboutEn ?? '').length, slug).toBeGreaterThan(40);
      expect((d.whatItDoesEn ?? '').length, slug).toBeGreaterThan(400);
      expect((d.whatItDoesBn ?? '').length, slug).toBeGreaterThan(300);
      expect(d.howToStepsBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.howToStepsBn?.length, slug).toBe(d.howToStepsEn?.length);
      expect(d.whyBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.whyBn?.length, slug).toBe(d.whyEn?.length);
      expect(d.topicsBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.topicsEn?.length, slug).toBeGreaterThanOrEqual(4);
    }
  });

  it('each has 5 bilingual FAQs with substantive answers', () => {
    for (const slug of DEEP_SLUGS) {
      const d = TOOL_DETAILS[slug];
      expect(d.faqs, slug).toHaveLength(5);
      for (const f of d.faqs ?? []) {
        expect(f.qBn.length, slug).toBeGreaterThan(0);
        expect(f.qEn.length, slug).toBeGreaterThan(0);
        expect(f.aBn.length, slug).toBeGreaterThan(40);
        expect(f.aEn.length, slug).toBeGreaterThan(40);
      }
    }
  });

  it('no browser-processing or no-upload claim in the new copy', () => {
    for (const slug of DEEP_SLUGS) {
      const flat = JSON.stringify(TOOL_DETAILS[slug]).toLowerCase();
      expect(flat, slug).not.toContain('in your browser');
      expect(flat, slug).not.toContain('in-browser');
      expect(flat, slug).not.toContain('no upload');
      expect(flat, slug).not.toContain('nothing is uploaded');
      expect(flat, slug).not.toContain('আপলোড হয় না');
      expect(flat, slug).not.toContain('ব্রাউজারেই');
      expect(flat, slug).not.toContain('ব্রাউজার ছাড়ে না');
    }
  });

  it('related-tool links resolve to real neighbours', () => {
    for (const slug of DEEP_SLUGS) {
      for (const rel of toolBySlug(slug)?.relatedSlugs ?? []) {
        expect(toolBySlug(rel), `${slug} -> ${rel}`).toBeTruthy();
      }
    }
  });

  it('registry stays 644 and details records are 221 after batch e', () => {
    expect(TOOLS_META).toHaveLength(644);
    expect(Object.keys(TOOL_DETAILS)).toHaveLength(221);
    const noDetails = TOOLS_META.filter((t) => !TOOL_DETAILS[t.slug]);
    expect(noDetails).toHaveLength(423);
    for (const slug of DEEP_SLUGS) {
      expect(noDetails.map((t) => t.slug)).not.toContain(slug);
    }
  });

  it('engine examples in the copy are true', () => {
    // Invisible: 10 kinds, code points named in copy, 1–100 bounds.
    expect(INVISIBLE_CHARS).toHaveLength(10);
    expect(INVISIBLE_CHARS[0]).toMatchObject({ id: 'zwsp', codePoint: 'U+200B' });
    expect(invisibleString('zwsp', 3)).toHaveLength(3);
    expect(invisibleString('zwsp', 100)).toHaveLength(100);
    expect(invisibleString('zwsp', 101)).toBeNull();
    expect(invisibleString('nbsp', 1)).toBe('\u00A0');

    // Palindrome: Panama cleaning, Bangla graphemes, numbers, punct-only.
    const panama = palindromeInfo('A man, a plan, a canal: Panama');
    expect(panama.cleaned).toBe('amanaplanacanalpanama');
    expect(panama.isPalindrome).toBe(true);
    expect(palindromeInfo('কনক').isPalindrome).toBe(true);
    expect(palindromeInfo('মামা').isPalindrome).toBe(true);
    expect(palindromeInfo('12321').isPalindrome).toBe(true);
    expect(palindromeInfo('12/12/2021').cleaned).toBe('12122021');
    expect(palindromeInfo('12/12/2021').isPalindrome).toBe(false);
    expect(palindromeInfo('!!!').cleaned).toBe('');
    expect(palindromeInfo('a').isPalindrome).toBe(true);

    // Anagram: phrase check, self excluded, letter counts, solver list.
    expect(isAnagram('listen', 'silent')).toBe(true);
    expect(isAnagram('dormitory', 'dirty room')).toBe(true);
    expect(isAnagram('listen', 'listen')).toBe(false);
    expect(isAnagram('aab', 'aba')).toBe(true);
    expect(isAnagram('aab', 'abb')).toBe(false);
    expect(findAnagrams('listen')).toContain('silent');
    expect(findAnagrams('listen')).not.toContain('listen');

    // Thesis: exact frames, reason joining, blank refusal.
    expect(
      generateThesis('online learning', 'is better than classroom learning', [
        'it is flexible',
        'it saves money',
      ]),
    ).toBe(
      'This essay argues that online learning is better than classroom learning, because it is flexible and it saves money.',
    );
    expect(generateThesis('x', 'y', ['a', 'b', 'c'])).toContain('a, b, and c');
    expect(generateThesisBangla('বই পড়া', 'জ্ঞান বাড়ায়', ['এটি চিন্তা বাড়ায়', 'এটি ভাষা শেখায়'])).toBe(
      'এই রচনায় যুক্তি দেওয়া হয়েছে যে বই পড়া জ্ঞান বাড়ায়, কারণ এটি চিন্তা বাড়ায় এবং এটি ভাষা শেখায়।',
    );
    expect(generateThesis('', 'y', ['a'])).toBeNull();
    expect(generateThesis('x', 'y', ['', ' '])).toBeNull();

    // Bio/username: 12 + 6, cleaning, joined words, Bangla keyword empty.
    const usernames = generateUsernameIdeas('photography');
    expect(usernames).toHaveLength(12);
    expect(usernames).toContain('photography_official');
    expect(usernames).toContain('photography_bd');
    expect(generateBioIdeas('photography')).toHaveLength(6);
    expect(generateUsernameIdeas('photography bd')[0]).toBe('photographybd_official');
    expect(generateUsernameIdeas('ছবি')).toEqual([]);

    // YouTube: limits, exact-limit ok, over count, emoji = 1.
    const ok = checkYoutubeTitleDescription('a'.repeat(100), 'b'.repeat(5000));
    expect(ok.titleOk).toBe(true);
    expect(ok.titleRemaining).toBe(0);
    expect(ok.descriptionOk).toBe(true);
    const over = checkYoutubeTitleDescription('a'.repeat(101), '');
    expect(over.titleOk).toBe(false);
    expect(over.titleRemaining).toBe(-1);
    expect(checkYoutubeTitleDescription('😀', '').titleLength).toBe(1);
  });
});
