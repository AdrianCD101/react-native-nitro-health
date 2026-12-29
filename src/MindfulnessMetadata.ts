/** Kind of session retained by {@linkcode AndroidMindfulnessMetadata.sessionType}. */
export type AndroidMindfulnessSessionType =
  | "unknown"
  | "meditation"
  | "breathing"
  | "music"
  | "movement"
  | "unguided";

/** Android-only fields accepted and returned through {@linkcode MindfulnessMetadata.android}. */
export interface AndroidMindfulnessMetadata {
  /** Session title shown by Health Connect apps. */
  title?: string;
  /** Free-text notes attached to the session. */
  notes?: string;
  /** Kind of session. Omitted writes use `unknown`. */
  sessionType?: AndroidMindfulnessSessionType;
}

/** Platform-scoped metadata used by mindfulness read and write APIs. */
export interface MindfulnessMetadata {
  /** Health Connect fields. HealthKit stores only the time, so writes ignore this block on iOS. */
  android?: AndroidMindfulnessMetadata;
}
