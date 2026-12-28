import HealthKit

extension HKObject {
    var isFromThisApp: Bool {
        return sourceRevision.source.bundleIdentifier == HKSource.default().bundleIdentifier
    }
}
