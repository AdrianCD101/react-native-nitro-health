import type { BloodGlucoseMetadata } from "./BloodGlucoseMetadata";
import type { PointHealthSample } from "./PointHealthSample";

/** Blood glucose sample returned by {@linkcode NitroHealth.readBloodGlucose}. */
export interface BloodGlucoseSample extends PointHealthSample {
  /** Blood glucose concentration in millimoles per liter (mg/dL = mmol/L × 18.0182). */
  millimolesPerLiter: number;
  /** Platform-scoped fields retained by the native health store. */
  metadata?: BloodGlucoseMetadata;
}
