package com.nitrohealth

import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.DistanceRecord
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

class WorkoutTotalWriteAccessTest {
    @Test
    fun namesOnlyTheTotalsThatAreNotAllowed() {
        val error = assertThrows(NitroHealthException::class.java) {
            requireWorkoutTotalWriteAccess(
                types = WorkoutTotalType.entries.toSet(),
                grantedPermissions = setOf(HealthPermission.getWritePermission(DistanceRecord::class))
            )
        }

        assertEquals(NitroHealthErrorCode.PERMISSION_REQUIRED, error.code)
        assertEquals("Missing permission to write workout totals: active-energy-burned", error.detail)
    }

    @Test
    fun readAccessIsNotEnough() {
        assertThrows(NitroHealthException::class.java) {
            requireWorkoutTotalWriteAccess(
                types = setOf(WorkoutTotalType.DISTANCE),
                grantedPermissions = setOf(HealthPermission.getReadPermission(DistanceRecord::class))
            )
        }
    }
}
