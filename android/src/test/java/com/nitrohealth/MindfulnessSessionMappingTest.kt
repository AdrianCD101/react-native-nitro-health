@file:OptIn(ExperimentalMindfulnessSessionApi::class)

package com.nitrohealth

import androidx.health.connect.client.feature.ExperimentalMindfulnessSessionApi
import androidx.health.connect.client.records.MindfulnessSessionRecord
import androidx.health.connect.client.records.metadata.Metadata
import com.margelo.nitro.nitrohealth.NativeMindfulnessSampleInput
import com.margelo.nitro.nitrohealth.NativeMindfulnessSessionType
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class MindfulnessSessionMappingTest {
    private val start = Instant.parse("2026-01-01T07:00:00Z")
    private val end = Instant.parse("2026-01-01T07:10:00Z")

    @Test
    fun mapsEverySessionTypeInBothDirections() {
        NativeMindfulnessSessionType.values().forEach { type ->
            assertEquals(
                type,
                nativeMindfulnessSessionType(healthConnectMindfulnessSessionType(type))
            )
        }
    }

    @Test
    fun treatsMissingAndFutureSessionTypesAsUnspecified() {
        assertEquals(
            MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNKNOWN,
            healthConnectMindfulnessSessionType(null)
        )
        assertEquals(
            NativeMindfulnessSessionType.UNSPECIFIED,
            nativeMindfulnessSessionType(999)
        )
    }

    @Test
    fun mapsEveryFieldOfARecord() {
        val sample = makeNativeMindfulnessSample(
            MindfulnessSessionRecord(
                startTime = start,
                startZoneOffset = null,
                endTime = end,
                endZoneOffset = null,
                metadata = Metadata.unknownRecordingMethod(),
                mindfulnessSessionType = MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MUSIC,
                title = "Morning",
                notes = "Felt calm"
            )
        )

        assertEquals(start.toEpochMilli().toDouble(), sample.startTimeMs, 0.0)
        assertEquals(end.toEpochMilli().toDouble(), sample.endTimeMs, 0.0)
        assertEquals("Morning", sample.androidTitle)
        assertEquals("Felt calm", sample.androidNotes)
        assertEquals(NativeMindfulnessSessionType.MUSIC, sample.androidSessionType)
    }

    @Test
    fun leavesOutTheTextNullThatTheClientReadsForAMissingTitleAndNotes() {
        val sample = makeNativeMindfulnessSample(
            MindfulnessSessionRecord(
                startTime = start,
                startZoneOffset = null,
                endTime = end,
                endZoneOffset = null,
                metadata = Metadata.unknownRecordingMethod(),
                mindfulnessSessionType = MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNKNOWN,
                title = "null",
                notes = "null"
            )
        )

        assertNull(sample.androidTitle)
        assertNull(sample.androidNotes)
    }

    @Test
    fun mapsEveryFieldOfAnInput() {
        val record = toMindfulnessSessionRecords(
            arrayOf(
                NativeMindfulnessSampleInput(
                    startTimeMs = start.toEpochMilli().toDouble(),
                    endTimeMs = end.toEpochMilli().toDouble(),
                    writeMetadata = makeTestWriteMetadata(
                        syncId = "mindfulness-sync",
                        syncVersion = 2.0
                    ),
                    androidTitle = "Morning",
                    androidNotes = "Felt calm",
                    androidSessionType = NativeMindfulnessSessionType.UNGUIDED
                )
            )
        ).single()

        assertEquals(start, record.startTime)
        assertEquals(end, record.endTime)
        assertEquals("Morning", record.title)
        assertEquals("Felt calm", record.notes)
        assertEquals(
            MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNGUIDED,
            record.mindfulnessSessionType
        )
        assertEquals("mindfulness-sync", record.metadata.clientRecordId)
        assertEquals(2L, record.metadata.clientRecordVersion)
    }
}
