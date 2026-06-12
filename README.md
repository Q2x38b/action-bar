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
| Practical math | `2x + 5 = 17` · `avg 4 8 15 16` · `mortgage 300k at 6% for 30 years` · `split 184.50 between 5 with 20% tip` · `compare 12 for 8.99 vs 24 for 15.49` · `99 + tax 8.875%` · `42 in words` · `1920x1080` · `5 km + 3 mi` · `coffee at 3pm` · `age 1995-04-12` |
| Hashes | `md5 / sha1 / sha256 / sha384 / sha512 / crc32 <text>` · `hash <text>` for the whole family |
| Color tools | `contrast #fff on #ff6b1a` · `mix red and blue` · `darken #ff6b1a 20%` |
| Timers | `timer 10 min` · `stopwatch` — live widgets with sound + notification |
| QR codes | `qr https://…` |
| Cheat sheets | `git undo last commit` · `docker remove all containers` · vim, tmux, bash, regex, markdown, npm |
| Lookups | `holidays in france` · `zip 90210` · `translate hello to french` · `dns example.com` · `synonyms happy` / `rhymes with orange` |
| Web search | bangs (`!g`, `!ddg`, `!yt`, `!w`, `!gh`, `!so`), `search dogs with duck`, configurable default engine — ↵ opens the engine when the web result is selected |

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

Raycast-style pages live inside the palette (back button / Esc to return):
**Settings** (default search engine, haptics, history), **Calculator** (tape
calculator with `ans`), and **Scan Image** (in-browser OCR via tesseract.js,
with one-tap "solve this" actions). There's also voice input via the Web
Speech API, and the whole app is an installable PWA whose offline answerers
keep working without a connection.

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
