import type { NativeHealthSampleMetadata } from "./NativeHealthSampleMetadata";

/** Native cycling cadence sample shape returned through the Nitro spec. */
export interface NativeCyclingCadenceSample {
  sampleMetadata: NativeHealthSampleMetadata;
  timeMs: number;
  revolutionsPerMinute: number;
}
