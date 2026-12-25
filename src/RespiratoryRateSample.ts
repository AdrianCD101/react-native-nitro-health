import type { PointHealthSample } from "./PointHealthSample";

/** Respiratory rate sample returned by {@linkcode NitroHealth.readRespiratoryRate}. */
export interface RespiratoryRateSample extends PointHealthSample {
  /** Respiratory rate in breaths per minute. */
  breathsPerMinute: number;
}
