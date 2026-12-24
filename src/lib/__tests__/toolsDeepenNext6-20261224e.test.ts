// Eduvelto — deepen next 6 zero-content tools bn+en (24 Dec 2026, batch e).
//
// Batch d (invisible-character-generator … youtube-title-description-
// checker) is already merged into the base 7358b3dc, so this batch takes
// the next 6 zero-content tools in registry order — no TOOL_DETAILS
// record and no structured guide: line-number-adder, wheel-spinner,
// coin-flip-dice-roller, pressure-converter, energy-converter and
// power-converter. Zero-content cohort (neither details nor guide)
// 38 -> 32 on this branch.
// Claims were checked against each tool UI and engine: line-number
// formats/start fallback/blank lines, wheel trim/duplicate weighting,
// coin 50-50 and dice 1-3 x 6 sides in the UI (initial 3 + 4 display),
// pressure 7 units with mmHg = torr and negative refusal, energy
// kWh/kcal/eV factors, power hp = 745.7 W and BTU/h. No
// browser-processing or no-upload claim.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { TOOLS_META, toolBySlug } from '../toolsMeta';
import {
  addLineNumbers,
  spinWheel,
  parseOptionList,
  flipCoin,
  rollDice,
  diceTotal,
} from '../tools/textTools';
import {
  PRESSURE_UNITS,
  ENERGY_UNITS,
  POWER_UNITS,
  convertPressure,
  convertEnergy,
  convertPower,
  formatConverted,
} from '../tools/converterTools';

const DEEP_SLUGS = [
  'line-number-adder',
  'wheel-spinner',
  'coin-flip-dice-roller',
  'pressure-converter',
  'energy-converter',
  'power-converter',
];

describe('deepen next 6 zero-content tools (24 Dec 2026, batch e)', () => {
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
    // Line numbers: three formats, start, blank lines, empty input.
    expect(addLineNumbers('a\nb')).toBe('1 | a\n2 | b');
    expect(addLineNumbers('a\n\nb')).toBe('1 | a\n2 | \n3 | b');
    expect(addLineNumbers('a\nb', { format: 'dot' })).toBe('1. a\n2. b');
    expect(addLineNumbers('x', { start: 50 })).toBe('50 | x');
    expect(addLineNumbers('x', { start: 5.9 })).toBe('5 | x');
    const padded = addLineNumbers(Array.from({ length: 10 }, () => 't').join('\n'), {
      format: 'padded',
    }).split('\n');
    expect(padded[0]).toBe(' 1 | t');
    expect(padded[9]).toBe('10 | t');
    expect(addLineNumbers('')).toBe('');

    // Wheel: trim, blank lines dropped, duplicates kept, empty -> null.
    expect(parseOptionList(' Pizza \n\nBurger\n')).toEqual(['Pizza', 'Burger']);
    expect(parseOptionList('a\na')).toEqual(['a', 'a']);
    expect(spinWheel([])).toBeNull();
    expect(spinWheel(['  '])).toBeNull();
    expect(spinWheel(['a', 'b'], () => 0)).toBe('a');
    expect(spinWheel(['a', 'b'], () => 0.99)).toBe('b');

    // Coin/dice: 50-50 boundary, 1-6 faces, totals, range refusal.
    expect(flipCoin(() => 0.49)).toBe('heads');
    expect(flipCoin(() => 0.5)).toBe('tails');
    expect(rollDice(2, 6, () => 0)).toEqual([1, 1]);
    expect(rollDice(3, 6, () => 0.999)).toEqual([6, 6, 6]);
    expect(rollDice(0)).toBeNull();
    expect(diceTotal([3, 4])).toBe(7);

    // Pressure: 7 units, atm->psi, mmHg = torr, negative refused.
    expect(PRESSURE_UNITS).toHaveLength(7);
    expect(convertPressure(1, 'atmosphere', 'pascal')).toBe(101325);
    expect(convertPressure(1, 'atmosphere', 'psi')).toBeCloseTo(14.6959, 3);
    expect(convertPressure(760, 'mmhg', 'atmosphere')).toBeCloseTo(1, 3);
    expect(convertPressure(1, 'mmhg', 'torr')).toBe(1);
    expect(convertPressure(1, 'bar', 'pascal')).toBe(100000);
    expect(convertPressure(-1, 'bar', 'pascal')).toBeNull();
    expect(formatConverted(101325)).toBe('101,325');

    // Energy: 7 units, kWh/kcal/cal/BTU/eV factors, negative refused.
    expect(ENERGY_UNITS).toHaveLength(7);
    expect(convertEnergy(1, 'kilowatthour', 'joule')).toBe(3600000);
    expect(convertEnergy(1, 'kilocalorie', 'joule')).toBe(4184);
    expect(convertEnergy(1, 'kilocalorie', 'calorie')).toBe(1000);
    expect(convertEnergy(1, 'btu', 'joule')).toBeCloseTo(1055.06, 2);
    expect(convertEnergy(1, 'electronvolt', 'joule')).toBeCloseTo(1.602176634e-19, 28);
    expect(convertEnergy(-5, 'joule', 'kilojoule')).toBeNull();

    // Power: 5 units, hp = 745.7 W, BTU/h, negative refused.
    expect(POWER_UNITS).toHaveLength(5);
    expect(convertPower(1, 'horsepower', 'watt')).toBe(745.7);
    expect(convertPower(100, 'horsepower', 'kilowatt')).toBeCloseTo(74.57, 2);
    expect(convertPower(1, 'megawatt', 'kilowatt')).toBe(1000);
    expect(convertPower(12000, 'btu-per-hour', 'watt')).toBeCloseTo(3516.85, 1);
    expect(convertPower(-1, 'watt', 'kilowatt')).toBeNull();
  });
});
