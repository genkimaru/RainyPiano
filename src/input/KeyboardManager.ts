import { KEY_TO_NOTE, type KeyNote } from './keyMappings';

export type KeyCallback = (key: string, note: KeyNote, timestamp: number) => void;

export class KeyboardManager {
  private pressedKeys = new Set<string>();
  private onKeyDown: KeyCallback | null = null;
  private onKeyUp: KeyCallback | null = null;
  private handleDown: (e: KeyboardEvent) => void;
  private handleUp: (e: KeyboardEvent) => void;

  constructor() {
    this.handleDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (this.pressedKeys.has(k)) return;

      const note = KEY_TO_NOTE[k];
      if (!note) return;

      e.preventDefault();
      this.pressedKeys.add(k);
      this.onKeyDown?.(k, note, performance.now());
    };

    this.handleUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!this.pressedKeys.has(k)) return;

      const note = KEY_TO_NOTE[k];
      if (!note) return;

      e.preventDefault();
      this.pressedKeys.delete(k);
      this.onKeyUp?.(k, note, performance.now());
    };
  }

  start(onDown: KeyCallback, onUp: KeyCallback): void {
    this.onKeyDown = onDown;
    this.onKeyUp = onUp;
    window.addEventListener('keydown', this.handleDown);
    window.addEventListener('keyup', this.handleUp);
  }

  stop(): void {
    window.removeEventListener('keydown', this.handleDown);
    window.removeEventListener('keyup', this.handleUp);
    this.pressedKeys.clear();
    this.onKeyDown = null;
    this.onKeyUp = null;
  }

  isPressed(key: string): boolean {
    return this.pressedKeys.has(key.toLowerCase());
  }

  getPressedKeys(): Set<string> {
    return new Set(this.pressedKeys);
  }
}
