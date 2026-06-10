/**
 * Lightweight semantic-ish matcher: exact > prefix > word-prefix > subsequence,
 * with a synonym expansion pass so "make slug" finds "Slugify text".
 */

const SYNONYMS: Record<string, string[]> = {
  make: ['generate', 'create', 'new'],
  generate: ['make', 'create', 'new'],
  create: ['generate', 'make', 'new'],
  convert: ['change', 'transform', 'turn'],
  calc: ['calculate', 'math', 'compute'],
  pw: ['password'],
  pass: ['password'],
  secret: ['password', 'key'],
  forecast: ['weather'],
  temperature: ['weather'],
  rain: ['weather'],
  headlines: ['news'],
  articles: ['news'],
  stories: ['news'],
  meaning: ['define', 'definition'],
  dictionary: ['define'],
  clock: ['time'],
  date: ['today', 'calendar'],
  epoch: ['unix', 'timestamp'],
  guid: ['uuid'],
  identifier: ['uuid'],
  colour: ['color'],
  swatch: ['color'],
  money: ['currency'],
  exchange: ['currency', 'rate'],
  flip: ['coin'],
  toss: ['coin', 'flip'],
  search: ['google', 'web'],
  encyclopedia: ['wikipedia', 'wiki'],
  placeholder: ['lorem', 'ipsum'],
  filler: ['lorem'],
  ip: ['address'],
};

export function expandQuery(q: string): string[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const expanded = new Set<string>(words);
  for (const w of words) {
    for (const syn of SYNONYMS[w] ?? []) expanded.add(syn);
  }
  return [...expanded];
}

/** Score how well `query` matches `target`. Returns 0..1 (0 = no match). */
export function fuzzyScore(query: string, target: string, keywords: string[] = []): number {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (!q) return 0;
  if (t === q) return 1;
  if (t.startsWith(q)) return 0.92;

  const haystacks = [t, ...keywords.map((k) => k.toLowerCase())];
  const qWords = expandQuery(q);

  let best = 0;
  for (const hay of haystacks) {
    if (hay === q) return 0.96;
    if (hay.startsWith(q)) best = Math.max(best, 0.88);
    const hayWords = hay.split(/\s+/);
    // every query word must prefix-match some target word
    const allMatch = qWords.length > 0 && q.split(/\s+/).every((qw) =>
      hayWords.some((hw) => hw.startsWith(qw)) || (SYNONYMS[qw] ?? []).some((syn) => hayWords.some((hw) => hw.startsWith(syn))),
    );
    if (allMatch) best = Math.max(best, 0.74);
    // subsequence fallback for terse queries like "pwgen"
    if (q.length >= 3 && isSubsequence(q.replace(/\s/g, ''), hay.replace(/\s/g, ''))) {
      best = Math.max(best, 0.45 + 0.2 * (q.length / hay.length));
    }
  }
  return best;
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (hay[j] === needle[i]) i++;
  }
  return i === needle.length;
}
