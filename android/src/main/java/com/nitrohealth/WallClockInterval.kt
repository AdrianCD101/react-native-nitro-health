package com.nitrohealth

import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset

/**
 * Moves an interval to when a clock in the zone shows the time that the recording clock showed.
 * Health Connect assigns records to days, weeks and months this way.
 */
internal fun makeWallClockInterval(
    interval: TimeInterval,
    recordedOffset: ZoneOffset?,
    zoneId: ZoneId
): TimeInterval {
    if (recordedOffset == null) {
        return interval
    }

    val start: Instant = interval.start.atOffset(recordedOffset).toLocalDateTime().atZone(zoneId).toInstant()
    return TimeInterval(start, start + Duration.between(interval.start, interval.end))
}
