import type { ActionResult } from '../engine/types';

/**
 * Network-backed providers. Every API here is public, CORS-enabled and
 * keyless: Open-Meteo, HN Algolia, Frankfurter, CoinGecko, dictionaryapi.dev,
 * Wikipedia REST, ipify. Each provider decides for itself whether the query
 * is its business, so the palette stays quiet unless an intent matches.
 */

const WMO: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: 'sun' },
  1: { label: 'Mainly clear', icon: 'sun' },
  2: { label: 'Partly cloudy', icon: 'cloudsun' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Fog', icon: 'cloud' },
  48: { label: 'Rime fog', icon: 'cloud' },
  51: { label: 'Light drizzle', icon: 'rain' },
  53: { label: 'Drizzle', icon: 'rain' },
  55: { label: 'Heavy drizzle', icon: 'rain' },
  61: { label: 'Light rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain' },
  66: { label: 'Freezing rain', icon: 'rain' },
  67: { label: 'Freezing rain', icon: 'rain' },
  71: { label: 'Light snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy snow', icon: 'snow' },
  77: { label: 'Snow grains', icon: 'snow' },
  80: { label: 'Light showers', icon: 'rain' },
  81: { label: 'Showers', icon: 'rain' },
  82: { label: 'Violent showers', icon: 'rain' },
  85: { label: 'Snow showers', icon: 'snow' },
  86: { label: 'Snow showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm + hail', icon: 'storm' },
  99: { label: 'Thunderstorm + hail', icon: 'storm' },
};

async function getJson(url: string, signal: AbortSignal): Promise<any> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function weatherProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  const s = raw.toLowerCase().trim();
  const m =
    s.match(/^(?:weather|forecast|temperature|temp)(?:\s+(?:in|for|at))?\s*(.*)$/) ||
    s.match(/^(?:is\s+it\s+raining|how\s+(?:hot|cold)\s+is\s+it)(?:\s+in)?\s*(.*)$/);
  if (!m) return [];
  const place = m[1]?.trim();

  let lat: number, lon: number, label: string;
  if (place) {
    const geo = await getJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en`,
      signal,
    );
    const hit = geo?.results?.[0];
    if (!hit) return [];
    lat = hit.latitude;
    lon = hit.longitude;
    label = [hit.name, hit.country_code].filter(Boolean).join(', ');
  } else {
    // no city given: approximate via IP geolocation-free fallback — just bail
    // to a generic prompt result instead of asking for permissions.
    return [
      {
        id: 'weather:hint',
        kind: 'weather',
        icon: 'cloudsun',
        title: 'Weather — add a city',
        subtitle: 'try “weather in lisbon”',
        copyText: 'weather in ',
        score: 0.5,
      },
    ];
  }

  const wx = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`,
    signal,
  );
  const cur = wx.current;
  const code = WMO[cur.weather_code] ?? { label: 'Unknown', icon: 'cloud' };
  const hi = Math.round(wx.daily.temperature_2m_max[0]);
  const lo = Math.round(wx.daily.temperature_2m_min[0]);
  const temp = Math.round(cur.temperature_2m);

  // next 12 hours normalized for the tick bar
  const nowIdx = wx.hourly.time.findIndex((t: string) => new Date(t).getTime() >= Date.now()) || 0;
  const next12: number[] = wx.hourly.temperature_2m.slice(nowIdx, nowIdx + 12);
  const min = Math.min(...next12);
  const max = Math.max(...next12);
  const hourly = next12.map((t) => (max === min ? 0.5 : (t - min) / (max - min)));

  const copy = `${temp}°C ${code.label} in ${label} (H ${hi}° / L ${lo}°)`;
  return [
    {
      id: `weather:${label}`,
      kind: 'weather',
      icon: code.icon,
      title: `${temp}°  ${code.label}`,
      subtitle: label,
      copyText: copy,
      score: 0.98,
      hero: {
        type: 'weather',
        temp: `${temp}°`,
        feels: `feels ${Math.round(cur.apparent_temperature)}°`,
        condition: code.label,
        iconKey: code.icon,
        place: label,
        hiLo: `H ${hi}°  L ${lo}°`,
        wind: `${Math.round(cur.wind_speed_10m)} km/h`,
        humidity: `${cur.relative_humidity_2m}%`,
        hourly,
        hourlyLabel: 'next 12 h',
      },
    },
  ];
}

async function newsProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  const s = raw.toLowerCase().trim();
  const m = s.match(/^(?:news|headlines|hn|hacker\s*news|top\s+stories)(?:\s+(?:about|on|for))?\s*(.*)$/);
  if (!m) return [];
  const topic = m[1]?.trim();
  const url = topic
    ? `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(topic)}&tags=story&hitsPerPage=6`
    : `https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=6`;
  const data = await getJson(url, signal);
  const hits: any[] = data?.hits ?? [];
  return hits
    .filter((h) => h.title)
    .map((h, i) => ({
      id: `news:${h.objectID}`,
      kind: 'news' as const,
      icon: 'news',
      title: h.title,
      subtitle: `${h.points ?? 0} points · ${h.num_comments ?? 0} comments · ${timeAgo(h.created_at)}`,
      copyText: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`,
      url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`,
      score: 0.9 - i * 0.01,
    }));
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const FIAT = new Set(['usd', 'eur', 'gbp', 'jpy', 'chf', 'cad', 'aud', 'nzd', 'cny', 'hkd', 'sgd', 'sek', 'nok', 'dkk', 'pln', 'czk', 'huf', 'ron', 'bgn', 'try', 'ils', 'inr', 'krw', 'mxn', 'brl', 'zar', 'php', 'thb', 'myr', 'idr', 'isk']);
const CRYPTO: Record<string, string> = {
  btc: 'bitcoin', bitcoin: 'bitcoin',
  eth: 'ethereum', ethereum: 'ethereum',
  sol: 'solana', solana: 'solana',
  doge: 'dogecoin', dogecoin: 'dogecoin',
  ada: 'cardano', cardano: 'cardano',
  xrp: 'ripple', ripple: 'ripple',
  ltc: 'litecoin', litecoin: 'litecoin',
  dot: 'polkadot', polkadot: 'polkadot',
};
const SYMBOL_TO_CODE: Record<string, string> = { $: 'usd', '€': 'eur', '£': 'gbp', '¥': 'jpy', '₹': 'inr' };

function fmtMoney(n: number): string {
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (n >= 1) return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return n.toPrecision(4);
}

async function currencyProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  let s = raw.toLowerCase().trim();
  s = s.replace(/^(convert|how\s+much\s+is)\s+/, '');
  for (const [sym, code] of Object.entries(SYMBOL_TO_CODE)) {
    s = s.replace(new RegExp(`\\${sym}\\s*(\\d)`), `$1`).replace(new RegExp(`\\${sym}`), ` ${code} `);
    if (raw.includes(sym)) s = s.replace(/^(\d[\d,.]*)\s/, `$1 ${code} `);
  }

  // "<amount> <code> to <code>" or "btc price" / "price of bitcoin"
  const convM = s.match(/^([\d,.]+)\s*([a-z]{3,10})\s+(?:to|in|as)\s+([a-z]{3,10})\s*$/);
  const priceM = s.match(/^(?:([a-z]{3,10})\s+price|price\s+of\s+([a-z]{3,10})|([a-z]{3,10})\s+to\s+usd)$/);

  if (convM) {
    const amount = parseFloat(convM[1].replace(/,/g, ''));
    const from = convM[2];
    const to = convM[3];
    const fromCrypto = CRYPTO[from];
    const toCrypto = CRYPTO[to];

    if (fromCrypto && FIAT.has(to)) {
      const data = await getJson(`https://api.coingecko.com/api/v3/simple/price?ids=${fromCrypto}&vs_currencies=${to}`, signal);
      const rate = data?.[fromCrypto]?.[to];
      if (!rate) return [];
      return [currencyResult(amount * rate, to, `${amount} ${from.toUpperCase()}`, `1 ${from.toUpperCase()} = ${fmtMoney(rate)} ${to.toUpperCase()}`)];
    }
    if (toCrypto && FIAT.has(from)) {
      const data = await getJson(`https://api.coingecko.com/api/v3/simple/price?ids=${toCrypto}&vs_currencies=${from}`, signal);
      const rate = data?.[toCrypto]?.[from];
      if (!rate) return [];
      return [currencyResult(amount / rate, to, `${amount} ${from.toUpperCase()}`, `1 ${to.toUpperCase()} = ${fmtMoney(rate)} ${from.toUpperCase()}`)];
    }
    if (FIAT.has(from) && FIAT.has(to)) {
      const data = await getJson(
        `https://api.frankfurter.app/latest?amount=${amount}&from=${from.toUpperCase()}&to=${to.toUpperCase()}`,
        signal,
      );
      const value = data?.rates?.[to.toUpperCase()];
      if (value === undefined) return [];
      return [currencyResult(value, to, `${amount} ${from.toUpperCase()}`, `1 ${from.toUpperCase()} = ${fmtMoney(value / amount)} ${to.toUpperCase()}`)];
    }
    return [];
  }

  if (priceM) {
    const coin = CRYPTO[priceM[1] ?? priceM[2] ?? priceM[3] ?? ''];
    if (!coin) return [];
    const data = await getJson(`https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=usd&include_24hr_change=true`, signal);
    const price = data?.[coin]?.usd;
    if (!price) return [];
    const change = data[coin].usd_24h_change as number | undefined;
    return [
      currencyResult(
        price,
        'usd',
        `1 ${coin}`,
        change !== undefined ? `${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}% · 24h` : 'live price',
      ),
    ];
  }
  return [];
}

function currencyResult(value: number, code: string, fromLabel: string, rate: string): ActionResult {
  const display = fmtMoney(value);
  return {
    id: `currency:${fromLabel}:${code}`,
    kind: 'currency',
    icon: 'dollar',
    title: `${display} ${code.toUpperCase()}`,
    subtitle: `${fromLabel} · ${rate}`,
    copyText: display,
    score: 0.99,
    hero: { type: 'currency', value: display, code: code.toUpperCase(), fromLabel, rate },
  };
}

async function defineProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  const m = raw.toLowerCase().trim().match(/^(?:define|definition\s+of|meaning\s+of|what\s+does)\s+([a-z'-]+)(?:\s+mean)?\??$/);
  if (!m) return [];
  const word = m[1];
  const data = await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, signal);
  const entry = Array.isArray(data) ? data[0] : null;
  if (!entry) return [];
  const meaning = entry.meanings?.[0];
  const def = meaning?.definitions?.[0];
  if (!def) return [];
  return [
    {
      id: `define:${word}`,
      kind: 'define',
      icon: 'book',
      title: def.definition,
      subtitle: `${entry.word} · ${meaning.partOfSpeech}`,
      copyText: `${entry.word} (${meaning.partOfSpeech}): ${def.definition}`,
      score: 0.97,
      hero: {
        type: 'define',
        word: entry.word,
        phonetic: entry.phonetic ?? entry.phonetics?.find((p: any) => p.text)?.text,
        partOfSpeech: meaning.partOfSpeech,
        definition: def.definition,
        example: def.example,
      },
    },
  ];
}

async function wikiProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  const m = raw.trim().match(/^(?:wiki|wikipedia|who\s+is|what\s+is\s+a|tell\s+me\s+about)\s+(.{2,})$/i);
  if (!m) return [];
  const topic = m[1].replace(/\?+$/, '').trim();
  const data = await getJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.replace(/\s+/g, '_'))}?redirect=true`,
    signal,
  );
  if (!data?.extract || data.type === 'disambiguation') return [];
  return [
    {
      id: `wiki:${data.title}`,
      kind: 'wiki',
      icon: 'book',
      title: data.description ? `${data.title} — ${data.description}` : data.title,
      subtitle: data.extract.length > 140 ? data.extract.slice(0, 140) + '…' : data.extract,
      copyText: data.extract,
      url: data.content_urls?.desktop?.page,
      score: 0.85,
      hero: {
        type: 'define',
        word: data.title,
        partOfSpeech: data.description ?? 'Wikipedia',
        definition: data.extract,
      },
    },
  ];
}

async function ipProvider(raw: string, signal: AbortSignal): Promise<ActionResult[]> {
  if (!/^(my\s+ip|ip\s+address|what(?:'s|s| is) my ip)\??$/i.test(raw.trim())) return [];
  const data = await getJson('https://api.ipify.org?format=json', signal);
  if (!data?.ip) return [];
  return [
    {
      id: 'ip:mine',
      kind: 'text',
      icon: 'globe',
      title: data.ip,
      subtitle: 'your public IP address',
      copyText: data.ip,
      score: 0.99,
      hero: { type: 'text', label: 'public IP address', output: data.ip },
    },
  ];
}

const PROVIDERS = [weatherProvider, newsProvider, currencyProvider, defineProvider, wikiProvider, ipProvider];

/**
 * Run every provider in parallel; stream batches back as they settle so the
 * fastest API paints first. Errors (offline, rate limits) fail silently.
 */
export function searchAsync(
  raw: string,
  signal: AbortSignal,
  onBatch: (results: ActionResult[]) => void,
): Promise<void> {
  const tasks = PROVIDERS.map(async (p) => {
    try {
      const results = await p(raw, signal);
      if (results.length && !signal.aborted) onBatch(results);
    } catch {
      // silence is golden — the palette simply shows nothing from this provider
    }
  });
  return Promise.all(tasks).then(() => undefined);
}
