import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Wheelchair pushes returned by {@linkcode NitroHealth.readWheelchairPushes}. */
export interface WheelchairPushesSample extends IntervalHealthSample {
  /** Number of pushes recorded during the sample range. */
  count: number;
}
