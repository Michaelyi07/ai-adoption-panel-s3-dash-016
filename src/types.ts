/**
 * Aggregation contract types (S3-DASH-015 interface contract).
 * This panel consumes the aggregation endpoint via mocks; the README
 * documents the connection points for the real S3-DASH-015 service.
 */

export interface AiFunctionRow {
  /** unique function id, e.g. "ai-summary" */
  id: string;
  /** display name of the AI function */
  name: string;
  /** number of outputs produced in the current month */
  outputCount: number;
  /** adoption rate in the current month, 0..1 */
  adoptionRate: number;
  /** monthly threshold from the platform configuration service */
  threshold: number;
  /** true when flagged as low adoption by the platform */
  lowAdoption: boolean;
  /** revision volume in the current month */
  revisionCount: number;
  /** main rejection reasons with counts for the current month */
  mainRejectionReasons: RejectionReason[];
}

export interface RejectionReason {
  reason: string;
  count: number;
}

export interface TrendPoint {
  /** month key, e.g. "2026-08" */
  month: string;
  adoptionRate: number;
  outputCount: number;
}

export interface AiFunctionTrend {
  id: string;
  name: string;
  monthly: TrendPoint[];
}

export interface AdoptionPanelData {
  functions: AiFunctionRow[];
  trends: AiFunctionTrend[];
  /** platform-wide low-adoption threshold (same value as row.threshold) */
  threshold: number;
}

export type PanelStatus = 'loading' | 'empty' | 'error' | 'ready';
