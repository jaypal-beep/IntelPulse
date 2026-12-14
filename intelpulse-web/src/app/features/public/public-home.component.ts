import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Icon } from '../../shared/components/icon.component';
import { CountUp, Reveal, reducedMotion } from '../../shared/motion';
import { ToastService } from '../../core/toast/toast.service';
import { VarietyApi } from '../../core/api/variety.api';
import { PublicVariety, VarietySummary } from '../../core/models/variety.model';
import { HeroSlide, HeroSlider } from './hero-slider.component';
import { PUBLIC_SCREENS } from './public-screens';

type SeedState = 'available' | 'limited' | 'unlisted';

/** Public landing page (UX pack screen 61). Layout follows the two reference pages; content, colours and type are IntelPulse. */
@Component({
  selector: 'ip-public-home',
  imports: [Icon, HeroSlider, Reveal, CountUp, RouterLink],
  templateUrl: './public-home.component.html',
  styleUrl: './public-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHome {
  private readonly toasts = inject(ToastService);

  // Content follows the AMNEX proposal (IntelPulse ICRISAT Proposal-v2): vision p.8, pillars p.8–10, benefits p.10,
  // DPI principles and contributors p.12, components p.14–17, governance p.26. Page numbers are noted where used.
  protected readonly slides: HeroSlide[] = [
    { img: 'img/landing/hero-fields.webp', alt: 'Green farm fields from above at sunrise', eyebrow: 'Digital Public Infrastructure for pulses',
      title: 'The national registry\nand knowledge bank for pulses',
      text: 'IntelPulse registers every pigeon pea and black gram variety, keeps its package of practices, and links it to Bharat-VISTAAR, KrishiDSS, Sathi and AgriStack.' },
    { img: 'img/landing/hero-network.webp', alt: 'Pigeon pea and black gram pods in a field, with a connected map of India', eyebrow: 'Right seed for right land',
      title: 'Variety-specific\nadvice for every geography',
      text: 'Suitability, climate risk and field performance come together, so recommendations fit the land, the season and a changing climate.' },
  ];

  /** Knowledge contributors (proposal 4.5). */
  protected readonly contributors = [
    { name: 'ICAR', full: 'Indian Council of Agricultural Research', icon: 'flask-conical' },
    { name: 'SAUs', full: 'State Agricultural Universities', icon: 'book-open' },
    { name: 'ICRISAT', full: 'International Crops Research Institute for the Semi-Arid Tropics', icon: 'sprout' },
    { name: 'KVKs', full: 'Krishi Vigyan Kendras', icon: 'users' },
    { name: 'Publications', full: 'National and international journals', icon: 'file-text' },
  ];
  /** The marquee track holds four copies (two per half) so it loops without a gap even on very wide screens. */
  /** Three short facts under the statement. */
  protected readonly highlights = [
    { icon: 'badge-check', title: 'One SeedID per variety', text: 'Traits, agro-climatic zones, practices and every version since release, kept in one record.' },
    { icon: 'shield-check', title: 'Validated by scientists', text: 'AI drafts from credible sources; a scientist checks each value against its source before it goes live.' },
    { icon: 'link', title: 'Open by design', text: 'Open APIs feed Bharat-VISTAAR, KrishiDSS, AgriStack and Sathi from the same validated facts.' },
  ];

  /** Statement, split into words so each can darken as the paragraph scrolls through (scroll-driven). Vision, p.8. */
  private readonly statement = 'IntelPulse is a digital public infrastructure for pulses: one trusted registry of seed varieties and a living knowledge bank of practices, connecting research, field evidence and policy so the right seed reaches the right land. Every record is drafted by AI from credible sources, checked by scientists before it goes live, and shared openly with the advisory and registry systems that reach farmers, starting with pigeon pea and black gram.';
  protected readonly words = this.statement.split(' ').map((w, k, all) => ({ w, p: Math.round(18 + (k / all.length) * 34) }));

  /** The five strategic pillars of the blueprint (4.1). Pillar 3 is "optional" in the technical presentation. */
  protected readonly pillars = [
    { no: '01', icon: 'sprout', img: 'img/pillars/p1-registry.jpg', title: 'Pulses registry', tag: 'Digital knowledge backbone',
      text: 'Every pigeon pea and black gram variety, mapped to its land.', points: ['Seed varietal registry', 'Geographic recommendation'] },
    { no: '02', icon: 'map-pin', img: 'img/pillars/p2-area.jpg', title: 'Area intensification', tag: 'Expansion strategy',
      text: 'Find suitable clusters early and use forecasts to guide expansion.', points: ['Horizontal expansion', 'Intercropping and relay', 'Using fallow periods'] },
    { no: '03', icon: 'land-plot', img: 'img/pillars/p3-fallow.jpg', title: 'Priority focus areas', tag: 'Seed ecosystem reform', confirm: true,
      text: 'Focus on rice fallows, rainfed zones and tribal and hill regions.', points: ['Rice fallows', 'Rainfed zones', 'Tribal and hill regions'] },
    { no: '04', icon: 'megaphone', img: 'img/pillars/p4-advisory.jpg', title: 'Institutional advisories', tag: 'Yield enhancement',
      text: 'In-season, variety-specific advice through VISTAAR and KrishiDSS.', points: ['In-season advisories', 'PoPs by geography'] },
    { no: '05', icon: 'leaf', img: 'img/pillars/p5-climate.jpg', title: 'Climate-smart pulses', tag: 'Continuous improvement',
      text: 'Field feedback and crop data sharpen every recommendation.', points: ['Feedback loop', 'Yield validation', 'Climate-resilient varieties'] },
  ];

  /** Downstream benefits (4.2), shown in the reference's "Benefits" accordion. */
  // Benefit titles are the proposal's own (4.2 Downstream Benefits, p.10); the one-line explanations are ours.
  protected readonly benefits = [
    { icon: 'sprout', title: 'For farmers', who: 'Smallholders in pulse clusters',
      text: 'Farmers do not need a new app to benefit from IntelPulse. Validated variety and practice advice reaches them through Bharat-VISTAAR, KrishiDSS and the extension officers they already trust. Every recommendation is matched to their soil, rainfall and agro-climatic zone, checked by scientists, and refreshed each season as new trial and field results come in, so the seed they sow fits their land.',
      items: [
        { t: 'Right seed for right land', i: 'map-pin', d: 'Varieties matched to their soil, rainfall and agro-climatic zone.' },
        { t: 'Climate-resilient variety selection', i: 'cloud-drizzle', d: 'Options that hold up to drought, heat and erratic rain.' },
        { t: 'Yield predictability', i: 'chart-column', d: 'Expected yields drawn from validated trial and field data.' },
      ] },
    { icon: 'landmark', title: 'For government', who: 'Central and state planners',
      text: 'Central and state agriculture departments get one verified, geo-tagged source for pulses instead of scattered reports. Planners can see which varieties suit each district, how released seed is actually performing in the field, and where seed claims do not match trial or crop cutting data. That evidence feeds seed supply plans, area expansion targets and region-specific advisories every season.',
      items: [
        { t: 'Climate-adaptive seed matching', i: 'globe', d: 'Recommend varieties by district as climate risk shifts.' },
        { t: 'Seed performance governance', i: 'clipboard-check', d: 'See how released varieties actually perform in the field.' },
        { t: 'Fraud detection', i: 'triangle-alert', d: 'Flag seed claims that do not match trial and crop cutting data.' },
      ] },
    { icon: 'users', title: 'For the ecosystem', who: 'Breeders, seed producers, FPOs, researchers',
      text: 'Breeders, seed producers, FPOs and researchers work from the same validated record, so trials, performance claims and regional demand finally line up. New varieties can be followed from breeding line to adoption, policy teams get evidence for seed and procurement decisions, and production can be planned around what each region actually needs. Open APIs let partners build on the data without copying it.',
      items: [
        { t: 'Innovation tracking', i: 'flask-conical', d: 'Follow each variety from breeding line to adoption.' },
        { t: 'Policy planning', i: 'landmark', d: 'Evidence for seed, procurement and expansion decisions.' },
        { t: 'Supply-demand alignment', i: 'package', d: 'Match seed production to what each region needs.' },
      ] },
  ];
  protected readonly benefitOpen = signal(0);
  /** Arrow keys move between audience tabs (WAI-ARIA tabs pattern, automatic activation). */
  protected benefitKey(e: KeyboardEvent, list: HTMLElement): void {
    const n = this.benefits.length, k = this.benefitOpen();
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (k + 1) % n
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (k - 1 + n) % n
      : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    this.benefitOpen.set(next);
    list.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  /** What the platform does, following the proposal modules (section 6) without module numbers. */
  protected readonly capabilities = [
    { icon: 'sprout', title: 'Seed registry and suitability', text: 'One SeedID per variety, with its traits, agro-climatic zones and suitability.' },
    { icon: 'book-open', title: 'Knowledge bank and PoPs', text: 'Research, trials and packages of practices, version-controlled and searchable.' },
    { icon: 'badge-check', title: 'Expert validation', text: 'Review dashboards, approval workflows and recommendation tagging.' },
    { icon: 'megaphone', title: 'Advisories', text: 'Crop-season advisories, a dynamic PoP generator and a seed planning tool.' },
    { icon: 'chart-column', title: 'Planning and risk', text: 'Area expansion, production projections, crop-loss and climate-risk views.' },
    { icon: 'link', title: 'Open APIs', text: 'REST APIs and registry links for VISTAAR, KrishiDSS, AgriStack and Sathi.' },
  ];

  /** Figures stated in the proposal itself, not live data. A range (text) is shown as is; single numbers count up. */
  protected readonly stats = [
    { icon: 'bean', value: 2, text: '', unit: '', label: 'Pulse crops in phase 1: pigeon pea and black gram' },
    { icon: 'layers', value: 5, text: '', unit: '', label: 'Strategic pillars in the blueprint' },
    { icon: 'land-plot', value: 0, text: '11–12', unit: 'M ha', label: 'Rice fallows a year, ideal for short-duration pulses' },
    { icon: 'link', value: 8, text: '', unit: '', label: 'Registries and systems linked through the DPI' },
  ];

  /** Published varieties only (the public zone never shows drafts or records in review). */
  private readonly all = toSignal(inject(VarietyApi).list().pipe(catchError(() => of([] as VarietySummary[]))), { initialValue: [] as VarietySummary[] });
  protected readonly varieties = computed(() => this.all().filter((v) => v.status === 'published').slice(0, 7));
  /** Public profile link for a featured variety: the catalogue record with the same name, else the catalogue itself. */
  private readonly catalogueIds = toSignal(inject(VarietyApi).catalogue().pipe(catchError(() => of([] as PublicVariety[]))), { initialValue: [] as PublicVariety[] });
  protected profileLink(v: VarietySummary): string[] {
    const hit = this.catalogueIds().find((c) => c.name === v.name);
    return hit ? ['/varieties', hit.seedId] : ['/varieties'];
  }
  /** Public seed status from Sathi: a band, never quantities (those stay behind sign-in). */
  /** Card photo per crop; neighbouring cards of the same crop alternate between two shots. */
  private readonly cropImgs: Record<string, string[]> = {
    'pigeon-pea': ['img/varieties/pp-1.jpg', 'img/varieties/pp-2.jpg'],
    'black-gram': ['img/varieties/bg-1.jpg', 'img/varieties/bg-2.jpg'],
  };
  protected varImg(v: VarietySummary, k: number): string {
    const set = this.cropImgs[v.crop] ?? this.cropImgs['pigeon-pea'];
    return set[k % set.length];
  }

  protected seed(v: VarietySummary): { state: SeedState; label: string; icon: string } {
    if (v.seedQuintals === null) return { state: 'unlisted', label: 'Not listed', icon: 'circle-help' };
    if (v.seedShort) return { state: 'limited', label: 'Limited', icon: 'triangle-alert' };
    return { state: 'available', label: 'Available', icon: 'circle-check' };
  }

  protected readonly faqs = [
    { q: 'What is IntelPulse?', a: 'The Digital Pulses Registry and Unified Pulses Knowledge Management System: a Digital Public Infrastructure that registers pulse seed varieties, keeps a knowledge bank of practices, and shares validated knowledge with advisory and registry systems.' },
    { q: 'Who can get an account?', a: 'Scientists, reviewers, seed corporations, state agriculture staff and extension officers working on pulses. Accounts are created by an administrator after your institution and role are verified; contact the IntelPulse team to start.' },
    { q: 'Is IntelPulse a farmer app?', a: 'No. Farmers receive variety-specific advice through Bharat-VISTAAR, KrishiDSS and extension officers. IntelPulse is where that knowledge is validated and kept.' },
    { q: 'How is the knowledge validated?', a: 'AI drafts records from research and field data, and scientists review them in an institutional workflow. Every record keeps its sources, versions and approvals.' },
    { q: 'Which crops and areas does it cover?', a: 'Pigeon pea and black gram first, in selected clusters chosen with ICRISAT. The blueprint is national, so more crops and states can follow.' },
    { q: 'Who owns and hosts the data?', a: 'The platform is hosted on the Department of Agriculture & Farmers Welfare cloud, Government of India. Core registries are governed by public institutions, and other systems use the data through open APIs.' },
  ];
  protected readonly faqOpen = signal(0);

  protected soon(no: number): void { const s = PUBLIC_SCREENS[no]; this.toasts.soon(s?.name, s?.when); }
  protected scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  /** Variety slider: native horizontal scroll with snap; the arrows move it by one card. */
  /** Scrolls a card track by exactly one card (its width plus the grid gap). */
  protected slide(track: HTMLElement, dir: 1 | -1): void {
    const card = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : track.clientWidth * .8;
    track.scrollBy({ left: dir * step, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  /** Whether the pillar track is at its start or end, so the arrows can disable. */
  protected readonly pilEdge = signal<{ start: boolean; end: boolean }>({ start: true, end: false });
  protected pilScroll(track: HTMLElement): void {
    const max = track.scrollWidth - track.clientWidth;
    this.pilEdge.set({ start: track.scrollLeft <= 2, end: track.scrollLeft >= max - 2 });
  }
}
