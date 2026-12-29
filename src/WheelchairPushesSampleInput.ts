import type { HealthWriteMetadataInput } from "./HealthWriteMetadataInput";

/** Wheelchair pushes accepted by {@linkcode NitroHealth.saveWheelchairPushes}. */
export interface WheelchairPushesSampleInput extends HealthWriteMetadataInput {
  /** Sample start time. */
  startDate: Date;
  /** Sample end time. */
  endDate: Date;
  /** Number of pushes recorded during the sample range (1 to 1,000,000). */
  count: number;
}
