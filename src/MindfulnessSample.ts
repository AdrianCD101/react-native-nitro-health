import type { IntervalHealthSample } from "./IntervalHealthSample";
import type { MindfulnessMetadata } from "./MindfulnessMetadata";

/** Mindfulness session returned by {@linkcode NitroHealth.readMindfulness}. */
export interface MindfulnessSample extends IntervalHealthSample {
  /** Platform-scoped session fields. Absent on iOS. */
  metadata?: MindfulnessMetadata;
}
