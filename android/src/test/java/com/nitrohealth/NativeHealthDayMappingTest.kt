package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeHealthDay
import com.margelo.nitro.nitrohealth.NativeHealthTimeRangeQuery
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Test
import java.time.Instant
import java.time.ZoneId

class NativeHealthDayMappingTest {
    private val newYork = ZoneId.of("America/New_York")

    @Test
    fun placesAnInstantOnItsLocalDay() {
        val days = makeNativeHealthDays(
            arrayOf(range("2026-01-02T03:00:00Z", "2026-01-02T03:00:00Z")),
            newYork
        )

        assertArrayEquals(
            arrayOf(day("2026-01-01", "2026-01-01T05:00:00Z", "2026-01-02T05:00:00Z")),
            days
        )
    }

    @Test
    fun excludesTheDayARangeEndsAt() {
        assertEquals(
            listOf("2026-01-01"),
            dates(newYork, range("2026-01-01T20:00:00Z", "2026-01-02T05:00:00Z"))
        )
        assertEquals(
            listOf("2026-01-01", "2026-01-02"),
            dates(newYork, range("2026-01-01T20:00:00Z", "2026-01-02T05:00:01Z"))
        )
    }

    @Test
    fun listsEachDayOnceInOrder() {
        assertEquals(
            listOf("2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-09"),
            dates(
                ZoneId.of("UTC"),
                range("2026-01-09T10:00:00Z", "2026-01-09T10:00:00Z"),
                range("2026-01-01T10:00:00Z", "2026-01-03T10:00:00Z"),
                range("2026-01-02T10:00:00Z", "2026-01-02T11:00:00Z"),
                range("2026-01-02T12:00:00Z", "2026-01-04T12:00:00Z"),
                range("2026-01-04T12:00:00Z", "2026-01-04T12:00:00Z")
            )
        )
    }

    @Test
    fun followsClockChanges() {
        assertArrayEquals(
            arrayOf(day("2026-03-08", "2026-03-08T05:00:00Z", "2026-03-09T04:00:00Z")),
            makeNativeHealthDays(
                arrayOf(range("2026-03-08T12:00:00Z", "2026-03-08T13:00:00Z")),
                newYork
            )
        )
        // Beirut skips midnight, so its day starts at 01:00.
        assertArrayEquals(
            arrayOf(day("2026-03-29", "2026-03-28T22:00:00Z", "2026-03-29T21:00:00Z")),
            makeNativeHealthDays(
                arrayOf(range("2026-03-29T12:00:00Z", "2026-03-29T13:00:00Z")),
                ZoneId.of("Asia/Beirut")
            )
        )
    }

    @Test
    fun endsWhenAClockChangeRepeatsMidnight() {
        // St. John's went from 00:01 back to 23:01 the day before.
        assertEquals(
            listOf("2010-11-06", "2010-11-07"),
            dates(
                ZoneId.of("America/St_Johns"),
                range("2010-11-06T12:00:00Z", "2010-11-07T12:00:00Z")
            )
        )
    }

    @Test
    fun returnsNoDaysForNoRanges() {
        assertEquals(emptyList<String>(), dates(newYork))
    }

    private fun dates(zoneId: ZoneId, vararg ranges: NativeHealthTimeRangeQuery): List<String> {
        return makeNativeHealthDays(arrayOf(*ranges), zoneId).map { it.date }
    }

    private fun range(start: String, end: String): NativeHealthTimeRangeQuery {
        return NativeHealthTimeRangeQuery(startTimeMs = timeMs(start), endTimeMs = timeMs(end))
    }

    private fun day(date: String, start: String, end: String): NativeHealthDay {
        return NativeHealthDay(date = date, startTimeMs = timeMs(start), endTimeMs = timeMs(end))
    }

    private fun timeMs(instant: String): Double {
        return Instant.parse(instant).toEpochMilli().toDouble()
    }
}
