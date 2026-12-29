import type { HealthWriteMetadataInput } from "./HealthWriteMetadataInput";

/** Cycling cadence sample accepted by {@linkcode NitroHealth.saveCyclingCadence}. */
export interface CyclingCadenceSampleInput extends HealthWriteMetadataInput {
  /** Instant the reading was taken. */
  date: Date;
  /** How fast the pedals turn, in revolutions per minute (0 to 10,000). */
  revolutionsPerMinute: number;
}
