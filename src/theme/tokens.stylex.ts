import * as stylex from '@stylexjs/stylex';

/**
 * Design tokens, compiled by StyleX into CSS custom properties.
 * Consumed by Emotion components as `var(...)` references.
 * Dark, Notion-flavored neutrals with a single warm orange accent.
 */
export const tokens = stylex.defineVars({
  // surfaces
  bg: '#141414',
  surface: '#1e1e1e',
  surfaceRaised: '#242424',
  surfaceSunken: '#191919',
  pillInverse: '#f4f2ef',
  pillInverseText: '#141414',

  // strokes
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',

  // text
  text: '#edecea',
  textSecondary: '#9b9a97',
  textTertiary: '#6e6d6a',

  // accent (the transit-widget orange)
  accent: '#ff6b1a',
  accentSoft: 'rgba(255, 107, 26, 0.14)',
  accentText: '#ff8a47',

  // semantics
  green: '#4dab73',
  red: '#eb5757',
  blue: '#529cca',

  // radii
  radiusBar: '18px',
  radiusCard: '14px',
  radiusTile: '9px',
  radiusPill: '999px',

  // motion (per animation-skill guidance: strong ease-out, short durations)
  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeInOut: 'cubic-bezier(0.77, 0, 0.175, 1)',

  // type
  font: "'Inter Variable', 'Inter', -apple-system, system-ui, sans-serif",
  mono: "'SF Mono', 'JetBrains Mono', ui-monospace, Menlo, monospace",

  // shadow
  shadowFloat: '0 24px 64px rgba(0, 0, 0, 0.55), 0 4px 16px rgba(0, 0, 0, 0.4)',
});
