import type { PointHealthSample } from "./PointHealthSample";

/** Body mass sample returned by {@linkcode NitroHealth.readBodyMass}. */
export interface BodyMassSample extends PointHealthSample {
  /** Body mass in kilograms. */
  kilograms: number;
}
