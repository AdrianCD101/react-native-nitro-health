import type { HealthSample } from "./HealthSample";

/** Sample taken at one instant, such as {@linkcode HeightSample} or {@linkcode HeartRateSample}. */
export interface PointHealthSample extends HealthSample {
  /** Instant the reading was taken. */
  date: Date;
}
