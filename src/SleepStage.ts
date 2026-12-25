/** Normalized sleep stage returned by {@linkcode NitroHealth.readSleepSamples}. */
export type SleepStage =
  | "awake"
  | "awake-in-bed"
  | "asleep"
  | "asleep-core"
  | "asleep-deep"
  | "asleep-rem"
  | "out-of-bed"
  | "unknown";
