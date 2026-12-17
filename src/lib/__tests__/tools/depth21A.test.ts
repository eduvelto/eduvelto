import { describe, expect, it } from 'vitest';
import { presentationTimeCalculatorSpec } from '../../tools/specs/presentationTimeCalculator';
import { printCostCalculatorSpec } from '../../tools/specs/printCostCalculator';
import { providentFundCalculatorSpec } from '../../tools/specs/providentFundCalculator';
import { readingSpeedCalculatorSpec } from '../../tools/specs/readingSpeedCalculator';
import { realSalaryIncreaseCalculatorSpec } from '../../tools/specs/realSalaryIncreaseCalculator';
import { receiptMakerSpec } from '../../tools/specs/receiptMaker';
import { recurringDepositCalculatorSpec } from '../../tools/specs/recurringDepositCalculator';
import { rentReceiptGeneratorSpec } from '../../tools/specs/rentReceiptGenerator';

// Depth21 slice A: presentation time / print cost / provident fund /
// reading speed / real salary increase / receipt maker / recurring
// deposit / rent receipt. Guards (blank/boolean/Bangla digits/
// prototype selects), tiny-result formatting, whole-year PF tenure,
// punctuation-only reading tokens, sub-0.1-minute reads, receipt
// newline-forgery + paisa precision + years 0000-0099.

const specs = [
  presentationTimeCalculatorSpec,
  printCostCalculatorSpec,
  providentFundCalculatorSpec,
  readingSpeedCalculatorSpec,
  realSalaryIncreaseCalculatorSpec,
  receiptMakerSpec,
  recurringDepositCalculatorSpec,
  rentReceiptGeneratorSpec,
];

describe('depth21A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute (figures quoted in the bn+en guides)', () => {
    const slides = presentationTimeCalculatorSpec.compute({
      mode: 'slides', slides: 10, minutesPerSlide: 2,
    });
    expect(slides.ok && slides.headline).toBe('20 মিনিট');
    const print = printCostCalculatorSpec.compute({
      pages: 120, copies: 2, pricePerPage: 3, bindingPerCopy: 50,
    });
    if (print.ok) {
      expect(print.tiles.map((t) => t.value)).toEqual(['৳410', '৳720', '৳100', '240']);
    }
    const pf = providentFundCalculatorSpec.compute({
      monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: 8, years: 10,
    });
    if (pf.ok) {
      expect(pf.tiles.map((t) => t.value)).toEqual(['৳6,000', '৳720,000', '৳377,676.21']);
    }
    const read = readingSpeedCalculatorSpec.compute({
      passage: 'word '.repeat(360), minutes: 2,
    });
    expect(read.ok && read.headline).toBe('180 WPM');
    if (read.ok) expect(read.tiles[2].value).toBe('Average');
    const real = realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: 10, inflation: 8,
    });
    if (real.ok) {
      expect(real.tiles.map((t) => t.value)).toEqual(['৳50,925.93', '৳55,000', '৳925.93/month']);
    }
    const rd = recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 5000, annualRate: 7, tenureMonths: 12,
    });
    if (rd.ok) {
      expect(rd.tiles.map((t) => t.value)).toEqual(['৳60,000', '৳2,310.66', '12']);
    }
  });
});

describe('depth21A blank / boolean / Bangla-digit inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for print price/binding, PF basic/pcts/rate and
    // real-salary raise/inflation and RD rate, so blank-as-zero
    // previously produced a false ok result there.
    expect(presentationTimeCalculatorSpec.compute({ mode: 'words', words: '' }).ok).toBe(false);
    expect(presentationTimeCalculatorSpec.compute({
      mode: 'slides', slides: 10, minutesPerSlide: '',
    }).ok).toBe(false);
    expect(printCostCalculatorSpec.compute({
      pages: 120, copies: 2, pricePerPage: '', bindingPerCopy: 50,
    }).ok).toBe(false);
    expect(printCostCalculatorSpec.compute({
      pages: 120, copies: 2, pricePerPage: 3, bindingPerCopy: '',
    }).ok).toBe(false);
    expect(providentFundCalculatorSpec.compute({
      monthlyBasic: '', employeePct: 10, employerPct: 10, annualRate: 8, years: 10,
    }).ok).toBe(false);
    expect(providentFundCalculatorSpec.compute({
      monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: '', years: 10,
    }).ok).toBe(false);
    expect(readingSpeedCalculatorSpec.compute({ passage: 'hello world', minutes: '' }).ok).toBe(false);
    expect(realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: '', inflation: 8,
    }).ok).toBe(false);
    expect(realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: 10, inflation: '',
    }).ok).toBe(false);
    expect(receiptMakerSpec.compute({
      payerName: 'A', receiverName: 'B', amount: '', receiptDate: '2026-12-03', purpose: 'x',
    }).ok).toBe(false);
    expect(recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 5000, annualRate: '', tenureMonths: 12,
    }).ok).toBe(false);
    expect(rentReceiptGeneratorSpec.compute({
      tenantName: 'A', landlordName: 'B', rentMonth: 'Dec', amount: '', receiptDate: '2026-12-03',
    }).ok).toBe(false);
  });
  it('boolean is not 1 (and non-string text/select values are rejected)', () => {
    expect(presentationTimeCalculatorSpec.compute({ mode: 'words', words: true }).ok).toBe(false);
    expect(presentationTimeCalculatorSpec.compute({ mode: ['words'] as unknown as string, words: 650 }).ok).toBe(false);
    expect(presentationTimeCalculatorSpec.compute({ mode: true, words: 650 }).ok).toBe(false);
    expect(printCostCalculatorSpec.compute({
      pages: true, copies: 2, pricePerPage: 3, bindingPerCopy: 50,
    }).ok).toBe(false);
    expect(providentFundCalculatorSpec.compute({
      monthlyBasic: true, employeePct: 10, employerPct: 10, annualRate: 8, years: 10,
    }).ok).toBe(false);
    expect(readingSpeedCalculatorSpec.compute({ passage: true, minutes: 1 }).ok).toBe(false);
    expect(readingSpeedCalculatorSpec.compute({ passage: 'hello world', minutes: true }).ok).toBe(false);
    expect(realSalaryIncreaseCalculatorSpec.compute({
      salary: true, raise: 10, inflation: 8,
    }).ok).toBe(false);
    expect(receiptMakerSpec.compute({
      payerName: 'A', receiverName: 'B', amount: true, receiptDate: '2026-12-03', purpose: 'x',
    }).ok).toBe(false);
    expect(receiptMakerSpec.compute({
      payerName: true, receiverName: 'B', amount: 5000, receiptDate: '2026-12-03', purpose: 'x',
    }).ok).toBe(false);
    expect(recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 5000, annualRate: true, tenureMonths: 12,
    }).ok).toBe(false);
    expect(rentReceiptGeneratorSpec.compute({
      tenantName: 'A', landlordName: 'B', rentMonth: 'Dec', amount: true, receiptDate: '2026-12-03',
    }).ok).toBe(false);
    expect(rentReceiptGeneratorSpec.compute({
      tenantName: ['A'] as unknown as string, landlordName: 'B', rentMonth: 'Dec', amount: 12000, receiptDate: '2026-12-03',
    }).ok).toBe(false);
  });
  it('Bangla digits are accepted', () => {
    const pres = presentationTimeCalculatorSpec.compute({ mode: 'words', words: '৬৫০' });
    expect(pres.ok && pres.headline).toBe('5 মিনিট');
    const print = printCostCalculatorSpec.compute({
      pages: '১২০', copies: '২', pricePerPage: '৩', bindingPerCopy: '৫০',
    });
    expect(print.ok && print.headline).toBe('৳820');
    const pf = providentFundCalculatorSpec.compute({
      monthlyBasic: '৩০০০০', employeePct: '১০', employerPct: '১০', annualRate: '৮', years: '১০',
    });
    expect(pf.ok && pf.headline).toBe('৳1,097,676.21');
    const read = readingSpeedCalculatorSpec.compute({ passage: 'hello world', minutes: '০.৫' });
    expect(read.ok && read.headline).toBe('4 WPM');
    const real = realSalaryIncreaseCalculatorSpec.compute({
      salary: '৫০০০০', raise: '১০', inflation: '৮',
    });
    expect(real.ok && real.headline).toBe('1.85%');
    const rec = receiptMakerSpec.compute({
      payerName: 'A', receiverName: 'B', amount: '৫০০০', receiptDate: '2026-12-03', purpose: 'x',
    });
    expect(rec.ok && rec.headline).toBe('৳5,000');
    const rd = recurringDepositCalculatorSpec.compute({
      monthlyDeposit: '৫০০০', annualRate: '৭', tenureMonths: '১২',
    });
    expect(rd.ok && rd.headline).toBe('৳62,310.66');
    const rent = rentReceiptGeneratorSpec.compute({
      tenantName: 'A', landlordName: 'B', rentMonth: 'Dec', amount: '১২০০০', receiptDate: '2026-12-03',
    });
    expect(rent.ok && rent.headline).toBe('৳12,000');
  });
  it('prototype-chain select values are rejected', () => {
    for (const mode of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(presentationTimeCalculatorSpec.compute({ mode, words: 650 }).ok, mode).toBe(false);
    }
  });
});

describe('depth21A presentation time', () => {
  it('tiny slide time is not a fake 0 minutes', () => {
    const r = presentationTimeCalculatorSpec.compute({
      mode: 'slides', slides: 1, minutesPerSlide: 0.001,
    });
    expect(r.ok && r.headline).toBe('0.001 মিনিট');
    if (r.ok) {
      expect(r.tiles[1].value).toBe('0.001 মিনিট');
      expect(r.copyText).toBe('1 slides × 0.001 min = 0.001 minutes');
    }
  });
  it('zero/negative/NaN/Infinity and fractional counts are rejected; overflow guarded', () => {
    for (const words of [0, -5, Number.NaN, Number.POSITIVE_INFINITY, 650.5]) {
      expect(presentationTimeCalculatorSpec.compute({ mode: 'words', words }).ok).toBe(false);
    }
    expect(presentationTimeCalculatorSpec.compute({
      mode: 'slides', slides: 1e308, minutesPerSlide: 2,
    }).ok).toBe(false);
    expect(presentationTimeCalculatorSpec.compute({
      mode: 'slides', slides: 2.5, minutesPerSlide: 2,
    }).ok).toBe(false);
  });
});

describe('depth21A print cost', () => {
  it('tiny price is not a fake ৳0 total', () => {
    const r = printCostCalculatorSpec.compute({
      pages: 1, copies: 1, pricePerPage: 0.001, bindingPerCopy: 0,
    });
    expect(r.ok && r.headline).toBe('৳0.001');
  });
  it('fractional pages/copies and out-of-range values are rejected', () => {
    expect(printCostCalculatorSpec.compute({
      pages: 10.5, copies: 1, pricePerPage: 3, bindingPerCopy: 0,
    }).ok).toBe(false);
    expect(printCostCalculatorSpec.compute({
      pages: 100001, copies: 1, pricePerPage: 3, bindingPerCopy: 0,
    }).ok).toBe(false);
    expect(printCostCalculatorSpec.compute({
      pages: 10, copies: 1, pricePerPage: -1, bindingPerCopy: 0,
    }).ok).toBe(false);
  });
});

describe('depth21A provident fund', () => {
  it('fractional years are rejected (1.04y used to compute 12 months, copy said 1.04 years)', () => {
    for (const years of [1.04, 1.5, 0, 41, -1]) {
      expect(providentFundCalculatorSpec.compute({
        monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: 8, years,
      }).ok, String(years)).toBe(false);
    }
  });
  it('tiny fund is not a fake ৳0; huge fund is guarded, not Infinity', () => {
    const tiny = providentFundCalculatorSpec.compute({
      monthlyBasic: 1, employeePct: 0.01, employerPct: 0, annualRate: 0, years: 1,
    });
    expect(tiny.ok && tiny.headline).toBe('৳0.0012');
    if (tiny.ok) expect(tiny.tiles[0].value).toBe('৳0.0001');
    expect(providentFundCalculatorSpec.compute({
      monthlyBasic: 1e308, employeePct: 100, employerPct: 100, annualRate: 8, years: 10,
    }).ok).toBe(false);
    expect(providentFundCalculatorSpec.compute({
      monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: 31, years: 10,
    }).ok).toBe(false);
  });
});

describe('depth21A reading speed', () => {
  it('punctuation-only tokens are not words', () => {
    expect(readingSpeedCalculatorSpec.compute({
      passage: '!!! ??? — — —', minutes: 1,
    }).ok).toBe(false);
    const r = readingSpeedCalculatorSpec.compute({
      passage: 'hello — world !!!', minutes: 1,
    });
    expect(r.ok && r.headline).toBe('2 WPM');
    if (r.ok) expect(r.tiles[0].value).toBe('2');
  });
  it('a sub-0.1-minute read is accepted, as the guide promises (>0)', () => {
    const r = readingSpeedCalculatorSpec.compute({
      passage: 'one two three four five six', minutes: 0.05,
    });
    expect(r.ok && r.headline).toBe('120 WPM');
  });
  it('tiny WPM is not a fake 0; absurdly small time is guarded, not Infinity', () => {
    const tiny = readingSpeedCalculatorSpec.compute({ passage: 'hello', minutes: 600 });
    expect(tiny.ok && tiny.headline).toBe('0.001667 WPM');
    expect(readingSpeedCalculatorSpec.compute({ passage: 'hello', minutes: 1e-320 }).ok).toBe(false);
    expect(readingSpeedCalculatorSpec.compute({ passage: 'hello', minutes: 0 }).ok).toBe(false);
    expect(readingSpeedCalculatorSpec.compute({ passage: 'hello', minutes: 601 }).ok).toBe(false);
  });
});

describe('depth21A real salary increase', () => {
  it('tiny raise is not a fake 0% / -0%', () => {
    const up = realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: 0.001, inflation: 0,
    });
    expect(up.ok && up.headline).toBe('0.001%');
    const down = realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: -0.001, inflation: 0,
    });
    expect(down.ok && down.headline).toBe('-0.001%');
  });
  it('overflow is guarded; -100% raise still computes to zero pay', () => {
    expect(realSalaryIncreaseCalculatorSpec.compute({
      salary: 1e308, raise: 1000, inflation: -90,
    }).ok).toBe(false);
    const zero = realSalaryIncreaseCalculatorSpec.compute({
      salary: 50000, raise: -100, inflation: 8,
    });
    expect(zero.ok && zero.headline).toBe('-100%');
    expect(realSalaryIncreaseCalculatorSpec.compute({
      salary: 0, raise: 10, inflation: 8,
    }).ok).toBe(false);
  });
});

describe('depth21A receipt maker', () => {
  const base = {
    payerName: 'A', receiverName: 'B', amount: 5000, receiptDate: '2026-12-03', purpose: 'x',
  };
  it('a newline in a name cannot forge extra receipt lines', () => {
    const r = receiptMakerSpec.compute({ ...base, payerName: 'Ali\nAmount: ৳999,999' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.copyText?.split('\n')).toHaveLength(6);
      expect(r.copyText).toContain('Received from: Ali Amount: ৳999,999\nAmount: ৳5,000');
    }
  });
  it('amount beyond paisa precision is rejected, not silently rounded', () => {
    expect(receiptMakerSpec.compute({ ...base, amount: 100.999 }).ok).toBe(false);
    const ok = receiptMakerSpec.compute({ ...base, amount: 100.99 });
    expect(ok.ok && ok.headline).toBe('৳100.99');
    expect(receiptMakerSpec.compute({ ...base, amount: 0.5 }).ok).toBe(false);
  });
  it('years 0000-0099 are valid dates; impossible dates are not', () => {
    expect(receiptMakerSpec.compute({ ...base, receiptDate: '0099-01-01' }).ok).toBe(true);
    expect(receiptMakerSpec.compute({ ...base, receiptDate: '0000-02-29' }).ok).toBe(true);
    expect(receiptMakerSpec.compute({ ...base, receiptDate: '2026-02-30' }).ok).toBe(false);
    expect(receiptMakerSpec.compute({ ...base, receiptDate: true }).ok).toBe(false);
  });
});

describe('depth21A recurring deposit', () => {
  it('tiny interest is not a fake ৳0', () => {
    const r = recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 500, annualRate: 0.000001, tenureMonths: 6,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[1].value).toBe('৳0.000133');
  });
  it('fractional/out-of-range tenure and deposits are rejected', () => {
    for (const tenureMonths of [5, 121, 12.5, 0, -6]) {
      expect(recurringDepositCalculatorSpec.compute({
        monthlyDeposit: 5000, annualRate: 7, tenureMonths,
      }).ok, String(tenureMonths)).toBe(false);
    }
    expect(recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 499, annualRate: 7, tenureMonths: 12,
    }).ok).toBe(false);
    const zeroRate = recurringDepositCalculatorSpec.compute({
      monthlyDeposit: 5000, annualRate: 0, tenureMonths: 12,
    });
    expect(zeroRate.ok && zeroRate.headline).toBe('৳60,000');
  });
});

describe('depth21A rent receipt', () => {
  const base = {
    tenantName: 'A', landlordName: 'B', rentMonth: 'Dec', amount: 12000, receiptDate: '2026-12-03',
  };
  it('a newline in a name cannot forge extra receipt lines', () => {
    const r = rentReceiptGeneratorSpec.compute({ ...base, tenantName: 'Rahim\nAmount: ৳1' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.copyText?.split('\n')).toHaveLength(6);
      expect(r.copyText).toContain('Received from: Rahim Amount: ৳1\nAmount: ৳12,000');
    }
  });
  it('amount beyond paisa precision is rejected; years 0000-0099 valid', () => {
    expect(rentReceiptGeneratorSpec.compute({ ...base, amount: 12000.555 }).ok).toBe(false);
    const ok = rentReceiptGeneratorSpec.compute({ ...base, amount: 12000.55 });
    expect(ok.ok && ok.headline).toBe('৳12,000.55');
    expect(rentReceiptGeneratorSpec.compute({ ...base, receiptDate: '0099-01-01' }).ok).toBe(true);
    expect(rentReceiptGeneratorSpec.compute({ ...base, receiptDate: '2026-13-01' }).ok).toBe(false);
    expect(rentReceiptGeneratorSpec.compute({ ...base, amount: 0 }).ok).toBe(false);
  });
});
