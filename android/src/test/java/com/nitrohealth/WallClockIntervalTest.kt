package com.nitrohealth

import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset
import org.junit.Assert.assertEquals
import org.junit.Test

class WallClockIntervalTest {
    private val newYork = ZoneId.of("America/New_York")
    private val interval = TimeInterval(
        Instant.parse("2026-06-01T23:00:00Z"),
        Instant.parse("2026-06-01T23:10:00Z")
    )

    @Test
    fun keepsTheTimeThatTheRecordingClockShowed() {
        // 08:00 to 08:10 on June 2 in Tokyo becomes the same time in New York.
        assertEquals(
            TimeInterval(
                Instant.parse("2026-06-02T12:00:00Z"),
                Instant.parse("2026-06-02T12:10:00Z")
            ),
            makeWallClockInterval(interval, ZoneOffset.ofHours(9), newYork)
        )
    }

    @Test
    fun leavesAnIntervalRecordedInTheSameZoneAlone() {
        assertEquals(interval, makeWallClockInterval(interval, ZoneOffset.ofHours(-4), newYork))
        assertEquals(interval, makeWallClockInterval(interval, null, newYork))
    }

    @Test
    fun keepsTheLengthAcrossAClockChange() {
        // The recording clock ran from 01:30 to 03:30, an hour that New York skips on this day.
        val recorded = TimeInterval(
            Instant.parse("2026-03-07T16:30:00Z"),
            Instant.parse("2026-03-07T18:30:00Z")
        )

        assertEquals(
            TimeInterval(
                Instant.parse("2026-03-08T06:30:00Z"),
                Instant.parse("2026-03-08T08:30:00Z")
            ),
            makeWallClockInterval(recorded, ZoneOffset.ofHours(9), newYork)
        )
    }
}
