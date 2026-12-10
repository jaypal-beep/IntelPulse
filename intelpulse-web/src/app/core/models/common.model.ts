export type Crop = 'pigeon-pea' | 'black-gram';

/** One status list for every knowledge item (UX-IA §9.4, aligned to the UX pack). */
export type WorkflowStatus =
  | 'draft' | 'validating' | 'in-review' | 'changes-requested'
  | 'approved' | 'published' | 'superseded' | 'retired' | 'rejected';

/** Where a knowledge value comes from (Design.md §2.6). */
export type SourceKind = 'breeder' | 'field' | 'model' | 'external';

export type Tone = 'danger' | 'success' | 'warning' | 'caution' | 'review' | 'info' | 'neutral';

export type RiskLevel = 'low' | 'medium' | 'high';
