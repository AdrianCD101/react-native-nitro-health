package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeWorkoutSampleInput

/** The totals that this workout has a value for. */
internal val NativeWorkoutSampleInput.totalTypes: Set<WorkoutTotalType>
    get() = setOfNotNull(
        WorkoutTotalType.DISTANCE.takeIf { totalDistanceMeters != null },
        WorkoutTotalType.ACTIVE_ENERGY_BURNED.takeIf { totalActiveEnergyBurnedKilocalories != null }
    )
