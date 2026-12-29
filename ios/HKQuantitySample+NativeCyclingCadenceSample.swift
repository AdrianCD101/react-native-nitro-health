import HealthKit

extension HKQuantitySample {
    var nativeCyclingCadenceSample: NativeCyclingCadenceSample {
        return NativeCyclingCadenceSample(
            sampleMetadata: nativeHealthSampleMetadata,
            timeMs: startDate.timeIntervalSince1970 * 1000,
            revolutionsPerMinute: quantity.doubleValue(
                for: HKUnit.count().unitDivided(by: HKUnit.minute())
            )
        )
    }
}
