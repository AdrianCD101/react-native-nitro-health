package com.nitrohealth

import android.app.Activity
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.common.LifecycleState

internal fun ReactApplicationContext.requireForegroundActivity(): Activity {
    val activity = currentActivity
    if (
        activity == null ||
        lifecycleState != LifecycleState.RESUMED ||
        activity.isFinishing ||
        activity.isDestroyed
    ) {
        throw NitroHealthException(
            NitroHealthErrorCode.NOT_IN_FOREGROUND,
            "Cannot request Health Connect permissions without a foreground Activity"
        )
    }
    return activity
}
