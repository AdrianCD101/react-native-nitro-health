import type { NativeHealthSampleMetadata } from "./NativeHealthSampleMetadata";

/** Native wheelchair pushes sample shape returned through the Nitro spec. */
export interface NativeWheelchairPushesSample {
  sampleMetadata: NativeHealthSampleMetadata;
  startTimeMs: number;
  endTimeMs: number;
  count: number;
}
