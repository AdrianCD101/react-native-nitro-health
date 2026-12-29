import type { NativeMenstrualFlowSample } from "./NativeMenstrualFlowSample";

/** Native page of menstrual flow samples returned through the Nitro spec. */
export interface NativeMenstrualFlowSamplePage {
  samples: Array<NativeMenstrualFlowSample>;
  /** Opaque cursor for the next page; absent when no more data exists. */
  nextCursor?: string;
}
