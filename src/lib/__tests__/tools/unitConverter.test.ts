// Unit converter engine — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  ABSOLUTE_ZERO_CELSIUS,
  AREA_UNITS,
  LENGTH_UNITS,
  SPEED_UNITS,
  TEMPERATURE_UNITS,
  WEIGHT_UNITS,
  baseUnitId,
  convertAll,
  convertLinear,
  convertTemperature,
  tableForFamily,
  unitsForFamily,
} from '../../tools/unitConverter';

describe('length — via the metre', () => {
  const table = tableForFamily('length');

  it('1 km = 1000 m', () => {
    expect(convertLinear(1, 'km', 'm', table)).toBe(1000);
  });

  it('1 mile = 1.609344 km', () => {
    // 1609.344 m ÷ 1000 = 1.609344 km.
    expect(convertLinear(1, 'mile', 'km', table)).toBeCloseTo(1.609344, 9);
  });

  it('12 inches = 1 foot; 100 cm = 1 m; 1 nautical mile = 1852 m', () => {
    // 12 × 0.0254 = 0.3048 m = 1 ft.
    expect(convertLinear(12, 'inch', 'foot', table)).toBeCloseTo(1, 9);
    expect(convertLinear(100, 'cm', 'm', table)).toBe(1);
    expect(convertLinear(1, 'nautical-mile', 'm', table)).toBe(1852);
  });

  it('round-trips: 5 km -> m -> km', () => {
    const metres = convertLinear(5, 'km', 'm', table);
    expect(convertLinear(metres, 'm', 'km', table)).toBeCloseTo(5, 9);
  });
});

describe('weight — via the kilogram', () => {
  const table = tableForFamily('weight');

  it('1 maund = 37.3242 kg', () => {
    expect(convertLinear(1, 'maund', 'kg', table)).toBe(37.3242);
  });

  it('1 maund = 40 seer', () => {
    // 37.3242 kg ÷ 0.933105 kg/seer = 40 seer exactly.
    expect(convertLinear(1, 'maund', 'seer', table)).toBeCloseTo(40, 9);
  });

  it('1 pound = 0.45359237 kg; 16 ounces = 1 pound; 1 tonne = 1000 kg', () => {
    expect(convertLinear(1, 'pound', 'kg', table)).toBe(0.45359237);
    // 16 × 0.028349523125 = 0.45359237 kg = 1 lb.
    expect(convertLinear(16, 'ounce', 'pound', table)).toBeCloseTo(1, 9);
    expect(convertLinear(1, 'tonne', 'kg', table)).toBe(1000);
  });

  it('1000 g = 1 kg; 1 kg = 1000 g', () => {
    expect(convertLinear(1000, 'g', 'kg', table)).toBe(1);
    expect(convertLinear(1, 'kg', 'g', table)).toBe(1000);
  });
});

describe('temperature — offset formulas', () => {
  it('0 °C = 32 °F = 273.15 K', () => {
    expect(convertTemperature(0, 'celsius', 'fahrenheit')).toBe(32);
    expect(convertTemperature(0, 'celsius', 'kelvin')).toBe(273.15);
    expect(convertTemperature(32, 'fahrenheit', 'celsius')).toBe(0);
    expect(convertTemperature(273.15, 'kelvin', 'celsius')).toBe(0);
  });

  it('100 °C = 212 °F = 373.15 K', () => {
    expect(convertTemperature(100, 'celsius', 'fahrenheit')).toBe(212);
    expect(convertTemperature(100, 'celsius', 'kelvin')).toBe(373.15);
    expect(convertTemperature(212, 'fahrenheit', 'celsius')).toBe(100);
  });

  it('-40 °C = -40 °F (the two scales meet)', () => {
    // -40 × 9/5 + 32 = -72 + 32 = -40.
    expect(convertTemperature(-40, 'celsius', 'fahrenheit')).toBe(-40);
  });

  it('same-unit conversion is the identity', () => {
    expect(convertTemperature(25, 'celsius', 'celsius')).toBe(25);
    expect(convertTemperature(300, 'kelvin', 'kelvin')).toBe(300);
  });

  it('absolute zero itself is allowed; anything below throws', () => {
    expect(convertTemperature(-273.15, 'celsius', 'kelvin')).toBe(0);
    expect(convertTemperature(0, 'kelvin', 'celsius')).toBe(-273.15);
    expect(convertTemperature(-459.67, 'fahrenheit', 'celsius')).toBeCloseTo(-273.15, 9);
    expect(() => convertTemperature(-273.16, 'celsius', 'fahrenheit')).toThrow(/absolute zero/);
    expect(() => convertTemperature(-1, 'kelvin', 'celsius')).toThrow(/absolute zero/);
    expect(() => convertTemperature(-500, 'fahrenheit', 'kelvin')).toThrow(/absolute zero/);
  });

  it('rejects unknown temperature units', () => {
    expect(() => convertTemperature(10, 'celsius', 'rankine')).toThrow(/Unknown temperature unit/);
    expect(() => convertTemperature(10, 'rankine', 'celsius')).toThrow(/Unknown temperature unit/);
  });
});

describe('speed — via m/s', () => {
  const table = tableForFamily('speed');

  it('60 km/h = 16.6667 m/s', () => {
    // 60 × (1/3.6) = 16.6666… m/s.
    expect(convertLinear(60, 'kmph', 'mps', table)).toBeCloseTo(16.6667, 4);
  });

  it('1 mph = 0.44704 m/s; 1 knot = 0.514444 m/s', () => {
    expect(convertLinear(1, 'mph', 'mps', table)).toBe(0.44704);
    expect(convertLinear(1, 'knot', 'mps', table)).toBe(0.514444);
  });

  it('100 km/h = 62.1371 mph (approx)', () => {
    // 100 ÷ 3.6 = 27.7778 m/s; ÷ 0.44704 = 62.1371 mph.
    expect(convertLinear(100, 'kmph', 'mph', table)).toBeCloseTo(62.1371, 4);
  });
});

describe('land area — via the square metre (Bangladesh standard)', () => {
  const table = tableForFamily('area');

  it('1 bigha = 20 katha', () => {
    // 1337.803776 ÷ 66.8901888 = 20 exactly.
    expect(convertLinear(1, 'bigha', 'katha', table)).toBeCloseTo(20, 9);
  });

  it('1 katha = 1.6529 decimal (approx)', () => {
    // 66.8901888 ÷ 40.468564224 = 1.65289… decimal.
    expect(convertLinear(1, 'katha', 'decimal', table)).toBeCloseTo(1.6529, 4);
  });

  it('1 acre = 100 decimal', () => {
    // 4046.8564224 ÷ 40.468564224 = 100 exactly.
    expect(convertLinear(1, 'acre', 'decimal', table)).toBeCloseTo(100, 9);
  });

  it('1 katha = 720 sq ft; 1 chatak = 45 sq ft; 1 decimal = 435.6 sq ft', () => {
    // Exact: 66.8901888 ÷ 0.09290304 = 720 sq ft and
    // 4.1806368 ÷ 0.09290304 = 45 sq ft.
    expect(convertLinear(1, 'katha', 'sqft', table)).toBeCloseTo(720, 6);
    expect(convertLinear(1, 'chatak', 'sqft', table)).toBeCloseTo(45, 6);
    // 40.468564224 ÷ 0.09290304 = 435.6 sq ft.
    expect(convertLinear(1, 'decimal', 'sqft', table)).toBeCloseTo(435.6, 6);
  });

  it('1 hectare = 10,000 sq m; 1 sq km = 100 hectare', () => {
    expect(convertLinear(1, 'hectare', 'sqm', table)).toBe(10000);
    expect(convertLinear(1, 'sqkm', 'hectare', table)).toBe(100);
  });
});

describe('convertAll — every unit of the family', () => {
  it('1 km converts to all length units, including 1000 m', () => {
    const all = convertAll(1, 'km', 'length');
    expect(all).toHaveLength(LENGTH_UNITS.length);
    expect(all.find((r) => r.unit === 'm')?.value).toBe(1000);
    expect(all.find((r) => r.unit === 'cm')?.value).toBe(100000);
    expect(all.find((r) => r.unit === 'mile')?.value).toBeCloseTo(0.621371, 6);
  });

  it('1 bigha converts to 20 katha and 33.0579 decimal (approx)', () => {
    // 1337.803776 ÷ 40.468564224 = 33.05785… decimal.
    const all = convertAll(1, 'bigha', 'area');
    expect(all.find((r) => r.unit === 'katha')?.value).toBeCloseTo(20, 9);
    expect(all.find((r) => r.unit === 'decimal')?.value).toBeCloseTo(33.0579, 4);
    expect(all.find((r) => r.unit === 'acre')?.value).toBeCloseTo(0.330579, 6);
  });

  it('100 °C converts to 212 °F and 373.15 K in one call', () => {
    const all = convertAll(100, 'celsius', 'temperature');
    expect(all).toHaveLength(TEMPERATURE_UNITS.length);
    expect(all.find((r) => r.unit === 'fahrenheit')?.value).toBe(212);
    expect(all.find((r) => r.unit === 'kelvin')?.value).toBe(373.15);
  });

  it('0 value converts to 0 in every unit', () => {
    expect(convertAll(0, 'kg', 'weight').every((r) => r.value === 0)).toBe(true);
  });
});

describe('unit lists and base units', () => {
  it('every family lists its units with bn/en labels', () => {
    for (const family of ['length', 'weight', 'speed', 'area', 'temperature'] as const) {
      const units = unitsForFamily(family);
      expect(units.length).toBeGreaterThan(0);
      for (const unit of units) {
        expect(unit.id.length).toBeGreaterThan(0);
        expect(unit.bn.length).toBeGreaterThan(0);
        expect(unit.en.length).toBeGreaterThan(0);
      }
    }
    expect(WEIGHT_UNITS.map((u) => u.id)).toContain('maund');
    expect(WEIGHT_UNITS.map((u) => u.id)).toContain('seer');
    expect(AREA_UNITS.map((u) => u.id)).toEqual(
      expect.arrayContaining(['katha', 'bigha', 'decimal', 'chatak', 'acre']),
    );
    expect(SPEED_UNITS.map((u) => u.id)).toContain('knot');
  });

  it('base units are metre, kilogram, m/s and square metre', () => {
    expect(baseUnitId('length')).toBe('m');
    expect(baseUnitId('weight')).toBe('kg');
    expect(baseUnitId('speed')).toBe('mps');
    expect(baseUnitId('area')).toBe('sqm');
  });

  it('absolute zero constant is -273.15 °C', () => {
    expect(ABSOLUTE_ZERO_CELSIUS).toBe(-273.15);
  });
});

describe('validation', () => {
  it('unknown unit throws in convertLinear and convertAll', () => {
    const table = tableForFamily('length');
    expect(() => convertLinear(1, 'km', 'furlong', table)).toThrow(/Unknown unit/);
    expect(() => convertLinear(1, 'furlong', 'm', table)).toThrow(/Unknown unit/);
    expect(() => convertAll(1, 'furlong', 'length')).toThrow(/Unknown unit/);
    expect(() => convertAll(1, 'km', 'length')).not.toThrow();
  });

  it('non-finite values throw', () => {
    const table = tableForFamily('weight');
    expect(() => convertLinear(NaN, 'kg', 'g', table)).toThrow(/finite/);
    expect(() => convertLinear(Infinity, 'kg', 'g', table)).toThrow(/finite/);
    expect(() => convertTemperature(NaN, 'celsius', 'fahrenheit')).toThrow(/finite/);
    expect(() => convertAll(NaN, 'kg', 'weight')).toThrow(/finite/);
  });
});
