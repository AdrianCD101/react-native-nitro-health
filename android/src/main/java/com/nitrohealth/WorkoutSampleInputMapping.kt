package com.nitrohealth

import androidx.health.connect.client.records.ExerciseSessionRecord
import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput
import java.time.Instant

internal fun toExerciseSessionRecord(workout: NativeWorkoutSampleInput): ExerciseSessionRecord {
    val startTime = Instant.ofEpochMilli(workout.startTimeMs.toLong())
    val endTime = Instant.ofEpochMilli(workout.endTimeMs.toLong())
    if (startTime >= endTime) {
        throw NitroHealthException(
            NitroHealthErrorCode.INVALID_ARGUMENT,
            "workout: startDate must be before endDate"
        )
    }
    if (workout.displayName != null && workout.displayName.isBlank()) {
        throw NitroHealthException(
            NitroHealthErrorCode.INVALID_ARGUMENT,
            "workout: displayName must be a non-empty string when provided"
        )
    }

    val zoneId = resolveIanaZoneId(workout.writeMetadata.timeZone, "workout")
    return ExerciseSessionRecord(
        startTime = startTime,
        startZoneOffset = zoneId.rules.getOffset(startTime),
        endTime = endTime,
        endZoneOffset = zoneId.rules.getOffset(endTime),
        exerciseType = toHealthConnectWorkoutActivityType(workout.activityType),
        title = workout.displayName,
        metadata = makeSampleMetadata(workout.writeMetadata)
    )
}
