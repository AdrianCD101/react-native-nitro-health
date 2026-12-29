import type { NativeHealthWriteMetadata } from "./NativeHealthWriteMetadata";

/** Native wheelchair pushes sample input shape passed through the Nitro spec. */
export interface NativeWheelchairPushesSampleInput {
  startTimeMs: number;
  endTimeMs: number;
  count: number;
  writeMetadata: NativeHealthWriteMetadata;
}
