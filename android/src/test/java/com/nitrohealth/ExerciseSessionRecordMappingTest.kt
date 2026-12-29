package com.nitrohealth

import androidx.health.connect.client.records.ExerciseSessionRecord
import com.margelo.nitro.nitrohealth.NativeHealthRecordingMethod
import com.margelo.nitro.nitrohealth.NativeHealthMetricValue
import com.margelo.nitro.nitrohealth.NativeHealthMetricValueStatus
import com.margelo.nitro.nitrohealth.NativeHealthSampleIdentityKind
import com.margelo.nitro.nitrohealth.NativeWorkoutActivityMapping
import com.margelo.nitro.nitrohealth.NativeWorkoutActivityPortability
import com.margelo.nitro.nitrohealth.NativeWorkoutActivityStatus
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ExerciseSessionRecordMappingTest {
    @Test
    fun mapsWorkoutIdentityOriginDurationsActivityAndTotals() {
        val startTime = Instant.parse("2026-03-08T06:30:00Z")
        val endTime = Instant.parse("2026-03-08T07:30:00Z")
        val record = ExerciseSessionRecord(
            startTime = startTime,
            startZoneOffset = null,
            endTime = endTime,
            endZoneOffset = null,
            exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_RUNNING_TREADMILL,
            title = "Morning Run",
            metadata = makeSampleMetadata(
                makeTestWriteMetadata(recordingMethod = NativeHealthRecordingMethod.MANUAL)
            )
        )

        val totals = WorkoutTotals(
            distance = NativeHealthMetricValue(NativeHealthMetricValueStatus.AVAILABLE, 5_000.0),
            activeEnergyBurned =
                NativeHealthMetricValue(NativeHealthMetricValueStatus.PERMISSIONREQUIRED, null)
        )
        val sample = makeNativeWorkoutSample(record, totals)

        assertEquals(NativeHealthSampleIdentityKind.RECORD, sample.sampleMetadata.identityKind)
        assertEquals(record.metadata.id, sample.sampleMetadata.identityId)
        assertEquals(record.metadata.id, sample.sampleMetadata.identityRecordId)
        assertEquals(record.metadata.dataOrigin.packageName, sample.sampleMetadata.originIdentifier)
        assertNull(sample.sampleMetadata.originDisplayName)
        assertEquals(NativeHealthRecordingMethod.MANUAL, sample.sampleMetadata.recordingMethod)
        assertEquals(3600.0, sample.elapsedDurationSeconds, 0.0)
        assertEquals(NativeHealthMetricValueStatus.UNSUPPORTED, sample.activeDuration.status)
        assertNull(sample.activeDuration.value)
        assertEquals(NativeWorkoutActivityStatus.KNOWN, sample.activity.status)
        assertEquals("running", sample.activity.type)
        assertEquals(NativeWorkoutActivityPortability.PORTABLE, sample.activity.portability)
        assertEquals(NativeWorkoutActivityMapping.BROADENED, sample.activity.mapping)
        assertEquals("Morning Run", sample.title)
        assertNull(sample.brandName)
        assertEquals(totals.distance, sample.totalDistance)
        assertEquals(totals.activeEnergyBurned, sample.totalActiveEnergyBurned)
    }
}
