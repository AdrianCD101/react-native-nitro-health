// The raw values are HealthKit's. iOS 18 renamed its enum, but the numbers are the same everywhere.
enum MenstrualFlowLevel: Int, CaseIterable {
    case unspecified = 1
    case light = 2
    case medium = 3
    case heavy = 4
    case noFlow = 5

    init(healthKitValue: Int) {
        self = MenstrualFlowLevel(rawValue: healthKitValue) ?? .unspecified
    }
}
