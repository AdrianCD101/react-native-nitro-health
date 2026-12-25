import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Step count sample returned by {@linkcode NitroHealth.readSteps}. */
export interface StepSample extends IntervalHealthSample {
  /** Number of steps recorded during the sample range. */
  count: number;
}
