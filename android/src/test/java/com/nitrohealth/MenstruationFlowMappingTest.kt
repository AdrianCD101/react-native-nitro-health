package com.nitrohealth

import androidx.health.connect.client.records.MenstruationFlowRecord
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowLevel
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowSampleInput
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Test

class MenstruationFlowMappingTest {
    private val time = Instant.parse("2026-01-01T09:00:00Z")

    @Test
    fun mapsEveryStorableLevelInBothDirections() {
        val values = listOf(
            NativeMenstrualFlowLevel.UNSPECIFIED to MenstruationFlowRecord.FLOW_UNKNOWN,
            NativeMenstrualFlowLevel.LIGHT to MenstruationFlowRecord.FLOW_LIGHT,
            NativeMenstrualFlowLevel.MEDIUM to MenstruationFlowRecord.FLOW_MEDIUM,
            NativeMenstrualFlowLevel.HEAVY to MenstruationFlowRecord.FLOW_HEAVY
        )

        values.forEach { (native, healthConnect) ->
            assertEquals(healthConnect, healthConnectMenstruationFlow(native))
            assertEquals(native, nativeMenstrualFlowLevel(healthConnect))
        }
    }

    @Test
    fun readsAnUnknownLevelAsUnspecified() {
        assertEquals(NativeMenstrualFlowLevel.UNSPECIFIED, nativeMenstrualFlowLevel(999))
    }

    @Test
    fun rejectsNoFlowInsteadOfStoringItAsUnknown() {
        val error = assertThrows(NitroHealthException::class.java) {
            healthConnectMenstruationFlow(NativeMenstrualFlowLevel.NONE)
        }

        assertEquals(NitroHealthErrorCode.INVALID_ARGUMENT, error.code)
    }

    @Test
    fun mapsAnInputToARecordAndBackAsOneInstant() {
        val record = toMenstruationFlowRecords(
            arrayOf(
                NativeMenstrualFlowSampleInput(
                    timeMs = time.toEpochMilli().toDouble(),
                    flow = NativeMenstrualFlowLevel.HEAVY,
                    writeMetadata = makeTestWriteMetadata(syncId = "flow", syncVersion = 2.0),
                    iosIsCycleStart = true
                )
            )
        ).single()
        val sample = makeNativeMenstrualFlowSample(record)

        assertEquals(time, record.time)
        assertEquals("flow", record.metadata.clientRecordId)
        assertEquals(time.toEpochMilli().toDouble(), sample.startTimeMs, 0.0)
        assertEquals(sample.startTimeMs, sample.endTimeMs, 0.0)
        assertEquals(NativeMenstrualFlowLevel.HEAVY, sample.flow)
        assertNull(sample.iosIsCycleStart)
    }
}
