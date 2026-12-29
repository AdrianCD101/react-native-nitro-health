package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeHealthMetricValue

internal data class WorkoutTotals(
    val distance: NativeHealthMetricValue,
    val activeEnergyBurned: NativeHealthMetricValue
)
