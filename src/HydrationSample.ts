import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Hydration interval returned by {@linkcode NitroHealth.readHydration}. */
export interface HydrationSample extends IntervalHealthSample {
  /** Water consumed during the sample interval, in milliliters. */
  milliliters: number;
}
