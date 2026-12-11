import type { IconName } from '../../shared/components/icon.component';
/**
 * Screen inventory from UX pack Step 3 (master IA). Numbers are the pack's screen numbers.
 * `route` is set only for screens built in this prototype.
 */
export type Priority = 'P1' | 'P2' | 'P3';
export type SectionKey = 'knowledge' | 'registry' | 'data' | 'review' | 'advisory' | 'insights' | 'admin';

export interface ScreenDef {
  no: number;
  name: string;
  priority: Priority;
  route?: string;
  /** e.g. "if ICRISAT approves" or "release 2 (recommended)" */
  note?: string;
  /**
   * Screen this one is opened from (a detail page, a step in a flow, a view behind a button).
   * It is not listed in the side menu; while it is open, the menu highlights that parent instead.
   */
  from?: number;
  /** Shown in the menu under another name (Planning dashboard is the Home of Planner and Leadership). */
  atHome?: true;
}

/** L2 in the side menu: a group of screens inside a section. Groups are an IntelPulse proposal; the UX pack has none. */
export interface ScreenGroup {
  label: string;
  screens: ScreenDef[];
}

interface SectionSource {
  key: SectionKey;
  label: string;
  icon: IconName;
  modules: string;
  summary: string;
  groups: ScreenGroup[];
}

/**
 * L1 in the side menu. `groups` / `screens` are the full UX-pack inventory (section page, planned-screen pager);
 * `menu` is what the side menu lists: entry screens only, empty groups dropped.
 */
export interface SectionDef extends SectionSource {
  screens: ScreenDef[];
  menu: ScreenGroup[];
}

const SOURCE: SectionSource[] = [
  {
    key: 'knowledge', label: 'Knowledge', icon: 'book-open', modules: 'M1, M2',
    summary: 'Search publications, trial reports and PoPs, with every finding linked to its source page.',
    groups: [
      { label: 'Library', screens: [
        { no: 5, name: 'Knowledge library', priority: 'P1' },
        { no: 6, name: 'Document detail', priority: 'P1', from: 5 },
      ] },
      { label: 'Contribute', screens: [
        { no: 7, name: 'Add publication or dataset', priority: 'P1' },
        { no: 8, name: 'Trial and experimental records', priority: 'P3', note: 'Genomic markers: release 2 (recommended)' },
      ] },
    ],
  },
  {
    key: 'registry', label: 'Registry', icon: 'sprout', modules: 'M1',
    summary: 'The variety record (SeedID) is the hub every other section links back to.',
    groups: [
      { label: 'Varieties', screens: [
        { no: 9, name: 'Varieties list', priority: 'P1', route: '/registry/varieties' },
        { no: 10, name: 'Variety profile', priority: 'P1', route: '/registry/varieties/IP-PP-0142', from: 9 },
        { no: 11, name: 'Variety lifecycle timeline', priority: 'P2', from: 10 },
        { no: 14, name: 'Compare varieties', priority: 'P2', from: 9 },
        { no: 12, name: 'Register variety', priority: 'P1' },
      ] },
      { label: 'PoP and reference', screens: [
        { no: 13, name: 'PoP library', priority: 'P1' },
        { no: 15, name: 'Pest and disease registry', priority: 'P2' },
        { no: 16, name: 'Agro-climatic zones', priority: 'P2' },
      ] },
    ],
  },
  {
    key: 'data', label: 'Data', icon: 'database', modules: 'M2',
    summary: 'Bulk upload, validation with suggested fixes, and submission tracking.',
    groups: [
      { label: 'Upload and validate', screens: [
        { no: 20, name: 'Templates and data dictionary', priority: 'P2' },
        { no: 17, name: 'Bulk upload and column mapping', priority: 'P1' },
        { no: 18, name: 'Validation report and fix mode', priority: 'P1', from: 17 },
      ] },
      { label: 'Submissions', screens: [
        { no: 19, name: 'My submissions', priority: 'P1' },
      ] },
    ],
  },
  {
    key: 'review', label: 'Review', icon: 'badge-check', modules: 'M5, M9',
    summary: 'Human review of every knowledge item and AI output before it is published.',
    groups: [
      { label: 'Review work', screens: [
        { no: 21, name: 'Review queue', priority: 'P1', route: '/review/queue' },
        { no: 22, name: 'Review detail', priority: 'P1', route: '/review/items/RV-2026-0418', from: 21 },
        { no: 23, name: 'Version history and diff', priority: 'P2', from: 22 },
      ] },
      { label: 'Performance', screens: [
        { no: 24, name: 'Breeder claim vs field performance', priority: 'P2' },
        { no: 25, name: 'Performance decisions: drop, retain, promote', priority: 'P2' },
      ] },
      { label: 'Governance', screens: [
        { no: 26, name: 'Seed integrity alerts', priority: 'P3', note: 'Release 2 (recommended)' },
        { no: 27, name: 'Annual knowledge review', priority: 'P3' },
      ] },
    ],
  },
  {
    key: 'advisory', label: 'Advisory', icon: 'megaphone', modules: 'M6, M9',
    summary: 'Find the right variety for a block, build stage-wise advice and publish it to VISTAAR.',
    groups: [
      { label: 'Recommendations', screens: [
        { no: 28, name: 'Variety finder by location', priority: 'P2' },
        { no: 33, name: 'Sowing-window advisory', priority: 'P2' },
        { no: 34, name: 'Price forecast and staggered-sale advisory', priority: 'P3', note: 'Release 2 (recommended)' },
      ] },
      { label: 'Create and publish', screens: [
        { no: 29, name: 'Advisory and PoP builder', priority: 'P2' },
        { no: 30, name: 'Preview and publish', priority: 'P2', from: 29 },
        { no: 31, name: 'Published advisories', priority: 'P2' },
      ] },
      { label: 'Field feedback', screens: [
        { no: 32, name: 'Field feedback form (mobile, offline)', priority: 'P2' },
      ] },
    ],
  },
  {
    key: 'insights', label: 'Insights', icon: 'chart-column', modules: 'M3, M4, M7, M9',
    summary: 'Maps, forecasts and analytics for planning by state, district and block.',
    groups: [
      { label: 'Planning', screens: [
        { no: 35, name: 'Planning dashboard', priority: 'P2', route: '/home', atHome: true },
        { no: 40, name: 'Area expansion scenarios', priority: 'P2' },
        { no: 53, name: 'Reports and policy briefs', priority: 'P2' },
      ] },
      { label: 'Suitability and climate', screens: [
        { no: 36, name: 'Weather and situational awareness', priority: 'P2' },
        { no: 37, name: 'Suitability map and pre-season clusters', priority: 'P2' },
        { no: 38, name: 'Priority areas', priority: 'P2', note: 'Pillar 3 scope to confirm' },
        { no: 39, name: 'Soil health and micronutrient zones', priority: 'P3', note: 'Needs soil data' },
      ] },
      { label: 'Crop performance', screens: [
        { no: 41, name: 'Yield gap and benchmarking', priority: 'P2' },
        { no: 42, name: 'In-season crop and seed performance monitor', priority: 'P2' },
        { no: 43, name: 'Crop stress monitor (NDVI)', priority: 'P3', note: 'Needs satellite feed' },
        { no: 44, name: 'Production forecast', priority: 'P2' },
      ] },
      { label: 'Seed and market', screens: [
        { no: 45, name: 'Seed demand forecast vs Sathi stock', priority: 'P2' },
        { no: 46, name: 'Procurement, buffer stock and import risk', priority: 'P3' },
        { no: 47, name: 'Seed market and price analytics', priority: 'P3' },
      ] },
      { label: 'Risk and impact', screens: [
        { no: 48, name: 'Risk and vulnerability', priority: 'P3' },
        { no: 49, name: 'Pest pattern analysis', priority: 'P3' },
        { no: 50, name: 'Scheme performance monitoring', priority: 'P3' },
        { no: 51, name: 'Adoption and advisory impact', priority: 'P3' },
        { no: 52, name: 'Innovation tracking', priority: 'P3' },
      ] },
    ],
  },
  {
    key: 'admin', label: 'Admin', icon: 'settings', modules: 'M2, M3, M8, M9',
    summary: 'Users and roles, data pipelines, integrations and the audit log.',
    groups: [
      { label: 'People and access', screens: [
        { no: 54, name: 'Users and roles', priority: 'P1' },
        { no: 60, name: 'Audit log', priority: 'P2' },
      ] },
      { label: 'System health', screens: [
        { no: 55, name: 'Ingestion jobs monitor', priority: 'P2' },
        { no: 56, name: 'Integrations and API health', priority: 'P2' },
        { no: 59, name: 'Model monitoring', priority: 'P3' },
      ] },
      { label: 'Configuration', screens: [
        { no: 57, name: 'API keys and developer docs', priority: 'P3' },
        { no: 58, name: 'Master data', priority: 'P2' },
      ] },
    ],
  },
];

/** Listed in the side menu: not opened from another screen and not shown as Home. */
export const inMenu = (s: ScreenDef): boolean => s.from === undefined && !s.atHome;

export const SECTIONS: SectionDef[] = SOURCE.map((s) => ({
  ...s,
  screens: s.groups.flatMap((g) => g.screens),
  menu: s.groups.map((g) => ({ ...g, screens: g.screens.filter(inMenu) })).filter((g) => g.screens.length),
}));

/** Built screens open their own route; planned ones open the planned-screen page. */
export const screenRoute = (section: SectionKey, s: ScreenDef): string => s.route ?? `/${section}/screen/${s.no}`;

export const sectionByKey = (key: string): SectionDef | undefined => SECTIONS.find((s) => s.key === key);

/** Does `path` show screen `s`? Built detail routes match by their folder (/registry/varieties/<any SeedID>). */
const showsScreen = (section: SectionKey, s: ScreenDef, path: string): boolean => {
  const link = screenRoute(section, s);
  if (path === link) return true;
  if (s.from === undefined || !s.route) return false;
  const folder = s.route.slice(0, s.route.lastIndexOf('/'));
  return folder.length > 1 && path.startsWith(folder + '/');
};

/** The menu screen to highlight for `path`: the screen itself, or the menu screen it was opened from. */
export const menuScreenFor = (section: SectionKey, path: string): ScreenDef | undefined => {
  const def = sectionByKey(section);
  if (!def) return undefined;
  let s = def.screens.find((x) => showsScreen(section, x, path));
  for (let hops = 0; s && s.from !== undefined && hops < 5; hops++) s = def.screens.find((x) => x.no === s!.from);
  return s && inMenu(s) ? s : undefined;
};
