import type { ActionResult } from './types';
import { randomColorResult } from './color';

/** Generators: uuid, passwords, dice, coins, random numbers, choices. */

export function uuidResult(): ActionResult {
  const id = crypto.randomUUID();
  return {
    id: `random:uuid:${id}`,
    kind: 'random',
    icon: 'key',
    title: id,
    subtitle: 'UUID v4 · press enter to copy',
    copyText: id,
    score: 1,
    hero: { type: 'text', label: 'UUID v4', output: id },
  };
}

export function passwordResult(length = 20): ActionResult {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowerC = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*-_=+';
  const all = upper + lowerC + digits + symbols;
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  let pw = [...buf].map((x) => all[x % all.length]).join('');
  // guarantee one of each class
  const pools = [upper, lowerC, digits, symbols];
  pw = pools
    .map((pool, i) => pool[buf[i] % pool.length])
    .join('')
    .concat(pw.slice(pools.length));
  const entropy = Math.round(length * Math.log2(all.length));
  return {
    id: `random:pw:${pw}`,
    kind: 'random',
    icon: 'key',
    title: pw,
    subtitle: `password · ${length} chars · ~${entropy} bits`,
    copyText: pw,
    score: 1,
    hero: {
      type: 'text',
      label: 'generated password',
      output: pw,
      meta: [
        { label: 'LENGTH', value: String(length) },
        { label: 'ENTROPY', value: `~${entropy} bits` },
      ],
    },
  };
}

function rngInt(min: number, max: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return min + (buf[0] % (max - min + 1));
}

export function searchRandom(raw: string): ActionResult[] {
  const s = raw.toLowerCase().trim();

  if (/^(uuid|guid|new uuid|generate uuid)$/.test(s)) return [uuidResult()];

  const pwM = s.match(/^(?:generate\s+)?(?:password|pass|pw)(?:\s+(\d{1,3}))?$/);
  if (pwM) return [passwordResult(pwM[1] ? Math.max(6, Math.min(128, +pwM[1])) : 20)];

  if (/^random\s+colou?r$/.test(s)) return [randomColorResult()];

  // random number between a and b / random 1-100
  const betweenM =
    s.match(/^(?:random|rand)(?:\s+number)?\s+(?:between\s+)?(-?\d+)\s*(?:and|to|-|–)\s*(-?\d+)$/) ||
    s.match(/^(?:pick|give me)\s+a\s+number\s+(?:between\s+)?(-?\d+)\s*(?:and|to|-|–)\s*(-?\d+)$/);
  if (betweenM) {
    const a = Math.min(+betweenM[1], +betweenM[2]);
    const b = Math.max(+betweenM[1], +betweenM[2]);
    const n = rngInt(a, b);
    return [
      {
        id: `random:n:${n}`,
        kind: 'random',
        icon: 'dice',
        title: String(n),
        subtitle: `random · ${a} to ${b}`,
        copyText: String(n),
        score: 1,
        hero: { type: 'math', expression: `random ${a}–${b}`, result: String(n) },
      },
    ];
  }
  if (/^random(\s+number)?$/.test(s)) {
    const n = rngInt(1, 100);
    return [
      {
        id: `random:n:${n}`,
        kind: 'random',
        icon: 'dice',
        title: String(n),
        subtitle: 'random · 1 to 100',
        copyText: String(n),
        score: 1,
        hero: { type: 'math', expression: 'random 1–100', result: String(n) },
      },
    ];
  }

  // dice: "roll 2d6", "roll dice", "d20"
  const diceM = s.match(/^(?:roll\s+)?(\d{0,2})d(\d{1,3})$/) || s.match(/^roll\s+(?:a\s+|the\s+)?dice$/) || s.match(/^dice$/);
  if (diceM) {
    const count = diceM[1] ? Math.min(20, Math.max(1, +diceM[1])) : 1;
    const sides = diceM[2] ? +diceM[2] : 6;
    if (sides >= 2) {
      const rolls = Array.from({ length: count }, () => rngInt(1, sides));
      const total = rolls.reduce((a, b) => a + b, 0);
      return [
        {
          id: `random:dice:${rolls.join(',')}`,
          kind: 'random',
          icon: 'dice',
          title: String(total),
          subtitle: `${count}d${sides}${count > 1 ? ` · ${rolls.join(' + ')}` : ''}`,
          copyText: String(total),
          score: 1,
          hero: {
            type: 'math',
            expression: `roll ${count}d${sides}`,
            result: String(total),
            annotation: count > 1 ? rolls.join('  ·  ') : undefined,
          },
        },
      ];
    }
  }

  // coin flip
  if (/^(flip\s+a?\s*coin|coin\s*flip|coin|heads\s+or\s+tails)$/.test(s)) {
    const heads = rngInt(0, 1) === 1;
    return [
      {
        id: `random:coin:${Date.now()}`,
        kind: 'random',
        icon: 'dice',
        title: heads ? 'Heads' : 'Tails',
        subtitle: 'coin flip',
        copyText: heads ? 'Heads' : 'Tails',
        score: 1,
        hero: { type: 'math', expression: 'coin flip', result: heads ? 'Heads' : 'Tails' },
      },
    ];
  }

  // pick/choose between options
  const pickM = s.match(/^(?:pick|choose|decide)(?:\s+between)?\s+(.+)$/);
  if (pickM) {
    const opts = pickM[1].split(/\s*(?:,|\bor\b)\s*/).map((x) => x.trim()).filter(Boolean);
    if (opts.length >= 2) {
      const choice = opts[rngInt(0, opts.length - 1)];
      return [
        {
          id: `random:pick:${choice}`,
          kind: 'random',
          icon: 'dice',
          title: choice,
          subtitle: `picked from ${opts.length} options`,
          copyText: choice,
          score: 1,
          hero: { type: 'math', expression: opts.join('  vs  '), result: choice },
        },
      ];
    }
  }

  return [];
}
