package com.nitrohealth

import androidx.health.connect.client.records.MenstruationFlowRecord
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowLevel
import com.margelo.nitro.nitrohealth.NativeMenstrualFlowSample

internal fun makeNativeMenstrualFlowSample(record: MenstruationFlowRecord): NativeMenstrualFlowSample {
    val timeMs = record.time.toEpochMilli().toDouble()

    return NativeMenstrualFlowSample(
        sampleMetadata = makeNativeHealthSampleMetadata(record.metadata, record.zoneOffset),
        startTimeMs = timeMs,
        endTimeMs = timeMs,
        flow = nativeMenstrualFlowLevel(record.flow),
        iosIsCycleStart = null
    )
}

// Health Connect turns values it adds later into the unknown one, so every other value is unknown too.
internal fun nativeMenstrualFlowLevel(value: Int): NativeMenstrualFlowLevel {
    return when (value) {
        MenstruationFlowRecord.FLOW_LIGHT -> NativeMenstrualFlowLevel.LIGHT
        MenstruationFlowRecord.FLOW_MEDIUM -> NativeMenstrualFlowLevel.MEDIUM
        MenstruationFlowRecord.FLOW_HEAVY -> NativeMenstrualFlowLevel.HEAVY
        else -> NativeMenstrualFlowLevel.UNSPECIFIED
    }
}

internal fun healthConnectMenstruationFlow(level: NativeMenstrualFlowLevel): Int {
    return when (level) {
        NativeMenstrualFlowLevel.UNSPECIFIED -> MenstruationFlowRecord.FLOW_UNKNOWN
        NativeMenstrualFlowLevel.LIGHT -> MenstruationFlowRecord.FLOW_LIGHT
        NativeMenstrualFlowLevel.MEDIUM -> MenstruationFlowRecord.FLOW_MEDIUM
        NativeMenstrualFlowLevel.HEAVY -> MenstruationFlowRecord.FLOW_HEAVY
        NativeMenstrualFlowLevel.NONE -> throw NitroHealthException(
            NitroHealthErrorCode.INVALID_ARGUMENT,
            "Health Connect can't store that there was no menstrual flow"
        )
    }
}
