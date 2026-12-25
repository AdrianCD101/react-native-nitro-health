import Foundation

extension NitroHealthError {
    static func fromHealthKit(_ error: Error) -> Error {
        let healthKitError = error as NSError
        guard healthKitError.domain == "com.apple.healthkit",
              let code = makeNitroHealthErrorCode(healthKitErrorCode: healthKitError.code)
        else {
            return error
        }

        return NitroHealthError(code: code, message: healthKitError.localizedDescription)
    }
}

// Switches on HKError raw values so `swift test` can cover it without importing HealthKit.
private func makeNitroHealthErrorCode(healthKitErrorCode: Int) -> NitroHealthErrorCode? {
    switch healthKitErrorCode {
    case 1: return .unavailable // .errorHealthDataUnavailable
    case 4: return .permissionRequired // .errorAuthorizationDenied
    case 5: return .permissionRequired // .errorAuthorizationNotDetermined
    case 6: return .unavailable // .errorDatabaseInaccessible (the device is locked)
    default: return nil
    }
}
