import { makeAutoObservable, runInAction } from 'mobx';
import { wrap, type Remote } from 'comlink';
import type { ActionResult, HistoryItem, PageId } from '../engine/types';
import type { SearchWorkerApi } from '../worker/search.worker';
import { searchAsync } from '../providers/async';
import { searchEngineIntents, fallbackEngines } from '../engine/engines';
import { settingsStore } from './SettingsStore';
import { timerStore } from './TimerStore';
import { haptics } from '../utils/haptics';

const HISTORY_KEY = 'action-bar:history';
const ASYNC_DEBOUNCE_MS = 320;

export class PaletteStore {
  query = '';
  results: ActionResult[] = [];
  selectedIndex = 0;
  /** Raycast-style in-palette page; 'search' is the main view. */
  page: PageId = 'search';
  /** id of the row that was just copied, for the success flash */
  copiedId: string | null = null;
  toast: string | null = null;
  asyncPending = false;
  history: HistoryItem[] = [];

  private worker: Remote<SearchWorkerApi>;
  /** sync engine-intent + fallback results for the current query */
  private engineExtras: ActionResult[] = [];
  private generation = 0;
  private abortController: AbortController | null = null;
  private asyncTimer: ReturnType<typeof setTimeout> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.worker = wrap<SearchWorkerApi>(
      new Worker(new URL('../worker/search.worker.ts', import.meta.url), { type: 'module' }),
    );
    try {
      this.history = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    } catch {
      this.history = [];
    }
  }

  get selected(): ActionResult | undefined {
    return this.results[this.selectedIndex];
  }

  get hasResults(): boolean {
    return this.results.length > 0;
  }

  /** The detected intent chips shown above the input, Raycast-style. */
  get intents(): { icon: string; label: string }[] {
    const kinds = new Map<string, { icon: string; label: string }>();
    const labels: Record<string, string> = {
      math: 'Math',
      convert: 'Convert',
      color: 'Color',
      time: 'Time',
      date: 'Date',
      text: 'Text',
      random: 'Random',
      number: 'Number',
      weather: 'Weather',
      news: 'News',
      define: 'Dictionary',
      wiki: 'Wikipedia',
      currency: 'Currency',
      command: 'Command',
      timer: 'Timer',
      qr: 'QR',
      cheat: 'Cheatsheet',
    };
    for (const r of this.results) {
      const label = labels[r.kind];
      if (label && !kinds.has(r.kind) && r.score > 0.4) kinds.set(r.kind, { icon: r.icon, label });
      if (kinds.size >= 3) break;
    }
    return [...kinds.values()];
  }

  setQuery(q: string) {
    this.query = q;
    this.selectedIndex = 0;
    this.copiedId = null;
    this.generation++;
    const gen = this.generation;

    // cancel in-flight network work from the previous keystroke
    this.abortController?.abort();
    this.abortController = null;
    if (this.asyncTimer) clearTimeout(this.asyncTimer);
    this.asyncPending = false;

    if (!q.trim()) {
      this.results = [];
      this.engineExtras = [];
      return;
    }

    // engine intents + web fallbacks are synchronous and settings-aware
    this.engineExtras = [...searchEngineIntents(q), ...fallbackEngines(q, settingsStore.engine)];
    this.results = this.engineExtras;

    // local results: instant, off-thread
    void this.worker.search(q).then((results) => {
      runInAction(() => {
        if (gen !== this.generation) return;
        this.results = [...results, ...this.engineExtras.filter((e) => !results.some((r) => r.id === e.id))]
          .sort((a, b) => b.score - a.score)
          .slice(0, 14);
        this.selectedIndex = 0;
      });
    });

    // async results: debounced, streamed in as each provider settles
    this.asyncTimer = setTimeout(() => {
      if (gen !== this.generation) return;
      const controller = new AbortController();
      this.abortController = controller;
      runInAction(() => (this.asyncPending = true));
      void searchAsync(q, controller.signal, (batch) => {
        runInAction(() => {
          if (gen !== this.generation) return;
          this.mergeResults(batch);
        });
      }).finally(() => {
        runInAction(() => {
          if (gen === this.generation) this.asyncPending = false;
        });
      });
    }, ASYNC_DEBOUNCE_MS);
  }

  private mergeResults(batch: ActionResult[]) {
    const merged = [...this.results.filter((r) => !batch.some((b) => b.id === r.id)), ...batch];
    merged.sort((a, b) => b.score - a.score);
    const selectedId = this.selected?.id;
    this.results = merged.slice(0, 14);
    // keep the user's selection stable while results stream in
    if (selectedId && this.selectedIndex > 0) {
      const idx = this.results.findIndex((r) => r.id === selectedId);
      this.selectedIndex = idx >= 0 ? idx : 0;
    }
  }

  moveSelection(delta: number) {
    if (!this.results.length) return;
    const n = this.results.length;
    this.selectedIndex = (this.selectedIndex + delta + n) % n;
    haptics.tick();
  }

  selectIndex(i: number) {
    if (i >= 0 && i < this.results.length) this.selectedIndex = i;
  }

  openPage(page: PageId) {
    this.page = page;
    haptics.tap();
  }

  back() {
    this.page = 'search';
  }

  /** Enter: open page / start timer / redirect search / copy — in that order. */
  async copySelected(): Promise<void> {
    const r = this.selected;
    if (!r) return;
    if (r.page) {
      this.clear();
      this.openPage(r.page);
      return;
    }
    if (r.timerMs) {
      timerStore.startTimer(r.timerMs, r.timerLabel ?? 'timer');
      this.showToast('Timer started');
      haptics.tap();
      this.clear();
      return;
    }
    if (r.stopwatch) {
      timerStore.startStopwatch();
      this.showToast('Stopwatch running');
      haptics.tap();
      this.clear();
      return;
    }
    if (r.openOnEnter && r.url) {
      haptics.tap();
      window.open(r.url, '_blank', 'noopener');
      return;
    }
    try {
      await navigator.clipboard.writeText(r.copyText);
    } catch {
      // clipboard can fail in insecure contexts; fall back to a hidden textarea
      const ta = document.createElement('textarea');
      ta.value = r.copyText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    haptics.success();
    runInAction(() => {
      this.copiedId = r.id;
      this.showToast('Copied to clipboard');
      this.pushHistory(r);
    });
    setTimeout(() => {
      runInAction(() => {
        if (this.copiedId === r.id) this.copiedId = null;
      });
    }, 1200);
  }

  openSelected() {
    const r = this.selected;
    if (r?.url) {
      haptics.tap();
      window.open(r.url, '_blank', 'noopener');
    }
  }

  private pushHistory(r: ActionResult) {
    const item: HistoryItem = {
      query: this.query,
      copyText: r.copyText,
      title: r.title,
      icon: r.icon,
      at: Date.now(),
    };
    this.history = [item, ...this.history.filter((h) => h.copyText !== item.copyText)].slice(0, 8);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history));
    } catch {
      // storage full or unavailable — history is a nicety, not a requirement
    }
  }

  clearHistory() {
    this.history = [];
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch { /* ignore */ }
  }

  private showToast(message: string) {
    this.toast = message;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      runInAction(() => (this.toast = null));
    }, 1400);
  }

  clear() {
    this.setQuery('');
  }
}

export const paletteStore = new PaletteStore();
