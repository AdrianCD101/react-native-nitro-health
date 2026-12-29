package com.nitrohealth

import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.CyclingPedalingCadenceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.metadata.Metadata
import com.margelo.nitro.nitrohealth.NativeCyclingCadenceSampleInput
import com.margelo.nitro.nitrohealth.NativeHealthSampleIdentityKind
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Test

class CyclingPedalingCadenceMappingTest {
    private val start = Instant.parse("2026-01-01T07:00:00Z")

    @Test
    fun mapsEveryReadingOfASeriesToARecordChild() {
        val samples = makeNativeCyclingCadenceSamples(
            CyclingPedalingCadenceRecord(
                startTime = start,
                startZoneOffset = null,
                endTime = start.plusSeconds(60),
                endZoneOffset = null,
                samples = listOf(
                    CyclingPedalingCadenceRecord.Sample(start, 84.5),
                    CyclingPedalingCadenceRecord.Sample(start.plusSeconds(60), 92.0)
                ),
                metadata = Metadata.unknownRecordingMethod()
            )
        )

        assertEquals(listOf(84.5, 92.0), samples.map { it.revolutionsPerMinute })
        assertEquals(
            listOf(start, start.plusSeconds(60)).map { it.toEpochMilli().toDouble() },
            samples.map { it.timeMs }
        )
        assertEquals(
            setOf(NativeHealthSampleIdentityKind.RECORDCHILD),
            samples.map { it.sampleMetadata.identityKind }.toSet()
        )
    }

    @Test
    fun savesAReadingAsARecordWithOneSample() {
        val record = toCyclingPedalingCadenceRecords(
            arrayOf(
                NativeCyclingCadenceSampleInput(
                    timeMs = start.toEpochMilli().toDouble(),
                    revolutionsPerMinute = 84.5,
                    writeMetadata = makeTestWriteMetadata(syncId = "cadence", syncVersion = 2.0)
                )
            )
        ).single()

        assertEquals(start, record.startTime)
        assertEquals(start, record.endTime)
        assertEquals(84.5, record.samples.single().revolutionsPerMinute, 0.0)
        assertEquals("cadence", record.metadata.clientRecordId)
    }

    @Test
    fun usesTheExercisePermission() {
        assertEquals(
            HealthPermission.getReadPermission(ExerciseSessionRecord::class),
            toHealthConnectPermission("cyclingCadence", "read")
        )
    }
}
