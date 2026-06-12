import type { ActionResult, ColorHero } from './types';

/** Color intelligence: parse hex / rgb / hsl / named colors, convert, grade a scale. */

const NAMED: Record<string, string> = {
  aliceblue: 'f0f8ff', antiquewhite: 'faebd7', aqua: '00ffff', aquamarine: '7fffd4', azure: 'f0ffff',
  beige: 'f5f5dc', bisque: 'ffe4c4', black: '000000', blanchedalmond: 'ffebcd', blue: '0000ff',
  blueviolet: '8a2be2', brown: 'a52a2a', burlywood: 'deb887', cadetblue: '5f9ea0', chartreuse: '7fff00',
  chocolate: 'd2691e', coral: 'ff7f50', cornflowerblue: '6495ed', cornsilk: 'fff8dc', crimson: 'dc143c',
  cyan: '00ffff', darkblue: '00008b', darkcyan: '008b8b', darkgoldenrod: 'b8860b', darkgray: 'a9a9a9',
  darkgreen: '006400', darkkhaki: 'bdb76b', darkmagenta: '8b008b', darkolivegreen: '556b2f',
  darkorange: 'ff8c00', darkorchid: '9932cc', darkred: '8b0000', darksalmon: 'e9967a',
  darkseagreen: '8fbc8f', darkslateblue: '483d8b', darkslategray: '2f4f4f', darkturquoise: '00ced1',
  darkviolet: '9400d3', deeppink: 'ff1493', deepskyblue: '00bfff', dimgray: '696969', dodgerblue: '1e90ff',
  firebrick: 'b22222', floralwhite: 'fffaf0', forestgreen: '228b22', fuchsia: 'ff00ff', gainsboro: 'dcdcdc',
  ghostwhite: 'f8f8ff', gold: 'ffd700', goldenrod: 'daa520', gray: '808080', grey: '808080',
  green: '008000', greenyellow: 'adff2f', honeydew: 'f0fff0', hotpink: 'ff69b4', indianred: 'cd5c5c',
  indigo: '4b0082', ivory: 'fffff0', khaki: 'f0e68c', lavender: 'e6e6fa', lavenderblush: 'fff0f5',
  lawngreen: '7cfc00', lemonchiffon: 'fffacd', lightblue: 'add8e6', lightcoral: 'f08080',
  lightcyan: 'e0ffff', lightgoldenrodyellow: 'fafad2', lightgray: 'd3d3d3', lightgreen: '90ee90',
  lightpink: 'ffb6c1', lightsalmon: 'ffa07a', lightseagreen: '20b2aa', lightskyblue: '87cefa',
  lightslategray: '778899', lightsteelblue: 'b0c4de', lightyellow: 'ffffe0', lime: '00ff00',
  limegreen: '32cd32', linen: 'faf0e6', magenta: 'ff00ff', maroon: '800000', mediumaquamarine: '66cdaa',
  mediumblue: '0000cd', mediumorchid: 'ba55d3', mediumpurple: '9370db', mediumseagreen: '3cb371',
  mediumslateblue: '7b68ee', mediumspringgreen: '00fa9a', mediumturquoise: '48d1cc',
  mediumvioletred: 'c71585', midnightblue: '191970', mintcream: 'f5fffa', mistyrose: 'ffe4e1',
  moccasin: 'ffe4b5', navajowhite: 'ffdead', navy: '000080', oldlace: 'fdf5e6', olive: '808000',
  olivedrab: '6b8e23', orange: 'ffa500', orangered: 'ff4500', orchid: 'da70d6', palegoldenrod: 'eee8aa',
  palegreen: '98fb98', paleturquoise: 'afeeee', palevioletred: 'db7093', papayawhip: 'ffefd5',
  peachpuff: 'ffdab9', peru: 'cd853f', pink: 'ffc0cb', plum: 'dda0dd', powderblue: 'b0e0e6',
  purple: '800080', rebeccapurple: '663399', red: 'ff0000', rosybrown: 'bc8f8f', royalblue: '4169e1',
  saddlebrown: '8b4513', salmon: 'fa8072', sandybrown: 'f4a460', seagreen: '2e8b57', seashell: 'fff5ee',
  sienna: 'a0522d', silver: 'c0c0c0', skyblue: '87ceeb', slateblue: '6a5acd', slategray: '708090',
  snow: 'fffafa', springgreen: '00ff7f', steelblue: '4682b4', tan: 'd2b48c', teal: '008080',
  thistle: 'd8bfd8', tomato: 'ff6347', turquoise: '40e0d0', violet: 'ee82ee', wheat: 'f5deb3',
  white: 'ffffff', whitesmoke: 'f5f5f5', yellow: 'ffff00', yellowgreen: '9acd32',
};

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `${h(r)}${h(g)}${h(b)}`;
}

function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): RGB {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  };
}

function luminance({ r, g, b }: RGB): number {
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function parseColor(input: string): { hex: string; name?: string } | null {
  const s = input.trim().toLowerCase();

  const hexMatch = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (hexMatch && (s.startsWith('#') || hexMatch[1].length === 6)) {
    let h = hexMatch[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return { hex: h };
  }

  const rgbMatch = s.match(/^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/);
  if (rgbMatch) {
    return { hex: rgbToHex({ r: +rgbMatch[1], g: +rgbMatch[2], b: +rgbMatch[3] }) };
  }

  const hslMatch = s.match(/^hsla?\(\s*(\d{1,3})(?:deg)?\s*[, ]\s*(\d{1,3})%?\s*[, ]\s*(\d{1,3})%?/);
  if (hslMatch) {
    const rgb = hslToRgb(+hslMatch[1] / 360, +hslMatch[2] / 100, +hslMatch[3] / 100);
    return { hex: rgbToHex(rgb) };
  }

  const word = s.replace(/\s+/g, '');
  if (NAMED[word]) return { hex: NAMED[word], name: word };
  return null;
}

function buildHero(hex: string, name?: string): ColorHero {
  const rgb = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(rgb);
  const lum = luminance(rgb);
  const scale = [0.92, 0.8, 0.66, 0.52, l, 0.4, 0.3, 0.2, 0.12]
    .map((stop, i) => (i === 4 ? hex : rgbToHex(hslToRgb(h, s, stop))))
    .map((x) => `#${x}`);
  return {
    type: 'color',
    hex: `#${hex}`,
    rgb: `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`,
    hsl: `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
    name,
    textOn: lum > 0.35 ? '#141414' : '#ffffff',
    scale,
  };
}

export function searchColor(raw: string): ActionResult[] {
  let s = raw.trim();
  let boosted = false;
  const prefixed = s.match(/^colou?r\s+(.+)$/i);
  if (prefixed) {
    s = prefixed[1];
    boosted = true;
  }

  const parsed = parseColor(s);
  if (!parsed) return [];

  // bare color names compete with other intents; explicit syntax wins outright
  const explicit = boosted || /^#|^rgb|^hsl/i.test(s.trim());
  const hero = buildHero(parsed.hex, parsed.name);
  return [
    {
      id: 'color:parse',
      kind: 'color',
      icon: 'palette',
      title: hero.hex,
      subtitle: parsed.name ? `${parsed.name} · ${hero.rgb}` : hero.rgb,
      copyText: hero.hex,
      score: explicit ? 1 : 0.82,
      hero,
    },
  ];
}

/** Color tools: WCAG contrast, mixing, lighten/darken. */
export function searchColorTools(raw: string): ActionResult[] {
  const s = raw.toLowerCase().trim();

  const contrast = s.match(/^contrast\s+(.+?)\s+(?:on|vs\.?|against|over)\s+(.+)$/);
  if (contrast) {
    const fg = parseColor(contrast[1]);
    const bg = parseColor(contrast[2]);
    if (fg && bg) {
      const l1 = luminance(hexToRgb(fg.hex));
      const l2 = luminance(hexToRgb(bg.hex));
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const r = ratio.toFixed(2);
      return [
        {
          id: 'color:contrast',
          kind: 'color',
          icon: 'palette',
          title: `${r} : 1`,
          subtitle: `#${fg.hex} on #${bg.hex} · ${ratio >= 4.5 ? 'passes AA' : ratio >= 3 ? 'AA large only' : 'fails AA'}`,
          copyText: `${r}:1`,
          score: 1,
          hero: {
            type: 'text',
            label: `contrast · #${fg.hex} on #${bg.hex}`,
            output: `${r} : 1`,
            meta: [
              { label: 'AA TEXT', value: ratio >= 4.5 ? 'pass' : 'fail' },
              { label: 'AA LARGE', value: ratio >= 3 ? 'pass' : 'fail' },
              { label: 'AAA TEXT', value: ratio >= 7 ? 'pass' : 'fail' },
            ],
          },
        },
      ];
    }
  }

  const mix = s.match(/^mix\s+(.+?)\s+(?:and|with|\+)\s+(.+?)(?:\s+(\d{1,2})%)?$/);
  if (mix) {
    const a = parseColor(mix[1]);
    const b = parseColor(mix[2]);
    if (a && b) {
      const t = mix[3] ? +mix[3] / 100 : 0.5;
      const ra = hexToRgb(a.hex);
      const rb = hexToRgb(b.hex);
      const hex = rgbToHex({ r: ra.r + (rb.r - ra.r) * t, g: ra.g + (rb.g - ra.g) * t, b: ra.b + (rb.b - ra.b) * t });
      const hero = buildHero(hex);
      return [
        {
          id: 'color:mix',
          kind: 'color',
          icon: 'palette',
          title: hero.hex,
          subtitle: `#${a.hex} + #${b.hex} at ${Math.round(t * 100)}%`,
          copyText: hero.hex,
          score: 1,
          hero,
        },
      ];
    }
  }

  const adj = s.match(/^(lighten|darken)\s+(.+?)\s+(?:by\s+)?(\d{1,2})%$/);
  if (adj) {
    const c = parseColor(adj[2]);
    if (c) {
      const { h, s: sat, l } = rgbToHsl(hexToRgb(c.hex));
      const delta = (+adj[3] / 100) * (adj[1] === 'lighten' ? 1 : -1);
      const hex = rgbToHex(hslToRgb(h, sat, Math.max(0, Math.min(1, l + delta))));
      const hero = buildHero(hex);
      return [
        {
          id: 'color:adjust',
          kind: 'color',
          icon: 'palette',
          title: hero.hex,
          subtitle: `#${c.hex} ${adj[1]}ed ${adj[3]}%`,
          copyText: hero.hex,
          score: 1,
          hero,
        },
      ];
    }
  }

  return [];
}

export function randomColorResult(): ActionResult {
  const hex = rgbToHex({
    r: Math.random() * 256,
    g: Math.random() * 256,
    b: Math.random() * 256,
  });
  const hero = buildHero(hex);
  return {
    id: `color:random:${hex}`,
    kind: 'color',
    icon: 'palette',
    title: hero.hex,
    subtitle: `random color · ${hero.rgb}`,
    copyText: hero.hex,
    score: 0.95,
    hero,
  };
}
