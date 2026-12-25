import type { HealthSample } from "./HealthSample";

/** Sample that covers a period of time, such as {@linkcode StepSample} or {@linkcode WorkoutSample}. */
export interface IntervalHealthSample extends HealthSample {
  /** Inclusive start of the period. */
  startDate: Date;
  /** Exclusive end of the period. */
  endDate: Date;
}
