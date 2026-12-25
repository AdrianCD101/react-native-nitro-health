package com.nitrohealth

internal suspend fun <T> translatingHealthConnectErrors(run: suspend () -> T): T {
    try {
        return run()
    } catch (error: SecurityException) {
        throw NitroHealthException(
            NitroHealthErrorCode.PERMISSION_REQUIRED,
            error.message ?: "Missing a Health Connect permission",
            error
        )
    }
}
