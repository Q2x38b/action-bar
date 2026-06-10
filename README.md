# ✦ Action Bar

A Raycast/Spotlight-style command palette that lives entirely in your browser.
Dark, Notion-flavored, keyboard-first — and **100% client-side: no backend, no
accounts, no API keys**.

## What it answers

Type into one bar; results appear as ranked suggestions with a big "smart view"
for the best hit. Press **↵** to copy, **⌘↵** to open.

| Domain | Examples |
| --- | --- |
| Math & NLP math | `2+2*8` · `sqrt 144` · `what is half of 70` · `5!` · `sin(45 deg)` · `2^10` |
| Percent helpers | `18% tip on 86.40` · `30% off 120` · `15% of 80` · `240 + 18%` · `20 is what % of 80` |
| Unit conversion | `5 km to miles` · `72f to c` · `16 gb in mib` · `3 cups in ml` · 11 categories |
| Colors | `#ff6b1a` · `rgb(255,107,26)` · `color tomato` — swatch, RGB/HSL, tonal scale |
| Time & dates | `time in tokyo` · `days until christmas` · `30 days from now` · `1718000000` (unix) |
| Weather | `weather in london` — Open-Meteo, current + 12 h tick bar |
| News | `news` · `news about ai` — Hacker News front page / search |
| Currency & crypto | `100 usd to eur` (Frankfurter) · `btc price` · `0.5 eth to usd` (CoinGecko) |
| Dictionary & wiki | `define serendipity` · `wiki alan turing` · `who is ada lovelace` |
| Text tools | `base64 …` · `slugify …` · `morse sos` · `rot13 …` · `sha256 …` · `count …` · case transforms |
| Number bases | `255 to binary` · `0xff to decimal` · bare numbers get hex/bin/oct/roman facts |
| Generators | `uuid` · `password 24` · `lorem 40` · `roll 2d20` · `flip a coin` · `pick pizza or sushi` |

Fuzzy + synonym matching surfaces commands from partial queries (`pw` →
password, `make slug …` → slugify), and web-search fallbacks are always pinned
to the bottom.

## Keyboard

- `⌘K` / any key — focus the bar
- `↑ ↓` / `Tab` / `Ctrl+N/P` — navigate
- `↵` — copy result · `⌘↵` — open in browser
- `Esc` — clear, then blur

On touch devices the layout adapts (bigger targets, no keycap hints) and
interactions give haptic feedback via the Vibration API where supported.

## Stack

- **React 18 + react-dom** — UI runtime
- **MobX** — observable store, granular re-renders
- **TypeScript** — end-to-end
- **Vite** — dev/build
- **Emotion + StyleX** — Emotion runtime styling over StyleX-compiled design
  tokens (atomic CSS custom properties)
- **Comlink** — the parsing/eval engine runs in a Web Worker, RPC'd off the
  main thread
- **Inter Variable** — single variable woff2, `font-display: swap`
- localStorage-backed history (local-first, clearable)

The only network calls are to keyless public APIs (Open-Meteo, HN Algolia,
Frankfurter, CoinGecko, dictionaryapi.dev, Wikipedia REST, ipify) — and only
when a query matches those intents. Everything else is computed locally.

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build
npm run preview  # serve the build
```
