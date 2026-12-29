package com.nitrohealth

import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.Record
import kotlin.reflect.KClass

/** A workout total that Health Connect keeps as a record of its own, with its own permissions. */
internal enum class WorkoutTotalType(
    val recordType: KClass<out Record>,
    val permissionName: String,
    // Stored in users' health data, so changing one needs a migration (ADR-0002).
    val clientRecordIdSuffix: String
) {
    DISTANCE(DistanceRecord::class, "distance", "#distance"),
    ACTIVE_ENERGY_BURNED(
        ActiveCaloriesBurnedRecord::class,
        "active-energy-burned",
        "#activeEnergyBurned"
    )
}
