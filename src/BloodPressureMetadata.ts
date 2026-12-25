/** Body position retained by {@linkcode AndroidBloodPressureMetadata.bodyPosition}. */
export type AndroidBloodPressureBodyPosition =
  | "unknown"
  | "standing-up"
  | "sitting-down"
  | "lying-down"
  | "reclining";

/** Measurement location retained by {@linkcode AndroidBloodPressureMetadata.measurementLocation}. */
export type AndroidBloodPressureMeasurementLocation =
  | "unknown"
  | "left-wrist"
  | "right-wrist"
  | "left-upper-arm"
  | "right-upper-arm";

/** Android-only fields accepted and returned through {@linkcode BloodPressureMetadata.android}. */
export interface AndroidBloodPressureMetadata {
  /** Body position during the reading. Omitted writes use `unknown`. */
  bodyPosition?: AndroidBloodPressureBodyPosition;
  /** Cuff or device location during the reading. Omitted writes use `unknown`. */
  measurementLocation?: AndroidBloodPressureMeasurementLocation;
}

/** Platform-scoped metadata used by blood pressure read and write APIs. */
export interface BloodPressureMetadata {
  /** Health Connect fields with no HealthKit counterpart. */
  android?: AndroidBloodPressureMetadata;
}
