/** Public-zone screens from the UX pack (Step 3, 61–66). Used for "Coming soon" toasts until each is designed. */
export const PUBLIC_SCREENS: Record<number, { name: string; when: string }> = {
  61: { name: 'Public landing page', when: 'P1' },
  62: { name: 'Information pages (Help, Contact, Accessibility, Privacy, Terms, Sitemap)', when: 'P2' },
  63: { name: 'Request access', when: 'P1' },
  64: { name: 'Forgot password and account recovery', when: 'P1' },
  65: { name: 'Public variety catalogue', when: 'P3, if ICRISAT approves it' },
  66: { name: 'Public API catalogue and developer docs', when: 'P3, if ICRISAT approves it' },
};
