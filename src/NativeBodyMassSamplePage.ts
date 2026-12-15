import type { NativeBodyMassSample } from "./NativeBodyMassSample";

/** Native page of body mass samples returned through the Nitro spec. */
export interface NativeBodyMassSamplePage {
  samples: Array<NativeBodyMassSample>;
  /** Opaque cursor for the next page; absent when no more data exists. */
  nextCursor?: string;
}
