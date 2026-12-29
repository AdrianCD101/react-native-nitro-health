@file:OptIn(ExperimentalMindfulnessSessionApi::class)

package com.nitrohealth

import androidx.health.connect.client.feature.ExperimentalMindfulnessSessionApi
import androidx.health.connect.client.records.MindfulnessSessionRecord
import com.margelo.nitro.nitrohealth.NativeMindfulnessSample
import com.margelo.nitro.nitrohealth.NativeMindfulnessSessionType

internal fun makeNativeMindfulnessSample(record: MindfulnessSessionRecord): NativeMindfulnessSample {
    return NativeMindfulnessSample(
        sampleMetadata = makeNativeHealthSampleMetadata(record.metadata, record.startZoneOffset),
        startTimeMs = record.startTime.toEpochMilli().toDouble(),
        endTimeMs = record.endTime.toEpochMilli().toDouble(),
        androidTitle = storedText(record.title),
        androidNotes = storedText(record.notes),
        androidSessionType = nativeMindfulnessSessionType(record.mindfulnessSessionType)
    )
}

// connect-client 1.1.0 reads a missing title or notes as the text "null".
private fun storedText(value: String?): String? = value?.takeIf { it != "null" }

// Health Connect turns types it adds later into the unknown one, so every other value is unknown too.
internal fun nativeMindfulnessSessionType(value: Int): NativeMindfulnessSessionType {
    return when (value) {
        MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MEDITATION -> NativeMindfulnessSessionType.MEDITATION
        MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_BREATHING -> NativeMindfulnessSessionType.BREATHING
        MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MUSIC -> NativeMindfulnessSessionType.MUSIC
        MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MOVEMENT -> NativeMindfulnessSessionType.MOVEMENT
        MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_UNGUIDED -> NativeMindfulnessSessionType.UNGUIDED
        else -> NativeMindfulnessSessionType.UNSPECIFIED
    }
}
