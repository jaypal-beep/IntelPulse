import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../../shared/components/icon.component';
import { Reveal, reducedMotion } from '../../shared/motion';
import { DragSlider } from '../../shared/drag-slider';
import { DuoIcon, DuoIconName } from '../../shared/components/duo-icon.component';
import { ToastService } from '../../core/toast/toast.service';
import { HeroAction, HeroSlide, HeroSlider } from './hero-slider.component';
import { PUBLIC_SCREENS } from './public-screens';

/** Public landing page (UX pack screen 61). Layout follows the two reference pages; content, colours and type are IntelPulse. */
/** A tile in the hub tabs: icon and a title broken onto one or two set lines. */
interface HubTile { label: string; lines: [string] | [string, string]; icon: DuoIconName; }

@Component({
  selector: 'ip-public-home',
  imports: [Icon, DuoIcon, HeroSlider, Reveal, RouterLink, DragSlider],
  templateUrl: './public-home.component.html',
  styleUrl: './public-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHome {
  protected readonly toasts = inject(ToastService);
  private readonly router = inject(Router);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.measureAp();
      let raf = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => this.measureAp()); });
      const row = this.apRow()?.nativeElement;
      if (row) ro.observe(row.parentElement!);
      void document.fonts?.ready.then(() => this.measureAp());
      destroy.onDestroy(() => { ro.disconnect(); cancelAnimationFrame(raf); });
    });
  }

  // Content follows the AMNEX proposal (IntelPulse ICRISAT Proposal-v2): vision p.8, pillars p.8–10, benefits p.10,
  // DPI principles and contributors p.12, components p.14–17, governance p.26. Page numbers are noted where used.
  // Hero copy from the home page content brief (Content.docx, "Digital Pulses Registry & Knowledge Platform")
  protected readonly slides: HeroSlide[] = [
    { img: 'img/landing/hero-fields.webp', alt: 'Green farm fields from above at sunrise', eyebrow: 'Digital Pulses Registry & Knowledge Platform',
      title: 'Connecting Pulses Research,\nKnowledge and Innovation',
      text: 'A unified digital ecosystem designed to strengthen pulses research, improve access to scientific knowledge, support seed and varietal information management, and enable informed agricultural planning and decision-making.' },
    { img: 'img/landing/hero-digital.webp', alt: 'Pulses spilling from a sack beside a green field, with research, data and map panels floating over the crop', eyebrow: 'Digital Pulses Registry & Knowledge Platform',
      title: 'Advancing Pulses Through Science,\nData and Digital Intelligence',
      text: 'A unified digital ecosystem designed to strengthen pulses research, improve access to scientific knowledge, support seed and varietal information management, and enable informed agricultural planning and decision-making.' },
  ];
  protected readonly heroActions: HeroAction[] = [
    { label: 'Explore Variety Registry', primary: true },
    { label: 'Discover Knowledge' },
    { label: 'Access Insights' },
  ];

  // Welcome and focus areas: wording from the home page content brief (Content.docx, "HOME").
  /** Welcome: the brief's three paragraphs. */
  protected readonly welcome = [
    'The Digital Pulses Registry & Knowledge Platform is an integrated digital initiative designed to strengthen the management, accessibility and utilisation of pulses-related information, scientific research and agricultural knowledge.',
    'The platform brings together crop and varietal information, seed-related data, scientific publications, agronomic practices, research findings and analytical resources within a unified digital ecosystem.',
    'By leveraging digital technologies, data standardisation and knowledge integration, the platform aims to facilitate research collaboration, improve information accessibility and support evidence-based decision-making across the pulses value chain.',
  ];

  /** About Us (content brief): about the platform, vision, mission and key objectives. */
  protected readonly aboutParas = [
    'The Digital Pulses Registry & Knowledge Platform is an initiative to establish an integrated digital ecosystem for strengthening the management and utilisation of pulses-related information and scientific knowledge.',
    'The platform seeks to address information fragmentation by bringing together multiple datasets, research outputs, seed and varietal information, agronomic knowledge and analytical resources within a common digital framework.',
    'Through structured data management, standardised information, scientific review processes and interoperable digital architecture, the platform aims to improve the accessibility, consistency, reliability and utilisation of pulses-related knowledge.',
  ];
  /** Vision, Mission and Key Objectives as expanding panels. Each panel's button carries the id the About Us menu link scrolls to. */
  protected readonly aboutTabs: { id: string; title: string; icon: DuoIconName; text?: string; items?: string[] }[] = [
    { id: 'vision', title: 'Vision', icon: 'eye', text: 'To establish a unified, accessible and knowledge-driven digital ecosystem that advances pulses research, strengthens seed systems and supports sustainable pulses development through science, technology and data-driven intelligence.' },
    { id: 'mission', title: 'Mission', icon: 'target', items: [
      'Establish a centralised digital registry for pulses-related information.',
      'Integrate diverse datasets and scientific knowledge from multiple sources.',
      'Improve the discoverability, accessibility and usability of research outputs.',
      'Facilitate scientific validation and systematic knowledge management.',
      'Enable data-driven agricultural planning and decision-making.',
      'Strengthen collaboration among research institutions, government agencies and other stakeholders.',
    ] },
    { id: 'objectives', title: 'Key Objectives', icon: 'checklist', items: [
      'Develop a structured and unified digital registry for pulses crops, varieties and associated information.',
      'Establish a centralised knowledge repository for scientific, technical and agronomic resources.',
      'Facilitate integration, standardisation and quality management of multi-source datasets.',
      'Support evidence-based research, crop planning and varietal suitability assessment.',
      'Enable analytical and geospatial interpretation of agricultural information.',
      'Promote knowledge dissemination and institutional collaboration across the pulses ecosystem.',
    ] },
  ];

  protected readonly auTab = signal(0);
  /** One fixed height for the panels row, measured: each panel is cloned off-screen, opened at the width an open panel
   *  gets, and the tallest wins. Re-measured on resize and once web fonts load. Null below 992px (stacked accordion). */
  protected readonly apH = signal<number | null>(null);
  private readonly apRow = viewChild<ElementRef<HTMLElement>>('apRow');
  private measureAp(): void {
    const row = this.apRow()?.nativeElement;
    if (!row) return;
    if (innerWidth < 992) { this.apH.set(null); return; }
    const panels = [...row.querySelectorAll<HTMLElement>('.ap-panel')];
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const grow = innerWidth < 1200 ? 4.5 : 5.5;                       // matches .ap-panel.on flex-grow in the stylesheet
    const openW = (row.clientWidth - gap * (panels.length - 1)) * grow / (grow + panels.length - 1);
    let max = 0;
    for (const p of panels) {
      const c = p.cloneNode(true) as HTMLElement;
      c.classList.add('on');
      Object.assign(c.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', left: '0', top: '0', width: `${openW}px`, height: 'auto', transition: 'none' });
      c.querySelectorAll<HTMLElement>('*').forEach(e => (e.style.transition = 'none'));
      row.appendChild(c);
      max = Math.max(max, c.getBoundingClientRect().height);
      c.remove();
    }
    this.apH.set(Math.ceil(max));
  }

  /** Mouse users open a panel by pointing at it; touch and keyboard use click and focus. Pointermove (not mouseenter)
   *  so a panel sliding under a still cursor while the page scrolls does not steal the open state. */
  private readonly canHover = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;
  protected hoverPanel(k: number, e: PointerEvent): void { if (this.canHover && e.pointerType === 'mouse' && this.auTab() !== k) this.auTab.set(k); }

  /** Digital Pulses Registry (content brief). Only Variety Information has a page today; the rest say "coming soon". */
  protected readonly registryParas = [
    'The Digital Pulses Registry provides a structured digital environment for organising and accessing information related to pulses crops, varieties, seed systems and associated agricultural datasets.',
    'The registry aims to support systematic information management, facilitate data discovery and establish a consistent information framework for research, planning and programme implementation.',
  ];
  protected readonly registryAreas: { label: string; lines: [string, string]; icon: DuoIconName; route?: string }[] = [
    { label: 'Pulses Crop Information', lines: ['Pulses Crop', 'Information'], icon: 'sprout' },
    { label: 'Variety Information', lines: ['Variety', 'Information'], icon: 'leaf', route: '/varieties' },
    { label: 'Seed System and Seed Availability Information', lines: ['Seed System and Seed', 'Availability Information'], icon: 'seed-bag' },
    { label: 'Research and Field Performance Information', lines: ['Research and Field', 'Performance Information'], icon: 'flask' },
    { label: 'Crop Production and Area Statistics', lines: ['Crop Production and', 'Area Statistics'], icon: 'chart' },
    { label: 'Agro-Climatic and Soil Information', lines: ['Agro-Climatic and', 'Soil Information'], icon: 'cloud-sun' },
    { label: 'Geographic and Location-Specific Information', lines: ['Geographic and', 'Location-Specific Information'], icon: 'map-pin' },
  ];
  protected openArea(e: Event, a: { label: string; route?: string }): void {
    e.preventDefault();
    if (a.route) void this.router.navigateByUrl(a.route);
    else this.toasts.soon(a.label);
  }

  /** Our focus areas (five), in one row, all cards alike. Titles break onto two lines at a fixed point (`lines`);
   *  icons are two-tone (DuoIcon). */
  protected readonly focusAreas: { no: string; icon: DuoIconName; title: string; lines: [string, string]; text: string }[] = [
    { no: '01', icon: 'sprout', title: 'Digital Pulses Registry', lines: ['Digital', 'Pulses Registry'],
      text: 'A structured digital repository for managing and accessing information related to pulses crops, varieties, seed systems and associated agricultural datasets.' },
    { no: '02', icon: 'book', title: 'Unified Knowledge Management', lines: ['Unified', 'Knowledge Management'],
      text: 'A centralised knowledge environment for scientific publications, research findings, agronomic practices, technical guidelines and validated knowledge resources.' },
    { no: '03', icon: 'flask', title: 'Research & Scientific Intelligence', lines: ['Research', '& Scientific Intelligence'],
      text: 'Facilitating access to research information, varietal performance, field observations and scientific evidence to strengthen research and development.' },
    { no: '04', icon: 'map-pin', title: 'Geospatial & Agro-Climatic Intelligence', lines: ['Geospatial &', 'Agro-Climatic Intelligence'],
      text: 'Leveraging geospatial, soil, weather and climate-related information to support crop suitability assessment, agricultural planning and location-specific insights.' },
    { no: '05', icon: 'chart', title: 'Analytics & Decision Support', lines: ['Analytics', '& Decision Support'],
      text: 'Transforming integrated agricultural information into meaningful dashboards, analytical outputs and decision-support information for programme planning and policy development.' },
  ];
  /** Focus area shown in the "Read more" dialog (native <dialog>: focus trap, Esc and focus return come built in). */
  protected readonly focusSel = signal<(typeof this.focusAreas)[number] | null>(null);
  private readonly faDlg = viewChild.required<ElementRef<HTMLDialogElement>>('faDlg');
  protected openFocus(f: (typeof this.focusAreas)[number]): void {
    this.focusSel.set(f);
    this.faDlg().nativeElement.showModal();
  }


  /** Knowledge Hub (content brief). The pages behind these are not built yet, so they say "coming soon". */
  protected readonly knowledgeParas = [
    'The Knowledge Hub serves as a centralised digital repository for scientific, technical and practical knowledge relating to pulses research and development.',
    'It facilitates organised access to knowledge resources and supports the dissemination of validated information among researchers, agricultural professionals, government institutions and extension stakeholders.',
  ];
  protected readonly knowledgeActions = ['Discover Knowledge', 'Explore Publications', 'Access Technical Resources'];
  /** Knowledge Hub tiles. Titles break onto two lines at a fixed point (`lines`); icons are two-tone (DuoIcon). */
  protected readonly knowledgeResources: { label: string; lines: [string, string]; icon: DuoIconName }[] = [
    { label: 'Scientific Publications and Research Papers', lines: ['Scientific Publications', 'and Research Papers'], icon: 'book' },
    { label: 'Crop Production Technologies', lines: ['Crop Production', 'Technologies'], icon: 'tractor' },
    { label: 'Package of Practices (PoP)', lines: ['Package of', 'Practices (PoP)'], icon: 'checklist' },
    { label: 'Improved Varieties and Agronomic Practices', lines: ['Improved Varieties and', 'Agronomic Practices'], icon: 'leaf' },
    { label: 'Pest and Disease Management', lines: ['Pest and Disease', 'Management'], icon: 'bug' },
    { label: 'Climate-Resilient Agricultural Practices', lines: ['Climate-Resilient', 'Agricultural Practices'], icon: 'cloud-sun' },
    { label: 'Technical Guidelines and Manuals', lines: ['Technical Guidelines', 'and Manuals'], icon: 'manual' },
    { label: 'Research Findings and Field-Level Learning', lines: ['Research Findings and', 'Field-Level Learning'], icon: 'microscope' },
  ];

  /** Data & Insights (content brief): intro and the seven analytical themes. */
  protected readonly insightParas = [
    'The platform aims to bring together agricultural, scientific, environmental and geospatial information to facilitate meaningful analysis and informed decision-making.',
    'Its analytical capabilities are intended to support researchers, policymakers and programme managers in understanding pulses production systems and identifying opportunities for sustainable agricultural development.',
  ];
  /** Hub tabs: six tiles each, icon and a two-line title only, so the three tabs look alike. The content brief lists a
   *  seventh analytical theme (Pulses Development and Programme Monitoring); it is left out of the grid for now. */
  protected readonly insightThemes: HubTile[] = [
    { label: 'Crop Area and Production Insights', lines: ['Crop Area and', 'Production Insights'], icon: 'chart' },
    { label: 'Variety Performance and Suitability', lines: ['Variety Performance', 'and Suitability'], icon: 'leaf' },
    { label: 'Agro-Climatic and Soil Suitability', lines: ['Agro-Climatic and', 'Soil Suitability'], icon: 'cloud-sun' },
    { label: 'Geospatial Crop Distribution', lines: ['Geospatial Crop', 'Distribution'], icon: 'map-pin' },
    { label: 'Climate and Production Risk Assessment', lines: ['Climate and Production', 'Risk Assessment'], icon: 'shield' },
    { label: 'Research and Field Performance Analytics', lines: ['Research and Field', 'Performance Analytics'], icon: 'flask' },
  ];

  /** Stakeholder Ecosystem (content brief): intro and the six stakeholder groups. */
  protected readonly ecoIntro = 'The Digital Pulses Registry & Knowledge Platform is designed to facilitate knowledge exchange and information access across different stakeholder groups.';
  protected readonly stakeholders: HubTile[] = [
    { label: 'Research Institutions & Scientists', lines: ['Research Institutions', '& Scientists'], icon: 'microscope' },
    { label: 'Government Departments & Policymakers', lines: ['Government Departments', '& Policymakers'], icon: 'landmark' },
    { label: 'Agricultural Universities & Research Organisations', lines: ['Agricultural Universities', '& Research Organisations'], icon: 'graduation' },
    { label: 'Extension Professionals & KVKs', lines: ['Extension Professionals', '& KVKs'], icon: 'people' },
    { label: 'Seed Sector Stakeholders', lines: ['Seed Sector', 'Stakeholders'], icon: 'seed-bag' },
    { label: 'Farmer', lines: ['Farmer'], icon: 'tractor' },
  ];

  /** Data & Insights, Stakeholder Ecosystem and Resources & Publications share one tabbed section. The ids are the old
   *  section anchors, so menu, footer and hero links still land on (and open) the right tab. */
  protected readonly hubTabs = [
    { id: 'insights', label: 'Data & Insights', icon: 'chart-column' },
    { id: 'stakeholders', label: 'Stakeholder Ecosystem', icon: 'users' },
    { id: 'resources', label: 'Resources & Publications', icon: 'book-marked' },
  ];
  protected readonly hubTab = signal(0);
  protected pickHub(k: number): void { this.hubTab.set(k); }
  /** Tablist keys: arrows move and open the next tab (wrapping), Home and End jump to the ends. */
  protected hubKey(ev: KeyboardEvent): void {
    const n = this.hubTabs.length, cur = this.hubTab();
    const next = ev.key === 'ArrowRight' ? (cur + 1) % n : ev.key === 'ArrowLeft' ? (cur - 1 + n) % n
      : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    ev.preventDefault();
    this.hubTab.set(next);
    document.getElementById('hub-tab-' + next)?.focus();
  }

  /** Resources & Publications (content brief): six resource types. */
  protected readonly resourceTypes: HubTile[] = [
    { label: 'Research Publications', lines: ['Research', 'Publications'], icon: 'book' },
    { label: 'Technical Reports', lines: ['Technical', 'Reports'], icon: 'report' },
    { label: 'Guidelines and Manuals', lines: ['Guidelines and', 'Manuals'], icon: 'manual' },
    { label: 'Package of Practices', lines: ['Package of', 'Practices'], icon: 'checklist' },
    { label: 'Training and Knowledge Materials', lines: ['Training and', 'Knowledge Materials'], icon: 'chart' },
    { label: 'Project Documents and Reference Resources', lines: ['Project Documents and', 'Reference Resources'], icon: 'folder' },
  ];

  /** Announcements & Updates: the four kinds come from the content brief; the items are sample content for the mock. */
  protected readonly news = [
    { kind: 'Latest Updates', date: '18 Dec 2026', title: 'Public Variety Catalogue Now Open', img: 'img/varieties/pp-1.jpg', text: 'Released pigeon pea and black gram varieties can now be browsed with their traits, suitable zones and seed availability.' },
    { kind: 'Knowledge Releases', date: '12 Dec 2026', title: 'Package of Practices for Rabi Black Gram', img: 'img/varieties/bg-1.jpg', text: 'A validated Package of Practices for rabi black gram has been added to the Knowledge Hub.' },
    { kind: 'Events', date: '15 Jan 2027', title: 'Stakeholder Consultation on the Pulses Registry, Hyderabad', img: 'img/pillars/p1-registry.jpg', text: 'Research institutions, state departments and seed sector partners review the registry roadmap.' },
    { kind: 'Notifications', date: '28 Dec 2026', title: 'Scheduled Maintenance, 22:00 to 23:00 IST', img: 'img/landing/hero-digital.webp', text: 'Some services may be briefly unavailable during the maintenance window.' },
    { kind: 'Latest Updates', date: '04 Dec 2026', title: 'Variety Data for Odisha, Karnataka and Uttar Pradesh', img: 'img/pillars/p2-area.jpg', text: 'Variety and suitability records for the three states are now part of the registry.' },
    { kind: 'Events', date: '05 Feb 2027', title: 'Training for Extension Professionals and KVKs', img: 'img/pillars/p4-advisory.jpg', text: 'Hands-on sessions on finding variety recommendations and packages of practices.' },
    { kind: 'Knowledge Releases', date: '26 Nov 2026', title: 'Technical Guideline on Pigeon Pea Pod Borer Management', img: 'img/varieties/pp-2.jpg', text: 'Integrated pest management guidance reviewed by subject-matter scientists.' },
    { kind: 'Notifications', date: '20 Nov 2026', title: 'Contributor Accounts for Research Institutions', img: 'img/landing/hero-network.webp', text: 'Authorised institutions can now request contributor access for information submission.' },
  ];

  /** FAQ: the content brief's six questions and answers. */
  protected readonly faqs = [
    { q: 'What is the Digital Pulses Registry & Knowledge Platform?', a: 'It is an integrated digital platform designed to consolidate pulses-related information, scientific research, seed and varietal information and knowledge resources within a unified digital ecosystem.' },
    { q: 'Who can access the platform?', a: 'The platform is intended to serve farmers, researchers, government officials, agricultural institutions, extension professionals, seed sector stakeholders and other authorised users.' },
    { q: 'What information is available on the platform?', a: 'The platform is designed to provide access to pulses crop and variety information, research outputs, agronomic knowledge, geospatial information and analytical resources.' },
    { q: 'Can stakeholders contribute information?', a: "Authorised stakeholders can participate in information submission and management processes, subject to the platform's access controls, validation and approval mechanisms." },
    { q: 'Does the platform support agricultural decision-making?', a: 'The platform is designed to support evidence-based planning through consolidated information, analytical outputs and knowledge resources.' },
    { q: 'How can I access restricted features?', a: 'Users requiring access to authorised platform functionalities can sign in using their assigned credentials.' },
  ];
  protected readonly faqOpen = signal(0);

  /** Hero buttons: the registry opens the catalogue; Knowledge and Insights pages are not built yet, so they say "coming soon". */
  protected onHeroAction(n: number): void {
    if (n === 0) { void this.router.navigateByUrl('/varieties'); return; }
    this.toasts.soon(n === 1 ? 'Knowledge Hub' : 'Data & Insights');
  }

  protected soon(no: number): void { const s = PUBLIC_SCREENS[no]; this.toasts.soon(s?.name, s?.when); }
  protected scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

}
