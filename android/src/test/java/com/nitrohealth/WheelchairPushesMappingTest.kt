package com.nitrohealth

import androidx.health.connect.client.records.WheelchairPushesRecord
import com.margelo.nitro.nitrohealth.NativeWheelchairPushesSampleInput
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Test

class WheelchairPushesMappingTest {
    private val start = Instant.parse("2026-01-01T09:00:00Z")
    private val end = Instant.parse("2026-01-01T09:30:00Z")

    @Test
    fun mapsAnInputToARecordAndBack() {
        val record = toWheelchairPushesRecords(
            arrayOf(
                NativeWheelchairPushesSampleInput(
                    startTimeMs = start.toEpochMilli().toDouble(),
                    endTimeMs = end.toEpochMilli().toDouble(),
                    count = 420.0,
                    writeMetadata = makeTestWriteMetadata(syncId = "pushes", syncVersion = 2.0)
                )
            )
        ).single()
        val sample = makeNativeWheelchairPushesSample(record)

        assertEquals(start, record.startTime)
        assertEquals(end, record.endTime)
        assertEquals(420L, record.count)
        assertEquals("pushes", record.metadata.clientRecordId)
        assertEquals(start.toEpochMilli().toDouble(), sample.startTimeMs, 0.0)
        assertEquals(end.toEpochMilli().toDouble(), sample.endTimeMs, 0.0)
        assertEquals(420.0, sample.count, 0.0)
    }

    @Test
    fun addsUpTheCount() {
        val descriptor = healthDataTypeDescriptorFor("wheelchairPushes")

        assertEquals(setOf("sum"), descriptor.statisticsMetrics.keys)
        assertEquals(
            WheelchairPushesRecord.COUNT_TOTAL,
            descriptor.statisticsMetrics.getValue("sum").metric
        )
    }
}
