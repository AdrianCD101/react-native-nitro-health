import Foundation
import HealthKit

extension NativeMindfulnessSampleInput {
    func healthKitSample(type: HKCategoryType) throws -> HKCategorySample {
        return HKCategorySample(
            type: type,
            value: HKCategoryValue.notApplicable.rawValue,
            start: Date(timeIntervalSince1970: startTimeMs / 1000),
            end: Date(timeIntervalSince1970: endTimeMs / 1000),
            device: writeMetadata.healthKitDevice,
            metadata: try writeMetadata.healthKitMetadata()
        )
    }
}
