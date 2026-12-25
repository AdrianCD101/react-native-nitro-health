import type { PointHealthSample } from "./PointHealthSample";

/** Lean body mass sample returned by {@linkcode NitroHealth.readLeanBodyMass}. */
export interface LeanBodyMassSample extends PointHealthSample {
  /** Lean body mass in kilograms. */
  kilograms: number;
}
