import type { IntervalHealthSample } from "./IntervalHealthSample";
import type { SleepSessionMetadata } from "./SleepSessionMetadata";
import type { SleepStage } from "./SleepStage";

/** Sleep-session envelope returned by {@linkcode NitroHealth.readSleepSamples}. */
export interface SleepSessionEnvelope extends IntervalHealthSample {
  /** Identifies this interval as a session envelope rather than a stage. */
  kind: "session-envelope";
  /**
   * Whether explicit stage detail exists for this envelope. Always
   * `not-reported` on iOS: HealthKit does not link stage samples to the
   * in-bed interval they belong to.
   */
  stageData: "reported" | "not-reported";
  /** Platform-scoped session fields. Absent on iOS envelopes. */
  metadata?: SleepSessionMetadata;
}

/** Explicit sleep-stage interval returned by {@linkcode NitroHealth.readSleepSamples}. */
export interface SleepStageSample extends IntervalHealthSample {
  /** Identifies this interval as an explicit sleep stage. */
  kind: "stage";
  /** Normalized sleep stage for this interval. */
  stage: SleepStage;
}

/** Tagged sleep record that preserves session envelopes and explicit stages. */
export type SleepSample = SleepSessionEnvelope | SleepStageSample;
