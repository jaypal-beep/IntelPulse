import { Crop, SourceKind, WorkflowStatus } from './common.model';

export type MaturityGroup = 'early' | 'medium' | 'late';

/** Row in the variety registry list. Draft API contract for GET /api/varieties. */
export interface VarietySummary {
  seedId: string;
  name: string;
  crop: Crop;
  type: 'Variety' | 'Hybrid';
  maturityDays: number;
  maturityGroup: MaturityGroup;
  /** Variety-level field yield in q/ha (AICRP trials + FLDs) for the current district; null if not yet validated.
   *  CCE yields are crop-level, so they are never stored per variety (UX pack, Workshop B6). */
  yieldField: number | null;
  /** Breeder-claimed yield in q/ha. */
  yieldClaim: number;
  resistance: string[];
  systems: string[];
  /** Suitability score 0–100 for the current geography; null if not scored. */
  suitability: number | null;
  seedQuintals: number | null;
  seedNote: string;
  seedShort: boolean;
  status: WorkflowStatus;
  /** Agro-climatic zones the variety is recommended for. */
  agroZones: string[];
  /** Flagged climate-resilient by ICAR/NICRA. */
  climateResilient: boolean;
  /** Pest and weather stresses tolerated (diseases are in resistance). */
  tolerance: string[];
}

export interface SourcedFact {
  label: string;
  value: string;
  source: SourceKind;
}

export interface PopStage {
  das: string;
  name: string;
  text: string;
  current?: boolean;
}

export interface VersionEvent {
  version: string;
  status: WorkflowStatus;
  note: string;
  date: string;
}

/** Full variety record. Draft API contract for GET /api/varieties/:seedId. */
export interface VarietyDetail extends VarietySummary {
  aka?: string;
  releasedYear: number;
  releasedBy: string;
  version: string;
  approvedOn: string;
  approvedBy: string;
  tagline: string;
  facts: SourcedFact[];
  claimRange: [number, number];
  /** yield = trials + FLDs for this variety; cceDistrict = crop-level CCE mean (all varieties), context only. */
  districtYields: { district: string; yield: number; cceDistrict: number }[];
  popZone: string;
  pop: PopStage[];
  zones: { name: string; score: number }[];
  history: VersionEvent[];
  seed: { season: string; available: number; needed: number; certified: number; foundation: number; source: string; date: string };
  /** Data classification label (UX Step 3; proposal §6 data classification guidelines). */
  classification: 'public' | 'internal' | 'restricted';
  /** Proposal §4.3: Breeding → Certification → Production → Distribution → Adoption. */
  lifecycle: { stage: string; detail: string; date: string; state: 'done' | 'current' | 'pending' }[];
  /** Sources attached to this profile (UX Step 2: "Attach as evidence"); unverified until a reviewer approves the source. */
  evidence: { title: string; kind: string; source: string; year: string; status: 'verified' | 'unverified'; by: string }[];
}

/** Public catalogue row: published varieties only, no internal fields (suitability, seed quantities, workflow).
 *  Draft API contract for GET /api/catalogue (UX pack screen 65). */
export interface PublicVariety {
  seedId: string;
  name: string;
  aka: string | null;
  crop: Crop;
  type: 'Variety' | 'Hybrid';
  maturityDays: number;
  maturityGroup: MaturityGroup;
  /** Mean field yield in q/ha from AICRP trials and FLDs. */
  fieldYield: number;
  resistance: string[];
  tolerance: string[];
  climateResilient: boolean;
  seasons: ('Kharif' | 'Rabi' | 'Summer')[];
  systems: string[];
  states: string[];
  agroZones: string[];
  releasedYear: number;
  releasedBy: string;
  /** Seed status from Sathi; quantities stay behind sign-in. */
  seed: 'available' | 'limited' | 'unlisted';
}

/** Public variety profile: published, public-class fields only. No seed quantities, evidence queue or review notes.
 *  Draft API contract for GET /api/catalogue/:seedId (public detail behind screen 65). */
export interface PublicVarietyDetail extends PublicVariety {
  tagline: string;
  facts: SourcedFact[];
  claimRange: [number, number];
  /** Field yield (trials + FLDs) and the crop-level CCE mean, per state. `district` holds the place name. */
  districtYields: { district: string; yield: number; cceDistrict: number }[];
  popZone: string;
  pop: PopStage[];
  zones: { name: string; score: number }[];
  lifecycle: { stage: string; detail: string; date: string; state: 'done' | 'current' | 'pending' }[];
  /** Transparency line: which version is public and who approved it. */
  record: { version: string; approvedOn: string; approvedBy: string; sources: number };
  seedInfo: { season: string; source: string; date: string };
}
