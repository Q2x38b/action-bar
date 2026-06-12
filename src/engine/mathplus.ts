import type { ActionResult } from './types';
import { formatNumber } from './math';
import { resolveUnitAlias, smartFormat } from './units';

/** Practical math: stats, equations, finance, bills, tax, ratios, mixed units. */

const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function mathHero(id: string, expression: string, result: string, annotation?: string, subtitle?: string): ActionResult {
  return {
    id,
    kind: 'math',
    icon: 'calculator',
    title: result,
    subtitle: subtitle ?? expression,
    copyText: result,
    score: 1,
    hero: { type: 'math', expression, result, annotation },
  };
}

/* ---------- quick stats: "avg 4 8 15 16 23 42" ---------- */

function searchStats(s: string): ActionResult[] {
  const m = s.match(/^(stats|avg|average|mean|median|mode|sum|min|max|stdev|std|range)\s+(-?\d[\d.,]*(?:[\s,]+-?\d[\d.,]*)+)$/);
  if (!m) return [];
  const nums = m[2].split(/[\s,]+/).map(Number).filter((x) => Number.isFinite(x));
  if (nums.length < 2) return [];
  const n = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const sorted = [...nums].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const stdev = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const all: Record<string, number> = { mean, median, sum, min: sorted[0], max: sorted[n - 1], stdev, range: sorted[n - 1] - sorted[0] };
  const want = m[1] === 'avg' || m[1] === 'average' || m[1] === 'stats' ? 'mean' : m[1] === 'std' ? 'stdev' : m[1];
  const main = all[want] ?? mean;
  const others = Object.entries(all)
    .filter(([k]) => k !== want)
    .map(([k, v]) => `${k} ${formatNumber(parseFloat(v.toPrecision(6)))}`)
    .join(' · ');
  return [mathHero('math:stats', `${want} of ${n} values`, formatNumber(parseFloat(main.toPrecision(8))), others)];
}

/* ---------- equations: "2x + 5 = 17", "x^2 - 5x + 6 = 0" ---------- */

function parsePoly(side: string): [number, number, number] | null {
  // coefficients [x², x, const]
  const c: [number, number, number] = [0, 0, 0];
  const s = side.replace(/\s+/g, '').replace(/-/g, '+-');
  for (const term of s.split('+')) {
    if (!term) continue;
    const m = term.match(/^(-?\d*\.?\d*)\*?x(?:\^?([2²]))?$/) || term.match(/^(-?\d+\.?\d*)$/);
    if (!m) return null;
    if (term.includes('x')) {
      const coef = m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : parseFloat(m[1]);
      if (m[2]) c[0] += coef;
      else c[1] += coef;
    } else {
      c[2] += parseFloat(m[1]);
    }
  }
  return c;
}

function searchEquation(s: string): ActionResult[] {
  if (!s.includes('=') || !/x/.test(s) || /[a-wyz]/.test(s.replace(/solve/g, ''))) return [];
  const cleaned = s.replace(/^solve\s+/, '').replace(/\?$/, '');
  const [lhs, rhs] = cleaned.split('=');
  if (!lhs || !rhs) return [];
  const a = parsePoly(lhs);
  const b = parsePoly(rhs);
  if (!a || !b) return [];
  const [A, B, C] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  if (A === 0 && B === 0) return [];
  if (A === 0) {
    const x = -C / B;
    return [mathHero('math:linear', cleaned.trim(), `x = ${formatNumber(parseFloat(x.toPrecision(10)))}`)];
  }
  const disc = B * B - 4 * A * C;
  if (disc < 0) {
    const re = -B / (2 * A);
    const im = Math.sqrt(-disc) / (2 * A);
    return [mathHero('math:quad', cleaned.trim(), `x = ${formatNumber(re)} ± ${formatNumber(Math.abs(im))}i`, 'complex roots')];
  }
  const r1 = (-B + Math.sqrt(disc)) / (2 * A);
  const r2 = (-B - Math.sqrt(disc)) / (2 * A);
  const result = disc === 0 ? `x = ${formatNumber(r1)}` : `x = ${formatNumber(parseFloat(r1.toPrecision(10)))}, ${formatNumber(parseFloat(r2.toPrecision(10)))}`;
  return [mathHero('math:quad', cleaned.trim(), result, disc === 0 ? 'double root' : undefined)];
}

/* ---------- finance: mortgage / loan / compound interest ---------- */

function parseAmount(s: string): number {
  let v = parseFloat(s.replace(/[$,]/g, ''));
  if (/k$/i.test(s)) v *= 1e3;
  if (/m$/i.test(s)) v *= 1e6;
  return v;
}

function searchFinance(s: string): ActionResult[] {
  const loan = s.match(/^(?:mortgage|loan)\s+\$?([\d.,]+[km]?)\s+(?:at\s+)?([\d.]+)%\s+(?:for\s+|over\s+)?(\d+)\s*(?:years?|yrs?)$/);
  if (loan) {
    const P = parseAmount(loan[1]);
    const i = parseFloat(loan[2]) / 100 / 12;
    const n = parseInt(loan[3], 10) * 12;
    const M = i === 0 ? P / n : (P * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1);
    const total = M * n;
    return [
      mathHero(
        'math:loan',
        `${money(P)} at ${loan[2]}% for ${loan[3]} years`,
        `${money(M)} /mo`,
        `total paid ${money(total)} · interest ${money(total - P)}`,
      ),
    ];
  }
  const comp = s.match(/^\$?([\d.,]+[km]?)\s+at\s+([\d.]+)%\s+(?:for\s+|over\s+)?(\d+)\s*(?:years?|yrs?)$/);
  if (comp) {
    const P = parseAmount(comp[1]);
    const r = parseFloat(comp[2]) / 100;
    const t = parseInt(comp[3], 10);
    const fv = P * Math.pow(1 + r, t);
    return [
      mathHero(
        'math:compound',
        `${money(P)} at ${comp[2]}% · ${t} years compounded`,
        money(fv),
        `growth ${money(fv - P)} · ${formatNumber(parseFloat((fv / P).toPrecision(4)))}×`,
      ),
    ];
  }
  return [];
}

/* ---------- bill splitting: "split 184.50 between 5 with 20% tip" ---------- */

function searchSplit(s: string): ActionResult[] {
  const m = s.match(/^split\s+\$?([\d.,]+)\s+(?:between|among|by|for)\s+(\d{1,3})(?:\s*(?:people|ways|persons))?(?:\s+(?:with|plus|\+)\s+([\d.]+)%\s*tip)?$/);
  if (!m) return [];
  const bill = parseFloat(m[1].replace(/,/g, ''));
  const people = parseInt(m[2], 10);
  const tipPct = m[3] ? parseFloat(m[3]) : 0;
  if (!people || !Number.isFinite(bill)) return [];
  const total = bill * (1 + tipPct / 100);
  const each = total / people;
  return [
    mathHero(
      'math:split',
      `${money(bill)} split ${people} ways${tipPct ? ` + ${tipPct}% tip` : ''}`,
      `${money(each)} each`,
      `${tipPct ? `total with tip ${money(total)} · tip ${money(total - bill)}` : `total ${money(total)}`}`,
    ),
  ];
}

/* ---------- unit price: "compare 12 for 8.99 vs 24 for 15.49" ---------- */

function searchUnitPrice(s: string): ActionResult[] {
  const m = s.match(/^(?:compare\s+)?([\d.]+)\s*(?:\w+\s+)?for\s+\$?([\d.,]+)\s+(?:vs\.?|or|versus)\s+([\d.]+)\s*(?:\w+\s+)?for\s+\$?([\d.,]+)$/);
  if (!m) return [];
  const [q1, p1, q2, p2] = [parseFloat(m[1]), parseFloat(m[2].replace(/,/g, '')), parseFloat(m[3]), parseFloat(m[4].replace(/,/g, ''))];
  if (!q1 || !q2) return [];
  const u1 = p1 / q1;
  const u2 = p2 / q2;
  const firstWins = u1 < u2;
  const saving = Math.abs(u1 - u2) / Math.max(u1, u2);
  return [
    mathHero(
      'math:unitprice',
      `${q1} for ${money(p1)}  vs  ${q2} for ${money(p2)}`,
      `${firstWins ? `${q1} for ${money(p1)}` : `${q2} for ${money(p2)}`} wins`,
      `${money(u1)}/unit vs ${money(u2)}/unit · ${(saving * 100).toFixed(1)}% cheaper per unit`,
    ),
  ];
}

/* ---------- tax / VAT ---------- */

function searchTax(s: string): ActionResult[] {
  const add = s.match(/^\$?([\d.,]+)\s*(?:\+|plus|with)\s*(?:tax|vat|gst)\s*(?:of\s*)?([\d.]+)%$/) || s.match(/^(?:price\s+)?\$?([\d.,]+)\s+with\s+([\d.]+)%\s+(?:tax|vat|gst)$/);
  if (add) {
    const base = parseFloat(add[1].replace(/,/g, ''));
    const pct = parseFloat(add[2]);
    const total = base * (1 + pct / 100);
    return [mathHero('math:tax', `${money(base)} + ${pct}% tax`, money(total), `tax ${money(total - base)}`)];
  }
  const of = s.match(/^(?:tax|vat|gst)\s+([\d.]+)%\s+(?:on|of)\s+\$?([\d.,]+)$/);
  if (of) {
    const pct = parseFloat(of[1]);
    const base = parseFloat(of[2].replace(/,/g, ''));
    return [mathHero('math:tax', `${pct}% tax on ${money(base)}`, money((base * pct) / 100), `total ${money(base * (1 + pct / 100))}`)];
  }
  // remove tax: "120 minus vat 20%" / "120 without 20% vat"
  const rm = s.match(/^\$?([\d.,]+)\s+(?:minus|less|without|excl(?:uding)?\.?)\s+(?:(?:tax|vat|gst)\s+)?([\d.]+)%(?:\s*(?:tax|vat|gst))?$/);
  if (rm) {
    const gross = parseFloat(rm[1].replace(/,/g, ''));
    const pct = parseFloat(rm[2]);
    const net = gross / (1 + pct / 100);
    return [mathHero('math:tax', `${money(gross)} excl. ${pct}% tax`, money(net), `tax portion ${money(gross - net)}`)];
  }
  return [];
}

/* ---------- number to words ---------- */

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', ' thousand', ' million', ' billion', ' trillion', ' quadrillion'];

function under1000(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + under1000(n % 100) : '');
}

export function numberToWords(n: number): string {
  if (n === 0) return 'zero';
  const neg = n < 0;
  n = Math.abs(Math.trunc(n));
  const parts: string[] = [];
  let scale = 0;
  while (n > 0 && scale < SCALES.length) {
    const chunk = n % 1000;
    if (chunk) parts.unshift(under1000(chunk) + SCALES[scale]);
    n = Math.floor(n / 1000);
    scale++;
  }
  return (neg ? 'negative ' : '') + parts.join(' ');
}

function searchWords(s: string): ActionResult[] {
  const m = s.match(/^(-?[\d,]+)\s+(?:in|to|as)\s+words$/);
  if (!m) return [];
  const n = parseInt(m[1].replace(/,/g, ''), 10);
  if (!Number.isSafeInteger(n)) return [];
  const words = numberToWords(n);
  return [
    {
      id: 'math:words',
      kind: 'text',
      icon: 'type',
      title: words,
      subtitle: `${n.toLocaleString('en-US')} in words`,
      copyText: words,
      score: 1,
      hero: { type: 'text', label: `${n.toLocaleString('en-US')} in words`, output: words },
    },
  ];
}

/* ---------- aspect ratios ---------- */

const COMMON_RATIOS: Record<string, string> = { '16:9': 'widescreen', '4:3': 'standard', '21:9': 'ultrawide', '1:1': 'square', '3:2': 'photo', '9:16': 'vertical video', '2:1': 'univisium' };

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

function searchAspect(s: string): ActionResult[] {
  const scale = s.match(/^scale\s+(\d+)\s*[x×]\s*(\d+)\s+to\s+(width|height|w|h)\s+(\d+)$/);
  if (scale) {
    const [w, h, target] = [+scale[1], +scale[2], +scale[4]];
    const byWidth = scale[3].startsWith('w');
    const out = byWidth ? `${target} × ${Math.round((h / w) * target)}` : `${Math.round((w / h) * target)} × ${target}`;
    return [mathHero('math:scale', `${w}×${h} scaled to ${scale[3]} ${target}`, out, 'same aspect ratio')];
  }
  const m = s.match(/^(\d{2,5})\s*[x×]\s*(\d{2,5})(?:\s+(?:aspect\s*)?ratio)?$/);
  if (!m) return [];
  const w = +m[1];
  const h = +m[2];
  const g = gcd(w, h);
  const ratio = `${w / g}:${h / g}`;
  const known = COMMON_RATIOS[ratio];
  const decimal = (w / h).toFixed(3);
  return [
    mathHero('math:aspect', `${w} × ${h}`, ratio, `${decimal}:1${known ? ` · ${known}` : ''} · ${(w * h / 1e6).toFixed(2)} MP`),
  ];
}

/* ---------- mixed-unit math: "5 km + 3 mi", "2h 15m + 45m", "1 kg - 300 g" ---------- */

function searchMixedUnits(s: string): ActionResult[] {
  // shorthand durations like "2h 15m" (no operators)
  const dur = s.match(/^(?:(\d+)\s*h(?:ours?|rs?)?)?\s*(?:(\d+)\s*m(?:in(?:utes?)?)?)?\s*(?:(\d+)\s*s(?:ec(?:onds?)?)?)?$/);
  if (dur && [dur[1], dur[2], dur[3]].filter(Boolean).length >= 2) {
    const secs = (+(dur[1] ?? 0)) * 3600 + (+(dur[2] ?? 0)) * 60 + (+(dur[3] ?? 0));
    const mins = secs / 60;
    return [
      mathHero('math:dur', s.trim(), `${formatNumber(parseFloat(mins.toPrecision(6)))} min`, `${formatNumber(secs)} s · ${parseFloat((secs / 3600).toPrecision(4))} h`),
    ];
  }

  const termRe = /([+-]?)\s*(\d+\.?\d*)\s*([a-zµ°"']+)/g;
  if (!/^\s*\d/.test(s) || !/[+-]/.test(s)) return [];
  const terms: { sign: number; value: number; unit: string }[] = [];
  let consumed = 0;
  let m: RegExpExecArray | null;
  while ((m = termRe.exec(s))) {
    if (m.index !== consumed && s.slice(consumed, m.index).trim() !== '') return [];
    terms.push({ sign: m[1] === '-' ? -1 : 1, value: parseFloat(m[2]), unit: m[3] });
    consumed = termRe.lastIndex;
  }
  if (terms.length < 2 || s.slice(consumed).trim() !== '') return [];

  // all terms must share one category; output in the first term's unit
  const firstCands = resolveUnitAlias(terms[0].unit);
  for (const cand of firstCands) {
    let base = 0;
    let ok = true;
    for (const t of terms) {
      const r = resolveUnitAlias(t.unit).find((x) => x.category === cand.category);
      if (!r) {
        ok = false;
        break;
      }
      base += t.sign * t.value * r.factor;
    }
    if (!ok) continue;
    const out = base / cand.factor;
    return [
      {
        id: 'math:mixed',
        kind: 'convert',
        icon: 'ruler',
        title: `${smartFormat(out)} ${cand.unitLabel}`,
        subtitle: `${s.trim()} · ${cand.category}`,
        copyText: smartFormat(out),
        score: 1,
        hero: {
          type: 'convert',
          fromLabel: s.trim(),
          value: smartFormat(out),
          unit: cand.unitLabel,
          alternates: [],
        },
      },
    ];
  }
  return [];
}

/* ---------- caffeine half-life: "coffee at 3pm" ---------- */

function searchCaffeine(s: string): ActionResult[] {
  const m = s.match(/^(?:coffee|caffeine)(?:\s+(\d+)\s*mg)?\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return [];
  const dose = m[1] ? +m[1] : 95;
  let hour = +m[2] % 12;
  if (m[4] === 'pm') hour += 12;
  else if (!m[4] && +m[2] <= 12 && +m[2] >= 1 && new Date().getHours() >= 12) hour += 12;
  const taken = new Date();
  taken.setHours(hour, m[3] ? +m[3] : 0, 0, 0);
  if (taken.getTime() > Date.now()) taken.setDate(taken.getDate() - 1);
  const HALF_LIFE_H = 5;
  const remainAt = (d: Date) => dose * Math.pow(0.5, (d.getTime() - taken.getTime()) / 3600000 / HALF_LIFE_H);
  const now = remainAt(new Date());
  const bedtime = new Date();
  bedtime.setHours(23, 0, 0, 0);
  if (bedtime.getTime() < Date.now()) bedtime.setDate(bedtime.getDate() + 1);
  const atBed = remainAt(bedtime);
  return [
    {
      id: 'math:caffeine',
      kind: 'math',
      icon: 'clock',
      title: `${Math.round(now)} mg in your system`,
      subtitle: `${dose} mg taken · ~${Math.round(atBed)} mg at 11pm`,
      copyText: `${Math.round(now)} mg`,
      score: 1,
      hero: {
        type: 'text',
        label: `caffeine · ${dose} mg · 5h half-life`,
        output: `${Math.round(now)} mg now`,
        meta: [
          { label: 'AT 11PM', value: `${Math.round(atBed)} mg` },
          { label: '+5H', value: `${Math.round(now / 2)} mg` },
          { label: '+10H', value: `${Math.round(now / 4)} mg` },
        ],
      },
    },
  ];
}

export function searchMathPlus(raw: string): ActionResult[] {
  const s = raw.toLowerCase().trim().replace(/\?+$/, '').trim();
  return [
    ...searchStats(s),
    ...searchEquation(s),
    ...searchFinance(s),
    ...searchSplit(s),
    ...searchUnitPrice(s),
    ...searchTax(s),
    ...searchWords(s),
    ...searchAspect(s),
    ...searchMixedUnits(s),
    ...searchCaffeine(s),
  ];
}
