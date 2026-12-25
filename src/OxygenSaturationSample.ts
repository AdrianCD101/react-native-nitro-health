import type { PointHealthSample } from "./PointHealthSample";

/** Oxygen saturation sample returned by {@linkcode NitroHealth.readOxygenSaturation}. */
export interface OxygenSaturationSample extends PointHealthSample {
  /** Oxygen saturation as a percentage (0-100), converted from HealthKit's 0-1 fraction on iOS. */
  percentage: number;
}
