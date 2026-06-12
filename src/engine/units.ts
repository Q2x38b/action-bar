import type { ActionResult } from './types';
import { formatNumber } from './math';

/** Unit conversion: "5 km to miles", "72f in c", "16 gb to mb", "3 cups in ml" */

interface Unit {
  id: string;
  label: string;
  /** multiplier to the category base unit */
  factor: number;
  aliases: string[];
}

interface Category {
  name: string;
  units: Unit[];
}

const u = (id: string, label: string, factor: number, ...aliases: string[]): Unit => ({
  id,
  label,
  factor,
  aliases: [id, ...aliases],
});

const CATEGORIES: Category[] = [
  {
    name: 'length',
    units: [
      u('mm', 'mm', 0.001, 'millimeter', 'millimeters', 'millimetre', 'millimetres'),
      u('cm', 'cm', 0.01, 'centimeter', 'centimeters', 'centimetre', 'centimetres'),
      u('m', 'm', 1, 'meter', 'meters', 'metre', 'metres'),
      u('km', 'km', 1000, 'kilometer', 'kilometers', 'kilometre', 'kilometres', 'kms'),
      u('in', 'in', 0.0254, 'inch', 'inches', '"'),
      u('ft', 'ft', 0.3048, 'foot', 'feet', "'"),
      u('yd', 'yd', 0.9144, 'yard', 'yards'),
      u('mi', 'mi', 1609.344, 'mile', 'miles'),
      u('nmi', 'nmi', 1852, 'nautical mile', 'nautical miles'),
    ],
  },
  {
    name: 'mass',
    units: [
      u('mg', 'mg', 1e-6, 'milligram', 'milligrams'),
      u('g', 'g', 0.001, 'gram', 'grams'),
      u('kg', 'kg', 1, 'kilogram', 'kilograms', 'kilo', 'kilos'),
      u('t', 't', 1000, 'tonne', 'tonnes', 'ton', 'tons', 'metric ton'),
      u('oz', 'oz', 0.0283495, 'ounce', 'ounces'),
      u('lb', 'lb', 0.453592, 'pound', 'pounds', 'lbs'),
      u('st', 'st', 6.35029, 'stone', 'stones'),
    ],
  },
  {
    name: 'area',
    units: [
      u('sqm', 'm²', 1, 'square meter', 'square meters', 'square metre', 'square metres', 'm2', 'm^2'),
      u('sqkm', 'km²', 1e6, 'square kilometer', 'square kilometers', 'km2', 'km^2'),
      u('sqft', 'ft²', 0.092903, 'square foot', 'square feet', 'ft2', 'ft^2'),
      u('acre', 'acres', 4046.86, 'acres'),
      u('ha', 'ha', 10000, 'hectare', 'hectares'),
      u('sqmi', 'mi²', 2.59e6, 'square mile', 'square miles', 'mi2'),
    ],
  },
  {
    name: 'volume',
    units: [
      u('ml', 'ml', 0.001, 'milliliter', 'milliliters', 'millilitre', 'millilitres', 'cc'),
      u('l', 'L', 1, 'liter', 'liters', 'litre', 'litres'),
      u('gal', 'gal', 3.78541, 'gallon', 'gallons'),
      u('qt', 'qt', 0.946353, 'quart', 'quarts'),
      u('pt', 'pt', 0.473176, 'pint', 'pints'),
      u('cup', 'cups', 0.24, 'cups'),
      u('floz', 'fl oz', 0.0295735, 'fluid ounce', 'fluid ounces', 'fl oz'),
      u('tbsp', 'tbsp', 0.0147868, 'tablespoon', 'tablespoons'),
      u('tsp', 'tsp', 0.00492892, 'teaspoon', 'teaspoons'),
      u('m3', 'm³', 1000, 'cubic meter', 'cubic meters', 'm^3'),
    ],
  },
  {
    name: 'speed',
    units: [
      u('ms', 'm/s', 1, 'm/s', 'meters per second', 'metres per second'),
      u('kmh', 'km/h', 0.277778, 'km/h', 'kph', 'kilometers per hour', 'kilometres per hour'),
      u('mph', 'mph', 0.44704, 'miles per hour'),
      u('knot', 'kn', 0.514444, 'knots', 'kn', 'kt', 'kts'),
      u('fts', 'ft/s', 0.3048, 'ft/s', 'feet per second'),
      u('mach', 'Mach', 343, 'mach'),
    ],
  },
  {
    name: 'time',
    units: [
      u('ns', 'ns', 1e-9, 'nanosecond', 'nanoseconds'),
      u('us', 'µs', 1e-6, 'microsecond', 'microseconds', 'µs'),
      u('msec', 'ms', 0.001, 'millisecond', 'milliseconds'),
      u('s', 's', 1, 'second', 'seconds', 'sec', 'secs'),
      u('min', 'min', 60, 'minute', 'minutes', 'mins'),
      u('h', 'h', 3600, 'hour', 'hours', 'hr', 'hrs'),
      u('d', 'days', 86400, 'day', 'days'),
      u('wk', 'weeks', 604800, 'week', 'weeks'),
      u('mo', 'months', 2629746, 'month', 'months'),
      u('yr', 'years', 31556952, 'year', 'years'),
    ],
  },
  {
    name: 'data',
    units: [
      u('bit', 'bit', 0.125, 'bits'),
      u('byte', 'B', 1, 'bytes'),
      u('kb', 'KB', 1e3, 'kilobyte', 'kilobytes'),
      u('mb', 'MB', 1e6, 'megabyte', 'megabytes'),
      u('gb', 'GB', 1e9, 'gigabyte', 'gigabytes'),
      u('tb', 'TB', 1e12, 'terabyte', 'terabytes'),
      u('pb', 'PB', 1e15, 'petabyte', 'petabytes'),
      u('kib', 'KiB', 1024, 'kibibyte', 'kibibytes'),
      u('mib', 'MiB', 1024 ** 2, 'mebibyte', 'mebibytes'),
      u('gib', 'GiB', 1024 ** 3, 'gibibyte', 'gibibytes'),
      u('tib', 'TiB', 1024 ** 4, 'tebibyte', 'tebibytes'),
    ],
  },
  {
    name: 'energy',
    units: [
      u('j', 'J', 1, 'joule', 'joules'),
      u('kj', 'kJ', 1000, 'kilojoule', 'kilojoules'),
      u('cal', 'cal', 4.184, 'calorie', 'calories'),
      u('kcal', 'kcal', 4184, 'kilocalorie', 'kilocalories'),
      u('wh', 'Wh', 3600, 'watt hour', 'watt hours'),
      u('kwh', 'kWh', 3.6e6, 'kilowatt hour', 'kilowatt hours'),
      u('btu', 'BTU', 1055.06, 'btus'),
    ],
  },
  {
    name: 'power',
    units: [
      u('w', 'W', 1, 'watt', 'watts'),
      u('kw', 'kW', 1000, 'kilowatt', 'kilowatts'),
      u('mw', 'MW', 1e6, 'megawatt', 'megawatts'),
      u('hp', 'hp', 745.7, 'horsepower'),
    ],
  },
  {
    name: 'pressure',
    units: [
      u('pa', 'Pa', 1, 'pascal', 'pascals'),
      u('kpa', 'kPa', 1000, 'kilopascal', 'kilopascals'),
      u('bar', 'bar', 1e5, 'bars'),
      u('atm', 'atm', 101325, 'atmosphere', 'atmospheres'),
      u('psi', 'psi', 6894.76),
      u('mmhg', 'mmHg', 133.322, 'torr'),
    ],
  },
  {
    name: 'angle',
    units: [
      u('deg', '°', 1, 'degree', 'degrees', '°'),
      u('rad', 'rad', 57.29578, 'radian', 'radians'),
      u('grad', 'grad', 0.9, 'gradian', 'gradians'),
      u('turn', 'turns', 360, 'turn'),
    ],
  },
];

interface ResolvedUnit {
  cat: Category;
  unit: Unit;
}

const ALIAS_INDEX = new Map<string, ResolvedUnit[]>();
for (const cat of CATEGORIES) {
  for (const unit of cat.units) {
    for (const alias of unit.aliases) {
      const key = alias.toLowerCase();
      const arr = ALIAS_INDEX.get(key) ?? [];
      arr.push({ cat, unit });
      ALIAS_INDEX.set(key, arr);
    }
  }
}

const TEMP_ALIASES: Record<string, 'c' | 'f' | 'k'> = {
  c: 'c', '°c': 'c', celsius: 'c', centigrade: 'c',
  f: 'f', '°f': 'f', fahrenheit: 'f',
  k: 'k', kelvin: 'k',
};

function tempConvert(v: number, from: 'c' | 'f' | 'k', to: 'c' | 'f' | 'k'): number {
  let c = v;
  if (from === 'f') c = (v - 32) * (5 / 9);
  if (from === 'k') c = v - 273.15;
  if (to === 'c') return c;
  if (to === 'f') return c * (9 / 5) + 32;
  return c + 273.15;
}

const TEMP_LABEL: Record<string, string> = { c: '°C', f: '°F', k: 'K' };

/** Resolve a unit alias to its category candidates (for mixed-unit math). */
export function resolveUnitAlias(alias: string): { category: string; unitLabel: string; factor: number }[] {
  return (ALIAS_INDEX.get(alias.toLowerCase()) ?? []).map((r) => ({
    category: r.cat.name,
    unitLabel: r.unit.label,
    factor: r.unit.factor,
  }));
}

export function smartFormat(v: number): string {
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e15 || abs < 1e-6) return v.toExponential(4);
  if (abs >= 100) return formatNumber(parseFloat(v.toFixed(2)));
  if (abs >= 1) return formatNumber(parseFloat(v.toFixed(4)));
  return formatNumber(parseFloat(v.toPrecision(4)));
}

export function searchUnits(raw: string): ActionResult[] {
  let s = raw.toLowerCase().trim();
  s = s.replace(/^(convert|change|turn)\s+/, '');
  s = s.replace(/^(what\s*is|whats|what's|how\s+many)\s+/, '');
  s = s.replace(/\bis\s+how\s+many\b/, 'to');

  const m = s.match(/^(-?\d[\d,_]*\.?\d*)\s*([a-zµ°'"\/^0-9 ]+?)\s*(?:to|in|as|into|->|→|=)\s*([a-zµ°'"\/^0-9 ]+?)\s*\??$/);
  if (!m) return [];
  const value = parseFloat(m[1].replace(/[,_]/g, ''));
  if (Number.isNaN(value)) return [];
  const fromRaw = m[2].trim();
  const toRaw = m[3].trim();

  // temperature first (its own conversion law)
  const ft = TEMP_ALIASES[fromRaw];
  const tt = TEMP_ALIASES[toRaw];
  if (ft && tt) {
    const out = tempConvert(value, ft, tt);
    const title = `${smartFormat(out)} ${TEMP_LABEL[tt]}`;
    return [
      {
        id: 'convert:temp',
        kind: 'convert',
        icon: 'ruler',
        title,
        subtitle: `${smartFormat(value)} ${TEMP_LABEL[ft]}`,
        copyText: smartFormat(out),
        score: 1,
        hero: {
          type: 'convert',
          fromLabel: `${smartFormat(value)} ${TEMP_LABEL[ft]}`,
          value: smartFormat(out),
          unit: TEMP_LABEL[tt],
          alternates: (['c', 'f', 'k'] as const)
            .filter((x) => x !== tt && x !== ft)
            .map((x) => ({ label: TEMP_LABEL[x], value: smartFormat(tempConvert(value, ft, x)) })),
        },
      },
    ];
  }

  const fromCands = ALIAS_INDEX.get(fromRaw);
  const toCands = ALIAS_INDEX.get(toRaw);
  if (!fromCands || !toCands) return [];

  // find a shared category
  for (const f of fromCands) {
    const t = toCands.find((x) => x.cat === f.cat);
    if (!t) continue;
    const base = value * f.unit.factor;
    const out = base / t.unit.factor;
    const title = `${smartFormat(out)} ${t.unit.label}`;
    const alternates = f.cat.units
      .filter((x) => x !== t.unit && x !== f.unit)
      .map((x) => ({ label: x.label, value: smartFormat(base / x.factor) }))
      .slice(0, 3);
    return [
      {
        id: `convert:${f.cat.name}`,
        kind: 'convert',
        icon: 'ruler',
        title,
        subtitle: `${smartFormat(value)} ${f.unit.label} · ${f.cat.name}`,
        copyText: smartFormat(out),
        score: 1,
        hero: {
          type: 'convert',
          fromLabel: `${smartFormat(value)} ${f.unit.label}`,
          value: smartFormat(out),
          unit: t.unit.label,
          alternates,
        },
      },
    ];
  }
  return [];
}
