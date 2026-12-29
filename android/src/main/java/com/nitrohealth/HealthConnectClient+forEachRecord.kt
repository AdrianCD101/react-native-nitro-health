package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import kotlin.reflect.KClass

private const val MAX_PAGE_SIZE = 5000

/** Reads every record in the range, in start order. */
internal suspend fun <T : Record> HealthConnectClient.forEachRecord(
    recordType: KClass<T>,
    timeRangeFilter: TimeRangeFilter,
    dataOriginFilter: Set<DataOrigin>,
    action: (T) -> Unit
) {
    var pageToken: String? = null
    do {
        val response = readRecords(
            ReadRecordsRequest(
                recordType = recordType,
                timeRangeFilter = timeRangeFilter,
                dataOriginFilter = dataOriginFilter,
                ascendingOrder = true,
                pageSize = MAX_PAGE_SIZE,
                pageToken = pageToken
            )
        )
        response.records.forEach(action)
        pageToken = response.pageToken
    } while (pageToken != null)
}
