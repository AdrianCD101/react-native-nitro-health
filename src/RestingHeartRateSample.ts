import type { PointHealthSample } from "./PointHealthSample";

/** Resting heart rate sample returned by {@linkcode NitroHealth.readRestingHeartRate}. */
export interface RestingHeartRateSample extends PointHealthSample {
  /** Resting heart rate in beats per minute. */
  bpm: number;
}
