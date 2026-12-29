import type { NativeCyclingCadenceSample } from "./NativeCyclingCadenceSample";

/** Native page of cycling cadence samples returned through the Nitro spec. */
export interface NativeCyclingCadenceSamplePage {
  samples: Array<NativeCyclingCadenceSample>;
  /** Opaque cursor for the next page; absent when no more data exists. */
  nextCursor?: string;
}
