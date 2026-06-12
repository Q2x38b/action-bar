import type { ActionResult } from './types';

/**
 * Search-engine routing: bangs (!g, !yt …), natural phrasing ("search dogs
 * with duck", "google cats"), and default-engine-aware web fallbacks.
 * Runs on the main thread because it depends on the user's settings.
 */

export interface Engine {
  id: string;
  name: string;
  /** bang + NLP aliases */
  aliases: string[];
  icon: string;
  url: (q: string) => string;
}

export const ENGINES: Engine[] = [
  { id: 'google', name: 'Google', aliases: ['g', 'google'], icon: 'globe', url: (q) => `https://www.google.com/search?q=${q}` },
  { id: 'duckduckgo', name: 'DuckDuckGo', aliases: ['d', 'ddg', 'duck', 'duckduckgo', 'duck duck go'], icon: 'globe', url: (q) => `https://duckduckgo.com/?q=${q}` },
  { id: 'bing', name: 'Bing', aliases: ['b', 'bing'], icon: 'globe', url: (q) => `https://www.bing.com/search?q=${q}` },
  { id: 'brave', name: 'Brave Search', aliases: ['br', 'brave'], icon: 'globe', url: (q) => `https://search.brave.com/search?q=${q}` },
  { id: 'youtube', name: 'YouTube', aliases: ['yt', 'youtube'], icon: 'globe', url: (q) => `https://www.youtube.com/results?search_query=${q}` },
  { id: 'wikipedia', name: 'Wikipedia', aliases: ['w', 'wiki', 'wikipedia'], icon: 'book', url: (q) => `https://en.wikipedia.org/wiki/Special:Search?search=${q}` },
  { id: 'github', name: 'GitHub', aliases: ['gh', 'github'], icon: 'globe', url: (q) => `https://github.com/search?q=${q}` },
  { id: 'stackoverflow', name: 'Stack Overflow', aliases: ['so', 'stackoverflow', 'stack overflow'], icon: 'globe', url: (q) => `https://stackoverflow.com/search?q=${q}` },
];

/** Engines that make sense as a default for plain web fallbacks. */
export const DEFAULTABLE = ENGINES.filter((e) => ['google', 'duckduckgo', 'bing', 'brave'].includes(e.id));

function findEngine(alias: string): Engine | undefined {
  const a = alias.toLowerCase().trim();
  return ENGINES.find((e) => e.aliases.includes(a) || e.id === a || e.name.toLowerCase() === a);
}

function engineResult(engine: Engine, query: string, score: number, isDefault = false): ActionResult {
  const url = engine.url(encodeURIComponent(query));
  return {
    id: `engine:${engine.id}`,
    kind: 'link',
    icon: engine.icon,
    title: `Search ${engine.name} for “${query}”`,
    subtitle: isDefault ? 'default engine · ↵ opens' : '↵ opens',
    copyText: url,
    url,
    openOnEnter: true,
    score,
  };
}

/**
 * Explicit engine intents — these outrank everything when matched:
 *   !g cats · !yt lofi · "search dogs with duck" · "google best pizza"
 */
export function searchEngineIntents(raw: string): ActionResult[] {
  const q = raw.trim();

  const bang = q.match(/^!(\S+)\s+(.+)$/);
  if (bang) {
    const engine = findEngine(bang[1]);
    if (engine) return [engineResult(engine, bang[2], 1.2)];
  }

  const withM =
    q.match(/^search\s+(?:for\s+)?(.+?)\s+(?:with|on|using|via)\s+([\w ]+?)\s*$/i) ||
    q.match(/^(.+?)\s+(?:with|on|using|via)\s+(duck duck go|duckduckgo|ddg|google|bing|brave|youtube|wikipedia|stack overflow)\s*$/i);
  if (withM) {
    const engine = findEngine(withM[2]);
    if (engine) return [engineResult(engine, withM[1], 1.2)];
  }

  const lead = q.match(/^(google|ddg|duckduckgo|duck|bing|brave|youtube|yt)\s+(.+)$/i);
  if (lead) {
    const engine = findEngine(lead[1]);
    if (engine) return [engineResult(engine, lead[2], 1.1)];
  }

  return [];
}

/** Always-on web fallbacks, default engine first. */
export function fallbackEngines(raw: string, defaultEngineId: string): ActionResult[] {
  const q = raw.trim();
  if (!q || q.startsWith('!')) return [];
  const def = ENGINES.find((e) => e.id === defaultEngineId) ?? ENGINES[0];
  const others = [ENGINES.find((e) => e.id === 'wikipedia')!, DEFAULTABLE.find((e) => e !== def) ?? ENGINES[1]];
  return [
    engineResult(def, q, 0.06, true),
    ...others.map((e, i) => engineResult(e, q, 0.05 - i * 0.01)),
  ];
}
