import Foundation
import HealthKit

private func nativeBloodGlucoseMealTime(
    metadata: [String: Any]?
) throws -> NativeBloodGlucoseMealTime? {
    guard let value = metadata?[HKMetadataKeyBloodGlucoseMealTime] else {
        return nil
    }
    guard let number = value as? NSNumber else {
        throw NitroHealthError(
            code: .platformError,
            message: "HealthKit returned a non-numeric blood glucose meal time"
        )
    }

    switch number.intValue {
    case HKBloodGlucoseMealTime.preprandial.rawValue:
        return .preprandial
    case HKBloodGlucoseMealTime.postprandial.rawValue:
        return .postprandial
    default:
        throw NitroHealthError(
            code: .platformError,
            message: "HealthKit returned unsupported blood glucose meal time: \(number)"
        )
    }
}

extension HKQuantitySample {
    func nativeBloodGlucoseSample() throws -> NativeBloodGlucoseSample {
        return NativeBloodGlucoseSample(
            sampleMetadata: nativeHealthSampleMetadata,
            timeMs: startDate.timeIntervalSince1970 * 1000,
            millimolesPerLiter: quantity.doubleValue(for: bloodGlucoseMmolPerLiterUnit),
            androidSpecimenSource: nil,
            androidMealType: nil,
            androidRelationToMeal: nil,
            iosMealTime: try nativeBloodGlucoseMealTime(metadata: metadata)
        )
    }
}
