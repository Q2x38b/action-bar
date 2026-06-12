import type { ActionResult } from './types';
import { searchMath } from './math';
import { searchMathPlus } from './mathplus';
import { searchUnits } from './units';
import { searchColor, searchColorTools } from './color';
import { searchDateTime } from './datetime';
import { searchText, searchNumberFacts, searchQr } from './text';
import { searchRandom } from './random';
import { searchHashes } from './hashes';
import { searchCheatsheets } from './cheatsheets';
import { searchTimers } from './timers';
import { searchCommands } from './commands';

/**
 * The synchronous local brain. Runs inside a Web Worker (via Comlink) so the
 * main thread never blocks. Search-engine fallbacks are appended on the main
 * thread (they depend on user settings).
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
  push(searchMathPlus(q));
  push(searchUnits(q));
  push(searchColor(q));
  push(searchColorTools(q));
  push(searchDateTime(q));
  push(searchText(q));
  push(searchQr(q));
  push(searchTimers(q));
  push(searchRandom(q));
  push(searchCheatsheets(q));
  push(searchNumberFacts(q));
  push(await searchHashes(q));
  push(searchCommands(q));

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 12);
}

/** Single-expression evaluation for the calculator page. */
export function evalCalcLine(line: string): string | null {
  const r = searchMath(line);
  return r.length ? r[0].copyText : null;
}
