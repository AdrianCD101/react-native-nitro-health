import type { BodyTemperatureMetadata } from "./BodyTemperatureMetadata";
import type { PointHealthSample } from "./PointHealthSample";

/** Body temperature sample returned by {@linkcode NitroHealth.readBodyTemperature}. */
export interface BodyTemperatureSample extends PointHealthSample {
  /** Body temperature in degrees Celsius (°F = °C × 9/5 + 32). */
  celsius: number;
  /** Platform-scoped fields retained by the native health store. */
  metadata?: BodyTemperatureMetadata;
}
