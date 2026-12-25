export type NativeDeletedCountStatus = "known" | "unverifiable";

/** Native aggregate deletion outcome. */
export interface NativeHealthDeleteResult {
  deletedCountStatus: NativeDeletedCountStatus;
  deletedCount?: number;
}
