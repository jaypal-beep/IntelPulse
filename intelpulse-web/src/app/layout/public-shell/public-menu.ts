/**
 * Public site navigation, from the home page content brief (Content.docx, section 1 "Proposed website navigation").
 * Each main menu opens a submenu. A link either opens a page (`route`), scrolls to a landing section (`anchor`),
 * or, while its page is not built yet, shows a "coming soon" toast.
 */
export interface PublicMenuLink { label: string; icon: string; route?: string; anchor?: string; }
export interface PublicMenuGroup {
  id: string;
  label: string;
  links: PublicMenuLink[];
  /** Routes that mark this menu as the current one. */
  match?: string[];
}

export const PUBLIC_MENU: PublicMenuGroup[] = [
  { id: 'home', label: 'Home', match: ['/'], links: [
    { label: 'Announcements', icon: 'megaphone', anchor: 'announcements' },
    { label: 'Highlights', icon: 'sparkles', anchor: 'about' },
  ] },
  { id: 'about', label: 'About Us', links: [
    { label: 'About the Platform', icon: 'info', anchor: 'about-us' },
    { label: 'Vision', icon: 'eye', anchor: 'vision' },
    { label: 'Mission', icon: 'target', anchor: 'mission' },
    { label: 'Objectives', icon: 'list-checks', anchor: 'objectives' },
  ] },
  { id: 'registry', label: 'Registry Library', match: ['/varieties'], links: [
    { label: 'Crop Repository', icon: 'sprout' },
    { label: 'Variety Repository', icon: 'bean', route: '/varieties' },
    { label: 'Agroclimatic Zone Repository', icon: 'map' },
    { label: 'Pest and Disease Repository', icon: 'bug' },
    { label: 'Package of Practices Repository', icon: 'clipboard-check' },
  ] },
  { id: 'knowledge', label: 'Knowledge Hub', links: [
    { label: 'Variety specific recommendation', icon: 'badge-check' },
    { label: 'Seed Planning', icon: 'calendar' },
    { label: 'Climate and Agro-ecological Intelligence', icon: 'cloud-sun' },
    { label: 'Scientific Publications', icon: 'book-open' },
    { label: 'Research and Field Trials', icon: 'flask-conical' },
    { label: 'Validated Knowledge Products', icon: 'shield-check' },
    { label: 'Dynamic Package of Practices', icon: 'refresh-cw' },
  ] },
  { id: 'analytics', label: 'Analytics', links: [
    { label: 'Varietal Suitability', icon: 'land-plot' },
    { label: 'Crop and Geographic Analytics', icon: 'map-pin' },
    { label: 'Risk and Vulnerability Assessment', icon: 'shield-alert' },
    { label: 'Knowledge & Statistical Analytics', icon: 'chart-pie' },
  ] },
  { id: 'policy', label: 'Policy and Planning', links: [
    { label: 'Area Expansion Planning', icon: 'layers' },
    { label: 'Production Projections', icon: 'trending-up' },
    { label: 'Yield Gap Analysis', icon: 'chart-column' },
    { label: 'Strategic Dashboard', icon: 'layout-dashboard' },
  ] },
  { id: 'contact', label: 'Contact Us', links: [
    { label: 'Contact Information', icon: 'mail', anchor: 'contact' },
    { label: 'Feedback', icon: 'message-square', anchor: 'contact' },
    { label: 'Support', icon: 'life-buoy' },
  ] },
];
