import { describe, expect, it } from 'vitest';
import { tyreSizeCalculatorSpec } from '../../tools/specs/tyreSizeCalculator';
import { unitPriceComparisonCalculatorSpec } from '../../tools/specs/unitPriceComparisonCalculator';
import { upsBackupCalculatorSpec } from '../../tools/specs/upsBackupCalculator';
import { vatCalculatorSpec } from '../../tools/specs/vatCalculator';
import { videoFileSizeCalculatorSpec } from '../../tools/specs/videoFileSizeCalculator';

// Depth22 slice B: tyre-size / unit-price-comparison / ups-backup /
// vat / video-file-size. The VAT standard rate stays a user-entered
// default (15%) — not changed here; guards, validation and display
// honesty only.

const specs = [
  tyreSizeCalculatorSpec,
  unitPriceComparisonCalculatorSpec,
  upsBackupCalculatorSpec,
  vatCalculatorSpec,
  videoFileSizeCalculatorSpec,
];

describe('depth22B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth22B blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(tyreSizeCalculatorSpec.compute({ width: '', aspect: 55, rim: 16 }).ok).toBe(false);
    // A blank price used to read as a free pack and "win" the comparison.
    expect(
      unitPriceComparisonCalculatorSpec.compute({
        priceA: '', quantityA: 500, priceB: 800, quantityB: 1000, unit: 'gram',
      }).ok,
    ).toBe(false);
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: '', capacityAh: 100, loadWatts: 200, dod: 50, efficiency: 85,
      }).ok,
    ).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: '', rate: 15 }).ok).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: 1000, rate: '' }).ok).toBe(false);
    expect(videoFileSizeCalculatorSpec.compute({ bitrate: '', duration: 10 }).ok).toBe(false);
  });
  it('booleans are not 1', () => {
    expect(tyreSizeCalculatorSpec.compute({ width: true, aspect: 55, rim: 16 }).ok).toBe(false);
    expect(
      unitPriceComparisonCalculatorSpec.compute({
        priceA: true, quantityA: 500, priceB: 800, quantityB: 1000, unit: 'gram',
      }).ok,
    ).toBe(false);
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: true, capacityAh: 100, loadWatts: 200, dod: 50, efficiency: 85,
      }).ok,
    ).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: true, rate: 15 }).ok).toBe(false);
    expect(videoFileSizeCalculatorSpec.compute({ bitrate: true, duration: true }).ok).toBe(false);
  });
  it('NaN and Infinity are rejected everywhere', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(tyreSizeCalculatorSpec.compute({ width: bad, aspect: 55, rim: 16 }).ok).toBe(false);
      expect(
        unitPriceComparisonCalculatorSpec.compute({
          priceA: bad, quantityA: 500, priceB: 800, quantityB: 1000, unit: 'gram',
        }).ok,
      ).toBe(false);
      expect(
        upsBackupCalculatorSpec.compute({
          voltage: 12, capacityAh: bad, loadWatts: 200, dod: 50, efficiency: 85,
        }).ok,
      ).toBe(false);
      expect(vatCalculatorSpec.compute({ mode: 'add', amount: bad, rate: 15 }).ok).toBe(false);
      expect(videoFileSizeCalculatorSpec.compute({ bitrate: bad, duration: 10 }).ok).toBe(false);
    }
  });
  it('zero and negative stay rejected where the quantity must be positive', () => {
    expect(tyreSizeCalculatorSpec.compute({ width: 0, aspect: 55, rim: 16 }).ok).toBe(false);
    expect(tyreSizeCalculatorSpec.compute({ width: 205, aspect: -55, rim: 16 }).ok).toBe(false);
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: 12, capacityAh: 100, loadWatts: 0, dod: 50, efficiency: 85,
      }).ok,
    ).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: -100, rate: 15 }).ok).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: 1000, rate: 101 }).ok).toBe(false);
    expect(videoFileSizeCalculatorSpec.compute({ bitrate: 0, duration: 10 }).ok).toBe(false);
    expect(videoFileSizeCalculatorSpec.compute({ bitrate: 8, duration: -10 }).ok).toBe(false);
  });
});

describe('depth22B Bangla digits are accepted', () => {
  it('each tool computes from Bangla-digit strings', () => {
    const tyre = tyreSizeCalculatorSpec.compute({ width: '২০৫', aspect: '৫৫', rim: '১৬' });
    expect(tyre.ok && tyre.headline).toBe('631.9 mm');
    const unit = unitPriceComparisonCalculatorSpec.compute({
      priceA: '৪৫০', quantityA: '৫০০', priceB: '৮০০', quantityB: '১০০০', unit: 'gram',
    });
    expect(unit.ok && unit.headline).toBe('প্যাক B');
    const ups = upsBackupCalculatorSpec.compute({
      voltage: '১২', capacityAh: '১০০', loadWatts: '২০০', dod: '৫০', efficiency: '৮৫',
    });
    expect(ups.ok && ups.headline).toBe('2.55 ঘণ্টা');
    const vat = vatCalculatorSpec.compute({ mode: 'add', amount: '১০০০', rate: '১৫' });
    expect(vat.ok && vat.headline).toBe('৳1,150');
    const video = videoFileSizeCalculatorSpec.compute({ bitrate: '৮', duration: '১০' });
    expect(video.ok && video.headline).toBe('600 MB');
  });
});

describe('depth22B tyre size', () => {
  it('tiny sidewall does not display as a fake 0', () => {
    const r = tyreSizeCalculatorSpec.compute({ width: 0.01, aspect: 0.01, rim: 16 });
    expect(r.ok && r.tiles?.[0].value).toBe('0.000001 mm');
  });
  it('subnormal sizes whose revolutions overflow are rejected, not ∞', () => {
    expect(
      tyreSizeCalculatorSpec.compute({ width: 5e-324, aspect: 1, rim: 5e-324 }).ok,
    ).toBe(false);
  });
  it('huge sizes that overflow the circumference are rejected', () => {
    expect(tyreSizeCalculatorSpec.compute({ width: 1e308, aspect: 100, rim: 16 }).ok).toBe(false);
  });
});

describe('depth22B unit price comparison', () => {
  it('prototype-chain unit values are rejected', () => {
    for (const unit of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(
        unitPriceComparisonCalculatorSpec.compute({
          priceA: 450, quantityA: 500, priceB: 800, quantityB: 1000, unit,
        }).ok,
        unit,
      ).toBe(false);
    }
  });
  it('tiny unit prices are not called equal when one is 9x the other', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 0.0000001, quantityA: 1, priceB: 0.0000009, quantityB: 1, unit: 'piece',
    });
    expect(r.ok && r.headline).toBe('প্যাক A');
    expect(r.ok && r.tiles?.[2].value).toBe('88.89%');
  });
  it('genuinely equal unit prices still say equal', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 450, quantityA: 500, priceB: 900, quantityB: 1000, unit: 'gram',
    });
    expect(r.ok && r.headline).toBe('দুটি সমান');
  });
  it('tiny price per unit does not display as a fake ৳0', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 1, quantityA: 1000000, priceB: 2, quantityB: 1000000, unit: 'gram',
    });
    expect(r.ok && r.tiles?.[0].value).toBe('৳0.000001');
  });
});

describe('depth22B UPS backup', () => {
  it('depth and efficiency below the stated 1% floor are rejected', () => {
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: 12, capacityAh: 100, loadWatts: 200, dod: 0.5, efficiency: 85,
      }).ok,
    ).toBe(false);
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: 12, capacityAh: 100, loadWatts: 200, dod: 50, efficiency: 0.5,
      }).ok,
    ).toBe(false);
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: 12, capacityAh: 100, loadWatts: 200, dod: 100, efficiency: 100,
      }).ok,
    ).toBe(true);
  });
  it('a sub-minute backup shows real minutes, not a fake 0', () => {
    const r = upsBackupCalculatorSpec.compute({
      voltage: 1, capacityAh: 1, loadWatts: 10000, dod: 100, efficiency: 100,
    });
    expect(r.ok && r.headline).toBe('0.0001 ঘণ্টা');
    expect(r.ok && r.tiles?.[2].value).toBe('0.006 মিনিট');
  });
  it('overflowing battery energy is rejected', () => {
    expect(
      upsBackupCalculatorSpec.compute({
        voltage: 1e308, capacityAh: 1e308, loadWatts: 200, dod: 50, efficiency: 85,
      }).ok,
    ).toBe(false);
  });
});

describe('depth22B VAT', () => {
  it('remove mode round-trips the guide example', () => {
    const r = vatCalculatorSpec.compute({ mode: 'remove', amount: 1150, rate: 15 });
    expect(r.ok && r.headline).toBe('৳1,000');
  });
  it('tiny amounts do not display as a fake ৳0', () => {
    const r = vatCalculatorSpec.compute({ mode: 'add', amount: 0.001, rate: 15 });
    expect(r.ok && r.headline).toBe('৳0.00115');
    expect(r.ok && r.tiles?.[0].value).toBe('৳0.00015');
  });
  it('an explicit zero amount is still a valid zero', () => {
    const r = vatCalculatorSpec.compute({ mode: 'add', amount: 0, rate: 15 });
    expect(r.ok && r.headline).toBe('৳0');
  });
  it('unknown modes, including prototype names, are rejected', () => {
    expect(vatCalculatorSpec.compute({ mode: 'constructor', amount: 1000, rate: 15 }).ok).toBe(false);
    expect(vatCalculatorSpec.compute({ mode: 'addd', amount: 1000, rate: 15 }).ok).toBe(false);
  });
  it('overflowing totals are rejected', () => {
    expect(vatCalculatorSpec.compute({ mode: 'add', amount: 1e308, rate: 100 }).ok).toBe(false);
  });
});

describe('depth22B video file size', () => {
  it('tiny files do not display as a fake 0 MB', () => {
    const r = videoFileSizeCalculatorSpec.compute({ bitrate: 0.001, duration: 0.001 });
    expect(r.ok && r.headline).toBe('0.0000075 MB');
  });
  it('overflowing sizes are rejected', () => {
    expect(videoFileSizeCalculatorSpec.compute({ bitrate: 1e308, duration: 10 }).ok).toBe(false);
  });
  it('GB headline kicks in at 1024 MB as the guide states', () => {
    // 8 Mbps x 20 min = 8 x 1200 / 8 = 1200 MB = 1.17 GB.
    const r = videoFileSizeCalculatorSpec.compute({ bitrate: 8, duration: 20 });
    expect(r.ok && r.headline).toBe('1.17 GB');
  });
});
