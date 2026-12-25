import type { PointHealthSample } from "./PointHealthSample";

/** Heart rate sample returned by {@linkcode NitroHealth.readHeartRate}. */
export interface HeartRateSample extends PointHealthSample {
  /** Heart rate in beats per minute. */
  bpm: number;
}
