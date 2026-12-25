import Foundation

func resolveIanaTimeZone(_ identifier: String?, errorPrefix: String) throws -> TimeZone {
    guard let identifier else {
        return .current
    }

    let isKnownIdentifier = identifier == "UTC" || TimeZone.knownTimeZoneIdentifiers.contains(identifier)
    guard isKnownIdentifier, let timeZone = TimeZone(identifier: identifier) else {
        throw NitroHealthError(
            code: .invalidArgument,
            message: "\(errorPrefix): timeZone is not a valid IANA time-zone identifier: \(identifier)"
        )
    }

    return timeZone
}
