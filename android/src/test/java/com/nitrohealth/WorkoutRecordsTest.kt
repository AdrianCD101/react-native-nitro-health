package com.nitrohealth

import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import com.margelo.nitro.nitrohealth.NativeHealthWriteMetadata
import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class WorkoutRecordsTest {
    private val startTime = Instant.parse("2026-03-08T06:30:00Z")
    private val endTime = Instant.parse("2026-03-08T07:30:00Z")

    @Test
    fun savesOnlyTheSessionWithoutTotals() {
        val records = workout().toRecords()

        assertEquals(1, records.size)
        assertNull(records.single().metadata.clientRecordId)
    }

    @Test
    fun savesEachTotalOverTheWholeWorkoutUnderTheWorkoutsSyncId() {
        val records = workout(
            distanceMeters = 5_000.0,
            kilocalories = 380.0,
            writeMetadata = makeTestWriteMetadata(
                syncId = "run-1",
                syncVersion = 2.0,
                timeZone = "America/New_York"
            )
        ).toRecords()

        val session = records[0] as ExerciseSessionRecord
        val distance = records[1] as DistanceRecord
        val energy = records[2] as ActiveCaloriesBurnedRecord
        assertEquals("run-1", session.metadata.clientRecordId)
        assertEquals("run-1#distance", distance.metadata.clientRecordId)
        assertEquals("run-1#activeEnergyBurned", energy.metadata.clientRecordId)
        assertEquals(2L, distance.metadata.clientRecordVersion)
        assertEquals(5_000.0, distance.distance.inMeters, 0.001)
        assertEquals(380.0, energy.energy.inKilocalories, 0.001)
        assertEquals(startTime, distance.startTime)
        assertEquals(endTime, distance.endTime)
        assertEquals(session.startZoneOffset, distance.startZoneOffset)
        assertEquals(session.endZoneOffset, energy.endZoneOffset)
    }

    @Test
    fun linksTotalsToAWorkoutWithoutASyncId() {
        val first = workout(distanceMeters = 5_000.0).toRecords()
        val second = workout(distanceMeters = 5_000.0).toRecords()

        val sessionId = first[0].metadata.clientRecordId
        assertNotNull(sessionId)
        assertEquals("$sessionId#distance", first[1].metadata.clientRecordId)
        assertNotEquals(sessionId, second[0].metadata.clientRecordId)
    }

    private fun workout(
        distanceMeters: Double? = null,
        kilocalories: Double? = null,
        writeMetadata: NativeHealthWriteMetadata = makeTestWriteMetadata(timeZone = "UTC")
    ): NativeWorkoutSampleInput {
        return NativeWorkoutSampleInput(
            startTimeMs = startTime.toEpochMilli().toDouble(),
            endTimeMs = endTime.toEpochMilli().toDouble(),
            activityType = "running",
            displayName = null,
            totalDistanceMeters = distanceMeters,
            totalActiveEnergyBurnedKilocalories = kilocalories,
            writeMetadata = writeMetadata
        )
    }
}
