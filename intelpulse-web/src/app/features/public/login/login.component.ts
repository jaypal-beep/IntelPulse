import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon.component';
import { ToastService } from '../../../core/toast/toast.service';
import { SessionStore } from '../../../core/session/session.store';
import { PUBLIC_SCREENS } from '../public-screens';

const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L look-alikes

interface CaptchaGlyph { ch: string; x: number; y: number; rot: number }

/**
 * Screen 1 · Login (UX pack). Photo on the left, form on the right.
 * Prototype: any email and password sign in as the current role; the captcha is checked for real.
 * In the build, Keycloak checks the credentials and sets the role.
 */
@Component({
  selector: 'ip-login',
  imports: [RouterLink, Icon],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly session = inject(SessionStore);

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly captchaIn = signal('');
  protected readonly showPw = signal(false);
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly captchaWrong = signal(false);

  protected readonly code = signal('');
  protected readonly glyphs = signal<CaptchaGlyph[]>([]);
  protected readonly noise = signal<string[]>([]);

  constructor() { this.newCaptcha(); }

  protected emailError(): string {
    const v = this.email().trim();
    if (!v) return 'Enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email, for example name@icar.gov.in.';
    return '';
  }
  protected passwordError(): string { return this.password() ? '' : 'Enter your password.'; }
  protected captchaError(): string {
    if (this.captchaWrong()) return 'The characters did not match. Try the new code.';
    if (!this.captchaIn().trim()) return 'Enter the characters shown in the image.';
    return '';
  }

  protected newCaptcha(): void {
    const code = Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
    this.code.set(code);
    this.glyphs.set([...code].map((ch, i) => ({ ch, x: 15 + i * 25, y: 31 + Math.round(Math.random() * 6 - 3), rot: Math.round(Math.random() * 30 - 15) })));
    this.noise.set(Array.from({ length: 3 }, () => {
      const y1 = 8 + Math.random() * 28, y2 = 8 + Math.random() * 28;
      return `M0 ${y1.toFixed(1)} C 40 ${(Math.random() * 44).toFixed(1)}, 90 ${(Math.random() * 44).toFixed(1)}, 130 ${y2.toFixed(1)}`;
    }));
  }

  /** Reads the code aloud, one character at a time, for users who cannot see the image (GIGW). */
  protected speakCaptcha(): void {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance([...this.code()].join(', '));
    u.rate = .7; u.lang = 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  protected submit(ev: Event): void {
    ev.preventDefault();
    this.submitted.set(true);
    this.captchaWrong.set(false);
    if (this.emailError() || this.passwordError() || !this.captchaIn().trim()) { this.focusFirstError(); return; }
    if (this.captchaIn().trim().toUpperCase() !== this.code()) {
      this.captchaWrong.set(true);
      this.captchaIn.set('');
      const capEl = document.getElementById('lg-cap') as HTMLInputElement | null;
      if (capEl) capEl.value = '';
      this.newCaptcha();
      this.focusFirstError();
      return;
    }
    this.busy.set(true);
    setTimeout(() => {
      this.busy.set(false);
      this.toasts.success('Signed in', `Welcome back, ${this.session.roleDef().person}.`);
      void this.router.navigateByUrl(this.session.roleDef().home);
    }, 900);
  }

  protected forgot(): void {
    const s = PUBLIC_SCREENS[64];
    this.toasts.soon(s?.name, s?.when);
  }

  private focusFirstError(): void {
    setTimeout(() => document.querySelector<HTMLInputElement>('.lg-form .is-invalid input')?.focus());
  }
}
