package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeHealthDay
import com.margelo.nitro.nitrohealth.NativeHealthTimeRangeQuery
import java.time.Instant
import java.time.ZoneId

// A range excludes its end, so one that ends at midnight doesn't touch the next day.
internal fun makeNativeHealthDays(
    ranges: Array<NativeHealthTimeRangeQuery>,
    zoneId: ZoneId
): Array<NativeHealthDay> {
    val days = mutableListOf<NativeHealthDay>()

    // In start order, every day between a range's start and the last day found is already listed.
    for (range in ranges.sortedBy { it.startTimeMs }) {
        var nextTimeMs = maxOf(range.startTimeMs, days.lastOrNull()?.endTimeMs ?: range.startTimeMs)
        while (nextTimeMs == range.startTimeMs || nextTimeMs < range.endTimeMs) {
            val day = makeNativeHealthDay(nextTimeMs, zoneId)
            days.add(day)
            nextTimeMs = day.endTimeMs
        }
    }

    return days.toTypedArray()
}

private fun makeNativeHealthDay(timeMs: Double, zoneId: ZoneId): NativeHealthDay {
    val date = Instant.ofEpochMilli(timeMs.toLong()).atZone(zoneId).toLocalDate()

    return NativeHealthDay(
        date = date.toString(),
        startTimeMs = date.atStartOfDay(zoneId).toInstant().toEpochMilli().toDouble(),
        endTimeMs = date.plusDays(1).atStartOfDay(zoneId).toInstant().toEpochMilli().toDouble()
    )
}
