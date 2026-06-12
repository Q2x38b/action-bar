import { makeAutoObservable } from 'mobx';
import { haptics } from '../utils/haptics';

export interface CountdownTimer {
  id: number;
  label: string;
  totalMs: number;
  endsAt: number;
  done: boolean;
}

export interface Stopwatch {
  startedAt: number;
  laps: number[];
}

/** Live timers + stopwatch shown as widgets under the bar. */
export class TimerStore {
  timers: CountdownTimer[] = [];
  stopwatch: Stopwatch | null = null;
  now = Date.now();

  private nextId = 1;
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get active(): boolean {
    return this.timers.length > 0 || this.stopwatch !== null;
  }

  startTimer(ms: number, label: string) {
    this.timers.push({ id: this.nextId++, label, totalMs: ms, endsAt: Date.now() + ms, done: false });
    this.ensureTicking();
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void Notification.requestPermission();
    }
  }

  startStopwatch() {
    if (!this.stopwatch) this.stopwatch = { startedAt: Date.now(), laps: [] };
    this.ensureTicking();
  }

  lap() {
    if (this.stopwatch) this.stopwatch.laps.push(Date.now() - this.stopwatch.startedAt);
  }

  stopStopwatch() {
    this.stopwatch = null;
    this.maybeStopTicking();
  }

  dismiss(id: number) {
    this.timers = this.timers.filter((t) => t.id !== id);
    this.maybeStopTicking();
  }

  private ensureTicking() {
    if (this.interval) return;
    this.interval = setInterval(this.tick, 200);
  }

  private maybeStopTicking() {
    if (!this.active && this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  private tick() {
    this.now = Date.now();
    for (const t of this.timers) {
      if (!t.done && t.endsAt <= this.now) {
        t.done = true;
        this.announce(t);
      }
    }
  }

  private announce(t: CountdownTimer) {
    haptics.success();
    this.beep();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('Timer done', { body: `${t.label} timer finished` });
    }
    document.title = '⏰ Timer done — Action Bar';
    setTimeout(() => (document.title = 'Action Bar'), 8000);
  }

  private beep() {
    try {
      const ctx = new AudioContext();
      const t0 = ctx.currentTime;
      [0, 0.18, 0.36].forEach((dt) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.0001, t0 + dt);
        gain.gain.exponentialRampToValueAtTime(0.2, t0 + dt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.14);
        osc.start(t0 + dt);
        osc.stop(t0 + dt + 0.16);
      });
      setTimeout(() => void ctx.close(), 1500);
    } catch {
      // no audio available
    }
  }
}

export const timerStore = new TimerStore();
