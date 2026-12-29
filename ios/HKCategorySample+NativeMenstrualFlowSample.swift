import HealthKit

extension HKCategorySample {
    var nativeMenstrualFlowSample: NativeMenstrualFlowSample {
        return NativeMenstrualFlowSample(
            sampleMetadata: nativeHealthSampleMetadata,
            startTimeMs: startDate.timeIntervalSince1970 * 1000,
            endTimeMs: endDate.timeIntervalSince1970 * 1000,
            flow: MenstrualFlowLevel(healthKitValue: value).native,
            iosIsCycleStart: metadata?[HKMetadataKeyMenstrualCycleStart] as? Bool
        )
    }
}
