@file:OptIn(ExperimentalMindfulnessSessionApi::class)

package com.nitrohealth

import androidx.health.connect.client.feature.ExperimentalMindfulnessSessionApi
import androidx.health.connect.client.records.MindfulnessSessionRecord
import com.margelo.nitro.nitrohealth.NativeMindfulnessSampleInput
import com.margelo.nitro.nitrohealth.NativeMindfulnessSessionType
import java.time.Instant

internal fun toMindfulnessSessionRecords(
    samples: Array<NativeMindfulnessSampleInput>
): List<MindfulnessSessionRecord> {
    return samples.map { sample ->
        MindfulnessSessionRecord(
            startTime = Instant.ofEpochMilli(sample.startTimeMs.toLong()),
            startZoneOffset = writeZoneOffset(sample.writeMetadata.timeZone, sample.startTimeMs),
            endTime = Instant.ofEpochMilli(sample.endTimeMs.toLong()),
            endZoneOffset = writeZoneOffset(sample.writeMetadata.timeZone, sample.endTimeMs),
            metadata = makeSampleMetadata(sample.writeMetadata),
            mindfulnessSessionType = healthConnectMindfulnessSessionType(sample.androidSessionType),
            title = sample.androidTitle,
            notes = sample.androidNotes
        )
    }
}

internal fun healthConnectMindfulnessSessionType(value: NativeMindfulnessSessionType?): Int {
    return when (value) {
        null,
        NativeMindfulnessSessionType.UNSPECIFIED -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNKNOWN
        NativeMindfulnessSessionType.MEDITATION -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MEDITATION
        NativeMindfulnessSessionType.BREATHING -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_BREATHING
        NativeMindfulnessSessionType.MUSIC -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MUSIC
        NativeMindfulnessSessionType.MOVEMENT -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MOVEMENT
        NativeMindfulnessSessionType.UNGUIDED -> MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNGUIDED
    }
}
