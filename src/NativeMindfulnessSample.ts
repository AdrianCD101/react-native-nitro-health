import type { NativeHealthSampleMetadata } from "./NativeHealthSampleMetadata";
import type { NativeMindfulnessSessionType } from "./NativeMindfulnessSessionType";

/** Native mindfulness session with epoch millisecond timestamps. */
export interface NativeMindfulnessSample {
  sampleMetadata: NativeHealthSampleMetadata;
  /** Inclusive start of the session as Unix epoch milliseconds. */
  startTimeMs: number;
  /** Exclusive end of the session as Unix epoch milliseconds. */
  endTimeMs: number;
  androidTitle?: string;
  androidNotes?: string;
  androidSessionType?: NativeMindfulnessSessionType;
}
