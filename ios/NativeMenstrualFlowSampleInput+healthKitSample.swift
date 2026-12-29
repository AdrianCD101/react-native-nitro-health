import Foundation
import HealthKit

extension NativeMenstrualFlowSampleInput {
    func healthKitSample(type: HKCategoryType) throws -> HKCategorySample {
        let date = Date(timeIntervalSince1970: timeMs / 1000)
        var metadata = try writeMetadata.healthKitMetadata() ?? [:]
        metadata[HKMetadataKeyMenstrualCycleStart] = NSNumber(value: iosIsCycleStart)

        return HKCategorySample(
            type: type,
            value: flow.menstrualFlowLevel.rawValue,
            start: date,
            end: date,
            device: writeMetadata.healthKitDevice,
            metadata: metadata
        )
    }
}
