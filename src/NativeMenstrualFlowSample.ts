import type { NativeHealthSampleMetadata } from "./NativeHealthSampleMetadata";
import type { NativeMenstrualFlowLevel } from "./NativeMenstrualFlowLevel";

/** Native menstrual flow sample with epoch millisecond timestamps. */
export interface NativeMenstrualFlowSample {
  sampleMetadata: NativeHealthSampleMetadata;
  startTimeMs: number;
  endTimeMs: number;
  flow: NativeMenstrualFlowLevel;
  iosIsCycleStart?: boolean;
}
