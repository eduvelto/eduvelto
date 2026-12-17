// Eduvelto — Shared unit converter engine (2 Dec 2026).
//
// One pure engine for the Length, Weight, Temperature, Speed and
// Land Area converters. Linear families convert through a base unit
// (value in base = value x factor); temperature uses offset formulas
// because 0 °C is not absolute zero.
//
// Verified facts baked in here:
// - 1 mile = 1,609.344 m exactly (international mile, 1959 agreement);
//   1 inch = 0.0254 m exactly, 1 foot = 0.3048 m, 1 yard = 0.9144 m.
// - 1 pound (avoirdupois) = 0.45359237 kg exactly; 1 ounce = 1/16 lb.
// - 1 maund = 40 seer = 37.3242 kg (Bangladesh standard: 1 seer =
//   0.933105 kg); 1 seer = 0.933105 kg.
// - Absolute zero is -273.15 °C = -459.67 °F = 0 K; 0 °C = 32 °F =
//   273.15 K; 100 °C = 212 °F.
// - Land area (Bangladesh standard): 1 katha = 720 sq ft =
//   66.8901888 sq m; 1 bigha = 20 katha; 1 decimal = 435.6 sq ft =
//   40.468564224 sq m; 1 acre = 100 decimal = 4,046.8564224 sq m;
//   1 chatak = 45 sq ft. Katha/bigha/chatak values VARY BY REGION —
//   the deed / land office is the authority for legal use.
// - 1 knot = 0.514444 m/s; 1 mph = 0.44704 m/s; 60 km/h = 16.6667 m/s.
// Pure logic: no React, no network, no storage.

export type LinearFamily = 'length' | 'weight' | 'speed' | 'area';
export type ConverterFamily = LinearFamily | 'temperature';

export interface UnitDefinition {
  /** Stable id used as the <select> value and in convert calls. */
  id: string;
  /** Short symbol shown next to the name (language-neutral). */
  symbol: string;
  bn: string;
  en: string;
  /** How many base units one of this unit is (linear families only). */
  factorToBase?: number;
}

/** Absolute zero in Celsius; anything colder is physically impossible. */
export const ABSOLUTE_ZERO_CELSIUS = -273.15;

export const LENGTH_UNITS: UnitDefinition[] = [
  { id: 'mm', symbol: 'mm', bn: 'মিলিমিটার', en: 'Millimetre', factorToBase: 0.001 },
  { id: 'cm', symbol: 'cm', bn: 'সেন্টিমিটার', en: 'Centimetre', factorToBase: 0.01 },
  { id: 'm', symbol: 'm', bn: 'মিটার', en: 'Metre', factorToBase: 1 },
  { id: 'km', symbol: 'km', bn: 'কিলোমিটার', en: 'Kilometre', factorToBase: 1000 },
  { id: 'inch', symbol: 'in', bn: 'ইঞ্চি', en: 'Inch', factorToBase: 0.0254 },
  { id: 'foot', symbol: 'ft', bn: 'ফুট', en: 'Foot', factorToBase: 0.3048 },
  { id: 'yard', symbol: 'yd', bn: 'গজ', en: 'Yard', factorToBase: 0.9144 },
  { id: 'mile', symbol: 'mi', bn: 'মাইল', en: 'Mile', factorToBase: 1609.344 },
  { id: 'nautical-mile', symbol: 'nmi', bn: 'নটিক্যাল মাইল', en: 'Nautical mile', factorToBase: 1852 },
];

export const WEIGHT_UNITS: UnitDefinition[] = [
  { id: 'mg', symbol: 'mg', bn: 'মিলিগ্রাম', en: 'Milligram', factorToBase: 0.000001 },
  { id: 'g', symbol: 'g', bn: 'গ্রাম', en: 'Gram', factorToBase: 0.001 },
  { id: 'kg', symbol: 'kg', bn: 'কিলোগ্রাম', en: 'Kilogram', factorToBase: 1 },
  { id: 'tonne', symbol: 't', bn: 'টন', en: 'Tonne', factorToBase: 1000 },
  { id: 'ounce', symbol: 'oz', bn: 'আউন্স', en: 'Ounce', factorToBase: 0.028349523125 },
  { id: 'pound', symbol: 'lb', bn: 'পাউন্ড', en: 'Pound', factorToBase: 0.45359237 },
  { id: 'maund', symbol: 'মণ', bn: 'মণ', en: 'Maund', factorToBase: 37.3242 },
  { id: 'seer', symbol: 'সের', bn: 'সের', en: 'Seer', factorToBase: 0.933105 },
];

export const SPEED_UNITS: UnitDefinition[] = [
  { id: 'mps', symbol: 'm/s', bn: 'মিটার/সেকেন্ড', en: 'Metre per second', factorToBase: 1 },
  { id: 'kmph', symbol: 'km/h', bn: 'কিলোমিটার/ঘণ্টা', en: 'Kilometre per hour', factorToBase: 1 / 3.6 },
  { id: 'mph', symbol: 'mph', bn: 'মাইল/ঘণ্টা', en: 'Mile per hour', factorToBase: 0.44704 },
  { id: 'knot', symbol: 'kn', bn: 'নট', en: 'Knot', factorToBase: 0.514444 },
  { id: 'fps', symbol: 'ft/s', bn: 'ফুট/সেকেন্ড', en: 'Foot per second', factorToBase: 0.3048 },
];

export const AREA_UNITS: UnitDefinition[] = [
  { id: 'sqm', symbol: 'm²', bn: 'বর্গমিটার', en: 'Square metre', factorToBase: 1 },
  { id: 'sqft', symbol: 'ft²', bn: 'বর্গফুট', en: 'Square foot', factorToBase: 0.09290304 },
  { id: 'sqyd', symbol: 'yd²', bn: 'বর্গগজ', en: 'Square yard', factorToBase: 0.83612736 },
  { id: 'sqkm', symbol: 'km²', bn: 'বর্গকিলোমিটার', en: 'Square kilometre', factorToBase: 1e6 },
  { id: 'hectare', symbol: 'ha', bn: 'হেক্টর', en: 'Hectare', factorToBase: 10000 },
  { id: 'acre', symbol: 'ac', bn: 'একর', en: 'Acre', factorToBase: 4046.8564224 },
  { id: 'decimal', symbol: 'শতাংশ', bn: 'শতাংশ', en: 'Decimal', factorToBase: 40.468564224 },
  { id: 'katha', symbol: 'কাঠা', bn: 'কাঠা', en: 'Katha', factorToBase: 66.8901888 },
  { id: 'bigha', symbol: 'বিঘা', bn: 'বিঘা', en: 'Bigha', factorToBase: 1337.803776 },
  { id: 'chatak', symbol: 'ছটাক', bn: 'ছটাক', en: 'Chatak', factorToBase: 4.1806368 },
];

export const TEMPERATURE_UNITS: UnitDefinition[] = [
  { id: 'celsius', symbol: '°C', bn: 'সেলসিয়াস', en: 'Celsius' },
  { id: 'fahrenheit', symbol: '°F', bn: 'ফারেনহাইট', en: 'Fahrenheit' },
  { id: 'kelvin', symbol: 'K', bn: 'কেলভিন', en: 'Kelvin' },
];

/** Units of one family, in the order the UI lists them. */
export function unitsForFamily(family: ConverterFamily): UnitDefinition[] {
  switch (family) {
    case 'length':
      return LENGTH_UNITS;
    case 'weight':
      return WEIGHT_UNITS;
    case 'speed':
      return SPEED_UNITS;
    case 'area':
      return AREA_UNITS;
    case 'temperature':
      return TEMPERATURE_UNITS;
  }
}

/** Base unit of a linear family (factor 1): metre, kilogram, m/s, sq m. */
export function baseUnitId(family: LinearFamily): string {
  switch (family) {
    case 'length':
      return 'm';
    case 'weight':
      return 'kg';
    case 'speed':
      return 'mps';
    case 'area':
      return 'sqm';
  }
}

function factorTable(units: UnitDefinition[]): Record<string, number> {
  const table: Record<string, number> = {};
  for (const unit of units) {
    if (unit.factorToBase !== undefined) table[unit.id] = unit.factorToBase;
  }
  return table;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number`);
  }
}

function assertKnownUnit(table: Record<string, number>, unit: string): void {
  if (!(unit in table)) {
    throw new Error(`Unknown unit: ${unit}`);
  }
}

/**
 * Convert within a linear family via its base unit:
 * value in base = value x table[from]; result = base ÷ table[to].
 * Hand-check: convertLinear(1, 'km', 'm', km-table) = 1000.
 */
export function convertLinear(
  value: number,
  from: string,
  to: string,
  table: Record<string, number>,
): number {
  assertFinite(value, 'value');
  assertKnownUnit(table, from);
  assertKnownUnit(table, to);
  // Every linear family here (length, weight, speed, area) is a
  // magnitude: a negative amount is a typing error, not a result.
  if (value < 0) throw new Error('value must be 0 or above');
  const result = (value * table[from]) / table[to];
  if (!Number.isFinite(result)) throw new Error('result is too large to show exactly');
  return result;
}

/** Factor table for one linear family (base unit per family). */
export function tableForFamily(family: LinearFamily): Record<string, number> {
  return factorTable(unitsForFamily(family));
}

type TemperatureUnit = 'celsius' | 'fahrenheit' | 'kelvin';

function isTemperatureUnit(unit: string): unit is TemperatureUnit {
  return unit === 'celsius' || unit === 'fahrenheit' || unit === 'kelvin';
}

function toCelsius(value: number, from: TemperatureUnit): number {
  switch (from) {
    case 'celsius':
      return value;
    case 'fahrenheit':
      return (value - 32) * (5 / 9);
    case 'kelvin':
      return value - 273.15;
  }
}

function fromCelsius(celsius: number, to: TemperatureUnit): number {
  switch (to) {
    case 'celsius':
      return celsius;
    case 'fahrenheit':
      return celsius * (9 / 5) + 32;
    case 'kelvin':
      return celsius + 273.15;
  }
}

/**
 * Convert a temperature between Celsius, Fahrenheit and Kelvin.
 * Hand-check: 0 °C = 32 °F = 273.15 K; 100 °C = 212 °F.
 * @throws when the input is below absolute zero (-273.15 °C).
 */
export function convertTemperature(value: number, from: string, to: string): number {
  assertFinite(value, 'value');
  if (!isTemperatureUnit(from)) {
    throw new Error(`Unknown temperature unit: ${from}`);
  }
  if (!isTemperatureUnit(to)) {
    throw new Error(`Unknown temperature unit: ${to}`);
  }
  const celsius = toCelsius(value, from);
  // 1e-9 tolerance: -459.67 °F converts to -273.15 °C within float error.
  if (celsius < ABSOLUTE_ZERO_CELSIUS - 1e-9) {
    throw new Error('Temperature cannot be below absolute zero (-273.15 °C)');
  }
  const result = fromCelsius(celsius, to);
  if (!Number.isFinite(result)) throw new Error('result is too large to show exactly');
  return result;
}

export interface ConvertedUnit {
  unit: string;
  value: number;
}

/**
 * Convert one value into EVERY unit of the family, in list order.
 * Hand-check: convertAll(1, 'km', 'length') includes m = 1000;
 * convertAll(1, 'bigha', 'area') includes katha = 20.
 */
export function convertAll(
  value: number,
  fromUnit: string,
  family: ConverterFamily,
): ConvertedUnit[] {
  assertFinite(value, 'value');
  const units = unitsForFamily(family);
  if (family === 'temperature') {
    return units.map((unit) => ({
      unit: unit.id,
      value: convertTemperature(value, fromUnit, unit.id),
    }));
  }
  const table = tableForFamily(family);
  assertKnownUnit(table, fromUnit);
  return units.map((unit) => ({
    unit: unit.id,
    value: convertLinear(value, fromUnit, unit.id, table),
  }));
}
