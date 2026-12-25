import type { PointHealthSample } from "./PointHealthSample";

/** Body fat sample returned by {@linkcode NitroHealth.readBodyFat}. */
export interface BodyFatSample extends PointHealthSample {
  /** Body fat in percent of total body mass (0-100). */
  percentage: number;
}
