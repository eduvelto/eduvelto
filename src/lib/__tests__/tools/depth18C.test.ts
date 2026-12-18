import { describe, expect, it } from 'vitest';
import { angularVelocityConverterSpec } from '../../tools/specs/angularVelocityConverter';
import { brickCalculatorSpec } from '../../tools/specs/brickCalculator';
import { concreteCalculatorSpec } from '../../tools/specs/concreteCalculator';
import { decibelCalculatorSpec } from '../../tools/specs/decibelCalculator';
import { densityConverterSpec } from '../../tools/specs/densityConverter';
import { dewPointCalculatorSpec } from '../../tools/specs/dewPointCalculator';
import { downloadTimeCalculatorSpec } from '../../tools/specs/downloadTimeCalculator';
import { emailValidatorSpec } from '../../tools/specs/emailValidator';

// Depth18 slice C: angular-velocity / brick / concrete / decibel /
// density / dew-point / download-time / email-validator. Conversion
// factors were verified and left unchanged; guards and honesty only.

const specs = [
  angularVelocityConverterSpec,
  brickCalculatorSpec,
  concreteCalculatorSpec,
  decibelCalculatorSpec,
  densityConverterSpec,
  dewPointCalculatorSpec,
  downloadTimeCalculatorSpec,
  emailValidatorSpec,
];

describe('depth18C examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute', () => {
    // Concrete guide: 3x2 m, 10 cm, 1:2:4 -> 190.08 kg, 0.26 / 0.53 m3.
    const conc = concreteCalculatorSpec.compute({ length: 3, width: 2, thickness: 10, mix: '1:2:4' });
    if (conc.ok) expect(conc.tiles.map((t) => t.value)).toEqual(['0.6 m³', '190.08 kg', '0.26 m³', '0.53 m³']);
    // Dew-point guide: 25 C / 60% -> 16.68 C, spread 8.32.
    const dew = dewPointCalculatorSpec.compute({ tempC: 25, humidity: 60 });
    if (dew.ok) expect(dew.tiles[2].value).toBe('8.32°C');
    // Decibel guide FAQ: half the power is about -3.01 dB.
    const db = decibelCalculatorSpec.compute({ mode: 'power', value1: 1, value2: 2 });
    expect(db.ok && db.headline).toBe('-3.01 dB');
    // Angular guide: 60 rpm = 360 deg/s.
    const ang = angularVelocityConverterSpec.compute({ value: 60, from: 'rpm', to: 'deg/s' });
    expect(ang.ok && ang.headline).toBe('360 °/s');
  });
});

describe('depth18C blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in range for angular value, density value and dew-point
    // temperature, so blank-as-zero previously produced a false ok there.
    expect(angularVelocityConverterSpec.compute({ value: '', from: 'rpm', to: 'rad/s' }).ok).toBe(false);
    expect(densityConverterSpec.compute({ value: '', from: 'kg/m3', to: 'g/cm3' }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: '', humidity: 60 }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: '', height: 3, thickness: '0.25' }).ok).toBe(false);
    expect(concreteCalculatorSpec.compute({ length: 3, width: '', thickness: 10, mix: '1:2:4' }).ok).toBe(false);
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: '', value2: 1 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: '' }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: '', sizeUnit: 'MB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: 'MB', speed: '' }).ok).toBe(false);
    expect(emailValidatorSpec.compute({ email: '' }).ok).toBe(false);
    expect(emailValidatorSpec.compute({ email: '   ' }).ok).toBe(false);
  });
  it('Bangla digits compute the same as Latin digits', () => {
    const ang = angularVelocityConverterSpec.compute({ value: '৬০', from: 'rpm', to: 'rad/s' });
    expect(ang.ok && ang.headline).toBe('6.28 rad/s');
    const brick = brickCalculatorSpec.compute({ length: '৫', height: '৩', thickness: '০.২৫' });
    expect(brick.ok && brick.headline).toBe('1,969');
    const conc = concreteCalculatorSpec.compute({ length: '৩', width: '২', thickness: '১০', mix: '1:2:4' });
    expect(conc.ok && conc.headline).toBe('4 বস্তা');
    const db = decibelCalculatorSpec.compute({ mode: 'power', value1: '১০০', value2: '১' });
    expect(db.ok && db.headline).toBe('20 dB');
    const den = densityConverterSpec.compute({ value: '১০০০', from: 'kg/m3', to: 'g/cm3' });
    expect(den.ok && den.headline).toBe('1');
    const dew = dewPointCalculatorSpec.compute({ tempC: '২৫', humidity: '৬০' });
    expect(dew.ok && dew.headline).toBe('16.68°C');
    const dl = downloadTimeCalculatorSpec.compute({ size: '৫০০', sizeUnit: 'MB', speed: '১০' });
    expect(dl.ok && dl.headline).toBe('6 min 40 sec');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(angularVelocityConverterSpec.compute({ value: true, from: 'rpm', to: 'rad/s' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: true, height: 3, thickness: '0.25' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 5, height: 3, thickness: true }).ok).toBe(false);
    expect(concreteCalculatorSpec.compute({ length: true, width: 2, thickness: 10, mix: '1:2:4' }).ok).toBe(false);
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: true, value2: 1 }).ok).toBe(false);
    expect(densityConverterSpec.compute({ value: true, from: 'kg/m3', to: 'g/cm3' }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: true, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: true }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: true, sizeUnit: 'MB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: 'MB', speed: true }).ok).toBe(false);
    expect(emailValidatorSpec.compute({ email: true }).ok).toBe(false);
  });
  it('prototype keys are not valid select values', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(angularVelocityConverterSpec.compute({ value: 60, from: bad, to: 'rad/s' }).ok).toBe(false);
      expect(angularVelocityConverterSpec.compute({ value: 60, from: 'rpm', to: bad }).ok).toBe(false);
      expect(densityConverterSpec.compute({ value: 1000, from: bad, to: 'g/cm3' }).ok).toBe(false);
      expect(densityConverterSpec.compute({ value: 1000, from: 'kg/m3', to: bad }).ok).toBe(false);
      // Concrete previously headlined "NaN বস্তা" for these.
      expect(concreteCalculatorSpec.compute({ length: 3, width: 2, thickness: 10, mix: bad }).ok).toBe(false);
      expect(decibelCalculatorSpec.compute({ mode: bad, value1: 100, value2: 1 }).ok).toBe(false);
      expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: bad, speed: 10 }).ok).toBe(false);
    }
  });
});

describe('depth18C angular velocity', () => {
  it('tiny non-zero result does not headline as 0', () => {
    const r = angularVelocityConverterSpec.compute({ value: 0.001, from: 'rpm', to: 'rev/s' });
    expect(r.ok && r.headline).not.toBe('0 rev/s');
    expect(r.ok && r.headline).toContain('0.0000166667');
  });
  it('zero is a real result; negative and huge overflow are errors', () => {
    const z = angularVelocityConverterSpec.compute({ value: 0, from: 'rpm', to: 'rad/s' });
    expect(z.ok && z.headline).toBe('0 rad/s');
    expect(angularVelocityConverterSpec.compute({ value: -60, from: 'rpm', to: 'rad/s' }).ok).toBe(false);
    expect(angularVelocityConverterSpec.compute({ value: 1e308, from: 'rpm', to: 'deg/s' }).ok).toBe(false);
    // Result itself fits (rev/s -> rev/s) but the rpm tile would be Infinity.
    expect(angularVelocityConverterSpec.compute({ value: 1e308, from: 'rev/s', to: 'rev/s' }).ok).toBe(false);
  });
  it('factors: 1 rev/s = 60 rpm = 360 deg/s', () => {
    const r = angularVelocityConverterSpec.compute({ value: 1, from: 'rev/s', to: 'rpm' });
    expect(r.ok && r.headline).toBe('60 rpm');
  });
});

describe('depth18C brick', () => {
  it('float-ceil overbuy fixed: exact 21 bricks, not 22', () => {
    // 0.1 x 1.6 x 0.25 m = 0.04 m3 -> 20 bricks, +5% = exactly 21;
    // float dust (21.000000000000004) previously ceiled to 22.
    const r = brickCalculatorSpec.compute({ length: 0.1, height: 1.6, thickness: '0.25' });
    expect(r.ok && r.headline).toBe('21');
  });
  it('tiny wall tiles do not fake 0 volume', () => {
    const r = brickCalculatorSpec.compute({ length: 0.01, height: 0.01, thickness: '0.1' });
    expect(r.ok && r.headline).toBe('1');
    if (r.ok) expect(r.tiles[0].value).not.toBe('0 m³');
  });
  it('zero / negative / huge / bad thickness are errors', () => {
    expect(brickCalculatorSpec.compute({ length: 0, height: 3, thickness: '0.25' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 5, height: -3, thickness: '0.25' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 1e308, height: 3, thickness: '0.25' }).ok).toBe(false);
    expect(brickCalculatorSpec.compute({ length: 5, height: 3, thickness: '0.5' }).ok).toBe(false);
  });
});

describe('depth18C concrete', () => {
  it('mix ratios: M20 needs more cement than M10 for the same slab', () => {
    const m20 = concreteCalculatorSpec.compute({ length: 3, width: 2, thickness: 10, mix: '1:1.5:3' });
    const m10 = concreteCalculatorSpec.compute({ length: 3, width: 2, thickness: 10, mix: '1:3:6' });
    expect(m20.ok && m20.headline).toBe('5 বস্তা');
    expect(m10.ok && m10.headline).toBe('3 বস্তা');
  });
  it('tiny slab tiles do not fake 0; zero/negative/huge are errors', () => {
    const r = concreteCalculatorSpec.compute({ length: 0.01, width: 0.01, thickness: 0.01, mix: '1:2:4' });
    expect(r.ok && r.headline).toBe('1 বস্তা');
    if (r.ok) expect(r.tiles[0].value).not.toBe('0 m³');
    expect(concreteCalculatorSpec.compute({ length: 0, width: 2, thickness: 10, mix: '1:2:4' }).ok).toBe(false);
    expect(concreteCalculatorSpec.compute({ length: 3, width: 2, thickness: -10, mix: '1:2:4' }).ok).toBe(false);
    expect(concreteCalculatorSpec.compute({ length: 1e308, width: 2, thickness: 10, mix: '1:2:4' }).ok).toBe(false);
  });
});

describe('depth18C decibel', () => {
  it('amplitude uses 20x: 10x amplitude = 20 dB, 10x power = 10 dB', () => {
    const amp = decibelCalculatorSpec.compute({ mode: 'amplitude', value1: 10, value2: 1 });
    expect(amp.ok && amp.headline).toBe('20 dB');
    const pow = decibelCalculatorSpec.compute({ mode: 'power', value1: 10, value2: 1 });
    expect(pow.ok && pow.headline).toBe('10 dB');
  });
  it('overflowing/underflowing ratios are rejected, not shown as 10^616', () => {
    // Phase2 fix5 (18 Dec 2026): 1e308 vs 1e-308 is not a real
    // power pair; auditLongtailA expects rejection.
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: 1e308, value2: 1e-308 }).ok).toBe(false);
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: 1e-308, value2: 1e308 }).ok).toBe(false);
    const big = decibelCalculatorSpec.compute({ mode: 'power', value1: 1e150, value2: 1e-150 });
    expect(big.ok && big.headline).toBe('3,000 dB');
  });
  it('tiny non-zero dB does not headline as 0 dB; ratio tile keeps precision', () => {
    const r = decibelCalculatorSpec.compute({ mode: 'power', value1: 10001, value2: 10000 });
    expect(r.ok && r.headline).not.toBe('0 dB');
    if (r.ok) expect(r.tiles[0].value).toBe('1.0001×');
  });
  it('zero / negative values are errors', () => {
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: 0, value2: 1 }).ok).toBe(false);
    expect(decibelCalculatorSpec.compute({ mode: 'power', value1: 100, value2: -1 }).ok).toBe(false);
  });
});

describe('depth18C density', () => {
  it('verified factors: lb/ft3, lb/gal (US), oz/in3 into kg/m3', () => {
    const a = densityConverterSpec.compute({ value: 1, from: 'lb/ft3', to: 'kg/m3' });
    expect(a.ok && a.headline).toBe('16.02');
    const b = densityConverterSpec.compute({ value: 1, from: 'lb/gal', to: 'kg/m3' });
    expect(b.ok && b.headline).toBe('119.83');
    const c = densityConverterSpec.compute({ value: 1, from: 'oz/in3', to: 'kg/m3' });
    expect(c.ok && c.headline).toBe('1,729.99');
    const d = densityConverterSpec.compute({ value: 1, from: 'g/cm3', to: 'lb/ft3' });
    expect(d.ok && d.headline).toBe('62.43');
  });
  it('tiny non-zero result does not headline as 0; zero stays 0', () => {
    const r = densityConverterSpec.compute({ value: 0.001, from: 'kg/m3', to: 'g/cm3' });
    expect(r.ok && r.headline).toBe('0.000001');
    const z = densityConverterSpec.compute({ value: 0, from: 'kg/m3', to: 'g/cm3' });
    expect(z.ok && z.headline).toBe('0');
  });
  it('negative and overflow are errors', () => {
    expect(densityConverterSpec.compute({ value: -1000, from: 'kg/m3', to: 'g/cm3' }).ok).toBe(false);
    expect(densityConverterSpec.compute({ value: 1e308, from: 'oz/in3', to: 'kg/m3' }).ok).toBe(false);
  });
});

describe('depth18C dew point', () => {
  it('100% humidity: dew point equals temperature', () => {
    const r = dewPointCalculatorSpec.compute({ tempC: 25, humidity: 100 });
    expect(r.ok && r.headline).toBe('25°C');
    if (r.ok) expect(r.tiles[2].value).toBe('0°C');
  });
  it('humidity below the stated 1% floor is an error, as are 0 and >100', () => {
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: 0.5 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: 0 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: 101 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 25, humidity: 1 }).ok).toBe(true);
  });
  it('temperature bounds and fractional humidity', () => {
    expect(dewPointCalculatorSpec.compute({ tempC: -41, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 61, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: 1e308, humidity: 60 }).ok).toBe(false);
    expect(dewPointCalculatorSpec.compute({ tempC: -40, humidity: 50.5 }).ok).toBe(true);
  });
});

describe('depth18C download time', () => {
  it('GB uses 1024 MB as stated', () => {
    const r = downloadTimeCalculatorSpec.compute({ size: 1, sizeUnit: 'GB', speed: 8 });
    expect(r.ok && r.headline).toBe('17 min 4 sec');
  });
  it('sub-second download does not headline as 0 sec', () => {
    const r = downloadTimeCalculatorSpec.compute({ size: 0.0001, sizeUnit: 'MB', speed: 1000 });
    expect(r.ok && r.headline).toBe('0.0000008 sec');
  });
  it('very slow positive speed below 0.01 Mbps computes', () => {
    const r = downloadTimeCalculatorSpec.compute({ size: 1, sizeUnit: 'MB', speed: 0.001 });
    expect(r.ok && r.headline).toBe('2 hr 13 min 20 sec');
  });
  it('zero / negative / over-cap size and speed are errors', () => {
    expect(downloadTimeCalculatorSpec.compute({ size: 0, sizeUnit: 'MB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: 'MB', speed: 0 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: -500, sizeUnit: 'MB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 1e308, sizeUnit: 'GB', speed: 10 }).ok).toBe(false);
    expect(downloadTimeCalculatorSpec.compute({ size: 500, sizeUnit: 'MB', speed: 1e308 }).ok).toBe(false);
  });
});

describe('depth18C email validator', () => {
  const valid = (email: string) => {
    const r = emailValidatorSpec.compute({ email });
    return r.ok && r.headline === 'সঠিক আকারের ইমেইল ঠিকানা';
  };
  it('accepts ordinary, plus-tagged, subdomain and uppercase addresses', () => {
    expect(valid('test@example.com')).toBe(true);
    expect(valid('first.last+tag@mail.example.co.uk')).toBe(true);
    expect(valid('USER@EXAMPLE.COM')).toBe(true);
    expect(valid('a_b-c%d@x-y.example.org')).toBe(true);
    expect(valid(`${'a'.repeat(64)}@example.com`)).toBe(true);
    expect(valid(`a@${'b'.repeat(63)}.com`)).toBe(true);
  });
  it('rejects over-long local part and domain labels', () => {
    expect(valid(`${'a'.repeat(65)}@example.com`)).toBe(false);
    expect(valid(`a@${'b'.repeat(64)}.com`)).toBe(false);
  });
  it('rejects malformed addresses', () => {
    for (const bad of [
      'test@example', 'test@@example.com', 'testexample.com', '@example.com',
      'test@', '.test@example.com', 'test.@example.com', 'te..st@example.com',
      'test@exam..ple.com', 'test@-example.com', 'test@example-.com',
      'test@example.c', 'test@example.c0m', 'te st@example.com',
      'test@exam ple.com', 'test@exam_ple.com', 'test@[127.0.0.1]',
      `${'a'.repeat(250)}@example.com`,
    ]) {
      expect(valid(bad), bad).toBe(false);
    }
  });
  it('invalid result names the problem; valid result splits the parts', () => {
    const bad = emailValidatorSpec.compute({ email: 'test@example' });
    if (bad.ok) expect(bad.note?.en).toContain('dot');
    const good = emailValidatorSpec.compute({ email: 'test@example.com' });
    if (good.ok) expect(good.tiles.map((t) => t.value)).toEqual(['test', 'example.com', 'com']);
  });
});
