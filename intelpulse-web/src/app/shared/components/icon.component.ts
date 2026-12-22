import { ChangeDetectionStrategy, Component, computed, input, isDevMode } from '@angular/core';
import {
  Archive, ArrowRight, ArrowUp, LayoutGrid, List, AArrowUp, AArrowDown, ArrowUpDown, MoveHorizontal, ImageOff, MousePointer2, Moon, Contrast, RotateCcw, BadgeCheck, Bell, Bookmark, BookOpen, Calendar, Camera, ChartColumn, Check, ChevronDown,
  ChevronRight, CircleAlert, CircleDot, Hourglass, Info, LandPlot, CircleCheck, CircleHelp, CircleX, ClipboardCheck, CloudDrizzle, Columns3, Cpu, Database, CodeXml,
  Download, ExternalLink, RefreshCw, Eye, Flag, FlaskConical, Funnel, House, Layers, LockKeyhole, LogOut, MapPin, Megaphone, Menu,
  Monitor, NotebookText, Package, PanelLeftClose, PanelLeftOpen, Pencil, Plus, Search, ArrowLeft, Tag, Send, EyeOff, Inbox, Keyboard, Sparkles, Clock, History, Users, Maximize, Minimize, Globe, Link, FileText, ScanText, Pause, Play, ChevronLeft, ArrowUpRight, ArrowDown, Mail, Phone, Minus, Type, Landmark, Accessibility, Paperclip, Settings, Share2, ShieldCheck,
  SlidersHorizontal, Smartphone, Sprout, Leaf, Flower2, Bean, Wheat, Crown, Store, TriangleAlert, Trophy, Undo2, UserCheck, Volume2, WifiOff, X,
  Target, ListChecks, Bug, Map as MapIcon, Lightbulb, CloudSun, TrendingUp, ChartLine, LayoutDashboard, MessageSquare, LifeBuoy, ChartPie, ShieldAlert, Telescope,
  GraduationCap, Microscope, Tractor, Library, ScrollText, BookMarked, Presentation, FolderOpen, Building2, Handshake, Newspaper,
  type IconNode,
} from 'lucide';

/**
 * Icon set: Lucide (24 px grid, 2 px stroke, round caps and joins). Design.md §5.
 * Only icons listed here end up in the bundle. Add new ones here by their Lucide kebab-case name.
 */
const ICONS = {
  archive: Archive, 'arrow-right': ArrowRight, 'arrow-up': ArrowUp, 'layout-grid': LayoutGrid, list: List, 'a-arrow-up': AArrowUp, 'a-arrow-down': AArrowDown, 'arrow-up-down': ArrowUpDown, 'move-horizontal': MoveHorizontal, 'image-off': ImageOff, 'mouse-pointer-2': MousePointer2, moon: Moon, contrast: Contrast, 'rotate-ccw': RotateCcw, 'badge-check': BadgeCheck, bell: Bell, bookmark: Bookmark,
  'book-open': BookOpen, calendar: Calendar, camera: Camera, 'chart-column': ChartColumn, check: Check,
  'chevron-down': ChevronDown, 'chevron-right': ChevronRight, 'circle-alert': CircleAlert, 'circle-check': CircleCheck,
  'circle-help': CircleHelp, 'circle-dot': CircleDot, hourglass: Hourglass, info: Info, 'land-plot': LandPlot, 'circle-x': CircleX, 'clipboard-check': ClipboardCheck, 'cloud-drizzle': CloudDrizzle,
  'columns-3': Columns3, code: CodeXml, cpu: Cpu, database: Database, download: Download, 'external-link': ExternalLink, eye: Eye,
  flag: Flag, 'flask-conical': FlaskConical, funnel: Funnel, house: House, layers: Layers, 'lock-keyhole': LockKeyhole,
  'log-out': LogOut, 'map-pin': MapPin, megaphone: Megaphone, menu: Menu, monitor: Monitor,
  'notebook-text': NotebookText, package: Package, 'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen, pencil: Pencil, plus: Plus, 'arrow-left': ArrowLeft, tag: Tag, send: Send, 'eye-off': EyeOff, inbox: Inbox, keyboard: Keyboard, sparkles: Sparkles, clock: Clock, history: History, users: Users, maximize: Maximize, minimize: Minimize, globe: Globe, link: Link, 'file-text': FileText, 'scan-text': ScanText, pause: Pause, play: Play, 'chevron-left': ChevronLeft, 'arrow-up-right': ArrowUpRight, 'arrow-down': ArrowDown, mail: Mail, phone: Phone, minus: Minus, type: Type, landmark: Landmark, accessibility: Accessibility, paperclip: Paperclip, 'refresh-cw': RefreshCw, search: Search, settings: Settings, 'share-2': Share2,
  'shield-check': ShieldCheck, 'sliders-horizontal': SlidersHorizontal, smartphone: Smartphone, sprout: Sprout, leaf: Leaf, 'flower-2': Flower2, bean: Bean, wheat: Wheat, crown: Crown, store: Store,
  'triangle-alert': TriangleAlert, trophy: Trophy, 'undo-2': Undo2, 'user-check': UserCheck, 'volume-2': Volume2,
  'wifi-off': WifiOff, x: X,
  target: Target, 'list-checks': ListChecks, bug: Bug, map: MapIcon, lightbulb: Lightbulb, 'cloud-sun': CloudSun, 'trending-up': TrendingUp,
  'chart-line': ChartLine, 'layout-dashboard': LayoutDashboard, 'message-square': MessageSquare, 'life-buoy': LifeBuoy, 'chart-pie': ChartPie,
  'shield-alert': ShieldAlert, telescope: Telescope,
  'graduation-cap': GraduationCap, microscope: Microscope, tractor: Tractor, library: Library, 'scroll-text': ScrollText, 'book-marked': BookMarked,
  presentation: Presentation, 'folder-open': FolderOpen, 'building-2': Building2, handshake: Handshake, newspaper: Newspaper,
} satisfies Record<string, IconNode>;

export type IconName = keyof typeof ICONS;

/**
 * `<ip-icon name="house" />`. Decorative by default (aria-hidden); pass `label` when the icon stands alone.
 * Size follows the surrounding font size (1.25em) unless `size` is given in px.
 */
@Component({
  selector: 'ip-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ip-icon',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() ?? null',
    '[style.--ip-icon-size]': 'size() ? size() + "px" : null',
  },
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         [attr.stroke-width]="stroke()" stroke-linecap="round" stroke-linejoin="round"
         focusable="false">
      @for (n of nodes(); track $index) {
        @let a = n[1];
        @switch (n[0]) {
          @case ('path') { <svg:path [attr.d]="a['d']" /> }
          @case ('circle') { <svg:circle [attr.cx]="a['cx']" [attr.cy]="a['cy']" [attr.r]="a['r']" /> }
          @case ('rect') { <svg:rect [attr.x]="a['x']" [attr.y]="a['y']" [attr.width]="a['width']" [attr.height]="a['height']" [attr.rx]="a['rx']" [attr.ry]="a['ry']" /> }
          @case ('line') { <svg:line [attr.x1]="a['x1']" [attr.y1]="a['y1']" [attr.x2]="a['x2']" [attr.y2]="a['y2']" /> }
          @case ('polyline') { <svg:polyline [attr.points]="a['points']" /> }
          @case ('polygon') { <svg:polygon [attr.points]="a['points']" /> }
          @case ('ellipse') { <svg:ellipse [attr.cx]="a['cx']" [attr.cy]="a['cy']" [attr.rx]="a['rx']" [attr.ry]="a['ry']" /> }
        }
      }
    </svg>
  `,
  styles: `
    :host { display: inline-flex; flex: none; align-items: center; justify-content: center; line-height: 0; vertical-align: -.25em; }
    svg { width: var(--ip-icon-size, 1.25em); height: var(--ip-icon-size, 1.25em); }
  `,
})
export class Icon {
  readonly name = input.required<IconName | string>();
  /** Pixel size; omit to follow the font size. */
  readonly size = input<number | null>(null);
  readonly stroke = input(2);
  readonly label = input<string | null>(null);

  protected readonly nodes = computed<IconNode>(() => {
    const node = (ICONS as Record<string, IconNode>)[this.name()];
    if (!node && isDevMode()) console.warn(`ip-icon: unknown icon "${this.name()}"`);
    return node ?? ICONS['circle-help'];
  });
}
