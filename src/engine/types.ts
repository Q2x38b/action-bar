/** Everything the palette can render is an ActionResult. */

export type ResultKind =
  | 'math'
  | 'convert'
  | 'color'
  | 'time'
  | 'date'
  | 'text'
  | 'random'
  | 'number'
  | 'weather'
  | 'news'
  | 'define'
  | 'wiki'
  | 'currency'
  | 'command'
  | 'link'
  | 'history';

export interface MathHero {
  type: 'math';
  expression: string;
  result: string;
  annotation?: string;
}

export interface ConvertHero {
  type: 'convert';
  fromLabel: string;
  value: string;
  unit: string;
  alternates: { label: string; value: string }[];
}

export interface ColorHero {
  type: 'color';
  hex: string;
  rgb: string;
  hsl: string;
  name?: string;
  textOn: string;
  scale: string[];
}

export interface TimeHero {
  type: 'time';
  big: string;
  meridiem?: string;
  place: string;
  detail: string;
  offset?: string;
}

export interface DateHero {
  type: 'date';
  big: string;
  unit: string;
  detail: string;
  /** 0..1 progress through the span, for the tick bar */
  progress?: number;
}

export interface WeatherHero {
  type: 'weather';
  temp: string;
  feels: string;
  condition: string;
  iconKey: string;
  place: string;
  hiLo: string;
  wind: string;
  humidity: string;
  /** next hours, normalized 0..1, for the segmented tick bar */
  hourly: number[];
  hourlyLabel: string;
}

export interface CurrencyHero {
  type: 'currency';
  value: string;
  code: string;
  fromLabel: string;
  rate: string;
}

export interface DefineHero {
  type: 'define';
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  definition: string;
  example?: string;
}

export interface TextHero {
  type: 'text';
  label: string;
  output: string;
  meta?: { label: string; value: string }[];
}

export type HeroData =
  | MathHero
  | ConvertHero
  | ColorHero
  | TimeHero
  | DateHero
  | WeatherHero
  | CurrencyHero
  | DefineHero
  | TextHero;

export interface ActionResult {
  id: string;
  kind: ResultKind;
  icon: string;
  title: string;
  subtitle?: string;
  /** What lands on the clipboard when the user presses Enter. */
  copyText: string;
  /** Opened with ⌘↵ when present. */
  url?: string;
  hero?: HeroData;
  score: number;
}

export interface HistoryItem {
  query: string;
  copyText: string;
  title: string;
  icon: string;
  at: number;
}
