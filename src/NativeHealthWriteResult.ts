import type { NativeHealthRecordingMethod } from "./NativeHealthRecordingMethod";

export interface NativeHealthWriteResult {
  storedRecordingMethods: Array<NativeHealthRecordingMethod>;
}
