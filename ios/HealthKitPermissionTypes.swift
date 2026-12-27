import HealthKit

func makeReadPermissionObjectTypes(dataType: String) throws -> Set<HKObjectType> {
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
        return try makeReadAuthorizationObjectTypes(dataType: dataType)
    }
}

// requestAuthorization rejects correlation types, so correlation-backed types authorize their members.
func makeWritePermissionSampleTypes(dataType: String) throws -> Set<HKSampleType> {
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
