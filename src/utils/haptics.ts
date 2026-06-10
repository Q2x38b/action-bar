/**
 * Web haptics via the Vibration API, only on touch-first devices.
 * (iOS Safari has no vibration API — this degrades silently there.)
 */

const isCoarse =
  typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

function vibrate(pattern: number | number[]) {
  if (!isCoarse) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // not supported — fine
  }
}

export const haptics = {
  /** moving through the list */
  tick: () => vibrate(5),
  /** tapping a chip / opening something */
  tap: () => vibrate(10),
  /** copy success */
  success: () => vibrate([10, 30, 14]),
};
