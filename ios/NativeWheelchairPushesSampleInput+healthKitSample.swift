import Foundation
import HealthKit

extension NativeWheelchairPushesSampleInput {
    func healthKitSample(type: HKQuantityType) throws -> HKQuantitySample {
        return HKQuantitySample(
            type: type,
            quantity: HKQuantity(unit: .count(), doubleValue: count),
            start: Date(timeIntervalSince1970: startTimeMs / 1000),
            end: Date(timeIntervalSince1970: endTimeMs / 1000),
            device: writeMetadata.healthKitDevice,
            metadata: try writeMetadata.healthKitMetadata()
        )
    }
}
