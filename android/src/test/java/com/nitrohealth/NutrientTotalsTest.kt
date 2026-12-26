package com.nitrohealth

import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Mass
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class NutrientTotalsTest {
    private val placeholder = Double.MIN_VALUE

    @Test
    fun dropsTotalsMadeOfPlaceholders() {
        assertNull(nutrientTotal(Mass.grams(placeholder).inGrams))
        assertNull(nutrientTotal(Mass.grams(placeholder * 1000).inMilligrams))
        assertNull(nutrientEnergyTotal(Energy.calories(placeholder).inKilocalories))
        assertNull(nutrientEnergyTotal(Energy.calories(placeholder * 1000).inKilocalories))
    }

    @Test
    fun keepsRealTotals() {
        assertEquals(42.0, nutrientTotal(42.0 + placeholder)!!, 0.0)
        assertEquals(0.000001, nutrientTotal(0.000001)!!, 0.0)
        assertEquals(640.0, nutrientEnergyTotal(640.0)!!, 0.0)
    }

    @Test
    fun keepsALoggedZeroExceptForEnergy() {
        assertEquals(0.0, nutrientTotal(0.0)!!, 0.0)
        assertNull(nutrientEnergyTotal(0.0))
    }

    @Test
    fun keepsAMissingTotalMissing() {
        assertNull(nutrientTotal(null))
        assertNull(nutrientEnergyTotal(null))
    }
}
