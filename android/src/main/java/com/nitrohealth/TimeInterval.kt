package com.nitrohealth

import java.time.Duration
import java.time.Instant

internal data class TimeInterval(val start: Instant, val end: Instant) {
    fun overlapWith(other: TimeInterval): Duration {
        val overlap = Duration.between(maxOf(start, other.start), minOf(end, other.end))
        return if (overlap.isNegative) Duration.ZERO else overlap
    }
}
