import type { ActionResult } from './types';
import { searchMath } from './math';
import { searchUnits } from './units';
import { searchColor } from './color';
import { searchDateTime } from './datetime';
import { searchText, searchNumberFacts, searchHash } from './text';
import { searchRandom } from './random';
import { searchCommands, fallbackLinks } from './commands';

/**
 * The synchronous local brain. Runs inside a Web Worker (via Comlink) so the
 * main thread never blocks, even though each provider is sub-millisecond.
 */
export async function searchLocal(raw: string): Promise<ActionResult[]> {
  const q = raw.trim();
  if (!q) return [];

  const results: ActionResult[] = [];
  const push = (items: ActionResult[]) => {
    for (const item of items) {
      if (!results.some((r) => r.id === item.id)) results.push(item);
    }
  };

  push(searchMath(q));
  push(searchUnits(q));
  push(searchColor(q));
  push(searchDateTime(q));
  push(searchText(q));
  push(searchRandom(q));
  push(searchNumberFacts(q));
  push(await searchHash(q));
  push(searchCommands(q));
  push(fallbackLinks(q));

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 12);
}
