import type { ActionResult } from './types';
import { fuzzyScore } from './fuzzy';
import { uuidResult, passwordResult } from './random';
import { randomColorResult } from './color';
import { currentTimeResult, todayResult, unixNowResult } from './datetime';
import { lorem } from './text';

/**
 * The Raycast-style command list: typed partially ("uu", "pass", "lor"),
 * these surface via fuzzy/synonym matching and run instantly.
 */

interface Command {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  keywords: string[];
  run: () => ActionResult;
}

function pageCommand(id: string, page: 'settings' | 'calc' | 'scan', title: string, subtitle: string, icon: string, keywords: string[]): Command {
  return {
    id: `cmd:${id}`,
    title,
    subtitle,
    icon,
    keywords,
    run: () => ({
      id: `cmd:${id}`,
      kind: 'command',
      icon,
      title,
      subtitle: `${subtitle} · ↵ to open`,
      copyText: title,
      page,
      score: 1,
    }),
  };
}

const COMMANDS: Command[] = [
  pageCommand('settings', 'settings', 'Settings', 'default search engine & preferences', 'gear', ['settings', 'preferences', 'options', 'config', 'configure', 'default search engine', 'engine']),
  pageCommand('calc', 'calc', 'Calculator', 'tape calculator with running history', 'calculator', ['calculator', 'calc', 'tape', 'scratchpad', 'compute']),
  pageCommand('scan', 'scan', 'Scan Image (OCR)', 'extract & solve text from an image', 'camera', ['ocr', 'scan', 'image', 'photo', 'picture', 'extract text', 'read image', 'solve image']),
  {
    id: 'cmd:stopwatch',
    title: 'Stopwatch',
    subtitle: 'start a stopwatch with laps',
    icon: 'clock',
    keywords: ['stopwatch', 'lap', 'elapsed', 'chrono'],
    run: () => ({
      id: 'cmd:stopwatch',
      kind: 'timer',
      icon: 'clock',
      title: 'Start stopwatch',
      subtitle: '↵ to start · laps supported',
      copyText: 'stopwatch',
      stopwatch: true,
      score: 1,
    }),
  },
  {
    id: 'cmd:uuid',
    title: 'Generate UUID',
    subtitle: 'random v4 identifier',
    icon: 'key',
    keywords: ['uuid', 'guid', 'identifier', 'id', 'generate uuid'],
    run: uuidResult,
  },
  {
    id: 'cmd:password',
    title: 'Generate Password',
    subtitle: 'strong 20-character password',
    icon: 'key',
    keywords: ['password', 'pw', 'pass', 'secret', 'generate password', 'strong password'],
    run: () => passwordResult(20),
  },
  {
    id: 'cmd:color',
    title: 'Random Color',
    subtitle: 'roll a random hex color',
    icon: 'palette',
    keywords: ['random color', 'color', 'colour', 'hex', 'swatch'],
    run: randomColorResult,
  },
  {
    id: 'cmd:time',
    title: 'Current Time',
    subtitle: 'local clock',
    icon: 'clock',
    keywords: ['time', 'clock', 'now', 'current time'],
    run: currentTimeResult,
  },
  {
    id: 'cmd:today',
    title: "Today's Date",
    subtitle: 'date, day of year, week number',
    icon: 'calendar',
    keywords: ['today', 'date', 'calendar', 'day'],
    run: todayResult,
  },
  {
    id: 'cmd:unix',
    title: 'Unix Timestamp',
    subtitle: 'seconds since epoch',
    icon: 'hash',
    keywords: ['unix', 'epoch', 'timestamp', 'seconds'],
    run: unixNowResult,
  },
  {
    id: 'cmd:lorem',
    title: 'Lorem Ipsum',
    subtitle: '30 words of placeholder text',
    icon: 'type',
    keywords: ['lorem', 'ipsum', 'placeholder', 'filler', 'dummy text'],
    run: () => {
      const text = lorem(30);
      return {
        id: 'cmd:lorem:out',
        kind: 'text',
        icon: 'type',
        title: text.slice(0, 80) + '…',
        subtitle: 'lorem ipsum · 30 words',
        copyText: text,
        score: 1,
        hero: { type: 'text', label: 'lorem ipsum · 30 words', output: text },
      };
    },
  },
];

export function searchCommands(raw: string): ActionResult[] {
  const q = raw.trim();
  if (!q || q.length < 2) return [];
  const out: ActionResult[] = [];
  for (const c of COMMANDS) {
    const score = fuzzyScore(q, c.title, c.keywords);
    if (score >= 0.45) {
      const result = c.run();
      out.push({ ...result, id: c.id, score: score * 0.9 });
    }
  }
  return out;
}
