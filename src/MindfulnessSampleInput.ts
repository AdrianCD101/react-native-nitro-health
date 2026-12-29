import type { HealthWriteMetadataInput } from "./HealthWriteMetadataInput";
import type { MindfulnessMetadata } from "./MindfulnessMetadata";

/** Mindfulness session accepted by {@linkcode NitroHealth.saveMindfulness}. */
export interface MindfulnessSampleInput extends HealthWriteMetadataInput {
  /** Start of the session. */
  startDate: Date;
  /** End of the session. */
  endDate: Date;
  /** Platform-scoped session fields. */
  metadata?: MindfulnessMetadata;
}
