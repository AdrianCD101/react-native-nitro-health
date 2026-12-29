/** iOS-only fields accepted and returned through {@linkcode MenstrualFlowMetadata.ios}. */
export interface IOSMenstrualFlowMetadata {
  /**
   * Whether this sample is the first of a menstrual cycle. HealthKit requires an answer for every
   * sample.
   */
  isCycleStart: boolean;
}

/** Platform-scoped metadata used by menstrual flow read and write APIs. */
export interface MenstrualFlowMetadata {
  /** HealthKit fields. Health Connect can't store them, so writes ignore this block on Android. */
  ios: IOSMenstrualFlowMetadata;
}
