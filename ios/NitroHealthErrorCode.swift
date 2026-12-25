// The raw values cross to JavaScript and must match HealthErrorCode in src/HealthError.ts.
enum NitroHealthErrorCode: String {
    case invalidArgument = "invalid-argument"
    case unsupported
    case permissionRequired = "permission-required"
    case unavailable
    case invalidCursor = "invalid-cursor"
    case invalidChangesToken = "invalid-changes-token"
    case platformError = "platform-error"
    case `internal`
}
