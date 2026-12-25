package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeDeletedCountStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class DeleteResultMappingTest {
    @Test
    fun idSuccessHasUnverifiableCount() {
        val result = makeCompletedIdDeleteResult()

        assertEquals(NativeDeletedCountStatus.UNVERIFIABLE, result.deletedCountStatus)
        assertNull(result.deletedCount)
    }

    @Test
    fun timeRangeSuccessHasUnverifiableCount() {
        val timeRangeResult = makeCompletedTimeRangeDeleteResult()

        assertEquals(NativeDeletedCountStatus.UNVERIFIABLE, timeRangeResult.deletedCountStatus)
        assertNull(timeRangeResult.deletedCount)
    }
}
