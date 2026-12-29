import type { NativeHealthWriteMetadata } from "./NativeHealthWriteMetadata";

/** Native cycling cadence sample input shape passed through the Nitro spec. */
export interface NativeCyclingCadenceSampleInput {
  timeMs: number;
  revolutionsPerMinute: number;
  writeMetadata: NativeHealthWriteMetadata;
}
