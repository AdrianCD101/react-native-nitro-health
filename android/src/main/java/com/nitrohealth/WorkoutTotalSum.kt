package com.nitrohealth

import java.time.Duration

/**
 * Adds up one workout total from records in start order. The record that `saveWorkout` wrote for the
 * workout is the total by itself. Otherwise time that two records both cover counts once.
 */
internal class WorkoutTotalSum(
    private val session: WorkoutSession,
    type: WorkoutTotalType
) {
    private val savedRecordId = session.clientRecordId?.plus(type.clientRecordIdSuffix)
    private var savedValue: Double? = null
    private var sum: Double? = null
    private var coveredUntil = session.startTime

    val value: Double?
        get() = savedValue ?: sum

    fun add(record: WorkoutTotalRecord) {
        if (savedRecordId != null && record.clientRecordId == savedRecordId) {
            savedValue = record.value
            return
        }

        val countedFrom = maxOf(record.startTime, coveredUntil)
        val countedUntil = minOf(record.endTime, session.endTime)
        if (countedFrom >= countedUntil) {
            return
        }

        val countedNanos = Duration.between(countedFrom, countedUntil).toNanos().toDouble()
        val recordNanos = Duration.between(record.startTime, record.endTime).toNanos()
        sum = (sum ?: 0.0) + record.value * countedNanos / recordNanos
        coveredUntil = countedUntil
    }
}
