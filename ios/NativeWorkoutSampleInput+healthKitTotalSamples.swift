import Foundation
import HealthKit

extension NativeWorkoutSampleInput {
    func healthKitTotalSamples() throws -> [WorkoutTotal: HKQuantitySample] {
        var samples = [WorkoutTotal: HKQuantitySample]()

        if let totalDistanceMeters {
            let total = try WorkoutTotal.distance(forActivityType: activityType)
            samples[total] = try healthKitTotalSample(
                total,
                quantity: HKQuantity(unit: .meter(), doubleValue: totalDistanceMeters)
            )
        }
        if let totalActiveEnergyBurnedKilocalories {
            samples[.activeEnergyBurned] = try healthKitTotalSample(
                .activeEnergyBurned,
                quantity: HKQuantity(unit: .kilocalorie(), doubleValue: totalActiveEnergyBurnedKilocalories)
            )
        }

        return samples
    }

    private func healthKitTotalSample(
        _ total: WorkoutTotal,
        quantity: HKQuantity
    ) throws -> HKQuantitySample {
        return HKQuantitySample(
            type: try makeHealthKitQuantityType(dataType: total.rawValue),
            quantity: quantity,
            start: Date(timeIntervalSince1970: startTimeMs / 1000),
            end: Date(timeIntervalSince1970: endTimeMs / 1000),
            device: writeMetadata.healthKitDevice,
            metadata: try writeMetadata.healthKitMetadata(
                syncIdentifierSuffix: total.syncIdentifierSuffix,
                errorPrefix: "workout"
            )
        )
    }
}
