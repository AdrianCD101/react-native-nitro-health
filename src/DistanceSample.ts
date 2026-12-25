import type { DistanceScope } from "./DistanceScope";
import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Distance interval returned by {@linkcode NitroHealth.readDistance}. */
export interface DistanceSample extends IntervalHealthSample {
  /** Distance traveled in meters. */
  distanceMeters: number;
  /** Activity coverage represented by this native distance record. */
  scope: DistanceScope;
}
