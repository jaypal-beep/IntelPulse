import { Injectable, signal } from '@angular/core';

/** Display options a visitor can switch on from the Accessibility drawer. Each one adds `a11y-<name>` to <html>. */
export type A11yFlag = 'links' | 'lineh' | 'spacing' | 'dyslexia' | 'noimg' | 'cursor' | 'dark' | 'invert';

const KEY = 'ip-a11y';
const FLAGS: A11yFlag[] = ['links', 'lineh', 'spacing', 'dyslexia', 'noimg', 'cursor', 'dark', 'invert'];

/**
 * Public-zone accessibility settings (GIGW): text size, display options and read-aloud.
 * Settings are kept in localStorage so they survive a reload.
 */
@Injectable({ providedIn: 'root' })
export class A11yService {
  /** 0 smaller, 1 normal, 2 bigger. Scales the whole page (everything is in rem). */
  readonly textSize = signal<0 | 1 | 2>(1);
  readonly flags = signal<Partial<Record<A11yFlag, boolean>>>({});
  readonly speaking = signal(false);
  readonly canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as { size?: 0 | 1 | 2; flags?: Partial<Record<A11yFlag, boolean>> };
      if (saved.size !== undefined) this.setTextSize(saved.size, false);
      if (saved.flags) { this.flags.set(saved.flags); this.apply(); }
    } catch { /* ignore bad saved data */ }
  }

  setTextSize(s: 0 | 1 | 2, save = true): void {
    this.textSize.set(s);
    document.documentElement.style.fontSize = ['87.5%', '', '112.5%'][s];
    if (save) this.save();
  }

  /** Bigger and smaller act as toggles around normal. */
  toggleSize(s: 0 | 2): void { this.setTextSize(this.textSize() === s ? 1 : s); }

  on(f: A11yFlag): boolean { return !!this.flags()[f]; }

  toggle(f: A11yFlag): void {
    const next = { ...this.flags(), [f]: !this.flags()[f] };
    // Dark mode and inverted colours both filter the page; only one at a time
    if (f === 'dark' && next.dark) next.invert = false;
    if (f === 'invert' && next.invert) next.dark = false;
    this.flags.set(next);
    this.apply();
    this.save();
  }

  /** Reads the selected text, or the main content when nothing is selected. A second press stops it. */
  toggleSpeech(): void {
    if (!this.canSpeak) return;
    const synth = window.speechSynthesis;
    if (this.speaking()) { synth.cancel(); this.speaking.set(false); return; }
    const picked = window.getSelection()?.toString().trim();
    const text = (picked || document.querySelector('main')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 4000);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.onend = u.onerror = () => this.speaking.set(false);
    synth.cancel();
    synth.speak(u);
    this.speaking.set(true);
  }

  reset(): void {
    if (this.speaking()) { window.speechSynthesis.cancel(); this.speaking.set(false); }
    this.flags.set({});
    this.apply();
    this.setTextSize(1, false);
    localStorage.removeItem(KEY);
  }

  get changed(): boolean { return this.textSize() !== 1 || FLAGS.some((f) => this.on(f)) || this.speaking(); }

  private apply(): void {
    const cl = document.documentElement.classList;
    for (const f of FLAGS) cl.toggle('a11y-' + f, this.on(f));
  }

  private save(): void {
    try { localStorage.setItem(KEY, JSON.stringify({ size: this.textSize(), flags: this.flags() })); } catch { /* storage full or blocked */ }
  }
}
