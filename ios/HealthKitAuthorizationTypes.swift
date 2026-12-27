import HealthKit

// HealthKit can't authorize correlation types or check their authorization, so blood pressure and
// nutrition resolve to their member quantity types.
func makeReadAuthorizationObjectTypes(dataType: String) throws -> Set<HKObjectType> {
    switch dataType {
    case "activitySummary":
        return [HKObjectType.activitySummaryType()]
    // HealthKit has no total-energy type, so a read authorizes the two quantities that add up to it.
    case "totalEnergyBurned":
        return [
            try makeHealthKitQuantityType(dataType: "activeEnergyBurned"),
            try makeHealthKitQuantityType(dataType: "basalEnergyBurned"),
        ]
    default:
        return try makeWriteAuthorizationSampleTypes(dataType: dataType)
    }
}

func makeWriteAuthorizationSampleTypes(dataType: String) throws -> Set<HKSampleType> {
    switch dataType {
    case "activitySummary", "totalEnergyBurned":
        throw NitroHealthError(code: .unsupported, message: "\(dataType) is read-only")
    case "bloodPressure":
        let quantityTypes = try makeBloodPressureQuantityTypes()
        return [quantityTypes.systolic, quantityTypes.diastolic]
    case "nutrition":
        return Set(try makeNutritionQuantityTypes())
    default:
        return [try makeHealthKitSampleType(dataType: dataType)]
    }
}
