package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.time.TimeRangeFilter
import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput
import java.time.Duration
import java.time.Instant

// A re-save can also move the workout, so its other versions are looked for around the new time.
private val RESAVE_SEARCH_MARGIN = Duration.ofDays(1)

private val NativeWorkoutSampleInput.resaveSearchRange: TimeRangeFilter
    get() = TimeRangeFilter.between(
        Instant.ofEpochMilli(startTimeMs.toLong()) - RESAVE_SEARCH_MARGIN,
        Instant.ofEpochMilli(endTimeMs.toLong()) + RESAVE_SEARCH_MARGIN
    )

/**
 * Whether Health Connect holds a newer version of this workout. It ignores the older session then, but
 * would still insert a total that the newer version dropped.
 */
internal suspend fun HealthConnectClient.hasNewerWorkout(
    workout: NativeWorkoutSampleInput,
    ownOrigin: DataOrigin
): Boolean {
    val sync = workout.writeMetadata.sync ?: return false

    return readOwnRecords(
        ExerciseSessionRecord::class,
        workout.resaveSearchRange,
        ownOrigin
    ).any {
        it.metadata.clientRecordId == sync.id &&
            it.metadata.clientRecordVersion > sync.version.toLong()
    }
}

/** Finds totals of an older version of this workout that the new version no longer has. */
internal suspend fun HealthConnectClient.findStaleWorkoutTotals(
    workout: NativeWorkoutSampleInput,
    ownOrigin: DataOrigin
): Map<WorkoutTotalType, List<String>> {
    val sync = workout.writeMetadata.sync ?: return emptyMap()
    val droppedTypes = WorkoutTotalType.entries - workout.totalTypes

    return findOwnTotals(
        types = droppedTypes,
        timeRangeFilter = workout.resaveSearchRange,
        ownOrigin = ownOrigin
    ) { type, record ->
        record.clientRecordId == sync.id + type.clientRecordIdSuffix &&
            record.clientRecordVersion < sync.version.toLong()
    }
}

/** Finds the totals that `saveWorkout` wrote for these workouts. */
internal suspend fun HealthConnectClient.findWorkoutTotals(
    sessions: List<WorkoutSession>,
    ownOrigin: DataOrigin
): Map<WorkoutTotalType, List<String>> {
    val linkedSessions = sessions.filter { it.clientRecordId != null }
    if (linkedSessions.isEmpty()) {
        return emptyMap()
    }

    val clientRecordIds = linkedSessions.map { it.clientRecordId }.toSet()
    return findOwnTotals(
        types = WorkoutTotalType.entries,
        timeRangeFilter = TimeRangeFilter.between(
            linkedSessions.minOf { it.startTime },
            linkedSessions.maxOf { it.endTime }
        ),
        ownOrigin = ownOrigin
    ) { type, record ->
        val totalId = record.clientRecordId
        totalId != null &&
            totalId.endsWith(type.clientRecordIdSuffix) &&
            totalId.removeSuffix(type.clientRecordIdSuffix) in clientRecordIds
    }
}

internal suspend fun HealthConnectClient.requireWorkoutTotalWriteAccess(
    types: Set<WorkoutTotalType>
) {
    if (types.isEmpty()) {
        return
    }

    requireWorkoutTotalWriteAccess(types, permissionController.getGrantedPermissions())
}

internal fun requireWorkoutTotalWriteAccess(
    types: Set<WorkoutTotalType>,
    grantedPermissions: Set<String>
) {
    val missingTypes = types.filter {
        HealthPermission.getWritePermission(it.recordType) !in grantedPermissions
    }
    if (missingTypes.isNotEmpty()) {
        throw NitroHealthException(
            NitroHealthErrorCode.PERMISSION_REQUIRED,
            "Missing permission to write workout totals: " +
                missingTypes.joinToString { it.permissionName }
        )
    }
}

internal suspend fun HealthConnectClient.deleteWorkoutTotals(
    totals: Map<WorkoutTotalType, List<String>>
) {
    totals.forEach { (type, recordIds) ->
        deleteRecords(
            recordType = type.recordType,
            recordIdsList = recordIds,
            clientRecordIdsList = emptyList()
        )
    }
}

/** Without write access a total can't be deleted, or even looked for by its workout's sync id. */
internal suspend fun HealthConnectClient.deleteWorkoutTotals(workoutSyncIds: List<String>) {
    val grantedPermissions = permissionController.getGrantedPermissions()
    WorkoutTotalType.entries
        .filter { HealthPermission.getWritePermission(it.recordType) in grantedPermissions }
        .forEach { type ->
            deleteRecords(
                recordType = type.recordType,
                recordIdsList = emptyList(),
                clientRecordIdsList = workoutSyncIds.map { it + type.clientRecordIdSuffix }
            )
        }
}

private suspend fun HealthConnectClient.findOwnTotals(
    types: List<WorkoutTotalType>,
    timeRangeFilter: TimeRangeFilter,
    ownOrigin: DataOrigin,
    matches: (WorkoutTotalType, WorkoutTotalRecord) -> Boolean
): Map<WorkoutTotalType, List<String>> {
    val grantedPermissions = permissionController.getGrantedPermissions()
    val visibleTypes = types.filter {
        HealthPermission.getReadPermission(it.recordType) in grantedPermissions ||
            HealthPermission.getWritePermission(it.recordType) in grantedPermissions
    }

    return visibleTypes.associateWith { type ->
        readOwnRecords(type.recordType, timeRangeFilter, ownOrigin)
            .map { WorkoutTotalRecord.from(it) }
            .filter { matches(type, it) }
            .map { it.recordId }
    }.filterValues { it.isNotEmpty() }
}
