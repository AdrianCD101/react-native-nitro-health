import type { IntervalHealthSample } from "./IntervalHealthSample";
import type { MenstrualFlowLevel } from "./MenstrualFlowLevel";
import type { MenstrualFlowMetadata } from "./MenstrualFlowMetadata";

/**
 * Menstrual flow returned by {@linkcode NitroHealth.readMenstrualFlow}.
 *
 * On Android, and for samples this library saved, `startDate` and `endDate` are the same instant.
 * Other iOS apps can save a day or a whole period as one sample.
 */
export interface MenstrualFlowSample extends IntervalHealthSample {
  /** How heavy the flow was. */
  flow: MenstrualFlowLevel;
  /** Platform-scoped fields. Absent on Android. */
  metadata?: MenstrualFlowMetadata;
}
