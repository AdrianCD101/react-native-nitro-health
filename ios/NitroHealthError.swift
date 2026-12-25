import Foundation

struct NitroHealthError: LocalizedError, CustomStringConvertible, Equatable {
    let code: NitroHealthErrorCode
    let message: String

    // Nitro sends String(describing:) to JavaScript, which reads the code from this tag.
    var description: String {
        return "[NitroHealth:\(code.rawValue)] \(message)"
    }

    var errorDescription: String? {
        return message
    }
}
