import { makeAutoObservable } from 'mobx';
import { setHapticsEnabled } from '../utils/haptics';

const KEY = 'action-bar:settings';

export class SettingsStore {
  /** id of the default search engine used for fallbacks + plain Enter. */
  engine = 'google';
  hapticsEnabled = true;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    try {
      Object.assign(this, JSON.parse(localStorage.getItem(KEY) ?? '{}'));
    } catch {
      // defaults
    }
    setHapticsEnabled(this.hapticsEnabled);
  }

  setEngine(id: string) {
    this.engine = id;
    this.persist();
  }

  setHaptics(on: boolean) {
    this.hapticsEnabled = on;
    setHapticsEnabled(on);
    this.persist();
  }

  private persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ engine: this.engine, hapticsEnabled: this.hapticsEnabled }));
    } catch {
      // storage unavailable
    }
  }
}

export const settingsStore = new SettingsStore();
