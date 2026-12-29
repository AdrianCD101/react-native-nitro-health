import HealthKit

extension HKQuantitySample {
    var nativeWheelchairPushesSample: NativeWheelchairPushesSample {
        return NativeWheelchairPushesSample(
            sampleMetadata: nativeHealthSampleMetadata,
            startTimeMs: startDate.timeIntervalSince1970 * 1000,
            endTimeMs: endDate.timeIntervalSince1970 * 1000,
            count: quantity.doubleValue(for: .count())
        )
    }
}
