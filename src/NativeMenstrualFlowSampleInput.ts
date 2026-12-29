import type { NativeHealthWriteMetadata } from "./NativeHealthWriteMetadata";
import type { NativeMenstrualFlowLevel } from "./NativeMenstrualFlowLevel";

/** Native menstrual flow input shape passed through the Nitro spec. */
export interface NativeMenstrualFlowSampleInput {
  timeMs: number;
  flow: NativeMenstrualFlowLevel;
  writeMetadata: NativeHealthWriteMetadata;
  iosIsCycleStart: boolean;
}
