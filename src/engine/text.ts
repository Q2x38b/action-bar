import type { ActionResult } from './types';

/** Text utilities: encode/decode, case transforms, counts, morse, number bases, hashing. */

const MORSE: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....',
  i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.',
  q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-',
  y: '-.--', z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', ' ': '/',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

function textResult(id: string, label: string, output: string, input: string, meta?: { label: string; value: string }[]): ActionResult {
  return {
    id: `text:${id}`,
    kind: 'text',
    icon: 'type',
    title: output.length > 80 ? output.slice(0, 80) + '…' : output,
    subtitle: label,
    copyText: output,
    score: 1,
    hero: { type: 'text', label, output, meta },
  };
}

function toTitleCase(s: string): string {
  return s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const LOREM_WORDS =
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

export function lorem(words: number): string {
  const out: string[] = [];
  for (let i = 0; i < words; i++) out.push(LOREM_WORDS[i % LOREM_WORDS.length]);
  let text = out.join(' ');
  return text[0].toUpperCase() + text.slice(1) + '.';
}

function romanNumeral(n: number): string | null {
  if (n <= 0 || n >= 4000 || !Number.isInteger(n)) return null;
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  for (const [v, sym] of table) {
    while (n >= v) {
      out += sym;
      n -= v;
    }
  }
  return out;
}

/** Facts card for a bare number: hex, binary, octal, roman, scientific. */
export function searchNumberFacts(raw: string): ActionResult[] {
  const s = raw.trim().replace(/,/g, '');
  if (!/^-?\d+$/.test(s)) return [];
  const n = parseInt(s, 10);
  if (!Number.isSafeInteger(n)) return [];
  // unix-timestamp-looking numbers are handled by datetime
  if (/^\d{10}$|^\d{13}$/.test(s)) return [];
  const meta: { label: string; value: string }[] = [
    { label: 'HEX', value: '0x' + Math.abs(n).toString(16) },
    { label: 'BIN', value: '0b' + Math.abs(n).toString(2) },
    { label: 'OCT', value: '0o' + Math.abs(n).toString(8) },
  ];
  const roman = romanNumeral(n);
  if (roman) meta.push({ label: 'ROMAN', value: roman });
  return [
    {
      id: 'number:facts',
      kind: 'number',
      icon: 'hash',
      title: n.toLocaleString('en-US'),
      subtitle: meta.map((m) => `${m.label.toLowerCase()} ${m.value}`).join(' · '),
      copyText: String(n),
      score: 0.55,
      hero: { type: 'text', label: 'number', output: n.toLocaleString('en-US'), meta },
    },
  ];
}

export function searchText(raw: string): ActionResult[] {
  const out: ActionResult[] = [];
  const s = raw.trim();
  const lower = s.toLowerCase();

  const cmd = (re: RegExp) => {
    const m = lower.match(re);
    return m ? s.slice(m[0].length).trim() : null;
  };

  let payload: string | null;

  if ((payload = cmd(/^(?:base64\s+encode|base64|b64)\s+/))) {
    try {
      out.push(textResult('b64e', 'base64 encoded', btoa(unescape(encodeURIComponent(payload))), s));
    } catch { /* unencodable */ }
  }
  if ((payload = cmd(/^(?:base64\s+decode|decode\s+base64|b64d|unbase64)\s+/))) {
    try {
      out.push(textResult('b64d', 'base64 decoded', decodeURIComponent(escape(atob(payload))), s));
    } catch { /* not base64 */ }
  }
  if ((payload = cmd(/^(?:url\s*encode|encode\s+url|urlencode)\s+/))) {
    out.push(textResult('urle', 'URL encoded', encodeURIComponent(payload), s));
  }
  if ((payload = cmd(/^(?:url\s*decode|decode\s+url|urldecode)\s+/))) {
    try {
      out.push(textResult('urld', 'URL decoded', decodeURIComponent(payload), s));
    } catch { /* malformed */ }
  }
  if ((payload = cmd(/^(?:uppercase|upper|caps)\s+/))) out.push(textResult('upper', 'UPPERCASE', payload.toUpperCase(), s));
  if ((payload = cmd(/^(?:lowercase|lower)\s+/))) out.push(textResult('lower', 'lowercase', payload.toLowerCase(), s));
  if ((payload = cmd(/^(?:title\s*case|titlecase|capitalize)\s+/))) out.push(textResult('title', 'Title Case', toTitleCase(payload), s));
  if ((payload = cmd(/^(?:reverse|backwards)\s+/))) out.push(textResult('rev', 'reversed', [...payload].reverse().join(''), s));
  if ((payload = cmd(/^(?:slug|slugify)\s+/))) out.push(textResult('slug', 'slug', slugify(payload), s));
  if ((payload = cmd(/^(?:camel\s*case|camelcase)\s+/))) {
    const words = payload.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    out.push(textResult('camel', 'camelCase', words.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join(''), s));
  }
  if ((payload = cmd(/^(?:snake\s*case|snakecase)\s+/))) {
    out.push(textResult('snake', 'snake_case', payload.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join('_'), s));
  }
  if ((payload = cmd(/^(?:kebab\s*case|kebabcase)\s+/))) {
    out.push(textResult('kebab', 'kebab-case', slugify(payload), s));
  }
  if ((payload = cmd(/^(?:count|word\s+count|wordcount|length\s+of|len)\s+/))) {
    const words = payload.split(/\s+/).filter(Boolean).length;
    const chars = payload.length;
    const noSpace = payload.replace(/\s/g, '').length;
    out.push(
      textResult('count', 'count', `${words} words · ${chars} chars`, s, [
        { label: 'WORDS', value: String(words) },
        { label: 'CHARS', value: String(chars) },
        { label: 'NO SPACES', value: String(noSpace) },
      ]),
    );
  }
  if ((payload = cmd(/^(?:morse|morse\s+code)\s+/))) {
    if (/^[.\-/ ]+$/.test(payload)) {
      const decoded = payload.split(' ').map((c) => MORSE_REV[c] ?? '').join('').replace(/\//g, ' ');
      out.push(textResult('morsed', 'morse decoded', decoded, s));
    } else {
      const encoded = payload.toLowerCase().split('').map((c) => MORSE[c] ?? '').filter(Boolean).join(' ');
      out.push(textResult('morsee', 'morse code', encoded, s));
    }
  }
  if ((payload = cmd(/^rot13\s+/))) {
    const r13 = payload.replace(/[a-z]/gi, (c) => {
      const base = c <= 'Z' ? 65 : 97;
      return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
    });
    out.push(textResult('rot13', 'ROT13', r13, s));
  }
  if ((payload = cmd(/^(?:binary)\s+/)) && !/^\d+$/.test(payload)) {
    const bin = [...payload].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
    out.push(textResult('bintext', 'text → binary', bin, s));
  }
  const loremM = lower.match(/^lorem(?:\s+ipsum)?(?:\s+(\d{1,3}))?$/);
  if (loremM) {
    const n = loremM[1] ? Math.min(300, +loremM[1]) : 30;
    out.push(textResult('lorem', `lorem ipsum · ${n} words`, lorem(n), s));
  }

  // base conversions: "0xff to decimal", "255 to binary", "0b1010 to hex"
  const baseM = lower.match(/^(0x[0-9a-f]+|0b[01]+|0o[0-7]+|\d+)\s+(?:to|in|as)\s+(hex|hexadecimal|binary|bin|decimal|dec|octal|oct)$/);
  if (baseM) {
    let n: number;
    const src = baseM[1];
    if (src.startsWith('0x')) n = parseInt(src.slice(2), 16);
    else if (src.startsWith('0b')) n = parseInt(src.slice(2), 2);
    else if (src.startsWith('0o')) n = parseInt(src.slice(2), 8);
    else n = parseInt(src, 10);
    if (Number.isFinite(n)) {
      const target = baseM[2];
      let converted = '';
      if (target.startsWith('hex')) converted = '0x' + n.toString(16);
      else if (target.startsWith('bin')) converted = '0b' + n.toString(2);
      else if (target.startsWith('oct')) converted = '0o' + n.toString(8);
      else converted = n.toString(10);
      out.push(
        textResult('base', `${src} → ${target}`, converted, s, [
          { label: 'DEC', value: n.toString(10) },
          { label: 'HEX', value: '0x' + n.toString(16) },
          { label: 'BIN', value: '0b' + n.toString(2) },
        ]),
      );
    }
  }

  return out;
}

/** QR code: rendered via the keyless qrserver image API, copy/open the image URL. */
export function searchQr(raw: string): ActionResult[] {
  const m = raw.trim().match(/^(?:qr|qr\s*code)\s+(?:for\s+)?(.+)$/i);
  if (!m) return [];
  const text = m[1];
  const imageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=12&data=${encodeURIComponent(text)}`;
  return [
    {
      id: 'qr:gen',
      kind: 'qr',
      icon: 'qr',
      title: `QR code for “${text.length > 50 ? text.slice(0, 50) + '…' : text}”`,
      subtitle: '↵ copies image link · ⌘↵ opens',
      copyText: imageUrl,
      url: imageUrl,
      score: 1,
      hero: { type: 'qr', imageUrl, text },
    },
  ];
}
