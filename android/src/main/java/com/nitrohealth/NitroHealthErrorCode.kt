package com.nitrohealth

// The values cross to JavaScript and must match HealthErrorCode in src/HealthError.ts.
internal enum class NitroHealthErrorCode(val value: String) {
    INVALID_ARGUMENT("invalid-argument"),
    UNSUPPORTED("unsupported"),
    PERMISSION_REQUIRED("permission-required"),
    UNAVAILABLE("unavailable"),
    NOT_IN_FOREGROUND("not-in-foreground"),
    INVALID_CURSOR("invalid-cursor"),
    INVALID_CHANGES_TOKEN("invalid-changes-token"),
    PLATFORM_ERROR("platform-error"),
    INTERNAL("internal")
}
