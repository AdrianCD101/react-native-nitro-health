import type { NativeMindfulnessSample } from "./NativeMindfulnessSample";

/** Native page of mindfulness sessions returned through the Nitro spec. */
export interface NativeMindfulnessSamplePage {
  samples: Array<NativeMindfulnessSample>;
  /** Opaque cursor for the next page; absent when no more data exists. */
  nextCursor?: string;
}
