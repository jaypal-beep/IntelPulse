import { SectionKey } from './sitemap';
import type { IconName } from '../../shared/components/icon.component';

/** Roles from UX pack Step 1 (Keycloak roles). */
export type Role = 'master' | 'reviewer' | 'contributor' | 'planner' | 'extension' | 'admin' | 'leadership';

export interface RoleDef {
  key: Role;
  label: string;
  person: string;
  initials: string;
  org: string;
  /** Where the role lands after sign-in (UX pack Step 3, "Home and menu by persona"). */
  home: string;
  homeLabel: string;
}

export const ROLES: RoleDef[] = [
  // Master Admin: super admin with every section and screen. Not a role in the UX pack (its Platform Admin is the
  // closest); used for full walkthroughs of the prototype. Confirm with ICRISAT before it becomes a real role.
  { key: 'master', label: 'Master Admin', person: 'Master Admin', initials: 'MA', org: 'Super admin · every section and screen', home: '/home', homeLabel: 'Planning dashboard, all menus (35)' },
  { key: 'planner', label: 'State Planner', person: 'Anita Verma', initials: 'AV', org: 'Joint Director, Agriculture · Odisha', home: '/home', homeLabel: 'Planning dashboard (35)' },
  { key: 'reviewer', label: 'Scientific Reviewer', person: 'Dr. Meera Rao', initials: 'MR', org: 'Pulses breeder · ICAR-IIPR', home: '/review/queue', homeLabel: 'Review queue (21)' },
  { key: 'contributor', label: 'Data Contributor', person: 'Rajesh Patil', initials: 'RP', org: 'Data manager · Odisha State Seeds Corporation', home: '/data', homeLabel: 'My submissions (19)' },
  { key: 'extension', label: 'Extension Officer', person: 'Suresh Kumar', initials: 'SK', org: 'SMS Agronomy · KVK Kalahandi', home: '/field/today', homeLabel: 'Today, mobile (2)' },
  { key: 'admin', label: 'Platform Admin', person: 'Vikram Shah', initials: 'VS', org: 'Nodal IT officer · ICRISAT', home: '/admin', homeLabel: 'System health (2)' },
  { key: 'leadership', label: 'Leadership Viewer', person: 'DA&FW leadership', initials: 'LV', org: 'Read-only national view', home: '/home', homeLabel: 'Planning dashboard, national (35)' },
];

export interface NavItem {
  label: string;
  icon: IconName;
  route: string;
  section?: SectionKey;
  roles: Role[];
  /** Shown next to the label when the role only reads this section. */
  readOnlyFor?: Role[];
}

const ALL: Role[] = ['master', 'reviewer', 'contributor', 'planner', 'extension', 'admin', 'leadership'];

/** Home + the 7 secure sections (UX pack Step 3). Menus per role follow the pack's table. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', icon: 'house', route: '/home', roles: ALL },
  { label: 'Knowledge', icon: 'book-open', route: '/knowledge', section: 'knowledge', roles: ['master', 'reviewer', 'contributor', 'planner', 'extension', 'admin'] },
  { label: 'Registry', icon: 'sprout', route: '/registry/varieties', section: 'registry', roles: ['master', 'reviewer', 'contributor', 'planner', 'extension', 'admin'] },
  { label: 'Data', icon: 'database', route: '/data', section: 'data', roles: ['master', 'contributor', 'admin'] },
  { label: 'Review', icon: 'badge-check', route: '/review', section: 'review', roles: ['master', 'reviewer', 'admin', 'leadership'] },
  { label: 'Advisory', icon: 'megaphone', route: '/advisory', section: 'advisory', roles: ['master', 'planner', 'extension', 'admin'], readOnlyFor: ['planner'] },
  { label: 'Insights', icon: 'chart-column', route: '/insights', section: 'insights', roles: ['master', 'reviewer', 'planner', 'extension', 'admin', 'leadership'] },
  { label: 'Admin', icon: 'settings', route: '/admin', section: 'admin', roles: ['master', 'admin'] },
  // Extension Officer's mobile home (screen 2, mobile variant), reachable from the desktop menu for Master Admin.
  { label: 'Mobile view', icon: 'smartphone', route: '/field/today', roles: ['master'] },
];
