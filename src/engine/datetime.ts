import type { ActionResult } from './types';

/** Time & date intelligence: world clock, countdowns, date math, unix timestamps. */

const CITY_ZONES: Record<string, { zone: string; label: string }> = {
  'new york': { zone: 'America/New_York', label: 'New York' },
  nyc: { zone: 'America/New_York', label: 'New York' },
  'los angeles': { zone: 'America/Los_Angeles', label: 'Los Angeles' },
  la: { zone: 'America/Los_Angeles', label: 'Los Angeles' },
  'san francisco': { zone: 'America/Los_Angeles', label: 'San Francisco' },
  sf: { zone: 'America/Los_Angeles', label: 'San Francisco' },
  seattle: { zone: 'America/Los_Angeles', label: 'Seattle' },
  chicago: { zone: 'America/Chicago', label: 'Chicago' },
  austin: { zone: 'America/Chicago', label: 'Austin' },
  denver: { zone: 'America/Denver', label: 'Denver' },
  miami: { zone: 'America/New_York', label: 'Miami' },
  boston: { zone: 'America/New_York', label: 'Boston' },
  toronto: { zone: 'America/Toronto', label: 'Toronto' },
  vancouver: { zone: 'America/Vancouver', label: 'Vancouver' },
  'mexico city': { zone: 'America/Mexico_City', label: 'Mexico City' },
  'sao paulo': { zone: 'America/Sao_Paulo', label: 'São Paulo' },
  'buenos aires': { zone: 'America/Argentina/Buenos_Aires', label: 'Buenos Aires' },
  london: { zone: 'Europe/London', label: 'London' },
  uk: { zone: 'Europe/London', label: 'London' },
  dublin: { zone: 'Europe/Dublin', label: 'Dublin' },
  paris: { zone: 'Europe/Paris', label: 'Paris' },
  berlin: { zone: 'Europe/Berlin', label: 'Berlin' },
  munich: { zone: 'Europe/Berlin', label: 'Munich' },
  amsterdam: { zone: 'Europe/Amsterdam', label: 'Amsterdam' },
  brussels: { zone: 'Europe/Brussels', label: 'Brussels' },
  madrid: { zone: 'Europe/Madrid', label: 'Madrid' },
  barcelona: { zone: 'Europe/Madrid', label: 'Barcelona' },
  lisbon: { zone: 'Europe/Lisbon', label: 'Lisbon' },
  rome: { zone: 'Europe/Rome', label: 'Rome' },
  milan: { zone: 'Europe/Rome', label: 'Milan' },
  zurich: { zone: 'Europe/Zurich', label: 'Zurich' },
  geneva: { zone: 'Europe/Zurich', label: 'Geneva' },
  vienna: { zone: 'Europe/Vienna', label: 'Vienna' },
  prague: { zone: 'Europe/Prague', label: 'Prague' },
  warsaw: { zone: 'Europe/Warsaw', label: 'Warsaw' },
  stockholm: { zone: 'Europe/Stockholm', label: 'Stockholm' },
  oslo: { zone: 'Europe/Oslo', label: 'Oslo' },
  copenhagen: { zone: 'Europe/Copenhagen', label: 'Copenhagen' },
  helsinki: { zone: 'Europe/Helsinki', label: 'Helsinki' },
  athens: { zone: 'Europe/Athens', label: 'Athens' },
  istanbul: { zone: 'Europe/Istanbul', label: 'Istanbul' },
  moscow: { zone: 'Europe/Moscow', label: 'Moscow' },
  kyiv: { zone: 'Europe/Kyiv', label: 'Kyiv' },
  dubai: { zone: 'Asia/Dubai', label: 'Dubai' },
  'tel aviv': { zone: 'Asia/Jerusalem', label: 'Tel Aviv' },
  cairo: { zone: 'Africa/Cairo', label: 'Cairo' },
  lagos: { zone: 'Africa/Lagos', label: 'Lagos' },
  nairobi: { zone: 'Africa/Nairobi', label: 'Nairobi' },
  johannesburg: { zone: 'Africa/Johannesburg', label: 'Johannesburg' },
  mumbai: { zone: 'Asia/Kolkata', label: 'Mumbai' },
  delhi: { zone: 'Asia/Kolkata', label: 'Delhi' },
  bangalore: { zone: 'Asia/Kolkata', label: 'Bangalore' },
  india: { zone: 'Asia/Kolkata', label: 'India' },
  karachi: { zone: 'Asia/Karachi', label: 'Karachi' },
  dhaka: { zone: 'Asia/Dhaka', label: 'Dhaka' },
  bangkok: { zone: 'Asia/Bangkok', label: 'Bangkok' },
  jakarta: { zone: 'Asia/Jakarta', label: 'Jakarta' },
  singapore: { zone: 'Asia/Singapore', label: 'Singapore' },
  'kuala lumpur': { zone: 'Asia/Kuala_Lumpur', label: 'Kuala Lumpur' },
  manila: { zone: 'Asia/Manila', label: 'Manila' },
  'hong kong': { zone: 'Asia/Hong_Kong', label: 'Hong Kong' },
  shanghai: { zone: 'Asia/Shanghai', label: 'Shanghai' },
  beijing: { zone: 'Asia/Shanghai', label: 'Beijing' },
  china: { zone: 'Asia/Shanghai', label: 'China' },
  taipei: { zone: 'Asia/Taipei', label: 'Taipei' },
  seoul: { zone: 'Asia/Seoul', label: 'Seoul' },
  tokyo: { zone: 'Asia/Tokyo', label: 'Tokyo' },
  japan: { zone: 'Asia/Tokyo', label: 'Tokyo' },
  osaka: { zone: 'Asia/Tokyo', label: 'Osaka' },
  sydney: { zone: 'Australia/Sydney', label: 'Sydney' },
  melbourne: { zone: 'Australia/Melbourne', label: 'Melbourne' },
  brisbane: { zone: 'Australia/Brisbane', label: 'Brisbane' },
  perth: { zone: 'Australia/Perth', label: 'Perth' },
  auckland: { zone: 'Pacific/Auckland', label: 'Auckland' },
  honolulu: { zone: 'Pacific/Honolulu', label: 'Honolulu' },
  utc: { zone: 'UTC', label: 'UTC' },
  gmt: { zone: 'UTC', label: 'GMT' },
};

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function fmtTime(date: Date, zone?: string): { big: string; meridiem: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: zone,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { big: `${get('hour')}:${get('minute')}`, meridiem: get('dayPeriod').toUpperCase() };
}

function zoneOffsetMinutes(zone: string, date: Date): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });
  const parts = dtf.formatToParts(date);
  const get = (t: string) => parseInt(parts.find((p) => p.type === t)!.value, 10);
  const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return Math.round((asUTC - date.getTime()) / 60000);
}

function timeInCity(key: string): ActionResult | null {
  const entry = CITY_ZONES[key];
  if (!entry) return null;
  const now = new Date();
  const { big, meridiem } = fmtTime(now, entry.zone);
  const dateLine = new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: entry.zone,
  }).format(now);
  const diff = zoneOffsetMinutes(entry.zone, now) + now.getTimezoneOffset();
  const hours = diff / 60;
  const offset =
    Math.abs(diff) < 1
      ? 'same time as you'
      : `${Math.abs(hours) % 1 === 0 ? Math.abs(hours) : Math.abs(hours).toFixed(1)}h ${hours > 0 ? 'ahead' : 'behind'}`;
  return {
    id: `time:${entry.zone}`,
    kind: 'time',
    icon: 'clock',
    title: `${big} ${meridiem}`,
    subtitle: `${entry.label} · ${offset}`,
    copyText: `${big} ${meridiem} ${entry.label}`,
    score: 1,
    hero: { type: 'time', big, meridiem, place: entry.label, detail: dateLine, offset },
  };
}

export function currentTimeResult(): ActionResult {
  const now = new Date();
  const { big, meridiem } = fmtTime(now);
  const detail = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(now);
  return {
    id: 'time:local',
    kind: 'time',
    icon: 'clock',
    title: `${big} ${meridiem}`,
    subtitle: 'local time',
    copyText: `${big} ${meridiem}`,
    score: 1,
    hero: { type: 'time', big, meridiem, place: 'Local time', detail },
  };
}

export function todayResult(): ActionResult {
  const now = new Date();
  const long = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(now);
  const iso = now.toISOString().slice(0, 10);
  const start = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000) + 1;
  const week = Math.ceil(dayOfYear / 7);
  const yearLen = (now.getFullYear() % 4 === 0 && now.getFullYear() % 100 !== 0) || now.getFullYear() % 400 === 0 ? 366 : 365;
  return {
    id: 'date:today',
    kind: 'date',
    icon: 'calendar',
    title: long,
    subtitle: `${iso} · day ${dayOfYear} · week ${week}`,
    copyText: iso,
    score: 1,
    hero: {
      type: 'date',
      big: long.split(', ')[1] ?? long,
      unit: now.getFullYear().toString(),
      detail: `${long} · day ${dayOfYear} of ${yearLen} · week ${week}`,
      progress: dayOfYear / yearLen,
    },
  };
}

export function unixNowResult(): ActionResult {
  const ts = Math.floor(Date.now() / 1000);
  return {
    id: 'date:unix',
    kind: 'date',
    icon: 'hash',
    title: String(ts),
    subtitle: 'current unix timestamp · seconds',
    copyText: String(ts),
    score: 1,
  };
}

function parseTargetDate(s: string): { date: Date; label: string } | null {
  const now = new Date();
  const year = now.getFullYear();
  const holidays: Record<string, () => Date> = {
    christmas: () => new Date(year, 11, 25),
    'christmas eve': () => new Date(year, 11, 24),
    'new year': () => new Date(year + 1, 0, 1),
    'new years': () => new Date(year + 1, 0, 1),
    "new year's": () => new Date(year + 1, 0, 1),
    halloween: () => new Date(year, 9, 31),
    valentines: () => new Date(year, 1, 14),
    "valentine's day": () => new Date(year, 1, 14),
    'valentines day': () => new Date(year, 1, 14),
    'april fools': () => new Date(year, 3, 1),
    'independence day': () => new Date(year, 6, 4),
    'july 4th': () => new Date(year, 6, 4),
    thanksgiving: () => {
      // 4th Thursday of November
      const nov1 = new Date(year, 10, 1);
      const firstThu = 1 + ((4 - nov1.getDay() + 7) % 7);
      return new Date(year, 10, firstThu + 21);
    },
  };
  const key = s.trim().toLowerCase();
  if (holidays[key]) {
    let d = holidays[key]();
    if (d.getTime() < now.getTime() - 86400000) d = new Date(d.getFullYear() + 1, d.getMonth(), d.getDate());
    return { date: d, label: key };
  }
  // "june 19" / "june 19 2027" / "19 june"
  const m1 = key.match(/^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?$/);
  const m2 = key.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)(?:,?\s+(\d{4}))?$/);
  const m = m1 ?? m2;
  if (m) {
    const monthName = (m1 ? m[1] : m[2]).toLowerCase();
    const day = parseInt(m1 ? m[2] : m[1], 10);
    const mi = MONTHS.findIndex((x) => x.startsWith(monthName));
    if (mi >= 0 && day >= 1 && day <= 31) {
      let y = m[3] ? parseInt(m[3], 10) : year;
      let d = new Date(y, mi, day);
      if (!m[3] && d.getTime() < now.getTime() - 86400000) d = new Date(y + 1, mi, day);
      return { date: d, label: d.toDateString() };
    }
  }
  // ISO-ish
  const iso = key.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const d = new Date(+iso[1], +iso[2] - 1, +iso[3]);
    return { date: d, label: d.toDateString() };
  }
  return null;
}

export function searchDateTime(raw: string): ActionResult[] {
  const s = raw.toLowerCase().trim().replace(/\?+$/, '');
  const out: ActionResult[] = [];

  // time in <city> / <city> time
  const cityM = s.match(/^(?:what\s+)?(?:time|current\s+time|whats\s+the\s+time|what's\s+the\s+time)\s+(?:is\s+it\s+)?(?:in|at)\s+(.+)$/) ||
    s.match(/^(.+?)\s+time(?:\s+now)?$/);
  if (cityM) {
    const r = timeInCity(cityM[1].trim());
    if (r) return [r];
  }
  if (/^(time|what time is it|current time|clock|now)$/.test(s)) return [currentTimeResult()];
  if (/^(today|date|what day is it|todays date|today's date|what is the date)$/.test(s)) return [todayResult()];
  if (/^(unix|unix time|unix timestamp|epoch|timestamp)$/.test(s)) return [unixNowResult()];

  // unix timestamp → date
  const tsM = s.match(/^(\d{10}|\d{13})$/);
  if (tsM) {
    const ms = tsM[1].length === 13 ? +tsM[1] : +tsM[1] * 1000;
    const d = new Date(ms);
    if (d.getFullYear() > 1990 && d.getFullYear() < 2120) {
      const formatted = new Intl.DateTimeFormat('en-US', {
        weekday: 'short', year: 'numeric', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', second: '2-digit',
      }).format(d);
      out.push({
        id: 'date:fromunix',
        kind: 'date',
        icon: 'calendar',
        title: formatted,
        subtitle: `unix timestamp ${tsM[1]} · local time`,
        copyText: d.toISOString(),
        score: 0.9,
        hero: {
          type: 'date',
          big: new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(d),
          unit: String(d.getFullYear()),
          detail: `${formatted} · ISO ${d.toISOString()}`,
        },
      });
    }
  }

  // days until X
  const untilM = s.match(/^(?:how\s+many\s+)?(?:days?|time)\s+(?:until|till|to|left\s+until)\s+(.+)$/) || s.match(/^(?:countdown\s+(?:to\s+)?)(.+)$/);
  if (untilM) {
    const target = parseTargetDate(untilM[1]);
    if (target) {
      const now = new Date();
      const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const days = Math.round((target.date.getTime() - startToday.getTime()) / 86400000);
      const dateStr = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(target.date);
      const weeks = Math.floor(days / 7);
      return [
        {
          id: 'date:until',
          kind: 'date',
          icon: 'calendar',
          title: `${days} days`,
          subtitle: `until ${dateStr}`,
          copyText: `${days} days`,
          score: 1,
          hero: {
            type: 'date',
            big: String(days),
            unit: days === 1 ? 'day' : 'days',
            detail: `until ${dateStr}${weeks > 1 ? ` · about ${weeks} weeks` : ''}`,
            progress: Math.max(0, Math.min(1, 1 - days / 365)),
          },
        },
      ];
    }
  }

  // age: "age 1995-04-12", "age 12 april 1995", "how old is someone born 1995-04-12"
  const ageM = s.match(/^(?:age|how\s+old\s+is\s+someone\s+born(?:\s+on|\s+in)?)\s+(.+)$/);
  if (ageM) {
    const raw = ageM[1].trim();
    let born: Date | null = null;
    const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) born = new Date(+iso[1], +iso[2] - 1, +iso[3]);
    else {
      const withYear = raw.match(/^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/) || raw.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+),?\s+(\d{4})$/);
      if (withYear) {
        const monthName = /^[a-z]/.test(withYear[1]) ? withYear[1] : withYear[2];
        const day = parseInt(/^[a-z]/.test(withYear[1]) ? withYear[2] : withYear[1], 10);
        const mi = MONTHS.findIndex((x) => x.startsWith(monthName));
        if (mi >= 0) born = new Date(+withYear[3], mi, day);
      } else if (/^\d{4}$/.test(raw)) born = new Date(+raw, 0, 1);
    }
    if (born && born.getTime() < Date.now()) {
      const now = new Date();
      let years = now.getFullYear() - born.getFullYear();
      const hadBirthday = now.getMonth() > born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() >= born.getDate());
      if (!hadBirthday) years--;
      const next = new Date(now.getFullYear() + (hadBirthday ? 1 : 0), born.getMonth(), born.getDate());
      const daysToNext = Math.round((next.getTime() - now.getTime()) / 86400000);
      const totalDays = Math.floor((now.getTime() - born.getTime()) / 86400000);
      const bornStr = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(born);
      return [
        {
          id: 'date:age',
          kind: 'date',
          icon: 'calendar',
          title: `${years} years old`,
          subtitle: `born ${bornStr} · ${totalDays.toLocaleString()} days`,
          copyText: `${years}`,
          score: 1,
          hero: {
            type: 'date',
            big: String(years),
            unit: 'years old',
            detail: `born ${bornStr} · ${totalDays.toLocaleString()} days lived · next birthday in ${daysToNext} days`,
            progress: 1 - daysToNext / 365,
          },
        },
      ];
    }
  }

  // days between A and B
  const betweenM = s.match(/^days?\s+between\s+(.+?)\s+and\s+(.+)$/);
  if (betweenM) {
    const a = parseTargetDate(betweenM[1]);
    const b = parseTargetDate(betweenM[2]);
    if (a && b) {
      const days = Math.abs(Math.round((b.date.getTime() - a.date.getTime()) / 86400000));
      return [
        {
          id: 'date:between',
          kind: 'date',
          icon: 'calendar',
          title: `${days} days`,
          subtitle: `${a.date.toDateString()} ↔ ${b.date.toDateString()}`,
          copyText: `${days} days`,
          score: 1,
          hero: { type: 'date', big: String(days), unit: 'days', detail: `${a.date.toDateString()} ↔ ${b.date.toDateString()}` },
        },
      ];
    }
  }

  // N days from now / N days ago / today + N days
  const relM =
    s.match(/^(\d+)\s+(day|week|month)s?\s+(from\s+now|from\s+today|ago)$/) ||
    s.match(/^today\s*([+-])\s*(\d+)\s*(day|week|month)s?$/);
  if (relM) {
    let n: number, unit: string, back: boolean;
    if (relM.length === 4 && (relM[3] === 'ago' || relM[3]?.startsWith('from'))) {
      n = +relM[1];
      unit = relM[2];
      back = relM[3] === 'ago';
    } else {
      n = +relM[2];
      unit = relM[3];
      back = relM[1] === '-';
    }
    const d = new Date();
    if (unit === 'day') d.setDate(d.getDate() + (back ? -n : n));
    if (unit === 'week') d.setDate(d.getDate() + (back ? -n : n) * 7);
    if (unit === 'month') d.setMonth(d.getMonth() + (back ? -n : n));
    const formatted = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(d);
    return [
      {
        id: 'date:rel',
        kind: 'date',
        icon: 'calendar',
        title: formatted,
        subtitle: `${n} ${unit}${n === 1 ? '' : 's'} ${back ? 'ago' : 'from now'}`,
        copyText: d.toISOString().slice(0, 10),
        score: 1,
        hero: {
          type: 'date',
          big: new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(d),
          unit: String(d.getFullYear()),
          detail: `${formatted} · ${d.toISOString().slice(0, 10)}`,
        },
      },
    ];
  }

  return out;
}
