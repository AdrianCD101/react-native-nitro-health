package com.nitrohealth

/** Adds records in start order to the workouts of the same app that they overlap. */
internal class WorkoutTotalSums(
    sessions: List<WorkoutSession>,
    type: WorkoutTotalType
) {
    private val sumsByRecordId = sessions.associate { it.recordId to WorkoutTotalSum(it, type) }
    private val pendingSessionsByOrigin = sessions
        .sortedBy { it.startTime }
        .groupBy { it.origin }
        .mapValues { (_, originSessions) -> originSessions.toMutableList() }

    fun add(record: WorkoutTotalRecord) {
        val pendingSessions = pendingSessionsByOrigin[record.origin] ?: return
        // Records come in start order, so a workout that ended before this one gets no more of them.
        pendingSessions.removeAll { it.endTime <= record.startTime }
        pendingSessions
            .takeWhile { it.startTime < record.endTime }
            .forEach { sumsByRecordId.getValue(it.recordId).add(record) }
    }

    fun valueFor(session: WorkoutSession): Double? {
        return sumsByRecordId.getValue(session.recordId).value
    }
}
