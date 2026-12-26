package com.nitrohealth

// Health Connect on Android 14 to 16 stores Double.MIN_VALUE for a nutrient that an entry doesn't
// have, and adds it to the total. Real amounts are never this small.
private const val LARGEST_PLACEHOLDER_TOTAL = 1e-300

/** Returns `null` when no entry has the nutrient. A logged total of 0 is kept. */
internal fun nutrientTotal(total: Double?): Double? {
    return total?.takeIf { it == 0.0 || it > LARGEST_PLACEHOLDER_TOTAL }
}

/**
 * Returns `null` when no entry has energy. The Health Connect client rounds the placeholder to 0 when
 * it converts calories to kilocalories, so a logged total of 0 kcal can't be told apart and is
 * `null` too.
 */
internal fun nutrientEnergyTotal(totalKilocalories: Double?): Double? {
    return totalKilocalories?.takeIf { it > LARGEST_PLACEHOLDER_TOTAL }
}
