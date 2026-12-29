@file:OptIn(ExperimentalMindfulnessSessionApi::class)

package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.feature.ExperimentalMindfulnessSessionApi
import androidx.health.connect.client.records.MindfulnessSessionRecord
import androidx.health.connect.client.time.TimeRangeFilter
import com.margelo.nitro.nitrohealth.NativeHealthStatistics
import com.margelo.nitro.nitrohealth.NativeHealthStatisticsQuery
import java.time.Duration
import java.time.Instant

private val LONGEST_SESSION = Duration.ofDays(1)

/**
 * Adds up the time from the sessions, because connect-client 1.1.0 rejects its own
 * MINDFULNESS_DURATION_TOTAL as an unsupported aggregation type. 1.2.0 fixes that.
 */
internal suspend fun HealthConnectClient.readMindfulnessStatistics(
    query: NativeHealthStatisticsQuery
): Array<NativeHealthStatistics> {
    val slicer = makeBucketSlicer(query.bucket)
        ?: throw NitroHealthException(
            NitroHealthErrorCode.INVALID_ARGUMENT,
            "Unsupported statistics bucket: ${query.bucket}"
        )
    val zoneId = resolveIanaZoneId(query.timeZone, "readStatistics")
    val range = TimeInterval(
        Instant.ofEpochMilli(query.startTimeMs.toLong()),
        Instant.ofEpochMilli(query.endTimeMs.toLong())
    )
    // Health Connect finds records by their start, so this also finds a session that began earlier.
    val readStart = range.start.minus(LONGEST_SESSION)
    val timeRangeFilter = when (slicer) {
        is BucketSlicer.ByDuration -> TimeRangeFilter.between(readStart, range.end)
        is BucketSlicer.ByPeriod -> TimeRangeFilter.between(
            readStart.atZone(zoneId).toLocalDateTime(),
            range.end.atZone(zoneId).toLocalDateTime()
        )
    }
    val sessions = mutableListOf<TimeInterval>()
    forEachRecord(MindfulnessSessionRecord::class, timeRangeFilter, emptySet()) { record ->
        val session = TimeInterval(record.startTime, record.endTime)
        sessions.add(
            when (slicer) {
                is BucketSlicer.ByDuration -> session
                is BucketSlicer.ByPeriod -> makeWallClockInterval(session, record.startZoneOffset, zoneId)
            }
        )
    }

    return sumDurationsByBucket(makeStatisticsBuckets(range, slicer, zoneId), sessions)
        .map { (bucket, duration) ->
            NativeHealthStatistics(
                startTimeMs = bucket.start.toEpochMilli().toDouble(),
                endTimeMs = bucket.end.toEpochMilli().toDouble(),
                sum = null,
                avg = null,
                min = null,
                max = null,
                duration = duration.toMillis() / 1000.0,
                scope = null,
                timeZone = zoneId.id
            )
        }
        .toTypedArray()
}
