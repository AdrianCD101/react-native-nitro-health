package com.nitrohealth

import com.margelo.nitro.nitrohealth.NativeDeletedCountStatus
import com.margelo.nitro.nitrohealth.NativeHealthDeleteResult

internal fun makeCompletedIdDeleteResult(): NativeHealthDeleteResult {
    return NativeHealthDeleteResult(
        deletedCountStatus = NativeDeletedCountStatus.UNVERIFIABLE,
        deletedCount = null
    )
}

internal fun makeCompletedTimeRangeDeleteResult(): NativeHealthDeleteResult {
    return NativeHealthDeleteResult(
        deletedCountStatus = NativeDeletedCountStatus.UNVERIFIABLE,
        deletedCount = null
    )
}
