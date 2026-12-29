package com.nitrohealth

import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Length
import com.margelo.nitro.nitrohealth.NativeHealthSyncMetadata
import com.margelo.nitro.nitrohealth.NativeHealthWriteMetadata
import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput
import java.util.UUID

/**
 * The workout's session, followed by a record for each total. Health Connect can't link records, so a
 * total carries the session's client record id plus a suffix. A workout saved without a sync id gets
 * a generated one for that.
 */
internal fun NativeWorkoutSampleInput.toRecords(): List<Record> {
    if (totalTypes.isEmpty()) {
        return listOf(toExerciseSessionRecord(this))
    }

    val sync = writeMetadata.sync ?: NativeHealthSyncMetadata(UUID.randomUUID().toString(), 0.0)
    val session = toExerciseSessionRecord(copy(writeMetadata = writeMetadata.copy(sync = sync)))
    val distance = totalDistanceMeters?.let { meters ->
        DistanceRecord(
            startTime = session.startTime,
            startZoneOffset = session.startZoneOffset,
            endTime = session.endTime,
            endZoneOffset = session.endZoneOffset,
            distance = Length.meters(meters),
            metadata = makeSampleMetadata(
                totalMetadata(WorkoutTotalType.DISTANCE, sync)
            )
        )
    }
    val activeEnergyBurned = totalActiveEnergyBurnedKilocalories?.let { kilocalories ->
        ActiveCaloriesBurnedRecord(
            startTime = session.startTime,
            startZoneOffset = session.startZoneOffset,
            endTime = session.endTime,
            endZoneOffset = session.endZoneOffset,
            energy = Energy.kilocalories(kilocalories),
            metadata = makeSampleMetadata(
                totalMetadata(WorkoutTotalType.ACTIVE_ENERGY_BURNED, sync)
            )
        )
    }

    return listOfNotNull<Record>(session, distance, activeEnergyBurned)
}

private fun NativeWorkoutSampleInput.totalMetadata(
    type: WorkoutTotalType,
    sync: NativeHealthSyncMetadata
): NativeHealthWriteMetadata {
    return writeMetadata.copy(sync = sync.copy(id = sync.id + type.clientRecordIdSuffix))
}
