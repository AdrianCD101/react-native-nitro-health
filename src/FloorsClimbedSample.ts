import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Floors climbed interval returned by {@linkcode NitroHealth.readFloorsClimbed}. */
export interface FloorsClimbedSample extends IntervalHealthSample {
  /** Floors climbed during the sample interval. On iOS, this is HealthKit's flights-climbed count. */
  floors: number;
}
