import type { IntervalHealthSample } from "./IntervalHealthSample";

/** Active energy interval returned by {@linkcode NitroHealth.readActiveEnergyBurned}. */
export interface ActiveEnergyBurnedSample extends IntervalHealthSample {
  /** Active energy burned in kilocalories. */
  kilocalories: number;
}
