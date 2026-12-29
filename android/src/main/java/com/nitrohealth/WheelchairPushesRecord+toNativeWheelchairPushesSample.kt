package com.nitrohealth

import androidx.health.connect.client.records.WheelchairPushesRecord
import com.margelo.nitro.nitrohealth.NativeWheelchairPushesSample

internal fun makeNativeWheelchairPushesSample(record: WheelchairPushesRecord): NativeWheelchairPushesSample {
    return NativeWheelchairPushesSample(
        sampleMetadata = makeNativeHealthSampleMetadata(record.metadata, record.startZoneOffset),
        startTimeMs = record.startTime.toEpochMilli().toDouble(),
        endTimeMs = record.endTime.toEpochMilli().toDouble(),
        count = record.count.toDouble()
    )
}
