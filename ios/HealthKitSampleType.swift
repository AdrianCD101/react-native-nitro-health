import HealthKit

func makeHealthKitSampleType(dataType: String) throws -> HKSampleType {
    if dataType == "workout" {
        return HKObjectType.workoutType()
    }

    // Blood pressure records are stored as HKCorrelations, so anchored change queries and
    // delete predicates target the correlation type. Authorization and observer/background
    // delivery cannot use correlation types; those paths resolve the member quantity types
    // via HealthKitBloodPressureSupport.swift instead.
    if dataType == "bloodPressure" {
        return try makeBloodPressureCorrelationType()
    }

    // Nutrition entries are stored as food HKCorrelations; the same correlation-type
    // constraints as blood pressure apply, resolved via HealthKitNutritionSupport.swift.
    if dataType == "nutrition" {
        return try makeNutritionCorrelationType()
    }

    if dataType == "sleep" {
        guard let categoryType = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) else {
            throw NitroHealthError(code: .unsupported, message: "Health data type is not available on this device: sleep")
        }

        return categoryType
    }

    if dataType == "mindfulness" {
        return try makeMindfulnessCategoryType()
    }

    if dataType == "menstrualFlow" {
        return try makeMenstrualFlowCategoryType()
    }

    return try makeHealthKitQuantityType(dataType: dataType)
}

func makeMenstrualFlowCategoryType() throws -> HKCategoryType {
    guard let categoryType = HKObjectType.categoryType(forIdentifier: .menstrualFlow) else {
        throw NitroHealthError(code: .unsupported, message: "Health data type is not available on this device: menstrual flow")
    }

    return categoryType
}

func makeMindfulnessCategoryType() throws -> HKCategoryType {
    guard let categoryType = HKObjectType.categoryType(forIdentifier: .mindfulSession) else {
        throw NitroHealthError(code: .unsupported, message: "Health data type is not available on this device: mindfulness")
    }

    return categoryType
}
