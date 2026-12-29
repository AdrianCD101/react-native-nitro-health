package com.nitrohealth

import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.metadata.Metadata
import java.time.Instant

/** The parts of a distance or active energy record that a workout total needs. */
internal data class WorkoutTotalRecord(
    val recordId: String,
    val origin: String,
    val clientRecordId: String?,
    val clientRecordVersion: Long,
    val startTime: Instant,
    val endTime: Instant,
    val value: Double
) {
    private constructor(metadata: Metadata, startTime: Instant, endTime: Instant, value: Double) : this(
        recordId = metadata.id,
        origin = metadata.dataOrigin.packageName,
        clientRecordId = metadata.clientRecordId,
        clientRecordVersion = metadata.clientRecordVersion,
        startTime = startTime,
        endTime = endTime,
        value = value
    )

    companion object {
        fun from(record: Record): WorkoutTotalRecord {
            return when (record) {
                is DistanceRecord -> WorkoutTotalRecord(
                    record.metadata,
                    record.startTime,
                    record.endTime,
                    record.distance.inMeters
                )
                is ActiveCaloriesBurnedRecord -> WorkoutTotalRecord(
                    record.metadata,
                    record.startTime,
                    record.endTime,
                    record.energy.inKilocalories
                )
                else -> throw NitroHealthException(
                    NitroHealthErrorCode.INTERNAL,
                    "Unexpected workout total record type: ${record.javaClass.name}"
                )
            }
        }
    }
}
