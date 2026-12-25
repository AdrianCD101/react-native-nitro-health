package com.nitrohealth

import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertSame
import org.junit.Assert.assertThrows
import org.junit.Test

class NitroHealthExceptionTest {
    @Test
    fun printsTheCodeTagBeforeTheDetailForJavaScript() {
        val error = NitroHealthException(NitroHealthErrorCode.INVALID_CURSOR, "Invalid cursor")

        assertEquals("[NitroHealth:invalid-cursor] Invalid cursor", error.message)
        assertEquals(
            "com.nitrohealth.NitroHealthException: [NitroHealth:invalid-cursor] Invalid cursor",
            error.toString()
        )
    }

    @Test
    fun reportsAHealthConnectSecurityExceptionAsAMissingPermission() {
        val securityException = SecurityException("Caller doesn't have READ_STEPS")

        val error = assertThrows(NitroHealthException::class.java) {
            runBlocking {
                translatingHealthConnectErrors<Unit> { throw securityException }
            }
        }

        assertEquals(NitroHealthErrorCode.PERMISSION_REQUIRED, error.code)
        assertEquals("Caller doesn't have READ_STEPS", error.detail)
        assertSame(securityException, error.cause)
    }

    @Test
    fun leavesEveryOtherHealthConnectErrorUnchanged() {
        val remoteError = IllegalStateException("Service disconnected")

        val error = assertThrows(IllegalStateException::class.java) {
            runBlocking {
                translatingHealthConnectErrors<Unit> { throw remoteError }
            }
        }

        assertSame(remoteError, error)
    }

    @Test
    fun givesEachRejectionItsOwnCode() {
        val codes = listOf<Pair<NitroHealthErrorCode, () -> Unit>>(
            NitroHealthErrorCode.INVALID_ARGUMENT to { resolveIanaZoneId("Not/A_Zone", "workout") },
            NitroHealthErrorCode.UNSUPPORTED to { healthDataTypeDescriptorFor("unknown") },
            NitroHealthErrorCode.INVALID_CHANGES_TOKEN to { decodeChangesToken("not a token", "steps") },
            NitroHealthErrorCode.PLATFORM_ERROR to { nativeVo2MaxMeasurementMethod(Int.MAX_VALUE) }
        )

        for ((code, run) in codes) {
            assertEquals(code, assertThrows(NitroHealthException::class.java) { run() }.code)
        }
    }
}
