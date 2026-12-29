import type { HealthWriteMetadataInput } from "./HealthWriteMetadataInput";
import type { WritableMenstrualFlowLevel } from "./MenstrualFlowLevel";
import type { MenstrualFlowMetadata } from "./MenstrualFlowMetadata";

/** Menstrual flow accepted by {@linkcode NitroHealth.saveMenstrualFlow}. */
export interface MenstrualFlowSampleInput extends HealthWriteMetadataInput {
  /** Instant the flow was observed. */
  date: Date;
  /** How heavy the flow was. */
  flow: WritableMenstrualFlowLevel;
  /**
   * Platform-scoped fields. Required on Android too, so that one payload is valid on both platforms.
   */
  metadata: MenstrualFlowMetadata;
}
