package com.nitrohealth

import androidx.health.connect.client.records.ExerciseSessionRecord
import java.time.Instant

/** The parts of a stored workout that identify its totals. */
internal data class WorkoutSession(
    val recordId: String,
    val origin: String,
    val clientRecordId: String?,
    val startTime: Instant,
    val endTime: Instant
) {
    companion object {
        fun from(record: ExerciseSessionRecord): WorkoutSession {
            return WorkoutSession(
                recordId = record.metadata.id,
                origin = record.metadata.dataOrigin.packageName,
                clientRecordId = record.metadata.clientRecordId,
                startTime = record.startTime,
                endTime = record.endTime
            )
        }
    }
}
