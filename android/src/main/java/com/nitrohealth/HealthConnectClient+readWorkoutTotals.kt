package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.time.TimeRangeFilter
import com.margelo.nitro.nitrohealth.NativeHealthMetricValue
import com.margelo.nitro.nitrohealth.NativeHealthMetricValueStatus

/**
 * Finds the totals of each workout, by record id. It reads one range for all of them, because Health
 * Connect limits how many requests an app can make. It doesn't use aggregates, because those follow
 * the user's list of data sources, which can leave out the app that saved the workout.
 */
internal suspend fun HealthConnectClient.readWorkoutTotals(
    records: List<ExerciseSessionRecord>
): Map<String, WorkoutTotals> {
    if (records.isEmpty()) {
        return emptyMap()
    }

    val sessions = records.map { WorkoutSession.from(it) }
    val grantedPermissions = permissionController.getGrantedPermissions()
    val distances = readWorkoutTotal(WorkoutTotalType.DISTANCE, sessions, grantedPermissions)
    val energies =
        readWorkoutTotal(WorkoutTotalType.ACTIVE_ENERGY_BURNED, sessions, grantedPermissions)

    return sessions.associate { session ->
        session.recordId to WorkoutTotals(
            distance = distances(session),
            activeEnergyBurned = energies(session)
        )
    }
}

private suspend fun HealthConnectClient.readWorkoutTotal(
    type: WorkoutTotalType,
    sessions: List<WorkoutSession>,
    grantedPermissions: Set<String>
): (WorkoutSession) -> NativeHealthMetricValue {
    if (HealthPermission.getReadPermission(type.recordType) !in grantedPermissions) {
        return { NativeHealthMetricValue(NativeHealthMetricValueStatus.PERMISSIONREQUIRED, null) }
    }

    val sums = WorkoutTotalSums(sessions, type)
    forEachRecord(
        recordType = type.recordType,
        timeRangeFilter = TimeRangeFilter.between(
            sessions.minOf { it.startTime },
            sessions.maxOf { it.endTime }
        ),
        dataOriginFilter = sessions.map { DataOrigin(it.origin) }.toSet()
    ) { sums.add(WorkoutTotalRecord.from(it)) }

    return { session -> makeWorkoutTotalValue(sums.valueFor(session)) }
}

private fun makeWorkoutTotalValue(value: Double?): NativeHealthMetricValue {
    if (value == null) {
        return NativeHealthMetricValue(NativeHealthMetricValueStatus.NOTREPORTED, null)
    }
    return NativeHealthMetricValue(NativeHealthMetricValueStatus.AVAILABLE, value)
}
