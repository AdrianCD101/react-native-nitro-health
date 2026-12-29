package com.nitrohealth

import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class WorkoutTotalSumsTest {
    private val run = WorkoutSession(
        recordId = "run",
        origin = "com.example.run",
        clientRecordId = null,
        startTime = Instant.parse("2026-12-28T10:00:00Z"),
        endTime = Instant.parse("2026-12-28T11:00:00Z")
    )

    @Test
    fun addsTheRecordsDuringTheWorkout() {
        val total = totalOf(
            run,
            record("10:00", "10:30", 2_000.0),
            record("10:30", "11:00", 3_000.0),
            record("11:00", "11:30", 900.0)
        )

        assertEquals(5_000.0, total!!, 0.001)
    }

    @Test
    fun hasNoValueWithoutRecords() {
        assertNull(totalOf(run))
    }

    @Test
    fun keepsARecordedZero() {
        assertEquals(0.0, totalOf(run, record("10:00", "11:00", 0.0))!!, 0.0)
    }

    @Test
    fun ignoresOtherApps() {
        val total = totalOf(
            run,
            record("10:00", "11:00", 5_000.0),
            record("10:00", "11:00", 4_600.0, origin = "com.example.phone")
        )

        assertEquals(5_000.0, total!!, 0.001)
    }

    @Test
    fun countsOnlyThePartOfARecordInsideTheWorkout() {
        val total = totalOf(
            run,
            record("09:30", "10:30", 2_000.0),
            record("10:30", "11:30", 4_000.0)
        )

        assertEquals(3_000.0, total!!, 0.001)
    }

    @Test
    fun countsTimeCoveredByTwoRecordsOnce() {
        val total = totalOf(
            run,
            record("10:00", "11:00", 5_000.0),
            record("10:00", "10:30", 2_500.0),
            record("10:30", "11:00", 2_500.0)
        )

        assertEquals(5_000.0, total!!, 0.001)
    }

    @Test
    fun prefersTheRecordSavedWithTheWorkout() {
        val savedRun = run.copy(clientRecordId = "run-1")
        val total = totalOf(
            savedRun,
            record("10:00", "10:30", 2_600.0),
            record("10:00", "11:00", 5_000.0, clientRecordId = "run-1#distance"),
            record("10:30", "11:00", 2_600.0)
        )

        assertEquals(5_000.0, total!!, 0.0)
    }

    @Test
    fun keepsEachWorkoutOfAPageApart() {
        val evening = run.copy(
            recordId = "evening",
            startTime = Instant.parse("2026-12-28T18:00:00Z"),
            endTime = Instant.parse("2026-12-28T19:00:00Z")
        )
        // Pages can come newest first.
        val sums = WorkoutTotalSums(listOf(evening, run), WorkoutTotalType.DISTANCE)
        sums.add(record("10:00", "11:00", 5_000.0))
        sums.add(record("14:00", "15:00", 700.0))
        sums.add(record("18:00", "19:00", 3_000.0))

        assertEquals(5_000.0, sums.valueFor(run)!!, 0.001)
        assertEquals(3_000.0, sums.valueFor(evening)!!, 0.001)
    }

    private fun totalOf(session: WorkoutSession, vararg records: WorkoutTotalRecord): Double? {
        val sums = WorkoutTotalSums(listOf(session), WorkoutTotalType.DISTANCE)
        records.forEach { sums.add(it) }
        return sums.valueFor(session)
    }

    private fun record(
        start: String,
        end: String,
        value: Double,
        origin: String = "com.example.run",
        clientRecordId: String? = null
    ): WorkoutTotalRecord {
        return WorkoutTotalRecord(
            recordId = "$origin-$start-$end",
            origin = origin,
            clientRecordId = clientRecordId,
            clientRecordVersion = 0L,
            startTime = Instant.parse("2026-12-28T$start:00Z"),
            endTime = Instant.parse("2026-12-28T$end:00Z"),
            value = value
        )
    }
}
