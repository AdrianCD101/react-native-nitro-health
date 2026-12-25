package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeHealthChangedRange
import com.margelo.nitro.nitrohealth.NativeHealthDay
import java.time.DateTimeException
import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset

// A range excludes its end, so one that ends at midnight doesn't touch the next day.
internal fun makeNativeHealthDays(
    ranges: Array<NativeHealthChangedRange>,
    zoneId: ZoneId
): Array<NativeHealthDay> {
    val days = mutableListOf<NativeHealthDay>()
    val bucketRanges = ranges.map { makeBucketRange(it, zoneId) }.sortedBy { it.startTimeMs }

    // In start order, every day between a range's start and the last day found is already listed.
    for (range in bucketRanges) {
        var nextTimeMs = maxOf(range.startTimeMs, days.lastOrNull()?.endTimeMs ?: range.startTimeMs)
        while (nextTimeMs == range.startTimeMs || nextTimeMs < range.endTimeMs) {
            val day = makeNativeHealthDay(nextTimeMs, zoneId)
            days.add(day)
            nextTimeMs = day.endTimeMs
        }
    }

    return days.toTypedArray()
}

// Health Connect puts a record in a day bucket by the clock where it was recorded: 23:00 in Tokyo
// counts toward that date whichever zone the statistics are read in. This moves the range to the
// same clock time in the queried zone.
private fun makeBucketRange(range: NativeHealthChangedRange, zoneId: ZoneId): NativeHealthChangedRange {
    val recordedOffset = range.zoneOffset?.let(::parseZoneOffset)

    fun toBucketTimeMs(timeMs: Double): Double {
        val instant = Instant.ofEpochMilli(timeMs.toLong())
        // Health Connect reads a record without an offset in the device's zone.
        val offset = recordedOffset ?: ZoneId.systemDefault().rules.getOffset(instant)
        return instant.atOffset(offset).toLocalDateTime().atZone(zoneId).toInstant().toEpochMilli().toDouble()
    }

    return range.copy(
        startTimeMs = toBucketTimeMs(range.startTimeMs),
        endTimeMs = toBucketTimeMs(range.endTimeMs)
    )
}

private fun parseZoneOffset(zoneOffset: String): ZoneOffset {
    return try {
        ZoneOffset.of(zoneOffset)
    } catch (error: DateTimeException) {
        throw NitroHealthException(
            NitroHealthErrorCode.INVALID_ARGUMENT,
            "getChangedDays: zoneOffset is not a valid UTC offset: $zoneOffset",
            error
        )
    }
}

private fun makeNativeHealthDay(timeMs: Double, zoneId: ZoneId): NativeHealthDay {
    val date = Instant.ofEpochMilli(timeMs.toLong()).atZone(zoneId).toLocalDate()

    return NativeHealthDay(
        date = date.toString(),
        startTimeMs = date.atStartOfDay(zoneId).toInstant().toEpochMilli().toDouble(),
        endTimeMs = date.plusDays(1).atStartOfDay(zoneId).toInstant().toEpochMilli().toDouble()
    )
}
