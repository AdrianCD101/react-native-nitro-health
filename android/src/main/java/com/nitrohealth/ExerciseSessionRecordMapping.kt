package com.nitrohealth

import androidx.health.connect.client.records.ExerciseSessionRecord
import com.margelo.nitro.nitrohealth.NativeHealthMetricValue
import com.margelo.nitro.nitrohealth.NativeHealthMetricValueStatus
import com.margelo.nitro.nitrohealth.NativeWorkoutSample

internal fun makeNativeWorkoutSample(
    record: ExerciseSessionRecord,
    totals: WorkoutTotals
): NativeWorkoutSample {
    return NativeWorkoutSample(
        sampleMetadata = makeNativeHealthSampleMetadata(record.metadata, record.startZoneOffset),
        startTimeMs = record.startTime.toEpochMilli().toDouble(),
        endTimeMs = record.endTime.toEpochMilli().toDouble(),
        elapsedDurationSeconds =
            (record.endTime.toEpochMilli() - record.startTime.toEpochMilli()) / 1000.0,
        activeDuration = NativeHealthMetricValue(
            status = NativeHealthMetricValueStatus.UNSUPPORTED,
            value = null
        ),
        activity = makeNativeWorkoutActivity(record.exerciseType),
        title = record.title,
        brandName = null,
        totalDistance = totals.distance,
        totalActiveEnergyBurned = totals.activeEnergyBurned
    )
}
