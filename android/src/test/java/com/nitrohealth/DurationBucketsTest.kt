package com.nitrohealth

import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Test

class DurationBucketsTest {
    private val utc = ZoneId.of("UTC")

    private fun interval(start: String, end: String): TimeInterval {
        return TimeInterval(Instant.parse(start), Instant.parse(end))
    }

    @Test
    fun startsBucketsAtTheRangeAndEndsTheLastOneWithIt() {
        val buckets = makeStatisticsBuckets(
            interval("2026-01-01T06:00:00Z", "2026-01-02T18:00:00Z"),
            makeBucketSlicer("day")!!,
            utc
        )

        assertEquals(
            listOf(
                interval("2026-01-01T06:00:00Z", "2026-01-02T06:00:00Z"),
                interval("2026-01-02T06:00:00Z", "2026-01-02T18:00:00Z")
            ),
            buckets
        )
    }

    @Test
    fun makesADayWithAClockChange25HoursLong() {
        val buckets = makeStatisticsBuckets(
            interval("2026-11-01T04:00:00Z", "2026-11-03T05:00:00Z"),
            makeBucketSlicer("day")!!,
            ZoneId.of("America/New_York")
        )

        assertEquals(
            listOf(Duration.ofHours(25), Duration.ofHours(24)),
            buckets.map { Duration.between(it.start, it.end) }
        )
    }

    @Test
    fun countsOverlappingTimeOnceAndSplitsIntervalsBetweenBuckets() {
        val buckets = makeStatisticsBuckets(
            interval("2026-01-01T00:00:00Z", "2026-01-04T00:00:00Z"),
            makeBucketSlicer("day")!!,
            utc
        )
        val durations = sumDurationsByBucket(
            buckets,
            listOf(
                interval("2026-01-01T23:50:00Z", "2026-01-02T00:20:00Z"),
                interval("2026-01-01T07:10:00Z", "2026-01-01T07:30:00Z"),
                interval("2026-01-01T07:00:00Z", "2026-01-01T07:20:00Z")
            )
        )

        assertEquals(
            listOf(
                buckets[0] to Duration.ofMinutes(40),
                buckets[1] to Duration.ofMinutes(20)
            ),
            durations
        )
    }

    @Test
    fun countsOnlyTheTimeInsideTheRange() {
        val buckets = makeStatisticsBuckets(
            interval("2026-01-01T00:00:00Z", "2026-01-01T01:00:00Z"),
            makeBucketSlicer("hour")!!,
            utc
        )
        val durations = sumDurationsByBucket(
            buckets,
            listOf(interval("2025-12-31T23:50:00Z", "2026-01-01T00:05:00Z"))
        )

        assertEquals(listOf(buckets.single() to Duration.ofMinutes(5)), durations)
    }
}
