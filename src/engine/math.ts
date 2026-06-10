import type { ActionResult } from './types';

/**
 * Natural-language friendly math engine.
 * Tokenizer + shunting-yard, no dependencies. Handles:
 *   2+2*8, sqrt(144), 18% of 240, 240 + 18%, 5!, 2^10, sin(45 deg),
 *   "what is half of 70", "double 13", word operators (plus, times, over...)
 *   20% tip on 86, 30% off 120
 */

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  phi: (1 + Math.sqrt(5)) / 2,
};

const FUNCTIONS: Record<string, { arity: number; fn: (...a: number[]) => number }> = {
  sqrt: { arity: 1, fn: Math.sqrt },
  cbrt: { arity: 1, fn: Math.cbrt },
  abs: { arity: 1, fn: Math.abs },
  ln: { arity: 1, fn: Math.log },
  log: { arity: 1, fn: Math.log10 },
  log2: { arity: 1, fn: Math.log2 },
  exp: { arity: 1, fn: Math.exp },
  sin: { arity: 1, fn: Math.sin },
  cos: { arity: 1, fn: Math.cos },
  tan: { arity: 1, fn: Math.tan },
  asin: { arity: 1, fn: Math.asin },
  acos: { arity: 1, fn: Math.acos },
  atan: { arity: 1, fn: Math.atan },
  sinh: { arity: 1, fn: Math.sinh },
  cosh: { arity: 1, fn: Math.cosh },
  tanh: { arity: 1, fn: Math.tanh },
  round: { arity: 1, fn: Math.round },
  floor: { arity: 1, fn: Math.floor },
  ceil: { arity: 1, fn: Math.ceil },
  sign: { arity: 1, fn: Math.sign },
  min: { arity: 2, fn: Math.min },
  max: { arity: 2, fn: Math.max },
  pow: { arity: 2, fn: Math.pow },
  hypot: { arity: 2, fn: Math.hypot },
  atan2: { arity: 2, fn: Math.atan2 },
  gcd: { arity: 2, fn: (a, b) => gcd(Math.round(a), Math.round(b)) },
  lcm: { arity: 2, fn: (a, b) => Math.abs(Math.round(a) * Math.round(b)) / gcd(Math.round(a), Math.round(b)) },
};

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function factorial(n: number): number {
  if (n < 0 || n !== Math.floor(n) || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

type Token =
  | { t: 'num'; v: number }
  | { t: 'op'; v: string }
  | { t: 'fn'; v: string }
  | { t: 'lparen' }
  | { t: 'rparen' }
  | { t: 'comma' };

const NUM_SUFFIX: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };

function tokenize(src: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  const s = src;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9._,]/.test(s[j])) j++;
      let raw = s.slice(i, j).replace(/[_,]/g, '');
      // scientific notation
      if (s[j] === 'e' && /[0-9+-]/.test(s[j + 1] ?? '')) {
        let k = j + 1;
        if (/[+-]/.test(s[k])) k++;
        while (k < s.length && /[0-9]/.test(s[k])) k++;
        raw += s.slice(j, k);
        j = k;
      }
      let v = parseFloat(raw);
      if (Number.isNaN(v)) return null;
      // magnitude suffix: 2k, 1.5m — only when not followed by a letter (avoid "2km")
      const suf = s[j]?.toLowerCase();
      if (suf && NUM_SUFFIX[suf] && !/[a-z]/.test(s[j + 1] ?? '')) {
        v *= NUM_SUFFIX[suf];
        j++;
      }
      tokens.push({ t: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zπ]/i.test(c)) {
      let j = i;
      while (j < s.length && /[a-z0-9π]/i.test(s[j])) j++;
      const word = s.slice(i, j).toLowerCase();
      if (FUNCTIONS[word]) tokens.push({ t: 'fn', v: word });
      else if (CONSTANTS[word] !== undefined) tokens.push({ t: 'num', v: CONSTANTS[word] });
      else if (word === 'mod') tokens.push({ t: 'op', v: '%' });
      else if (word === 'x') tokens.push({ t: 'op', v: '*' });
      else if (word === 'deg') tokens.push({ t: 'op', v: 'deg' });
      else return null;
      i = j;
      continue;
    }
    if (c === '(') {
      tokens.push({ t: 'lparen' });
      i++;
      continue;
    }
    if (c === ')') {
      tokens.push({ t: 'rparen' });
      i++;
      continue;
    }
    if (c === ',') {
      tokens.push({ t: 'comma' });
      i++;
      continue;
    }
    if ('+-*/^%!'.includes(c)) {
      tokens.push({ t: 'op', v: c });
      i++;
      continue;
    }
    if (c === '×' || c === '·') {
      tokens.push({ t: 'op', v: '*' });
      i++;
      continue;
    }
    if (c === '÷') {
      tokens.push({ t: 'op', v: '/' });
      i++;
      continue;
    }
    if (c === '−') {
      tokens.push({ t: 'op', v: '-' });
      i++;
      continue;
    }
    if (c === '°') {
      tokens.push({ t: 'op', v: 'deg' });
      i++;
      continue;
    }
    return null;
  }
  return tokens;
}

const PRECEDENCE: Record<string, number> = { '+': 2, '-': 2, '*': 3, '/': 3, '%': 3, '^': 5, 'u-': 4, deg: 6, '!': 7 };
const RIGHT_ASSOC = new Set(['^', 'u-']);

/** Shunting-yard → RPN → evaluate. Returns null on any malformed input. */
function evaluate(tokens: Token[]): number | null {
  const output: Token[] = [];
  const stack: Token[] = [];
  let prev: Token | null = null;

  for (const tok of tokens) {
    if (tok.t === 'num') {
      // implicit multiplication: "2(3+4)", "2pi"
      if (prev && (prev.t === 'num' || prev.t === 'rparen')) pushOp({ t: 'op', v: '*' });
      output.push(tok);
    } else if (tok.t === 'fn') {
      if (prev && (prev.t === 'num' || prev.t === 'rparen')) pushOp({ t: 'op', v: '*' });
      stack.push(tok);
    } else if (tok.t === 'comma') {
      while (stack.length && stack[stack.length - 1].t !== 'lparen') output.push(stack.pop()!);
      if (!stack.length) return null;
    } else if (tok.t === 'op') {
      let op = tok.v;
      const unaryContext = !prev || (prev.t === 'op' && prev.v !== '!' && prev.v !== 'deg') || prev.t === 'lparen' || prev.t === 'comma';
      if (op === '-' && unaryContext) op = 'u-';
      else if (op === '+' && unaryContext) {
        prev = tok;
        continue;
      }
      pushOp({ t: 'op', v: op });
    } else if (tok.t === 'lparen') {
      if (prev && (prev.t === 'num' || prev.t === 'rparen')) pushOp({ t: 'op', v: '*' });
      stack.push(tok);
    } else {
      // rparen
      while (stack.length && stack[stack.length - 1].t !== 'lparen') output.push(stack.pop()!);
      if (!stack.length) return null;
      stack.pop();
      if (stack.length && stack[stack.length - 1].t === 'fn') output.push(stack.pop()!);
    }
    prev = tok;
  }
  while (stack.length) {
    const top = stack.pop()!;
    if (top.t === 'lparen') return null;
    output.push(top);
  }

  function pushOp(op: Token & { t: 'op' }) {
    const p = PRECEDENCE[op.v];
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.t !== 'op') break;
      const tp = PRECEDENCE[top.v];
      if (tp > p || (tp === p && !RIGHT_ASSOC.has(op.v))) output.push(stack.pop()!);
      else break;
    }
    stack.push(op);
  }

  // evaluate RPN
  const vals: number[] = [];
  for (const tok of output) {
    if (tok.t === 'num') vals.push(tok.v);
    else if (tok.t === 'fn') {
      const def = FUNCTIONS[tok.v];
      if (vals.length < def.arity) return null;
      const args = vals.splice(vals.length - def.arity, def.arity);
      vals.push(def.fn(...args));
    } else if (tok.t === 'op') {
      if (tok.v === 'u-') {
        if (!vals.length) return null;
        vals.push(-vals.pop()!);
      } else if (tok.v === '!') {
        if (!vals.length) return null;
        vals.push(factorial(vals.pop()!));
      } else if (tok.v === 'deg') {
        if (!vals.length) return null;
        vals.push((vals.pop()! * Math.PI) / 180);
      } else {
        if (vals.length < 2) return null;
        const b = vals.pop()!;
        const a = vals.pop()!;
        switch (tok.v) {
          case '+': vals.push(a + b); break;
          case '-': vals.push(a - b); break;
          case '*': vals.push(a * b); break;
          case '/': vals.push(a / b); break;
          case '%': vals.push(a % b); break;
          case '^': vals.push(Math.pow(a, b)); break;
          default: return null;
        }
      }
    }
  }
  if (vals.length !== 1) return null;
  return vals[0];
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return n > 0 ? '∞' : n < 0 ? '-∞' : 'undefined';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
  if (Number.isInteger(n) && abs < 1e15) return n.toLocaleString('en-US');
  const rounded = parseFloat(n.toPrecision(12));
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 10 });
}

/** Normalize natural-language phrasing into a parseable expression. */
function preprocess(raw: string): string {
  let s = raw.toLowerCase().trim();
  s = s.replace(/^(what\s*is|whats|what's|calculate|calc|compute|evaluate|solve|how\s+much\s+is)\s+/i, '');
  s = s.replace(/[?=]+\s*$/, '');
  s = s.replace(/\bpercent\b/g, '%');
  s = s.replace(/\bhalf\s+(?:of\s+)?/g, '0.5*');
  s = s.replace(/\bquarter\s+(?:of\s+)?/g, '0.25*');
  s = s.replace(/\b(double|twice)\s+/g, '2*');
  s = s.replace(/\btriple\s+/g, '3*');
  s = s.replace(/\bsquare\s+root\s+of\s+/g, 'sqrt ');
  s = s.replace(/\bcube\s+root\s+of\s+/g, 'cbrt ');
  s = s.replace(/\bsquared\b/g, '^2');
  s = s.replace(/\bcubed\b/g, '^3');
  s = s.replace(/\bto\s+the\s+(?:power\s+of\s+)?/g, '^');
  s = s.replace(/\bplus\b/g, '+');
  s = s.replace(/\bminus\b/g, '-');
  s = s.replace(/\b(times|multiplied\s+by)\b/g, '*');
  s = s.replace(/\b(divided\s+by|over)\b/g, '/');
  s = s.replace(/\bnegative\s+/g, '-');
  // "18% of 240" → "(18/100)*240"
  s = s.replace(/(\d+(?:\.\d+)?)\s*%\s+of\s+/g, '($1/100)*');
  // "240 + 18%" / "240 - 18%" → relative percent
  s = s.replace(/(\d[\d,_.]*)\s*([+-])\s*(\d+(?:\.\d+)?)\s*%(?!\s*[\d(])/g, '$1*(1$2$3/100)');
  // fn without parens: "sqrt 144"
  s = s.replace(new RegExp(`\\b(${Object.keys(FUNCTIONS).join('|')})\\s+(?=[0-9(.])`, 'g'), '$1(').trimEnd();
  // balance any parens we opened
  const open = (s.match(/\(/g) || []).length;
  const close = (s.match(/\)/g) || []).length;
  if (open > close) s += ')'.repeat(open - close);
  return s;
}

/** Tip / discount phrasings get a dedicated, friendlier card. */
function tryTipDiscount(raw: string): ActionResult[] {
  const s = raw.toLowerCase();
  const tip = s.match(/(\d+(?:\.\d+)?)\s*%\s*tip\s+(?:on|for)\s+\$?(\d+(?:[.,]\d+)?)/);
  if (tip) {
    const pct = parseFloat(tip[1]);
    const base = parseFloat(tip[2].replace(',', ''));
    const amount = (base * pct) / 100;
    const total = base + amount;
    return [
      {
        id: 'math:tip',
        kind: 'math',
        icon: 'calculator',
        title: formatNumber(total),
        subtitle: `total with ${pct}% tip`,
        copyText: formatNumber(total),
        score: 1,
        hero: {
          type: 'math',
          expression: `${pct}% tip on ${formatNumber(base)}`,
          result: formatNumber(total),
          annotation: `tip ${formatNumber(amount)} · bill ${formatNumber(base)}`,
        },
      },
    ];
  }
  const off = s.match(/(\d+(?:\.\d+)?)\s*%\s*off\s+(?:of\s+)?\$?(\d+(?:[.,]\d+)?)/);
  if (off) {
    const pct = parseFloat(off[1]);
    const base = parseFloat(off[2].replace(',', ''));
    const final = base * (1 - pct / 100);
    return [
      {
        id: 'math:off',
        kind: 'math',
        icon: 'calculator',
        title: formatNumber(final),
        subtitle: `${pct}% off ${formatNumber(base)}`,
        copyText: formatNumber(final),
        score: 1,
        hero: {
          type: 'math',
          expression: `${pct}% off ${formatNumber(base)}`,
          result: formatNumber(final),
          annotation: `you save ${formatNumber(base - final)}`,
        },
      },
    ];
  }
  // "what % of 80 is 20" / "20 is what % of 80"
  const pctOf =
    s.match(/(\d+(?:\.\d+)?)\s+is\s+what\s*%\s*of\s+(\d+(?:\.\d+)?)/) ||
    s.match(/what\s*%\s*of\s+(\d+(?:\.\d+)?)\s+is\s+(\d+(?:\.\d+)?)/);
  if (pctOf) {
    const isFirstForm = /is\s+what/.test(s);
    const part = parseFloat(isFirstForm ? pctOf[1] : pctOf[2]);
    const whole = parseFloat(isFirstForm ? pctOf[2] : pctOf[1]);
    const pct = (part / whole) * 100;
    return [
      {
        id: 'math:pctof',
        kind: 'math',
        icon: 'calculator',
        title: `${formatNumber(pct)}%`,
        subtitle: `${formatNumber(part)} of ${formatNumber(whole)}`,
        copyText: `${formatNumber(pct)}%`,
        score: 1,
        hero: {
          type: 'math',
          expression: `${formatNumber(part)} is what % of ${formatNumber(whole)}`,
          result: `${formatNumber(pct)}%`,
        },
      },
    ];
  }
  return [];
}

export function searchMath(raw: string): ActionResult[] {
  const special = tryTipDiscount(raw);
  if (special.length) return special;

  const expr = preprocess(raw);
  // must contain a digit or constant, and something worth computing
  if (!/[0-9]|\bpi\b|\be\b|π/.test(expr)) return [];
  // a bare number is handled by the number-facts provider instead
  if (/^-?[\d,_]*\.?\d+(e[+-]?\d+)?$/.test(expr.trim())) return [];
  // avoid swallowing unit conversions and times
  if (/\b(to|in|as)\s+[a-z]/.test(expr) || /:\d/.test(expr)) return [];

  const tokens = tokenize(expr);
  if (!tokens || tokens.length < 2) return [];
  const hasOperator = tokens.some((t) => t.t === 'op' || t.t === 'fn');
  if (!hasOperator) return [];

  let value: number | null;
  try {
    value = evaluate(tokens);
  } catch {
    return [];
  }
  if (value === null || Number.isNaN(value)) return [];

  const result = formatNumber(value);
  return [
    {
      id: 'math:eval',
      kind: 'math',
      icon: 'calculator',
      title: result,
      subtitle: raw.trim(),
      copyText: result,
      score: 1,
      hero: { type: 'math', expression: raw.trim(), result },
    },
  ];
}
