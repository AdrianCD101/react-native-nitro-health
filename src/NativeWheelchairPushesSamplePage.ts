import type { NativeWheelchairPushesSample } from "./NativeWheelchairPushesSample";

/** Native page of wheelchair pushes samples returned through the Nitro spec. */
export interface NativeWheelchairPushesSamplePage {
  samples: Array<NativeWheelchairPushesSample>;
  /** Opaque cursor for the next page; absent when no more data exists. */
  nextCursor?: string;
}
