import { RiskLevel, Tone } from './common.model';

export interface CalendarStage {
  name: string;
  when: string;
  /** relative width of the stage on the season bar */
  weight: number;
  state: 'done' | 'current' | 'next';
  /** 0–100, how far through the current stage we are */
  progress?: number;
}

/** Draft API contract for GET /api/home/planner (screen 35, Planner and Leadership home) */
export interface PlannerHome {
  greeting: string;
  headline: string;
  seasonTitle: string;
  seasonNote: string;
  calendar: CalendarStage[];
  kpis: {
    label: string; value: string; unit: string;
    /** Lucide icon name */
    icon: string;
    /** 0–100 fill of the progress bar, and what it measures */
    pct: number; meterLabel: string;
    note: string;
    /** Change from last season, e.g. "6%"; direction, and whether that direction is good news. */
    delta: string; deltaUp: boolean; deltaGood: boolean;
    /** Data source and date, shown on the card (planners trust figures only with a data date). */
    asOf: string;
  }[];
  riskTitle: string;
  riskUpdated: string;
  blocks: { name: string; risk: RiskLevel }[];
  /** Risk per programme state, for the map: overall level and a one-line figure. */
  stateRisk: { state: string; risk: RiskLevel; note: string }[];
  tasks: { tag: string; tone: Tone; title: string; meta: string; icon: string; action: string; due: string }[];
  /** Pod borer risk per district (sample geography), for the state map and its side panel. */
  districtRisk: DistrictRisk[];
  yieldTitle: string;
  /** Field yield is crop cutting experiment (CCE) data, compared with the breeder claim (proposal Pillar 5 J). */
  yieldSource: string;
  varieties: { name: string; seedId: string; area: string; claim: number; field: number }[];
  milestone: { title: string; due: string };
}

export interface DistrictRisk {
  district: string; state: string; risk: RiskLevel;
  highBlocks: number; blocks: number; area: string; advisories: number; varieties: string[];
}

/** Draft API contract for GET /api/field/today */
export interface FieldToday {
  date: string;
  block: string;
  district: string;
  crop: string;
  pendingReports: number;
  alert: {
    level: RiskLevel;
    title: string;
    stage: string;
    headline: string;
    steps: string[];
    approvedBy: string;
  };
  notes: { icon: string; title: string; text: string }[];
}
