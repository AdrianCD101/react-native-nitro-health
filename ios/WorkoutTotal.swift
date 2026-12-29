// A workout's distance and active energy are samples of their own, each with its own permission. The
// raw values are the native data type names.
enum WorkoutTotal: String, CaseIterable {
    case distance
    case cyclingDistance
    case activeEnergyBurned

    // Stored in users' health data, so changing one needs a migration (ADR-0002).
    var syncIdentifierSuffix: String {
        switch self {
        case .distance, .cyclingDistance:
            return "#distance"
        case .activeEnergyBurned:
            return "#activeEnergyBurned"
        }
    }

    var permissionName: String {
        switch self {
        case .distance:
            return "distance"
        case .cyclingDistance:
            return "cycling-distance"
        case .activeEnergyBurned:
            return "active-energy-burned"
        }
    }

    // HealthKit has a distance type per sport, and most of them have no permission in this library.
    static func distance(forActivityType activityType: String) throws -> WorkoutTotal {
        switch activityType {
        case "running", "walking", "hiking":
            return .distance
        case "cycling":
            return .cyclingDistance
        default:
            throw NitroHealthError(
                code: .unsupported,
                message: "workout: on iOS only running, walking, hiking and cycling can have totalDistanceMeters"
            )
        }
    }
}
