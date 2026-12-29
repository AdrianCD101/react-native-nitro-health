import HealthKit

extension HKCategorySample {
    var nativeMindfulnessSample: NativeMindfulnessSample {
        return NativeMindfulnessSample(
            sampleMetadata: nativeHealthSampleMetadata,
            startTimeMs: startDate.timeIntervalSince1970 * 1000,
            endTimeMs: endDate.timeIntervalSince1970 * 1000,
            androidTitle: nil,
            androidNotes: nil,
            androidSessionType: nil
        )
    }
}
