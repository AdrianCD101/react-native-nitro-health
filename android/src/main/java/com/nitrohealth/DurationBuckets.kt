package com.nitrohealth

import java.time.Duration
import java.time.Instant
import java.time.ZoneId

/** Buckets start at the start of the range, and the last one ends with it. */
internal fun makeStatisticsBuckets(
    range: TimeInterval,
    slicer: BucketSlicer,
    zoneId: ZoneId
): List<TimeInterval> {
    return generateSequence(range.start) { nextBucketStart(it, slicer, zoneId) }
        .takeWhile { it < range.end }
        .map { TimeInterval(it, minOf(nextBucketStart(it, slicer, zoneId), range.end)) }
        .toList()
}

private fun nextBucketStart(start: Instant, slicer: BucketSlicer, zoneId: ZoneId): Instant {
    return when (slicer) {
        is BucketSlicer.ByDuration -> start.plus(slicer.duration)
        is BucketSlicer.ByPeriod -> start.atZone(zoneId).plus(slicer.period).toInstant()
    }
}

/** Counts time that several intervals cover once, and leaves out buckets that none of them reach. */
internal fun sumDurationsByBucket(
    buckets: List<TimeInterval>,
    intervals: List<TimeInterval>
): List<Pair<TimeInterval, Duration>> {
    val pending = ArrayDeque(mergeOverlapping(intervals))

    return buckets.mapNotNull { bucket ->
        while (pending.isNotEmpty() && pending.first().end <= bucket.start) {
            pending.removeAt(0)
        }
        val duration = pending
            .takeWhile { it.start < bucket.end }
            .fold(Duration.ZERO) { total, interval -> total + interval.overlapWith(bucket) }

        if (duration.isZero) null else bucket to duration
    }
}

private fun mergeOverlapping(intervals: List<TimeInterval>): List<TimeInterval> {
    val merged = mutableListOf<TimeInterval>()
    intervals.sortedBy { it.start }.forEach { interval ->
        val last = merged.lastOrNull()
        if (last == null || interval.start > last.end) {
            merged.add(interval)
        } else {
            merged[merged.lastIndex] = last.copy(end = maxOf(last.end, interval.end))
        }
    }
    return merged
}
