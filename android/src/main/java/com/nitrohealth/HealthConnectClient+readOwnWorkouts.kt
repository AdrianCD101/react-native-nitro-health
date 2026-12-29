package com.nitrohealth

import android.os.RemoteException
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.metadata.DataOrigin

/** Leaves out ids that this app can't delete, which Health Connect skips in a delete too. */
internal suspend fun HealthConnectClient.readOwnWorkouts(
    recordIds: List<String>,
    ownOrigin: DataOrigin
): List<WorkoutSession> {
    return recordIds
        .mapNotNull { readWorkoutOrNull(it) }
        .filter { it.origin == ownOrigin.packageName }
}

private suspend fun HealthConnectClient.readWorkoutOrNull(recordId: String): WorkoutSession? {
    return try {
        WorkoutSession.from(readRecord(ExerciseSessionRecord::class, recordId).record)
    } catch (_: SecurityException) {
        null
    } catch (_: IllegalArgumentException) {
        null
    } catch (_: RemoteException) {
        null
    }
}
