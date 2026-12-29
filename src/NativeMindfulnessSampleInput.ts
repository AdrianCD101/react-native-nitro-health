import type { NativeHealthWriteMetadata } from "./NativeHealthWriteMetadata";
import type { NativeMindfulnessSessionType } from "./NativeMindfulnessSessionType";

/** Native mindfulness session input shape passed through the Nitro spec. */
export interface NativeMindfulnessSampleInput {
  startTimeMs: number;
  endTimeMs: number;
  writeMetadata: NativeHealthWriteMetadata;
  androidTitle?: string;
  androidNotes?: string;
  androidSessionType?: NativeMindfulnessSessionType;
}
