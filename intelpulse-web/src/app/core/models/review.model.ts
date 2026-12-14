import { WorkflowStatus } from './common.model';

export type Confidence = 'high' | 'medium' | 'low';
/** A table on the cited page; hit = the row the value was read from. */
export interface PageTable { caption?: string; head: string[]; rows: string[][]; hit: number }
/** quote = the passage the value was read from. section / before / after / table = the text around it on that page, so the viewer shows a real page. */
export interface Citation { src: string; page: number; quote: string; section?: string; before?: string[]; after?: string[]; table?: PageTable }
/** before: what the registry record says today. undefined = not a record field, null = the field is new. */
export interface DraftField { key: string; label: string; value: string; confidence: Confidence; cites: Citation[]; flag?: string; before?: string | null }
/** scanned = an image read by OCR. */
export interface ReviewSource { id: string; title: string; kind: string; publisher: string; year: string; pages: number; scanned?: boolean }

/** One item in the review queue, opened in Review detail (22). UX pack Journey 3, flow F3. */
export interface ReviewItem {
  id: string;
  type: string;
  name: string;
  /** Registry record this item changes, when there is one. */
  seedId: string | null;
  crop: string;
  status: WorkflowStatus;
  submittedBy: string;
  institution: string;
  submittedOn: string;
  due: string;
  dueText: string;
  slaDays: number;
  reviewers: { name: string; org: string; state: 'you' | 'pending' | 'approved' }[];
  /** confidence is null when there was no AI step (an officer's edit of approved advice). */
  ai: { confidence: number | null; model: string; summary: string; why: string[] };
  sources: ReviewSource[];
  fields: DraftField[];
  /** Claim vs observed yield; only for variety items. */
  evidence?: {
    claim: number;
    source: string;
    /** Crop-cutting experiments: farmer-field yield for this variety (proposal item J: check claims against CCE data). */
    cceSource?: string;
    rows: { district: string; observed: number; plots: number; cce?: number; cceN?: number }[];
  };
  /** Recommendation tags (proposal Module 4 "Recommendation tagging"). picked = the AI's suggestion; the reviewer confirms or changes it. */
  recTags?: { group: string; options: string[]; picked: string[] }[];
  /** Who a send-back or rejection goes to, and what approval does. */
  returnTo: string;
  onApprove: string;
  impact: string[];
  history: { when: string; who: string; what: string }[];
  reasons: { changes: string[]; reject: string[] };
}

/** Review queue (21). Types and default SLAs from the ICRISAT validation note (B3): working days. */
export type QueueType = 'variety' | 'variety-update' | 'pop' | 'suitability' | 'advisory' | 'dataset' | 'publication';
export interface QueueItem {
  id: string;
  title: string;
  type: QueueType;
  crop: 'pigeon-pea' | 'black-gram';
  by: string;
  org: string;
  submitted: string;
  due: string;
  /** AI confidence 0–100; null when no AI step (an officer's edited advisory). */
  confidence: number | null;
  /** 2 or more: resubmitted after changes were requested. */
  round: number;
  note: string;
  /** Short "to check" tags shown in the table, like the Tolerates tags on the Varieties list. */
  tags: string[];
  /** Items that need more than one approval (workshop: new variety profiles need two reviewers from different institutions). */
  reviewers?: { total: number; approved: number };
}
export interface ReviewQueue { today: string; reviewer: { name: string; org: string }; items: QueueItem[] }
