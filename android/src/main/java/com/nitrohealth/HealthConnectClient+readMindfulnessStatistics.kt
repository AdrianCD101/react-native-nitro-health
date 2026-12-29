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
    val sessions = mutableListOf<TimeInterval>()
    // Health Connect finds records by their start, so this also finds a session that began earlier.
    forEachRecord(
        recordType = MindfulnessSessionRecord::class,
        timeRangeFilter = TimeRangeFilter.between(range.start.minus(LONGEST_SESSION), range.end),
        dataOriginFilter = emptySet()
    ) { sessions.add(TimeInterval(it.startTime, it.endTime)) }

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
