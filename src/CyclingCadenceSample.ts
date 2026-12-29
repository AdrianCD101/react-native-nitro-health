import type { PointHealthSample } from "./PointHealthSample";

/** Cycling cadence sample returned by {@linkcode NitroHealth.readCyclingCadence}. */
export interface CyclingCadenceSample extends PointHealthSample {
  /** How fast the pedals turn, in revolutions per minute. */
  revolutionsPerMinute: number;
}
