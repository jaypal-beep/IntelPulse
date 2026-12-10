import { Injectable, computed, effect, signal } from '@angular/core';
import { NAV_ITEMS, ROLES, Role } from '../nav/nav.config';

const KEY = 'ip.role';

/**
 * Signed-in user and active role. Prototype stand-in for Keycloak.
 * A user with two roles switches from the profile menu (UX pack, Workshop A7).
 * The chosen role is kept for the browser tab session so reloads don't reset it.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  readonly role = signal<Role>(this.restore());
  readonly roleDef = computed(() => ROLES.find((r) => r.key === this.role())!);
  readonly nav = computed(() => NAV_ITEMS.filter((n) => n.roles.includes(this.role())));

  constructor() {
    effect(() => sessionStorage.setItem(KEY, this.role()));
  }

  can(section: string): boolean {
    return this.nav().some((n) => n.section === section);
  }

  private restore(): Role {
    const saved = sessionStorage.getItem(KEY);
    return ROLES.some((r) => r.key === saved) ? (saved as Role) : 'master';
  }
}
