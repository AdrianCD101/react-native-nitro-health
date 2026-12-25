import type { PointHealthSample } from "./PointHealthSample";

/** Height sample returned by {@linkcode NitroHealth.readHeight}. */
export interface HeightSample extends PointHealthSample {
  /** Height in meters. */
  meters: number;
}
