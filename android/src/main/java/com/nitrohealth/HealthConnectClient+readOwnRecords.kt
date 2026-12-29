package com.nitrohealth

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.metadata.DataOrigin
import androidx.health.connect.client.time.TimeRangeFilter
import kotlin.reflect.KClass

/**
 * Reads the records this app saved. Returns none if Health Connect refuses, which an app with only
 * write access must expect.
 */
internal suspend fun <T : Record> HealthConnectClient.readOwnRecords(
    recordType: KClass<T>,
    timeRangeFilter: TimeRangeFilter,
    ownOrigin: DataOrigin
): List<T> {
    val records = mutableListOf<T>()
    try {
        forEachRecord(recordType, timeRangeFilter, setOf(ownOrigin)) { records.add(it) }
    } catch (_: SecurityException) {
        return emptyList()
    }
    return records
}
