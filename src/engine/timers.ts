import type { ActionResult } from './types';

/** Parse timer / stopwatch intents. Enter starts them (handled by the store). */

function parseDuration(s: string): number | null {
  let ms = 0;
  let matched = false;
  const re = /(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    matched = true;
    const v = parseFloat(m[1]);
    if (m[2].startsWith('h')) ms += v * 3600000;
    else if (m[2].startsWith('m')) ms += v * 60000;
    else ms += v * 1000;
  }
  if (!matched) {
    // bare number = minutes
    const bare = s.trim().match(/^(\d+(?:\.\d+)?)$/);
    if (bare) ms = parseFloat(bare[1]) * 60000;
    else return null;
  }
  return ms > 0 && ms <= 24 * 3600000 ? ms : null;
}

export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function searchTimers(raw: string): ActionResult[] {
  const s = raw.toLowerCase().trim();

  if (/^(stopwatch|start\s+stopwatch|lap\s+timer)$/.test(s)) {
    return [
      {
        id: 'timer:stopwatch',
        kind: 'timer',
        icon: 'clock',
        title: 'Start stopwatch',
        subtitle: '↵ to start · laps supported',
        copyText: 'stopwatch',
        stopwatch: true,
        score: 1,
      },
    ];
  }

  const m =
    s.match(/^(?:set\s+a?\s*)?timer\s+(?:for\s+)?(.+)$/) ||
    s.match(/^(.+?)\s+timer$/) ||
    s.match(/^countdown\s+(?:for\s+)?(.+)$/);
  if (!m) return [];
  const ms = parseDuration(m[1]);
  if (!ms) return [];
  const label = formatDuration(ms);
  return [
    {
      id: `timer:${ms}`,
      kind: 'timer',
      icon: 'clock',
      title: `Start ${label} timer`,
      subtitle: '↵ to start · alerts when done',
      copyText: label,
      timerMs: ms,
      timerLabel: label,
      score: 1,
    },
  ];
}
