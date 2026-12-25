import type { NativeHealthDay } from "./NativeHealthDay";

export interface NativeHealthDaysResult {
  days: Array<NativeHealthDay>;
  timeZone: string;
}
