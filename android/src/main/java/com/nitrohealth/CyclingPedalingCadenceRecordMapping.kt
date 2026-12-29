package com.nitrohealth

import androidx.health.connect.client.records.CyclingPedalingCadenceRecord
import com.margelo.nitro.nitrohealth.NativeCyclingCadenceSample

internal fun makeNativeCyclingCadenceSamples(
    record: CyclingPedalingCadenceRecord
): Array<NativeCyclingCadenceSample> {
    val recordId = record.metadata.id
    return record.samples.mapIndexed { index, sample ->
        NativeCyclingCadenceSample(
            sampleMetadata = makeNativeHealthSampleMetadata(
                record.metadata,
                record.startZoneOffset,
                makeRecordChildIdentity(recordId, index)
            ),
            timeMs = sample.time.toEpochMilli().toDouble(),
            revolutionsPerMinute = sample.revolutionsPerMinute
        )
    }.toTypedArray()
}
